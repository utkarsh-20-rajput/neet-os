/* Recall: FSRS-5 cards (sketch cards: draw from memory with the Pencil, then compare), visual physics diagrams. */
import { html, raw, uid } from './util.js'
import { views, act, onInput, ui, S, render, update, today, icon, I, chip, chName, subDot, seg, toast } from './core.js'
import { review as fsrsReview, preview } from './fsrs.js'
import { DIAGRAMS, render as diagram } from './diagrams.js'
import { SUBJECTS, CHAPTERS, CH } from './data.js'
import { ELEMENTS } from './ptable.js'
import { ORGMAP } from './orgmap.js'
import { day } from './log.js'
import { runHead } from './views-now.js'
import { padOf } from './sketch.js'
import { ask, aiAvailable } from './ai.js'
import { weakSubs } from './subs.js'

const NEW_PER_DAY = 10
const isDue = (c, now = Date.now()) => c.due && c.due <= now
function queueCards(limit) {
  const s = S(), now = Date.now()
  const due = s.cards.filter((c) => isDue(c, now)).sort((a, b) => a.due - b.due)   // due cards keep FSRS order
  const newToday = (s.days[today()] || {}).newCards || 0
  // new cards: chapters he has been taught first (a card on an untaught chapter would only confuse)
  const taught = (c) => !c.ch || !CH[c.ch] || !['new'].includes((s.chapters[c.ch] || {}).status || CH[c.ch].status)
  // new cards: what's in class now and what's weak first, then by how recently the chapter was worked on
  const inClass = new Set(Object.values(s.coachNow || {}))
  const weak = new Set(Object.keys(CH).flatMap((ch) => weakSubs(s, ch, today())))
  const pri = (c) => (c.st && weak.has(c.st) ? 5 : 0) + (inClass.has(c.ch) ? 4 : 0) + (['weak', 'left', 'shaky'].includes((s.chapters[c.ch] || {}).status || (CH[c.ch] || {}).status) ? 2 : 0) + (c.deck !== 'deck' ? 1 : 0)
  const fresh = s.cards.filter((c) => !c.fsrs && taught(c)).sort((a, b) => pri(b) - pri(a)).slice(0, Math.max(0, NEW_PER_DAY - newToday))
  return [...due, ...fresh].slice(0, limit).map((c) => c.id)
}
const ivl = (d) => (d === 0 ? '10 min' : d === 1 ? '1 day' : d < 30 ? `${d} days` : d < 365 ? `${Math.round(d / 30)} mo` : '1 yr')

views.recall = () => {
  const t = ui.sub.recall || 'cards', s = S(), due = s.cards.filter((c) => isDue(c)).length, fresh = queueCards(999).length - due
  return html`<div class="pg-head"><h1>Recall</h1>${seg([['cards', 'Cards'], ['diagrams', 'Visual physics'], ['add', 'Add a card']], t, 'rSub')}</div>
    ${t === 'cards' ? html`<section class="card bigcta"><div><b>${due}</b><span>due now</span></div><div><b>${Math.min(fresh, NEW_PER_DAY)}</b><span>new today</span></div>
        <button class="btn primary big" data-act="reviewGo" ${due + fresh === 0 ? 'disabled' : ''}>${icon(I.play)} Review</button></section>${deckList()}` : ''}
    ${t === 'diagrams' ? html`<div class="dgrid"><button class="card dgcard" data-act="orgOpen"><div class="dgbox pt-mini">${raw(orgMini())}</div><b>Hydrocarbon reactions</b></button><button class="card dgcard" data-act="ptOpen"><div class="dgbox pt-mini">${raw(ptMini())}</div><b>Periodic trends</b></button>${Object.entries(DIAGRAMS).map(([id, d]) => html`<button class="card dgcard" data-act="dgOpen" data-id="${id}"><div class="dgbox">${raw(diagram(id).svg)}</div><b>${d.name}</b></button>`)}</div>` : ''}
    ${t === 'add' ? addCard() : ''}`
}
act('rSub', (el) => { ui.sub.recall = el.dataset.id; render() })
function deckList() {
  const s = S(), by = {}
  for (const c of s.cards) { const k = c.ch || 'math'; (by[k] ||= { n: 0, due: 0 }).n++; if (isDue(c)) by[k].due++ }
  const rows = Object.entries(by).sort((a, b) => b[1].due - a[1].due || b[1].n - a[1].n)
  return html`<section class="card"><h3>By chapter</h3><div class="list">${rows.map(([ch, v]) => html`<div class="li"><span>${CH[ch] ? subDot(CH[ch].sub) : ''}${CH[ch] ? chName(ch) : 'Math'}</span><span class="muted">${v.due ? html`<b>${v.due} due</b> · ` : ''}${v.n} cards</span></div>`)}</div></section>`
}
act('reviewGo', () => { ui.run = { type: 'review', limit: 60 }; render() })

