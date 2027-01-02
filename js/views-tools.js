/* Shared study tools: the road-to-NEET card, per-chapter resources (NCERT, PhET, drill), AI runs (photo hint), the full
   mock clock, and the negative-marking rule. */
import { html, raw, fmtDay, uid } from './util.js'
import { views, act, onInput, ui, S, render, update, today, icon, I, chip, chName, subDot, ring, mmss, toast } from './core.js'
import { PHASES, CH, SUBJECTS, ncertUrl, PHET, TAGS } from './data.js'
import { phaseOn, daysToNeet, nextStep } from './engine.js'
import { diagnose, onTrack, targetOn, guessEV } from './coach.js'
import { CHDRILLS } from './drills.js'
import { ask, photo, aiAvailable } from './ai.js'
import { runHead } from './views-now.js'
import { logSession } from './log.js'
import { labelTool } from './views-labels.js'

// ---------- road to NEET ----------
export function journey() {
  const s = S(), k = today(), ph = phaseOn(k), left = daysToNeet(k, s.settings), dx = diagnose(s, k), tr = onTrack(s)
  const span = (a, b) => (new Date(b) - new Date(a)) / 864e5
  const total = span(PHASES[0].from, s.settings.neetDate), pos = Math.max(0, Math.min(1, span(PHASES[0].from, k) / total))
  return html`<section class="card journey">
    <div class="row between"><div><div class="j-days">${left}</div><div class="muted small">days to NEET 2028</div></div>
      <div class="j-phase"><b>${ph.name}</b><span>${ph.aim}</span></div></div>
    <div class="j-bar">${PHASES.map((p) => html`<i class="${p.id === ph.id ? 'on' : ''}" style="flex:${span(p.from, p.to)}"></i>`)}<b style="left:${pos * 100}%"></b></div>
    <div class="j-focus" data-act="tab" data-id="${({ now: 'now', recall: 'recall', ladder: 'practice', drill: 'practice', pace: 'practice', chapters: 'chapters', diagrams: 'recall' })[dx.act] || 'now'}">
      <span class="j-k">This week</span><b>${dx.title}</b><span class="muted">${dx.why}</span></div>
    ${tr ? html`<div class="j-track ${tr.gap >= 0 ? 'good' : 'warn'}">Last test ${tr.score} · target by now ${tr.target} · ${tr.gap >= 0 ? 'on track' : `${-tr.gap} behind`}</div>` : html`<div class="j-track muted">Target by now: ${targetOn(k)}. Log tests in Chapters to track it.</div>`}
  </section>`
}

// ---------- per-chapter tools: one row of buttons, no typing ----------
export function chapterTools(id, { step = true } = {}) {
  if (!id || !CH[id]) return ''
  const n = step ? nextStep(S(), id, today()) : null, nc = ncertUrl(id), ph = PHET[id] || [], dr = CHDRILLS.find((d) => d.ch === id)
  return html`<div class="tools">
    ${n ? html`<span class="tool-step">Next: <b>${n.label}</b></span>` : ''}
    ${nc ? html`<a class="tool" href="${nc}" target="_blank" rel="noopener">${icon(I.chapters)}NCERT</a>` : html`<span class="tool dim">Module only</span>`}
    ${ph.slice(0, 2).map((p) => html`<a class="tool" href="${p.url}" target="_blank" rel="noopener">${icon(I.play)}${p.name}</a>`)}
    ${dr ? html`<button class="tool" data-act="chDrill" data-id="${dr.id}">${icon(I.bolt)}Drill</button>` : ''}
    ${labelTool(id)}
  </div>`
}
act('chDrill', (el) => { ui.run = { type: 'drill', chdrill: el.dataset.id }; render() })

