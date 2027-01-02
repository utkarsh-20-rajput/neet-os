/* Mock tests from question packs (real NEET papers, imported on the iPad; never bundled on the public site).
   Pack: { id, name, year, qs: [{ n, sub: phy|chem|bot|zoo, ch?, q, opts: [4], ans: 0-3, img?, optImgs? }] }.
   Pure scoring/analysis here (tests/mocks.test.js); UI in views-mock.js. */
import { CH, SUBJECTS } from './data.js'
import { rng } from './drills.js'

export const MARK = { right: 4, wrong: -1 }
const bOf = (qs) => { const o = {}; for (const q of qs) if (q.sec === 'B') o[q.sub] = 1; return o }
/** NTA can accept more than one option: alt is a list (packs) or one index */
export const isRight = (q, a) => a === q.ans || (Array.isArray(q.alt) ? q.alt.includes(a) : q.alt != null && a === q.alt)
/** answers: { n: index }, times: { n: seconds }, guesses: { n: true } -> full analysis */
export function analyse(pack, answers, times = {}, guesses = {}) {
  const subs = {}, chs = {}, wrongs = [], rights = []
  let score = 0, att = 0, right = 0, guessRight = 0, guessWrong = 0
  // 2024 pattern: in each subject's Section B only the first 10 answered questions are marked (NTA rule)
  const ignored = new Set(), bCount = {}
  for (const q of pack.qs) if (q.sec === 'B' && answers[q.n] != null) { bCount[q.sub] = (bCount[q.sub] || 0) + 1; if (bCount[q.sub] > 10) ignored.add(q.n) }
  for (const q of pack.qs) {
    const a = ignored.has(q.n) ? null : answers[q.n], t = times[q.n] || 0
    if (q.bonus) {   // dropped by NTA: +4 to everyone
      const S0 = (subs[q.sub] ||= { n: 0, att: 0, right: 0, score: 0, secs: 0 }); S0.n++; S0.secs += t; S0.score += MARK.right; score += MARK.right; continue
    }
    const S = (subs[q.sub] ||= { n: 0, att: 0, right: 0, score: 0, secs: 0 })
    S.n++; S.secs += t
    const C = q.ch ? (chs[q.ch] ||= { n: 0, right: 0, wrong: 0, blank: 0 }) : null
    if (C) C.n++
    if (a === undefined || a === null) { if (C) C.blank++; continue }
    att++; S.att++
    if (isRight(q, a)) { score += MARK.right; S.score += MARK.right; right++; S.right++; rights.push(q.n); if (C) C.right++; if (guesses[q.n]) guessRight++ }
    else { score += MARK.wrong; S.score += MARK.wrong; wrongs.push(q.n); if (C) C.wrong++; if (guesses[q.n]) guessWrong++ }
  }
  const weakChs = Object.entries(chs).filter(([, c]) => c.n >= 2 && (c.wrong + c.blank) / c.n >= 0.5).sort((a, b) => (b[1].wrong + b[1].blank) - (a[1].wrong + a[1].blank)).map(([id]) => id)
  const secB = pack.qs.some((q) => q.sec), nq = secB ? pack.qs.length - pack.qs.filter((q) => q.sec === 'B').length + Object.keys(bOf(pack.qs)).length * 10 : pack.qs.length
  return { score, ignored: [...ignored], max: nq * 4, att, right, wrong: att - right, blank: Math.max(0, nq - att - pack.qs.filter((q) => q.bonus).length), subs, chs, weakChs, wrongs, rights,
    guess: { right: guessRight, wrong: guessWrong, net: guessRight * 4 - guessWrong } }
}
/** a past paper as he sits it: questions outside the current NMC syllabus left out */
export const paperQs = (p) => p.qs.filter((q) => !q.oos)
const label = (p) => String(p.name || p.id).replace(/\s*\(.*\)\s*$/, '')
/** every usable question: in syllabus, not dropped, chapter-tagged; with its source. Papers only unless banks
 *  (kind 'bank', e.g. NCERT Exemplar: chapter practice, not mocks). exam: 'NEET' (default) | 'AIIMS' | 'JIPMER' … */
