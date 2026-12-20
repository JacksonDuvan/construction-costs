"use client";

export default function ErrorPage() {
  return (
    <main className="notice">
      <h1>No se pudieron cargar los gastos</h1>
      <p>Los datos siguen guardados. Revisa la conexión e intenta de nuevo.</p>
      <button className="button-primary" onClick={() => window.location.reload()}>
        Reintentar
      </button>
    </main>
  );
}
