/* Practice: Pace (timed sets with batch OMR), Ladder (10-min solo rule), Math drills, Mistakes. */
import { html, raw, uid, addDays } from './util.js'
import { views, act, onInput, ui, S, render, update, today, icon, I, chip, chName, subDot, ring, mmss, seg, statusPill, toast } from './core.js'
import { SUBJECTS, CH, CHAPTERS, MATH, TAGS, LADDER } from './data.js'
import { queue } from './engine.js'
import { drill as makeDrill, CHDRILLS, chapterDrill } from './drills.js'
import { aiPhotoBtn, chapterTools } from './views-tools.js'
import { ask, photo, aiAvailable } from './ai.js'
import { render as diagram } from './diagrams.js'
import { logSession, day } from './log.js'
import { runHead } from './views-now.js'
import { mount, padOf } from './sketch.js'
import { putSketch } from './store.js'
import { subsOf, matchSub } from './subs.js'
import { labelCard } from './views-labels.js'

const week = (f) => { const from = addDays(today(), -6); return S().sessions.filter((x) => x.date >= from && f(x)) }
function stats() {
  const lad = week((x) => x.kind === 'ladder'), solo = lad.reduce((a, x) => a + (x.solo || 0), 0), vid = lad.reduce((a, x) => a + (x.video || 0), 0)
  const pace = (sub) => { const xs = week((x) => x.kind === 'set' && x.ch && CH[x.ch].sub === sub); const n = xs.reduce((a, x) => a + x.n, 0); return n ? Math.round(xs.reduce((a, x) => a + x.secs, 0) / n) : null }
  return html`<section class="card stats">
    <div><b>${solo}</b><span>solved solo</span></div><div><b>${vid}</b><span>needed a clip</span></div>
    ${['phy', 'chem'].map((sub) => { const p = pace(sub); return html`<div><b class="${p && p > SUBJECTS[sub].pace ? 'warn' : ''}">${p ? p + ' s' : '—'}</b><span>${SUBJECTS[sub].short} per Q (≤ ${SUBJECTS[sub].pace})</span></div>` })}
  </section>`
}

views.practice = () => {
  const t = ui.sub.practice || 'pace'
  return html`<div class="pg-head"><h1>Practice</h1>${seg([['pace', 'Timed set'], ['mocks', 'Mocks + PYQs'], ['ladder', 'Solo ladder'], ['drill', 'Drills'], ['mistakes', 'Mistakes']], t, 'pSub')}</div>
    ${stats()}${views['practice:' + t]()}`
}
act('pSub', (el) => { ui.sub.practice = el.dataset.id; render() })

// ---------- pace ----------
const topNumeric = () => (queue(S(), today(), (c) => c.sub === 'phy' || (c.sub === 'chem' && c.branch === 'pc'))[0] || {}).id
views['practice:pace'] = () => html`<section class="card explain"><h3>Questions from your module, on paper</h3>
  <p>The iPad times each question and tells you when to move on. ${S().settings.omr ? 'Bubble every 15 so the OMR never eats the end.' : ''}</p>
  <button class="btn primary" data-act="paceNew">${icon(I.play)} New timed set</button></section>`
act('paceNew', () => { ui.run = { type: 'paceSetup', ch: topNumeric() }; ui.form = {}; render() })

