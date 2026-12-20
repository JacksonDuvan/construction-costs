import { CATEGORIES, PEOPLE, type Category, type Expense, type Person } from "./expenses";
import { onlyDigits } from "./format";

/** Keeps amounts inside the range of a Postgres INTEGER. */
const MAX_AMOUNT = 2_000_000_000;
export const MAX_DESCRIPTION_LENGTH = 120;

const DEFAULT_DESCRIPTIONS: Record<Category, string> = {
  materials: "Material",
  builder: "Pago maestro",
  electrician: "Maestro luz",
};

export type ExpenseInput = Omit<Expense, "id">;

type ParseResult =
  | { ok: true; data: ExpenseInput }
  | { ok: false; error: string };

const isPerson = (value: string): value is Person => Object.hasOwn(PEOPLE, value);
const isCategory = (value: string): value is Category =>
  Object.hasOwn(CATEGORIES, value);

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // Rejects dates that JavaScript would roll over, such as February 31.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function parseExpense(formData: FormData): ParseResult {
  const field = (name: string) => String(formData.get(name) ?? "").trim();
  const fail = (error: string): ParseResult => ({ ok: false, error });

  const person = field("person");
  const category = field("category");
  const date = field("date");
  const amount = Number(onlyDigits(field("amount")));

  if (!isPerson(person)) return fail("Elige quién pagó.");
  if (!isCategory(category)) return fail("Elige el tipo de gasto.");
  if (!amount) return fail("Escribe el valor del gasto.");
  if (amount > MAX_AMOUNT) return fail("El valor es demasiado alto. Revisa los ceros.");
  if (!isValidDate(date)) return fail("Elige la fecha del gasto.");

  const description =
    field("description").slice(0, MAX_DESCRIPTION_LENGTH) ||
    DEFAULT_DESCRIPTIONS[category];

  return { ok: true, data: { person, category, description, amount, date } };
}
