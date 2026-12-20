import { CATEGORIES, PEOPLE, type Category, type Expense, type Person } from "./expenses";
import { onlyDigits } from "./format";

/** Keeps amounts inside the range of a Postgres INTEGER. */
const MAX_AMOUNT = 2_000_000_000;
export const MAX_DESCRIPTION_LENGTH = 120;

export type ExpenseInput = Omit<Expense, "id">;

/** Raw form values, before validation. */
export type ExpenseDraft = Record<keyof ExpenseInput, string>;

type ParseResult =
  | { ok: true; data: ExpenseInput }
  | { ok: false; error: string };

/** The description is optional, so it is not listed here. */
const REQUIRED_FIELDS = {
  person: "quién pagó",
  category: "tipo de gasto",
  amount: "valor",
  date: "fecha",
} as const;

const DEFAULT_DESCRIPTIONS: Record<Category, string> = {
  materials: "Material",
  builder: "Pago maestro",
  electrician: "Maestro luz",
};

const isPerson = (value: string): value is Person => Object.hasOwn(PEOPLE, value);
const isCategory = (value: string): value is Category =>
  Object.hasOwn(CATEGORIES, value);

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // Rejects dates that JavaScript would roll over, such as February 31.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** Labels of the required fields that are still empty, in form order. */
export function getMissingFields(draft: ExpenseDraft): string[] {
  const fields = Object.keys(REQUIRED_FIELDS) as (keyof typeof REQUIRED_FIELDS)[];
  return fields
    .filter((field) =>
      field === "amount" ? !Number(onlyDigits(draft.amount)) : !draft[field].trim(),
    )
    .map((field) => REQUIRED_FIELDS[field]);
}

export function parseExpense(draft: ExpenseDraft): ParseResult {
  const fail = (error: string): ParseResult => ({ ok: false, error });

  const missing = getMissingFields(draft);
  if (missing.length > 0) return fail(`Falta: ${missing.join(", ")}.`);

  const { person, category, date } = draft;
  const amount = Number(onlyDigits(draft.amount));

  if (!isPerson(person)) return fail("Elige quién pagó.");
  if (!isCategory(category)) return fail("Elige el tipo de gasto.");
  if (amount > MAX_AMOUNT) return fail("El valor es demasiado alto. Revisa los ceros.");
  if (!isValidDate(date)) return fail("La fecha no es válida.");

  const description =
    draft.description.trim().slice(0, MAX_DESCRIPTION_LENGTH) ||
    DEFAULT_DESCRIPTIONS[category];

  return { ok: true, data: { person, category, description, amount, date } };
}
