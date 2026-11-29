// Exercise illustrations: an anatomical, muscular figure (front and back)
// built from individual muscle shapes, with the muscles an exercise works
// lit (SPEC 3.2): primary muscle gold, secondary faint gold, muscles used
// least very faint gold. Returns an SVG string.
//
// Each view is drawn in a 100 x 220 box. Paths are written for the figure's
// right side (viewer's left, x <= 50) and mirrored for the other side.

const MIRROR = 'translate(100 0) scale(-1 1)';

// ------------------------------------------------------------------ FRONT
export const FRONT = {
  // Muscles: [id, path, mirrored?]
  muscles: [
    ['trapsF', 'M44 33 Q38 37.5 29 40.6 L36.5 42.4 Q41.5 40.6 44.6 38.6 Z'],
    ['deltSideF', 'M29 40.6 Q20.6 41.6 19.2 51.6 Q18.9 59.5 21.6 65.6 Q21.6 55 24.6 47.8 Q26.6 43.6 29 40.6 Z'],
    ['deltFront', 'M29 40.6 Q25.6 45.6 23.6 53.6 Q22.4 60 21.6 65.6 Q25.6 58.6 29.8 52.4 Q33.4 46.4 36.5 42.4 Z'],
    ['pecUpper', 'M36.5 42.4 Q31.6 46 30.4 51.8 Q40 53.6 49.6 52.2 L49.6 44.8 Q43 42.8 36.5 42.4 Z'],
    ['pecLower', 'M30.4 51.8 Q29.6 60.6 34.6 66.4 Q41.6 70.2 49.6 68.4 L49.6 52.2 Q40 53.6 30.4 51.8 Z'],
    ['serratus', 'M32.6 66.6 L37.8 69 L36.6 74 L32.8 71.8 Z M33 73.6 L36.6 76 L35.8 80.6 L33.2 78.6 Z'],
    ['obliques', 'M33.4 70 Q37 70.8 41.4 71.8 L41.4 104.6 Q37 103.6 34 99.6 Q32.6 86.6 33.4 70 Z'],
    ['abs1', 'M42.4 70.4 Q46 69.6 49.6 69.6 L49.6 78.6 L42.4 79 Z'],
    ['abs2', 'M42.4 80.2 L49.6 79.8 L49.6 88.4 L42.4 88.6 Z'],
    ['abs3', 'M42.4 89.8 L49.6 89.6 L49.6 98 L42.4 98.2 Z'],
    ['abs4', 'M42.4 99.4 L49.6 99.2 L49.6 112.6 Q45.6 110 42.4 106 Z'],
    ['tricepsF', 'M19.4 57.6 Q16.2 65.8 15.6 75.6 Q15.5 84.8 17 90.2 Q17.6 77.8 20.2 63.8 Z'],
    ['biceps', 'M21.6 65 Q17.6 74.6 17.4 83.8 Q18 89.8 21.8 92 Q26 88 27.2 80 Q29 69.6 29.4 56.6 Q25 59.6 21.6 65 Z'],
    ['forearmF', 'M17.2 92.4 Q12.8 100.6 12 112 Q11.8 119.6 13.8 124.2 L19.4 124.2 Q22.4 114 24 104 Q24.8 96.4 22.4 92.6 Z'],
    ['tfl', 'M34 103.6 Q31 110.6 30.8 120.4 L35.8 122.4 Q36.8 112.4 38.4 106.2 Z'],
    ['vastusLat', 'M30.8 120.6 Q28.8 135.6 30.8 150.4 Q32.8 156.4 37 158.4 Q35.8 145 36.8 130.6 Q37 124.4 35.8 122.4 Z'],
    ['rectusFem', 'M35.8 122.4 Q36 134.6 37 148.2 Q39 154.2 42 156.2 Q44 145.2 43.8 132.4 Q42.8 120 39.6 113.6 Z'],
    ['vastusMed', 'M42 156.4 Q46.4 153.4 47.2 146.4 Q47.2 140.4 45.2 136.2 Q44.2 148.2 42 156.4 Z'],
    ['adductors', 'M39.6 113.6 Q43.8 119.6 48.6 121.8 L49.2 124 Q47.2 133 45.2 136.2 Q44 125.6 39.6 113.6 Z'],
    ['calfOuterF', 'M35 163.4 Q31.8 172.4 32.8 182.4 Q35 176.4 37 168.4 Z'],
    ['tibialis', 'M37 164 Q35 180 37.8 198.4 L40.6 198.4 Q40.8 182 41.8 166 Z'],
    ['calfInnerF', 'M42 166 Q46 172 46.2 182 Q45.4 192 43.2 199.6 L41 198.4 Q41.8 182 42 166 Z'],
  ],
  // Muscle-fibre lines for texture (mirrored).
  fibres: 'M49 47.4 Q40.6 46.8 33.6 49 M49 55.6 Q40 55.4 31.4 55.8 M49 62.4 Q40.4 62.6 32.6 61 M27.4 44.4 Q24.4 51.6 22.8 60.8 M24.6 43 Q21.4 48 20.8 56 M39.6 118 Q41.2 135 41 151.6 M33.2 127 Q32.8 140 34.6 152.4 M44.8 140 Q45.4 146 44 151.6 M22.8 70 Q21 78 21.2 86 M16.6 100 Q15 108 15 118 M38.6 172 Q38.4 184 39.4 195 M36.2 78 Q36 88 37 99',
  // Non-muscle parts in base tone: [path or shape, mirrored?]
  base: [
    '<ellipse cx="50" cy="18" rx="8.6" ry="11.6"/>',
    '<path d="M44 27 L56 27 L57.4 40 L42.6 40 Z"/>',
    ['<ellipse cx="16.4" cy="130.4" rx="3.6" ry="6.4"/>', true],
    ['<ellipse cx="41.4" cy="160.6" rx="5.2" ry="4.4"/>', true],
    ['<path d="M38 201 L44.6 201 L46 212 L34.8 212 Q34.8 205.6 38 201 Z"/>', true],
    '<path d="M47 112 Q50 116.4 53 112 L53 121 Q50 124 47 121 Z"/>',
  ],
};

