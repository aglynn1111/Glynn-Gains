// Exercise poses: the anatomy-chart figure, cut into body parts and moved
// into each exercise position, seen from a three-quarter angle.

import { FRONT, BACK, MAP, bestView } from './figure.js';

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
    s += `<circle cx="${f1(lp[0])}" cy="${f1(lp[1])}" r="12.5" fill="${E}" stroke="var(--fig-bg)" stroke-width="2"/><circle cx="${f1(lp[0])}" cy="${f1(lp[1])}" r="3" fill="var(--fig-bg)"/>`;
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

// ------------------------------------------------------------ 3/4 figure
// The side-view poses above give each joint's forward (x) and vertical (y)
// position. Each joint also gets a sideways offset (near or far side of the
// body), and the figure is viewed from a three-quarter angle. The smooth
// muscle shapes from the anatomy chart are then mapped onto each posed bone.

const PHI = 0.85;                               // camera turn from side view (radians)
const COS = Math.cos(PHI), SIN = Math.sin(PHI);
const K = 0.72;                                 // chart units -> pose units
const SIDE = { sh: 13, el: 15, ha: 15, hip: 7, kn: 7.5, ft: 8 };
const LATERAL_POSES = new Set(['lateral', 'cablelateral', 'reardelt', 'fly', 'cablefly']);

// Chart body parts: rest bone (start, end) in chart coordinates, the muscles
// that ride on it, and extra base shapes (hands, knees, feet, head).
const PARTS = {
  front: {
    torso: { bone: [[50, 113], [50, 40]], ids: ['trapsF', 'pecUpper', 'pecLower', 'serratus', 'obliques', 'abs1', 'abs2', 'abs3', 'abs4'], both: true,
      extra: '<ellipse cx="50" cy="18" rx="8.6" ry="11.6"/><path d="M44 27 L56 27 L57.4 40 L42.6 40 Z"/><path d="M41 104 Q50 118 59 104 L58 122 Q50 128 42 122 Z"/>' },
    arm: { bone: [[25, 46], [20.5, 91]], ids: ['tricepsF', 'biceps', 'deltSideF', 'deltFront'] },
    fore: { bone: [[20, 92], [15.6, 124.5]], ids: ['forearmF'], extra: '<ellipse cx="16.4" cy="130.4" rx="3.6" ry="6.4"/>' },
    thigh: { bone: [[39, 113], [41.4, 159]], ids: ['tfl', 'adductors', 'vastusLat', 'rectusFem', 'vastusMed'] },
    shin: { bone: [[41.4, 161], [41, 201]], ids: ['calfOuterF', 'tibialis', 'calfInnerF'], extra: '<ellipse cx="41.4" cy="160.6" rx="5.2" ry="4.4"/><path d="M38 201 L44.6 201 L46 212 L34.8 212 Q34.8 205.6 38 201 Z"/>' },
  },
  back: {
    torso: { bone: [[50, 113], [50, 40]], ids: ['trapsB', 'infraspinatus', 'lats', 'erectors', 'gluteMed', 'glutes'], both: true,
      extra: '<ellipse cx="50" cy="18" rx="8.6" ry="11.6"/><path d="M44 27 L56 27 L57.4 33 L42.6 33 Z"/>' },
    arm: { bone: [[25, 46], [20.5, 91]], ids: ['tricepsB', 'deltSideB', 'deltRear'] },
    fore: { bone: [[20, 92], [15.6, 124.5]], ids: ['forearmB'], extra: '<ellipse cx="16.4" cy="130.4" rx="3.6" ry="6.4"/>' },
    thigh: { bone: [[39, 113], [41.4, 159]], ids: ['hamOuter', 'hamInner'] },
    shin: { bone: [[41.4, 161], [41, 201]], ids: ['gastroOuter', 'gastroInner'], extra: '<ellipse cx="41.6" cy="160.8" rx="5.2" ry="4.2"/><path d="M39.6 188 Q42 192 43.2 200 L45.4 201 L46 212 L34.8 212 Q34.8 205.6 38 201 Q39 194 39.6 188 Z"/>' },
  },
};

const pathsById = (view) => Object.fromEntries((view === 'front' ? FRONT : BACK).muscles.map(([id, d]) => [id, d]));
const fibresOf = (view) => (view === 'front' ? FRONT : BACK).fibres;

function intensities(muscles = []) {
  const out = {};
  muscles.forEach((m, i) => {
    for (const id of MAP[m] || []) if (out[id] !== 'p') out[id] = i === 0 ? 'p' : 's';
  });
  return out;
}

