import { describe, expect, it } from "vitest";
import { getContractBalances } from "./contracts";
import { seedExpenses } from "./seed-data";

describe("getContractBalances", () => {
  it("subtracts what both people paid from each agreed price", () => {
    expect(getContractBalances(seedExpenses)).toMatchObject([
      { category: "builder", paid: 17_900_000, owed: 15_100_000, overpaid: 0 },
      { category: "electrician", paid: 5_300_000, owed: 200_000, overpaid: 0 },
    ]);
  });

  it("reports overpayment instead of a negative debt", () => {
    const [expense] = seedExpenses;
    const [, electrician] = getContractBalances([
      { ...expense, category: "electrician", amount: 6_000_000 },
    ]);
    expect(electrician).toMatchObject({ owed: 0, overpaid: 500_000 });
  });
});
