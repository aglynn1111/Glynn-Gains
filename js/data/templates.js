// Default programme templates (SPEC 4.2 and 4.3). All editable in the app.
// Templates hold the session structure only. The user chooses every
// exercise from the library; the app never picks or suggests one.
// Slot roles: primary (strength, rotates every 3 sessions of that focus),
// secondary (rotates every 4), tertiary (rotates every 5). Everything after
// the primary starts on double progression; triple is only ever the user's choice.

const strength = (id, label, group) => ({
  id, label, group, role: 'primary', method: 'strength', sets: 4, repMin: 6, repMax: 6, rpe: '8', exerciseId: null, used: 0,
});
const hyp = (id, label, group, role, method, repMin, repMax) => ({
  id, label, group, role, method, sets: method === 'triple' ? 3 : 2, repMin, repMax, rpe: '9-9.5', exerciseId: null, used: 0,
});

export const DEFAULT_TEMPLATES = [
  {
    id: 'upper-chest', name: 'Upper: chest focus', kind: 'upper', focus: 'chest',
    slots: [
      strength('uc1', 'Chest: primary strength', 'chest'),
      hyp('uc2', 'Back', 'back', 'secondary', 'double', 6, 8),
      hyp('uc3', 'Shoulders', 'shoulders', 'secondary', 'double', 8, 12),
      hyp('uc4', 'Back', 'back', 'secondary', 'double', 8, 12),
      hyp('uc5', 'Chest', 'chest', 'secondary', 'double', 8, 12),
      hyp('uc6', 'Back', 'back', 'tertiary', 'double', 10, 12),
      hyp('uc7', 'Shoulders: tertiary', 'shoulders', 'tertiary', 'double', 12, 15),
    ],
  },
  {
    id: 'upper-shoulders', name: 'Upper: shoulder focus', kind: 'upper', focus: 'shoulders',
    slots: [
      strength('us1', 'Shoulders: primary strength', 'shoulders'),
      hyp('us2', 'Back', 'back', 'secondary', 'double', 6, 8),
      hyp('us3', 'Chest', 'chest', 'secondary', 'double', 8, 12),
      hyp('us4', 'Back', 'back', 'secondary', 'double', 8, 12),
      hyp('us5', 'Shoulders', 'shoulders', 'secondary', 'double', 10, 15),
      hyp('us6', 'Back', 'back', 'tertiary', 'double', 8, 12),
      hyp('us7', 'Shoulders: tertiary', 'shoulders', 'tertiary', 'double', 12, 15),
    ],
  },
  {
    id: 'upper-back', name: 'Upper: back-led', kind: 'upper', focus: 'back',
    slots: [
      strength('ub1', 'Back: primary strength', 'back'),
      hyp('ub2', 'Chest', 'chest', 'secondary', 'double', 6, 10),
      hyp('ub3', 'Back', 'back', 'secondary', 'double', 8, 12),
      hyp('ub4', 'Shoulders', 'shoulders', 'secondary', 'double', 8, 12),
      hyp('ub5', 'Back', 'back', 'tertiary', 'double', 10, 15),
      hyp('ub6', 'Shoulders: tertiary', 'shoulders', 'tertiary', 'double', 12, 15),
    ],
  },
  {
    id: 'lower', name: 'Lower: quad focus', kind: 'lower', focus: 'quads',
    slots: [
      strength('lo1', 'Quads: primary strength', 'quads'),
      hyp('lo2', 'Quads 2', 'quads', 'secondary', 'double', 8, 12),
      hyp('lo3', 'Quads 3', 'quads', 'tertiary', 'double', 10, 15),
      hyp('lo4', 'Hamstrings 1', 'hamstrings', 'secondary', 'double', 6, 10),
      hyp('lo5', 'Hamstrings 2', 'hamstrings', 'secondary', 'double', 8, 12),
      hyp('lo6', 'Hamstrings 3', 'hamstrings', 'tertiary', 'double', 10, 15),
    ],
  },
];

// Exercises that version 1 pre-filled. Used once, to clear them from
// existing installs so every exercise is the user's own choice.
export const V1_PREFILLED = {
  uc1: 'bench-press', uc2: 'weighted-chin-up', uc3: 'dumbbell-shoulder-press', uc4: 'chest-supported-row',
  uc5: 'incline-dumbbell-press', uc6: 'neutral-grip-lat-pulldown', uc7: 'dumbbell-lateral-raise',
  us1: 'overhead-press', us2: 'weighted-pull-up', us3: 'dumbbell-bench-press', us4: 'seated-cable-row',
  us5: 'cable-lateral-raise', us6: 'dumbbell-row', us7: 'rear-delt-fly',
  ub1: 'weighted-chin-up', ub2: 'incline-bench-press', ub3: 'barbell-row', ub4: 'dumbbell-shoulder-press',
  ub5: 'straight-arm-pulldown', ub6: 'dumbbell-lateral-raise',
  lo1: 'back-squat', lo2: 'hack-squat', lo3: 'leg-extension', lo4: 'romanian-deadlift', lo5: 'seated-leg-curl', lo6: 'lying-leg-curl',
};
