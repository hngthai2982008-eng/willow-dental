import { auth } from "@/server/auth";
export async function POST(req: Request) {
  const path = new URL(req.url).pathname;
  if (!["/api/auth/sign-in/email", "/api/auth/sign-out"].includes(path))
    return new Response(null, { status: 404 });
  if (req.headers.get("origin") !== process.env.BETTER_AUTH_URL)
    return new Response(null, { status: 403 });
  return auth().handler(req);
}
