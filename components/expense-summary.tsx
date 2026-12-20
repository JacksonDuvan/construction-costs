import {
  CATEGORIES,
  PEOPLE,
  categoryKeys,
  personKeys,
  sumAmounts,
  type Expense,
  type Person,
} from "@/lib/expenses";
import { formatPesos } from "@/lib/format";
import { ContractBalances } from "./contract-balances";
import { HardHatIcon } from "./hard-hat-icon";

type Props = {
  expenses: Expense[];
  selectedPerson: Person | null;
  onSelectPerson: (person: Person | null) => void;
};

export function ExpenseSummary({ expenses, selectedPerson, onSelectPerson }: Props) {
  const people = personKeys.map((person) => {
    const own = expenses.filter((expense) => expense.person === person);
    return {
      person,
      total: sumAmounts(own),
      breakdown: categoryKeys.map((category) => ({
        category,
        total: sumAmounts(own.filter((expense) => expense.category === category)),
      })),
    };
  });

  return (
    <header className="summary">
      <h1>Gastos de obra</h1>
      <p className="total">{formatPesos(sumAmounts(expenses))}</p>

      <div className="split-bar" aria-hidden="true">
        {people.map(({ person, total }) => (
          <span key={person} className={person} style={{ flexGrow: total }} />
        ))}
      </div>

      <div className="people">
        {people.map(({ person, total, breakdown }) => {
          const isSelected = selectedPerson === person;
          return (
            <button
              key={person}
              className={`person ${person}`}
              aria-pressed={isSelected}
              onClick={() => onSelectPerson(isSelected ? null : person)}
            >
              <span className="person-name">
                <HardHatIcon person={person} />
                {PEOPLE[person]}
              </span>
              <span className="person-total">{formatPesos(total)}</span>
              <span className="breakdown">
                {breakdown.map((item) => (
                  <span key={item.category}>
                    <span>{CATEGORIES[item.category]}</span>
                    <span>{formatPesos(item.total)}</span>
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <ContractBalances expenses={expenses} />
    </header>
  );
}
