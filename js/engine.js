/* Planning engine (pure; tests/engine.test.js). Nothing here is stored: the day is rebuilt from (state, date).
   - routine(): the day's time blocks from the fixed life (wake, school by season, coaching, meals, stroll, sleep).
   - plan(): what each study block holds, from a priority queue over chapters (no dated tasks, so a missed day
     never turns into backlog: tomorrow simply takes the next most useful thing).
   - applySession(): a logged session moves the chapter's status (evidence, not ticks). */
import { CHAPTERS, CH, TESTS, MATH, MIN_DAY, SUBJECTS, PHASES, NEET_DATE, pipeOf, START_STEPS } from './data.js'
import { toMin, toTime, weekday, parseKey, addDays, diffDays } from './util.js'
import { weakSubs, subName } from './subs.js'

export const DEFAULT_SETTINGS = {
  wake: '05:45', sleep: '22:45',
  school: { summer: ['07:30', '12:30'], winter: ['09:30', '13:30'], days: [1, 2, 3, 4, 5, 6] },
  winterMonths: [11, 12, 1, 2, 3],   // Nov–Mar: later school timings (he edits both ranges)
  commute: 30,                       // school end -> home
  coaching: { start: '16:00', end: '19:30', leave: 20, days: [1, 2, 3, 4, 5, 6] },
  dinner: ['19:30', '20:30'], stroll: ['20:30', '21:00'],
  omr: true,                         // pen-and-paper NEET (NTA hasn't fixed the mode for 2027+): batch OMR drill on
  offDays: {},                       // { date: label }: travel, sick -> minimum day only
  schoolExams: [],                   // [{ from, to }] -> exam days: school first, NEET minimum day
  testDates: {},                     // { 'TE-05': date } when he knows the exact day
  testTime: { weekday: ['16:00', '19:20'], sunday: ['10:00', '13:20'] },
  neetDate: NEET_DATE,
  mock: ['14:00', '17:00'],          // NEET runs 2-5 PM: full mocks at the same time of day
}
export const phaseOn = (k) => PHASES.find((p) => k >= p.from && k <= p.to) || (k < PHASES[0].from ? PHASES[0] : PHASES[PHASES.length - 1])
export const daysToNeet = (k, st) => diffDays(st.neetDate || NEET_DATE, k)

const inRange = (k, r) => k >= r.from && k <= (r.to || r.from)
export function season(k, st) { return st.winterMonths.includes(parseKey(k).getMonth() + 1) ? 'winter' : 'summer' }
export function testOn(k, st) {
  return TESTS.find((t) => (st.testDates[t.id] ? st.testDates[t.id] === k : t.from === t.to && t.from === k)) || null
}
export function dayType(k, st) {
  if (st.offDays[k]) return 'off'
  if (k === (st.neetDate || NEET_DATE)) return 'neet'
  const ph = phaseOn(k).id
  if (ph === 'final' && k > (st.neetDate || NEET_DATE)) return 'free'
  if (ph === 'final') return diffDays(k, '2028-04-01') % 3 === 0 ? 'mock' : 'revise'
  if (ph === 'boards' && weekday(k) === 0 && !st.schoolExams.some((r) => inRange(k, r))) return 'mock'
  if (st.schoolExams.some((r) => inRange(k, r))) return 'exam'
  if (testOn(k, st)) return 'test'
  return st.school.days.includes(weekday(k)) ? 'school' : 'free'
}

const B = (kind, start, end, title) => ({ kind, start: typeof start === 'number' ? toTime(start) : start, end: typeof end === 'number' ? toTime(end) : end, title })

