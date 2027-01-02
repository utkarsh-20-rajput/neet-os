/* Label drills on real diagrams (NEET's "identify A/B/C"): tap a lettered pin and name it, or find a named part.
   Diagrams + pins come from labels.js (tools/labels). A set counts toward the day's questions like the other drills. */
import { html } from './util.js'
import { views, act, ui, S, render, update, today, icon, I, chName, ring } from './core.js'
import { CH } from './data.js'
import { LABELS } from './labels.js'
import { logSession } from './log.js'
import { chStatus } from './engine.js'
import { runHead } from './views-now.js'

const N = 10
const mix = (xs) => xs.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
// letters are shuffled per run, so a diagram's answers can't be learnt as "A is always the aorta"
const letterOf = (r, d, k) => String.fromCharCode(65 + (r.perm[d.id] ||= mix(d.pins.map((_, j) => j)))[k])
export const labelChs = () => [...new Set(LABELS.map((d) => d.ch))]
export const hasLabels = (ch) => LABELS.some((d) => d.ch === ch)
const mastery = (id) => { const h = (S().drills[id] || []).slice(-3); return h.length ? h.reduce((a, x) => a + x.correct / x.n, 0) / h.length : 0 }

/** a set: questions grouped by diagram; half "name this pin", half "where is X?" */
export function labelSet(ch, n = N) {
  const s = S()
  let ds = ch ? LABELS.filter((d) => d.ch === ch) : LABELS.filter((d) => chStatus(s, d.ch) !== 'new')
  if (!ds.length) ds = LABELS
  ds = mix(ds).slice(0, ch ? 4 : 3)
  const per = ds.map((d, i) => Math.min(d.pins.length, Math.floor(n / ds.length) + (i < n % ds.length ? 1 : 0)))
  return ds.flatMap((d, i) => mix(d.pins.map((_, k) => k)).slice(0, per[i]).map((k) => {
    const mode = Math.random() < 0.5 ? 'name' : 'where'
    const opts = mode === 'name' ? mix([k, ...mix(d.pins.map((_, j) => j).filter((j) => j !== k)).slice(0, 3)]) : null
    return { d: d.id, k, mode, opts }
  }))
}

// ---------- entry points: Drills tab card, chapter tools button ----------
export function labelCard() {
  const chs = labelChs()
  return html`<section class="card"><div class="row between"><h3>Label the diagram <span class="muted">NCERT figures: identify A, B, C</span></h3>
    <button class="btn small primary" data-act="labGo">${icon(I.play)} Mixed</button></div>
    <div class="skills">${chs.map((c) => html`<button class="skill" data-act="labGo" data-ch="${c}">${ring(mastery('lab-' + c), 38, 4, 'r-skill')}<span>${chName(c)}</span><small class="muted">${LABELS.filter((d) => d.ch === c).length}</small>${icon(I.chev)}</button>`)}</div></section>`
}
export const labelTool = (ch) => (hasLabels(ch) ? html`<button class="tool" data-act="labGo" data-ch="${ch}">${icon(I.pen)}Label</button>` : '')
act('labGo', (el) => {
  const ch = el.dataset.ch || null
  ui.run = { type: 'label', ch, skill: 'lab-' + (ch || 'mix'), qs: labelSet(ch), perm: {}, i: 0, correct: 0, pick: null, t0: Date.now(), missed: [] }
  render()
})

