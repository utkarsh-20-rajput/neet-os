/* Chapters: every NEET chapter with its status (set by evidence, or by hand), what the queue picks next,
   and the Aakash tests as checkpoints (scores -> a trend against the 650 split). */
import { html, raw, fmtDay, diffDays } from './util.js'
import { views, act, onInput, ui, S, render, update, today, icon, I, chip, chName, subDot, seg, statusPill, toast } from './core.js'
import { SUBJECTS, CHAPTERS, CH, STATUS, TESTS, GOAL } from './data.js'
import { queue, chStatus, nextTest, stepsDone, nextStep } from './engine.js'
import { pipeOf } from './data.js'
import { chapterTools } from './views-tools.js'
import { subsOf, marks, mistakeCounts, weakSubs } from './subs.js'
import { logSession } from './log.js'

views.chapters = () => {
  const s = S(), sub = ui.sub.chapters || 'phy', k = today()
  const top = queue(s, k, () => true).slice(0, 5)
  const nt = nextTest(k, s.settings)
  const ntChs = nt ? (nt.chs === 'class11' ? 'class11' : new Set(nt.chs)) : null
  const inTest = (id) => ntChs && (ntChs === 'class11' ? CH[id].cls === 11 : ntChs.has(id))
  const row = (c) => html`<button class="li ch" data-act="sheet" data-id="status" data-ch="${c.id}" data-key="${c.id}">
    <span><b>${c.name}</b>${Object.values(s.coachNow).includes(c.id) ? html`<em class="tag now">in class</em>` : ''}${inTest(c.id) ? html`<em class="tag test">${nt.id}</em>` : ''}${pipeDots(c.id)}</span>${statusPill(c.id)}</button>`
  const list = CHAPTERS.filter((c) => c.sub === sub)
  return html`<div class="pg-head"><h1>Chapters</h1>${seg(Object.keys(SUBJECTS).map((x) => [x, SUBJECTS[x].name]), sub, 'cSub')}</div>
    <div class="two">
      <div>${[11, 12].map((cls) => html`<section class="card"><h3>Class ${cls}</h3><div class="list">${list.filter((c) => c.cls === cls).map(row)}</div></section>`)}</div>
      <div><section class="card"><h3>Up next in practice</h3><ol class="upnext">${top.map((x) => html`<li>${subDot(CH[x.id].sub)}${chName(x.id)}</li>`)}</ol>
          <p class="muted small">Weak + heavy + in class now first. Rotates daily. Nothing goes overdue.</p></section>
        ${testsCard()}${trend()}</div></div>`
}
act('cSub', (el) => { ui.sub.chapters = el.dataset.id; render() })

