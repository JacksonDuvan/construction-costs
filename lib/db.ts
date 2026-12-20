import "server-only";
import { neon } from "@neondatabase/serverless";
import type { Expense } from "./expenses";
import { seedExpenses } from "./seed-data";
import type { ExpenseInput } from "./validation";

type Query = (text: string, params?: unknown[]) => Promise<unknown[]>;

const isProduction = process.env.NODE_ENV === "production";

export const isDatabaseConfigured = () =>
  Boolean(process.env.DATABASE_URL) || !isProduction;

async function connect(): Promise<Query> {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    return (text, params) => sql.query(text, params);
  }
  if (process.env.NODE_ENV !== "production") {
    // Without DATABASE_URL, development uses an embedded Postgres stored in .data
    const { PGlite } = await import("@electric-sql/pglite");
    const pglite = await PGlite.create("./.data");
    return async (text, params) => (await pglite.query(text, params)).rows;
  }
  throw new Error("DATABASE_URL is not set");
}

async function initialize(): Promise<Query> {
  const query = await connect();
  await query(`
    CREATE TABLE IF NOT EXISTS expenses (
      id          TEXT PRIMARY KEY,
      person      TEXT NOT NULL,
      category    TEXT NOT NULL,
      description TEXT NOT NULL,
      amount      INTEGER NOT NULL CHECK (amount > 0),
      date        TEXT NOT NULL,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  await query(`CREATE TABLE IF NOT EXISTS seeds (name TEXT PRIMARY KEY)`);
  // A single statement, therefore atomic: the notebook is loaded exactly once
  // and expenses deleted later never come back.
  await query(
    `WITH first_run AS (
       INSERT INTO seeds (name) VALUES ('notebook')
       ON CONFLICT DO NOTHING RETURNING name
     )
     INSERT INTO expenses (id, person, category, description, amount, date)
     SELECT s.id, s.person, s.category, s.description, s.amount, s.date
     FROM first_run, json_to_recordset($1::json) AS s(
       id TEXT, person TEXT, category TEXT, description TEXT, amount INTEGER, date TEXT
     )`,
    [JSON.stringify(seedExpenses)],
  );
  return query;
}

// Kept on globalThis so hot reloading does not open the database twice.
const globalCache = globalThis as unknown as { expensesDb?: Promise<Query> };

function getDb() {
  globalCache.expensesDb ??= initialize().catch((error) => {
    globalCache.expensesDb = undefined;
    throw error;
  });
  return globalCache.expensesDb;
}

export async function listExpenses() {
  const query = await getDb();
  return (await query(
    `SELECT id, person, category, description, amount, date
     FROM expenses ORDER BY date DESC, created_at DESC, id`,
  )) as Expense[];
}

export async function createExpense(input: ExpenseInput) {
  const query = await getDb();
  await query(
    `INSERT INTO expenses (id, person, category, description, amount, date)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [crypto.randomUUID(), input.person, input.category, input.description, input.amount, input.date],
  );
}

/** Returns false when the expense no longer exists. */
export async function updateExpense(id: string, input: ExpenseInput) {
  const query = await getDb();
  const rows = await query(
    `UPDATE expenses
     SET person = $2, category = $3, description = $4, amount = $5, date = $6
     WHERE id = $1 RETURNING id`,
    [id, input.person, input.category, input.description, input.amount, input.date],
  );
  return rows.length > 0;
}

export async function deleteExpense(id: string) {
  const query = await getDb();
  await query(`DELETE FROM expenses WHERE id = $1`, [id]);
}
