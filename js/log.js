/* Logging work: one place that records a session, counts it toward the minimum day and moves the chapter status
   (with an undo toast when the status changes). */
import { S, update, toast, today, chName } from './core.js'
import { nextStatus, chStatus, autoStep } from './engine.js'
import { STATUS } from './data.js'
import { uid } from './util.js'

const label = (st) => (STATUS.find((x) => x[0] === st) || ['', st])[1]
export const day = (s, k = today()) => (s.days[k] ||= { cards: 0, qs: 0, done: {} })

/** ses: { kind, ch?, n?, correct?, secs?, solo?, rating?, qs? } */
export function logSession(ses, { block } = {}) {
  const k = today(), rec = { id: uid('ses'), date: k, ...ses }
  let before = null, after = null
  update((s) => {
    const d = day(s)
    d.qs += ses.qs ?? (ses.kind === 'set' || ses.kind === 'drill' || ses.kind === 'ladder' ? ses.n || 0 : 0)
    if (block) d.done[block] = 1
    if (rec.ch) {
      before = chStatus(s, rec.ch); after = nextStatus(s, rec.ch, rec)
      const step = ses.step || autoStep(s, rec.ch, rec)
      const cur = s.chapters[rec.ch] || {}
      s.chapters[rec.ch] = { ...cur, status: after, touched: k, steps: step ? { ...(cur.steps || {}), [step]: k } : cur.steps || {} }
      rec.stepDone = step || null
    }
    s.sessions.push(rec)
  })
  if (rec.ch && before !== after && before === 'new') unlockDecks()
  if (rec.ch && before !== after) {
    const ch = rec.ch, prev = before
    toast(`${chName(ch)}: ${label(before)} → ${label(after)}`, () => update((s) => { s.chapters[ch].status = prev }))
  }
  return rec
}
export const markDone = (block) => update((s) => { day(s).done[block] = 1 })
export const countCard = () => update((s) => { day(s).cards += 1 })
export { chStatus, S }

/* Deck cards join the review queue once their chapter has been taught (status past 'new'). Loaded lazily. */
let DECKS = null
export async function unlockDecks() {
  if (!DECKS) { try { DECKS = (await import('./decks.js')).DECKS } catch { DECKS = [] } }
  const s = S(), have = new Set(s.cards.map((c) => c.id))
  const add = DECKS.filter((c) => !have.has(c.id) && chStatus(s, c.ch) !== 'new')
  const byId = new Map(DECKS.map((c) => [c.id, c]))
  const stale = s.cards.filter((c) => byId.has(c.id) && byId.get(c.id).st !== c.st)   // subtopic tags added later
  if (add.length || stale.length) update((st) => {
    for (const c of add) st.cards.push({ ...c, deck: 'deck', diagram: null, fsrs: null, due: null })
    for (const c of st.cards) if (byId.has(c.id)) c.st = byId.get(c.id).st || null
  })
  return add.length
}
