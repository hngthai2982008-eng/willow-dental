import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import pg from "pg";
import { client, sample } from "./http.mjs";

export async function race({ db, base }, rounds = 20) {
  const api = client(base);
  const { data: slots } = await api(
    "slots?service=checkup-cleaning&dentist=ivy",
    null,
    200,
  );
  const input = { ...sample, start: slots[0].start };
  for (let i = 1; i <= rounds; i++) {
    const pair = await Promise.all([api("book", input), api("book", input)]);
    const statuses = pair.map((r) => r.status).sort();
    const tokens = pair
      .filter((r) => r.status === 201)
      .map((r) => r.data.token);
    assert(tokens.length && tokens.every((t) => /^[a-f0-9]{64}$/.test(t)));
    assert.equal(new Set(tokens).size, tokens.length);
    const [token] = tokens;
    for (let load = 0; load < 2; load++) {
      const page = await fetch(base + "/visit/" + token);
      assert.equal(page.status, 200);
      assert((await page.text()).includes("Your visit is confirmed"));
    }
    const count = (
      await db.query(
        "select count(*)::int n from visits where dentist_id=$1 and status='active' and lower(period)=$2",
        [input.dentist, input.start],
      )
    ).rows[0].n;
    console.log("HTTP race", i, statuses, "active after refresh", count);
    assert.deepEqual(
      { statuses, count },
      { statuses: [201, 409], count: 1 },
      "Expected one HTTP winner",
    );
    assert.match(pair.find((r) => r.status === 409).data.error, /just taken/);
    await api("cancel", { token }, 200);
  }
}
export async function sqlRace({ db }) {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 2,
  });
  const [a, b] = await Promise.all([pool.connect(), pool.connect()]);
  try {
    const [first, second] = await Promise.all(
      [a, b].map(
        async (c) => (await c.query("select pg_backend_pid() pid")).rows[0].pid,
      ),
    );
    assert.notEqual(first, second);
    const write = async (c, hash, start, end, service) => {
      await c.query("begin");
      await c.query("select set_config('willow.key',$1,true)", [hash]);
      return c.query(
        `insert into visits(dentist_id,service_id,email,period,link_hash)
       values('ivy',$1,'sky@example.com',tstzrange($2,$3),$4)`,
        [service, start, end, hash],
      );
    };
    await write(
      a,
      "a".repeat(64),
      "2027-03-15 13:00Z",
      "2027-03-15 14:30Z",
      "protective-crowns",
    );
    const pending = write(
      b,
      "b".repeat(64),
      "2027-03-15 14:00Z",
      "2027-03-15 15:00Z",
      "checkup-cleaning",
    ).then(
      () => null,
      (e) => e.code,
    );
    let waited = false;
    for (let i = 0; i < 80 && !waited; i++) {
      await wait(20);
      waited = (
        await db.query("select $1=any(pg_blocking_pids($2)) as waiting", [
          first,
          second,
        ])
      ).rows[0].waiting;
    }
    await a.query("commit");
    const code = await pending;
    console.log("SQL 90 vs 60 min, 30 min overlap:", {
      first,
      second,
      waited,
      code,
    });
    assert(waited);
    assert.equal(code, "23P01");
  } finally {
    await a.query("rollback");
    await b.query("rollback");
    a.release();
    b.release();
    await pool.end();
  }
}