views['run:paceSetup'] = (r) => {
  const ch = ui.form.ch || r.ch || topNumeric(), sub = ui.form.sub || (ch ? CH[ch].sub : 'phy'), n = ui.form.n || 15
  const list = CHAPTERS.filter((c) => c.sub === sub)
  return html`<div class="runwrap narrow">${runHead('Timed set', 'Questions from your module')}
    <section class="card"><h3>Subject</h3><div class="chips">${Object.keys(SUBJECTS).map((k) => chip(SUBJECTS[k].name, 'pfSub', `data-v="${k}"`, k === sub))}</div>
    <h3>Chapter</h3><select data-in="pfCh">${list.map((c) => html`<option value="${c.id}" ${c.id === ch ? 'selected' : ''}>${c.name}</option>`)}</select>
    <h3>From</h3><div class="chips">${[['l1', 'Module L1'], ['l2', 'Level 2'], ['pyq', 'NEET PYQs'], ['mixed', 'Mixed chapters'], ['retest', 'Re-test (closed book)']].map(([k, l]) => chip(l, 'pfSrc', `data-v="${k}"`, k === (ui.form.src || r.src || 'l1')))}</div>
    <h3>Questions</h3><div class="chips">${[10, 15, 30, 45].map((k) => chip(String(k), 'pfN', `data-v="${k}"`, k === n))}</div>
    ${chapterTools(ch)}
    <p class="muted">Target ${SUBJECTS[sub].pace} s a question. Skip anything past 1.5×, come back at the end.</p></section>
    <div class="row center"><button class="btn primary big" data-act="paceGo" data-ch="${ch}" data-n="${n}">${icon(I.play)} Start</button></div></div>`
}
act('pfSub', (el) => { ui.form.sub = el.dataset.v; ui.form.ch = CHAPTERS.find((c) => c.sub === el.dataset.v).id; render() })
onInput('pfCh', (el) => { ui.form.ch = el.value; ui.form.sub = CH[el.value].sub; render() })
act('pfN', (el) => { ui.form.n = +el.dataset.v; render() })
act('pfSrc', (el) => { ui.form.src = el.dataset.v; render() })
act('paceGo', (el) => {
  const ch = el.dataset.ch
  ui.run = { type: 'pace', ch, sub: CH[ch].sub, n: +el.dataset.n, src: ui.form.src || ui.run.src || 'l1', i: 0, q0: Date.now(), times: [], skipped: [], omr: null, omrSecs: 0, block: ui.run.block }
  render()
})
views['run:pace'] = (r) => {
  const target = SUBJECTS[r.sub].pace
  if (r.omr) {
    const el = (Date.now() - r.omr) / 1000
    return html`<div class="runwrap">${runHead('Bubble now', `Questions ${r.i - 14}–${r.i}`)}
      <div class="bigtimer omr">${ring(Math.min(1, el / 120), 240, 10, 'r-omr')}<div class="bt-num">${mmss(el)}</div><div class="bt-lab">aim: under 2 min</div></div>
      <div class="row center"><button class="btn primary big" data-act="omrDone">${icon(I.check)} Bubbled</button></div></div>`
  }
  const firstDone = r.i >= r.n
  if (firstDone && r.skipped.length && r.j == null) {
    return html`<div class="runwrap">${runHead('Second pass', `${r.skipped.length} skipped: ${r.skipped.map((x) => 'Q' + (x + 1)).join(', ')}`)}
      <div class="row center gap"><button class="btn primary big" data-act="paceSecond">Do them now</button><button class="btn ghost big" data-act="paceFinish">Finish</button></div></div>`
  }
  if (firstDone && (!r.skipped.length || r.j >= r.skipped.length)) return paceResult(r)
  const second = firstDone, qn = second ? r.skipped[r.j] : r.i
  const el = (Date.now() - r.q0) / 1000, over = el > target, way = el > target * 1.5
  return html`<div class="runwrap">${runHead(chName(r.ch), second ? `Second pass · Q${qn + 1} (${r.j + 1} of ${r.skipped.length})` : `Question ${qn + 1} of ${r.n}`)}
    <div class="bigtimer ${way ? 'over' : over ? 'warn' : ''}">${ring(Math.min(1, el / target), 240, 10, 'r-pace')}<div class="bt-num">${Math.floor(el)}s</div><div class="bt-lab">${way && !second ? 'Skip it. Come back later.' : over ? 'Past target' : `target ${target}s`}</div></div>
    <div class="row center gap"><button class="btn primary big" data-act="paceNext">${icon(I.check)} Next</button>${second ? '' : html`<button class="btn ghost big" data-act="paceSkip">Skip</button>`}</div>
    <div class="progress"><i style="width:${(100 * Math.min(r.i, r.n)) / r.n}%"></i></div></div>`
}
function advance(skip) {
  const r = ui.run, t = (Date.now() - r.q0) / 1000
  r.times.push(t); r.q0 = Date.now()
  if (r.i >= r.n) { r.j++; render(); return }   // second pass
  if (skip) r.skipped.push(r.i)
  r.i++
  if (S().settings.omr && r.i % 15 === 0) r.omr = Date.now()
  render()
}
act('paceNext', () => advance(false))
act('paceSkip', () => advance(true))
act('omrDone', () => { const r = ui.run; r.omrSecs += (Date.now() - r.omr) / 1000; r.omr = null; r.q0 = Date.now(); render() })
act('paceSecond', () => { const r = ui.run; r.j = 0; r.q0 = Date.now(); render() })
act('paceFinish', () => { const r = ui.run; r.j = r.skipped.length; render() })
function paceResult(r) {
  const secs = r.times.reduce((a, b) => a + b, 0), per = Math.round(secs / r.n), target = SUBJECTS[r.sub].pace
  const correct = ui.form.correct ?? r.n - r.skipped.length
  return html`<div class="runwrap narrow">${runHead('Check with the answer key', chName(r.ch))}
    <section class="card stats"><div><b class="${per > target ? 'warn' : 'good'}">${per} s</b><span>per question (target ${target})</span></div>
      <div><b>${r.skipped.length}</b><span>skipped first time</span></div>${r.omrSecs ? html`<div><b>${mmss(r.omrSecs)}</b><span>bubbling in total</span></div>` : ''}</section>
    <section class="card"><div class="row between"><h3>Correct</h3>${raw(`<div class="stepper"><button data-act="setCorrect" data-d="-1">−</button><b>${correct}</b><button data-act="setCorrect" data-d="1">+</button></div>`)}</div>
      <h3>Why were the others wrong? <span class="muted">tap once per question</span></h3>
      <div class="chips">${TAGS.map(([id, l]) => html`<button class="chip" data-act="tagWrong" data-id="${id}">${l}${(ui.form.tags || {})[id] ? html` <b>×${ui.form.tags[id]}</b>` : ''}</button>`)}</div></section>
    <div class="row center"><button class="btn primary big" data-act="paceSave">${icon(I.check)} Save</button></div></div>`
}
act('setCorrect', (el) => { const r = ui.run; ui.form.correct = Math.max(0, Math.min(r.n, (ui.form.correct ?? r.n - r.skipped.length) + +el.dataset.d)); render() })
act('tagWrong', (el) => { ui.form.tags ||= {}; ui.form.tags[el.dataset.id] = (ui.form.tags[el.dataset.id] || 0) + 1; render() })
act('paceSave', () => {
  const r = ui.run, secs = Math.round(r.times.reduce((a, b) => a + b, 0)), correct = ui.form.correct ?? r.n - r.skipped.length
  update((s) => { for (const [tag, k] of Object.entries(ui.form.tags || {})) for (let i = 0; i < k; i++) s.mistakes.push({ id: uid('mk'), date: today(), sub: r.sub, ch: r.ch, tag, note: '', fix: '' }) })
  logSession({ kind: 'set', ch: r.ch, n: r.n, correct, secs, omr: Math.round(r.omrSecs), src: r.src }, { block: r.block })
  ui.run = null; ui.form = {}; render()
})

