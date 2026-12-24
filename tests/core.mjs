import assert from "node:assert/strict";
import pg from "pg";
import { race, sqlRace } from "./races.mjs";
import { clockCheck, client, sample } from "./http.mjs";

async function links({ db, base }) {
  const api = client(base);
  const path = "slots?service=checkup-cleaning&dentist=ivy";
  const { data: slots } = await api(path, null, 200);
  const [a, b] = [slots[0].start, slots[3].start];
  for (const invalid of [
    { service: "unknown" },
    { dentist: "desk" },
    { email: "other@example.com" },
    { start: "bad" },
  ]) {
    await api("book", { ...sample, start: a, ...invalid }, 400);
  }
  const create = async (start) =>
    (await api("book", { ...sample, start }, 201)).data.token;
  const token = await create(a),
    taken = await create(b);
  assert.equal(token.length, 64);
  assert(!(await api(path)).data.some((s) => s.start === a));
  const stored = (
    await db.query(
      "select link_hash,body from visits join outbox on visits.id=visit_id where lower(period)=$1",
      [a],
    )
  ).rows[0];
  assert.notEqual(stored.link_hash, token);
  assert(!stored.body.includes(token));
  assert.match(stored.body, /America\/Chicago/);
  const invalid = await api("visit", { token: "e".repeat(64) }, 404);
  await api("rebook", { token, start: b }, 409);
  assert.equal((await api("visit", { token }, 200)).data.start, a);
  const halfHour = slots[1].start;
  const options = (await api("move-slots", { token }, 200)).data;
  assert(options.some((s) => s.start === halfHour));
  assert(!options.some((s) => [a, slots[2].start, b].includes(s.start)));
  const publicSlots = (await api(path, null, 200)).data;
  assert(!publicSlots.some((s) => s.start === halfHour));
  // Same guest address, separate links. Each list may add only its own alternatives.
  assert.deepEqual(options, [slots[1], ...publicSlots]);
  const neighbor = (await api("move-slots", { token: taken }, 200)).data;
  assert.deepEqual(neighbor, [slots[2], slots[4], ...publicSlots]);
  for (const s of [...options, ...neighbor])
    assert.deepEqual(Object.keys(s).sort(), ["date", "day", "start", "time"]);
  const unavailable = async (token) => {
    const result = await api("move-slots", { token }, 404);
    assert.deepEqual(result.data, { error: "Visit unavailable." });
  };
  await unavailable("invalid");
  await unavailable("e".repeat(64));
  const moved = await api("rebook", { token, start: halfHour }, 200);
  assert.equal(
    (await api("visit", { token: moved.data.token }, 200)).data.start,
    halfHour,
  );
  await unavailable(token);
  console.log(
    "PASS private guest openings, neighbor exclusion and overlapping move",
  );
  assert.notEqual(moved.data.token, token);
  assert.deepEqual((await api("visit", { token }, 404)).data, invalid.data);
  await api("cancel", { token }, 404);
  await api("cancel", { token: moved.data.token }, 200);
  await api("cancel", { token: moved.data.token }, 404);
  await unavailable(moved.data.token);
  console.log(
    "PASS two link scopes, time-only results, wrong, retired and cancelled links",
  );
  await api("cancel", { token: taken }, 200);
  assert((await api(path)).data.some((s) => s.start === a));
  await api("cancel", { token: await create(a) }, 200);
  console.log(
    "PASS validation, local mail, failed rebook rollback, link rotation, cancellation and reuse",
  );
}
async function roles({ db, base, staffPass }, negative) {
  const api = client(base);
  const start = "2027-03-09T16:00:00.000Z";
  for (const dentist of ["ivy", "ellis"])
    await api("book", { ...sample, dentist, start }, 201);
  await api("schedule", null, 401);
  await api(
    "auth/sign-up/email",
    { email: "test@example.com", password: staffPass.ivy },
    404,
  );
  await api(
    "auth/sign-in/email",
    { email: "desk@example.com", password: staffPass.ivy },
    401,
  );
  const login = async (id) => {
    const { cookie } = await api(
      "auth/sign-in/email",
      { email: id + "@example.com", password: staffPass[id] },
      200,
    );
    assert(cookie);
    return client(base, cookie);
  };
  const ivy = await login("ivy"),
    desk = await login("desk");
  const day = "schedule?date=2027-03-09";
  const all = (await desk(day, null, 200)).data.visits;
  assert.equal(all.length, 2);
  const other = all.find((v) => v.dentist === "ellis");
  assert.deepEqual(
    (await ivy(day, null, 200)).data.visits.map((v) => v.dentist),
    ["ivy"],
  );
  const publicPath = "slots?service=checkup-cleaning&dentist=ellis";
  const publicSlots = (await api(publicPath, null, 200)).data;
  assert.deepEqual(
    (await api(publicPath + "&id=" + other.id, null, 200)).data,
    publicSlots,
  );
  await api("move-slots", { id: other.id }, 401);
  await ivy("move-slots", { id: other.id }, 404);
  const ownId = all.find((v) => v.dentist === "ivy").id;
  const ownOptions = (await ivy("move-slots", { id: ownId }, 200)).data;
  assert.deepEqual(
    ownOptions,
    (await desk("move-slots", { id: ownId }, 200)).data,
  );
  await api("move-slots", null, 404);
  const deskSlots = (await desk("move-slots", { id: other.id }, 200)).data;
  const halfHour = "2027-03-09T16:30:00.000Z";
  assert(deskSlots.some((s) => s.start === halfHour));
  assert.deepEqual(
    deskSlots
      .filter((s) => !publicSlots.some((p) => p.start === s.start))
      .map((s) => s.start),
    ["2027-03-09T15:30:00.000Z", halfHour],
  );
  for (const slot of deskSlots)
    assert.deepEqual(Object.keys(slot).sort(), [
      "date",
      "day",
      "start",
      "time",
    ]);
  assert(!publicSlots.some((s) => s.start === halfHour));
  await ivy(day + "&dentist=ellis", null, 403);
  await ivy("cancel", { id: other.id }, 404);
  await ivy("rebook", { id: other.id, start: "2027-03-09T17:00:00.000Z" }, 404);
  await api("cancel", { id: other.id }, 401);
  const session = (
    await db.query(`select token from session where "userId"='ivy'`)
  ).rows[0].token;
  const app = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await app.connect();
  try {
    const role = (
      await app.query(
        "select current_user,rolsuper,rolbypassrls from pg_roles where rolname=current_user",
      )
    ).rows[0];
    assert.deepEqual(role, {
      current_user: "willow_app",
      rolsuper: false,
      rolbypassrls: false,
    });
    assert.equal((await app.query("select * from visits")).rowCount, 0);
    await assert.rejects(app.query("select token from session"), {
      code: "42501",
    });
    const moveQuery = "select * from move_times($1, $2::timestamptz[])";
    assert.equal(
      (await app.query(moveQuery, [other.id, [halfHour]])).rowCount,
      0,
    );
    if (negative)
      await db.query("alter table visits disable row level security");
    await app.query("begin");
    await app.query("select set_config('willow.session',$1,true)", [session]);
    assert.equal(
      (await app.query(moveQuery, [other.id, [halfHour]])).rowCount,
      0,
    );
    const own = all.find((v) => v.dentist === "ivy");
    assert.equal(
      (await app.query(moveQuery, [own.id, [halfHour]])).rowCount,
      1,
    );
    const count = (
      await app.query("select * from visits where dentist_id='ellis'")
    ).rowCount;
    const writes = (
      await app.query("update visits set status='cancelled' where id=$1", [
        other.id,
      ])
    ).rowCount;
    console.log("App role: cross-dentist reads", count, "writes", writes);
    assert.deepEqual([count, writes], [0, 0], "Expected database isolation");
    assert.equal(
      (
        await app.query(
          "select * from visits where dentist_id='ivy' and status='active' and lower(period)=$1",
          [start],
        )
      ).rowCount,
      1,
    );
    assert.equal(
      (await app.query("select * from outbox where visit_id=$1", [other.id]))
        .rowCount,
      0,
    );
    await app.query("rollback");
    assert.equal((await app.query("select * from visits")).rowCount, 0);
  } finally {
    await app.end();
  }
  await desk(
    "rebook",
    { id: other.id, start: "2027-03-09T17:00:00.000Z" },
    200,
  );
  await desk("cancel", { id: other.id }, 200);
  await desk("move-slots", { id: other.id }, 404);
  await db.query(
    "update session set \"expiresAt\"=now()-interval '1 minute' where \"userId\"='desk'",
  );
  await desk("move-slots", { id: ownId }, 401);
  await ivy("cancel", { id: all.find((v) => v.dentist === "ivy").id }, 200);
  await ivy("auth/sign-out", {}, 200);
  await ivy(day, null, 401);
  await ivy("move-slots", { id: ownId }, 401);
  console.log(
    "PASS public, own dentist, desk, other dentist, expired and signed-out move scope",
  );
  console.log("PASS staff HTTP, SQL, anonymous denial and logout");
}
export async function test(context, negative) {
  const { db } = context;
  if (negative) {
    assert.match(
      (await db.query("select current_database() d")).rows[0].d,
      /^test_[a-f0-9]{16}$/,
    );
    await db.query("alter table visits drop constraint no_overlap");
    // A server error must never count as evidence that two bookings succeeded.
    await assert.rejects(race(context, 1), (error) => {
      assert.equal(error.code, "ERR_ASSERTION");
      assert.deepEqual(error.expected, { statuses: [201, 409], count: 1 });
      assert.deepEqual(error.actual, { statuses: [201, 201], count: 2 });
      return true;
    });
    await db.query("truncate visits,outbox");
    await assert.rejects(roles(context, true), (error) => {
      assert.equal(error.code, "ERR_ASSERTION");
      assert.deepEqual(error.expected, [0, 0]);
      assert.deepEqual(error.actual, [1, 1]);
      return true;
    });
    console.log(
      "PASS both negative controls caused the intended assertions to fail",
    );
    return;
  }
  await clockCheck(context);
  await race(context);
  await links(context);
  await sqlRace(context);
  await roles(context, false);
}