// ------------------------------------------------------------------- BACK
export const BACK = {
  muscles: [
    ['trapsB', 'M44.4 29.6 Q38 36.4 29 40.8 Q36.4 46.2 42.4 57.6 L49.6 79 L49.6 29.6 Z'],
    ['deltSideB', 'M29 40.8 Q20.6 41.8 19.2 51.8 Q18.9 59.6 21.6 65.6 Q21.6 55 24.6 48 Q26.6 43.8 29 40.8 Z'],
    ['deltRear', 'M29 40.8 Q25.8 46 24.2 53.8 Q22.6 60 21.6 65.6 Q25.6 57.8 29.8 51.6 Q31.4 46.6 31.2 43.4 Z'],
    ['infraspinatus', 'M31.2 43.4 Q29.4 51.6 30 58 Q36.2 60 42.4 57.6 Q37.4 49.6 31.2 43.4 Z'],
    ['lats', 'M30 58.2 Q30 72.4 33 86.2 Q38 95.2 44 98.4 L46.2 87.6 Q43.4 73.6 42.4 57.8 Q36.2 60.2 30 58.2 Z'],
    ['erectors', 'M44.4 80.6 L49.6 80.6 L49.6 108.4 L44.2 106.4 Q43.4 93.6 44.4 80.6 Z'],
    ['tricepsB', 'M21.6 65 Q17.6 74.6 17.4 83.8 Q18 89.8 21.8 92 Q26 88 27.2 80 Q29 69.6 29.4 56.6 Q25 59.6 21.6 65 Z'],
    ['forearmB', 'M17.2 92.4 Q12.8 100.6 12 112 Q11.8 119.6 13.8 124.2 L19.4 124.2 Q22.4 114 24 104 Q24.8 96.4 22.4 92.6 Z'],
    ['gluteMed', 'M33.4 101.6 Q31.4 106 31.6 111.4 Q36.6 106.6 42.6 104.6 Q38 101.6 33.4 101.6 Z'],
    ['glutes', 'M31.6 111.4 Q30.6 118.6 32 124 Q36 130.6 42.6 130.6 Q47.6 129.6 49.6 126.4 L49.6 106.6 Q46.4 104.6 42.6 104.6 Q36.6 106.6 31.6 111.4 Z'],
    ['hamOuter', 'M31.6 125.4 Q30.2 138.4 32 152 Q35 157.2 39 158.2 Q40 146.2 40 132.4 Q36.6 130 31.6 125.4 Z'],
    ['hamInner', 'M40 132.4 Q41 146.2 41 157.2 Q45 155.2 47 148.2 Q48.2 138.4 48 129.4 Q44 131.6 40 132.4 Z'],
    ['gastroOuter', 'M35 163.4 Q31.2 172.4 32.8 184.2 Q35.8 190.2 40 186.2 Q41 176.2 41 164.2 Z'],
    ['gastroInner', 'M41 164.2 Q42 176.2 41 186.2 Q45 190.4 46 182.2 Q47.2 170.2 44.2 163.2 Z'],
  ],
  fibres: 'M33 66 Q36 80 42.6 92 M36.6 61.6 Q38.6 74 44.2 86 M41 34.6 Q36.4 39 31.6 41.6 M45.6 42 Q43.6 50 44.6 58 M27.4 44.6 Q24.6 51.6 22.8 60.8 M35.6 132 Q36.8 144 36.8 154 M44 134 Q44.6 144 44 152 M37.4 170 Q37.2 178 37.6 185 M43.4 169 Q44 176 43.4 184 M36 114 Q40.6 120 46.6 121.4 M23 70 Q21 78 21.2 86 M16.6 100 Q15 108 15 118',
  base: [
    '<ellipse cx="50" cy="18" rx="8.6" ry="11.6"/>',
    '<path d="M44 27 L56 27 L57.4 33 L42.6 33 Z"/>',
    ['<ellipse cx="16.4" cy="130.4" rx="3.6" ry="6.4"/>', true],
    ['<ellipse cx="41.6" cy="160.8" rx="5.2" ry="4.2"/>', true],
    ['<path d="M39.6 188 Q42 192 43.2 200 L45.4 201 L46 212 L34.8 212 Q34.8 205.6 38 201 Q39 194 39.6 188 Z"/>', true],
  ],
};

