"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import {
  deleteExpenseAction,
  saveExpenseAction,
  type ActionResult,
} from "@/app/actions";
import {
  CATEGORIES,
  PEOPLE,
  categoryKeys,
  personKeys,
  type Category,
  type Expense,
  type Person,
} from "@/lib/expenses";
import { formatThousands, onlyDigits } from "@/lib/format";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/validation";

const MAX_AMOUNT_DIGITS = 10;

/** Today in the device's time zone, as YYYY-MM-DD. */
function today() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function formatAmountInput(text: string) {
  const amount = Number(onlyDigits(text).slice(0, MAX_AMOUNT_DIGITS));
  return amount ? formatThousands(amount) : "";
}

type Props = {
  /** The expense to edit, or null to create a new one. */
  expense: Expense | null;
  defaultPerson: Person | null;
  defaultCategory: Category | null;
  onClose: () => void;
};

export function ExpenseForm({ expense, defaultPerson, defaultCategory, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [amount, setAmount] = useState(expense ? formatThousands(expense.amount) : "");
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const closeDialog = () => dialogRef.current?.close();

  const run = (action: () => Promise<ActionResult>) =>
    startTransition(async () => {
      setError(null);
      try {
        const result = await action();
        if (result.error) setError(result.error);
        else closeDialog();
      } catch {
        setError("No hay conexión. Intenta de nuevo.");
      }
    });

  // onSubmit instead of the action prop, which would reset the fields on error.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    run(() => saveExpenseAction(expense?.id ?? null, formData));
  };

  return (
    <dialog
      ref={dialogRef}
      className="sheet"
      aria-labelledby="expense-form-title"
      onClose={onClose}
      onMouseDown={(event) => {
        // The dialog itself is only hit when pressing the backdrop.
        if (event.target === event.currentTarget) closeDialog();
      }}
    >
      <form onSubmit={handleSubmit}>
        <div className="sheet-header">
          <h2 id="expense-form-title">{expense ? "Editar gasto" : "Agregar gasto"}</h2>
          <button type="button" className="close" onClick={closeDialog}>
            Cerrar
          </button>
        </div>

        <fieldset>
          <legend>¿Quién pagó?</legend>
          <div className="options">
            {personKeys.map((key) => (
              <label key={key} className={key}>
                <input
                  type="radio"
                  name="person"
                  value={key}
                  required
                  defaultChecked={(expense?.person ?? defaultPerson) === key}
                />
                <span>{PEOPLE[key]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Tipo de gasto</legend>
          <div className="options">
            {categoryKeys.map((key) => (
              <label key={key}>
                <input
                  type="radio"
                  name="category"
                  value={key}
                  defaultChecked={
                    (expense?.category ?? defaultCategory ?? "materials") === key
                  }
                />
                <span>{CATEGORIES[key]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="field">
          <span>Valor</span>
          <span className="money">
            <input
              name="amount"
              inputMode="numeric"
              autoComplete="off"
              placeholder="0"
              required
              value={amount}
              onChange={(event) => setAmount(formatAmountInput(event.target.value))}
            />
          </span>
        </label>

        <div className="field-row">
          <label className="field">
            <span>Descripción</span>
            <input
              name="description"
              maxLength={MAX_DESCRIPTION_LENGTH}
              autoComplete="off"
              placeholder="Cemento, tejas…"
              defaultValue={expense?.description}
            />
          </label>
          <label className="field">
            <span>Fecha</span>
            <input
              name="date"
              type="date"
              required
              defaultValue={expense?.date ?? today()}
            />
          </label>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        {expense && isConfirmingDelete ? (
          <div className="form-actions">
            <p>¿Eliminar «{expense.description}»? No se puede deshacer.</p>
            <button
              type="button"
              className="button-secondary"
              onClick={() => setIsConfirmingDelete(false)}
            >
              Conservar
            </button>
            <button
              type="button"
              className="button-danger"
              disabled={isPending}
              onClick={() => run(() => deleteExpenseAction(expense.id))}
            >
              {isPending ? "Eliminando…" : "Sí, eliminar"}
            </button>
          </div>
        ) : (
          <div className="form-actions">
            {expense && (
              <button
                type="button"
                className="button-secondary"
                onClick={() => setIsConfirmingDelete(true)}
              >
                Eliminar
              </button>
            )}
            <button className="button-primary" disabled={isPending}>
              {isPending ? "Guardando…" : expense ? "Guardar cambios" : "Guardar gasto"}
            </button>
          </div>
        )}
      </form>
    </dialog>
  );
}