const pipeDots = (id) => { const d = stepsDone(S(), id); return html`<span class="pdots">${pipeOf(CH[id]).map(([sid]) => html`<i class="${d[sid] ? 'on' : ''}"></i>`)}</span>` }
views['sheet:status'] = (sh) => {
  const c = CH[sh.ch], st = chStatus(S(), c.id), d = stepsDone(S(), c.id), n = nextStep(S(), c.id, today())
  return html`<h2>${subDot(c.sub)}${c.name}</h2>
    ${chapterTools(c.id, { step: false })}
    <ol class="pipe">${pipeOf(c).map(([sid, l]) => html`<li class="${d[sid] ? 'done' : n && n.step === sid ? 'next' : ''}"><button data-act="stepTog" data-ch="${c.id}" data-s="${sid}">${d[sid] ? icon(I.check) : ''}</button><span>${l}</span>${d[sid] && d[sid] !== 'start' ? html`<small>${fmtDay(d[sid])}</small>` : n && n.step === sid && n.due && n.due > today() ? html`<small>from ${fmtDay(n.due)}</small>` : ''}</li>`)}</ol>
    <p class="muted small">Steps tick themselves from your sessions. Tap to fix one.</p>
    ${subsOf(c.id).length ? subList(c.id) : ''}
    <div class="chips">${STATUS.map(([id, l]) => chip(l, 'setStatus', `data-ch="${c.id}" data-st="${id}"`, id === st))}</div>
    <div class="row between"><span class="muted">Coaching is on this now</span><button class="btn small ${Object.values(S().coachNow).includes(c.id) ? 'primary' : 'ghost'}" data-act="setCoach" data-ch="${c.id}">In class now</button></div>`
}
function subList(ch) {
  const mk = marks(S(), ch), mc = mistakeCounts(S(), ch, today()), weak = new Set(weakSubs(S(), ch, today()))
  return html`<h3 class="subs-h">Inside this chapter <span class="muted">tap what’s weak; the plan aims there</span></h3>
    <div class="subs">${subsOf(ch).map((st) => html`<div class="subrow ${weak.has(st.id) ? 'weak' : ''}" data-key="${st.id}"><span>${st.name}${mc[st.id] ? html`<small>${mc[st.id]} recent mistake${mc[st.id] > 1 ? 's' : ''}</small>` : ''}</span>
      <span class="chips">${[['weak', 'Weak'], ['ok', 'OK'], ['strong', 'Strong']].map(([v, l]) => chip(l, 'subMark', `data-ch="${ch}" data-s="${st.id}" data-v="${v}"`, mk[st.id] === v))}</span></div>`)}</div>`
}
act('subMark', (el) => update((s) => { const c = (s.chapters[el.dataset.ch] ||= {}), m = (c.subs ||= {}); m[el.dataset.s] = m[el.dataset.s] === el.dataset.v ? undefined : el.dataset.v; if (!m[el.dataset.s]) delete m[el.dataset.s] }))
act('stepTog', (el) => update((s) => {
  const id = el.dataset.ch, sid = el.dataset.s, cur = (s.chapters[id] ||= {}), steps = (cur.steps ||= {})
  if (stepsDone(s, id)[sid]) { if (steps[sid]) delete steps[sid]; else steps[sid] = null } else steps[sid] = today()
}))
act('setStatus', (el) => { logSession({ kind: 'rate', ch: el.dataset.ch, status: el.dataset.st }); ui.sheet = null; render() })
act('setCoach', (el) => { update((s) => { const sub = CH[el.dataset.ch].sub, prev = s.coachNow[sub]; if (prev && prev !== el.dataset.ch) s.wasCoaching = [...new Set([...(s.wasCoaching || []), prev])]; s.coachNow[sub] = el.dataset.ch }); ui.sheet = null; render() })

function testsCard() {
  const s = S(), k = today()
  const rows = TESTS.map((t) => ({ ...t, date: s.settings.testDates[t.id] || t.from })).filter((t) => (t.to || t.date) >= k).slice(0, 4)
  return html`<section class="card"><h3>Aakash checkpoints</h3><p class="muted small">Diagnostic only. The plan never crams for these.</p>
    <div class="list">${rows.map((t) => html`<div class="li tst"><span><b>${t.id}</b> · ${fmtDay(t.date)}${diffDays(t.date, k) >= 0 ? html` <em class="muted">in ${diffDays(t.date, k)} d</em>` : ''}</span>
      ${t.from !== t.to && !s.settings.testDates[t.id] ? html`<span class="chips">${(t.opts || [t.from]).map((d) => chip(fmtDay(d, { day: 'numeric' }), 'testDay', `data-id="${t.id}" data-d="${d}"`))}</span>` : html`<button class="btn small ghost" data-act="sheet" data-id="testlog" data-test="${t.id}">Log score</button>`}</div>`)}</div>
    ${rows.some((t) => t.from !== t.to && !s.settings.testDates[t.id]) ? html`<p class="muted small">TE tests run over a few days: tap yours.</p>` : ''}
    <button class="btn small ghost" data-act="sheet" data-id="testlog">Log any test score</button></section>`
}
act('testDay', (el) => update((s) => { s.settings.testDates[el.dataset.id] = el.dataset.d }))

