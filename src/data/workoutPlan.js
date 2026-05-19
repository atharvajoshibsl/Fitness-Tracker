export const workoutPlan = {
  Monday: {
    type: 'rest',
    label: 'Rest / Recovery',
    icon: 'bed',
    exercises: [],
    tip: 'Stretch, hydrate, and hit your protein target.'
  },
  Tuesday: {
    type: 'training',
    label: 'Chest + Triceps',
    icon: 'dumbbell',
    exercises: [
      { group: 'Chest', name: 'Flat Barbell Bench Press', sets: 4, reps: '8-12', defaultWeight: 40, tip: 'Progressive overload focus. Add 2.5 kg when you hit 4×12.' },
      { group: 'Chest', name: 'Incline Barbell Bench Press', sets: 3, reps: '10-12', defaultWeight: 30, tip: '~30° incline. Focus on upper chest contraction.' },
      { group: 'Chest', name: 'Pec Fly', sets: 3, reps: '12-15', defaultWeight: 10, tip: 'Cable or dumbbell. Control the eccentric. Stretch + squeeze.' },
      { group: 'Triceps', name: 'Tricep Pushdown', sets: 3, reps: '12-15', defaultWeight: 15, tip: 'Targets lateral head. Squeeze at bottom.' },
      { group: 'Triceps', name: 'Overhead Extension', sets: 3, reps: '10-12', defaultWeight: 10, tip: 'Targets long head (stretched position). Dumbbell or cable.' },
    ],
    notes: [
      "Don't overdo pushups in warmup",
      "Focus on controlled reps",
      "No need for decline bench currently"
    ]
  },
  Wednesday: {
    type: 'training',
    label: 'Back + Biceps',
    icon: 'dumbbell',
    exercises: [
      { group: 'Back', name: 'Lat Pulldown', sets: 3, reps: '10-12', defaultWeight: 35, tip: 'Pull with elbows, not hands. Full stretch at top.' },
      { group: 'Back', name: 'Seated Cable Row', sets: 3, reps: '10-12', defaultWeight: 35, tip: 'Keep chest up, pull to torso. Squeeze shoulder blades.' },
      { group: 'Back', name: 'Barbell Row', sets: 3, reps: '8-10', defaultWeight: 30, tip: 'Main progressive overload lift. ~45° torso angle.' },
      { group: 'Biceps', name: 'Barbell Curl', sets: 3, reps: '10-12', defaultWeight: 15, tip: 'Strict reps. If you need momentum, go lighter.' },
      { group: 'Biceps', name: 'Hammer Curl', sets: 3, reps: '10-12', defaultWeight: 8, tip: 'Targets brachialis (arm thickness). No swaying.' },
      { group: 'Biceps', name: 'Reverse Curl (Optional)', sets: 2, reps: '12-15', defaultWeight: 8, tip: 'Light weight, high reps. Forearm development.' },
    ],
    notes: [
      "Pull with elbows, not hands",
      "Reduce weight if arms dominate pulldown",
      "No need for two dumbbell rows"
    ]
  },
  Thursday: {
    type: 'training',
    label: 'Shoulders + Light Cardio',
    icon: 'dumbbell',
    exercises: [
      { group: 'Shoulders', name: 'Seated Overhead Press', sets: 3, reps: '8-12', defaultWeight: 20, tip: 'Primary compound. Barbell or dumbbell — pick one and stick for 6-8 weeks.' },
      { group: 'Shoulders', name: 'Lateral Raises', sets: 3, reps: '12-15', defaultWeight: 6, tip: 'Lead with elbows, not hands. Slight pause at top.' },
      { group: 'Shoulders', name: 'Rear Delt (Face Pull / Reverse Pec Deck)', sets: 3, reps: '12-15', defaultWeight: 10, tip: 'Critical for posture. Pull to forehead, spread rope at end.' },
    ],
    cardio: [
      { name: 'Treadmill', duration: '10 min', detail: 'Incline walk or light jog' },
      { name: 'Cycling', duration: '10 min', detail: 'Moderate resistance, ~70-80 RPM' },
    ],
    notes: [
      "Remove front raises for now",
      "Rear delts are important for balance/posture",
      "Avoid swinging during lateral raises"
    ]
  },
  Friday: {
    type: 'training',
    label: 'Legs',
    icon: 'dumbbell',
    exercises: [
      { group: 'Warmup', name: 'Bodyweight/Goblet Squat', sets: 2, reps: '15-20', defaultWeight: 0, tip: 'Full depth. Activate muscles, warm joints.' },
      { group: 'Legs', name: 'Barbell Squat', sets: 3, reps: '8-10', defaultWeight: 40, tip: 'Brace core, sit back and down. Add 2.5 kg when you hit 3×10.' },
      { group: 'Legs', name: 'Leg Press', sets: 3, reps: '10-12', defaultWeight: 80, tip: 'Don\'t go too deep. High+wide = more glutes, low+narrow = more quads.' },
      { group: 'Legs', name: 'Leg Extension', sets: 3, reps: '12-15', defaultWeight: 25, tip: 'Squeeze at top for 1 second. Don\'t lock out aggressively.' },
      { group: 'Legs', name: 'Leg Curl', sets: 3, reps: '12-15', defaultWeight: 20, tip: 'Full range of motion. Don\'t use momentum.' },
      { group: 'Legs', name: 'Calf Raises', sets: 3, reps: '15-20', defaultWeight: 30, tip: '2s up, 1s hold, 3s down, 1s stretch. Tempo is the secret.' },
    ],
    notes: [
      "Focus on core bracing",
      "Don't rush squat progression",
      "Lower back fatigue should improve gradually"
    ]
  },
  Saturday: {
    type: 'cardio_core',
    label: 'Cardio + Core',
    icon: 'heart',
    exercises: [
      { group: 'Core', name: 'Crunches', sets: 2, reps: '12', defaultWeight: 0, tip: 'Don\'t pull neck. Lift shoulder blades, squeeze at top.' },
      { group: 'Core', name: 'Leg Raises', sets: 2, reps: '12', defaultWeight: 0, tip: 'Keep lower back pressed to floor. Slow on the way down.' },
      { group: 'Core', name: 'Side Touches', sets: 2, reps: '15 each side', defaultWeight: 0, tip: 'Lie on back, knees bent. Alternate touching heels.' },
      { group: 'Core', name: 'Plank', sets: 2, reps: '45-60 sec', defaultWeight: 0, tip: 'Straight line from head to heels. Don\'t sag or pike.' },
    ],
    cardio: [
      { name: 'Treadmill (Incline Walk)', duration: '8 min', detail: '10-12% incline, 5.5-6 km/h' },
      { name: 'Treadmill (Running)', duration: '7 min', detail: 'Moderate pace, 7-8 km/h' },
      { name: 'Cycling', duration: '15 min', detail: 'Moderate resistance, steady pace' },
    ],
    notes: [
      "Keep cardio moderate, not exhausting",
      "Planks will help squat stability and lower back support"
    ]
  },
  Sunday: {
    type: 'rest',
    label: 'Rest / Recovery',
    icon: 'bed',
    exercises: [],
    tip: 'Muscles grow on rest days. Keep protein high.'
  }
};

export const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