// ---------- ladder ----------
views['practice:ladder'] = () => html`<section class="card explain"><h3>Stuck? 10 minutes before any video</h3>
  <ol class="steps">${LADDER.map((s) => html`<li><b>${s.title}</b> · ${s.min} min · ${s.do}</li>`)}</ol>
  <button class="btn primary" data-act="ladderNew">${icon(I.play)} Start on a question</button></section>`
act('ladderNew', () => { ui.run = { type: 'ladder', ch: topNumeric() }; render() })
views['run:ladder'] = (r) => {
  r.step ??= 0; r.t0 ??= Date.now(); r.solo ??= 0; r.ex ??= 0; r.video ??= 0; r.fail ??= 0
  const st = LADDER[r.step], left = st.min * 60 - (Date.now() - r.t0) / 1000
  const done = r.solo + r.ex + r.video + r.fail
  return html`<div class="runwrap">${runHead('Solo ladder', `${chName(r.ch)} · question ${done + 1}`)}
    <div class="ladder">${LADDER.map((s, i) => html`<div class="rung ${i === r.step ? 'on' : i < r.step ? 'past' : ''}"><b>${s.title}</b><span>${s.min} min</span></div>`)}</div>
    <div class="bigtimer ${left < 0 ? 'over' : ''}">${ring(1 - Math.max(0, left) / (st.min * 60), 220, 10, 'r-ladder')}<div class="bt-num">${mmss(Math.abs(left))}</div><div class="bt-lab">${st.do}</div></div>
    ${r.step === 0 ? html`<div class="pad-wrap"><div class="pad" data-own="pad-ladder" data-pad></div><div class="pad-tools"><button class="iconbtn" data-act="padUndo">${icon(I.undo)}</button><button class="iconbtn" data-act="padClear">${icon(I.x)}</button></div></div>` : ''}
    <div class="row center gap"><button class="btn primary big" data-act="ladderSolved">${icon(I.check)} Solved</button>
      ${r.step < LADDER.length - 1 ? html`<button class="btn ghost big" data-act="ladderStep">Next step</button>` : html`<button class="btn ghost big" data-act="ladderFail">Not solved</button>`}</div>
    ${r.step >= 2 ? html`<div class="row center">${aiPhotoBtn('aiHint', 'Snap it for a hint instead of a video', `data-ch="${r.ch}"`)}</div>` : ''}
    <div class="row center muted small">${r.solo} solo · ${r.ex} with example · ${r.video} with clip · ${r.fail} not yet <button class="btn small ghost" data-act="ladderEnd">Finish</button></div></div>`
}
act('ladderStep', () => { const r = ui.run; r.step++; r.t0 = Date.now(); render() })
act('ladderSolved', () => { const r = ui.run; if (r.step === 0 || r.step === 2) r.solo++; else if (r.step === 1) r.ex++; else r.video++; r.step = 0; r.t0 = Date.now(); const p = document.querySelector('[data-pad]'); if (p && padOf(p)) padOf(p).clear(); render() })
act('ladderFail', () => {
  const r = ui.run; r.fail++
  update((s) => { s.mistakes.push({ id: uid('mk'), date: today(), sub: CH[r.ch].sub, ch: r.ch, tag: 'concept', note: 'Not solved on the ladder', fix: '' }) })
  r.step = 0; r.t0 = Date.now(); render()
})
act('ladderEnd', () => {
  const r = ui.run, n = r.solo + r.ex + r.video + r.fail
  if (n) logSession({ kind: 'ladder', ch: r.ch, n, correct: n - r.fail, solo: r.solo, video: r.video }, { block: r.block })
  ui.run = null; render()
})

