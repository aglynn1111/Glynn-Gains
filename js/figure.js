// Original exercise illustrations: a muscular side-view silhouette in a pose
// for the movement, with the worked muscles highlighted in gold (SPEC 3.2).
// Returns an SVG string. viewBox 0 0 200 200, floor at y = 186.

const F = 186; // floor

// Joint sets. face: +1 means the front of the body is on the
// clockwise-normal side of the torso (see normal()).
// far: optional far-side limbs (drawn darker, behind).
const S = { head: [100, 34], sh: [100, 56], hip: [100, 110], kn: [101, 147], ft: [100, F - 3] };
const stand = (arm) => ({ face: 1, ...S, ...arm });

export const POSES = {
  stand: stand({ el: [103, 84], ha: [106, 108] }),
  carry: { ...stand({ el: [101, 84], ha: [101, 110] }), load: 'hands' },
  shrug: { ...stand({ el: [101, 83], ha: [101, 108] }), sh: [100, 52], head: [100, 31] },
  curl: stand({ el: [101, 84], ha: [124, 66] }),
  pushdown: { ...stand({ el: [103, 84], ha: [124, 104] }), anchor: [128, 4] },
  overheadext: { ...stand({ el: [108, 28], ha: [90, 44] }), anchor: [60, 186] },
  lateral: stand({ el: [124, 62], ha: [150, 60] }),
  cablelateral: { ...stand({ el: [124, 64], ha: [148, 62] }), anchor: [60, 182] },
  frontraise: stand({ el: [125, 52], ha: [150, 40] }),
  uprightrow: stand({ el: [124, 58], ha: [114, 76] }),
  facepull: { ...stand({ el: [86, 56], ha: [116, 42] }), anchor: [192, 44] },
  straightarm: { ...stand({ el: [118, 76], ha: [128, 98] }), sh: [104, 58], head: [108, 36], anchor: [186, 6] },
  calf: { ...stand({ el: [101, 84], ha: [101, 108] }), head: [100, 26], sh: [100, 48], hip: [100, 102], kn: [101, 139], ft: [104, F - 10], heel: true },
  ohp: { ...stand({ el: [112, 34], ha: [106, 10] }), load: 'hands' },
  seatedohp: { face: 1, head: [100, 52], sh: [100, 74], hip: [100, 128], kn: [134, 130], ft: [136, F - 3], el: [118, 58], ha: [112, 30], seat: [[84, 132], [116, 132]], back: [[90, 70], [90, 130]] },
  seated: { face: 1, head: [100, 52], sh: [100, 74], hip: [100, 128], kn: [136, 130], ft: [138, F - 3], el: [104, 102], ha: [118, 120], seat: [[84, 132], [118, 132]], back: [[88, 70], [88, 130]] },
  seatedpress: { face: 1, head: [96, 52], sh: [96, 74], hip: [96, 128], kn: [132, 130], ft: [134, F - 3], el: [118, 82], ha: [146, 72], seat: [[80, 132], [114, 132]], back: [[84, 70], [84, 130]] },
  legext: { face: 1, head: [80, 58], sh: [80, 80], hip: [82, 132], kn: [120, 132], ft: [162, 124], el: [86, 106], ha: [96, 132], seat: [[66, 136], [122, 136]], back: [[70, 74], [70, 136]], pad: [162, 130] },
  seatedcurl: { face: 1, head: [84, 58], sh: [86, 80], hip: [84, 132], kn: [124, 130], ft: [118, 170], el: [96, 106], ha: [110, 120], seat: [[70, 136], [126, 136]], back: [[74, 74], [74, 136]], pad: [122, 176] },
  bench: { face: 1, head: [50, 122], sh: [70, 124], hip: [124, 126], kn: [152, 112], ft: [162, F - 3], el: [74, 100], ha: [72, 74], bench: [[40, 132], [140, 132]], load: 'hands' },
  floorpress: { face: 1, head: [40, 172], sh: [60, 174], hip: [114, 176], kn: [144, 160], ft: [162, F - 3], el: [80, 168], ha: [72, 142], load: 'hands' },
  fly: { face: 1, head: [50, 122], sh: [70, 124], hip: [124, 126], kn: [152, 112], ft: [162, F - 3], el: [64, 100], ha: [56, 82], bench: [[40, 132], [140, 132]] },
  skull: { face: 1, head: [50, 122], sh: [70, 124], hip: [124, 126], kn: [152, 112], ft: [162, F - 3], el: [66, 84], ha: [46, 100], bench: [[40, 132], [140, 132]] },
  pullover: { face: 1, head: [60, 122], sh: [80, 124], hip: [134, 126], kn: [160, 112], ft: [170, F - 3], el: [56, 108], ha: [34, 112], bench: [[50, 132], [150, 132]] },
  incline: { face: 1, head: [76, 78], sh: [86, 96], hip: [118, 140], kn: [148, 140], ft: [152, F - 3], el: [96, 70], ha: [92, 46], bench: [[124, 148], [78, 88]], load: 'hands' },
  cablefly: { ...stand({ el: [124, 74], ha: [146, 88] }), anchor: [70, 10] },
  dip: { face: 1, head: [104, 40], sh: [100, 62], hip: [96, 112], kn: [112, 140], ft: [96, 158], el: [80, 80], ha: [96, 104], bars: [[78, 104], [128, 104]] },
  pushup: { face: 1, head: [166, 134], sh: [150, 142], hip: [104, 158], kn: [74, 170], ft: [40, F - 3], el: [150, 164], ha: [154, F - 2] },
  plank: { face: 1, head: [160, 142], sh: [146, 150], hip: [100, 160], kn: [70, 172], ft: [38, F - 3], el: [146, F - 4], ha: [166, F - 4] },
  pullup: { face: 1, head: [100, 48], sh: [100, 68], hip: [98, 120], kn: [102, 154], ft: [94, 178], el: [120, 66], ha: [112, 20], bar: 18 },
  legraise: { face: 1, head: [100, 42], sh: [100, 62], hip: [98, 114], kn: [134, 108], ft: [166, 112], el: [104, 40], ha: [102, 20], bar: 18 },
  pulldown: { face: 1, head: [100, 72], sh: [100, 92], hip: [100, 142], kn: [134, 142], ft: [134, F - 3], el: [118, 90], ha: [112, 52], seat: [[82, 146], [118, 146]], anchor: [110, 4], pad: [138, 134] },
  row: { face: 1, head: [150, 74], sh: [134, 82], hip: [80, 102], kn: [90, 144], ft: [86, F - 3], el: [112, 98], ha: [122, 120], load: 'hands' },
  dbrow: { face: 1, head: [152, 82], sh: [136, 90], hip: [86, 98], kn: [92, 140], ft: [80, F - 3], el: [112, 104], ha: [120, 122], bench: [[120, 140], [176, 140]], far: { el: [148, 116], ha: [152, 138] } },
  cablerow: { face: 1, head: [92, 82], sh: [88, 100], hip: [80, 148], kn: [118, 136], ft: [150, 148], el: [70, 116], ha: [98, 120], anchor: [192, 140], seat: [[62, 152], [104, 152]] },
  supportedrow: { face: 1, head: [128, 70], sh: [114, 84], hip: [82, 130], kn: [110, 150], ft: [104, F - 3], el: [92, 106], ha: [112, 116], bench: [[96, 142], [140, 86]] },
  invertedrow: { face: 1, head: [52, 108], sh: [66, 118], hip: [116, 140], kn: [148, 158], ft: [180, F - 3], el: [56, 96], ha: [70, 78], barAt: [62, 78] },
  reardelt: { face: 1, head: [150, 76], sh: [134, 84], hip: [82, 104], kn: [90, 144], ft: [86, F - 3], el: [134, 70], ha: [140, 54] },
  backext: { face: 1, head: [150, 108], sh: [132, 112], hip: [84, 128], kn: [52, 150], ft: [30, 168], el: [140, 132], ha: [150, 144], pad: [84, 136] },
  squat: { face: 1, head: [126, 72], sh: [112, 88], hip: [80, 140], kn: [128, 140], ft: [106, F - 3], el: [96, 102], ha: [104, 84], barAt: [104, 82] },
  frontsquat: { face: 1, head: [104, 68], sh: [98, 88], hip: [78, 142], kn: [128, 140], ft: [106, F - 3], el: [124, 94], ha: [114, 86], barAt: [114, 84] },
  hack: { face: 1, head: [80, 72], sh: [88, 90], hip: [96, 140], kn: [140, 136], ft: [126, F - 3], el: [96, 76], ha: [92, 92], back: [[78, 78], [94, 152]] },
  legpress: { face: 1, head: [34, 96], sh: [46, 110], hip: [78, 150], kn: [102, 100], ft: [142, 98], el: [56, 134], ha: [70, 148], seat: [[36, 112], [86, 158]], sled: [148, 98] },
  deadlift: { face: 1, head: [146, 84], sh: [130, 92], hip: [80, 116], kn: [114, 152], ft: [100, F - 3], el: [128, 124], ha: [126, 154], load: 'hands', loadOffset: [0, 14] },
  rdl: { face: 1, head: [150, 98], sh: [134, 102], hip: [80, 106], kn: [96, 148], ft: [90, F - 3], el: [132, 128], ha: [130, 152], load: 'hands' },
  goodmorning: { face: 1, head: [150, 96], sh: [132, 100], hip: [80, 106], kn: [96, 148], ft: [90, F - 3], el: [120, 120], ha: [128, 98], barAt: [126, 92] },
  pullthrough: { face: 1, head: [150, 100], sh: [134, 104], hip: [86, 108], kn: [100, 148], ft: [96, F - 3], el: [118, 132], ha: [96, 150], anchor: [20, 180] },
  splitsquat: { face: 1, head: [106, 64], sh: [104, 84], hip: [100, 134], kn: [136, 142], ft: [136, F - 3], el: [104, 110], ha: [104, 134], load: 'hands', far: { kn: [76, 168], ft: [44, 140] }, bench: [[30, 146], [62, 146]] },
  lunge: { face: 1, head: [104, 62], sh: [102, 82], hip: [100, 132], kn: [136, 140], ft: [138, F - 3], el: [102, 108], ha: [102, 132], load: 'hands', far: { kn: [80, 170], ft: [52, F - 3] } },
  lyingcurl: { face: -1, head: [36, 120], sh: [54, 124], hip: [110, 124], kn: [154, 126], ft: [148, 84], el: [56, 144], ha: [72, 142], bench: [[40, 134], [160, 134]], pad: [146, 78] },
  standcurl: { ...stand({ el: [96, 84], ha: [86, 104] }), kn: [104, 148], ft: [72, 136] },
  nordic: { face: 1, head: [146, 92], sh: [132, 104], hip: [100, 146], kn: [76, F - 4], ft: [44, F - 6], el: [146, 128], ha: [160, 140] },
  ghr: { face: 1, head: [154, 108], sh: [138, 114], hip: [96, 124], kn: [72, 140], ft: [44, 132], el: [146, 134], ha: [156, 144], pad: [80, 146] },
  bridge: { face: 1, head: [40, 174], sh: [56, 176], hip: [108, 150], kn: [140, 140], ft: [146, F - 3], el: [74, 182], ha: [94, 182], load: 'hip' },
  hipthrust: { face: 1, head: [42, 118], sh: [58, 126], hip: [110, 118], kn: [142, 126], ft: [146, F - 3], el: [92, 128], ha: [110, 112], bench: [[30, 136], [64, 136]], load: 'hip' },
  kickback: { face: 1, head: [140, 66], sh: [128, 76], hip: [88, 108], kn: [92, 148], ft: [90, F - 3], el: [140, 100], ha: [150, 116], far: { kn: [56, 92], ft: [30, 108] }, anchor: [10, 180] },
  cablecrunch: { face: 1, head: [128, 108], sh: [122, 104], hip: [92, 136], kn: [100, F - 6], ft: [64, F - 4], el: [128, 128], ha: [134, 110], anchor: [140, 4] },
  crunch: { face: 1, head: [72, 140], sh: [84, 150], hip: [112, 176], kn: [140, 150], ft: [160, F - 3], el: [74, 132], ha: [64, 142] },
};

