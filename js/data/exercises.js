// Built-in exercise library (SPEC section 3).
// Each base exercise lists its named variations. Variations are full exercises
// linked to their parent with `parent`, and can override equipment, pose,
// muscles and description.

export const GROUPS = ['chest', 'shoulders', 'back', 'arms', 'quads', 'hamstrings', 'glutes', 'calves', 'core'];

export const MUSCLES = [
  'chest', 'upper chest', 'front delts', 'side delts', 'rear delts', 'triceps', 'biceps', 'forearms',
  'lats', 'upper back', 'traps', 'lower back', 'abs', 'obliques', 'quads', 'hamstrings', 'glutes',
  'adductors', 'abductors', 'calves',
];

// Which group a muscle's weekly volume is counted under.
export const MUSCLE_GROUP = {
  chest: 'chest', 'upper chest': 'chest', 'front delts': 'shoulders', 'side delts': 'shoulders',
  'rear delts': 'shoulders', triceps: 'arms', biceps: 'arms', forearms: 'arms', lats: 'back',
  'upper back': 'back', traps: 'back', 'lower back': 'back', abs: 'core', obliques: 'core',
  quads: 'quads', hamstrings: 'hamstrings', glutes: 'glutes', adductors: 'quads', abductors: 'glutes',
  calves: 'calves',
};

export const EQUIPMENT = [
  'barbell', 'dumbbell', 'cable', 'machine', 'smith machine', 'bodyweight', 'kettlebell', 'ez bar',
  'trap bar', 'safety squat bar', 'swiss bar', 'cambered bar', 'landmine', 'band',
];

export const PATTERNS = [
  'horizontal push', 'incline push', 'vertical push', 'horizontal pull', 'vertical pull', 'squat',
  'hinge', 'lunge', 'knee extension', 'knee flexion', 'hip extension', 'fly', 'raise', 'elbow flexion',
  'elbow extension', 'shrug', 'calf raise', 'core', 'carry',
];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// [name, { group, m (muscles), eq, pat, pose, d (description) }, variations]
// variation: 'Name' or ['Name', overrides]
const PRESS_M = ['chest', 'front delts', 'triceps'];
const INC_M = ['upper chest', 'front delts', 'triceps'];
const OHP_M = ['front delts', 'side delts', 'triceps', 'upper chest'];
const ROW_M = ['upper back', 'lats', 'rear delts', 'biceps'];
const VPULL_M = ['lats', 'biceps', 'upper back'];
const SQ_M = ['quads', 'glutes', 'adductors'];
const HINGE_M = ['hamstrings', 'glutes', 'lower back'];