// ---------- the run ----------
const pinCls = (r, q, k) => {
  const done = r.pick != null
  if (q.mode === 'name') return k === q.k ? (done ? (r.pick === q.k ? 'right' : 'wrong') : 'ask') : 'dim'
  if (!done) return ''
  return k === q.k ? 'right' : k === r.pick ? 'wrong' : 'dim'
}
views['run:label'] = (r) => {
  if (r.i >= r.qs.length) {
    const p = r.correct / r.qs.length
    return html`<div class="runwrap narrow">${runHead('Label the diagram', r.ch ? chName(r.ch) : 'Mixed')}
      <div class="bigscore"><b>${r.correct}/${r.qs.length}</b><span>${p >= 0.9 ? 'Nailed it.' : p >= 0.7 ? 'Good. Again in a few days.' : 'Redraw the misses once, then again.'}</span></div>
      ${r.missed.length ? html`<section class="card"><h3>Missed</h3><div class="lab-missed">${r.missed.map((m) => html`<span><b>${m.label}</b> · ${m.title}</span>`)}</div></section>` : ''}
      <div class="row center"><button class="btn primary big" data-act="labSave">Done</button></div></div>`
  }
  const q = r.qs[r.i], d = LABELS.find((x) => x.id === q.d), [vx, vy, vw, vh] = d.vb, pin = d.pins[q.k], done = r.pick != null
  const ok = done && r.pick === q.k, letter = (k) => letterOf(r, d, k)
  return html`<div class="runwrap wide">${runHead('Label the diagram', `${r.i + 1} of ${r.qs.length} · ${d.title}`)}
    <section class="card lab ${vw / vh > 1.9 ? 'wide' : ''}">
      <div class="lab-fig" style="aspect-ratio:${vw}/${vh};width:min(100%, calc(var(--lab-h) * ${(vw / vh).toFixed(4)}))">
        <img src="${d.img}" alt="${d.title}" draggable="false">
        ${d.pins.map((p, k) => html`<button class="lab-pin ${pinCls(r, q, k)}" style="left:${(((p[0] - vx) / vw) * 100).toFixed(2)}%;top:${(((p[1] - vy) / vh) * 100).toFixed(2)}%"
          data-act="labPin" data-k="${k}" ${done || q.mode === 'name' ? 'disabled' : ''} aria-label="Pin ${letter(k)}">${letter(k)}</button>`)}
      </div>
      <div class="lab-side">
        <div class="mcq-q">${q.mode === 'name' ? html`What is <span class="lab-tag">${letter(q.k)}</span>?` : html`Where is <b>${pin[2]}</b>? Tap its letter.`}</div>
        ${q.mode === 'name' ? html`<div class="opts lab-opts">${q.opts.map((k) => html`<button class="opt ${!done ? '' : k === q.k ? 'right' : k === r.pick ? 'wrong' : 'dim'}" data-act="labOpt" data-k="${k}" ${done ? 'disabled' : ''}>${d.pins[k][2]}</button>`)}</div>` : ''}
        ${done ? html`<div class="why ${ok ? 'good' : 'bad'}">${ok ? '' : q.mode === 'where' ? html`You tapped <b>${letter(r.pick)}</b>: ${d.pins[r.pick][2]}. ` : ''}<b>${letter(q.k)}</b> is ${pin[2]}.${pin[3] ? html` <span class="muted">${pin[3]}</span>` : ''}</div>
          <button class="btn primary big" data-act="labNext">${r.i + 1 < r.qs.length ? 'Next' : 'Finish'}</button>` : ''}
        <a class="lab-credit" href="${d.src}" target="_blank" rel="noopener">${d.credit}</a>
      </div>
    </section></div>`
}
function answer(k) {
  const r = ui.run, q = r.qs[r.i]
  if (r.pick != null) return
  r.pick = k
  if (k === q.k) r.correct++
  else { const d = LABELS.find((x) => x.id === q.d); r.missed.push({ label: d.pins[q.k][2], title: d.title }) }
  render()
}
act('labPin', (el) => answer(+el.dataset.k))
act('labOpt', (el) => answer(+el.dataset.k))
act('labNext', () => { const r = ui.run; r.i++; r.pick = null; render() })
act('labSave', () => {
  const r = ui.run
  update((s) => { (s.drills[r.skill] ||= []).push({ date: today(), n: r.qs.length, correct: r.correct }) })
  logSession({ kind: 'drill', n: r.qs.length, correct: r.correct, skill: r.skill, src: 'label', secs: Math.round((Date.now() - r.t0) / 1000), ...(r.ch && CH[r.ch] ? { ch: r.ch } : {}) })
  ui.run = null; render()
})
