/* Subtopics inside a chapter (NMC syllabus, tools/syllabus). Pure (tests/subs.test.js).
   A subtopic is weak when he marks it, or when 2+ mistakes in the last 30 days match it and he hasn't marked it
   strong since. Weak subtopics lift the chapter in the queue and become the named focus of its blocks. */
import { SUBTOPICS } from './subtopics.js'
import { addDays } from './util.js'

export const subsOf = (ch) => SUBTOPICS[ch] || []
const norm = (t) => ` ${String(t).toLowerCase().replace(/[^a-z0-9α-ω²³⁺⁻₀-₉ ]+/g, ' ').replace(/\s+/g, ' ')} `
/** best-matching subtopic id for a piece of text (card, mistake, question) in chapter ch, or null */
export function matchSub(ch, text) {
  const t = norm(text); let best = null, hits = 0
  for (const st of subsOf(ch)) {
    const h = (st.kw || []).reduce((a, k) => a + (t.includes(` ${k.toLowerCase()}`) ? k.split(' ').length : 0), 0)
    if (h > hits) { hits = h; best = st.id }
  }
  return best
}
/** { sid: 'weak' | 'ok' | 'strong' } marked by hand */
export const marks = (s, ch) => (s.chapters[ch] && s.chapters[ch].subs) || {}
/** mistakes per subtopic in the last 30 days (by stored st, else matched from the text) */
export function mistakeCounts(s, ch, k) {
  const from = addDays(k, -29), out = {}
  for (const m of s.mistakes) {
    if (m.ch !== ch || m.date < from) continue
    const sid = m.st || matchSub(ch, `${m.note || ''} ${m.fix || ''}`)
    if (sid) out[sid] = (out[sid] || 0) + 1
  }
  return out
}
/** weak subtopic ids of a chapter, worst first */
export function weakSubs(s, ch, k) {
  const mk = marks(s, ch), mc = mistakeCounts(s, ch, k)
  return subsOf(ch).map((st) => st.id)
    .filter((id) => mk[id] === 'weak' || (mk[id] !== 'strong' && mk[id] !== 'ok' && (mc[id] || 0) >= 2))
    .sort((a, b) => (mk[b] === 'weak') - (mk[a] === 'weak') || (mc[b] || 0) - (mc[a] || 0))
}
export const subName = (ch, sid) => (subsOf(ch).find((x) => x.id === sid) || {}).name || ''