const BASE = [
  // ---------------- Chest ----------------
  ['Bench Press', { group: 'chest', m: PRESS_M, eq: 'barbell', pat: 'horizontal push', pose: 'bench', d: 'Lie on a flat bench, lower the bar to the mid chest and press to lockout.' }, [
    'Paused Bench Press', 'Close-Grip Bench Press', 'Wide-Grip Bench Press', 'Reverse-Grip Bench Press',
    'Spoto Press', 'Larsen Press', 'Pin Press', ['Floor Press', { pose: 'floorpress' }], 'Tempo Bench Press',
    ['Board Press', {}], ['Bench Press with Chains', {}], ['Bench Press with Bands', {}],
    ['Neutral-Grip Bench Press (Swiss Bar)', { eq: 'swiss bar' }],
    ['Neutral-Grip Bench Press on Safety Squat Bar', { eq: 'safety squat bar' }],
    ['Cambered Bar Bench Press', { eq: 'cambered bar' }],
    ['Smith Machine Bench Press', { eq: 'smith machine' }],
  ]],
  ['Incline Bench Press', { group: 'chest', m: INC_M, eq: 'barbell', pat: 'incline push', pose: 'incline', d: 'Press from a 30–45° bench, lowering the bar to the upper chest.' }, [
    'Low-Incline Bench Press', 'Close-Grip Incline Bench Press', 'Wide-Grip Incline Bench Press', 'Paused Incline Bench Press',
    'Reverse-Grip Incline Bench Press',
    ['Neutral-Grip Incline Press (Swiss Bar)', { eq: 'swiss bar' }],
    ['Smith Machine Incline Press', { eq: 'smith machine' }],
  ]],
  ['Decline Bench Press', { group: 'chest', m: PRESS_M, eq: 'barbell', pat: 'horizontal push', pose: 'bench', d: 'Press on a decline bench, lowering the bar to the lower chest.' }, [
    'Close-Grip Decline Bench Press', ['Smith Machine Decline Press', { eq: 'smith machine' }],
  ]],
  ['Dumbbell Bench Press', { group: 'chest', m: PRESS_M, eq: 'dumbbell', pat: 'horizontal push', pose: 'bench', d: 'Press two dumbbells from a flat bench, letting them travel slightly together at the top.' }, [
    'Neutral-Grip Dumbbell Bench Press', 'Paused Dumbbell Bench Press', 'Single-Arm Dumbbell Bench Press',
    'Alternating Dumbbell Bench Press', ['Dumbbell Floor Press', { pose: 'floorpress' }],
  ]],
  ['Incline Dumbbell Press', { group: 'chest', m: INC_M, eq: 'dumbbell', pat: 'incline push', pose: 'incline', d: 'Press dumbbells from a 30–45° incline bench.' }, [
    'Low-Incline Dumbbell Press', 'Neutral-Grip Incline Dumbbell Press', 'Single-Arm Incline Dumbbell Press', 'Paused Incline Dumbbell Press',
  ]],
  ['Machine Chest Press', { group: 'chest', m: PRESS_M, eq: 'machine', pat: 'horizontal push', pose: 'seatedpress', d: 'Seated machine press. Keep shoulder blades pinned to the pad.' }, [
    'Incline Machine Press', 'Single-Arm Machine Chest Press', 'Hammer Strength Chest Press', 'Hammer Strength Incline Press',
    'Decline Machine Press',
  ]],
  ['Chest Dip', { group: 'chest', m: ['chest', 'triceps', 'front delts'], eq: 'bodyweight', pat: 'horizontal push', pose: 'dip', d: 'Dip with a forward lean to bias the chest. Log added weight.' }, [
    'Weighted Chest Dip', 'Assisted Dip', ['Machine Dip', { eq: 'machine' }],
  ]],
  ['Push-Up', { group: 'chest', m: PRESS_M, eq: 'bodyweight', pat: 'horizontal push', pose: 'pushup', d: 'Full-range push-up with a rigid trunk.' }, [
    'Weighted Push-Up', 'Deficit Push-Up', 'Close-Grip Push-Up', 'Banded Push-Up', 'Feet-Elevated Push-Up',
  ]],
  ['Cable Fly', { group: 'chest', m: ['chest', 'front delts'], eq: 'cable', pat: 'fly', pose: 'cablefly', d: 'Bring the handles together in a hugging arc with a soft elbow.' }, [
    'High-to-Low Cable Fly', 'Low-to-High Cable Fly', 'Seated Cable Fly', 'Single-Arm Cable Fly', 'Incline Bench Cable Fly',
  ]],
  ['Dumbbell Fly', { group: 'chest', m: ['chest', 'front delts'], eq: 'dumbbell', pat: 'fly', pose: 'fly', d: 'Lower the dumbbells in a wide arc to a deep chest stretch.' }, [
    'Incline Dumbbell Fly', 'Decline Dumbbell Fly',
  ]],
  ['Pec Deck', { group: 'chest', m: ['chest'], eq: 'machine', pat: 'fly', pose: 'seatedpress', d: 'Machine fly. Pause briefly with the handles together.' }, [
    'Single-Arm Pec Deck',
  ]],
  ['Svend Press', { group: 'chest', m: ['chest', 'front delts'], eq: 'dumbbell', pat: 'horizontal push', pose: 'stand', d: 'Squeeze a plate or dumbbell between the palms and press forward.' }, []],

  // ---------------- Shoulders ----------------
  ['Overhead Press', { group: 'shoulders', m: OHP_M, eq: 'barbell', pat: 'vertical push', pose: 'ohp', d: 'Standing strict press from the front rack to lockout overhead.' }, [
    'Seated Overhead Press', 'Push Press', 'Behind-the-Neck Press', 'Z Press', 'Paused Overhead Press', 'Close-Grip Overhead Press',
    ['Neutral-Grip Overhead Press (Swiss Bar)', { eq: 'swiss bar' }],
    ['Safety Squat Bar Overhead Press', { eq: 'safety squat bar' }],
    ['Smith Machine Overhead Press', { eq: 'smith machine' }],
    ['Landmine Press', { eq: 'landmine' }], ['Half-Kneeling Landmine Press', { eq: 'landmine' }],
  ]],
  ['Dumbbell Shoulder Press', { group: 'shoulders', m: OHP_M, eq: 'dumbbell', pat: 'vertical push', pose: 'seatedohp', d: 'Seated dumbbell press from shoulder height to overhead.' }, [
    'Standing Dumbbell Shoulder Press', 'Neutral-Grip Dumbbell Shoulder Press', 'Arnold Press', 'Single-Arm Dumbbell Shoulder Press',
    'Alternating Dumbbell Shoulder Press', 'Low-Incline Dumbbell Shoulder Press',
  ]],
  ['Machine Shoulder Press', { group: 'shoulders', m: OHP_M, eq: 'machine', pat: 'vertical push', pose: 'seatedohp', d: 'Seated machine overhead press.' }, [
    'Hammer Strength Shoulder Press', 'Single-Arm Machine Shoulder Press',
  ]],
  ['Dumbbell Lateral Raise', { group: 'shoulders', m: ['side delts'], eq: 'dumbbell', pat: 'raise', pose: 'lateral', d: 'Raise the dumbbells out to the sides to shoulder height.' }, [
    'Seated Dumbbell Lateral Raise', 'Lean-Away Dumbbell Lateral Raise', 'Incline Y-Raise', 'Partial Lateral Raise',
  ]],
  ['Cable Lateral Raise', { group: 'shoulders', m: ['side delts'], eq: 'cable', pat: 'raise', pose: 'cablelateral', d: 'Single-arm lateral raise with the cable crossing in front of or behind the body.' }, [
    'Behind-the-Back Cable Lateral Raise', 'Cable Y-Raise', 'Seated Cable Lateral Raise',
  ]],
  ['Machine Lateral Raise', { group: 'shoulders', m: ['side delts'], eq: 'machine', pat: 'raise', pose: 'lateral', d: 'Lateral raise machine with pads on the upper arms.' }, []],
  ['Front Raise', { group: 'shoulders', m: ['front delts'], eq: 'dumbbell', pat: 'raise', pose: 'frontraise', d: 'Raise the weight in front of you to eye height.' }, [
    ['Cable Front Raise', { eq: 'cable' }], ['Plate Front Raise', { eq: 'barbell' }], ['Barbell Front Raise', { eq: 'barbell' }],
  ]],
  ['Rear Delt Fly', { group: 'shoulders', m: ['rear delts', 'upper back'], eq: 'dumbbell', pat: 'fly', pose: 'reardelt', d: 'Bent over, sweep the dumbbells out to the sides.' }, [
    'Chest-Supported Rear Delt Fly', ['Reverse Pec Deck', { eq: 'machine', pose: 'seatedpress' }], ['Cable Rear Delt Fly', { eq: 'cable' }],
    ['Single-Arm Cable Rear Delt Fly', { eq: 'cable' }],
  ]],
  ['Face Pull', { group: 'shoulders', m: ['rear delts', 'upper back', 'traps'], eq: 'cable', pat: 'horizontal pull', pose: 'facepull', d: 'Pull the rope to the face, splitting the hands and rotating out.' }, [
    'Seated Face Pull', ['Band Face Pull', { eq: 'band' }],
  ]],
  ['Upright Row', { group: 'shoulders', m: ['side delts', 'traps'], eq: 'barbell', pat: 'vertical pull', pose: 'uprightrow', d: 'Pull the bar up the body to lower-chest height, elbows leading.' }, [
    ['Cable Upright Row', { eq: 'cable' }], ['Dumbbell Upright Row', { eq: 'dumbbell' }], ['EZ Bar Upright Row', { eq: 'ez bar' }],
  ]],

  // ---------------- Back ----------------
  ['Pull-Up', { group: 'back', m: VPULL_M, eq: 'bodyweight', pat: 'vertical pull', pose: 'pullup', d: 'Overhand grip, pull until the chin clears the bar. Log added weight.' }, [
    'Weighted Pull-Up', 'Wide-Grip Pull-Up', 'Neutral-Grip Pull-Up', 'Weighted Neutral-Grip Pull-Up', 'Assisted Pull-Up',
    'Paused Pull-Up', 'Slow-Eccentric Pull-Up',
  ]],
  ['Chin-Up', { group: 'back', m: ['lats', 'biceps', 'upper back'], eq: 'bodyweight', pat: 'vertical pull', pose: 'pullup', d: 'Underhand grip, shoulder width. Log added weight.' }, [
    'Weighted Chin-Up', 'Close-Grip Chin-Up', 'Assisted Chin-Up', 'Paused Chin-Up',
  ]],
  ['Lat Pulldown', { group: 'back', m: VPULL_M, eq: 'cable', pat: 'vertical pull', pose: 'pulldown', d: 'Pull the bar to the upper chest, driving elbows down.' }, [
    'Wide-Grip Lat Pulldown', 'Close-Grip Lat Pulldown', 'Neutral-Grip Lat Pulldown', 'Reverse-Grip Lat Pulldown',
    'Single-Arm Lat Pulldown', 'Kneeling Single-Arm Pulldown', ['Machine Pulldown', { eq: 'machine' }],
  ]],
  ['Barbell Row', { group: 'back', m: ROW_M, eq: 'barbell', pat: 'horizontal pull', pose: 'row', d: 'Hinged over, row the bar to the lower ribs.' }, [
    'Pendlay Row', 'Reverse-Grip Barbell Row', 'Seal Row', 'Yates Row', ['T-Bar Row', { eq: 'landmine' }],
    ['Chest-Supported T-Bar Row', { eq: 'machine' }], ['Smith Machine Row', { eq: 'smith machine' }],
  ]],
  ['Dumbbell Row', { group: 'back', m: ROW_M, eq: 'dumbbell', pat: 'horizontal pull', pose: 'dbrow', d: 'One hand on the bench, row the dumbbell to the hip.' }, [
    'Kroc Row', 'Chest-Supported Dumbbell Row', 'Incline Dumbbell Row', 'Meadows Row', 'Seated Dumbbell Row',
  ]],
  ['Seated Cable Row', { group: 'back', m: ROW_M, eq: 'cable', pat: 'horizontal pull', pose: 'cablerow', d: 'Row the handle to the stomach, keeping the chest tall.' }, [
    'Wide-Grip Seated Cable Row', 'Neutral-Grip Seated Cable Row', 'Single-Arm Seated Cable Row', 'Underhand Seated Cable Row',
  ]],
  ['Chest-Supported Row', { group: 'back', m: ROW_M, eq: 'machine', pat: 'horizontal pull', pose: 'supportedrow', d: 'Chest on the pad, row without using momentum.' }, [
    'Hammer Strength Row', 'Single-Arm Machine Row', 'Wide-Grip Machine Row', 'High Row Machine',
  ]],
  ['Straight-Arm Pulldown', { group: 'back', m: ['lats'], eq: 'cable', pat: 'vertical pull', pose: 'straightarm', d: 'Arms straight, sweep the bar or rope down to the thighs.' }, [
    'Rope Straight-Arm Pulldown', 'Single-Arm Straight-Arm Pulldown',
  ]],
  ['Dumbbell Pullover', { group: 'back', m: ['lats', 'chest'], eq: 'dumbbell', pat: 'vertical pull', pose: 'pullover', d: 'Lying across or along a bench, lower the dumbbell behind the head.' }, [
    ['Cable Pullover', { eq: 'cable' }], ['Machine Pullover', { eq: 'machine' }],
  ]],
  ['Inverted Row', { group: 'back', m: ROW_M, eq: 'bodyweight', pat: 'horizontal pull', pose: 'invertedrow', d: 'Body straight under a bar, pull the chest to it.' }, [
    'Feet-Elevated Inverted Row', 'Weighted Inverted Row',
  ]],
  ['Barbell Shrug', { group: 'back', m: ['traps'], eq: 'barbell', pat: 'shrug', pose: 'shrug', d: 'Shrug straight up and hold briefly.' }, [
    ['Dumbbell Shrug', { eq: 'dumbbell' }], ['Trap Bar Shrug', { eq: 'trap bar' }], ['Cable Shrug', { eq: 'cable' }],
  ]],
  ['Back Extension', { group: 'back', m: ['lower back', 'glutes', 'hamstrings'], eq: 'bodyweight', pat: 'hip extension', pose: 'backext', d: '45° or horizontal back extension. Hold a plate for load.' }, [
    'Weighted Back Extension', 'Reverse Hyperextension',
  ]],

  // ---------------- Arms ----------------
  ['Barbell Curl', { group: 'arms', m: ['biceps', 'forearms'], eq: 'barbell', pat: 'elbow flexion', pose: 'curl', d: 'Curl the bar without swinging the torso.' }, [
    ['EZ Bar Curl', { eq: 'ez bar' }], 'Reverse-Grip Barbell Curl', 'Drag Curl', ['Preacher Curl', { eq: 'ez bar' }],
  ]],
  ['Dumbbell Curl', { group: 'arms', m: ['biceps'], eq: 'dumbbell', pat: 'elbow flexion', pose: 'curl', d: 'Curl with supination at the top.' }, [
    'Hammer Curl', 'Incline Dumbbell Curl', 'Seated Dumbbell Curl', 'Concentration Curl', 'Spider Curl', 'Dumbbell Preacher Curl',
    'Cross-Body Hammer Curl', 'Zottman Curl',
  ]],
  ['Cable Curl', { group: 'arms', m: ['biceps'], eq: 'cable', pat: 'elbow flexion', pose: 'curl', d: 'Curl from a low pulley with constant tension.' }, [
    'Rope Hammer Curl', 'Bayesian Cable Curl', 'Single-Arm Cable Curl', ['Machine Preacher Curl', { eq: 'machine' }],
  ]],
  ['Triceps Pushdown', { group: 'arms', m: ['triceps'], eq: 'cable', pat: 'elbow extension', pose: 'pushdown', d: 'Elbows pinned, push the attachment down to lockout.' }, [
    'Rope Pushdown', 'V-Bar Pushdown', 'Reverse-Grip Pushdown', 'Single-Arm Pushdown',
  ]],
  ['Overhead Triceps Extension', { group: 'arms', m: ['triceps'], eq: 'cable', pat: 'elbow extension', pose: 'overheadext', d: 'Extend the elbows from behind the head for a long-length stretch.' }, [
    ['Dumbbell Overhead Extension', { eq: 'dumbbell' }], ['Single-Arm Dumbbell Overhead Extension', { eq: 'dumbbell' }],
    ['EZ Bar Overhead Extension', { eq: 'ez bar' }], 'Single-Arm Cable Overhead Extension',
  ]],
  ['Skull Crusher', { group: 'arms', m: ['triceps'], eq: 'ez bar', pat: 'elbow extension', pose: 'skull', d: 'Lying on a bench, lower the bar towards the forehead and extend.' }, [
    ['Dumbbell Skull Crusher', { eq: 'dumbbell' }], 'JM Press', 'Incline Skull Crusher',
  ]],
  ['Triceps Dip', { group: 'arms', m: ['triceps', 'chest'], eq: 'bodyweight', pat: 'elbow extension', pose: 'dip', d: 'Upright dip to bias the triceps. Log added weight.' }, [
    'Weighted Triceps Dip', 'Bench Dip',
  ]],
  ['Wrist Curl', { group: 'arms', m: ['forearms'], eq: 'dumbbell', pat: 'elbow flexion', pose: 'curl', d: 'Forearms supported, curl the wrist through full range.' }, [
    'Reverse Wrist Curl', ['Barbell Wrist Curl', { eq: 'barbell' }],
  ]],

  // ---------------- Quads ----------------
  ['Back Squat', { group: 'quads', m: SQ_M, eq: 'barbell', pat: 'squat', pose: 'squat', d: 'Bar on the upper back, squat to depth and stand.' }, [
    'High-Bar Back Squat', 'Low-Bar Back Squat', 'Paused Back Squat', 'Pin Squat', 'Box Squat', 'Tempo Back Squat',
    'Back Squat with Chains', 'Back Squat with Bands', 'Heels-Elevated Back Squat',
    ['Safety Squat Bar Squat', { eq: 'safety squat bar' }], ['Paused Safety Squat Bar Squat', { eq: 'safety squat bar' }],
    ['Safety Squat Bar Box Squat', { eq: 'safety squat bar' }],
    ['Cambered Bar Squat', { eq: 'cambered bar' }], ['Smith Machine Squat', { eq: 'smith machine' }],
  ]],
  ['Front Squat', { group: 'quads', m: ['quads', 'glutes', 'upper back'], eq: 'barbell', pat: 'squat', pose: 'frontsquat', d: 'Bar in the front rack, stay upright and squat to depth.' }, [
    'Paused Front Squat', 'Heels-Elevated Front Squat', 'Cross-Arm Front Squat', ['Zercher Squat', {}],
  ]],
  ['Hack Squat', { group: 'quads', m: ['quads', 'glutes'], eq: 'machine', pat: 'squat', pose: 'hack', d: 'Machine hack squat. Feet low on the plate for more quads.' }, [
    'Reverse Hack Squat', 'Narrow-Stance Hack Squat', 'Paused Hack Squat', ['Pendulum Squat', {}], ['Belt Squat', {}],
    ['Barbell Hack Squat', { eq: 'barbell', pose: 'deadlift' }],
  ]],
  ['Leg Press', { group: 'quads', m: ['quads', 'glutes', 'adductors'], eq: 'machine', pat: 'squat', pose: 'legpress', d: '45° leg press. Lower under control to a deep knee bend.' }, [
    'Narrow-Stance Leg Press', 'Wide-Stance Leg Press', 'Single-Leg Leg Press', 'Horizontal Leg Press', 'Paused Leg Press',
  ]],
  ['Goblet Squat', { group: 'quads', m: SQ_M, eq: 'dumbbell', pat: 'squat', pose: 'frontsquat', d: 'Hold a dumbbell or kettlebell at the chest and squat.' }, [
    ['Kettlebell Goblet Squat', { eq: 'kettlebell' }], 'Heels-Elevated Goblet Squat',
  ]],
  ['Bulgarian Split Squat', { group: 'quads', m: ['quads', 'glutes', 'adductors'], eq: 'dumbbell', pat: 'lunge', pose: 'splitsquat', d: 'Rear foot on a bench, lower straight down on the front leg.' }, [
    ['Barbell Bulgarian Split Squat', { eq: 'barbell' }], ['Smith Machine Bulgarian Split Squat', { eq: 'smith machine' }],
    ['Safety Squat Bar Bulgarian Split Squat', { eq: 'safety squat bar' }], 'Front-Foot-Elevated Split Squat',
  ]],
  ['Walking Lunge', { group: 'quads', m: ['quads', 'glutes'], eq: 'dumbbell', pat: 'lunge', pose: 'lunge', d: 'Step forward into each lunge, alternating legs.' }, [
    'Reverse Lunge', 'Deficit Reverse Lunge', ['Barbell Walking Lunge', { eq: 'barbell' }], ['Barbell Reverse Lunge', { eq: 'barbell' }],
    'Step-Up', ['Barbell Step-Up', { eq: 'barbell' }],
  ]],
  ['Leg Extension', { group: 'quads', m: ['quads'], eq: 'machine', pat: 'knee extension', pose: 'legext', d: 'Extend the knees fully and control the lowering.' }, [
    'Single-Leg Leg Extension', 'Paused Leg Extension',
  ]],
  ['Sissy Squat', { group: 'quads', m: ['quads'], eq: 'bodyweight', pat: 'knee extension', pose: 'squat', d: 'Knees travel forward while the hips stay extended.' }, [
    'Weighted Sissy Squat',
  ]],
  ['Adductor Machine', { group: 'quads', m: ['adductors'], eq: 'machine', pat: 'raise', pose: 'seated', d: 'Squeeze the pads together from a wide start.' }, [
    ['Copenhagen Plank', { eq: 'bodyweight', pose: 'plank' }],
  ]],

  // ---------------- Hamstrings ----------------
  ['Romanian Deadlift', { group: 'hamstrings', m: HINGE_M, eq: 'barbell', pat: 'hinge', pose: 'rdl', d: 'Soft knees, push the hips back until the hamstrings are stretched.' }, [
    'Paused Romanian Deadlift', 'Deficit Romanian Deadlift', ['Dumbbell Romanian Deadlift', { eq: 'dumbbell' }],
    ['Single-Leg Romanian Deadlift', { eq: 'dumbbell' }], ['Smith Machine Romanian Deadlift', { eq: 'smith machine' }],
    ['Trap Bar Romanian Deadlift', { eq: 'trap bar' }],
  ]],
  ['Stiff-Leg Deadlift', { group: 'hamstrings', m: HINGE_M, eq: 'barbell', pat: 'hinge', pose: 'rdl', d: 'Nearly straight legs, bar from the floor each rep.' }, [
    ['Dumbbell Stiff-Leg Deadlift', { eq: 'dumbbell' }],
  ]],
  ['Good Morning', { group: 'hamstrings', m: HINGE_M, eq: 'barbell', pat: 'hinge', pose: 'goodmorning', d: 'Bar on the back, hinge forward with a flat back.' }, [
    ['Safety Squat Bar Good Morning', { eq: 'safety squat bar' }], ['Cambered Bar Good Morning', { eq: 'cambered bar' }],
    'Seated Good Morning',
  ]],
  ['Lying Leg Curl', { group: 'hamstrings', m: ['hamstrings', 'calves'], eq: 'machine', pat: 'knee flexion', pose: 'lyingcurl', d: 'Face down, curl the heels towards the glutes.' }, [
    'Single-Leg Lying Leg Curl', ['Dumbbell Leg Curl', { eq: 'dumbbell' }],
  ]],
  ['Seated Leg Curl', { group: 'hamstrings', m: ['hamstrings'], eq: 'machine', pat: 'knee flexion', pose: 'seatedcurl', d: 'Seated, curl the pad under the seat. Lean forward for extra stretch.' }, [
    'Single-Leg Seated Leg Curl', ['Standing Leg Curl', { pose: 'standcurl' }],
  ]],
  ['Nordic Curl', { group: 'hamstrings', m: ['hamstrings'], eq: 'bodyweight', pat: 'knee flexion', pose: 'nordic', d: 'Anchor the heels and lower the body as slowly as possible.' }, [
    'Assisted Nordic Curl', ['Glute-Ham Raise', { eq: 'machine', pose: 'ghr' }], ['Sliding Leg Curl', { pose: 'bridge' }],
  ]],
  ['Cable Pull-Through', { group: 'hamstrings', m: ['glutes', 'hamstrings'], eq: 'cable', pat: 'hinge', pose: 'pullthrough', d: 'Facing away from a low pulley, hinge and drive the hips forward.' }, [
    ['Kettlebell Swing', { eq: 'kettlebell', pose: 'rdl' }],
  ]],

  // ---------------- Glutes / posterior chain ----------------
  ['Deadlift', { group: 'glutes', m: ['glutes', 'hamstrings', 'lower back', 'quads', 'traps'], eq: 'barbell', pat: 'hinge', pose: 'deadlift', d: 'Pull the bar from the floor to lockout.' }, [
    'Sumo Deadlift', 'Paused Deadlift', 'Deficit Deadlift', 'Block Pull', 'Rack Pull', 'Snatch-Grip Deadlift',
    'Deadlift with Chains', 'Deadlift with Bands',
    ['Trap Bar Deadlift', { eq: 'trap bar', m: ['quads', 'glutes', 'hamstrings', 'lower back'] }],
    ['High-Handle Trap Bar Deadlift', { eq: 'trap bar' }],
  ]],
  ['Hip Thrust', { group: 'glutes', m: ['glutes', 'hamstrings'], eq: 'barbell', pat: 'hip extension', pose: 'hipthrust', d: 'Shoulders on a bench, drive the hips up to full extension.' }, [
    'Paused Hip Thrust', 'Single-Leg Hip Thrust', ['Machine Hip Thrust', { eq: 'machine' }], ['Smith Machine Hip Thrust', { eq: 'smith machine' }],
    ['Glute Bridge', { pose: 'bridge' }],
  ]],
  ['Cable Glute Kickback', { group: 'glutes', m: ['glutes'], eq: 'cable', pat: 'hip extension', pose: 'kickback', d: 'Kick the leg back and up from a slight hinge.' }, [
    ['Machine Glute Kickback', { eq: 'machine' }],
  ]],
  ['Hip Abduction Machine', { group: 'glutes', m: ['abductors', 'glutes'], eq: 'machine', pat: 'raise', pose: 'seated', d: 'Push the pads apart, leaning slightly forward.' }, [
    ['Cable Hip Abduction', { eq: 'cable', pose: 'stand' }],
  ]],

  // ---------------- Calves ----------------
  ['Standing Calf Raise', { group: 'calves', m: ['calves'], eq: 'machine', pat: 'calf raise', pose: 'calf', d: 'Full stretch at the bottom, pause at the top.' }, [
    ['Smith Machine Calf Raise', { eq: 'smith machine' }], ['Single-Leg Dumbbell Calf Raise', { eq: 'dumbbell' }],
    ['Leg Press Calf Raise', { pose: 'legpress' }], ['Donkey Calf Raise', {}],
  ]],
  ['Seated Calf Raise', { group: 'calves', m: ['calves'], eq: 'machine', pat: 'calf raise', pose: 'seated', d: 'Bent-knee calf raise for the soleus.' }, []],

  // ---------------- Core ----------------
  ['Cable Crunch', { group: 'core', m: ['abs'], eq: 'cable', pat: 'core', pose: 'cablecrunch', d: 'Kneeling, crunch the rope down by flexing the spine.' }, [
    ['Machine Crunch', { eq: 'machine', pose: 'seated' }], ['Weighted Crunch', { eq: 'dumbbell', pose: 'crunch' }], ['Decline Sit-Up', { eq: 'bodyweight', pose: 'crunch' }],
  ]],
  ['Hanging Leg Raise', { group: 'core', m: ['abs', 'obliques'], eq: 'bodyweight', pat: 'core', pose: 'legraise', d: 'Hang from a bar and raise the legs, curling the pelvis.' }, [
    'Hanging Knee Raise', "Captain's Chair Leg Raise", 'Toes-to-Bar',
  ]],
  ['Ab Wheel Rollout', { group: 'core', m: ['abs'], eq: 'bodyweight', pat: 'core', pose: 'plank', d: 'Roll out as far as you can hold a neutral spine.' }, [
    'Plank', 'Weighted Plank', 'Side Plank', ['Pallof Press', { eq: 'cable', pose: 'stand', m: ['obliques', 'abs'] }],
    ['Cable Woodchop', { eq: 'cable', pose: 'stand', m: ['obliques'] }],
  ]],
  ["Farmer's Carry", { group: 'core', m: ['forearms', 'traps', 'obliques'], eq: 'dumbbell', pat: 'carry', pose: 'carry', d: 'Walk with heavy weights at the sides.' }, [
    ['Trap Bar Carry', { eq: 'trap bar' }], 'Suitcase Carry',
  ]],
];

function build() {
  const list = [];
  for (const [name, base, variations] of BASE) {
    const parent = {
      id: slug(name), name, group: base.group, muscles: base.m, equipment: base.eq, pattern: base.pat,
      pose: base.pose, description: base.d, parent: null, builtin: true,
    };
    list.push(parent);
    for (const v of variations) {
      const [vname, o] = typeof v === 'string' ? [v, {}] : v;
      list.push({
        id: slug(vname), name: vname, group: o.group || base.group, muscles: o.m || base.m,
        equipment: o.eq || base.eq, pattern: o.pat || base.pat, pose: o.pose || base.pose,
        description: o.d || `${vname}: a variation of ${name}. ${base.d}`, parent: parent.id, builtin: true,
      });
    }
  }
  return list;
}

export const BUILTIN_EXERCISES = build();
export { slug };
