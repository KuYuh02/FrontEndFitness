// Preset workouts. Exercise names must match names in DEFAULT_EXERCISES (lib/storage.ts).
export interface Preset {
  id: string;
  name: string;
  description: string;
  exercises: string[];
}

export const PRESETS: Preset[] = [
  {
    id: 'push',
    name: 'Push',
    description: 'Upper body pushing: chest, shoulders, triceps',
    exercises: [
      'Bench Press',
      'Overhead Press',
      'Incline Dumbbell Press',
      'Chest Fly',
      'Lateral Raise',
      'Tricep Pushdown',
      'Skull Crusher',
    ],
  },
  {
    id: 'pull',
    name: 'Pull',
    description: 'Upper body pulling: back, rear delts, biceps',
    exercises: [
      'Barbell Row',
      'Lat Pulldown',
      'Pull-Up',
      'Seated Cable Row',
      'Face Pull',
      'Rear Delt Fly',
      'Barbell Curl',
      'Hammer Curl',
    ],
  },
  {
    id: 'legs',
    name: 'Legs',
    description: 'Quads, hamstrings, glutes, calves',
    exercises: [
      'Squat',
      'Leg Press',
      'Romanian Deadlift',
      'Leg Curl',
      'Leg Extension',
      'Lunges',
      'Calf Raise',
    ],
  },
  {
    id: 'upper',
    name: 'Upper',
    description: 'A balanced upper body session',
    exercises: [
      'Bench Press',
      'Barbell Row',
      'Overhead Press',
      'Lat Pulldown',
      'Incline Dumbbell Press',
      'Dumbbell Curl',
      'Tricep Pushdown',
    ],
  },
  {
    id: 'lower',
    name: 'Lower',
    description: 'Lower body strength with core work',
    exercises: [
      'Squat',
      'Romanian Deadlift',
      'Leg Press',
      'Leg Curl',
      'Calf Raise',
      'Hanging Leg Raise',
    ],
  },
  {
    id: 'full',
    name: 'Full Body',
    description: 'One lift for each major movement pattern',
    exercises: [
      'Squat',
      'Bench Press',
      'Barbell Row',
      'Overhead Press',
      'Romanian Deadlift',
      'Cable Crunch',
    ],
  },
  {
    id: 'arms',
    name: 'Arms',
    description: 'Biceps and triceps focus',
    exercises: [
      'Barbell Curl',
      'Hammer Curl',
      'Dumbbell Curl',
      'Tricep Pushdown',
      'Skull Crusher',
    ],
  },
];