// ---------- math drills ----------
const mastery = (id) => { const h = (S().drills[id] || []).slice(-3); return h.length ? h.reduce((a, x) => a + x.correct / x.n, 0) / h.length : 0 }
views['practice:drill'] = () => html`<section class="card"><h3>Twisted chapter questions <span class="muted">stuck? reveal one step at a time</span></h3><div class="skills">${CHDRILLS.map((d) => html`
  <button class="skill" data-act="chDrill" data-id="${d.id}">${ring(mastery(d.id), 38, 4, 'r-skill')}<span>${d.name}</span>${icon(I.chev)}</button>`)}</div></section>
  ${labelCard()}
  <section class="card"><h3>The math under Physics and Physical Chemistry</h3><div class="skills">${MATH.map((m) => html`
  <button class="skill" data-act="drillGo" data-id="${m.id}">${ring(mastery(m.id), 38, 4, 'r-skill')}<span>${m.name}</span>${icon(I.chev)}</button>`)}</div></section>`
act('drillGo', (el) => { ui.run = { type: 'drill', skill: el.dataset.id }; render() })
views['run:drill'] = (r) => {
  const cd = r.chdrill ? CHDRILLS.find((x) => x.id === r.chdrill) : null
  const m = cd ? { id: cd.id, name: cd.name } : MATH.find((x) => x.id === r.skill)
  r.skill ??= m.id
  r.qs ??= cd ? chapterDrill(cd, 10, Date.now()) : makeDrill(m.gen, 10, Date.now()); r.i ??= 0; r.correct ??= 0; r.q0 ??= Date.now(); r.t0 ??= Date.now(); r.steps ??= 0
  if (r.i >= r.qs.length) {
    return html`<div class="runwrap narrow">${runHead(m.name)}<div class="bigscore"><b>${r.correct}/${r.qs.length}</b><span>${r.correct >= 9 ? 'Nailed it.' : r.correct >= 7 ? 'Good. Again tomorrow.' : 'Read the whys, then again.'}</span></div>
      <div class="row center"><button class="btn primary big" data-act="drillSave">${r.then ? 'Next: ' + (r.then.type === 'ladder' ? chName(r.then.ch) : 'drill') : 'Done'}</button></div></div>`
  }
  const q = r.qs[r.i], el = (Date.now() - r.q0) / 1000
  const dg = q.diagram ? diagram(q.diagram) : null
  return html`<div class="runwrap narrow">${runHead(m.name, `${r.i + 1} of ${r.qs.length} · ${Math.floor(el)} s`)}
    <section class="card mcq"><div class="mcq-q">${q.q}</div>
      <div class="opts">${q.opts.map((o, i) => html`<button class="opt ${r.picked == null ? '' : i === q.ans ? 'right' : i === r.picked ? 'wrong' : 'dim'}" data-act="pick" data-i="${i}" ${r.picked != null ? 'disabled' : ''}>${o}</button>`)}</div>
      ${q.steps && r.picked == null ? html`${q.steps.slice(0, r.steps).map((x, i) => html`<div class="hint" data-key="st${i}"><b>Step ${i + 1}</b> ${x}</div>`)}${r.steps < q.steps.length ? html`<button class="btn small ghost" data-act="drillStep">Stuck? Show step ${r.steps + 1}</button>` : ''}` : ''}
      ${r.picked != null ? html`<div class="why ${r.picked === q.ans ? 'good' : 'bad'}">${q.why}</div>${q.steps && r.picked !== q.ans ? html`<div class="steps-all">${q.steps.map((x) => html`<div>${x}</div>`)}</div>` : ''}${dg && r.picked !== q.ans ? html`<div class="dgbox small">${raw(dg.svg)}</div>` : ''}` : ''}</section>
    ${r.picked != null ? html`<div class="row center"><button class="btn primary big" data-act="drillNext">Next</button></div>` : ''}</div>`
}
act('pick', (el) => { const r = ui.run; r.picked = +el.dataset.i; if (r.picked === r.qs[r.i].ans) r.correct++; render() })
act('drillNext', () => { const r = ui.run; r.i++; r.picked = null; r.steps = 0; r.q0 = Date.now(); render() })
act('drillStep', () => { ui.run.steps++; render() })
act('drillSave', () => {
  const r = ui.run
  update((s) => { (s.drills[r.skill] ||= []).push({ date: today(), n: r.qs.length, correct: r.correct }) })
  logSession({ kind: 'drill', n: r.qs.length, correct: r.correct, skill: r.skill, ...(r.chdrill ? { ch: CHDRILLS.find((x) => x.id === r.chdrill).ch, kind: 'set', secs: Math.round((Date.now() - (r.t0 || Date.now())) / 1000) || r.qs.length * 60, src: 'drill' } : {}) })
  ui.run = r.then ? { ...r.then } : null; render()
})