// Points along a muscle placement: segment, t (0..1 along the segment),
// side (+1 = front, -1 = back), offset scale, radii.
const SEG = { torso: ['hip', 'sh'], arm: ['sh', 'el'], fore: ['el', 'ha'], thigh: ['hip', 'kn'], shin: ['kn', 'ft'] };
const MUSCLE_SPOTS = {
  chest: [['torso', 0.78, 1, 0.55, 12, 8]],
  'upper chest': [['torso', 0.9, 1, 0.55, 10, 7]],
  abs: [['torso', 0.38, 1, 0.6, 15, 6]],
  obliques: [['torso', 0.4, 0.2, 0.3, 13, 7]],
  lats: [['torso', 0.62, -1, 0.5, 15, 8]],
  'upper back': [['torso', 0.86, -1, 0.55, 12, 8]],
  traps: [['torso', 1.04, -1, 0.3, 9, 5]],
  'lower back': [['torso', 0.22, -1, 0.55, 11, 6]],
  glutes: [['thigh', 0.02, -1, 0.75, 11, 10]],
  'front delts': [['arm', 0.08, 1, 0.45, 8, 7]],
  'side delts': [['arm', 0.1, 0, 0, 9, 8]],
  'rear delts': [['arm', 0.08, -1, 0.45, 8, 7]],
  biceps: [['arm', 0.55, 1, 0.35, 12, 6]],
  triceps: [['arm', 0.55, -1, 0.35, 12, 6]],
  forearms: [['fore', 0.4, 0, 0, 11, 5]],
  quads: [['thigh', 0.5, 1, 0.35, 18, 8]],
  hamstrings: [['thigh', 0.55, -1, 0.35, 17, 7]],
  adductors: [['thigh', 0.35, 0, 0, 12, 5]],
  abductors: [['thigh', 0.15, 0.3, 0.3, 9, 6]],
  calves: [['shin', 0.32, -1, 0.35, 11, 6]],
};
const HALF_W = { torso: 16, arm: 7.5, fore: 6, thigh: 12, shin: 8 };

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (v) => Math.hypot(v[0], v[1]) || 1;
const unit = (v) => { const l = len(v); return [v[0] / l, v[1] / l]; };
const f1 = (n) => Math.round(n * 10) / 10;

