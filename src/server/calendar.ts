import { Temporal } from "@js-temporal/polyfill";
import type { PoolClient } from "pg";
import { zone, dentists, type Slot, type Visit } from "@/app/clinic";
import { WILLOW_SERVICES } from "@/app/data";
import { database, Problem } from "./db";

export function serviceFor(id: string) {
  const service = WILLOW_SERVICES.find((s) => s.id === id);
  if (!service) throw new Problem(400, "Choose a service.");
  return service;
}
export function requireDentist(id: string) {
  if (!dentists.some((d) => d.id === id))
    throw new Problem(400, "Choose a dentist.");
}
export function today() {
  const now = process.env.WILLOW_NOW
    ? Temporal.Instant.from(process.env.WILLOW_NOW)
    : Temporal.Now.instant();
  return now.toZonedDateTimeISO(zone).toPlainDate();
}
const dayLabel = new Intl.DateTimeFormat("en-US", {
  timeZone: zone,
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: zone,
  hour: "numeric",
  minute: "2-digit",
});
export function describe(start: Date, minutes: number): Slot {
  return {
    start: start.toISOString(),
    date: Temporal.Instant.fromEpochMilliseconds(start.getTime())
      .toZonedDateTimeISO(zone)
      .toPlainDate()
      .toString(),
    day: dayLabel.format(start),
    time:
      clock.format(start) +
      " – " +
      clock.format(new Date(start.getTime() + minutes * 60000)),
  };
}
export function dayBounds(date: string) {
  try {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error();
    const day = Temporal.PlainDate.from(date);
    return [day, day.add({ days: 1 })].map((d) =>
      d.toZonedDateTime(zone).toInstant().toString(),
    );
  } catch {
    throw new Problem(400, "Choose a calendar date.");
  }
}
// Slots use clinic wall time. The browser never creates a date or applies an offset.
async function candidates(
  dentist: string,
  minutes: number,
  db: PoolClient | ReturnType<typeof database>,
) {
  requireDentist(dentist);
  const first = today().add({ days: 1 });
  const last = first.add({ days: 14 });
  const { rows } = await db.query<{ a: Date; b: Date }>(
    `select lower(period) a, upper(period) b from closures
   where (dentist_id is null or dentist_id=$1) and period && tstzrange($2,$3)`,
    [
      dentist,
      first.toZonedDateTime(zone).toInstant().toString(),
      last.toZonedDateTime(zone).toInstant().toString(),
    ],
  );
  const starts: Date[] = [];
  for (
    let date = first;
    Temporal.PlainDate.compare(date, last) < 0;
    date = date.add({ days: 1 })
  ) {
    if (date.dayOfWeek > 5) continue;
    const midnight = date.toZonedDateTime(zone).epochMilliseconds;
    for (let m = 8 * 60; m + minutes <= 17 * 60; m += 30) {
      const t = midnight + m * 60000;
      if (
        !rows.some(
          ({ a, b }) => a.getTime() < t + minutes * 60000 && b.getTime() > t,
        )
      )
        starts.push(new Date(t));
    }
  }
  return starts;
}
export async function available(service: string, dentist: string) {
  const { minutes } = serviceFor(service);
  const db = database();
  const starts = await candidates(dentist, minutes, db);
  const { rows } = await db.query<{ t: Date }>(
    "select t from open_times($1,$2,$3) t order by t",
    [dentist, starts, minutes],
  );
  return rows.map(({ t }) => describe(t, minutes));
}
// Use the same transaction as the authorized visit lookup so SQL can recheck its identity.
export async function moveOptions(db: PoolClient, visit: Visit) {
  const { minutes } = serviceFor(visit.service);
  const starts = await candidates(visit.dentist, minutes, db);
  const { rows } = await db.query<{ t: Date }>(
    "select t from move_times($1,$2) t order by t",
    [visit.id, starts],
  );
  return rows.map(({ t }) => describe(t, minutes));
}

export async function period(
  db: PoolClient,
  service: string,
  dentist: string,
  start: string,
) {
  const { minutes } = serviceFor(service);
  const candidate = (await candidates(dentist, minutes, db)).find(
    (t) => t.toISOString() === start,
  );
  if (!candidate)
    throw new Problem(
      400,
      "Choose an available weekday time within clinic hours.",
    );
  return [candidate, new Date(candidate.getTime() + minutes * 60000)];
}