views['run:review'] = (r) => {
  r.q ??= queueCards(r.limit || 60); r.i ??= 0; r.done ??= 0
  if (r.i >= r.q.length) {
    return html`<div class="runwrap narrow">${runHead('Cards')}<div class="bigscore"><b>${r.done}</b><span>cards done</span></div>
      <div class="row center"><button class="btn primary big" data-act="reviewEnd">${r.then ? 'Next: math warm-up' : 'Done'}</button></div></div>`
  }
  const c = S().cards.find((x) => x.id === r.q[r.i])
  if (!c) { r.i++; return views['run:review'](r) }
  const p = preview(c.fsrs), dg = c.diagram ? diagram(c.diagram) : null
  return html`<div class="runwrap ${c.sketch ? 'wide' : 'narrow'}">${runHead('Cards', `${r.i + 1} of ${r.q.length}`)}
    <section class="card flash" data-key="fc-${c.id}">
      <div class="fc-meta">${c.ch && CH[c.ch] ? html`${subDot(CH[c.ch].sub)}${chName(c.ch)}` : 'Math core'}${c.sketch ? html` · <b>draw it first</b>` : ''}</div>
      <div class="fc-front">${c.front}</div>
      ${c.sketch && !r.shown ? html`<div class="pad-wrap"><div class="pad" data-own="pad-card-${c.id}" data-pad></div><div class="pad-tools"><button class="iconbtn" data-act="padUndo">${icon(I.undo)}</button><button class="iconbtn" data-act="padClear">${icon(I.x)}</button></div></div>` : ''}
      ${r.shown ? html`<div class="fc-back">${c.back}</div>${c.img ? html`<img class="fc-img" data-sketch="${c.img}" alt="your drawing">` : ''}${dg ? html`<div class="dgbox">${raw(dg.svg)}</div><div class="dg-read">${dg.readout}</div>` : ''}
        ${r.ex ? html`<div class="aicheck"><div>${r.ex.why}</div><div class="muted">${r.ex.example}</div></div>` : aiAvailable() ? html`<button class="tool" data-act="cardExplain">Don’t get it? Explain</button>` : ''}` : ''}
    </section>
    ${r.shown ? html`<div class="grades">${[['Again', 1], ['Hard', 2], ['Good', 3], ['Easy', 4]].map(([l, g]) => html`<button class="grade g${g}" data-act="grade" data-g="${g}"><b>${l}</b><span>${ivl(p[g - 1])}</span></button>`)}</div>`
      : html`<div class="row center"><button class="btn primary big" data-act="reveal">Show answer</button></div>`}</div>`
}
act('reveal', () => { ui.run.shown = true; render() })
act('cardExplain', async (el) => {
  const r = ui.run, c = S().cards.find((x) => x.id === r.q[r.i]); el.disabled = true
  try { r.ex = (await ask('explain', { front: c.front, back: c.back })).data } catch (e) { toast(e.message) }
  render()
})
act('grade', (el) => {
  const r = ui.run, g = +el.dataset.g, id = r.q[r.i]
  update((s) => {
    const c = s.cards.find((x) => x.id === id), wasNew = !c.fsrs, res = fsrsReview(c.fsrs, g)
    c.fsrs = res.fsrs; c.due = res.due
    const d = day(s); d.cards += 1; if (wasNew) d.newCards = (d.newCards || 0) + 1
  })
  if (g === 1) r.q.push(id)   // again: once more at the end of this session
  r.i++; r.done++; r.shown = false; r.ex = null; render()
})
act('reviewEnd', () => { const r = ui.run; ui.run = r.then ? { ...r.then } : null; if (r.block) update((s) => { day(s).done[r.block] = 1 }); render() })