// Front-facing normal of a segment.
function normal(a, b, face, isLimb) {
  const d = unit(sub(b, a));
  const n = isLimb ? [d[1], -d[0]] : [-d[1], d[0]];
  return [n[0] * face, n[1] * face];
}

function limb(a, b, w, color) {
  return `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
}

function torso(p, color) {
  // Tapered torso: wide at the chest, narrower at the waist.
  const d = unit(sub(p.sh, p.hip));
  const n = [-d[1], d[0]];
  const ws = 17, wh = 13;
  const chest = [p.sh[0] - d[0] * 6, p.sh[1] - d[1] * 6];
  const pts = [
    [chest[0] + n[0] * ws, chest[1] + n[1] * ws], [chest[0] - n[0] * ws, chest[1] - n[1] * ws],
    [p.hip[0] - n[0] * wh, p.hip[1] - n[1] * wh], [p.hip[0] + n[0] * wh, p.hip[1] + n[1] * wh],
  ];
  return `<polygon points="${pts.map((q) => q.map(f1).join(',')).join(' ')}" fill="${color}" stroke="${color}" stroke-width="10" stroke-linejoin="round"/>`;
}

function muscleShapes(p, muscles) {
  let out = '';
  for (const m of muscles) {
    for (const [seg, t, side, off, rx, ry] of MUSCLE_SPOTS[m] || []) {
      const [ka, kb] = SEG[seg];
      const a = p[ka], b = p[kb];
      if (!a || !b) continue;
      const isLimb = seg !== 'torso';
      const n = normal(a, b, p.face || 1, isLimb);
      const c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const k = side * off * HALF_W[seg];
      const x = c[0] + n[0] * k, y = c[1] + n[1] * k;
      const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      out += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${rx}" ry="${ry}" transform="rotate(${f1(ang)} ${f1(x)} ${f1(y)})" fill="url(#gg-gold)" opacity="0.92"/>`;
    }
  }
  return out;
}

