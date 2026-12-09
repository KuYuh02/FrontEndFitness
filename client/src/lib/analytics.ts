import { getExercises, getWorkouts, type WorkoutSet } from './storage';

export type Metric = 'sets' | 'volume';

export interface Totals {
  workouts: number;
  sets: number;
  volume: number;
  last7Days: number;
}

export interface BalancePoint {
  group: string;
  current: number;
  previous: number;
}

export interface WeeklyPoint {
  label: string;
  sets: number;
  volume: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const CORE_GROUPS = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];

const setVolume = (s: WorkoutSet) => s.weight * s.reps;

export function getTotals(): Totals {
  const workouts = getWorkouts();
  const weekAgo = Date.now() - 7 * DAY_MS;
  let sets = 0;
  let volume = 0;
  let last7Days = 0;
  for (const w of workouts) {
    if (Date.parse(w.date) >= weekAgo) last7Days++;
    for (const s of w.sets) {
      sets++;
      volume += setVolume(s);
    }
  }
  return { workouts: workouts.length, sets, volume: Math.round(volume), last7Days };
}

// Compares training load per muscle group for the last `rangeDays` against the period before it.
// rangeDays = null means all time (no comparison period).
export function getMuscleBalance(rangeDays: number | null, metric: Metric): BalancePoint[] {
  const groupOf = new Map(getExercises().map(e => [e.name.trim().toLowerCase(), e.muscle_group]));
  const now = Date.now();
  const rangeMs = rangeDays === null ? null : rangeDays * DAY_MS;

  const current = new Map<string, number>();
  const previous = new Map<string, number>();

  for (const w of getWorkouts()) {
    const t = Date.parse(w.date);
    const age = now - t;
    let bucket: Map<string, number> | null = null;
    if (rangeMs === null) bucket = current;
    else if (age >= 0 && age < rangeMs) bucket = current;
    else if (age >= rangeMs && age < rangeMs * 2) bucket = previous;
    if (!bucket) continue;

    for (const s of w.sets) {
      const group = groupOf.get(s.exercise_name.trim().toLowerCase()) ?? 'Other';
      const amount = metric === 'sets' ? 1 : setVolume(s);
      bucket.set(group, (bucket.get(group) ?? 0) + amount);
    }
  }

  const groups = [...CORE_GROUPS];
  for (const g of new Set([...current.keys(), ...previous.keys()])) {
    if (!groups.includes(g)) groups.push(g);
  }
  return groups.map(group => ({
    group,
    current: Math.round(current.get(group) ?? 0),
    previous: Math.round(previous.get(group) ?? 0),
  }));
}

// Seven-day buckets ending today, oldest first.
export function getWeeklyTrend(weeks = 12): WeeklyPoint[] {
  const now = Date.now();
  const points: WeeklyPoint[] = Array.from({ length: weeks }, (_, i) => {
    const start = new Date(now - (weeks - i) * 7 * DAY_MS);
    return {
      label: start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      sets: 0,
      volume: 0,
    };
  });

  for (const w of getWorkouts()) {
    const age = now - Date.parse(w.date);
    if (age < 0) continue;
    const bucket = weeks - 1 - Math.floor(age / (7 * DAY_MS));
    if (bucket < 0 || bucket >= weeks) continue;
    for (const s of w.sets) {
      points[bucket].sets += 1;
      points[bucket].volume += setVolume(s);
    }
  }
  return points.map(p => ({ ...p, volume: Math.round(p.volume) }));
}

// Most recent logged set for an exercise, used to prefill the log form.
export function getLastSet(exerciseName: string): { reps: number; weight: number } | null {
  const key = exerciseName.trim().toLowerCase();
  for (const w of getWorkouts()) {
    // getWorkouts() is newest first; within a workout take the last set logged.
    for (let i = w.sets.length - 1; i >= 0; i--) {
      if (w.sets[i].exercise_name.trim().toLowerCase() === key) {
        return { reps: w.sets[i].reps, weight: w.sets[i].weight };
      }
    }
  }
  return null;
}
