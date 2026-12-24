"use client";
import {
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Folio } from "./Folio";
import { reserve } from "../actions";
import { WILLOW_SERVICES } from "../data";
import {
  dentists,
  dentistName,
  zone,
  guests,
  type Visit,
  type Slot,
  type Choice,
} from "../clinic";
import s from "../willow.module.css";

function focus(ref: { current: HTMLElement | null }) {
  requestAnimationFrame(() => ref.current?.focus());
}
async function post(path: string, data: object) {
  return fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
function Summary({
  choice,
  time,
  booked,
}: {
  choice: Choice;
  time?: Slot;
  booked?: Slot;
}) {
  const service = WILLOW_SERVICES.find((x) => x.id === choice.service)!;
  return (
    <div className={s.summaryCard}>
      <p className={s.summaryHeading}>{service.name}</p>
      <p>
        {dentistName(choice.dentist)} · {service.minutes} minutes
      </p>
      {booked && (
        <p className={s.moveTime}>
          <strong>Currently booked</strong>
          <br />
          {booked.day}
          <br />
          {booked.time} ({zone})
        </p>
      )}
      {booked ? (
        <div aria-live="polite">
          {time && (
            <p className={s.moveTime}>
              <strong>Proposed time · Pending</strong>
              <br />
              {time.day}
              <br />
              {time.time} ({zone})
            </p>
          )}
        </div>
      ) : (
        time && (
          <p>
            <strong>{time.day}</strong>
            <br />
            {time.time} ({zone})
          </p>
        )
      )}
      <p>{choice.email}</p>
    </div>
  );
}

type Props = {
  initial?: string;
  visit?: Visit;
  token?: string;
  onBack?: () => void;
};
export function Booking({ initial, visit, token, onBack }: Props) {
  const [choice, setChoice] = useState<Choice>({
    service:
      visit?.service ??
      WILLOW_SERVICES.find((x) => x.id === initial)?.id ??
      WILLOW_SERVICES[0].id,
    dentist: visit?.dentist ?? dentists[0].id,
    email: visit?.email ?? guests[0],
  });
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [date, setDate] = useState("");
  const [picked, setPicked] = useState<Slot>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const alert = useRef<HTMLParagraphElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (error) alert.current?.focus();
  }, [error]);
  useLayoutEffect(() => {
    if (slots && !alert.current) heading.current?.focus();
  }, [slots]);
  const dates = [...new Map(slots?.map((slot) => [slot.date, slot.day]) ?? [])];
  const times = slots?.filter((slot) => slot.date === date) ?? [];
  function fail(message: string) {
    // Focus exactly once so a later animation frame cannot steal the next Tab.
    if (message === error) alert.current?.focus();
    setError(message);
  }
  async function load(conflict?: string) {
    const response = visit
      ? await post("move-slots", token ? { token } : { id: visit.id })
      : await fetch(
          "/api/slots?" +
            new URLSearchParams({
              service: choice.service,
              dentist: choice.dentist,
            }),
          { cache: "no-store" },
        );
    if (response.status === 404 || response.status === 401) {
      fail("This visit is unavailable. Refresh to check your access.");
      return;
    }
    if (!response.ok) throw Error();
    const fresh: Slot[] = await response.json();
    const near =
      picked && conflict
        ? [...fresh].sort(
            (a, b) =>
              Math.abs(Date.parse(a.start) - Date.parse(picked.start)) -
              Math.abs(Date.parse(b.start) - Date.parse(picked.start)),
          )[0]
        : fresh[0];
    setSlots(fresh);
    setDate(near?.date ?? "");
    setPicked(undefined);
    if (conflict)
      fail(
        conflict +
          (near
            ? " Nearest opening: " +
              near.day +
              ", " +
              near.time +
              " (" +
              zone +
              ")."
            : ""),
      );
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (!slots) {
        await load();
        return;
      }
      if (!picked) {
        fail("Choose an available time to continue.");
        return;
      }
      const result = await reserve({
        ...(visit ? (token ? { token } : { id: visit.id }) : choice),
        start: picked.start,
      });
      if (result.conflict) {
        await load(result.error);
        return;
      }
      if (result.error) {
        fail(result.error);
        return;
      }
      window.location.replace(
        result.token
          ? "/visit/" + result.token
          : "/staff?date=" + result.date + "&dentist=" + choice.dentist,
      );
    } catch {
      fail("Could not reach the local schedule. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className={s.formStack} onSubmit={submit}>
      <h2 className={s.legend} tabIndex={-1} ref={heading}>
        {slots
          ? "Choose an opening"
          : visit
            ? "Move this visit"
            : "Choose your visit"}
      </h2>
      {error && (
        <p ref={alert} tabIndex={-1} role="alert" className={s.formError}>
          {error}
        </p>
      )}
      {!slots && !visit ? (
        <>
          <label>
            Service
            <select
              disabled={busy}
              value={choice.service}
              onChange={(e) =>
                setChoice({ ...choice, service: e.target.value })
              }
            >
              {WILLOW_SERVICES.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.shortName} · {x.minutes} min
                </option>
              ))}
            </select>
          </label>
          <label>
            Dentist
            <select
              disabled={busy}
              value={choice.dentist}
              onChange={(e) =>
                setChoice({ ...choice, dentist: e.target.value })
              }
            >
              {dentists.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Sample guest
            <select
              disabled={busy}
              value={choice.email}
              onChange={(e) => setChoice({ ...choice, email: e.target.value })}
            >
              {guests.map((email) => (
                <option key={email}>{email}</option>
              ))}
            </select>
          </label>
        </>
      ) : (
        <Summary choice={choice} time={picked} booked={visit} />
      )}
      {slots &&
        (slots.length ? (
          <>
            <label>
              Weekday ({zone})
              <select
                disabled={busy}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setPicked(undefined);
                  setError("");
                }}
              >
                {dates.map(([iso, label]) => (
                  <option key={iso} value={iso}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className={s.fieldset} disabled={busy}>
              <legend className={s.legend}>Start time · {zone}</legend>
              <div className={s.timeGrid}>
                {times.map((slot) => (
                  <label
                    key={slot.start}
                    className={`${s.timeTile} ${picked === slot ? s.timeTileSelected : ""}`}
                  >
                    <input
                      className={s.srOnlyInput}
                      name="time"
                      type="radio"
                      value={slot.start}
                      checked={picked === slot}
                      onChange={() => {
                        setPicked(slot);
                        setError("");
                      }}
                    />
                    {slot.time.split(" – ")[0]}
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        ) : (
          <p role="status">
            No openings in the next two weeks. Try another dentist or service.
          </p>
        ))}
      <div className={s.confirmActions}>
        <button
          type="submit"
          className={s.btnPrimary}
          disabled={busy || slots?.length === 0}
        >
          {busy
            ? "Checking…"
            : slots
              ? visit
                ? "Confirm new time"
                : "Confirm demo visit"
              : "Find openings"}
        </button>
        {(visit || slots) && (
          <button
            type="button"
            className={s.btnQuiet}
            disabled={busy}
            onClick={() => {
              if (visit) {
                onBack?.();
                return;
              }
              setSlots(null);
              setPicked(undefined);
              setError("");
              focus(heading);
            }}
          >
            Back
          </button>
        )}
      </div>
    </form>
  );
}

export function Manage({ visit, token }: { visit: Visit; token?: string }) {
  const [mode, setMode] = useState<"view" | "move" | "cancel">("view");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const container = useRef<HTMLDivElement>(null);
  const alert = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (token) container.current?.focus({ preventScroll: true });
  }, [token]);
  function show(next: typeof mode) {
    setMode(next);
    setError("");
    focus(container);
  }
  async function cancel() {
    if (busy) return;
    setBusy(true);
    try {
      const r = await post("cancel", token ? { token } : { id: visit.id });
      if (!r.ok) throw Error();
      if (token) {
        window.location.replace("/book?cancelled=1");
      } else window.location.reload();
    } catch {
      setError(
        "Could not cancel this visit. Refresh to check its current status.",
      );
      focus(alert);
    } finally {
      setBusy(false);
    }
  }
  const panel = (
    <div ref={container} tabIndex={-1} className={s.confirmationBox}>
      {mode === "move" ? (
        <Booking visit={visit} token={token} onBack={() => show("view")} />
      ) : (
        <>
          <Summary choice={visit} time={visit} />
          {error && (
            <p ref={alert} tabIndex={-1} role="alert" className={s.formError}>
              {error}
            </p>
          )}
          {mode === "cancel" ? (
            <>
              <p>
                Cancel this visit and release the time? The private link will
                expire.
              </p>
              <div className={s.confirmActions}>
                <button
                  disabled={busy}
                  className={s.btnPrimary}
                  onClick={cancel}
                >
                  Yes, cancel visit
                </button>
                <button
                  className={s.btnQuiet}
                  disabled={busy}
                  onClick={() => show("view")}
                >
                  Keep visit
                </button>
              </div>
            </>
          ) : (
            <>
              {token && (
                <p>
                  Save this private link to manage your visit. A new link
                  replaces it when you rebook.
                </p>
              )}
              <div className={s.confirmActions}>
                <button className={s.btnPrimary} onClick={() => show("move")}>
                  Rebook
                </button>
                <button className={s.btnQuiet} onClick={() => show("cancel")}>
                  Cancel visit
                </button>
              </div>
              <details>
                <summary>Local email preview · Demo tool</summary>
                <p>To {visit.email}</p>
                <p style={{ whiteSpace: "pre-line" }}>{visit.message}</p>
              </details>
            </>
          )}
        </>
      )}
    </div>
  );
  return token ? (
    <Folio
      title={mode === "move" ? "Choose a new time" : "Your visit is confirmed"}
    >
      {panel}
    </Folio>
  ) : (
    panel
  );
}
