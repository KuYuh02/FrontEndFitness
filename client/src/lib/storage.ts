// Browser-only persistence for FitTrack. All data lives in localStorage on the user's device.
// There is no server or database; use exportData / importData to back up or move data.

export interface WorkoutSet {
  exercise_name: string;
  set_number: number;
  reps: number;
  weight: number;
}

export interface Workout {
  id: string;
  name: string;
  date: string; // ISO timestamp
  notes: string;
  sets: WorkoutSet[];
}

export interface Exercise {
  name: string;
  muscle_group: string;
}

export interface PR {
  exercise_name: string;
  muscle_group: string;
  weight: number;
  reps: number;
  achieved_at: string;
}

export interface HistoryEntry {
  weight: number;
  reps: number;
  date: string;
  exercise_name: string;
}

export interface ImportResult {
  added: number;
  skipped: number;
}

interface Store {
  exercises: Exercise[]; // custom exercises only; defaults live in code
  workouts: Workout[];
}

const STORAGE_KEY = 'fittrack:data:v1';
const APP_ID = 'fittrack';
const FORMAT_VERSION = 1;

export const DEFAULT_EXERCISES: Exercise[] = [
  { name: 'Bench Press', muscle_group: 'Chest' },
  { name: 'Incline Dumbbell Press', muscle_group: 'Chest' },
  { name: 'Chest Fly', muscle_group: 'Chest' },
  { name: 'Push-Up', muscle_group: 'Chest' },
  { name: 'Deadlift', muscle_group: 'Back' },
  { name: 'Barbell Row', muscle_group: 'Back' },
  { name: 'Lat Pulldown', muscle_group: 'Back' },
  { name: 'Pull-Up', muscle_group: 'Back' },
  { name: 'Seated Cable Row', muscle_group: 'Back' },
  { name: 'Squat', muscle_group: 'Legs' },
  { name: 'Leg Press', muscle_group: 'Legs' },
  { name: 'Romanian Deadlift', muscle_group: 'Legs' },
  { name: 'Leg Curl', muscle_group: 'Legs' },
  { name: 'Leg Extension', muscle_group: 'Legs' },
  { name: 'Calf Raise', muscle_group: 'Legs' },
  { name: 'Lunges', muscle_group: 'Legs' },
  { name: 'Overhead Press', muscle_group: 'Shoulders' },
  { name: 'Lateral Raise', muscle_group: 'Shoulders' },
  { name: 'Face Pull', muscle_group: 'Shoulders' },
  { name: 'Rear Delt Fly', muscle_group: 'Shoulders' },
  { name: 'Barbell Curl', muscle_group: 'Arms' },
  { name: 'Dumbbell Curl', muscle_group: 'Arms' },
  { name: 'Hammer Curl', muscle_group: 'Arms' },
  { name: 'Tricep Pushdown', muscle_group: 'Arms' },
  { name: 'Skull Crusher', muscle_group: 'Arms' },
  { name: 'Cable Crunch', muscle_group: 'Core' },
  { name: 'Hanging Leg Raise', muscle_group: 'Core' },
];

