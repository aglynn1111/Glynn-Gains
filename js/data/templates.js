// Default programme templates (SPEC 4.2 and 4.3). All editable in the app.
// Slot roles: primary (strength, rotates every 3 sessions of that focus),
// secondary (double/triple, rotates every 6–7), tertiary (rotates every 7–8).

const strength = (id, label, exerciseId, pool) => ({
  id, label, role: 'primary', method: 'strength', sets: 4, repMin: 6, repMax: 6, rpe: '8', exerciseId, used: 0, pool,
});
const hyp = (id, label, role, method, exerciseId, repMin, repMax, pool = []) => ({
  id, label, role, method, sets: method === 'triple' ? 3 : 2, repMin, repMax, rpe: '9-9.5', exerciseId, used: 0, pool,
});

const CHEST_PRIMARY = ['bench-press', 'paused-bench-press', 'close-grip-bench-press', 'incline-bench-press', 'larsen-press', 'neutral-grip-bench-press-on-safety-squat-bar', 'spoto-press', 'floor-press'];
const SHOULDER_PRIMARY = ['overhead-press', 'push-press', 'z-press', 'seated-overhead-press', 'neutral-grip-overhead-press-swiss-bar', 'paused-overhead-press', 'safety-squat-bar-overhead-press'];
const BACK_PRIMARY = ['weighted-chin-up', 'weighted-pull-up', 'weighted-neutral-grip-pull-up', 'pendlay-row', 'barbell-row'];
const QUAD_PRIMARY = ['back-squat', 'safety-squat-bar-squat', 'front-squat', 'paused-back-squat', 'high-bar-back-squat', 'box-squat', 'cambered-bar-squat'];

export const DEFAULT_TEMPLATES = [
  {
    id: 'upper-chest', name: 'Upper: chest focus', kind: 'upper', focus: 'chest',
    slots: [
      strength('uc1', 'Chest: primary strength', 'bench-press', CHEST_PRIMARY),
      hyp('uc2', 'Back', 'secondary', 'triple', 'weighted-chin-up', 6, 8, ['weighted-chin-up', 'weighted-pull-up', 'weighted-neutral-grip-pull-up', 'lat-pulldown']),
      hyp('uc3', 'Shoulders', 'secondary', 'double', 'dumbbell-shoulder-press', 8, 12),
      hyp('uc4', 'Back', 'secondary', 'double', 'chest-supported-row', 8, 12),
      hyp('uc5', 'Chest', 'secondary', 'double', 'incline-dumbbell-press', 8, 12),
      hyp('uc6', 'Back', 'tertiary', 'double', 'neutral-grip-lat-pulldown', 10, 12),
      hyp('uc7', 'Shoulders: tertiary', 'tertiary', 'double', 'dumbbell-lateral-raise', 12, 15),
    ],
  },
  {
    id: 'upper-shoulders', name: 'Upper: shoulder focus', kind: 'upper', focus: 'shoulders',
    slots: [
      strength('us1', 'Shoulders: primary strength', 'overhead-press', SHOULDER_PRIMARY),
      hyp('us2', 'Back', 'secondary', 'triple', 'weighted-pull-up', 6, 8, ['weighted-pull-up', 'weighted-chin-up', 'weighted-neutral-grip-pull-up', 'lat-pulldown']),
      hyp('us3', 'Chest', 'secondary', 'double', 'dumbbell-bench-press', 8, 12),
      hyp('us4', 'Back', 'secondary', 'double', 'seated-cable-row', 8, 12),
      hyp('us5', 'Shoulders', 'secondary', 'double', 'cable-lateral-raise', 10, 15),
      hyp('us6', 'Back', 'tertiary', 'double', 'dumbbell-row', 8, 12),
      hyp('us7', 'Shoulders: tertiary', 'tertiary', 'double', 'rear-delt-fly', 12, 15),
    ],
  },
  {
    id: 'upper-back', name: 'Upper: back-led', kind: 'upper', focus: 'back',
    slots: [
      strength('ub1', 'Back: primary strength', 'weighted-chin-up', BACK_PRIMARY),
      hyp('ub2', 'Chest', 'secondary', 'double', 'incline-bench-press', 6, 10),
      hyp('ub3', 'Back', 'secondary', 'double', 'barbell-row', 8, 12),
      hyp('ub4', 'Shoulders', 'secondary', 'double', 'dumbbell-shoulder-press', 8, 12),
      hyp('ub5', 'Back', 'tertiary', 'double', 'straight-arm-pulldown', 10, 15),
      hyp('ub6', 'Shoulders: tertiary', 'tertiary', 'double', 'dumbbell-lateral-raise', 12, 15),
    ],
  },
  {
    id: 'lower', name: 'Lower: quad focus', kind: 'lower', focus: 'quads',
    slots: [
      strength('lo1', 'Quads: primary strength', 'back-squat', QUAD_PRIMARY),
      hyp('lo2', 'Quads 2', 'secondary', 'double', 'hack-squat', 8, 12),
      hyp('lo3', 'Quads 3', 'tertiary', 'double', 'leg-extension', 10, 15),
      hyp('lo4', 'Hamstrings 1', 'secondary', 'double', 'romanian-deadlift', 6, 10),
      hyp('lo5', 'Hamstrings 2', 'secondary', 'double', 'seated-leg-curl', 8, 12),
      hyp('lo6', 'Hamstrings 3', 'tertiary', 'double', 'lying-leg-curl', 10, 15),
    ],
  },
];
