# Gastos de obra

Shared list of what Jhon and Duvan have spent on the construction work: materials, builder payments and electrician payments. Built with Next.js and Postgres.

## Development

```bash
npm install
npm run dev
```

No setup is needed: without `DATABASE_URL` the app uses an embedded Postgres stored in `.data`. Delete that folder to go back to the notebook data.

Checks: `npm run lint`, `npm test`, `npm run build`.

## Deploying to Vercel

1. Push the project to GitHub and import it in Vercel.
2. In the project, go to **Storage → Create Database → Neon (Postgres)** and connect it. This sets `DATABASE_URL`.
3. Redeploy. Tables and notebook data are created the first time the app is opened.

The app has no password: anyone with the link can see and change the expenses.

`lib/seed-data.ts` is loaded only once. After that, make changes from the app.
