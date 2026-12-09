'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, CirclePlus, Dumbbell, Layers, Trash2, TrendingUp, Weight } from 'lucide-react';
import BackupPanel from '@/components/BackupPanel';
import { getTotals, type Totals } from '@/lib/analytics';
import { deleteWorkout, getWorkouts, loadSampleData, type Workout, type WorkoutSet } from '@/lib/storage';

const EMPTY_TOTALS: Totals = { workouts: 0, sets: 0, volume: 0, last7Days: 0 };

// Groups a workout's flat set list by exercise, keeping first-seen order.
function groupByExercise(sets: WorkoutSet[]): { name: string; sets: WorkoutSet[] }[] {
  const groups = new Map<string, { name: string; sets: WorkoutSet[] }>();
  for (const set of sets) {
    const key = set.exercise_name.toLowerCase();
    const group = groups.get(key) ?? { name: set.exercise_name, sets: [] };
    group.sets.push(set);
    groups.set(key, group);
  }
  return [...groups.values()];
}

export default function Dashboard() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [totals, setTotals] = useState<Totals>(EMPTY_TOTALS);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    setWorkouts(getWorkouts());
    setTotals(getTotals());
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this workout?')) return;
    try {
      deleteWorkout(id);
      reload();
    } catch (err) {
      console.error('Failed to delete workout', err);
    }
  };

  const handleLoadSample = () => {
    try {
      loadSampleData();
      reload();
    } catch (err) {
      console.error('Failed to load sample data', err);
    }
  };

  const stats = [
    { label: 'Workouts', value: totals.workouts.toLocaleString(), Icon: Dumbbell },
    { label: 'Total sets', value: totals.sets.toLocaleString(), Icon: Layers },
    { label: 'Volume (lbs)', value: totals.volume.toLocaleString(), Icon: Weight },
    { label: 'Last 7 days', value: totals.last7Days.toLocaleString(), Icon: CalendarDays },
  ];

  return (
    <main className="page">
      <header className="anim-fade-up flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Your training at a glance.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/workouts/log" className="btn btn-primary">
            <CirclePlus className="h-4 w-4" />
            Log workout
          </Link>
          <Link href="/progress" className="btn btn-secondary">
            <TrendingUp className="h-4 w-4" />
            Progress
          </Link>
        </div>
      </header>

      <section className="stagger mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(({ label, value, Icon }) => (
          <div key={label} className="card p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Icon className="h-4.5 w-4.5" />
            </span>
            <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">{value}</p>
            <p className="text-xs font-medium text-slate-500">{label}</p>
          </div>
        ))}
      </section>

      <h2 className="mt-10 mb-4 text-xl font-semibold text-slate-900">Recent workouts</h2>

      {loading && <p className="text-slate-500">Loading workouts...</p>}

      {!loading && workouts.length === 0 && (
        <div className="card anim-fade-up p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Dumbbell className="h-6 w-6" />
          </span>
          <p className="mt-4 font-semibold text-slate-900">No workouts logged yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Log your first workout, or load sample data to explore the app.
          </p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <Link href="/workouts/log" className="btn btn-primary">
              Log your first workout
            </Link>
            <button onClick={handleLoadSample} className="btn btn-secondary">
              Load sample data
            </button>
          </div>
        </div>
      )}

      <div className="stagger space-y-4">
        {workouts.map(workout => (
          <article key={workout.id} className="card card-hover p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{workout.name}</h3>
                <p className="text-xs font-medium text-slate-500">
                  {new Date(workout.date).toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                  {' - '}
                  {workout.sets.length} sets
                </p>
              </div>
              <button
                onClick={() => handleDelete(workout.id)}
                className="btn btn-ghost rounded-lg p-2 text-slate-400 hover:text-rose-600"
                aria-label={`Delete ${workout.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {workout.notes && <p className="mt-2 text-sm text-slate-500">{workout.notes}</p>}

            <div className="mt-4 space-y-3">
              {groupByExercise(workout.sets).map(group => (
                <div key={group.name}>
                  <p className="text-sm font-semibold text-slate-800">{group.name}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {group.sets.map((set, index) => (
                      <span
                        key={index}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium tabular-nums text-slate-700"
                      >
                        {set.reps} x {set.weight} lbs
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      <BackupPanel onChange={reload} />
    </main>
  );
}
