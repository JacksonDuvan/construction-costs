"use client";

import { useEffect, useRef } from "react";
import { PEOPLE, type Expense } from "@/lib/expenses";
import { formatPesos, formatShortDate } from "@/lib/format";

type Props = {
  expense: Expense;
  isPending: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDeleteDialog({
  expense,
  isPending,
  error,
  onConfirm,
  onCancel,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="confirm"
      role="alertdialog"
      aria-labelledby="confirm-delete-title"
      aria-describedby="confirm-delete-details"
      onCancel={(event) => {
        // Escape must not hide the dialog while the expense is being deleted.
        if (isPending) event.preventDefault();
      }}
      onClose={onCancel}
    >
      <h2 id="confirm-delete-title">¿Eliminar este gasto?</h2>
      <div id="confirm-delete-details">
        <p className="confirm-expense">
          <span>{expense.description}</span>
          <strong>{formatPesos(expense.amount)}</strong>
          <span className="expense-meta">
            {formatShortDate(expense.date)}, {PEOPLE[expense.person]}
          </span>
        </p>
        <p>Se borrará para los dos y no se puede recuperar.</p>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="form-actions">
        {/* First in the dialog, so it gets the initial focus. */}
        <button
          type="button"
          className="button-secondary"
          disabled={isPending}
          onClick={() => dialogRef.current?.close()}
        >
          Cancelar
        </button>
        <button
          type="button"
          className="button-danger"
          disabled={isPending}
          onClick={onConfirm}
        >
          {isPending ? "Eliminando…" : "Sí, eliminar"}
        </button>
      </div>
    </dialog>
  );
}