const BAR_EQ = new Set(['barbell', 'ez bar', 'trap bar', 'safety squat bar', 'swiss bar', 'cambered bar', 'smith machine', 'landmine']);

function loadPoint(p) {
  if (p.barAt) return p.barAt;
  if (p.load === 'hip') return [p.hip[0] + 2, p.hip[1] - 14];
  const off = p.loadOffset || [0, 0];
  return [p.ha[0] + off[0], p.ha[1] + off[1]];
}

function equipment(p, eq) {
  const E = 'var(--fig-eq)', E2 = 'var(--fig-eq2)';
  let s = '';
  if (eq !== '__frame__') return equipmentLoad(p, eq, E, E2);
  if (p.bench) s += limb(p.bench[0], p.bench[1], 8, E2) + benchLegs(p.bench, E2);
  if (p.seat) s += limb(p.seat[0], p.seat[1], 8, E2) + benchLegs(p.seat, E2);
  if (p.back) s += limb(p.back[0], p.back[1], 7, E2);
  if (p.bars) s += limb(p.bars[0], p.bars[1], 5, E2);
  if (p.bar) s += limb([60, p.bar], [150, p.bar], 5, E2) + limb([60, p.bar], [60, 2], 4, E2) + limb([150, p.bar], [150, 2], 4, E2);
  if (p.pad) s += `<rect x="${p.pad[0] - 8}" y="${p.pad[1] - 6}" width="16" height="12" rx="5" fill="${E2}"/>`;
  if (p.sled) s += `<rect x="${p.sled[0]}" y="${p.sled[1] - 26}" width="8" height="52" rx="3" fill="${E}"/>` + limb([p.sled[0] + 8, p.sled[1]], [192, p.sled[1] - 40], 5, E2);
  return s;
}

