import { getContractBalances, type ContractBalance } from "@/lib/contracts";
import type { Expense } from "@/lib/expenses";
import { formatPesos } from "@/lib/format";

function balanceLabel({ owed, overpaid }: ContractBalance) {
  if (overpaid > 0) return `${formatPesos(overpaid)} de más`;
  return owed > 0 ? formatPesos(owed) : "Pagado";
}

export function ContractBalances({ expenses }: { expenses: Expense[] }) {
  const balances = getContractBalances(expenses);
  const totalOwed = balances.reduce((total, balance) => total + balance.owed, 0);

  return (
    <section className="balances" aria-labelledby="balances-title">
      <div className="balances-total">
        <h2 id="balances-title">Falta por pagar</h2>
        <strong>{formatPesos(totalOwed)}</strong>
      </div>
      <ul>
        {balances.map((balance) => (
          <li key={balance.category}>
            <span className="balance-row">
              <span>{balance.name}</span>
              <strong>{balanceLabel(balance)}</strong>
            </span>
            <span className="balance-bar" aria-hidden="true">
              <span
                style={{ width: `${Math.min(balance.paid / balance.agreed, 1) * 100}%` }}
              />
            </span>
            <span className="balance-meta">
              Pagado {formatPesos(balance.paid)} de {formatPesos(balance.agreed)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