// Which shapes light up for each tracked muscle.
export const MAP = {
  chest: ['pecUpper', 'pecLower'],
  'upper chest': ['pecUpper'],
  'front delts': ['deltFront'],
  'side delts': ['deltSideF', 'deltSideB'],
  'rear delts': ['deltRear'],
  triceps: ['tricepsF', 'tricepsB'],
  biceps: ['biceps'],
  forearms: ['forearmF', 'forearmB'],
  lats: ['lats', 'serratus'],
  'upper back': ['infraspinatus', 'trapsB'],
  traps: ['trapsF', 'trapsB'],
  'lower back': ['erectors'],
  abs: ['abs1', 'abs2', 'abs3', 'abs4'],
  obliques: ['obliques', 'serratus'],
  quads: ['vastusLat', 'rectusFem', 'vastusMed'],
  hamstrings: ['hamOuter', 'hamInner'],
  glutes: ['glutes', 'gluteMed'],
  adductors: ['adductors'],
  abductors: ['tfl', 'gluteMed'],
  calves: ['gastroOuter', 'gastroInner', 'calfOuterF', 'calfInnerF'],
};
const LOWER = new Set(['quads', 'hamstrings', 'glutes', 'adductors', 'abductors', 'calves']);
const FRONT_IDS = new Set(FRONT.muscles.map((m) => m[0]));

/** Shape id -> 'primary' | 'secondary' for an exercise's muscle list. */
function intensities(muscles = []) {
  const out = {};
  const rank = { primary: 3, secondary: 2, tertiary: 1 };
  muscles.forEach((m, i) => {
    const level = i === 0 ? 'primary' : i === 1 ? 'secondary' : 'tertiary';
    for (const id of MAP[m] || []) if (!out[id] || rank[level] > rank[out[id]]) out[id] = level;
  });
  return out;
}

/** Pick the view (front/back) that shows the main muscle best. */
const PREFER = { triceps: 'back', calves: 'back', forearms: 'front', 'side delts': 'front', traps: 'back' };
export function bestView(muscles = []) {
  if (PREFER[muscles[0]]) return PREFER[muscles[0]];
  const ids = MAP[muscles[0]] || [];
  const front = ids.filter((id) => FRONT_IDS.has(id)).length;
  const back = ids.length - front;
  if (front === back) {
    // Tie (e.g. side delts): count all muscles.
    const all = Object.keys(intensities(muscles));
    return all.filter((id) => FRONT_IDS.has(id)).length >= all.length / 2 ? 'front' : 'back';
  }
  return front > back ? 'front' : 'back';
}

