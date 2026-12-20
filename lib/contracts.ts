import { sumAmounts, type Category, type Expense } from "./expenses";

type Contract = {
  category: Category;
  name: string;
  /** Full price agreed with the contractor, in whole Colombian pesos. */
  agreed: number;
};

export const CONTRACTS: Contract[] = [
  { category: "builder", name: "Maestro de obra", agreed: 33_000_000 },
  { category: "electrician", name: "Maestro de luz", agreed: 5_500_000 },
];

export type ContractBalance = Contract & {
  paid: number;
  /** Amount still owed. Never negative. */
  owed: number;
  /** Amount paid above the agreed price. */
  overpaid: number;
};

/** Compares each agreed price with what everyone has paid so far. */
export function getContractBalances(expenses: Expense[]): ContractBalance[] {
  return CONTRACTS.map((contract) => {
    const paid = sumAmounts(
      expenses.filter((expense) => expense.category === contract.category),
    );
    return {
      ...contract,
      paid,
      owed: Math.max(contract.agreed - paid, 0),
      overpaid: Math.max(paid - contract.agreed, 0),
    };
  });
}