// ---------- mistakes ----------
views['practice:mistakes'] = () => {
  const ms = S().mistakes.slice().reverse()
  const byTag = Object.fromEntries(TAGS.map(([id]) => [id, ms.filter((m) => m.tag === id && m.date >= addDays(today(), -13)).length]))
  return html`<section class="card"><div class="row between"><h3>Last 2 weeks</h3><button class="btn primary small" data-act="sheet" data-id="mistake">${icon(I.plus)} Log one</button></div>
    <div class="tagbars">${TAGS.map(([id, l]) => html`<div class="tb"><span>${l}</span><i style="width:${Math.min(100, byTag[id] * 8)}%"></i><b>${byTag[id]}</b></div>`)}</div></section>
    <section class="card"><h3>Recent</h3>${ms.length ? html`<div class="list">${ms.slice(0, 30).map((m) => html`<div class="li" data-key="${m.id}"><span>${subDot(m.sub)}<b>${chName(m.ch)}</b> · ${(TAGS.find((t) => t[0] === m.tag) || ['', ''])[1]}${m.note ? html`<small>${m.note}</small>` : ''}</span>
      ${m.card ? html`<span class="pill st-solid">card</span>` : html`<button class="btn small ghost" data-act="sheet" data-id="mistake" data-mid="${m.id}">Fix + card</button>`}</div>`)}</div>` : html`<p class="muted">Nothing yet. Every wrong answer logged here is marks you won't lose twice.</p>`}</section>`
}
views['sheet:mistake'] = (sh) => {
  const s = S(), m = sh.mid ? s.mistakes.find((x) => x.id === sh.mid) : null
  const f = ui.form; f.sub ??= m ? m.sub : 'phy'; f.ch ??= m ? m.ch : CHAPTERS.find((c) => c.sub === f.sub).id; f.tag ??= m ? m.tag : 'concept'
  return html`<div class="row between"><h2>${m ? 'Fix it' : 'Log a mistake'}</h2>${aiPhotoBtn('aiMistake', 'Snap it, AI fills this in')}</div>
    ${f.busy ? html`<p class="muted">Reading the photo…</p>` : ''}
    <div class="chips">${Object.keys(SUBJECTS).map((k) => chip(SUBJECTS[k].short, 'mkSub', `data-v="${k}"`, k === f.sub))}</div>
    <select data-in="mkCh">${CHAPTERS.filter((c) => c.sub === f.sub).map((c) => html`<option value="${c.id}" ${c.id === f.ch ? 'selected' : ''}>${c.name}</option>`)}</select>
    <div class="chips">${TAGS.map(([id, l]) => chip(l, 'mkTag', `data-v="${id}"`, id === f.tag))}</div>
    ${subsOf(f.ch).length ? html`<div class="chips">${subsOf(f.ch).map((st) => chip(st.name, 'mkSt', `data-v="${st.id}"`, (f.st ?? matchSub(f.ch, `${f.note || ''} ${f.fix || ''}`)) === st.id))}</div>` : ''}
    <label class="q">What was asked / what you did<input data-in="mkF" data-k="note" value="${f.note ?? (m ? m.note : '')}" placeholder="Short. Pencil works here."></label>
    <label class="q">The fix (the line you’ll remember)<input data-in="mkF" data-k="fix" value="${f.fix ?? (m ? m.fix : '')}" placeholder="e.g. θ from the vertical → cos goes to Fy"></label>
    <div class="pad-wrap short"><div class="pad" data-own="pad-mistake" data-pad></div><div class="pad-tools"><button class="iconbtn" data-act="padUndo">${icon(I.undo)}</button><button class="iconbtn" data-act="padClear">${icon(I.x)}</button></div></div>
    <div class="row between"><span class="muted">A drawing turns it into a sketch card</span><button class="btn primary" data-act="mkSave" data-mid="${m ? m.id : ''}">${icon(I.check)} Save + make card</button></div>`
}
act('mkSub', (el) => { ui.form.sub = el.dataset.v; ui.form.ch = CHAPTERS.find((c) => c.sub === el.dataset.v).id; render() })
onInput('mkCh', (el) => { ui.form.ch = el.value; ui.form.st = undefined; render() })
act('mkSt', (el) => { ui.form.st = ui.form.st === el.dataset.v ? null : el.dataset.v; render() })
act('mkTag', (el) => { ui.form.tag = el.dataset.v; render() })
onInput('mkF', (el) => { ui.form[el.dataset.k] = el.value })
act('mkSave', async (el) => {
  const f = ui.form, mid = el.dataset.mid || uid('mk'), p = document.querySelector('.sheet [data-pad]'), pad = p && padOf(p)
  let sketch = null
  if (pad && !pad.empty()) { sketch = uid('sk'); await putSketch(sketch, await pad.blob()) }
  const tagL = (TAGS.find((t) => t[0] === f.tag) || ['', ''])[1]
  update((s) => {
    let m = s.mistakes.find((x) => x.id === mid)
    if (!m) { m = { id: mid, date: today() }; s.mistakes.push(m) }
    Object.assign(m, { st: f.st ?? matchSub(f.ch, `${f.note || ''} ${f.fix || ''}`) ?? null, sub: f.sub, ch: f.ch, tag: f.tag, note: f.note ?? m.note ?? '', fix: f.fix ?? m.fix ?? '', sketch: sketch || m.sketch || null })
    if (m.fix || m.note || m.sketch) {
      const cid = 'c-' + mid
      s.cards = s.cards.filter((c) => c.id !== cid)
      s.cards.push({ id: cid, deck: f.sub === 'bot' || f.sub === 'zoo' ? 'bio' : f.sub, ch: f.ch, front: m.note || `${chName(f.ch)}: ${tagL}`, back: m.fix || '(see your drawing)', img: m.sketch, diagram: null, sketch: false, fsrs: null, due: null, from: 'mistake' })
      m.card = cid
    }
  })
  ui.sheet = null; ui.form = {}; toast('Logged. It comes back as a card.'); render()
})
act('padUndo', (el) => { const p = el.closest('.pad-wrap').querySelector('[data-pad]'); padOf(p) && padOf(p).undo() })
act('padClear', (el) => { const p = el.closest('.pad-wrap').querySelector('[data-pad]'); padOf(p) && padOf(p).clear() })

