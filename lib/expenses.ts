export const PEOPLE = { jhon: "Jhon", duvan: "Duvan" } as const;

export const CATEGORIES = {
  materials: "Materiales",
  builder: "Pagos maestro",
  electrician: "Pagos luz",
} as const;

export type Person = keyof typeof PEOPLE;
export type Category = keyof typeof CATEGORIES;

export type Expense = {
  id: string;
  person: Person;
  category: Category;
  description: string;
  /** Whole Colombian pesos. */
  amount: number;
  /** YYYY-MM-DD */
  date: string;
};

export const personKeys = Object.keys(PEOPLE) as Person[];
export const categoryKeys = Object.keys(CATEGORIES) as Category[];

export const sumAmounts = (expenses: Expense[]) =>
  expenses.reduce((total, expense) => total + expense.amount, 0);

/** Groups expenses by YYYY-MM, keeping their order. */
export function groupByMonth(expenses: Expense[]) {
  const months = new Map<string, Expense[]>();
  for (const expense of expenses) {
    const key = expense.date.slice(0, 7);
    const month = months.get(key);
    if (month) month.push(expense);
    else months.set(key, [expense]);
  }
  return months;
}
