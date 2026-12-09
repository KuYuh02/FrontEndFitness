'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Layers, Plus, Save, Trash2, X } from 'lucide-react';
import RestTimer from '@/components/RestTimer';
import { getLastSet } from '@/lib/analytics';
import { PRESETS, type Preset } from '@/lib/presets';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from '@/lib/settings';
import { addExercise, addWorkout, getExercises, type Exercise, type WorkoutSet } from '@/lib/storage';
import { useRestTimer } from '@/lib/useRestTimer';

const BASE_GROUPS = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Other'];

// Keeps set numbers sequential per exercise after adding or removing sets.
function renumber(sets: WorkoutSet[]): WorkoutSet[] {
  const counters = new Map<string, number>();
  return sets.map(s => {
    const key = s.exercise_name.toLowerCase();
    const next = (counters.get(key) ?? 0) + 1;
    counters.set(key, next);
    return { ...s, set_number: next };
  });
}

export default function LogWorkout() {
  const router = useRouter();

  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const timer = useRestTimer(settings.sound);

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [preset, setPreset] = useState<Preset | null>(null);
  const [workoutName, setWorkoutName] = useState('');
  const [notes, setNotes] = useState('');
  const [sets, setSets] = useState<WorkoutSet[]>([]);
  const [selectedExercise, setSelectedExercise] = useState('');
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [showCustom, setShowCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customGroup, setCustomGroup] = useState('Other');

  useEffect(() => {
    setExercises(getExercises());
    setSettings(loadSettings());
  }, []);

  const updateSettings = (next: Settings) => {
    setSettings(next);
    saveSettings(next);
  };

  // Choosing an exercise prefills reps and weight from the last time it was logged.
  const chooseExercise = (name: string) => {
    setSelectedExercise(name);
    const last = name ? getLastSet(name) : null;
    if (last) {
      setReps(String(last.reps));
      setWeight(String(last.weight));
    }
  };

  const choosePreset = (next: Preset | null) => {
    setPreset(next);
    const isPresetName = PRESETS.some(p => p.name === workoutName);
    if (next && (!workoutName.trim() || isPresetName)) setWorkoutName(next.name);
    if (!next && isPresetName) setWorkoutName('');
  };

  const addSet = () => {
    const repsNum = parseInt(reps);
    const weightNum = parseFloat(weight);
    if (!selectedExercise || !reps || !weight) {
      setError('Please fill in exercise, reps, and weight');
      return;
    }
    if (!(repsNum > 0) || !(weightNum >= 0)) {
      setError('Reps must be above 0 and weight cannot be negative');
      return;
    }
    setError('');

    setSets(
      renumber([
        ...sets,
        { exercise_name: selectedExercise, set_number: 0, reps: repsNum, weight: weightNum },
      ])
    );
    // Reps and weight stay filled in so repeating a set takes one tap.
    if (settings.autoStart) timer.start(settings.restSeconds);
    else timer.dismiss();
  };

  const removeSet = (index: number) => {
    setSets(renumber(sets.filter((_, i) => i !== index)));
  };

  const addCustomExercise = () => {
    try {
      const created = addExercise(customName, customGroup);
      setExercises(getExercises());
      chooseExercise(created.name);
      setCustomName('');
      setShowCustom(false);
      setError('');
    } catch {
      setError('Enter a name for the new exercise');
    }
  };

  const submitWorkout = () => {
    if (!workoutName.trim()) {
      setError('Please enter a workout name');
      return;
    }
    if (sets.length === 0) {
      setError('Please add at least one set');
      return;
    }
    setLoading(true);
    setError('');

    try {
      addWorkout({ name: workoutName, notes, sets });
      router.push('/dashboard');
    } catch {
      setError('Could not save the workout. Browser storage may be full or blocked.');
      setLoading(false);
    }
  };

  const setCount = (name: string) =>
    sets.filter(s => s.exercise_name.toLowerCase() === name.toLowerCase()).length;

  return (
    <main className="page max-w-3xl pb-56 md:pb-40">
      <header className="anim-fade-up">
        <h1 className="page-title">Log workout</h1>
        <p className="page-subtitle">Pick a template or build your own, then add sets as you go.</p>
      </header>

      {error && (
        <div
          role="alert"
          className="anim-pop-in mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="mt-8 space-y-5">
        {/* Presets */}
        <section className="card anim-fade-up p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Layers className="h-4 w-4 text-indigo-600" />
              Quick start
            </h2>
            {preset && (
              <button onClick={() => choosePreset(null)} className="btn btn-ghost rounded-lg px-2.5 py-1.5 text-xs">
                <X className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {PRESETS.map(p => (
              <button
                key={p.id}
                onClick={() => choosePreset(preset?.id === p.id ? null : p)}
                aria-pressed={preset?.id === p.id}
                className={`chip ${preset?.id === p.id ? 'chip-active' : ''}`}
              >
                {p.name}
              </button>
            ))}
          </div>

          {preset && (
            <div key={preset.id} className="anim-pop-in mt-4">
              <p className="text-sm text-slate-500">{preset.description}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {preset.exercises.map(name => {
                  const count = setCount(name);
                  const active = selectedExercise.toLowerCase() === name.toLowerCase();
                  return (
                    <button
                      key={name}
                      onClick={() => chooseExercise(name)}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition duration-150 active:scale-[0.97] ${
                        active
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                      }`}
                    >
                      <span>{name}</span>
                      {count > 0 && (
                        <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                          <Check className="h-3 w-3" />
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Details */}
        <section className="card anim-fade-up p-5 sm:p-6" style={{ animationDelay: '0.05s' }}>
          <div>
            <label className="label" htmlFor="workout-name">
              Workout name
            </label>
            <input
              id="workout-name"
              type="text"
              placeholder="e.g. Push Day, Leg Day..."
              value={workoutName}
              onChange={e => setWorkoutName(e.target.value)}
              className="field"
            />
          </div>
          <div className="mt-4">
            <label className="label" htmlFor="workout-notes">
              Notes (optional)
            </label>
            <textarea
              id="workout-notes"
              placeholder="How did the workout feel?"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="field resize-none"
              rows={2}
            />
          </div>
        </section>

        {/* Add set */}
        <section className="card anim-fade-up p-5 sm:p-6" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-base font-semibold text-slate-900">Add set</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="label" htmlFor="exercise">
                Exercise
              </label>
              <select
                id="exercise"
                value={selectedExercise}
                onChange={e => chooseExercise(e.target.value)}
                className="field"
              >
                <option value="">Select exercise...</option>
                {exercises.map(e => (
                  <option key={e.name} value={e.name}>
                    {e.name} - {e.muscle_group}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="reps">
                Reps
              </label>
              <input
                id="reps"
                type="number"
                inputMode="numeric"
                placeholder="10"
                value={reps}
                onChange={e => setReps(e.target.value)}
                className="field"
              />
            </div>
            <div>
              <label className="label" htmlFor="weight">
                Weight (lbs)
              </label>
              <input
                id="weight"
                type="number"
                inputMode="decimal"
                placeholder="135"
                value={weight}
                onChange={e => setWeight(e.target.value)}
                className="field"
              />
            </div>
          </div>

          <button onClick={addSet} className="btn btn-primary mt-4 w-full py-3">
            <Plus className="h-4 w-4" />
            Add set{settings.autoStart ? ' and start rest' : ''}
          </button>

          <button
            onClick={() => setShowCustom(!showCustom)}
            className="mt-3 cursor-pointer text-sm font-medium text-indigo-600 transition hover:text-indigo-800"
          >
            {showCustom ? 'Cancel custom exercise' : "Can't find it? Add a custom exercise"}
          </button>

          {showCustom && (
            <div className="anim-pop-in mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Exercise name"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                className="field"
              />
              <select
                value={customGroup}
                onChange={e => setCustomGroup(e.target.value)}
                className="field"
              >
                {BASE_GROUPS.map(g => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <button onClick={addCustomExercise} className="btn btn-secondary">
                Add exercise
              </button>
            </div>
          )}
        </section>

        {/* Sets */}
        {sets.length > 0 && (
          <section className="card anim-fade-up p-5 sm:p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Sets added <span className="text-slate-400">({sets.length})</span>
            </h2>
            <div className="mt-3 space-y-2">
              {sets.map((set, index) => (
                <div
                  key={`${set.exercise_name}-${set.set_number}-${index}`}
                  className="anim-pop-in flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div className="text-sm">
                    <span className="font-semibold text-slate-800">{set.exercise_name}</span>
                    <span className="ml-2 text-slate-500">
                      Set {set.set_number} - {set.reps} reps @ {set.weight} lbs
                    </span>
                  </div>
                  <button
                    onClick={() => removeSet(index)}
                    className="btn btn-ghost rounded-lg p-1.5 text-slate-400 hover:text-rose-600"
                    aria-label="Remove set"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <button
          onClick={submitWorkout}
          disabled={loading}
          className="btn btn-success w-full py-3.5 text-base"
        >
          <Save className="h-4 w-4" />
          {loading ? 'Saving...' : 'Save workout'}
        </button>
      </div>

      <RestTimer timer={timer} settings={settings} onSettingsChange={updateSettings} />
    </main>
  );
}
