import { mkdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";
import { withDatabase } from "./database.mjs";

const mode = process.argv[2];
if (
  ![
    "setup",
    "reset",
    "dev",
    "start",
    "test",
    "negative",
    "e2e",
    "audit",
  ].includes(mode)
)
  throw Error("Unknown mode");
mkdirSync(".private", { recursive: true });
Object.assign(process.env, {
  TEMP: resolve(".private"),
  TMP: resolve(".private"),
  TMPDIR: resolve(".private"),
  BETTER_AUTH_TELEMETRY: "0",
  NEXT_TELEMETRY_DISABLED: "1",
});
if (existsSync(".private/browsers"))
  process.env.PLAYWRIGHT_BROWSERS_PATH ??= resolve(".private/browsers");
await withDatabase(mode, async (context) => {
  if (["setup", "reset"].includes(mode)) return;
  await serve(context, false);
  if (mode === "test") {
    process.env.WILLOW_NOW = "2027-11-01T14:00:00Z";
    await serve(context, true);
  }
});
async function serve(context, fall) {
  const { base } = context;
  const local = ["dev", "start"].includes(mode);
  const child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      mode === "dev" ? "dev" : "start",
      "-H",
      "127.0.0.1",
      "-p",
      new URL(base).port,
    ],
    { stdio: "inherit", windowsHide: true },
  );
  const ended = once(child, "exit");
  try {
    if (local && !process.argv.includes("--check-start")) {
      const [code] = await ended;
      if (code) process.exitCode = code;
      return;
    }
    for (let i = 0; ; i++) {
      if (child.exitCode !== null || i >= 100)
        throw Error("Test server failed to start");
      if (
        await fetch(base).then(
          (r) => r.ok,
          () => false,
        )
      )
        break;
      await wait(250);
    }
    if (local) {
      console.log("Local homepage responded on", base);
      return;
    }
    if (fall)
      await (await import("../tests/http.mjs")).clockCheck(context, true);
    else if (mode === "audit")
      await (await import("../tests/audit.mjs")).audit(context);
    else if (mode === "e2e")
      await (await import("../tests/browser.mjs")).browser(context);
    else
      await (
        await import("../tests/core.mjs")
      ).test(context, mode === "negative");
  } finally {
    if (child.exitCode === null) child.kill("SIGTERM");
    await ended;
  }
}
