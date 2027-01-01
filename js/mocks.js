/* Mock tests from question packs (real NEET papers, imported on the iPad; never bundled on the public site).
   Pack: { id, name, year, qs: [{ n, sub: phy|chem|bot|zoo, ch?, q, opts: [4], ans: 0-3, img?, optImgs? }] }.
   Pure scoring/analysis here (tests/mocks.test.js); UI in views-mock.js. */
import { CH, SUBJECTS } from './data.js'

export const MARK = { right: 4, wrong: -1 }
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
    if (a === q.ans || (q.alt != null && a === q.alt)) { score += MARK.right; S.score += MARK.right; right++; S.right++; rights.push(q.n); if (C) C.right++; if (guesses[q.n]) guessRight++ }
    else { score += MARK.wrong; S.score += MARK.wrong; wrongs.push(q.n); if (C) C.wrong++; if (guesses[q.n]) guessWrong++ }
  }
  const weakChs = Object.entries(chs).filter(([, c]) => c.n >= 2 && (c.wrong + c.blank) / c.n >= 0.5).sort((a, b) => (b[1].wrong + b[1].blank) - (a[1].wrong + a[1].blank)).map(([id]) => id)
  const secB = pack.qs.some((q) => q.sec)
  return { score, ignored: [...ignored], max: secB ? 720 : pack.qs.length * 4, att, right, wrong: att - right, blank: Math.max(0, (secB ? 180 : pack.qs.length) - att - pack.qs.filter((q) => q.bonus).length), subs, chs, weakChs, wrongs, rights,
    guess: { right: guessRight, wrong: guessWrong, net: guessRight * 4 - guessWrong } }
}
/** practice set from all packs: PYQs of one chapter (newest first) */
export const byChapter = (packs, ch) => packs.flatMap((p) => p.qs.filter((q) => q.ch === ch).map((q) => ({ ...q, pack: p.id, year: p.year }))).sort((a, b) => (b.year || 0) - (a.year || 0))
/** exam demand: questions per chapter across packs (the real weight of a chapter) */
export function demand(packs) {
  const out = {}
  for (const p of packs) for (const q of p.qs) if (q.ch) out[q.ch] = (out[q.ch] || 0) + 1
  return out
}
export function validPack(p) {
  if (!p || !Array.isArray(p.qs) || !p.qs.length || !p.id) return 'Not a question pack'
  for (const q of p.qs) {
    if (!SUBJECTS[q.sub] || !Array.isArray(q.opts) || q.opts.length !== 4 || !(q.ans >= 0 && q.ans < 4)) return `Question ${q.n}: bad shape`
    if (q.ch && !CH[q.ch]) return `Question ${q.n}: unknown chapter ${q.ch}`
  }
  return null
}
