# FitTrack - Workout Tracker

A fitness tracking web app for logging workouts, timing rest between sets, tracking personal records, and visualizing progress over time.

**Live Demo:** https://github.com/KuYuh02/FrontEndFitness

FitTrack is a fully static app with no backend, database, or accounts. Workouts are stored in the browser (localStorage), so the site has no services to keep running. Built-in export and import let you back up your data or move it between devices.

---

## Screenshots

### Home

![FitTrack home page](docs/screenshots/home.png)

### Log a workout

Pick a preset, log sets with prefilled reps and weight, and let the rest timer count down between sets.

![FitTrack workout logging page with a preset selected and the rest timer running](docs/screenshots/log-workout.png)

### Progress

A muscle balance radar compares your recent training with the previous period, alongside a weekly trend chart.

![FitTrack progress page with a muscle balance radar chart and weekly trend](docs/screenshots/progress.png)

---

## Features

- **Workout logging** - exercises, sets, reps, and weight, with support for custom exercises
- **Preset workouts** - Push, Pull, Legs, Upper, Lower, Full Body, and Arms templates that fill in the workout name and list the exercises to hit
- **Smart prefill** - picking an exercise fills in your last logged reps and weight, and values stay filled in so repeating a set takes one tap
- **Rest timer** - starts automatically after each set (3 minutes by default), with quick-pick and custom durations, +/- 30 second adjustments, skip, and a countdown in the browser tab title
- **Rest alerts** - an on-screen notification when the timer reaches zero, plus an optional sound
- **Progress overview** - a muscle balance radar chart that compares the last 4 or 12 weeks against the previous period (by sets or volume), and a 12-week trend chart
- **Personal records** - best lift per exercise, computed from your history, with a weight-over-time chart for each exercise
- **Dashboard** - summary stats and a history of past workouts, grouped by exercise
- **Backup and restore** - export all data to a JSON file; import by merging or replacing
- **Sample data** - one click to load demo workouts and explore the charts
- **Responsive design** - top navigation on desktop and a bottom tab bar on mobile, with motion that respects reduced-motion settings

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (static export), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Charts | Recharts |
| Icons | lucide-react |
| Storage | Browser localStorage, with JSON export and import |
| Hosting | GitHub Pages, deployed by GitHub Actions |

---

## Getting Started

Requires Node.js 20.9 or newer.

```bash
cd client
npm install
npm run dev
```

Open http://localhost:3000.

To produce the static site, run `npm run build`. The output is written to `client/out` as plain HTML, CSS, and JavaScript.

---

## Project Structure

```
docs/screenshots          README images
client/src
  app/
    page.tsx              Landing page
    dashboard/            Stats and workout history
    workouts/log/         Workout logging, presets, rest timer
    progress/             Radar chart, trends, personal records
  components/
    Navbar.tsx            Top and bottom navigation
    RestTimer.tsx         Rest timer dock, settings, and completion alert
    BackupPanel.tsx       Export, import, and delete data
  lib/
    storage.ts            localStorage persistence, validation, export/import
    analytics.ts          Totals, muscle balance, and weekly trend calculations
    presets.ts            Preset workout definitions
    settings.ts           Rest timer preferences
    useRestTimer.ts       Timestamp-based countdown hook
```

---

## Deployment

Pushing to `main` builds and deploys the site through `.github/workflows/deploy.yml`.

One-time setup: in the GitHub repo, go to Settings, then Pages, and set Source to "GitHub Actions".

The workflow sets `NEXT_PUBLIC_BASE_PATH` to the repository name so the site works under `/<repo-name>/`. On a host that serves from the domain root (for example Cloudflare Pages), leave that variable unset, use `npm run build` as the build command, `out` as the output directory, and `client` as the root directory.

---

## Data and Backups

Data lives only in the browser it was entered in. Clearing site data erases it, and it does not sync across devices. The backup file is a JSON document containing your workouts and custom exercises. Importing with "merge" adds workouts that are not already present (matched by workout ID); "replace" overwrites everything in the current browser.

Rest timer preferences are stored separately on the device and are not part of backups.

---

## Previous Version

An earlier full-stack version (Express API, PostgreSQL on Supabase, Clerk authentication) is preserved in the original repository: https://github.com/KuYuh02/FitnessApp

---

## Author

Martin - [GitHub](https://github.com/KuYuh02)
