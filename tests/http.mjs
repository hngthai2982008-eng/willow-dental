import assert from "node:assert/strict";

export const sample = {
  dentist: "ivy",
  service: "checkup-cleaning",
  email: "robin@example.com",
};
export function client(base, cookie = "") {
  return async (path, body, status) => {
    const response = await fetch(base + "/api/" + path, {
      method: body ? "POST" : "GET",
      headers: { origin: base, "Content-Type": "application/json", cookie },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (status !== undefined)
      assert.equal(
        response.status,
        status,
        path +
          " expected " +
          status +
          " got " +
          response.status +
          " " +
          (data.error ?? ""),
      );
    return {
      data,
      status: response.status,
      cookie: response.headers.get("set-cookie")?.split(";")[0],
    };
  };
}
export async function clockCheck({ base }, fall = false) {
  const api = client(base);
  const { data: slots } = await api(
    "slots?service=protective-crowns&dentist=ivy",
    null,
    200,
  );
  assert.ok(slots.length > 0);
  for (const { date, start, time } of slots) {
    assert(!["Sat", "Sun"].includes(new Date(date).toUTCString().slice(0, 3)));
    const [begin, end] = time.split(" – ").map((value) => {
      const [h, m] = value.match(/\d+/g).map(Number);
      return ((h % 12) + (value.includes("PM") ? 12 : 0)) * 60 + m;
    });
    assert(begin >= 480 && end <= 1020 && end - begin === 90);
    assert.equal(
      new Date(start).getUTCHours(),
      Math.floor(begin / 60) +
        (date < "2027-03-14" || date > "2027-11-07" ? 6 : 5),
    );
  }
  const days = fall
    ? ["2027-11-05", "2027-11-08"]
    : ["2027-03-12", "2027-03-15"];
  for (const date of days)
    assert(slots.some((s) => s.date === date && s.time.startsWith("8:00 AM")));
  if (!fall) {
    assert(
      !slots.some(
        (s) =>
          s.date === "2027-03-10" || s.start === "2027-03-12T21:00:00.000Z",
      ),
    );
    const { data: short } = await api(
      "slots?service=checkup-cleaning&dentist=ivy",
      null,
      200,
    );
    assert(short.some((s) => s.start === "2027-03-12T21:00:00.000Z"));
    assert(!short.some((s) => s.start === "2027-03-12T22:00:00.000Z"));
    for (const start of [
      "2027-03-09T22:00:00.000Z",
      "2027-03-10T16:00:00.000Z",
      "2027-03-13T15:00:00.000Z",
      "2027-03-12T21:00:00.000Z",
    ]) {
      await api(
        "book",
        { ...sample, service: "protective-crowns", start },
        400,
      );
    }
  }
  console.log("PASS duration, hours, weekends and offsets:", ...days);
}
