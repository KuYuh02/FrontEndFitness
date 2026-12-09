'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import BackupPanel from '@/components/BackupPanel';
import { deleteWorkout, getWorkouts, loadSampleData, type Workout } from '@/lib/storage';

export default function Dashboard() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    setWorkouts(getWorkouts());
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

  return (
    <main className="max-w-2xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <Link
          href="/workouts/log"
          className="flex-1 bg-blue-600 text-white text-center rounded p-4 font-semibold hover:bg-blue-700"
        >
          + Log New Workout
        </Link>
        <Link
          href="/progress"
          className="flex-1 bg-purple-600 text-white text-center rounded p-4 font-semibold hover:bg-purple-700"
        >
          Personal Records
        </Link>
      </div>

      <h2 className="text-xl font-semibold mb-4">Recent Workouts</h2>

      {loading && <p className="text-gray-500">Loading workouts...</p>}

      {!loading && workouts.length === 0 && (
        <div className="text-gray-500">
          <p className="mb-3">No workouts logged yet. Start by logging your first workout!</p>
          <button
            onClick={handleLoadSample}
            className="bg-white border rounded px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Load sample data to explore the app
          </button>
        </div>
      )}

      <div className="space-y-4">
        {workouts.map(workout => (
          <div key={workout.id} className="border rounded-lg p-4 bg-white shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold">{workout.name}</h3>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">
                  {new Date(workout.date).toLocaleDateString()}
                </span>
                <button
                  onClick={() => handleDelete(workout.id)}
                  className="text-red-500 hover:text-red-700 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
            {workout.notes && <p className="text-gray-500 text-sm mb-3">{workout.notes}</p>}
            <div className="space-y-1">
              {workout.sets.map((set, index) => (
                <div key={index} className="text-sm text-gray-700">
                  <span className="font-medium">{set.exercise_name}</span>
                  <span className="text-gray-500 ml-2">
                    Set {set.set_number} - {set.reps} reps @ {set.weight} lbs
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <BackupPanel onChange={reload} />
    </main>
  );
}