export const pool = (packs, { banks = false } = {}) => packs.filter((p) => banks || p.kind !== 'bank').flatMap((p) => p.qs.filter((q) => q.ch && !q.oos && !q.bonus).map((q) => ({ ...q, sec: undefined, pack: p.id, n0: q.n, year: p.year, src: label(p), other: (p.exam || 'NEET') !== 'NEET' || p.kind === 'bank' })))   // no sections once mixed
/** practice set from all packs: PYQs of one chapter (newest first), renumbered 1..n (packs share numbers) */
export const byChapter = (packs, ch) => pool(packs, { banks: true }).filter((q) => q.ch === ch).sort((a, b) => (b.year || 0) - (a.year || 0)).map((q, i) => ({ ...q, n: i + 1 }))
/** exam demand: questions per chapter across packs (the real weight of a chapter) */
export function demand(packs) {
  const out = {}
  for (const q of pool(packs)) out[q.ch] = (out[q.ch] || 0) + 1
  return out
}
export const qkey = (q) => `${q.pack}:${q.n0 ?? q.n}`
const norm = (t) => String(t).toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '').slice(0, 90)

/** A fresh NEET-pattern mock from the PYQ pool: an equal share per subject (45 each for 180), chapters by how often
 *  NEET asks them (weak chapters ×1.5), questions he hasn't seen first, then ones he got wrong, then the oldest seen.
 *  scope: Set of chapter ids (null = whole syllabus). seen: { qkey: { d: date, ok: bool } }. */
export function buildMock(packs, { size = 180, scope = null, seen = {}, weak = [], seed = Date.now() } = {}) {
  const r = rng(seed), weakSet = new Set(weak), all = pool(packs).filter((q) => !scope || scope.has(q.ch))
  const byText = new Map()   // NEET repeats questions across years: keep one (the newest)
  for (const q of all) { const k = norm(q.q) + '|' + q.opts.map(norm).join('|'); const o = byText.get(k); if (!o || (q.year || 0) > (o.year || 0)) byText.set(k, q) }
  const uniq = [...byText.values()]
  // unseen NEET, unseen AIIMS/JIPMER, wrong last time, right last time
  const rank = (q) => { const x = seen[qkey(q)]; return x ? (x.ok ? 3 : 2) : q.other ? 1 : 0 }
  const subs = Object.keys(SUBJECTS), out = []
  subs.forEach((sub, si) => {
    const quota = Math.floor(size / subs.length) + (si < size % subs.length ? 1 : 0)
    const chs = {}
    for (const q of uniq) if (q.sub === sub) (chs[q.ch] ||= []).push(q)
    for (const list of Object.values(chs)) {   // order inside a chapter: unseen (random), wrong, right (oldest first)
      for (const q of list) q._r = r()
      list.sort((a, b) => rank(a) - rank(b) || (rank(a) > 1 ? String((seen[qkey(a)] || {}).d).localeCompare(String((seen[qkey(b)] || {}).d)) : a._r - b._r))
    }
    const ids = Object.keys(chs), w = Object.fromEntries(ids.map((c) => [c, chs[c].length * (weakSet.has(c) ? 1.5 : 1)]))
    const W = ids.reduce((a, c) => a + w[c], 0), take = {}
    let left = Math.min(quota, ids.reduce((a, c) => a + chs[c].length, 0))
    const want = ids.map((c) => ({ c, x: W ? (w[c] / W) * left : 0 }))
    for (const o of want) { take[o.c] = Math.min(chs[o.c].length, Math.floor(o.x)) }
    left -= Object.values(take).reduce((a, b) => a + b, 0)
    want.sort((a, b) => (b.x - Math.floor(b.x)) - (a.x - Math.floor(a.x)) || r() - 0.5)
    while (left > 0) {   // largest remainder, then anyone with questions to spare
      const o = want.find((o) => take[o.c] < chs[o.c].length && !o.used) || want.find((o) => take[o.c] < chs[o.c].length)
      if (!o) break
      o.used = true; take[o.c]++; left--
    }
    const picked = ids.flatMap((c) => chs[c].slice(0, take[c]))
    for (let i = picked.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [picked[i], picked[j]] = [picked[j], picked[i]] }
    out.push(...picked)
  })
  for (const q of out) delete q._r
  return out.map((q, i) => ({ ...q, n: i + 1 }))
}
/** questions in scope he has never answered */
export const freshLeft = (packs, seen, scope = null) => pool(packs).filter((q) => (!scope || scope.has(q.ch)) && !seen[qkey(q)]).length
export function validPack(p) {
  if (!p || !Array.isArray(p.qs) || !p.qs.length || !p.id) return 'Not a question pack'
  for (const q of p.qs) {
    if (!SUBJECTS[q.sub] || !Array.isArray(q.opts) || q.opts.length !== 4 || !(q.ans >= 0 && q.ans < 4)) return `Question ${q.n}: bad shape`
    if (q.ch && !CH[q.ch]) return `Question ${q.n}: unknown chapter ${q.ch}`
  }
  return null
}
