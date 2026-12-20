import { describe, expect, it } from "vitest";
import { sumAmounts, type Category, type Person } from "./expenses";
import { formatPesos, formatShortDate } from "./format";
import { seedExpenses } from "./seed-data";
import { getMissingFields, parseExpense, type ExpenseDraft } from "./validation";

const validDraft: ExpenseDraft = {
  person: "jhon",
  category: "builder",
  amount: "1.250.000",
  description: " Primer pago ",
  date: "2026-12-20",
};

const parse = (overrides: Partial<ExpenseDraft> = {}) =>
  parseExpense({ ...validDraft, ...overrides });

describe("parseExpense", () => {
  it("parses formatted amounts and trims the description", () => {
    expect(parse()).toEqual({
      ok: true,
      data: { ...validDraft, amount: 1_250_000, description: "Primer pago" },
    });
  });

  it("falls back to a default description when it is blank", () => {
    expect(parse({ description: "  " })).toMatchObject({
      data: { description: "Pago maestro" },
    });
  });

  it.each([
    { person: "toString" },
    { category: "other" },
    { amount: "0" },
    { amount: "9999999999" },
    { date: "2026-02-31" },
    { date: "" },
  ])("rejects %o", (overrides) => {
    expect(parse(overrides).ok).toBe(false);
  });
});

describe("getMissingFields", () => {
  it("is empty when every field is filled in", () => {
    expect(getMissingFields(validDraft)).toEqual([]);
  });

  it("lists the empty fields in form order", () => {
    expect(
      getMissingFields({ ...validDraft, person: "", amount: "0", description: " " }),
    ).toEqual(["quién pagó", "valor"]);
  });
});

describe("format", () => {
  it("formats pesos and dates", () => {
    expect(formatPesos(12_450_000)).toBe("$12.450.000");
    expect(formatPesos(900)).toBe("$900");
    expect(formatShortDate("2026-12-05")).toBe("5 dic");
  });
});

describe("seedExpenses", () => {
  const total = (person: Person, category: Category) =>
    sumAmounts(
      seedExpenses.filter((e) => e.person === person && e.category === category),
    );

  it("has unique ids", () => {
    expect(new Set(seedExpenses.map((e) => e.id)).size).toBe(seedExpenses.length);
  });

  it("matches the notebook totals", () => {
    expect(total("duvan", "materials")).toBe(17_642_000);
    expect(total("duvan", "builder")).toBe(12_000_000);
    expect(total("duvan", "electrician")).toBe(1_700_000);
    expect(total("jhon", "builder")).toBe(5_900_000);
    expect(total("jhon", "electrician")).toBe(3_600_000);
  });
});