/** 3D joints from a side-view pose. Returns { near: {...}, far: {...}, mid: {...} } as [x, y, lateral]. */
function joints3d(name, p) {
  const far = p.far || {};
  const lat = LATERAL_POSES.has(name);
  const side = (sgn, key, pt) => {
    let [x, y] = pt;
    let X = sgn * SIDE[key];
    if (lat && (key === 'el' || key === 'ha')) {
      // Arms move out to the side rather than forwards.
      X = sgn * (SIDE.sh + Math.abs(x - p.sh[0]) * 0.95);
      x = p.sh[0] + (x - p.sh[0]) * 0.25;
    }
    return [x, y, X];
  };
  const make = (sgn, src) => ({
    sh: side(sgn, 'sh', p.sh), el: side(sgn, 'el', src.el || p.el), ha: side(sgn, 'ha', src.ha || p.ha),
    hip: side(sgn, 'hip', p.hip), kn: side(sgn, 'kn', src.kn || p.kn), ft: side(sgn, 'ft', src.ft || p.ft),
  });
  return { near: make(1, {}), far: make(-1, far) };
}

/** Project a 3D joint to the screen. back: camera behind the figure. */
function projector(cx, back) {
  const s = back ? -1 : 1;
  return ([x, y, X]) => [cx + (x - cx) * COS - s * X * SIN, y];
}
const depthOf = ([x, , X], cx, back) => (back ? -1 : 1) * X * COS + (x - cx) * SIN * (back ? -1 : 1);

/** SVG matrix mapping a chart rest bone onto a posed bone. */
function boneMatrix([A0, B0], A1, B1, width) {
  const d0 = sub(B0, A0), L0 = len(d0), u0 = [d0[0] / L0, d0[1] / L0], n0 = [-u0[1], u0[0]];
  const d1 = sub(B1, A1), L1 = len(d1), u1 = [d1[0] / L1, d1[1] / L1], n1 = [-u1[1], u1[0]];
  const c1 = [d1[0] / L0, d1[1] / L0], c2 = [n1[0] * width, n1[1] * width];
  const a = c1[0] * u0[0] + c2[0] * n0[0], c = c1[0] * u0[1] + c2[0] * n0[1];
  const b = c1[1] * u0[0] + c2[1] * n0[0], dd = c1[1] * u0[1] + c2[1] * n0[1];
  const e = A1[0] - (a * A0[0] + c * A0[1]), f = A1[1] - (b * A0[0] + dd * A0[1]);
  return `matrix(${[a, b, c, dd, e, f].map((v) => v.toFixed(3)).join(' ')})`;
}

// Drawing styles for the exercise picture.
export const STYLES = {
  solid: { bg: '#ebe5d8', ink: '#141414', cut: '#ebe5d8', far: '#3a3936', cutW: 0.9 },
  line: { bg: '#0f0f0f', ink: '#0f0f0f', cut: '#e7e0d0', far: '#9a9384', cutW: 1.15 },
};

function partSVG(view, kind, mirror, A1, B1, width, st, isFar) {
  const part = PARTS[view][kind];
  const paths = pathsById(view);
  const bone = mirror ? part.bone.map(([x, y]) => [100 - x, y]) : part.bone;
  const flip = (x) => (mirror ? `<g transform="translate(100 0) scale(-1 1)">${x}</g>` : x);
  const one = (inner) => (part.both ? inner + `<g transform="translate(100 0) scale(-1 1)">${inner}</g>` : flip(inner));
  const shapes = part.ids.map((id) => paths[id]).filter(Boolean).map((d) => `<path d="${d}"/>`).join('');
  const solid = st === STYLES.solid;
  const fill = solid ? (isFar ? st.far : st.ink) : st.ink;
  const stroke = solid ? st.cut : isFar ? st.far : st.cut;
  const m = boneMatrix(bone, A1, B1, width);
  // Outer outline first (thicker), then the muscles with their cut-lines.
  return `<g transform="${m}">
    <g fill="${fill}" stroke="${solid ? fill : stroke}" stroke-width="${solid ? 1.6 : 2.2}" vector-effect="non-scaling-stroke" stroke-linejoin="round">${one(shapes + (part.extra || ''))}</g>
    <g fill="${fill}" stroke="${stroke}" stroke-width="${st.cutW}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round">${one(shapes)}</g>
  </g>`;
}