onInput('aiMistake', async (el) => {
  const file = el.files && el.files[0]; if (!file) return
  ui.form.busy = true; render()
  try {
    const { data } = await ask('mistake', { image: await photo(file), chapter: chName(ui.form.ch) })
    Object.assign(ui.form, { note: data.note, fix: [data.fix, data.answer && 'Answer: ' + data.answer].filter(Boolean).join(' · '), tag: data.tag })
  } catch (e) { toast(e.message) }
  ui.form.busy = false; render()
})

// ---------- put in order: any card whose answer is an → chain becomes a tap-the-sequence drill ----------
export const chainOf = (back) => { const first = String(back).split('\n')[0].replace(/\.$/, '').replace(/\([^)]*\)/g, ''); const parts = first.split('→').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean); return parts.length >= 3 && parts.length <= 8 && parts.every((x) => x.length <= 40 && !/[,;]/.test(x)) ? parts : null }
function orderPool() {
  const s = S()
  const orderish = (c) => ['sequence', 'order'].includes(c.tag) || /\b(order|sequence|steps?|classify|cycle|pathway|stages|lowest|highest|increasing|decreasing)\b/i.test(c.front)
  return s.cards.filter((c) => c.ch && orderish(c) && chainOf(c.back) && (s.chapters[c.ch]?.status || CH[c.ch]?.status) !== 'new')
}
views['practice:drill'] = ((prev) => () => html`${prev()}<section class="card"><div class="row between"><h3>Put in order <span class="muted">pathways, cycles, ranks: tap the steps</span></h3><button class="btn small primary" data-act="orderGo" ${orderPool().length ? '' : 'disabled'}>${icon(I.play)} ${orderPool().length} sequences</button></div></section>`)(views['practice:drill'])
act('orderGo', () => {
  const pool = orderPool().sort(() => Math.random() - 0.5).slice(0, 8)
  ui.run = { type: 'order', qs: pool.map((c) => ({ id: c.id, front: c.front, ch: c.ch, steps: chainOf(c.back), shuffled: chainOf(c.back).map((x, i) => [Math.random(), x, i]).sort((a, b) => a[0] - b[0]).map((x) => [x[1], x[2]]) })), i: 0, picked: [], miss: 0, right: 0 }
  render()
})
views['run:order'] = (r) => {
  const q = r.qs[r.i]
  if (!q) return html`<div class="runwrap narrow">${runHead('Put in order')}<div class="bigscore"><b>${r.right}/${r.qs.length}</b><span>in order first time</span></div><div class="row center"><button class="btn primary big" data-act="orderEnd">Done</button></div></div>`
  const done = r.picked.length === q.steps.length
  return html`<div class="runwrap narrow">${runHead('Put in order', `${r.i + 1} of ${r.qs.length} · ${chName(q.ch)}`)}
    <section class="card mcq"><div class="mcq-q">${q.front}</div>
      <ol class="order-done">${r.picked.map((k) => html`<li>${q.steps[k]}</li>`)}</ol>
      ${done ? '' : html`<div class="chips">${q.shuffled.filter(([, k]) => !r.picked.includes(k)).map(([t, k]) => html`<button class="chip ${r.flash === k ? 'shake' : ''}" data-act="orderPick" data-k="${k}">${t}</button>`)}</div>`}
      ${done ? html`<div class="why ${r.qmiss ? 'bad' : 'good'}">${r.qmiss ? `${r.qmiss} wrong tap${r.qmiss > 1 ? 's' : ''}. It comes back sooner.` : 'Clean.'}</div>` : ''}</section>
    ${done ? html`<div class="row center"><button class="btn primary big" data-act="orderNext">Next</button></div>` : ''}</div>`
}
act('orderPick', (el) => {
  const r = ui.run, q = r.qs[r.i], k = +el.dataset.k
  if (k === r.picked.length) { r.picked.push(k); r.flash = null } else { r.qmiss = (r.qmiss || 0) + 1; r.flash = k }
  render()
})
act('orderNext', () => {
  const r = ui.run, q = r.qs[r.i]
  if (!r.qmiss) r.right++
  else update((s) => { const c = s.cards.find((x) => x.id === q.id); if (c && c.fsrs) c.due = Math.min(c.due || Infinity, Date.now() + 864e5) })   // missed: the card comes back tomorrow
  r.i++; r.picked = []; r.qmiss = 0; r.flash = null; render()
})
act('orderEnd', () => { const r = ui.run; logSession({ kind: 'order', qs: r.qs.length }); ui.run = null; render() })
