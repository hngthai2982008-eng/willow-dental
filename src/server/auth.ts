import { betterAuth } from "better-auth";
import { accounts, Problem } from "./db";

function createAuth() {
  return betterAuth({
    database: accounts(),
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    emailAndPassword: { enabled: true, disableSignUp: true },
    telemetry: { enabled: false },
    advanced: {
      cookiePrefix: "willow",
      ipAddress: { disableIpTracking: true },
    },
  });
}
let instance: ReturnType<typeof createAuth> | undefined;
export function auth() {
  return (instance ??= createAuth());
}
export async function session(headers: Headers) {
  const current = await auth().api.getSession({ headers });
  if (!current) throw new Problem(401, "Staff sign-in required.");
  return current.session.token;
}