/** the day's blocks (times + kinds); titles for study blocks come from plan() */
export function routine(k, st) {
  const type = dayType(k, st)
  const wake = toMin(st.wake), sleep = toMin(st.sleep) + (toMin(st.sleep) < 12 * 60 ? 1440 : 0)
  const out = [B('health', wake, wake + 30, 'Move + sunlight')]
  const coachDay = st.coaching.days.includes(weekday(k)) && type !== 'off'
  const cs = toMin(st.coaching.start), ce = toMin(st.coaching.end)
  const evening = (lockin) => {
    const e = [B('dinner', st.dinner[0], st.dinner[1], 'Dinner, unwind'), B('stroll', st.stroll[0], st.stroll[1], 'Stroll, phone away')]
    let t = toMin(st.stroll[1])
    if (lockin) { e.push(B('lockin', t, t + 30, 'Lock-in')); t += 30 }
    const left = sleep - 20 - t   // 20 min wind-down
    if (left >= 45) { const w = Math.min(50, left - 20); e.push(B('timed', t, t + w, 'Timed set')); t += w }
    if (sleep - 20 - t >= 10) e.push(B('recall', t, Math.min(t + 20, sleep - 20), 'Cards'))
    e.push(B('sleep', sleep, wake + 1440, 'Sleep'))
    return e
  }
  if (type === 'off') return [...out, B('min', wake + 30, wake + 60, 'Minimum day'), B('sleep', sleep, wake + 1440, 'Sleep')]
  if (type === 'neet') return [...out, B('prime', wake + 60, wake + 90, 'Warm-up'), B('recovery', 11 * 60 + 30, 12 * 60 + 15, 'Light lunch'), B('test', 14 * 60, 17 * 60, 'NEET 2028'), B('sleep', sleep, wake + 1440, 'Sleep')]
  if (type === 'mock' || type === 'revise') {
    const [ms, me] = st.mock.map(toMin), m = wake + 30
    out.push(B('fresh', m, m + 90, 'Fresh brain'), B('deep', m + 105, m + 195, type === 'mock' ? 'Light revision' : 'Deep work'))
    out.push(B('recovery', ms - 120, ms - 30, 'Lunch + nap'))
    if (type === 'mock') out.push(B('mock', ms, me, 'Full mock'), B('analysis', me + 30, me + 110, 'Mock analysis'))
    else out.push(B('deep', ms, ms + 90, 'Deep work'), B('bio', ms + 105, ms + 165, 'Biology'))
    out.push(...evening(false))
    return out
  }
  if (type === 'school' || type === 'exam' || (type === 'test' && st.school.days.includes(weekday(k)))) {
    const [ss, se] = st.school[season(k, st)].map(toMin)
    const freshEnd = ss - 45, room = freshEnd - (wake + 30), freshLen = Math.min(90, room)
    const home0 = se + st.commute + 60, primeStart0 = cs - st.coaching.leave - 25
    const noAfternoonBio = !coachDay || primeStart0 - home0 < 20
    if (type !== 'exam' && noAfternoonBio && room >= 75) {   // late school (winter): Biology moves to the morning
      const f = Math.min(60, room - 35)
      out.push(B('fresh', wake + 30, wake + 30 + f, 'Fresh brain'), B('bio', wake + 35 + f, Math.min(freshEnd, wake + 95 + f), 'Biology'))
    } else if (freshLen >= 20) out.push(B(type === 'exam' ? 'examprep' : 'fresh', wake + 30, wake + 30 + freshLen, type === 'exam' ? 'School exam prep' : 'Fresh brain'))
    out.push(B('school', ss, se, type === 'exam' ? 'School exam' : 'School'))
    const home = se + st.commute
    out.push(B('recovery', home, home + 60, 'Lunch + 25 min nap'))
    const lunchEnd = home + 60
    if (type === 'exam') {
      out.push(B('examprep', lunchEnd, lunchEnd + 120, 'School exam prep'))
      out.push(B('min', lunchEnd + 125, lunchEnd + 155, 'Minimum day'))
      out.push(...evening(false).filter((b) => b.kind !== 'timed' && b.kind !== 'recall'))
      return out
    }
    const primeStart = cs - st.coaching.leave - 25
    if (coachDay && primeStart - lunchEnd >= 20) out.push(B('bio', lunchEnd, primeStart, 'Biology'))
    if (type === 'test') {
      const [ts, te] = st.testTime.weekday.map(toMin)
      out.push(B('prime', ts - 45, ts - 20, 'Warm-up'), B('test', ts, te, testOn(k, st).id))
      out.push(...evening(false).map((b) => (b.kind === 'timed' ? { ...b, kind: 'analysis', title: 'Test analysis' } : b)))
      return out
    }
    if (coachDay) {
      out.push(B('prime', primeStart, primeStart + 25, 'Pre-read'))
      out.push(B('coaching', cs, ce, 'Coaching'))
      out.push(...evening(true))
    } else {
      out.push(B('bio', lunchEnd, lunchEnd + 45, 'Biology'), B('deep', lunchEnd + 60, lunchEnd + 150, 'Deep work'))
      out.push(...evening(false))
    }
    return out
  }
  // free day (Sunday / holiday): long fresh morning, one afternoon block, a weekly review
  const m = wake + 30
  if (type === 'test') {
    const [ts, te] = st.testTime.sunday.map(toMin)
    out.push(B('prime', ts - 45, ts - 20, 'Warm-up'), B('test', ts, te, testOn(k, st).id), B('recovery', te + 10, te + 100, 'Lunch + nap'))
    out.push(B('bio', te + 110, te + 170, 'Biology'))
    out.push(...evening(false).map((b) => (b.kind === 'timed' ? { ...b, kind: 'analysis', title: 'Test analysis' } : b)))
    return out
  }
  out.push(B('fresh', m, m + 90, 'Fresh brain'), B('deep', m + 105, m + 195, 'Deep work'))
  out.push(B('bio', m + 210, m + 270, 'Biology'), B('recovery', 13 * 60, 14 * 60 + 30, 'Lunch + nap'))
  out.push(B('deep', 15 * 60, 16 * 60 + 30, 'Deep work'), B('review', 17 * 60, 17 * 60 + 20, 'Week review'))
  out.push(...evening(false))
  return out
}

