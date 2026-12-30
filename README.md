# SROL

Your life. Your goals. Your rhythm.

SROL is a responsive, local-first productivity dashboard built with React, TypeScript, Vite, Tailwind CSS, and Lucide icons.

## Features

- Create, complete, reopen, search, filter, and delete tasks
- Categories, priorities, and due dates
- Dashboard progress and upcoming task overview
- Five accent themes with dark and light appearances
- Task and appearance preferences persisted in this browser
- Responsive desktop and mobile layouts

The voice assistant entry point is a future integration placeholder; voice capture is not implemented yet. Tasks currently stay in browser local storage and are not synced between devices.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Create a production build with `npm run build`, then preview it using `npm run preview`.

## Environment and security

The app does not currently connect to Supabase. `.env.example` contains empty placeholders for future local configuration. Never put service-role keys, passwords, or other secrets in frontend code or commit them. Local `.env` files are ignored by Git.

## Project layout

```text
src/
  App.tsx       Dashboard, navigation, task interactions, and local persistence
  index.css     Theme tokens, visual styles, and responsive layouts
  main.tsx      React application entry point
public/         Static public assets
```
