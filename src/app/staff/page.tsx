import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { session } from "@/server/auth";
import { schedule } from "@/server/visits";
import { Problem } from "@/server/db";
import { dentists, dentistName, zone } from "../clinic";
import { Folio } from "../components/Folio";
import { Manage } from "../components/Booking";
import { SignOut } from "./StaffControls";
import s from "../willow.module.css";
export const metadata = {
  title: "Staff schedule",
  robots: { index: false, follow: false },
};
export default async function Staff({ searchParams }: PageProps<"/staff">) {
  const params = await searchParams;
  const { date, scope, dentist, visits } = await session(await headers())
    .then((token) =>
      schedule(token, String(params.date ?? ""), String(params.dentist ?? "")),
    )
    .catch((e) => {
      if (e instanceof Problem) {
        if (e.status === 401) redirect("/staff/sign-in");
        notFound();
      }
      throw e;
    });
  return (
    <Folio
      title="Staff schedule"
      aside={
        <>
          <p>Signed in as {dentistName(scope) ?? "Front desk"}</p>
          <SignOut />
        </>
      }
    >
      <div className={s.formStack}>
        <form action="/staff" className={s.formStack}>
          <label>
            Clinic day ({zone})
            <input name="date" type="date" required defaultValue={date} />
          </label>
          {scope === "desk" && (
            <label>
              Dentist
              <select name="dentist" defaultValue={dentist ?? ""}>
                <option value="">All dentists</option>
                {dentists.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button className={s.btnPrimary}>Show schedule</button>
        </form>
        <h2 className={s.legend}>
          {date} · {visits.length} {visits.length === 1 ? "visit" : "visits"}
        </h2>
        {visits.length === 0 ? (
          <p>No visits scheduled for this day.</p>
        ) : (
          visits.map((visit) => (
            <article
              key={visit.id}
              aria-label={dentistName(visit.dentist) + " " + visit.time}
            >
              <Manage visit={visit} />
            </article>
          ))
        )}
      </div>
    </Folio>
  );
}
