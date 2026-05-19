export const mealPlan = [
  {
    id: 'pre_workout',
    time: '7:40 AM',
    label: 'Pre-Workout',
    purpose: 'Quick energy for training without feeling heavy',
    options: [
      { name: 'Black coffee + banana', protein: 2, calories: 110 },
    ],
  },
  {
    id: 'breakfast',
    time: '9:30 AM',
    label: 'Post-Workout Breakfast + Whey',
    purpose: 'High protein + good carbs for recovery and energy',
    options: [
      { name: 'Oats + whey + banana', protein: 35, calories: 420 },
      { name: 'Eggs + toast + whey', protein: 38, calories: 400 },
      { name: 'Poha + eggs', protein: 20, calories: 350 },
      { name: 'Paneer sandwich + milk', protein: 28, calories: 450 },
      { name: 'Omelette + roti', protein: 22, calories: 350 },
    ],
  },
  {
    id: 'mini_meal',
    time: '10:45 AM',
    label: 'Light Mini Meal',
    purpose: 'Prevent long gaps, maintain stable energy',
    options: [
      { name: 'Yogurt', protein: 8, calories: 100 },
      { name: 'Fruit + nuts', protein: 6, calories: 200 },
      { name: 'Small sandwich', protein: 8, calories: 180 },
      { name: 'Curd + oats', protein: 12, calories: 180 },
      { name: 'Peanut butter sandwich', protein: 12, calories: 320 },
    ],
  },
  {
    id: 'lunch',
    time: '1:30 PM',
    label: 'Proper Lunch',
    purpose: 'Protein + moderate carbs + fiber',
    options: [
      { name: 'Roti/rice + sabzi + dal + paneer/chicken', protein: 35, calories: 550 },
      { name: 'Rajma/chole + rice', protein: 18, calories: 450 },
      { name: 'Egg bhurji + roti', protein: 22, calories: 400 },
      { name: 'Rice + chicken/paneer + curd', protein: 38, calories: 520 },
    ],
  },
  {
    id: 'snack',
    time: '4:30 PM',
    label: 'Evening Snack',
    purpose: 'Do not rely only on tea',
    options: [
      { name: 'Sandwich', protein: 8, calories: 200 },
      { name: 'Poha', protein: 5, calories: 180 },
      { name: 'Boiled eggs (2)', protein: 12, calories: 156 },
      { name: 'Roasted chana', protein: 10, calories: 120 },
      { name: 'Sprouts', protein: 8, calories: 80 },
      { name: 'Upma', protein: 5, calories: 190 },
    ],
  },
  {
    id: 'tea',
    time: '5:00 PM',
    label: 'Tea',
    purpose: 'Limit fried snacks and sugary items',
    options: [
      { name: 'Tea', protein: 1, calories: 50 },
      { name: 'Tea + biscuits', protein: 2, calories: 130 },
    ],
  },
  {
    id: 'optional_snack',
    time: '7:30 PM',
    label: 'Optional Light Snack',
    purpose: 'Prevent energy crash, help muscle recovery',
    options: [
      { name: 'Buttermilk', protein: 4, calories: 60 },
      { name: 'Fruit', protein: 1, calories: 80 },
      { name: 'Roasted chana', protein: 10, calories: 120 },
      { name: 'Whey shake', protein: 24, calories: 120 },
      { name: 'Yogurt', protein: 8, calories: 100 },
    ],
  },
  {
    id: 'dinner',
    time: '9:30 PM',
    label: 'Dinner',
    purpose: 'Moderate, protein-focused, not overly oily',
    options: [
      { name: 'Roti + sabzi + paneer/chicken', protein: 30, calories: 450 },
      { name: 'Dal + rice', protein: 14, calories: 380 },
      { name: 'Egg bhurji + roti', protein: 22, calories: 400 },
      { name: 'Paneer/chicken bowl + veggies', protein: 32, calories: 420 },
    ],
  },
];

export const dailyTargets = {
  protein: 140,
  water: 3,
  calories: 2200,
};
