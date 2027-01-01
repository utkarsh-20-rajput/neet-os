/* FSRS-5 card scheduler (pure). Card state { s: stability (days), d: difficulty 1–10, reps, lapses, last: ms }.
   Grades 1 Again, 2 Hard, 3 Good, 4 Easy. Interval = the day recall chance falls to `retention` (0.9).
   Formulas + default weights: open-spaced-repetition, fsrs4anki wiki "The Algorithm" (FSRS-5). */
const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621]
const DECAY = -0.5, FACTOR = 19 / 81, DAY = 864e5, MAX_IVL = 365
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const R = (t, s) => Math.pow(1 + FACTOR * t / s, DECAY)
const ivl = (s, ret = 0.9) => clamp(Math.round(s / FACTOR * (Math.pow(ret, 1 / DECAY) - 1)), 1, MAX_IVL)
const d0 = (g) => clamp(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10)
const nextD = (d, g) => clamp(W[7] * d0(4) + (1 - W[7]) * (d - W[6] * (g - 3) * (10 - d) / 9), 1, 10)
const recallS = (d, s, r, g) => s * (Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1) + 1)
const forgetS = (d, s, r) => Math.min(s, W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)))
const shortS = (s, g) => s * Math.exp(W[17] * (g - 3 + W[18]))

/** the card's FSRS state after grade g at time now (ms): { fsrs, due, days } */
export function review(fs, g, now = Date.now(), ret = 0.9) {
  let s, d
  if (!fs) { s = W[g - 1]; d = d0(g) }
  else {
    const t = fs.last ? Math.max(0, (now - fs.last) / DAY) : fs.s
    const r = R(t, fs.s)
    d = nextD(fs.d, g)
    s = t < 1 ? shortS(fs.s, g) : g === 1 ? forgetS(fs.d, fs.s, r) : recallS(fs.d, fs.s, r, g)
  }
  s = clamp(s, 0.1, 36500)
  const days = g === 1 ? 0 : ivl(s, ret)   // Again: back in this session's queue (10 min), then tomorrow
  const next = { s: +s.toFixed(3), d: +d.toFixed(3), reps: ((fs && fs.reps) || 0) + 1, lapses: ((fs && fs.lapses) || 0) + (g === 1 && fs ? 1 : 0), last: now }
  return { fsrs: next, due: g === 1 ? now + 10 * 60e3 : now + days * DAY, days }
}
/** interval in days each grade would give (button labels) */
export const preview = (fs, now = Date.now()) => [1, 2, 3, 4].map((g) => review(fs, g, now).days)
/** chance of recall now (0–1) or null for a new card */
export const recall = (fs, now = Date.now()) => (fs && fs.last ? R(Math.max(0, (now - fs.last) / DAY), fs.s) : null)
