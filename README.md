# SROL

**Your life. Your goals. Your rhythm.**

SROL is a responsive personal productivity dashboard for organizing everyday tasks. It is built with React, TypeScript, Vite, Tailwind CSS, and Lucide icons.

## Live app

The app is hosted on Cloudflare Workers:

<https://srol.saniyabegum63096.workers.dev/>

## Features

- Create an account with an email address, password, and your own display name.
- Sign in and sign out; each account can access only its own tasks.
- Create tasks with a category, priority, and due date.
- Mark tasks complete or reopen them; delete tasks when they are no longer needed.
- Search task titles and filter by all, today, upcoming, or completed.
- Track the completion percentage for the tasks currently in the list.
- Choose from five accent themes and switch between dark and light appearance.
- Use the responsive layout on desktop and mobile screens.

### Current scope and limitations

Authentication and task storage use Supabase. Tasks are associated with the signed-in account and protected by row-level security. Theme and appearance preferences remain local to the current browser.

The weekly productivity chart, habit streak, and several sidebar destinations are presentation placeholders, not connected features. The voice-assistant card currently opens the task form; it does not record or transcribe audio. Existing tasks saved by the old local-only version are not automatically copied into a new account.

## Configure authentication

The public app needs a Supabase project before sign-in and task syncing can work:

1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in its SQL Editor. The script creates the per-user tasks table and row-level security policies.
2. In Supabase **Authentication → URL Configuration**, set the Site URL to `https://srol.saniyabegum63096.workers.dev` and add that URL and `http://localhost:5173` to the allowed redirect URLs.
3. In the Supabase project settings, copy the Project URL and the public anon/publishable key. In Cloudflare, open the `srol` Worker **Settings → Build → Build variables and secrets** and add:
   - `VITE_SUPABASE_URL` = the Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = the public anon/publishable key
4. Save the build variables and redeploy the Worker. If email confirmation is enabled in Supabase, new users must confirm their email before signing in.

For local development, copy `.env.example` to `.env.local` and fill in the same values. Never put a Supabase service-role key in the browser app or commit it; the public key is safe to expose only because row-level security is enabled.

## Run locally

Use Node.js 22 or later and npm.

```sh
npm install
npm run dev
```

Vite prints the local development URL. To create and preview a production build:

```sh
npm run build
npm run preview
```

Run the configured linter with:

```sh
npm run lint
```

## Deployment

The Cloudflare Worker is connected to this repository's `main` branch. Its build command is `npm run build`, its deploy command is `npx wrangler deploy`, and its root directory is `/`. Pushing a change to `main` triggers a build and deployment.

## Security and privacy

- Do not add credentials, API keys, or personal data to source files or commit them. Browser-delivered frontend code is public to every visitor.
- `.env` and `.env.*` files are ignored by Git; `.env.example` is an intentionally safe template. Vite `VITE_*` values are included in browser code and are not private secrets.
- The Supabase anon/publishable key must be paired with the row-level security policies in `supabase/schema.sql`. Never use the service-role key in this frontend.
- Review dependency updates and workflow changes before merging them.

## Project layout

```text
public/                       Static assets
src/App.tsx                   Dashboard, task interactions, and local persistence
src/AuthScreen.tsx            Sign-up and sign-in forms
src/lib/supabase.ts           Supabase client and task database types
src/index.css                 Theme tokens, visual styles, and responsive layouts
src/main.tsx                  React application entry point
supabase/schema.sql           Tasks table and per-user row-level security
vite.config.ts                Vite plugins and deployment asset base
```
