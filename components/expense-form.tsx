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
import {
  MAX_DESCRIPTION_LENGTH,
  getMissingFields,
  type ExpenseDraft,
} from "@/lib/validation";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";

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
  const [draft, setDraft] = useState<ExpenseDraft>(() => ({
    person: expense?.person ?? defaultPerson ?? "",
    category: expense?.category ?? defaultCategory ?? "materials",
    amount: expense ? formatThousands(expense.amount) : "",
    description: expense?.description ?? "",
    date: expense?.date ?? today(),
  }));
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const missingFields = getMissingFields(draft);

  const updateDraft = (changes: Partial<ExpenseDraft>) =>
    setDraft((current) => ({ ...current, ...changes }));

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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (missingFields.length > 0) return;
    run(() => saveExpenseAction(expense?.id ?? null, draft));
  };

  return (
    <>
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
                    checked={draft.person === key}
                    onChange={() => updateDraft({ person: key })}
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
                    checked={draft.category === key}
                    onChange={() => updateDraft({ category: key })}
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
                value={draft.amount}
                onChange={(event) =>
                  updateDraft({ amount: formatAmountInput(event.target.value) })
                }
              />
            </span>
          </label>

          <div className="field-row">
            <label className="field">
              <span>Descripción (opcional)</span>
              <input
                name="description"
                maxLength={MAX_DESCRIPTION_LENGTH}
                autoComplete="off"
                placeholder="Cemento, tejas…"
                value={draft.description}
                onChange={(event) => updateDraft({ description: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Fecha</span>
              <input
                name="date"
                type="date"
                required
                value={draft.date}
                onChange={(event) => updateDraft({ date: event.target.value })}
              />
            </label>
          </div>

          {error && !isConfirmingDelete && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {missingFields.length > 0 && (
            <p id="missing-fields" className="form-hint">
              Falta: {missingFields.join(", ")}
            </p>
          )}

          <div className="form-actions">
            {expense && (
              <button
                type="button"
                className="button-secondary"
                disabled={isPending}
                onClick={() => {
                  setError(null);
                  setIsConfirmingDelete(true);
                }}
              >
                Eliminar
              </button>
            )}
            <button
              className="button-primary"
              disabled={isPending || missingFields.length > 0}
              aria-describedby={missingFields.length > 0 ? "missing-fields" : undefined}
            >
              {isPending ? "Guardando…" : expense ? "Guardar cambios" : "Guardar gasto"}
            </button>
          </div>
        </form>
      </dialog>

      {expense && isConfirmingDelete && (
        <ConfirmDeleteDialog
          expense={expense}
          isPending={isPending}
          error={error}
          onConfirm={() => run(() => deleteExpenseAction(expense.id))}
          onCancel={() => {
            setError(null);
            setIsConfirmingDelete(false);
          }}
        />
      )}
    </>
  );
}
