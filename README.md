# SROL

**Your life. Your goals. Your rhythm.**

SROL is a responsive personal productivity dashboard for organizing everyday tasks. It is built with React, TypeScript, Vite, Tailwind CSS, and Lucide icons.

## Live app

After GitHub Pages is configured to publish the `docs/` folder from `main`, the app is available at:

<https://saniyabegum-san.github.io/srol/>

## Features

- Create tasks with a category, priority, and due date.
- Mark tasks complete or reopen them; delete tasks when they are no longer needed.
- Search task titles and filter by all, today, upcoming, or completed.
- Track the completion percentage for the tasks currently in the list.
- Choose from five accent themes and switch between dark and light appearance.
- Use the responsive layout on desktop and mobile screens.

### Current scope and limitations

SROL is a frontend-only prototype. Tasks, theme, and appearance are saved in the current browser's `localStorage`; they are not accounts, backups, or cloud sync, and clearing browser data removes them. Each browser/device has its own data.

The sample profile, weekly productivity chart, habit streak, and several sidebar destinations are presentation placeholders, not connected features. The voice-assistant card currently opens the task form; it does not record or transcribe audio. Supabase and other backend services are not configured.

## Run locally

Use Node.js 22 (or Node.js 20.19 or later) and npm.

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

## Deployments

This project publishes its prebuilt static site from the `docs/` folder on `main`.

To configure this repository, open **Settings → Pages** and set **Build and deployment** to **Deploy from a branch**, select branch `main` and folder `/docs`, then save. GitHub will publish the site from that folder; no Actions runner is needed.

To update the published site after changing the app, run `npm run build:pages`, then commit and push the generated `docs/` files along with your source changes. The script uses `/srol/` for the project site's asset paths; local development keeps the root path.

## Security and privacy

- Do not add credentials, API keys, or personal data to source files or commit them. Browser-delivered frontend code is public to every visitor.
- `.env` and `.env.*` files are ignored by Git; `.env.example` is an intentionally safe template. Never place server-only secrets in a Vite `VITE_*` variable.
- The app has no authentication or server-side storage. Do not treat browser-local tasks as private or synced data.
- Review dependency updates and workflow changes before merging them.

## Project layout

```text
docs/                         Generated files published by GitHub Pages
public/                       Static assets
src/App.tsx                   Dashboard, task interactions, and local persistence
src/index.css                 Theme tokens, visual styles, and responsive layouts
src/main.tsx                  React application entry point
vite.config.ts                Vite plugins and deployment asset base
```
