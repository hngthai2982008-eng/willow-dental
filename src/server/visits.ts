import { randomBytes, createHash } from "node:crypto";
import type { PoolClient } from "pg";
import {
  type Choice,
  type Visit,
  guests,
  dentistName,
  zone,
} from "@/app/clinic";
import {
  dayBounds,
  describe,
  moveOptions,
  period,
  requireDentist,
  serviceFor,
  today,
} from "./calendar";
import { transaction, Problem } from "./db";

const missing = () => new Problem(404, "Visit unavailable.");
const digest = (token: string) =>
  createHash("sha256").update(token).digest("hex");
type Row = Choice & { id: string; at: Date; message: string };
const fields = `v.id,v.dentist_id dentist,v.service_id service,v.email,lower(v.period) at,
  (select body from outbox where visit_id=v.id order by id desc limit 1) message`;
function view({ at, ...row }: Row): Visit {
  return { ...row, ...describe(at, serviceFor(row.service).minutes) };
}
async function mail(db: PoolClient, id: string, kind: string) {
  const { rows } = await db.query<Row>(
    `select ${fields} from visits v where id=$1`,
    [id],
  );
  const v = view(rows[0]);
  const body = `Demo visit ${kind}\n${serviceFor(v.service).name} with ${dentistName(v.dentist)}\n${v.day} · ${v.time} (${zone})\nWillow Dental is a fictional clinic. No email was sent.`;
  await db.query(
    "insert into outbox(visit_id,recipient,body) values($1,$2,$3)",
    [id, v.email, body],
  );
}
async function place(
  db: PoolClient,
  choice: Choice,
  start: string,
  replacing = false,
) {
  const { service, dentist, email } = choice;
  if (!guests.includes(email)) throw new Problem(400, "Select a sample guest.");
  const bounds = await period(db, service, dentist, start);
  const token = randomBytes(32).toString("hex");
  const hash = digest(token);
  await db.query("select set_config('willow.key',$1,true)", [hash]);
  // Only the exclusion constraint arbitrates concurrent writers.
  const { rows } = await db.query(
    `insert into visits(service_id,dentist_id,email,period,link_hash)
   values($1,$2,$3,tstzrange($4,$5),$6) returning id`,
    [service, dentist, email, ...bounds, hash],
  );
  await mail(db, rows[0].id, replacing ? "rescheduled" : "confirmed");
  return { token };
}
export function book(input: Choice & { start: string }) {
  return transaction((db) => place(db, input, input.start));
}
async function linked(db: PoolClient, token: string, lock = false) {
  if (!/^[a-f0-9]{64}$/.test(token)) throw missing();
  const hash = digest(token);
  await db.query("select set_config('willow.key',$1,true)", [hash]);
  const { rows } = await db.query<Row>(
    `select ${fields} from visits v where link_hash=$1 and status='active' ${lock ? "for update of v" : ""}`,
    [hash],
  );
  if (!rows.length) throw missing();
  return view(rows[0]);
}
export function lookup(token: string) {
  return transaction((db) => linked(db, token));
}
export function manage(token: string, start?: string) {
  return transaction(async (db) => {
    const v = await linked(db, token, true);
    if (start === v.start) throw new Problem(400, "Choose a different time.");
    await mail(db, v.id, "cancelled");
    await db.query(
      "update visits set status='cancelled', retired_in=pg_current_xact_id() where id=$1",
      [v.id],
    );
    if (start === undefined) return { cancelled: true };
    return place(db, v, start, true);
  });
}
export async function staffScope(
  db: PoolClient,
  session: string,
  dentist?: string,
) {
  await db.query("select set_config('willow.session',$1,true)", [session]);
  const scope: string | null = (await db.query("select my_scope() scope"))
    .rows[0].scope;
  if (!scope) throw new Problem(401, "Staff sign-in required.");
  if (dentist && scope !== "desk" && scope !== dentist)
    throw new Problem(403, "Choose your own schedule.");
  return scope;
}
export function schedule(session: string, date?: string, dentist?: string) {
  return transaction(async (db) => {
    const scope = await staffScope(db, session, dentist);
    const filter = scope === "desk" ? dentist || null : scope;
    if (filter) requireDentist(filter);
    const day = date || today().add({ days: 1 }).toString();
    const { rows } = await db.query<Row>(
      `select ${fields} from visits v where status='active'
    and ($1::text is null or dentist_id=$1) and period && tstzrange($2,$3) order by lower(period),dentist_id`,
      [filter, ...dayBounds(day)],
    );
    return { scope, date: day, dentist: filter, visits: rows.map(view) };
  });
}
async function staffVisit(
  db: PoolClient,
  session: string,
  id: string,
  lock = false,
) {
  const scope = await staffScope(db, session);
  if (!/^[a-f0-9-]{36}$/.test(id)) throw missing();
  const { rows } = await db.query<Row>(
    `select ${fields} from visits v where id::text=$1 and status='active'
     and ($2='desk' or dentist_id=$2) ${lock ? "for update of v" : ""}`,
    [id, scope],
  );
  if (!rows.length) throw missing();
  return view(rows[0]);
}

export function moveSlots(
  access: { token: string } | { session: string; id: string },
) {
  return transaction(async (db) => {
    const visit =
      "token" in access
        ? await linked(db, access.token)
        : await staffVisit(db, access.session, access.id);
    return moveOptions(db, visit);
  });
}

export function staffChange(session: string, id: string, start?: string) {
  return transaction(async (db) => {
    const visit = await staffVisit(db, session, id, true);
    if (start === undefined) {
      await mail(db, id, "cancelled");
      await db.query("update visits set status='cancelled' where id=$1", [id]);
      return { cancelled: true };
    }
    if (start === visit.start)
      throw new Problem(400, "Choose a different time.");
    const bounds = await period(db, visit.service, visit.dentist, start);
    await db.query("update visits set period=tstzrange($2,$3) where id=$1", [
      id,
      ...bounds,
    ]);
    await mail(db, id, "rescheduled");
    return {
      date: describe(bounds[0], serviceFor(visit.service).minutes).date,
    };
  });
}