// ------------------------------------------------------------ 3D equipment
function equipment3d(p, eq, J, P, cx, st, phase) {
  const solid = st === STYLES.solid;
  const fillA = solid ? st.ink : st.bg, line = solid ? st.cut : st.cut;
  const sw = solid ? 0.9 : 1.15;
  const poly = (pts, extra = '') => `<polygon points="${pts.map((q) => q.map(f1).join(',')).join(' ')}" fill="${fillA}" stroke="${solid ? st.ink : line}" stroke-width="${solid ? 0.6 : sw}" stroke-linejoin="round" ${extra}/>`;
  const seg = (a, b, w) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${solid ? st.ink : line}" stroke-width="${w}" stroke-linecap="round"/>`;
  const at = (pt, X) => P([pt[0], pt[1], X]);
  let s = '';
  if (phase === 'frame') {
    const slab = ([a, b], half = 11, thick = 4.5) => {
      const top = [at(a, -half), at(b, -half), at(b, half), at(a, half)];
      const front = [at(a, half), at(b, half), [at(b, half)[0], at(b, half)[1] + thick], [at(a, half)[0], at(a, half)[1] + thick]];
      let legs = '';
      const lo = Math.max(a[1], b[1]) + thick;
      for (const end of [a, b]) for (const X of [-half + 3, half - 3]) {
        const q = at([end[0] + (end === a ? 5 : -5), lo], X);
        legs += seg(q, [q[0], F], 3);
      }
      return legs + poly(top) + poly(front);
    };
    if (p.bench) s += slab(p.bench);
    if (p.seat) s += slab(p.seat, 10);
    if (p.back) s += slab(p.back, 9, 3.5);
    if (p.bars) s += seg(at(p.bars[0], 16), at(p.bars[1], 16), 3) + seg(at(p.bars[0], -16), at(p.bars[1], -16), 3);
    if (p.bar) {
      const hx = (J.near.ha[0] + J.far.ha[0]) / 2;
      const l = at([hx, p.bar], -40), r = at([hx, p.bar], 40);
      s += seg(l, r, 3.4) + seg(l, [l[0], l[1] - 18], 3) + seg(r, [r[0], r[1] - 18], 3);
    }
    if (p.pad) { const q = at(p.pad, 0); s += `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="8" ry="6" fill="${fillA}" stroke="${solid ? st.ink : line}" stroke-width="${sw}"/>`; }
    if (p.sled) s += poly([at([p.sled[0], p.sled[1] - 22], -14), at([p.sled[0], p.sled[1] - 22], 14), at([p.sled[0], p.sled[1] + 22], 14), at([p.sled[0], p.sled[1] + 22], -14)]);
    return s;
  }
  // Loads: phase 'back' draws the far side (behind the body), 'front' the near side.
  const sideOk = (X) => (phase === 'back' ? X <= 0 : X > 0);
  const plate = (c, X, R) => {
    const q = at(c, X);
    const rx = R * COS, ring = (k) => `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(rx * k)}" ry="${f1(R * k)}" fill="none" stroke="${line}" stroke-width="${solid ? 0.8 : 1}"/>`;
    return `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(rx)}" ry="${f1(R)}" fill="${fillA}" stroke="${solid ? st.ink : line}" stroke-width="${sw}"/>` + ring(0.72) + ring(0.18);
  };
  const BAR = new Set(['barbell', 'ez bar', 'trap bar', 'safety squat bar', 'swiss bar', 'cambered bar', 'smith machine']);
  if (BAR.has(eq) && (p.barAt || p.load === 'hands' || ['curl', 'uprightrow', 'shrug', 'frontraise'].includes(p.__name))) {
    const c = p.barAt || [(J.near.ha[0] + J.far.ha[0]) / 2, (J.near.ha[1] + J.far.ha[1]) / 2];
    const sgn = phase === 'back' ? -1 : 1;
    s += seg(at(c, 0), at(c, sgn * 52), 2.6);
    for (const [X, R] of [[34, 15], [38, 15], [42, 11]]) s += plate(c, sgn * X, R);
    s += seg(at(c, sgn * 44), at(c, sgn * 52), 3.6);
  } else if (eq === 'dumbbell' || eq === 'kettlebell') {
    for (const side of ['far', 'near']) {
      const h = J[side].ha;
      if (!sideOk(h[2])) continue;
      if (eq === 'kettlebell') { const q = at(h, h[2]); s += `<circle cx="${f1(q[0])}" cy="${f1(q[1] + 8)}" r="8" fill="${fillA}" stroke="${line}" stroke-width="${sw}"/>`; continue; }
      s += seg(at(h, h[2] - 7), at(h, h[2] + 7), 3);
      s += plate(h, h[2] - 7, 6.5) + plate(h, h[2] + 7, 6.5);
    }
  } else if ((eq === 'cable' || p.anchor) && phase === 'front') {
    const a = p.anchor || [180, 20];
    const h = J.near.ha, q = at(h, h[2]), aa = at(a, 0);
    s += `<line x1="${f1(q[0])}" y1="${f1(q[1])}" x2="${f1(aa[0])}" y2="${f1(aa[1])}" stroke="${line}" stroke-width="1.2"/><circle cx="${f1(aa[0])}" cy="${f1(aa[1])}" r="5" fill="${fillA}" stroke="${line}" stroke-width="${sw}"/>`;
  }
  return s;
}