views['sheet:testlog'] = (sh) => {
  const f = ui.form; f.test ??= sh.test === 'Other' ? `Mock ${fmtDay(today())}` : sh.test || (TESTS.find((t) => !S().tests[t.id]) || TESTS[0]).id
  const prev = S().tests[f.test] || {}
  return html`<h2>Test score</h2><select data-in="tlTest">${[...new Set([...TESTS.map((t) => t.id), ...Object.keys(S().tests), f.test])].map((id) => html`<option ${id === f.test ? 'selected' : ''}>${id}</option>`)}</select>
    <div class="scores">${Object.keys(SUBJECTS).map((sub) => html`<label class="q">${SUBJECTS[sub].name} <span class="muted">/ ${SUBJECTS[sub].max}</span><input type="number" inputmode="numeric" min="-45" max="180" data-in="tlS" data-sub="${sub}" value="${f[sub] ?? prev[sub] ?? ''}"></label>`)}</div>
    <p class="muted small">Then tag every wrong question in Practice › Mistakes. That’s where the marks come back.</p>
    <div class="row center"><button class="btn primary" data-act="tlSave">${icon(I.check)} Save</button></div>`
}
onInput('tlTest', (el) => { ui.form.test = el.value; render() })
onInput('tlS', (el) => { ui.form[el.dataset.sub] = el.value === '' ? undefined : +el.value })
act('tlSave', () => {
  const f = ui.form, id = f.test
  update((s) => { const t = (s.tests[id] ||= { date: today() }); for (const sub of Object.keys(SUBJECTS)) if (f[sub] !== undefined) t[sub] = f[sub] })
  ui.sheet = null; ui.form = {}; toast('Saved. Now tag the mistakes.'); ui.tab = 'practice'; ui.sub.practice = 'mistakes'; render()
})

function trend() {
  const s = S(), pts = Object.entries(s.tests).filter(([, t]) => Object.keys(SUBJECTS).every((k) => t[k] !== undefined)).sort((a, b) => (a[1].date < b[1].date ? -1 : 1))
  const base = s.settings.baseline
  const all = [...(base ? [{ date: 'start', ...base }] : []), ...pts.map(([, t]) => t)]
  if (!all.length) return html`<section class="card"><h3>Score vs ${GOAL.target}</h3><p class="muted small">Log a test to start the line.</p></section>`
  const W = 320, H = 150, x = (i) => 20 + (i * (W - 40)) / Math.max(1, all.length - 1), y = (v) => H - 14 - (v / 720) * (H - 28)
  const total = (t) => Object.keys(SUBJECTS).reduce((a, k) => a + (t[k] || 0), 0)
  const line = all.map((t, i) => `${x(i)},${y(total(t))}`).join(' ')
  return html`<section class="card"><h3>Score vs ${GOAL.target}</h3>
    <svg viewBox="0 0 ${W} ${H}" class="trend"><line class="goal" x1="10" x2="${W - 10}" y1="${y(GOAL.target)}" y2="${y(GOAL.target)}"/><text class="goal-t" x="${W - 12}" y="${y(GOAL.target) - 5}" text-anchor="end">${GOAL.target}</text>
      <polyline class="tl-line" points="${line}"/>${all.map((t, i) => raw(`<circle class="tl-pt" cx="${x(i)}" cy="${y(total(t))}" r="4"/>`))}</svg>
    <div class="subsplit">${Object.keys(SUBJECTS).map((k) => { const last = all[all.length - 1][k]; return html`<div><span>${SUBJECTS[k].short}</span><b>${last}</b><small>/ ${SUBJECTS[k].target}</small></div>` })}</div>
    ${pts.length ? '' : html`<p class="muted small">Starting point from his coaching tests. Log each test to see the line move.</p>`}</section>`
}
