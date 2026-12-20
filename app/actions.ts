"use server";

import { revalidatePath } from "next/cache";
import { createExpense, deleteExpense, updateExpense } from "@/lib/db";
import { parseExpense } from "@/lib/validation";

export type ActionResult = { error?: string };

export async function saveExpenseAction(
  id: string | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = parseExpense(formData);
  if (!parsed.ok) return { error: parsed.error };

  try {
    if (id === null) {
      await createExpense(parsed.data);
    } else if (!(await updateExpense(String(id), parsed.data))) {
      return { error: "Este gasto ya fue eliminado desde otro dispositivo." };
    }
  } catch (error) {
    console.error("Failed to save expense", error);
    return { error: "No se pudo guardar. Revisa la conexión e intenta de nuevo." };
  }

  revalidatePath("/");
  return {};
}

export async function deleteExpenseAction(id: string): Promise<ActionResult> {
  try {
    await deleteExpense(String(id));
  } catch (error) {
    console.error("Failed to delete expense", error);
    return { error: "No se pudo eliminar. Revisa la conexión e intenta de nuevo." };
  }

  revalidatePath("/");
  return {};
}
