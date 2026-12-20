import { PEOPLE, groupByMonth, sumAmounts, type Expense } from "@/lib/expenses";
import { formatMonth, formatPesos, formatShortDate } from "@/lib/format";
import { HardHatIcon } from "./hard-hat-icon";

type Props = {
  expenses: Expense[];
  onSelect: (expense: Expense) => void;
};

export function ExpenseList({ expenses, onSelect }: Props) {
  if (expenses.length === 0) {
    return <p className="empty">No hay gastos aquí todavía. Agrega el primero.</p>;
  }

  return [...groupByMonth(expenses)].map(([month, monthExpenses]) => (
    <section key={month}>
      <h2>
        <span>{formatMonth(month)}</span>
        <span>{formatPesos(sumAmounts(monthExpenses))}</span>
      </h2>
      <ul>
        {monthExpenses.map((expense) => (
          <li key={expense.id}>
            <button className="expense" onClick={() => onSelect(expense)}>
              <HardHatIcon person={expense.person} />
              <span className="expense-info">
                <span className="expense-description">{expense.description}</span>
                <span className="expense-meta">
                  {formatShortDate(expense.date)}, {PEOPLE[expense.person]}
                </span>
              </span>
              <span className="expense-amount">{formatPesos(expense.amount)}</span>
              <svg className="edit-icon" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3 17l1-4L13.5 3.5l3 3L7 16z" />
              </svg>
              <span className="visually-hidden">Editar</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  ));
}
