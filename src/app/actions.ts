"use server";

import { headers } from "next/headers";
import { session } from "@/server/auth";
import { book, manage, staffChange } from "@/server/visits";
import { Problem } from "@/server/db";
import type { Choice } from "./clinic";

type Request = (Choice | { id: string } | { token: string }) & {
  start: string;
};
type Outcome = {
  token?: string;
  date?: string;
  error?: string;
  conflict?: boolean;
};

// Expected conflicts are form state. The JSON API returns the same error with HTTP 409.
export async function reserve(input: Request): Promise<Outcome> {
  const requestHeaders = await headers();
  if (requestHeaders.get("origin") !== process.env.BETTER_AUTH_URL)
    return {
      error: "Open http://127.0.0.1:4320 to continue with the local demo.",
    };
  try {
    if (
      !input ||
      typeof input !== "object" ||
      !input.start ||
      Object.values(input).some((v) => typeof v !== "string")
    )
      throw new Problem(400, "Check your selections.");
    if ("id" in input) {
      const result = await staffChange(
        await session(requestHeaders),
        input.id,
        input.start,
      );
      return { date: result.date };
    }
    if ("token" in input) {
      const moved = await manage(input.token, input.start);
      return { token: "token" in moved ? moved.token : undefined };
    }
    return await book(input);
  } catch (error) {
    if (error instanceof Problem)
      return { error: error.message, conflict: error.status === 409 };
    throw error;
  }
}
