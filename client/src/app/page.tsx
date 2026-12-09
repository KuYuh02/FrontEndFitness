import Link from 'next/link';
import { ArrowRight, Database, Layers, Timer, TrendingUp } from 'lucide-react';

const FEATURES = [
  {
    Icon: Layers,
    title: 'Preset workouts',
    text: 'Start from Push, Pull, Legs, Upper, Lower, Full Body, or Arms and log each lift in a tap.',
  },
  {
    Icon: Timer,
    title: 'Rest timer',
    text: 'A countdown starts after every set. Three minutes by default, fully adjustable, with an alert at zero.',
  },
  {
    Icon: TrendingUp,
    title: 'Progress at a glance',
    text: 'A muscle balance radar, weekly trends, and per-exercise charts show where you are improving.',
  },
  {
    Icon: Database,
    title: 'Private by design',
    text: 'No account and no server. Data stays in your browser, with export and import for backups.',
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <section className="anim-fade-up mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
          Workout tracker
        </span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
          Train with{' '}
          <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            clarity
          </span>
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">
          Log sets, time your rests, and see your progress build over time. No sign-up, no
          server, nothing to maintain.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/workouts/log" className="btn btn-primary px-6 py-3 text-base">
            Log a workout
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/dashboard" className="btn btn-secondary px-6 py-3 text-base">
            Open dashboard
          </Link>
        </div>
      </section>

      <section className="stagger mt-16 grid gap-4 sm:grid-cols-2">
        {FEATURES.map(({ Icon, title, text }) => (
          <div key={title} className="card card-hover p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Icon className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