// ---------- queue ----------
const NEED = { left: 3, weak: 3, unknown: 2, shaky: 2, solid: 1, strong: 0.3, new: 0 }
export const chStatus = (s, id) => (s.chapters[id] && s.chapters[id].status) || CH[id].status
const lastTouch = (s, id) => (s.chapters[id] && s.chapters[id].touched) || null
export function nextTest(k, st) {
  return TESTS.map((t) => ({ ...t, date: st.testDates[t.id] || t.from })).filter((t) => t.date >= k).sort((a, b) => (a.date < b.date ? -1 : 1))[0] || null
}
const testChs = (t) => (!t ? [] : t.chs === 'class11' ? CHAPTERS.filter((c) => c.cls === 11).map((c) => c.id) : t.chs)

/** priority of a chapter for practice on day k (higher first); 0 = don't schedule */
export function score(s, id, k) {
  const c = CH[id], st = chStatus(s, id)
  const current = Object.values(s.coachNow || {}).includes(id)
  let need = NEED[st] ?? 1
  if (st === 'new' && !current) return 0
  if (st === 'new' && current) need = 1.5   // being taught: consolidate it
  let v = c.w * need
  const t = nextTest(k, s.settings)
  if (t && diffDays(t.date, k) <= 10 && testChs(t).includes(id) && need >= 1) v += 2
  if (current) v += 1.5
  const ws = weakSubs(s, id, k).length   // a strong chapter with a weak corner still gets practice time
  if (ws) v += c.w * Math.min(2, ws) * 0.6
  const lt = lastTouch(s, id)
  if (lt && diffDays(k, lt) < 2) v *= 0.4   // interleave: rotate away from what was just done
  // keep old chapters alive: from Class 12 on, a solid/strong chapter untouched for 6 weeks comes back
  if (phaseOn(k).id !== 'c11' && ['solid', 'strong'].includes(st) && (!lt || diffDays(k, lt) >= 42)) v += c.w * 0.8
  return +v.toFixed(2)
}
export function queue(s, k, filter) {
  return CHAPTERS.filter(filter).map((c) => ({ id: c.id, v: score(s, c.id, k) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v || (a.id < b.id ? -1 : 1))
}
const numeric = (c) => c.sub === 'phy' || (c.sub === 'chem' && c.branch === 'pc')
const bioCh = (c) => c.sub === 'bot' || c.sub === 'zoo'

/** math skill for day k: rotate, skipping skills he has nailed twice in a row (back every 14 days) */
export function mathSkill(s, k) {
  const start = s.start || k
  const mastered = (m) => { const h = (s.drills[m.id] || []).slice(-2); return h.length === 2 && h.every((x) => x.correct / x.n >= 0.9) && diffDays(k, h[1].date) < 14 }
  const open = MATH.filter((m) => !mastered(m))
  const pool = open.length ? open : MATH
  return pool[((diffDays(k, start) % pool.length) + pool.length) % pool.length]
}

/** the day's blocks with what each holds: { ...block, id, chs?, skill?, detail } */
export function plan(s, k) {
  const st = s.settings, day = (s.days && s.days[k]) || {}
  const blocks = routine(k, st).map((b, i) => ({ ...b, id: `${k}-${i}-${b.kind}` }))
  const taken = new Set()
  const pick = (filter, n = 1) => {
    const out = []
    for (const x of queue(s, k, filter)) { if (!taken.has(x.id)) { out.push(x.id); taken.add(x.id) } if (out.length >= n) break }
    return out
  }
  const subsToday = day.coach || s.lastCoach || ['phy', 'chem']
  const dayIdx = diffDays(k, s.start || k)
  for (const b of blocks) {
    if (b.kind === 'fresh') {
      b.skill = mathSkill(s, k).id
      b.chs = pick((c) => c.sub === 'phy')
      b.detail = 'Math warm-up, then one weak chapter on paper'
    } else if (b.kind === 'deep') {
      b.chs = pick((c) => numeric(c) || c.sub === 'chem')
      b.detail = 'Solo ladder on paper, then a timed set'
    } else if (b.kind === 'bio') {
      const left = CHAPTERS.filter((c) => bioCh(c) && ['left', 'unknown'].includes(chStatus(s, c.id)) && !taken.has(c.id))
      b.chs = left.length ? [left.sort((a, c2) => (chStatus(s, a.id) === 'left' ? -1 : 1) - (chStatus(s, c2.id) === 'left' ? -1 : 1) || c2.w - a.w)[0].id] : pick(bioCh)
      b.chs.forEach((id) => taken.add(id))
      b.detail = b.chs.length && chStatus(s, b.chs[0]) === 'left' ? 'NCERT read, then 10 NCERT-line Qs' : 'NCERT re-read + Qs'
    } else if (b.kind === 'prime') {
      b.chs = b.title === 'Warm-up' ? [] : subsToday.map((sub) => (s.coachNow || {})[sub]).filter(Boolean)
      b.detail = b.title === 'Warm-up' ? 'Cards + 5 easy Qs. No new topics.' : 'Skim headings, figures, formulas. Write 2 questions.'
    } else if (b.kind === 'coaching') {
      b.chs = subsToday.map((sub) => (s.coachNow || {})[sub]).filter(Boolean)
      b.detail = 'Ask one of your questions'
    } else if (b.kind === 'lockin') {
      b.chs = subsToday.map((sub) => (s.coachNow || {})[sub]).filter(Boolean)
      b.detail = '3 lines from memory, then 5–8 Qs'
    } else if (b.kind === 'timed') {
      const sub = dayIdx % 2 === 0 ? 'phy' : 'chem'
      b.chs = pick((c) => c.sub === sub && numeric(c))
      if (!b.chs.length) b.chs = pick(numeric)
      b.detail = '15 Qs, paced, on paper'
    } else if (b.kind === 'recall') b.detail = 'Due cards + today’s mistakes'
    else if (b.kind === 'min') b.detail = `${MIN_DAY.cards} cards + ${MIN_DAY.qs} Qs`
    else if (b.kind === 'analysis') b.detail = 'Score per subject, tag every mistake'
    else if (b.kind === 'mock') b.detail = '180 Qs, 3 hours, OMR in batches'
    else if (b.kind === 'review') b.detail = 'What worked, what to change'
    else if (b.kind === 'examprep') b.detail = 'School first this week'
  }
  for (const b of blocks) if (b.chs && b.chs.length && ['fresh', 'deep', 'bio', 'timed'].includes(b.kind)) {
    const ns = nextStep(s, b.chs[0], k)
    if (ns) { b.step = ns.step; b.stepLabel = ns.label }
    const ws = weakSubs(s, b.chs[0], k)
    if (ws.length) { b.focus = ws[0]; b.focusName = subName(b.chs[0], ws[0]); b.detail = `Focus: ${b.focusName}. ${b.detail || ''}` }
  }
  return blocks
}

/** the block running now, or the next one (and minutes until it) */
export function nowBlock(blocks, min) {
  const spans = blocks.map((b) => { const a = toMin(b.start); let e = toMin(b.end); if (e <= a) e += 1440; return { b, a, e } })
  const cur = spans.find((x) => min >= x.a && min < x.e) || spans.find((x) => x.a <= 1440 && min + 1440 >= x.a && min + 1440 < x.e)
  const next = spans.filter((x) => x.a > min).sort((x, y) => x.a - y.a)[0]
  return { cur: cur ? cur.b : null, next: next ? next.b : null, inMin: next ? next.a - min : null, leftMin: cur ? (cur.e > 1440 && min < cur.a ? cur.e - 1440 - min : cur.e - min) : null }
}

// ---------- evidence -> status ----------
const ORDER = ['weak', 'shaky', 'solid', 'strong']
const up = (x) => ORDER[Math.min(ORDER.indexOf(x) + 1, ORDER.length - 1)]
const down = (x) => ORDER[Math.max(ORDER.indexOf(x) - 1, 0)]
/** status after a session: read (NCERT), lockin (self-rating), set (timed: n, correct, secs) */
export function nextStatus(s, id, ses) {
  const cur = chStatus(s, id)
  if (ses.kind === 'read') return ['left', 'unknown', 'new'].includes(cur) ? 'shaky' : cur
  if (ses.kind === 'lockin') return cur === 'new' || cur === 'unknown' ? ({ clear: 'solid', partly: 'shaky', lost: 'weak' })[ses.rating] || cur : cur
  if (ses.kind === 'rate') return ses.status
  if (ses.kind === 'set' && ses.n >= 5) {
    const acc = ses.correct / ses.n, base = ORDER.includes(cur) ? cur : 'shaky'
    const onPace = ses.secs / ses.n <= SUBJECTS[CH[id].sub].pace * 1.15
    if (acc < 0.5) return down(base)
    if (acc >= 0.85 && onPace) {
      if (base === 'solid') {   // solid -> strong needs a second good set at least 5 days after an earlier one
        const prev = (s.sessions || []).filter((x) => x.ch === id && x.kind === 'set' && x.n >= 5 && x.correct / x.n >= 0.85)
        return prev.some((x) => diffDays(ses.date, x.date) >= 5) ? 'strong' : 'solid'
      }
      return up(base)
    }
    if (acc >= 0.6 && base === 'weak') return 'shaky'
    return base
  }
  return cur
}

// ---------- days kept (no streaks) ----------
export const dayKept = (d) => !!d && (d.cards || 0) >= MIN_DAY.cards && (d.qs || 0) >= MIN_DAY.qs
export function weekKept(s, k) {
  let n = 0
  for (let i = 0; i < 7; i++) if (dayKept(s.days[addDays(k, -i)])) n++
  return n
}

// ---------- the chapter pipeline ----------
/** steps done: { stepId: date } (the tracker's starting status counts as the first steps, dated 'start') */
export function stepsDone(s, id) {
  const c = CH[id], own = (s.chapters[id] && s.chapters[id].steps) || {}
  const pre = {}
  pipeOf(c).slice(0, START_STEPS[c.status] ?? 0).forEach(([sid]) => { pre[sid] = 'start' })
  return { ...pre, ...own }
}
const GAP = { ncert2: ['ncert', 3], r7: ['timed', 7], r30: ['timed', 30], r90: ['timed', 90] }
/** the chapter's next step and the day it becomes due: { step, label, due } or null when the pipeline is done */
export function nextStep(s, id, k) {
  const c = CH[id], done = stepsDone(s, id)
  for (const [sid, label] of pipeOf(c)) {
    if (done[sid]) continue
    const g = GAP[sid]
    let due = k
    if (g) {
      const base = done[g[0]]
      // chapters already strong on day one: spread their first re-test over 5 weeks instead of all at once
      due = base && base !== 'start' ? addDays(base, g[1]) : base === 'start' ? addDays(s.start || k, (CHAPTERS.findIndex((x) => x.id === id) * 3) % 35) : null
    }
    if (sid === 'lock' && chStatus(s, id) === 'new') return { step: sid, label, due: null }   // not taught yet
    return { step: sid, label, due }
  }
  return null
}
/** chapters whose spaced re-test is due on day k (oldest first) */
export function dueRetests(s, k) {
  return CHAPTERS.map((c) => ({ id: c.id, n: nextStep(s, c.id, k) })).filter((x) => x.n && x.n.step[0] === 'r' && x.n.due && x.n.due <= k)
    .sort((a, b) => (a.n.due < b.n.due ? -1 : 1))
}

/** the pipeline step a logged session completes (evidence), or null */
export function autoStep(s, id, ses) {
  const n = nextStep(s, id, ses.date || '9999'), done = stepsDone(s, id)
  if (ses.kind === 'lockin') return done.lock ? null : 'lock'
  if (ses.kind === 'read') return !done.ncert ? 'ncert' : !done.ncert2 && pipeOf(CH[id]).some((x) => x[0] === 'ncert2') && n && n.step === 'ncert2' && (!n.due || n.due <= ses.date) ? 'ncert2' : null
  if (ses.kind === 'ladder') return (ses.correct || 0) >= 5 && !done.l1 && done.ncert ? 'l1' : null
  if (ses.kind === 'set' && ses.n >= 5) {
    const acc = ses.correct / ses.n, onPace = ses.secs / ses.n <= SUBJECTS[CH[id].sub].pace * 1.15
    if (ses.src === 'pyq' && acc >= 0.6 && !done.pyq) return 'pyq'
    if (acc >= 0.85 && onPace && ses.n >= 10 && !done.timed) return 'timed'
    if (n && n.step[0] === 'r' && (!n.due || n.due <= ses.date) && acc >= 0.7) return n.step
  }
  if (ses.kind === 'retest' && n && n.step[0] === 'r' && (ses.correct / ses.n) >= 0.7) return n.step
  return null
}

/** chapters whose status is a guess: unknown, or taught (left "in class", or in a past Aakash test) but never rated */
export function needsRating(s, k) {
  const past = new Set(TESTS.filter((t) => (s.settings.testDates[t.id] || t.to) < k).flatMap((t) => (t.chs === 'class11' ? CHAPTERS.filter((c) => c.cls === 11).map((c) => c.id) : t.chs)))
  const taught = new Set([...(s.wasCoaching || []), ...past])
  const now = new Set(Object.values(s.coachNow || {}))
  return CHAPTERS.filter((c) => { const st = chStatus(s, c.id); return st === 'unknown' || (st === 'new' && taught.has(c.id) && !now.has(c.id)) })
}
/** chapters he has been taught by day k: rated past 'new', left coaching, in class now, or in a past Aakash test */
export function taughtSet(s, k) {
  const past = TESTS.filter((t) => (s.settings.testDates[t.id] || t.to) < k).flatMap((t) => (t.chs === 'class11' ? CHAPTERS.filter((c) => c.cls === 11).map((c) => c.id) : t.chs))
  return new Set([...CHAPTERS.filter((c) => chStatus(s, c.id) !== 'new').map((c) => c.id), ...(s.wasCoaching || []), ...Object.values(s.coachNow || {}), ...past])
}