// ---------- diagrams ----------
act('dgOpen', (el) => { ui.run = { type: 'diagram', id: el.dataset.id, v: null }; render() })
views['run:diagram'] = (r) => {
  const d = DIAGRAMS[r.id], v = r.v ?? (d.slider ? d.slider[3] : null), out = diagram(r.id, v, { fromV: r.fromV, t: r.t, mode: r.mode })
  return html`<div class="runwrap wide">${runHead(d.name, 'Draw it from memory on the left, then compare')}
    <div class="split"><div class="pad-wrap tall"><div class="pad" data-own="pad-dg-${r.id}" data-pad></div><div class="pad-tools"><button class="iconbtn" data-act="padUndo">${icon(I.undo)}</button><button class="iconbtn" data-act="padClear">${icon(I.x)}</button></div></div>
      <section class="card"><div class="dgbox big ${r.hide ? 'hidden' : ''}">${raw(out.svg)}</div><div class="dg-read">${out.readout}</div>
        ${d.slider ? html`<label class="slider"><span>${d.slider[0]} = ${v}${d.slider[4] ?? (d.slider[0] === 'θ' ? '°' : '%')}</span><input type="range" min="${d.slider[1]}" max="${d.slider[2]}" value="${v}" data-in="dgV"></label>` : ''}
        <div class="chips">${chip(r.hide ? 'Show diagram' : 'Hide while I draw', 'dgHide', '', !!r.hide)}${r.id === 'resolve' ? chip('θ from vertical', 'dgFromV', '', !!r.fromV) : ''}${r.id === 'roll' ? chip('Race', 'dgRace') : ''}</div>
        ${d.modes ? html`<div class="chips">${d.modes.map(([m, l]) => chip(l, 'dgMode', `data-m="${m}"`, (r.mode || d.modes[0][0]) === m))}</div>` : ''}</section></div></div>`
}
onInput('dgV', (el) => { ui.run.v = +el.value; render() })
act('dgMode', (el) => { ui.run.mode = el.dataset.m; render() })
act('dgHide', () => { ui.run.hide = !ui.run.hide; render() })
act('dgFromV', () => { ui.run.fromV = !ui.run.fromV; render() })
act('dgRace', () => {
  const r = ui.run, t0 = performance.now()
  const step = (now) => { if (ui.run !== r) return; r.t = Math.min(1.3, (now - t0) / 1800); render(); if (r.t < 1.3) requestAnimationFrame(step) }
  requestAnimationFrame(step)
})

// ---------- add card ----------
function addCard() {
  const f = ui.form, sub = f.sub || 'phy'
  return html`<section class="card"><h3>New card</h3>
    <div class="chips">${Object.keys(SUBJECTS).map((k) => chip(SUBJECTS[k].short, 'acSub', `data-v="${k}"`, k === sub))}</div>
    <select data-in="acCh">${CHAPTERS.filter((c) => c.sub === sub).map((c) => html`<option value="${c.id}" ${c.id === f.ch ? 'selected' : ''}>${c.name}</option>`)}</select>
    <label class="q">Question<input data-in="acF" data-k="front" value="${f.front || ''}" placeholder="Ask yourself something you got wrong"></label>
    <label class="q">Answer<textarea data-in="acF" data-k="back" data-v="${f.back || ''}" rows="3">${f.back || ''}</textarea></label>
    <div class="row between"><label class="toggle"><input type="checkbox" data-in="acSketch" ${f.sketch ? 'checked' : ''}> Draw-it card</label>
      <button class="btn primary" data-act="acSave" ${f.front && f.back ? '' : 'disabled'}>${icon(I.plus)} Add</button></div></section>`
}
act('acSub', (el) => { ui.form.sub = el.dataset.v; ui.form.ch = CHAPTERS.find((c) => c.sub === el.dataset.v).id; render() })
onInput('acCh', (el) => { ui.form.ch = el.value })
onInput('acF', (el) => { ui.form[el.dataset.k] = el.value; render() })
onInput('acSketch', (el) => { ui.form.sketch = el.checked })
act('acSave', () => {
  const f = ui.form, sub = f.sub || 'phy', ch = f.ch || CHAPTERS.find((c) => c.sub === sub).id
  update((s) => { s.cards.push({ id: uid('c'), deck: sub === 'bot' || sub === 'zoo' ? 'bio' : sub, ch, front: f.front.trim(), back: f.back.trim(), diagram: null, sketch: !!f.sketch, fsrs: null, due: null }) })
  ui.form = { sub, ch }; toast('Card added'); render()
})

