# Saltline Builders — deploy guide

The site runs on Next.js 16 and keeps its data in Turso (libSQL). Production: **https://saltline-cliff.vercel.app**

Source: https://github.com/atyam972-ops/saltline-builders

Full setup and usage instructions are in [README.md](README.md).

## 1. Environment variables

Add these in **Vercel → Project → Settings → Environment Variables** for Production, Preview and Development:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Turso database URL, for example `libsql://your-db-your-name.turso.io` |
| `DATABASE_AUTH_TOKEN` | Turso database token |

Create the database and token with the Turso CLI:

```bash
turso auth signup
turso db create saltline-builders
turso db show saltline-builders --url
turso db tokens create saltline-builders
```

Tables and the four demo projects are created automatically on the first request.

## 2. Deploy to Vercel

Link the folder once (the `.vercel` folder is not in Git):

```bash
npm i -g vercel
vercel login
vercel link      # choose the existing project: saltline-cliff
```

Then deploy to production:

```bash
vercel deploy --prod --yes
```

On a machine with a `VERCEL_TOKEN` secret:

```bash
export VERCEL_TOKEN=...   # keep it in the secret store; never write it in a file
npx vercel@latest deploy --prod --yes
```

Verify:

```bash
curl -I https://saltline-cliff.vercel.app
curl -I https://saltline-cliff.vercel.app/projects/cliff-house
```

Both must return `200`.

## 3. Roll back

In the Vercel dashboard open **Deployments**, open the previous working deployment and choose **Promote to Production**. No code change is needed.

## 4. Pages

- `/` — home (Cliff House)
- `/projects`, `/projects/[slug]` — projects and single project pages
- `/about`, `/contact`
- `/cms` — sales desk: overview, projects and stock, enquiries, site content
- `/cms` has **no sign-in**; it is a demo screen, not a secure portal.

## 5. Local development

```bash
npm ci
npm run dev
```

With no `DATABASE_URL`, the app writes a SQLite file at `data/saltline.db`. Open http://localhost:3000.

## 6. Checks before a deploy

```bash
npx tsc --noEmit
npm run build
```

## 7. What not to upload to Vercel

`.vercelignore` already excludes `node_modules`, `.next`, `data`, `shots`, `portfolio-pack`, build folders and log files. `.env.local` stays local and is never committed to Git.
