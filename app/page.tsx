import { ExpenseBoard } from "@/components/expense-board";
import { isDatabaseConfigured, listExpenses } from "@/lib/db";

// Always read fresh data: the app is used from several devices.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  if (!isDatabaseConfigured()) {
    return (
      <main className="notice">
        <h1>Falta conectar la base de datos</h1>
        <p>
          En Vercel, abre el proyecto, entra a <b>Storage</b>, crea una base{" "}
          <b>Neon (Postgres)</b>, conéctala a este proyecto y vuelve a desplegar.
        </p>
      </main>
    );
  }

  return <ExpenseBoard expenses={await listExpenses()} />;
}