function equipmentLoad(p, eq, E, E2) {
  let s = '';
  if (eq === 'cable' || p.anchor) {
    const a = p.anchor || [180, 20];
    s += `<line x1="${f1(p.ha[0])}" y1="${f1(p.ha[1])}" x2="${a[0]}" y2="${a[1]}" stroke="${E}" stroke-width="1.6"/>`;
    s += `<circle cx="${a[0]}" cy="${a[1]}" r="5" fill="none" stroke="${E}" stroke-width="2.5"/>`;
  }
  const lp = loadPoint(p);
  if (BAR_EQ.has(eq)) {
    s += `<circle cx="${f1(lp[0])}" cy="${f1(lp[1])}" r="17" fill="${E}" stroke="var(--fig-bg)" stroke-width="2"/><circle cx="${f1(lp[0])}" cy="${f1(lp[1])}" r="3" fill="var(--fig-bg)"/>`;
  } else if (eq === 'dumbbell') {
    s += `<rect x="${f1(lp[0] - 9)}" y="${f1(lp[1] - 6)}" width="18" height="12" rx="4" fill="${E}" stroke="var(--fig-bg)" stroke-width="1.5"/>`;
  } else if (eq === 'kettlebell') {
    s += `<circle cx="${f1(lp[0])}" cy="${f1(lp[1] + 9)}" r="9" fill="${E}"/><circle cx="${f1(lp[0])}" cy="${f1(lp[1])}" r="5" fill="none" stroke="${E}" stroke-width="3"/>`;
  } else if (eq === 'band') {
    s += `<path d="M${f1(lp[0])} ${f1(lp[1])} Q 160 100 ${f1(lp[0] + 30)} ${F}" fill="none" stroke="${E}" stroke-width="2.5"/>`;
  } else if (eq === 'machine' && !p.pad && !p.sled && !p.seat && !p.bench) {
    s += `<rect x="${f1(lp[0] - 7)}" y="${f1(lp[1] - 10)}" width="14" height="20" rx="4" fill="${E}"/>`;
  }
  return s;
}

function benchLegs([a, b], c) {
  const lo = Math.max(a[1], b[1]);
  return limb([a[0] + 6, lo], [a[0] + 6, F], 4, c) + limb([b[0] - 6, lo], [b[0] - 6, F], 4, c);
}

/**
 * Render an exercise illustration as an SVG string.
 * exercise: { pose, muscles, equipment }
 */
export function figureSVG(exercise, { size = 200, title = '' } = {}) {
  const p = POSES[exercise.pose] || POSES.stand;
  const body = 'var(--fig-body)', farC = 'var(--fig-far)';
  const muscles = exercise.muscles || [];
  let s = '';
  s += `<defs><linearGradient id="gg-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d27a"/><stop offset="1" stop-color="#c9971c"/></linearGradient></defs>`;
  s += `<line x1="8" y1="${F + 1}" x2="192" y2="${F + 1}" stroke="var(--fig-eq2)" stroke-width="2"/>`;
  s += equipment(p, '__frame__');
  // Far limbs
  const far = p.far || {};
  if (far.kn || far.ft) s += limb(p.hip, far.kn || p.kn, 22, farC) + limb(far.kn || p.kn, far.ft || p.ft, 15, farC);
  if (far.el || far.ha) s += limb(p.sh, far.el || p.el, 14, farC) + limb(far.el || p.el, far.ha || p.ha, 11, farC);
  // Body
  s += limb(p.hip, p.kn, 24, body) + limb(p.kn, p.ft, 16, body);
  s += limb(p.ft, [p.ft[0] + 12 * (p.face || 1) * (p.ft[0] >= p.kn[0] - 30 ? 1 : 1), p.ft[1] + (p.heel ? 2 : 1)], 8, body);
  s += torso(p, body);
  s += limb(p.sh, [p.head[0], p.head[1] + 6], 11, body);
  s += `<circle cx="${p.head[0]}" cy="${p.head[1]}" r="11" fill="${body}"/>`;
  s += muscleShapes(p, muscles.filter((m) => !['biceps', 'triceps', 'forearms', 'front delts', 'side delts', 'rear delts'].includes(m)));
  s += limb(p.sh, p.el, 15, body) + limb(p.el, p.ha, 12, body);
  s += muscleShapes(p, muscles.filter((m) => ['biceps', 'triceps', 'forearms', 'front delts', 'side delts', 'rear delts'].includes(m)));
  s += equipment(p, exercise.equipment);
  const t = title ? `<title>${escapeXml(title)}</title>` : '';
  return `<svg class="fig" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" xmlns="http://www.w3.org/2000/svg">${t}${s}</svg>`;
}

function escapeXml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}