const FILL = { primary: 'url(#ggm-gold)', secondary: 'url(#ggm-faint)', tertiary: 'url(#ggm-vfaint)' };

function drawView(view, lit, dx, uidp) {
  const v = view === 'front' ? FRONT : BACK;
  let base = '', muscles = '', glow = '';
  for (const b of v.base) {
    const [shape, mirror] = Array.isArray(b) ? b : [b, false];
    base += shape + (mirror ? `<g transform="${MIRROR}">${shape}</g>` : '');
  }
  let rim = '';
  for (const [id, d] of v.muscles) {
    rim += `<path d="${d}"/>`;
    const level = lit[id];
    const fill = level ? FILL[level].replace('ggm', uidp) : 'var(--mus)';
    const p = `<path d="${d}" fill="${fill}"/>`;
    const both = p + `<g transform="${MIRROR}">${p}</g>`;
    muscles += both;
    if (level === 'primary') glow += both;
  }
  const fib = `<path d="${v.fibres}"/>`;
  return `<g transform="translate(${dx} 0)">
    <g fill="none" stroke="#5b5346" stroke-width="2.4" stroke-linejoin="round" opacity="0.55">${rim}<g transform="${MIRROR}">${rim}</g>${base.replace(/<(ellipse|path)/g, '<$1 fill="none"')}</g>
    <g fill="var(--skin)">${base}</g>
    <g stroke="var(--fig-bg)" stroke-width="0.75" stroke-linejoin="round">${muscles}</g>
    <g fill="none" stroke="#000" stroke-opacity="0.3" stroke-width="0.5" stroke-linecap="round">${fib}<g transform="${MIRROR}">${fib}</g></g>
    ${glow ? `<g filter="url(#${uidp}-glow)" opacity="0.55" style="mix-blend-mode:screen">${glow}</g>` : ''}
  </g>`;
}

let n = 0;
/**
 * Render an exercise illustration.
 * view: 'both' (front and back side by side) or 'auto' (the best single view).
 */
export function figureSVG(exercise, { view = 'both', title = '' } = {}) {
  const lit = intensities(exercise.muscles || []);
  const id = 'ggm' + (n++).toString(36);
  const defs = `<defs>
    <linearGradient id="${id}-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dd99"/><stop offset=".5" stop-color="#d4a74c"/><stop offset="1" stop-color="#9c7428"/></linearGradient>
    <linearGradient id="${id}-faint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9c8551"/><stop offset="1" stop-color="#6e5a30"/></linearGradient>
    <linearGradient id="${id}-vfaint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5f5640"/><stop offset="1" stop-color="#4a4230"/></linearGradient>
    <filter id="${id}-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
  </defs>`;
  const t = title ? `<title>${String(title).replace(/[&<>"]/g, '')}</title>` : '';
  const style = `style="--mus:#34302a;--skin:#24211d"`;
  if (view === 'both') {
    return `<svg class="fig" viewBox="-4 0 208 220" role="img" xmlns="http://www.w3.org/2000/svg" ${style}>${t}${defs}
      ${drawView('front', lit, 0, id)}${drawView('back', lit, 104, id)}
      <text x="50" y="219" text-anchor="middle" font-size="6" letter-spacing="1.5" fill="#6d665a">FRONT</text>
      <text x="154" y="219" text-anchor="middle" font-size="6" letter-spacing="1.5" fill="#6d665a">BACK</text></svg>`;
  }
  const which = view === 'auto' ? bestView(exercise.muscles) : view;
  // Thumbnails zoom to the half of the body the main muscle is in.
  const lower = LOWER.has((exercise.muscles || [])[0]);
  const box = view === 'auto' ? (lower ? '-6 102 112 112' : '-6 6 112 112') : '2 0 96 216';
  return `<svg class="fig" viewBox="${box}" role="img" xmlns="http://www.w3.org/2000/svg" ${style}>${t}${defs}${drawView(which, lit, 0, id)}</svg>`;
}
