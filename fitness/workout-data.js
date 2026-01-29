/**
 * Shared workout plan data for index and calendar pages.
 */
var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
var STORAGE_KEY_PREFIX = 'fitness_workout_';

function getDayNameForDate(dateKey) {
  var parts = dateKey.split('-');
  var d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  return DAYS[d.getDay()];
}

function exerciseId(day, group, index) {
  return day + '_' + (String(group).replace(/\s/g, '_')) + '_' + index;
}

var WORKOUT_PLANS = {
  Monday: {
    title: 'MONDAY – Push (Chest + Triceps)',
    warmup: {
      heading: 'Warm-up (6–8 min)',
      items: [
        'Arm circles – 30 sec',
        'Band pull-aparts – 2×15',
        'Push-ups – 2×10',
        'Light Bench Press – 2 sets'
      ]
    },
    exercises: {
      'Chest': [
        'Bench Press',
        'Incline Dumbbell Press',
        'Chest Press (machine)',
        'Machine Fly'
      ],
      'Triceps': [
        'Close Grip Bench Press',
        'Skull Crusher',
        'Overhead Tricep Extension',
        'Cable Pushdown'
      ]
    },
    stretch: {
      heading: 'End Stretch (5 min)',
      items: [
        'Chest stretch (wall) – 30 sec each side',
        'Overhead tricep stretch – 30 sec each',
        'Cross-body shoulder stretch'
      ]
    }
  },
  Tuesday: {
    title: 'TUESDAY – Pull (Back + Biceps) + HIIT',
    warmup: {
      heading: 'Warm-up',
      items: [
        'Jump rope / Jumping jacks – 2 min',
        'Band rows / Scapular pulls – 2×15',
        'Light Lat Pulldown – 2 sets'
      ]
    },
    exercises: {
      'Back': [
        'Lat Pulldown / Pull-ups',
        'Barbell Row / T-Bar Row',
        'Row Machine'
      ],
      'Biceps': [
        'Barbell Curl',
        'Hammer Curl'
      ],
      'HIIT (3–4 rounds)': [
        'Jumping jacks → High knees → Skipping → Mountain climbers → Burpees (30 sec each, 30 sec rest)'
      ]
    },
    stretch: {
      heading: 'End Stretch',
      items: [
        'Hanging from bar – 30–60 sec',
        'Seated hamstring stretch',
        'Bicep stretch (wall)'
      ]
    }
  },
  Wednesday: {
    title: 'WEDNESDAY – Legs + Shoulders',
    warmup: {
      heading: 'Warm-up (important)',
      items: [
        'Bodyweight squats – 2×15',
        'Hip circles – 30 sec',
        'Walking lunges – 10 each leg',
        'Arm swings – 30 sec'
      ]
    },
    exercises: {
      'Legs': [
        'Squats',
        'Leg Press',
        'Romanian Deadlift',
        'Leg Curl',
        'Calf Raises'
      ],
      'Shoulders': [
        'Shoulder Press',
        'Lateral Raise',
        'Rear Delt Fly / Face Pull'
      ]
    },
    stretch: {
      heading: 'End Stretch',
      items: [
        'Quad stretch',
        'Hamstring stretch',
        'Calf stretch',
        'Shoulder stretch (30–40 sec each)'
      ]
    }
  },
  Thursday: {
    title: 'THURSDAY – Push (Chest + Triceps) + HIIT',
    warmup: {
      heading: 'Warm-up',
      items: [
        'Arm circles',
        'Push-ups',
        'Light Bench Press'
      ]
    },
    exercises: {
      'Chest': [
        'Bench Press',
        'Incline Dumbbell Press',
        'Cable Fly'
      ],
      'Triceps': [
        'Close Grip Bench Press',
        'Skull Crusher',
        'Tricep Dips'
      ],
      'HIIT (3–4 rounds)': [
        'Same as Tuesday'
      ]
    },
    stretch: {
      heading: 'End Stretch',
      items: [
        'Chest stretch',
        'Tricep stretch',
        'Shoulder stretch'
      ]
    }
  },
  Friday: {
    title: 'FRIDAY – Pull (Back + Biceps)',
    warmup: {
      heading: 'Warm-up',
      items: [
        'Row machine – 2 min',
        'Band face pulls – 2×15',
        'Light barbell rows'
      ]
    },
    exercises: {
      'Back': [
        'Lat Pulldown / Pull-ups',
        'Barbell Row / T-Bar Row',
        'Row Machine (lighter)',
        'Reverse Fly'
      ],
      'Biceps': [
        'Barbell Curl',
        'Hammer Curl',
        'Preacher Curl'
      ]
    },
    stretch: {
      heading: 'End Stretch',
      items: [
        'Hanging stretch',
        'Lat stretch',
        'Bicep stretch'
      ]
    }
  },
  Saturday: {
    title: 'SATURDAY – Light Legs + Shoulders + HIIT',
    warmup: {
      heading: 'Warm-up',
      items: [
        'Fast walk / cycle – 3 min',
        'Bodyweight squats',
        'Arm swings'
      ]
    },
    exercises: {
      'Legs': [
        'Squats (light)',
        'Leg Press',
        'Walking Lunges'
      ],
      'Shoulders': [
        'Shoulder Press (light)',
        'Lateral Raise'
      ],
      'HIIT (3 rounds only)': [
        'Same circuit'
      ]
    },
    stretch: {
      heading: 'End Stretch (recovery focused)',
      items: [
        'Full leg stretch',
        'Hip flexor stretch',
        'Lower back stretch',
        'Shoulder stretch'
      ]
    }
  },
  Sunday: null
};
