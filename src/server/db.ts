import { Pool, type PoolClient } from "pg";
const g = globalThis as typeof globalThis & {
  willowPool?: Pool;
  willowAuthPool?: Pool;
};
export function database() {
  if (!process.env.DATABASE_URL) throw Error("Run npm run setup");
  return (g.willowPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
  }));
}
export function accounts() {
  if (!process.env.AUTH_DATABASE_URL) throw Error("Run npm run setup");
  return (g.willowAuthPool ??= new Pool({
    connectionString: process.env.AUTH_DATABASE_URL,
    max: 4,
  }));
}
export class Problem extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export async function transaction<T>(
  run: (db: PoolClient) => Promise<T>,
): Promise<T> {
  // GiST writers may wait on each other before either tuple is visible.
  // Retry the entire rolled-back transaction once, on a released connection.
  try {
    return await attempt(run);
  } catch (error) {
    if ((error as { code?: string }).code !== "40P01") throw error;
    return attempt(run);
  }
}
async function attempt<T>(run: (db: PoolClient) => Promise<T>) {
  const db = await database().connect();
  try {
    await db.query("begin");
    await db.query("set local statement_timeout='8s'");
    const result = await run(db);
    await db.query("commit");
    return result;
  } catch (e) {
    await db.query("rollback");
    if ((e as { code?: string }).code === "23P01")
      throw new Problem(
        409,
        "That time was just taken. Choose another opening below.",
      );
    throw e;
  } finally {
    db.release();
  }
}
