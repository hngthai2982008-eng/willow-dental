import { available } from "@/server/calendar";
import { Problem } from "@/server/db";
import {
  book,
  lookup,
  manage,
  moveSlots,
  schedule,
  staffChange,
} from "@/server/visits";
import { session } from "@/server/auth";

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
async function respond(run: () => Promise<Response>) {
  try {
    return await run();
  } catch (e) {
    if (e instanceof Problem) return json({ error: e.message }, e.status);
    console.error(
      "Local operation failed",
      (e as { code?: string }).code ?? "unexpected",
    );
    return json({ error: "Could not load this visit. Try again." }, 500);
  }
}
type Route = { params: Promise<{ action: string }> };
export async function GET(req: Request, { params }: Route) {
  return respond(async () => {
    const { action } = await params;
    const query = new URL(req.url).searchParams;
    const dentist = query.get("dentist") ?? "";
    if (action === "slots")
      return json(await available(query.get("service") ?? "", dentist));
    if (action === "schedule")
      return json(
        await schedule(
          await session(req.headers),
          query.get("date") ?? "",
          dentist,
        ),
      );
    return json({}, 404);
  });
}
export async function POST(req: Request, { params }: Route) {
  return respond(async () => {
    if (
      req.headers.get("origin") !== process.env.BETTER_AUTH_URL ||
      !req.headers.get("content-type")?.startsWith("application/json")
    )
      return json({}, 403);
    const { action } = await params;
    const data = await req.json().catch(() => null);
    if (
      !data ||
      typeof data !== "object" ||
      Object.values(data).some((x) => typeof x !== "string")
    )
      throw new Problem(400, "Check your selections.");
    if (action === "book") return json(await book(data), 201);
    if (action === "move-slots") {
      const access =
        "id" in data
          ? { session: await session(req.headers), id: data.id }
          : { token: data.token };
      return json(await moveSlots(access));
    }
    if (action === "visit") return json(await lookup(data.token));
    if (action !== "cancel" && action !== "rebook") return json({}, 404);
    if (action === "rebook" && !data.start)
      throw new Problem(400, "Choose another time.");
    const start = action === "rebook" ? data.start : undefined;
    if ("id" in data)
      return json(
        await staffChange(await session(req.headers), data.id, start),
      );
    return json(await manage(data.token, start));
  });
}
