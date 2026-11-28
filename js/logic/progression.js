// Progression rules (SPEC section 5). Pure functions, no storage access.
//
// A session exercise ("entry") looks like:
// {
//   exerciseId, method: 'strength' | 'double' | 'triple' | 'manual',
//   target: { sets, repMin, repMax, rpe, weights: [kg per working set] },
//   sets: [{ type: 'warmup'|'working'|'drop'|'failure', weight, reps, rpe, done }],
//   attempts: [{ weight, reps, rpe }],   // work-up singles/doubles/triples
//   decision: { choice, increment, next: [kg per set] } | null
// }

export const METHODS = {
  strength: { label: 'Strength', sets: 4 },
  double: { label: 'Double progression', sets: 2 },
  triple: { label: 'Triple progression', sets: 3 },
  manual: { label: 'Manual', sets: 3 },
};

export const STRENGTH_UP = [2.5, 5];
export const STRENGTH_DOWN = [2.5, 5];
export const HYPERTROPHY_UP = [2, 2.5, 5];
export const HYPERTROPHY_MIN = 2;

const round = (n) => Math.round(n * 100) / 100;

/** Records key: double and triple (and strength/manual) records never mix. */
export const recordKey = (exerciseId, method) => `${exerciseId}|${method}`;

/** Working sets are the sets that count towards the rep target. */
export function workingSets(entry) {
  return (entry.sets || []).filter(
    (s) => (s.type === 'working' || s.type === 'failure') && s.done && isNum(s.reps) && isNum(s.weight),
  );
}

function isNum(v) {
  return v !== '' && v !== null && v !== undefined && !Number.isNaN(Number(v));
}

/** How many working sets the method expects. */
export function targetSetCount(entry) {
  return Number(entry.target?.sets) || METHODS[entry.method]?.sets || 1;
}

/**
 * Work out what happened and what the app suggests for next time.
 * Returns:
 *   status: 'incomplete' | 'manual' | 'miss' | 'hit-level' | 'hit-staggered'
 *   weights: the weights actually used, one per target set
 *   suggested: next-session weights before any user choice
 *   ask: whether the user must choose "all sets" / "first set only"
 *   options: increment options to offer
 */
export function evaluate(entry) {
  const n = targetSetCount(entry);
  const done = workingSets(entry).slice(0, n);
  const top = Number(entry.target?.repMax);

  if (entry.method === 'manual') {
    const weights = done.map((s) => Number(s.weight));
    return { status: 'manual', weights, suggested: weights, ask: false, options: [] };
  }
  if (done.length < n) {
    const weights = done.map((s) => Number(s.weight));
    return { status: 'incomplete', weights, suggested: fill(weights, n), ask: false, options: [] };
  }

  const weights = done.map((s) => Number(s.weight));
  const hit = done.every((s) => Number(s.reps) >= top);

  if (entry.method === 'strength') {
    const w = Math.max(...weights);
    if (hit) {
      return {
        status: 'hit-level', weights,
        suggested: fill([round(w + STRENGTH_UP[0])], n),
        ask: false, options: STRENGTH_UP, direction: 'up',
      };
    }
    return {
      status: 'miss', weights,
      suggested: fill([w], n),
      ask: false, options: STRENGTH_DOWN.map((x) => -x), direction: 'down',
    };
  }

  // Double / triple progression.
  if (!hit) {
    return { status: 'miss', weights, suggested: [...weights], ask: false, options: [] };
  }
  const level = weights.every((w) => w === weights[0]);
  if (level) {
    return { status: 'hit-level', weights, suggested: null, ask: true, options: HYPERTROPHY_UP, direction: 'up' };
  }
  return { status: 'hit-staggered', weights, suggested: catchUp(weights), ask: false, options: [] };
}

/** The first set that is behind moves up to match the set ahead of it. */
export function catchUp(weights) {
  const next = [...weights];
  for (let i = 1; i < next.length; i++) {
    if (next[i] < next[i - 1]) {
      next[i] = next[i - 1];
      break;
    }
  }
  return next;
}

/**
 * Apply the user's choice for a double/triple "hit-level" result.
 * choice: 'all' | 'first'
 */
export function applyIncrease(weights, choice, increment) {
  const inc = Number(increment);
  if (choice === 'first') return weights.map((w, i) => (i === 0 ? round(w + inc) : w));
  return weights.map((w) => round(w + inc));
}

/**
 * Final next-session weights for an entry, given its evaluation and the
 * user's decision ({ choice, increment, override }).
 * `override` is the "Input weight increase for next session" field: when set,
 * it replaces the increment (it can be negative or zero).
 */
export function nextWeights(entry, decision = {}) {
  const ev = evaluate(entry);
  const n = targetSetCount(entry);
  const hasOverride = isNum(decision.override) && decision.override !== '';
  const ov = hasOverride ? Number(decision.override) : null;

  if (ev.status === 'manual') {
    return decision.manualNext ? fill(decision.manualNext.map(Number), n) : fill(ev.weights, n);
  }
  if (ev.status === 'incomplete') {
    const base = fill(ev.weights.length ? ev.weights : entry.target?.weights || [], n);
    return hasOverride ? base.map((w) => round(w + ov)) : base;
  }

  if (entry.method === 'strength') {
    const w = Math.max(...ev.weights);
    let inc;
    if (hasOverride) inc = ov;
    else if (isNum(decision.increment)) inc = Number(decision.increment);
    else inc = ev.status === 'hit-level' ? STRENGTH_UP[0] : 0;
    return fill([round(w + inc)], n);
  }

  if (ev.status === 'miss') {
    return hasOverride ? ev.weights.map((w) => round(w + ov)) : [...ev.weights];
  }
  if (ev.status === 'hit-staggered') {
    return hasOverride ? applyIncrease(ev.weights, 'all', ov) : ev.suggested;
  }
  // hit-level, double/triple
  const choice = decision.choice || 'all';
  const inc = hasOverride ? ov : isNum(decision.increment) ? Number(decision.increment) : null;
  if (inc === null) return [...ev.weights];
  return applyIncrease(ev.weights, choice, inc);
}

/** Pad or trim a weight list to n sets, repeating the last value. */
export function fill(weights, n) {
  const out = [...weights];
  if (!out.length) return Array(n).fill('');
  while (out.length < n) out.push(out[out.length - 1]);
  return out.slice(0, n);
}

/** Validate a hypertrophy increment (minimum 2 kg). */
export function validHypertrophyIncrement(inc) {
  return isNum(inc) && Number(inc) >= HYPERTROPHY_MIN;
}

/** Epley estimated one-rep max. */
export function e1rm(weight, reps) {
  const w = Number(weight);
  const r = Number(reps);
  if (!w || !r) return 0;
  if (r === 1) return w;
  return round(w * (1 + r / 30));
}

/** Format RPE targets like 8 or "9–9.5". */
export function fmtRpe(rpe) {
  if (rpe === '' || rpe === null || rpe === undefined) return '';
  return String(rpe).replace('-', '–');
}

export function fmtKg(n) {
  if (n === '' || n === null || n === undefined || Number.isNaN(Number(n))) return '–';
  const v = round(Number(n));
  return `${v}`;
}