// ---------- periodic trends (PubChem data): tap a property, see the gradient and the exceptions NEET asks ----------
const PROPS = [['ie', 'Ionisation energy (eV)'], ['en', 'Electronegativity'], ['ea', 'Electron affinity (eV)']]
const NOTES = { ie: 'Exceptions: Be > B, Mg > Al (s² removal), N > O (half-filled p³).', en: 'F is the highest (4.0). Rises across, falls down.', ea: 'Cl > F (F is small: electron repulsion). N and noble gases ≈ 0 or negative.' }
function ptMini() {
  return `<svg viewBox="0 0 180 90" class="dg">${ELEMENTS.filter((e) => e.p <= 7).map((e) => `<rect x="${(e.g - 1) * 10}" y="${(e.p - 1) * 12}" width="9" height="11" rx="2" class="pt-${(e.b || '').split(' ')[0].toLowerCase()}"/>`).join('')}</svg>`
}
act('ptOpen', () => { ui.run = { type: 'ptable', prop: 'ie', sel: null }; render() })
views['run:ptable'] = (r) => {
  const vals = ELEMENTS.map((e) => e[r.prop]).filter((x) => x != null), lo = Math.min(...vals), hi = Math.max(...vals)
  const col = (v) => (v == null ? 'var(--fill)' : `color-mix(in srgb, var(--accent) ${Math.round(12 + 80 * (v - lo) / (hi - lo))}%, var(--card-solid))`)
  const sel = r.sel ? ELEMENTS.find((e) => e.z === r.sel) : null
  return html`<div class="runwrap wide">${runHead('Periodic trends', 'PubChem data · tap an element')}
    <div class="chips">${PROPS.map(([k, l]) => chip(l, 'ptProp', `data-k="${k}"`, r.prop === k))}</div>
    <div class="ptable">${ELEMENTS.map((e) => html`<button class="pt-el ${r.sel === e.z ? 'on' : ''}" style="grid-column:${e.g};grid-row:${e.p >= 9 ? e.p + 0 : e.p};background:${col(e[r.prop])}" data-act="ptSel" data-z="${e.z}"><b>${e.s}</b><small>${e[r.prop] ?? ''}</small></button>`)}</div>
    <section class="card">${sel ? html`<h3>${sel.n} (${sel.s}, Z = ${sel.z})</h3><p>${sel.cfg} · oxidation states ${sel.ox || '—'}<br>IE ${sel.ie ?? '—'} eV · EN ${sel.en ?? '—'} · EA ${sel.ea ?? '—'} eV</p>` : ''}<p class="muted">${NOTES[r.prop]}</p></section></div>`
}
act('ptProp', (el) => { ui.run.prop = el.dataset.k; render() })
act('ptSel', (el) => { ui.run.sel = +el.dataset.z; render() })