const norm = (s: string) => s.trim().toLowerCase();
const emptyStore = (): Store => ({ exercises: [], workouts: [] });

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `w-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// Validates untrusted data (localStorage contents or an imported file) and drops anything malformed.
function sanitizeStore(raw: unknown): Store {
  const out = emptyStore();
  if (!isObj(raw)) return out;

  const known = new Set(DEFAULT_EXERCISES.map(e => norm(e.name)));
  const addExercise = (name: unknown, group: unknown) => {
    if (typeof name !== 'string' || !name.trim()) return;
    const key = norm(name);
    if (known.has(key)) return;
    known.add(key);
    out.exercises.push({
      name: name.trim(),
      muscle_group: typeof group === 'string' && group.trim() ? group.trim() : 'Other',
    });
  };

  if (Array.isArray(raw.exercises)) {
    for (const e of raw.exercises) if (isObj(e)) addExercise(e.name, e.muscle_group);
  }

  const seenIds = new Set<string>();
  if (Array.isArray(raw.workouts)) {
    for (const w of raw.workouts) {
      if (!isObj(w) || !Array.isArray(w.sets)) continue;

      const sets: WorkoutSet[] = [];
      w.sets.forEach((s, index) => {
        if (!isObj(s) || typeof s.exercise_name !== 'string' || !s.exercise_name.trim()) return;
        const reps = Number(s.reps);
        const weight = Number(s.weight);
        if (!Number.isFinite(reps) || !Number.isFinite(weight) || reps <= 0 || weight < 0) return;
        const setNumber = Number(s.set_number);
        addExercise(s.exercise_name, 'Other');
        sets.push({
          exercise_name: s.exercise_name.trim(),
          set_number: Number.isFinite(setNumber) && setNumber > 0 ? setNumber : index + 1,
          reps,
          weight,
        });
      });
      if (sets.length === 0) continue;

      let id = typeof w.id === 'string' && w.id ? w.id : newId();
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      out.workouts.push({
        id,
        name: typeof w.name === 'string' && w.name.trim() ? w.name.trim() : 'Workout',
        date:
          typeof w.date === 'string' && !Number.isNaN(Date.parse(w.date))
            ? w.date
            : new Date().toISOString(),
        notes: typeof w.notes === 'string' ? w.notes : '',
        sets,
      });
    }
  }
  return out;
}

function load(): Store {
  if (typeof window === 'undefined') return emptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeStore(JSON.parse(raw)) : emptyStore();
  } catch {
    return emptyStore();
  }
}

// Throws if the browser refuses the write (storage full, private mode, blocked).
function save(store: Store): void {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ app: APP_ID, version: FORMAT_VERSION, ...store })
  );
}

// ---------- Exercises ----------

export function getExercises(): Exercise[] {
  const { exercises } = load();
  return [...DEFAULT_EXERCISES, ...exercises].sort((a, b) => a.name.localeCompare(b.name));
}

export function addExercise(name: string, muscleGroup: string): Exercise {
  const trimmed = name.trim();
  if (!trimmed) throw new Error('Exercise name is required.');
  const existing = getExercises().find(e => norm(e.name) === norm(trimmed));
  if (existing) return existing;

  const store = load();
  const exercise = { name: trimmed, muscle_group: muscleGroup.trim() || 'Other' };
  store.exercises.push(exercise);
  save(store);
  return exercise;
}

// ---------- Workouts ----------

export function getWorkouts(): Workout[] {
  return load().workouts.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

export function addWorkout(input: { name: string; notes: string; sets: WorkoutSet[] }): Workout {
  const store = load();
  const counters = new Map<string, number>();
  const sets = input.sets.map(s => {
    const key = norm(s.exercise_name);
    const next = (counters.get(key) ?? 0) + 1;
    counters.set(key, next);
    return { ...s, set_number: next };
  });

  const workout: Workout = {
    id: newId(),
    name: input.name.trim(),
    date: new Date().toISOString(),
    notes: input.notes,
    sets,
  };
  store.workouts.push(workout);
  save(store);
  return workout;
}

export function deleteWorkout(id: string): void {
  const store = load();
  store.workouts = store.workouts.filter(w => w.id !== id);
  save(store);
}

export function clearAll(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}

// ---------- Progress (computed from workouts, so deleting a workout updates records) ----------

function groupLookup(store: Store): Map<string, Exercise> {
  return new Map([...DEFAULT_EXERCISES, ...store.exercises].map(e => [norm(e.name), e]));
}

export function getPRs(): PR[] {
  const store = load();
  const lookup = groupLookup(store);
  const best = new Map<string, PR>();
  const chronological = [...store.workouts].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));

  for (const workout of chronological) {
    for (const set of workout.sets) {
      const key = norm(set.exercise_name);
      const current = best.get(key);
      const beats =
        !current ||
        set.weight > current.weight ||
        (set.weight === current.weight && set.reps > current.reps);
      if (beats) {
        const exercise = lookup.get(key);
        best.set(key, {
          exercise_name: exercise?.name ?? set.exercise_name,
          muscle_group: exercise?.muscle_group ?? 'Other',
          weight: set.weight,
          reps: set.reps,
          achieved_at: workout.date,
        });
      }
    }
  }

  return [...best.values()].sort(
    (a, b) =>
      a.muscle_group.localeCompare(b.muscle_group) || a.exercise_name.localeCompare(b.exercise_name)
  );
}

export function getHistory(exerciseName: string): HistoryEntry[] {
  const key = norm(exerciseName);
  const entries: HistoryEntry[] = [];
  const chronological = [...load().workouts].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  for (const workout of chronological) {
    for (const set of workout.sets) {
      if (norm(set.exercise_name) === key) {
        entries.push({
          weight: set.weight,
          reps: set.reps,
          date: workout.date,
          exercise_name: set.exercise_name,
        });
      }
    }
  }
  return entries;
}

// ---------- Backup: export / import ----------

export function exportData(): string {
  const store = load();
  return JSON.stringify(
    {
      app: APP_ID,
      version: FORMAT_VERSION,
      exported_at: new Date().toISOString(),
      exercises: store.exercises,
      workouts: store.workouts,
    },
    null,
    2
  );
}

export function importData(text: string, mode: 'merge' | 'replace'): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  if (!isObj(parsed) || parsed.app !== APP_ID || !Array.isArray(parsed.workouts)) {
    throw new Error('That does not look like a FitTrack backup file.');
  }

  const incoming = sanitizeStore(parsed);

  if (mode === 'replace') {
    save(incoming);
    return { added: incoming.workouts.length, skipped: 0 };
  }

  const current = load();
  const haveIds = new Set(current.workouts.map(w => w.id));
  const haveExercises = new Set(
    [...DEFAULT_EXERCISES, ...current.exercises].map(e => norm(e.name))
  );

  let added = 0;
  let skipped = 0;
  for (const workout of incoming.workouts) {
    if (haveIds.has(workout.id)) {
      skipped++;
    } else {
      current.workouts.push(workout);
      added++;
    }
  }
  for (const exercise of incoming.exercises) {
    if (!haveExercises.has(norm(exercise.name))) {
      current.exercises.push(exercise);
      haveExercises.add(norm(exercise.name));
    }
  }
  save(current);
  return { added, skipped };
}

// ---------- Sample data so first-time visitors can see the charts ----------

export function loadSampleData(): void {
  const lifts: { name: string; lifts: [string, number, number][] }[] = [
    {
      name: 'Push Day',
      lifts: [
        ['Bench Press', 135, 5],
        ['Overhead Press', 75, 5],
        ['Incline Dumbbell Press', 45, 5],
        ['Tricep Pushdown', 40, 5],
      ],
    },
    {
      name: 'Pull Day',
      lifts: [
        ['Deadlift', 185, 10],
        ['Barbell Row', 95, 5],
        ['Lat Pulldown', 90, 5],
        ['Barbell Curl', 50, 5],
      ],
    },
    {
      name: 'Leg Day',
      lifts: [
        ['Squat', 155, 10],
        ['Romanian Deadlift', 115, 5],
        ['Leg Press', 230, 10],
        ['Calf Raise', 100, 5],
      ],
    },
  ];
  const repsPerSet = [8, 8, 6];
  const dayOffsets = [0, 2, 4];
  const start = new Date();
  start.setDate(start.getDate() - 56);

  const store = load();
  for (let week = 0; week < 8; week++) {
    lifts.forEach((day, dayIndex) => {
      const date = new Date(start);
      date.setDate(start.getDate() + week * 7 + dayOffsets[dayIndex]);
      date.setHours(18, 0, 0, 0);
      const sets: WorkoutSet[] = [];
      for (const [name, base, step] of day.lifts) {
        repsPerSet.forEach((reps, i) => {
          sets.push({ exercise_name: name, set_number: i + 1, reps, weight: base + week * step });
        });
      }
      const id = `sample-w${week}-d${dayIndex}`;
      if (store.workouts.some(w => w.id === id)) return;
      store.workouts.push({
        id,
        name: day.name,
        date: date.toISOString(),
        notes: dayIndex === 0 && week === 0 ? 'Sample data - delete it any time.' : '',
        sets,
      });
    });
  }
  save(store);
}
