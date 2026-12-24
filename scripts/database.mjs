import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";
import { hashPassword } from "better-auth/crypto";

const secret = () => randomBytes(32).toString("hex");
function privateValue(file) {
  if (!existsSync(file))
    writeFileSync(file, secret(), { mode: 0o600, flag: "wx" });
  return readFileSync(file, "utf8").trim();
}

async function migrate(db) {
  await db.query("begin");
  try {
    await db.query("select pg_advisory_xact_lock(4320)");
    await db.query(
      "create table if not exists migrations (name text primary key, checksum text not null)",
    );
    for (const name of readdirSync("db/migrations")
      .filter((n) => n.endsWith(".sql"))
      .sort()) {
      const sql = readFileSync("db/migrations/" + name, "utf8").replaceAll(
        "\r\n",
        "\n",
      );
      const checksum = createHash("sha256").update(sql).digest("hex");
      const { rows } = await db.query(
        "select checksum from migrations where name=$1",
        [name],
      );
      if (rows.length) {
        if (rows[0].checksum !== checksum)
          throw Error("Migration changed: " + name);
        continue;
      }
      await db.query(sql);
      await db.query("insert into migrations values($1,$2)", [name, checksum]);
      console.log("Applied", name);
    }
    await db.query("commit");
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
}

async function seed(db, password, reset, refresh) {
  if (reset) await db.query("truncate visits, outbox, session, closures");
  for (const [id, name] of [
    ["desk", "Front desk"],
    ["ivy", "Dr. Ivy Reed"],
    ["ellis", "Dr. Ellis May"],
  ]) {
    await db.query(
      'insert into "user"(id,name,email,"emailVerified") values($1,$2,$3,true) on conflict do nothing',
      [id, name, id + "@example.com"],
    );
    await db.query("insert into staff values($1,$1) on conflict do nothing", [
      id,
    ]);
    if (
      refresh ||
      !(await db.query("select 1 from account where id=$1", [id])).rowCount
    ) {
      await db.query(
        `insert into account(id,"accountId","userId","providerId",password)
        values($1,$1,$1,'credential',$2) on conflict(id) do update set password=excluded.password`,
        [id, await hashPassword(password[id])],
      );
    }
  }
  if (!(await db.query("select 1 from closures limit 1")).rowCount) {
    await db.query(`insert into closures(period,dentist_id) values
      (tstzrange('2027-03-10 00:00 America/Chicago','2027-03-11 00:00 America/Chicago'),null),
      (tstzrange('2027-03-12 16:00 America/Chicago','2027-03-12 17:00 America/Chicago'),'ivy')`);
  }
}

export async function withDatabase(mode, run) {
  const test = ["test", "negative", "e2e", "audit"].includes(mode);
  const port = test ? 55321 : 55320;
  const base = "http://127.0.0.1:" + (test ? 4321 : 4320);
  const dbName = test ? "test_" + randomBytes(8).toString("hex") : "willow";
  const prefix = test ? ".private/test" : ".private/demo";
  const password = privateValue(prefix + ".admin");
  const url = (role, pass) =>
    `postgresql://${role}:${pass}@127.0.0.1:${port}/${dbName}`;
  const generated = {
    DATABASE_URL: url("willow_app", secret()),
    AUTH_DATABASE_URL: url("willow_auth", secret()),
    BETTER_AUTH_URL: base,
    BETTER_AUTH_SECRET: secret(),
  };
  if (!test && !existsSync(".env.local")) {
    if (mode !== "setup") throw Error("Run npm run setup first.");
    writeFileSync(
      ".env.local",
      Object.entries(generated)
        .map(([k, v]) => k + "=" + v + "\n")
        .join(""),
      { mode: 0o600, flag: "wx" },
    );
  }
  const env = test ? generated : parseEnv(readFileSync(".env.local", "utf8"));
  const staffPass = Object.fromEntries(
    ["desk", "ivy", "ellis"].map((id) => [
      id,
      test ? secret() : privateValue(".private/" + id + ".password"),
    ]),
  );
  const roles = {};
  for (const [key, role] of [
    ["DATABASE_URL", "willow_app"],
    ["AUTH_DATABASE_URL", "willow_auth"],
  ]) {
    const pass = new URL(env[key]).password;
    if (!/^[a-f0-9]{64}$/.test(pass) || env[key] !== url(role, pass))
      throw Error("Expected setup-generated local " + key);
    roles[role] = pass;
  }
  if (env.BETTER_AUTH_URL !== base || !env.BETTER_AUTH_SECRET)
    throw Error("Invalid local auth configuration.");
  Object.assign(process.env, env, {
    WILLOW_NOW: test ? "2027-03-08T14:00:00Z" : "",
  });
  const databaseDir = resolve(prefix + "-pg");
  const cluster = new EmbeddedPostgres({
    databaseDir,
    user: "postgres",
    password,
    port,
    authMethod: "scram-sha-256",
    persistent: true,
    autoRehydrateSymlinks: true,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    postgresFlags: [
      "-h",
      "127.0.0.1",
      "-c",
      "shared_buffers=32MB",
      "-c",
      "max_connections=30",
      "-c",
      "log_min_error_statement=panic",
    ],
    onLog: () => {},
    onError: () => {},
  });
  if (!existsSync(databaseDir + "/PG_VERSION")) await cluster.initialise();
  await cluster.start();
  const admin = (database) =>
    new pg.Client({
      host: "127.0.0.1",
      user: "postgres",
      port,
      password,
      database,
    });
  const root = admin("postgres"),
    db = admin(dbName);
  try {
    await root.connect();
    for (const [role, pass] of Object.entries(roles)) {
      const exists = (
        await root.query("select 1 from pg_roles where rolname=$1", [role])
      ).rowCount;
      await root.query(
        `${exists ? "alter" : "create"} role ${role} login nosuperuser nobypassrls password '${pass}'`,
      );
    }
    if (
      !(
        await root.query("select 1 from pg_database where datname=$1", [dbName])
      ).rowCount
    )
      await root.query("create database " + dbName);
    await db.connect();
    await migrate(db);
    await migrate(db);
    await seed(db, staffPass, mode === "reset", mode === "setup");
    console.log("Ready:", dbName, "on", port, "· migrations checked twice");
    if (!test)
      console.log(
        "Local passwords in .private/desk.password, .private/ivy.password and .private/ellis.password",
      );
    await run({ db, base, staffPass });
  } finally {
    try {
      await db.end();
      if (test && /^test_[a-f0-9]{16}$/.test(dbName))
        await root.query("drop database if exists " + dbName + " with (force)");
    } finally {
      await root.end();
      await cluster.stop();
    }
  }
}