// ---------- hydrocarbon reaction map: explore (tap a compound) or quiz (which reagent?) ----------
const GROUPS = [['alkane', 'Alkanes'], ['alkene', 'Alkenes'], ['alkyne', 'Alkynes'], ['arene', 'Arenes'], ['halide', 'Halides'], ['oxygen', 'O-compounds'], ['other', 'Other']]
const node = (id) => ORGMAP.nodes.find((n) => n.id === id) || { label: id, formula: '' }
function orgMini() { return `<svg viewBox="0 0 180 90" class="dg">${GROUPS.map((g, i) => `<circle cx="${14 + i * 25}" cy="${30 + (i % 2) * 30}" r="9" class="pt-${['alkali', 'transition', 'halogen', 'nonmetal', 'noble', 'alkaline', 'x'][i]}"/>`).join('')}<path d="M14 30 L39 60 L64 30 L89 60 L114 30 L139 60 L164 30" fill="none" stroke="currentColor" stroke-opacity=".3"/></svg>` }
act('orgOpen', () => { ui.run = { type: 'orgmap', sel: 'ethene', quiz: null }; render() })
views['run:orgmap'] = (r) => {
  if (r.quiz) return orgQuiz(r)
  const out = ORGMAP.edges.filter((e) => e.from === r.sel), inn = ORGMAP.edges.filter((e) => e.to === r.sel), n = node(r.sel)
  const linked = new Set([...out.map((e) => e.to), ...inn.map((e) => e.from)])
  return html`<div class="runwrap wide">${runHead('Hydrocarbon reactions', 'NCERT XI · tap a compound')}
    <div class="orgcols">${GROUPS.map(([g, l]) => html`<div class="orgcol"><h3>${l}</h3>${ORGMAP.nodes.filter((x) => x.group === g).map((x) => html`<button class="orgn ${x.id === r.sel ? 'on' : linked.has(x.id) ? 'link' : ''}" data-act="orgSel" data-id="${x.id}"><b>${x.label}</b><small>${x.formula}</small></button>`)}</div>`)}</div>
    <div class="two"><section class="card"><h3>${n.label} makes</h3>${out.length ? out.map((e) => html`<div class="orge"><b>→ ${node(e.to).label}</b> <span class="tool">${e.reagent}</span><small>${e.name}${e.note ? ' · ' + e.note : ''}</small></div>`) : html`<p class="muted">Nothing in NCERT from here.</p>`}</section>
      <section class="card"><h3>Made from</h3>${inn.length ? inn.map((e) => html`<div class="orge"><b>${node(e.from).label} →</b> <span class="tool">${e.reagent}</span><small>${e.name}</small></div>`) : html`<p class="muted">—</p>`}</section></div>
    <div class="row center"><button class="btn primary big" data-act="orgQuiz">${icon(I.bolt)} Quiz me: which reagent?</button></div></div>`
}
act('orgSel', (el) => { ui.run.sel = el.dataset.id; render() })
act('orgQuiz', () => {
  const es = ORGMAP.edges.slice().sort(() => Math.random() - 0.5).slice(0, 10)
  const reagents = [...new Set(ORGMAP.edges.map((e) => e.reagent))]
  ui.run.quiz = { i: 0, right: 0, picked: null, qs: es.map((e) => { const opts = [e.reagent, ...reagents.filter((x) => x !== e.reagent).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5); return { e, opts, ans: opts.indexOf(e.reagent) } }) }
  render()
})
function orgQuiz(r) {
  const z = r.quiz, q = z.qs[z.i]
  if (!q) return html`<div class="runwrap narrow">${runHead('Which reagent?')}<div class="bigscore"><b>${z.right}/${z.qs.length}</b><span>reactions right</span></div><div class="row center"><button class="btn primary big" data-act="orgBack">Back to the map</button></div></div>`
  return html`<div class="runwrap narrow">${runHead('Which reagent?', `${z.i + 1} of ${z.qs.length}`)}
    <section class="card mcq"><div class="mcq-q">${node(q.e.from).label} → ${node(q.e.to).label}</div><div class="muted">${node(q.e.from).formula} → ${node(q.e.to).formula}</div>
      <div class="opts">${q.opts.map((o, i) => html`<button class="opt ${z.picked == null ? '' : i === q.ans ? 'right' : i === z.picked ? 'wrong' : 'dim'}" data-act="orgPick" data-i="${i}" ${z.picked != null ? 'disabled' : ''}>${o}</button>`)}</div>
      ${z.picked != null ? html`<div class="why ${z.picked === q.ans ? 'good' : 'bad'}">${q.e.name}${q.e.note ? ': ' + q.e.note : ''}</div>` : ''}</section>
    ${z.picked != null ? html`<div class="row center"><button class="btn primary big" data-act="orgNext">Next</button></div>` : ''}</div>`
}
act('orgPick', (el) => { const z = ui.run.quiz; z.picked = +el.dataset.i; if (z.picked === z.qs[z.i].ans) z.right++; render() })
act('orgNext', () => { const z = ui.run.quiz; z.i++; z.picked = null; render() })
act('orgBack', () => { ui.run.quiz = null; render() })
