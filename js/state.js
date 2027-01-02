/* The state object (pure, no DOM): shape, first-run defaults, migrations. store.js persists it. */
import { CARDS, COACHING_NOW } from './data.js'
import { DEFAULT_SETTINGS } from './engine.js'

export const VERSION = 1
export function freshState(start) {
  return {
    v: VERSION,
    start,                                   // first day of use (math-skill rotation, week counts)
    settings: structuredClone(DEFAULT_SETTINGS),
    chapters: {},                            // { id: { status, touched } } (absent = data.js start status)
    coachNow: { ...COACHING_NOW },           // what coaching is teaching now, per subject
    lastCoach: ['phy', 'chem'],              // the two subjects of the last coaching day
    cards: CARDS.map((c) => ({ ...c, fsrs: null, due: null })),
    days: {},                                // { date: { cards, qs, coach: [subs], prime: { ch: [q1, q2] }, lock: {...}, done: { blockId: 1 } } }
    sessions: [],                            // { id, date, ch, kind: read|set|ladder|lockin|drill, n, correct, secs, solo }
    mistakes: [],                            // { id, date, sub, ch, tag, note, fix, sketch?, card? }
    doubts: [],                              // { id, date, sub, ch, text, open }
    tests: {},                               // { testId: { date, phy, chem, bot, zoo } }
    drills: {},                              // { mathSkillId: [{ date, n, correct }] }
    mocks: [],                               // { id, pack | refs (built mock), date, answers, times, guesses, score, max, subs, scope }
    pyqSeen: {},                             // { 'pack:n': { d: date, ok } } last try of every PYQ (built mocks pick unseen first)
  }
}
/** fill keys a newer version added; never drop data */
export function migrate(s) {
  const f = freshState(s.start)
  for (const k of Object.keys(f)) if (s[k] === undefined) s[k] = f[k]
  for (const k of Object.keys(f.settings)) if (s.settings[k] === undefined) s.settings[k] = f.settings[k]
  const have = new Set(s.cards.map((c) => c.id))
  for (const c of f.cards) if (!have.has(c.id)) s.cards.push(c)   // new starter cards join
  s.v = VERSION
  return s
}
