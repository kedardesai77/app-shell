# App Shell

A starter shell for a web app: Next.js (App Router, TypeScript, Tailwind),
Postgres via Prisma, and Clerk for login auth — already wired together so
you can skip the plumbing and start designing the actual app.

What's included:

- **Auth** — Clerk handles sign-up/sign-in/sessions. A webhook
  (`src/app/api/webhooks/clerk/route.ts`) mirrors each Clerk user into your
  own Postgres `Profile` table, so the rest of the app just queries your
  database instead of calling out to Clerk.
- **Database** — Postgres + Prisma (`prisma/schema.prisma`). Two models:
  `Profile` (synced from Clerk) and `Note` (a tiny example CRUD resource —
  copy this pattern for your real domain objects).
- **Profile page** (`/profile`) — view/edit name + bio, backed by the
  database.
- **Dashboard** (`/dashboard`) — protected page with a working
  create/list/delete example (Notes) so you have a real CRUD reference to
  extend.
- **Deploy config** for Railway (`railway.toml`).

## Project structure

```
src/
  app/
    page.tsx               landing page (public)
    sign-in/[[...sign-in]]  Clerk sign-in
    sign-up/[[...sign-up]]  Clerk sign-up
    dashboard/              protected, example CRUD (Notes)
    profile/                protected, profile view/edit
    api/
      profile/              GET/PATCH the signed-in user's profile
      notes/                 example CRUD API (copy this for real resources)
      webhooks/clerk/        keeps Profile table in sync with Clerk
      health/                unauthenticated healthcheck for Railway
  components/Nav.tsx
  lib/prisma.ts             Prisma client singleton
  middleware.ts             route protection (Clerk)
prisma/schema.prisma
railway.toml
```

## 1. Local setup

Requires Node 20+ and a Postgres database (local, or a free one from
[Neon](https://neon.tech) / [Railway](https://railway.app) works fine for
dev too).

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

- `DATABASE_URL` — your Postgres connection string.
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` — from
  [dashboard.clerk.com](https://dashboard.clerk.com) → your app → **API Keys**.
- `CLERK_WEBHOOK_SECRET` — see step 2 below (you can leave this blank for
  now and come back to it; profile syncing just won't work locally until
  it's set, and you can run `npm run db:seed` to sanity-check the DB
  connection without it).

Push the schema and start the dev server:

```bash
npm run db:push
npm run dev
```

Visit `http://localhost:3000`, sign up, then check `/profile` and
`/dashboard`.

## 2. Wire up the Clerk webhook (local dev)

Clerk needs to reach your webhook endpoint over the internet, so for local
dev use the [Clerk CLI](https://clerk.com/docs/webhooks/sync-data#test-an-endpoint-locally)
or a tunnel like `ngrok`:

```bash
ngrok http 3000
```

Then in the Clerk dashboard → **Webhooks** → **Add Endpoint**:

- URL: `https://<your-ngrok-domain>/api/webhooks/clerk`
- Events: `user.created`, `user.updated`, `user.deleted`
- Copy the **Signing Secret** into `CLERK_WEBHOOK_SECRET` in `.env.local`,
  restart `npm run dev`.

Without this, sign-up still works (Clerk handles it), but a row won't
appear in your `Profile` table until the webhook fires — which is why
`/profile` shows a "still being created" message until then.

## 3. Deploy to Railway

1. Push this repo to GitHub.
2. [railway.app](https://railway.app) → **New Project** → **Deploy from
   GitHub repo**.
3. In the same project, **+ New** → **Database** → **PostgreSQL**. Railway
   creates `DATABASE_URL` automatically and makes it available to your app
   service — reference it as a variable (`${{Postgres.DATABASE_URL}}`) or
   copy it directly, depending on how Railway's UI presents it at the time.
4. On your app service → **Variables**, add everything else from
   `.env.example`:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `CLERK_WEBHOOK_SECRET`
   - the four `NEXT_PUBLIC_CLERK_*_URL` redirect vars
5. Deploy. Railway builds with Nixpacks using `railway.toml`
   (`npm run build`, which also runs `prisma generate`), then starts with
   `npx prisma migrate deploy && npm run start` — so your production schema
   stays current on every deploy.
6. Once deployed, go back to Clerk's dashboard and add a **second**
   webhook endpoint pointing at `https://<your-railway-domain>/api/webhooks/clerk`
   (same events as step 2), and set `CLERK_WEBHOOK_SECRET` to that
   endpoint's signing secret in Railway's variables.
7. In Clerk's dashboard, also add your Railway domain under **Domains** so
   sign-in/sign-up redirects work in production.

After that, every `git push` redeploys automatically.

## 4. Building your real app on this

- New database tables → add a model to `prisma/schema.prisma`, run
  `npm run db:migrate` locally (commit the generated migration), Railway
  applies it automatically on deploy via `prisma migrate deploy`.
- New protected pages → add them under `src/app/`; the middleware in
  `src/middleware.ts` protects everything by default except the routes
  listed in `isPublicRoute` — add new public routes there if needed.
- New CRUD API → copy `src/app/api/notes/` as the template.

## Useful commands

| Command              | What it does                                  |
|-----------------------|------------------------------------------------|
| `npm run dev`         | Start the dev server                           |
| `npm run db:push`     | Push the Prisma schema to your DB (no migration history) |
| `npm run db:migrate`  | Create + apply a migration (use once schema is stable) |
| `npm run db:studio`   | Open Prisma Studio (browse/edit data visually) |
| `npm run db:seed`     | Sanity-check the DB connection                 |
| `npm run build`       | Production build                               |
