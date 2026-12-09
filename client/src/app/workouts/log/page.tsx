'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { addExercise, addWorkout, getExercises, type Exercise, type WorkoutSet } from '@/lib/storage';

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

  const [exercises, setExercises] = useState<Exercise[]>([]);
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
  }, []);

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
    setReps('');
    setWeight('');
  };

  const removeSet = (index: number) => {
    setSets(renumber(sets.filter((_, i) => i !== index)));
  };

  const addCustomExercise = () => {
    try {
      const created = addExercise(customName, customGroup);
      setExercises(getExercises());
      setSelectedExercise(created.name);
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

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Log Workout</h1>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

      {/* Workout Name */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Workout Name</label>
        <input
          type="text"
          placeholder="e.g. Push Day, Leg Day..."
          value={workoutName}
          onChange={e => setWorkoutName(e.target.value)}
          className="w-full border rounded p-2"
        />
      </div>

      {/* Notes */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">Notes (optional)</label>
        <textarea
          placeholder="How did the workout feel?"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="w-full border rounded p-2"
          rows={2}
        />
      </div>

      {/* Add Set */}
      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <h2 className="text-lg font-semibold mb-3">Add Set</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div className="sm:col-span-1">
            <label className="block text-sm font-medium mb-1">Exercise</label>
            <select
              value={selectedExercise}
              onChange={e => setSelectedExercise(e.target.value)}
              className="w-full border rounded p-2"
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
            <label className="block text-sm font-medium mb-1">Reps</label>
            <input
              type="number"
              placeholder="10"
              value={reps}
              onChange={e => setReps(e.target.value)}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Weight (lbs)</label>
            <input
              type="number"
              placeholder="135"
              value={weight}
              onChange={e => setWeight(e.target.value)}
              className="w-full border rounded p-2"
            />
          </div>
        </div>
        <button
          onClick={addSet}
          className="w-full bg-blue-600 text-white rounded p-2 font-medium hover:bg-blue-700"
        >
          Add Set
        </button>

        <button
          onClick={() => setShowCustom(!showCustom)}
          className="mt-3 text-sm text-blue-600 hover:underline"
        >
          {showCustom ? 'Cancel custom exercise' : "Can't find it? Add a custom exercise"}
        </button>

        {showCustom && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Exercise name"
              value={customName}
              onChange={e => setCustomName(e.target.value)}
              className="border rounded p-2 sm:col-span-1"
            />
            <select
              value={customGroup}
              onChange={e => setCustomGroup(e.target.value)}
              className="border rounded p-2"
            >
              {BASE_GROUPS.map(g => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <button
              onClick={addCustomExercise}
              className="bg-white border rounded p-2 font-medium hover:bg-gray-100"
            >
              Add exercise
            </button>
          </div>
        )}
      </div>

      {/* Sets List */}
      {sets.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3">Sets Added</h2>
          <div className="space-y-2">
            {sets.map((set, index) => (
              <div key={index} className="flex items-center justify-between bg-white border rounded p-3">
                <div>
                  <span className="font-medium">{set.exercise_name}</span>
                  <span className="text-gray-500 text-sm ml-2">
                    Set {set.set_number} - {set.reps} reps @ {set.weight} lbs
                  </span>
                </div>
                <button
                  onClick={() => removeSet(index)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submit */}
      <button
        onClick={submitWorkout}
        disabled={loading}
        className="w-full bg-green-600 text-white rounded p-3 font-semibold hover:bg-green-700 disabled:opacity-50"
      >
        {loading ? 'Saving...' : 'Save Workout'}
      </button>
    </main>
  );
}