// ---------- AI: photo of a stuck question -> hints, one at a time ----------
export const aiPhotoBtn = (act, label, attrs = '') => (aiAvailable() ? html`<label class="btn ghost aibtn">${icon(I.bolt)}${label}<input type="file" accept="image/*" capture="environment" data-in="${act}" ${raw(attrs)} hidden></label>` : '')
onInput('aiHint', async (el) => {
  const f = el.files && el.files[0]; if (!f) return
  const ch = el.dataset.ch || null
  ui.run = { type: 'hint', ch, busy: true, shown: 0, back: ui.run }
  render()
  try {
    const img = await photo(f); ui.run.img = img.url
    const { data, via } = await ask('hint', { image: img, chapter: ch ? chName(ch) : '' })
    Object.assign(ui.run, { busy: false, data, via })
  } catch (e) { Object.assign(ui.run, { busy: false, err: e.message }) }
  render()
})
views['run:hint'] = (r) => html`<div class="runwrap narrow">${runHead('Hint', r.ch ? chName(r.ch) : 'Your question')}
  ${r.img ? html`<img class="q-photo" src="${r.img}" alt="">` : ''}
  ${r.busy ? html`<div class="card center muted">Reading your question…</div>` : ''}
  ${r.err ? html`<div class="card warn">${r.err}</div>` : ''}
  ${r.data ? html`<section class="card">${r.data.hints.slice(0, r.shown + 1).map((h, i) => html`<div class="hint" data-key="h${i}"><b>Hint ${i + 1}</b> ${h}</div>`)}
    ${r.shown >= r.data.hints.length ? html`<div class="hint ans"><b>Answer</b> ${r.data.answer}<div class="muted">${r.data.method}</div></div>` : ''}
    <div class="row between wrap"><span class="muted small">Try on paper after each hint · ${r.via}</span>
      ${r.shown < r.data.hints.length ? html`<button class="btn primary" data-act="hintMore">${r.shown < r.data.hints.length - 1 ? 'Next hint' : 'Show answer'}</button>` : html`<span class="chips">${chip('Got it myself', 'hintEnd', 'data-v="solo"')}${chip('Needed the answer', 'hintEnd', 'data-v="answer"')}</span>`}</div></section>` : ''}
</div>`
act('hintMore', () => { ui.run.shown++; render() })
act('hintEnd', (el) => {
  const r = ui.run, d = r.data
  if (el.dataset.v === 'answer' || r.shown >= 2) {
    update((s) => { const id = uid('mk'); s.mistakes.push({ id, date: today(), sub: r.ch ? CH[r.ch].sub : 'phy', ch: r.ch || 'p06', tag: d.tag, note: d.question, fix: d.fix }); s.cards.push({ id: 'c-' + id, deck: 'phy', ch: r.ch || 'p06', front: d.question, back: `${d.fix}\n${d.answer}`, diagram: null, sketch: false, fsrs: null, due: null, from: 'ai' }) })
    toast('Saved as a mistake card')
  }
  if (r.ch) logSession({ kind: 'ladder', ch: r.ch, n: 1, correct: 1, solo: el.dataset.v === 'solo' && r.shown <= 1 ? 1 : 0, video: 0 })
  ui.run = r.back || null; render()
})

// ---------- full mock: 3 hours, section checkpoints, batch OMR ----------
views['run:mock'] = (r) => {
  r.t0 ??= Date.now()
  const el = (Date.now() - r.t0) / 1000, left = 180 * 60 - el, m = el / 60
  const cp = [['Biology (90 Qs)', 0, 50], ['Chemistry (45 Qs)', 50, 100], ['Physics (45 Qs)', 100, 165], ['Bubble + check', 165, 180]]
  const cur = cp.find((c) => m >= c[1] && m < c[2]) || cp[cp.length - 1]
  const omr = S().settings.omr && Math.floor(m) % 15 === 14 && m < 165
  return html`<div class="runwrap">${runHead('Full mock', '180 questions · 3 hours · as in NEET')}
    <div class="bigtimer ${left < 600 ? 'warn' : ''}">${ring(el / (180 * 60), 240, 10, 'r-pace')}<div class="bt-num">${mmss(left)}</div><div class="bt-lab">${cur[0]}</div></div>
    ${omr ? html`<div class="card center"><b>Bubble the last 15 now.</b></div>` : ''}
    <section class="card"><div class="cps">${cp.map((c) => html`<div class="cp ${c === cur ? 'on' : m >= c[2] ? 'past' : ''}"><b>${c[0]}</b><span>${c[1]}–${c[2]} min</span></div>`)}</div>
      <p class="muted small">Guessing: blank = 0. Random guess = +${guessEV(0)} on average, one option ruled out = +${guessEV(1)}, two = +${guessEV(2)}. Rule out, then mark.</p></section>
    <div class="row center"><button class="btn primary big" data-act="mockEnd">${icon(I.check)} Finished: log score</button></div></div>`
}
act('mockStart', () => { ui.run = { type: 'mock' }; render() })
act('mockEnd', () => { ui.run = null; ui.sheet = { id: 'testlog', test: 'Other' }; render() })