/** The muscular figure performing the exercise, in the chosen drawing style. */
export function poseSVG(exercise, { zoom = false, title = '', style = 'solid' } = {}) {
  const st = STYLES[style] || STYLES.solid;
  const name = exercise.pose in POSES ? exercise.pose : 'stand';
  const p = { ...POSES[name], __name: name };
  const view = bestView(exercise.muscles || []);
  const back = view === 'back';
  const cx = p.hip[0];
  const P = projector(cx, back);
  const J = joints3d(name, p);
  const proj = (side) => Object.fromEntries(Object.entries(J[side]).map(([k, v]) => [k, P(v)]));
  const near = proj('near'), far = proj('far');
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const hipM = mid(near.hip, far.hip), shM = mid(near.sh, far.sh);
  const torsoTop = [shM[0] + (shM[0] - hipM[0]) * 0.02, shM[1] + (shM[1] - hipM[1]) * 0.02];
  const torsoWidth = K * 0.95, limbW = K * 1.22;
  const list = [];
  const addLimbs = (side, pts, mirror) => {
    const dz = (k) => depthOf(J[side][k], cx, back);
    const isFar = side === 'far', o = isFar ? -1 : 1;
    list.push({ z: (dz('hip') + dz('kn')) / 2 + 0.1 * o, svg: partSVG(view, 'thigh', mirror, pts.hip, pts.kn, limbW * 0.92, st, isFar) });
    list.push({ z: (dz('kn') + dz('ft')) / 2 + 0.1 * o, svg: partSVG(view, 'shin', mirror, pts.kn, pts.ft, limbW * 0.9, st, isFar) });
    list.push({ z: (dz('sh') + dz('el')) / 2 + 2 * o, svg: partSVG(view, 'arm', mirror, pts.sh, pts.el, limbW * 1.08, st, isFar) });
    list.push({ z: (dz('el') + dz('ha')) / 2 + 2.1 * o, svg: partSVG(view, 'fore', mirror, pts.el, pts.ha, limbW, st, isFar) });
  };
  addLimbs('far', far, true);
  addLimbs('near', near, false);
  list.push({ z: 0, svg: partSVG(view, 'torso', false, hipM, torsoTop, torsoWidth, st, false) });
  list.sort((a, b) => a.z - b.z);

  let s = '';
  s += equipment3d(p, exercise.equipment, J, P, cx, st, 'frame');
  s += equipment3d(p, exercise.equipment, J, P, cx, st, 'back');
  s += list.map((x) => x.svg).join('');
  s += equipment3d(p, exercise.equipment, J, P, cx, st, 'front');
  const t = title ? `<title>${String(title).replace(/[&<>"]/g, '')}</title>` : '';
  let vb = [0, 0, 200, 200];
  if (zoom) {
    const pts = [...Object.values(near), ...Object.values(far)];
    if (p.bench) pts.push(...p.bench.map((q) => P([q[0], q[1], 0])));
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const x0 = Math.min(...xs) - 20, x1 = Math.max(...xs) + 20, y0 = Math.min(...ys) - 30, y1 = Math.max(...ys) + 12;
    const size = Math.max(x1 - x0, y1 - y0);
    vb = [(x0 + x1) / 2 - size / 2, (y0 + y1) / 2 - size / 2, size, size];
  }
  return `<svg class="fig" viewBox="${vb.map(f1).join(' ')}" role="img" xmlns="http://www.w3.org/2000/svg">${t}<rect x="${f1(vb[0] - 5)}" y="${f1(vb[1] - 5)}" width="${f1(vb[2] + 10)}" height="${f1(vb[3] + 10)}" fill="${st.bg}"/>${s}</svg>`;
}
