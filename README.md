# FitTrack - Workout Tracker

A fitness tracking web app for logging workouts, tracking personal records, and visualizing progress over time.

**Live Demo:** https://kuyuh02.github.io/FitnessApp/

The app is fully static and has no backend, database, or accounts. Workouts are stored in the browser (localStorage), so the site has no services to keep running. Use the built-in export and import to back up data or move it between devices.

---

## Features

- **Workout logging** - exercises, sets, reps, and weight, plus custom exercises
- **Workout history** - view and delete past workouts on the dashboard
- **Personal records** - best lift per exercise, computed from your history
- **Progress charts** - weight over time per exercise (Recharts)
- **Backup and restore** - export all data to a JSON file; import by merging or replacing
- **Sample data** - one click to load demo workouts and explore the charts
- **Mobile responsive**

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (static export), TypeScript, Tailwind CSS |
| Storage | Browser localStorage, with JSON export/import |
| Charts | Recharts |
| Hosting | GitHub Pages (deployed by GitHub Actions) |

---

## Getting Started

Requires Node.js 20.9 or newer.

```bash
cd client
npm install
npm run dev
```

Open http://localhost:3000.

To produce the static site: `npm run build` writes plain files to `client/out`.

---

## Deployment

Pushing to `main` builds and deploys the site through `.github/workflows/deploy.yml`.

One-time setup: in the GitHub repo, go to Settings, then Pages, and set Source to "GitHub Actions".

The workflow sets `NEXT_PUBLIC_BASE_PATH` to the repository name so the site works under `/<repo-name>/`. On a host that serves from the domain root (for example Cloudflare Pages), leave that variable unset, use `npm run build` as the build command, `out` as the output directory, and `client` as the root directory.

---

## Data and backups

Data lives only in the browser it was entered in. Clearing site data erases it, and it does not sync across devices. The backup file is a JSON document containing your workouts and custom exercises. Importing with "merge" adds workouts that are not already present (matched by workout ID); "replace" overwrites everything in the current browser.

---

## Previous version

An earlier full-stack version (Express API, PostgreSQL on Supabase, Clerk authentication) is preserved on the `full-stack-version` branch.

---

## Author

Martin - [GitHub](https://github.com/KuYuh02)
