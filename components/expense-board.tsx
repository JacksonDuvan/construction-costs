"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CATEGORIES,
  PEOPLE,
  categoryKeys,
  sumAmounts,
  type Category,
  type Expense,
  type Person,
} from "@/lib/expenses";
import { formatPesos } from "@/lib/format";
import { ExpenseForm } from "./expense-form";
import { ExpenseList } from "./expense-list";
import { ExpenseSummary } from "./expense-summary";

type FormState =
  | { mode: "closed" }
  | { mode: "create" }
  | { mode: "edit"; expense: Expense };

export function ExpenseBoard({ expenses }: { expenses: Expense[] }) {
  const router = useRouter();
  const [person, setPerson] = useState<Person | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [form, setForm] = useState<FormState>({ mode: "closed" });

  // Picks up changes made on another device when the user returns to the app.
  useEffect(() => {
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => document.removeEventListener("visibilitychange", refreshWhenVisible);
  }, [router]);

  const visibleExpenses = expenses.filter(
    (expense) =>
      (!person || expense.person === person) &&
      (!category || expense.category === category),
  );

  return (
    <div className="app">
      <ExpenseSummary
        expenses={expenses}
        selectedPerson={person}
        onSelectPerson={setPerson}
      />

      <main className="expenses">
        <div className="filters" role="group" aria-label="Filtrar por tipo de gasto">
          <button aria-pressed={category === null} onClick={() => setCategory(null)}>
            Todos
          </button>
          {categoryKeys.map((key) => (
            <button
              key={key}
              aria-pressed={category === key}
              onClick={() => setCategory(key)}
            >
              {CATEGORIES[key]}
            </button>
          ))}
        </div>

        <div className="subtotal">
          <span>
            {person ? PEOPLE[person] : "Jhon y Duvan"}, {visibleExpenses.length}{" "}
            {visibleExpenses.length === 1 ? "gasto" : "gastos"}
            {person && (
              <button className="link" onClick={() => setPerson(null)}>
                Ver ambos
              </button>
            )}
          </span>
          <strong>{formatPesos(sumAmounts(visibleExpenses))}</strong>
        </div>

        <ExpenseList
          expenses={visibleExpenses}
          onSelect={(expense) => setForm({ mode: "edit", expense })}
        />
      </main>

      <div className="action-bar">
        <button className="button-primary" onClick={() => setForm({ mode: "create" })}>
          Agregar gasto
        </button>
      </div>

      {form.mode !== "closed" && (
        <ExpenseForm
          expense={form.mode === "edit" ? form.expense : null}
          defaultPerson={person}
          defaultCategory={category}
          onClose={() => setForm({ mode: "closed" })}
        />
      )}
    </div>
  );
}
