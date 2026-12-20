import { describe, expect, it } from "vitest";
import { sumAmounts, type Category, type Person } from "./expenses";
import { formatPesos, formatShortDate } from "./format";
import { seedExpenses } from "./seed-data";
import { parseExpense } from "./validation";

const validFields = {
  person: "jhon",
  category: "builder",
  amount: "1.250.000",
  description: "",
  date: "2026-12-20",
};

function parse(overrides: Partial<typeof validFields> = {}) {
  const formData = new FormData();
  for (const [name, value] of Object.entries({ ...validFields, ...overrides })) {
    formData.set(name, value);
  }
  return parseExpense(formData);
}

describe("parseExpense", () => {
  it("parses formatted amounts and fills in a default description", () => {
    expect(parse()).toEqual({
      ok: true,
      data: { ...validFields, amount: 1_250_000, description: "Pago maestro" },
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
