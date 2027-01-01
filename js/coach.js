/* The coach (pure; tests/coach.test.js): reads the last two weeks of his own data and names ONE focus for the
   week, the highest-impact change first. Plus: where his score should be by now on the road to 650. */
import { SUBJECTS, TRAJECTORY, GOAL, CH } from './data.js'
import { addDays, diffDays } from './util.js'
import { weekKept } from './engine.js'

const since = (s, k, days) => { const from = addDays(k, -days + 1); return s.sessions.filter((x) => x.date >= from && x.date <= k) }

export function metrics(s, k) {
  const ses = since(s, k, 14), lad = ses.filter((x) => x.kind === 'ladder')
  const solo = lad.reduce((a, x) => a + (x.solo || 0), 0), video = lad.reduce((a, x) => a + (x.video || 0), 0)
  const pace = {}
  for (const sub of Object.keys(SUBJECTS)) {
    const xs = ses.filter((x) => x.kind === 'set' && x.ch && CH[x.ch].sub === sub), n = xs.reduce((a, x) => a + x.n, 0)
    pace[sub] = n >= 20 ? { per: xs.reduce((a, x) => a + x.secs, 0) / n, acc: xs.reduce((a, x) => a + x.correct, 0) / n, n } : null
  }
  const from = addDays(k, -13), tags = {}
  for (const m of s.mistakes) if (m.date >= from) tags[m.tag] = (tags[m.tag] || 0) + 1
  const lock = ses.filter((x) => x.kind === 'lockin').length, coachDays = Object.entries(s.days).filter(([d, v]) => d >= from && v.coach && v.coach.length).length
  const kept = weekKept(s, k) + weekKept(s, addDays(k, -7)), window = Math.min(14, diffDays(k, s.start) + 1)
  return { solo, video, pace, tags, lock, coachDays, kept, window, sets: ses.filter((x) => x.kind === 'set').length }
}

/** one focus for the week: { id, title, why, act } (act = what the app will push) */
export function diagnose(s, k) {
  const m = metrics(s, k), used = diffDays(k, s.start) >= 6
  if (!used) return { id: 'start', title: 'Build the loop', why: 'First week: pre-read before class, lock-in at 9, 10 cards a day.', act: 'now' }
  if (m.kept < m.window * 0.45) return { id: 'keep', title: 'Keep the minimum day', why: `${m.kept} of ${m.window} days kept. 10 cards + 10 Qs, even on bad days.`, act: 'recall' }
  if (m.coachDays >= 4 && m.lock < m.coachDays * 0.6) return { id: 'lock', title: 'Lock in every class day', why: `Lock-in done ${m.lock} times on ${m.coachDays} class days. Without it, class fades in 3 days.`, act: 'now' }
  const totalLad = m.solo + m.video
  if (totalLad >= 6 && m.solo / totalLad < 0.6) return { id: 'solo', title: 'Solve before you watch', why: `${m.video} of ${totalLad} needed a clip. Go to step 3 every time before step 4.`, act: 'ladder' }
  const topTag = Object.entries(m.tags).sort((a, b) => b[1] - a[1])[0]
  if (topTag && topTag[1] >= 5) {
    const fix = { math: ['Math slips', 'Math core drill every morning this week', 'drill'], angle: ['Angles and diagrams', 'Draw the diagram first, every question', 'diagrams'], concept: ['Concept gaps', 'Back to NCERT + worked examples on those chapters', 'chapters'],
      misread: ['Misreading', 'Underline what is asked before solving', 'pace'], ncert: ['NCERT lines', 'One extra NCERT read a day for Biology', 'chapters'], time: ['Time / OMR', 'Timed sets with batch bubbling', 'pace'] }[topTag[0]]
    if (fix) return { id: 'tag-' + topTag[0], title: fix[0], why: `${topTag[1]} mistakes in 2 weeks. ${fix[1]}.`, act: fix[2] }
  }
  for (const sub of ['phy', 'chem']) {
    const p = m.pace[sub]
    if (p && p.per > SUBJECTS[sub].pace * 1.2) return { id: 'pace-' + sub, title: `${SUBJECTS[sub].name} speed`, why: `${Math.round(p.per)} s a question vs ${SUBJECTS[sub].pace}. Skip at 1.5×, come back later.`, act: 'pace' }
  }
  if (m.sets < 4) return { id: 'sets', title: 'More timed sets', why: `${m.sets} timed sets in 2 weeks. Aim for one a day.`, act: 'pace' }
  return { id: 'ok', title: 'Hold the line', why: 'The loop is running. Raise the bar: Level 2 and PYQs.', act: 'pace' }
}

/** where the total should be on day k (linear between trajectory points; start = baseline on 2027-01-01) */
export function targetOn(k) {
  const pts = [{ by: '2027-01-01', total: GOAL.startTotal }, ...TRAJECTORY]
  if (k <= pts[0].by) return pts[0].total
  for (let i = 1; i < pts.length; i++) if (k <= pts[i].by) {
    const a = pts[i - 1], b = pts[i], f = diffDays(k, a.by) / diffDays(b.by, a.by)
    return Math.round(a.total + f * (b.total - a.total))
  }
  return pts[pts.length - 1].total
}
/** latest full test vs the trajectory: { score, target, gap, date } or null */
export function onTrack(s) {
  const full = Object.values(s.tests).filter((t) => Object.keys(SUBJECTS).every((x) => t[x] !== undefined)).sort((a, b) => (a.date < b.date ? -1 : 1))
  const t = full[full.length - 1]; if (!t) return null
  const score = Object.keys(SUBJECTS).reduce((a, x) => a + t[x], 0), target = targetOn(t.date)
  return { score, target, gap: score - target, date: t.date }
}

/* Negative marking, in numbers (+4 / −1): expected marks of answering vs leaving it blank. */
export const guessEV = (eliminated) => { const p = 1 / (4 - eliminated); return +(4 * p - (1 - p)).toFixed(2) }
