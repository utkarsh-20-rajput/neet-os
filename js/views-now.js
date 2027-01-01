/* Now: one clear action for this moment, the day's timeline, the minimum day. Plus the runs it starts:
   pre-read (before coaching), lock-in (after the stroll), and a plain focus block (Biology, deep work). */
import { html, raw, toMin, fmtDay, esc, uid, addDays } from './util.js'
import { views, act, onInput, ui, S, render, update, today, minute, icon, I, chip, chName, subDot, ring, mmss, t12, statusPill, toast } from './core.js'
import { plan, nowBlock, weekKept, chStatus, mathSkill, needsRating } from './engine.js'
import { SUBJECTS, CH, MATH, MIN_DAY, CHAPTERS, STATUS } from './data.js'
import { logSession, day, markDone } from './log.js'
import { journey, chapterTools, aiPhotoBtn } from './views-tools.js'
import { ask, aiAvailable } from './ai.js'
import { ncertUrl } from './data.js'

const ACTIONABLE = new Set(['fresh', 'deep', 'bio', 'prime', 'lockin', 'timed', 'recall', 'min', 'analysis', 'review', 'examprep', 'mock'])
const CALM = {
  health: ['Move', 'Walk, stretch or skip. Get daylight.'], school: ['School', 'Free period? 10 cards.'], recovery: ['Lunch + nap', '25 minutes. Set an alarm.'],
  coaching: ['Coaching', 'Ask one question from your pre-read.'], dinner: ['Dinner', 'Guilt-free. Check messages now, not later.'],
  stroll: ['Stroll', 'Phone stays home.'], sleep: ['Sleep', '7+ hours. Memory is built tonight.'], test: ['Aakash test', 'Bubble every 15 questions.'],
}
const kindTitle = { mock: 'Full mock', fresh: 'Fresh brain', deep: 'Deep work', bio: 'Biology', prime: 'Pre-read', lockin: 'Lock-in', timed: 'Timed set', recall: 'Cards', min: 'Minimum day', analysis: 'Test analysis', review: 'Week review', examprep: 'School exam prep' }

export function todayPlan() {
  const s = S(), k = today(), d = s.days[k] || { done: {} }
  const bs = plan(s, k).map((b) => ({ ...b, done: !!(d.done || {})[b.kind + b.start] }))
  return bs
}
const dueCards = () => S().cards.filter((c) => c.due && c.due <= Date.now()).length
const newCards = () => S().cards.filter((c) => !c.fsrs).length

function hero(bs) {
  const m = minute(), { cur, next, inMin, leftMin } = nowBlock(bs, m)
  // the action: the current block if it's study and not done; else the next undone study block
  const pending = bs.filter((b) => ACTIONABLE.has(b.kind) && !b.done)
  const mins = (b) => { const a = toMin(b.start); return a < m - 30 ? null : a }
  let act = cur && ACTIONABLE.has(cur.kind) && !cur.done ? cur : null
  const upcoming = pending.filter((b) => mins(b) !== null && toMin(b.start) > m).sort((a, b) => toMin(a.start) - toMin(b.start))[0]
  if (!act && cur && CALM[cur.kind]) {
    const [t, sub] = CALM[cur.kind]
    return html`<section class="hero calm k-${cur.kind}">
      <div class="hero-kicker">Now · until ${t12(cur.end)}</div><h1>${t}</h1><p class="hero-sub">${sub}</p>
      ${cur.kind === 'coaching' ? askList() : ''}
      ${upcoming ? html`<div class="hero-next">Next: <b>${kindTitle[upcoming.kind]}</b> at ${t12(upcoming.start)}${upcoming.chs && upcoming.chs.length ? html` · ${upcoming.chs.map(chName).join(', ')}` : ''}</div>` : ''}
    </section>`
  }
  if (!act) act = upcoming || pending.filter((b) => toMin(b.start) <= m).pop() || null
  if (!act) return html`<section class="hero calm"><div class="hero-kicker">Today</div><h1>Done for today</h1><p class="hero-sub">Sleep is part of the plan.</p></section>`
  const sub = act.chs && act.chs.length ? CH[act.chs[0]].sub : act.kind === 'bio' ? 'bot' : 'none'
  const live = cur === act
  return html`<section class="hero k-${act.kind} h-${sub}">
    <div class="hero-kicker">${live ? html`Now · ${leftMin} min left` : html`${t12(act.start)}${toMin(act.start) > m ? html` · in ${fmtIn(toMin(act.start) - m)}` : ' · missed? Do it now'}`}</div>
    <h1>${kindTitle[act.kind]}</h1>
    ${act.chs && act.chs.length ? html`<div class="hero-chs">${act.chs.map((id) => html`<span class="hchip">${subDot(CH[id].sub)}${chName(id)}</span>`)}</div>` : ''}
    ${act.skill ? html`<div class="hero-chs"><span class="hchip">${icon(I.bolt)}${MATH.find((x) => x.id === act.skill).name}</span></div>` : ''}
    <p class="hero-sub">${act.detail || ''}</p>
    ${['fresh', 'deep', 'bio', 'timed'].includes(act.kind) && act.chs && act.chs[0] ? chapterTools(act.chs[0]) : ''}
    <div class="hero-actions"><button class="btn primary big" data-act="start" data-kind="${act.kind}" data-key="${act.kind + act.start}">${icon(I.play)} Start</button>
      <button class="btn ghost" data-act="skipBlock" data-key="${act.kind + act.start}">Skip</button></div>
  </section>`
}
const fmtIn = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}` : `${m} min`)
function askList() {
  const qs = S().doubts.filter((d) => d.open).slice(-4)
  return qs.length ? html`<ul class="asks">${qs.map((d) => html`<li>${subDot(d.sub)}${d.text}</li>`)}</ul>` : ''
}

function minDay() {
  const s = S(), d = s.days[today()] || {}, c = d.cards || 0, q = d.qs || 0, kept = weekKept(s, today())
  return html`<section class="card minday">
    <div class="md-item">${ring(c / MIN_DAY.cards, 46, 5, 'r-cards')}<div><b>${Math.min(c, 99)}/${MIN_DAY.cards}</b><span>cards</span></div></div>
    <div class="md-item">${ring(q / MIN_DAY.qs, 46, 5, 'r-qs')}<div><b>${Math.min(q, 999)}/${MIN_DAY.qs}</b><span>questions</span></div></div>
    <div class="md-item md-week"><b>${kept}/7</b><span>days kept this week</span></div>
  </section>`
}
function timeline(bs) {
  const m = minute(), { cur } = nowBlock(bs, m)
  return html`<section class="card tl"><h3>Today</h3><ol>${bs.filter((b) => b.kind !== 'sleep' || true).map((b) => {
    const isCur = cur && cur.id === b.id, past = toMin(b.end) <= m && toMin(b.end) > toMin(b.start)
    const study = ACTIONABLE.has(b.kind)
    return html`<li class="${isCur ? 'cur' : ''} ${past ? 'past' : ''} ${study ? 'study' : ''} ${b.done ? 'done' : ''}" data-key="${b.id}">
      <time>${t12(b.start)}</time><span class="tl-dot k-${b.kind}"></span>
      <span class="tl-t">${kindTitle[b.kind] || b.title}${b.kind === 'test' ? ' ' + b.title : ''}${b.chs && b.chs.length && study ? html`<small>${b.chs.map(chName).join(' · ')}</small>` : ''}</span>
      ${b.done ? html`<span class="tl-ok">${icon(I.check)}</span>` : ''}</li>`
  })}</ol></section>`
}
function rateBanner() {
  const s = S(), unk = needsRating(s, today())
  if (!unk.length) return ''
  return html`<section class="card rate"><h3>Quick check <span class="muted">taught, but how sure is he? ${unk.length > 3 ? `(${unk.length} left)` : ''}</span></h3>
    ${unk.slice(0, 3).map((c) => html`<div class="rate-row" data-key="r-${c.id}"><span>${subDot(c.sub)}${c.name}</span><div class="chips">${['weak', 'shaky', 'solid', 'strong'].map((st) => chip((STATUS.find((x) => x[0] === st))[1], 'rate', `data-ch="${c.id}" data-st="${st}"`))}</div></div>`)}
  </section>`
}
act('rate', (el) => logSession({ kind: 'rate', ch: el.dataset.ch, status: el.dataset.st }))

views.now = () => {
  const bs = todayPlan()
  return html`<div class="now-grid">
    <div class="col-main"><div class="dateline">${fmtDay(today(), { weekday: 'long', day: 'numeric', month: 'long' })}</div>${hero(bs)}${minDay()}${rateBanner()}</div>
    <div class="col-side">${journey()}${timeline(bs)}</div></div>`
}

act('skipBlock', (el) => { const key = el.dataset.key; markDone(key); toast('Skipped. It re-flows, nothing piles up.', () => update((s) => { delete s.days[today()].done[key] })) })
act('start', (el) => {
  const kind = el.dataset.kind, key = el.dataset.key, b = todayPlan().find((x) => x.kind + x.start === key) || {}
  const chs = b.chs || []
  ui.form = {}
  if (kind === 'fresh') ui.run = { type: 'drill', skill: b.skill || mathSkill(S(), today()).id, then: chs[0] ? { type: 'ladder', ch: chs[0], block: key } : null, block: null }
  else if (kind === 'deep') ui.run = { type: 'ladder', ch: chs[0], block: key }
  else if (kind === 'bio' || kind === 'examprep') ui.run = { type: 'block', kind, ch: chs[0] || null, block: key, mins: Math.max(15, toMin(b.end) - toMin(b.start)), t0: Date.now() }
  else if (kind === 'prime') ui.run = { type: 'prime', block: key, step: chs.length ? 0 : -1 }
  else if (kind === 'lockin') ui.run = { type: 'lockin', block: key, chs: (S().days[today()] || {}).coach ? (S().days[today()].coach).map((sub) => S().coachNow[sub]) : chs }
  else if (kind === 'timed') ui.run = { type: 'paceSetup', ch: chs[0], block: key }
  else if (kind === 'recall') ui.run = { type: 'review', block: key, limit: 40, then: b.retests && b.retests[0] ? { type: 'paceSetup', ch: b.retests[0], src: 'retest' } : null }
  else if (kind === 'mock') { ui.tab = 'practice'; ui.sub.practice = 'mocks'; markDone(key) }
  else if (kind === 'min') ui.run = { type: 'review', block: key, limit: MIN_DAY.cards, then: { type: 'drill', skill: mathSkill(S(), today()).id } }
  else if (kind === 'analysis') { ui.sheet = { id: 'testlog' }; markDone(key) }
  else if (kind === 'review') { ui.sheet = { id: 'week' }; markDone(key) }
  render()
})

// ---------- run: plain focus block (Biology read, exam prep) ----------
views['run:block'] = (r) => {
  const left = r.mins * 60 - (Date.now() - r.t0) / 1000, done = left <= 0
  return html`<div class="runwrap">
    ${runHead(r.kind === 'bio' ? 'Biology' : 'School exam prep', r.ch ? chName(r.ch) : '')}
    <div class="bigtimer ${done ? 'over' : ''}">${ring(1 - Math.max(0, left) / (r.mins * 60), 240, 10, 'r-block')}<div class="bt-num">${mmss(Math.abs(left))}</div><div class="bt-lab">${done ? 'over time' : 'left'}</div></div>
    ${r.kind === 'bio' ? html`<div class="card runnote"><b>NCERT, line by line.</b> Then close the book: 10 NCERT-line Qs from the module.</div>
      <div class="row center gap">Qs done ${raw(stepperHTML('qs', ui.form.qs || 0))}</div>` : ''}
    <div class="row center gap"><button class="btn primary big" data-act="blockDone">${icon(I.check)} Done</button></div>
  </div>`
}
const stepperHTML = (name, v) => `<div class="stepper"><button data-act="step" data-name="${name}" data-d="-1" data-min="0">−</button><b>${v}</b><button data-act="step" data-name="${name}" data-d="1">+</button></div>`
export const runHead = (title, sub) => html`<div class="runhead"><button class="iconbtn" data-act="endRun" aria-label="Close">${icon(I.x)}</button><div><h2>${title}</h2>${sub ? html`<div class="muted">${sub}</div>` : ''}</div></div>`
act('endRun', () => { ui.run = null; render() })
act('blockDone', () => {
  const r = ui.run
  if (r.kind === 'bio' && r.ch) logSession({ kind: 'read', ch: r.ch, qs: ui.form.qs || 0 }, { block: r.block })
  else { logSession({ kind: 'focus', qs: ui.form.qs || 0 }, { block: r.block }) }
  ui.run = null; render()
})

// ---------- run: pre-read ----------
views['run:prime'] = (r) => {
  const s = S(), d = s.days[today()] || {}, subs = d.coach || s.lastCoach
  const chs = subs.map((sub) => s.coachNow[sub])
  const qs = (d.prime || {})
  return html`<div class="runwrap narrow">
    ${runHead('Pre-read', '15 min. Skim, don’t study.')}
    <section class="card"><h3>Coaching today</h3><div class="chips">${Object.keys(SUBJECTS).map((sub) => chip(SUBJECTS[sub].name, 'coachSub', `data-sub="${sub}"`, subs.includes(sub)))}</div></section>
    ${chs.map((id, i) => html`<section class="card prime" data-key="p-${id}">
      <div class="row between"><h3>${subDot(CH[id].sub)}${chName(id)}</h3><button class="btn small ghost" data-act="sheet" data-id="coachPick" data-sub="${CH[id].sub}">Change</button></div>
      ${(ui.run.ai || {})[id] ? html`<ol class="steps">${ui.run.ai[id].look.map((x) => html`<li>${x}</li>`)}</ol>` : html`<ol class="steps"><li>Headings and bold terms</li><li>Every figure and its caption</li><li>The formulas, just look</li></ol>`}
      <div class="tools">${ncertUrl(id) ? html`<a class="tool" href="${ncertUrl(id)}" target="_blank" rel="noopener">${icon(I.chapters)}Open NCERT</a>` : html`<span class="tool dim">Coaching module</span>`}
        ${aiAvailable() ? html`<button class="tool" data-act="primeAI" data-ch="${id}">${icon(I.bolt)}${(ui.run.ai || {})[id] ? 'Again' : 'What to look for'}</button>` : ''}</div>
      <p class="muted small">Two questions you want answered in class. Optional: paper is fine.</p>
      <label class="q">Question 1<input data-in="primeQ" data-ch="${id}" data-i="0" value="${(qs[id] || [])[0] || ''}" placeholder="Something you don’t get yet" autocomplete="off"></label>
      <label class="q">Question 2<input data-in="primeQ" data-ch="${id}" data-i="1" value="${(qs[id] || [])[1] || ''}" placeholder="Write with Pencil or type" autocomplete="off"></label>
    </section>`)}
    <div class="row center"><button class="btn primary big" data-act="primeDone">${icon(I.check)} Ready for class</button></div>
  </div>`
}
act('primeAI', async (el) => {
  const id = el.dataset.ch; el.disabled = true
  try {
    const { data } = await ask('prime', { chapter: chName(id) })
    const r = ui.run; r.ai ||= {}; r.ai[id] = data
    update((s) => { const d = day(s); d.prime ||= {}; const q = (d.prime[id] ||= ['', '']); data.questions.forEach((x, i) => { if (!q[i]) q[i] = x }) })
  } catch (e) { toast(e.message) }
  render()
})
act('coachSub', (el) => update((s) => {
  const d = day(s), cur = d.coach || [...s.lastCoach], sub = el.dataset.sub
  d.coach = cur.includes(sub) ? cur.filter((x) => x !== sub) : [...cur, sub].slice(-2)
  if (d.coach.length) s.lastCoach = d.coach
}))
onInput('primeQ', (el) => update((s) => { const d = day(s); d.prime ||= {}; (d.prime[el.dataset.ch] ||= ['', ''])[+el.dataset.i] = el.value }))
act('primeDone', () => {
  const s = S(), d = s.days[today()] || {}, k = today()
  update((st) => {
    for (const [ch, qs] of Object.entries(d.prime || {})) for (const q of qs) if (q && q.trim()) st.doubts.push({ id: uid('dq'), date: k, sub: CH[ch].sub, ch, text: q.trim(), open: true })
    day(st).done[ui.run.block] = 1
  })
  logSession({ kind: 'prime', qs: 0 })
  ui.run = null; toast('Ask one of them in class.'); render()
})
views['sheet:coachPick'] = (sh) => {
  const s = S(), list = CHAPTERS.filter((c) => c.sub === sh.sub)
  return html`<h2>Coaching is on…</h2><div class="list">${list.map((c) => html`<button class="li ${s.coachNow[sh.sub] === c.id ? 'on' : ''}" data-act="coachSet" data-sub="${sh.sub}" data-ch="${c.id}"><span>${c.name}</span>${statusPill(c.id)}</button>`)}</div>`
}
act('coachSet', (el) => { update((s) => { const prev = s.coachNow[el.dataset.sub]; if (prev && prev !== el.dataset.ch) s.wasCoaching = [...new Set([...(s.wasCoaching || []), prev])]; s.coachNow[el.dataset.sub] = el.dataset.ch }); ui.sheet = null; render() })

// ---------- run: lock-in ----------
views['run:lockin'] = (r) => {
  const s = S(), k = today(), d = s.days[k] || {}, lk = d.lock || {}
  const chs = r.chs.filter(Boolean)
  const open = s.doubts.filter((q) => q.open && chs.includes(q.ch))
  return html`<div class="runwrap narrow">
    ${runHead('Lock-in', 'Today’s class, before anything else. 30 min.')}
    ${chs.map((id) => html`<section class="card" data-key="l-${id}">
      <h3>${subDot(CH[id].sub)}${chName(id)}</h3>
      <label class="q">3 lines from memory, book closed<textarea data-in="lockTxt" data-ch="${id}" data-v="${(lk[id] || {}).txt || ''}" rows="3" placeholder="Optional here: paper works. Plain words, book closed.">${(lk[id] || {}).txt || ''}</textarea></label>
      ${(lk[id] || {}).ai ? html`<div class="aicheck"><div><b>Got:</b> ${lk[id].ai.good}</div>${lk[id].ai.missing.length ? html`<div><b>Missed:</b> ${lk[id].ai.missing.join(' · ')}</div>` : ''}<div><b>Now on paper:</b> ${lk[id].ai.next}</div></div>` : ''}
      ${aiAvailable() && (lk[id] || {}).txt ? html`<button class="tool" data-act="lockAI" data-ch="${id}">${icon(I.bolt)}Check my lines</button>` : ''}
      <div class="row between wrap"><span class="muted">How clear is it?</span><div class="chips">${[['clear', 'Clear'], ['partly', 'Partly'], ['lost', 'Lost']].map(([v, l]) => chip(l, 'lockRate', `data-ch="${id}" data-v="${v}"`, (lk[id] || {}).rating === v))}</div></div>
    </section>`)}
    ${open.length ? html`<section class="card"><h3>Your pre-read questions</h3>${open.map((q) => html`<div class="row between" data-key="${q.id}"><span>${q.text}</span><div class="chips">${chip('Answered', 'doubt', `data-id="${q.id}" data-v="0"`)}${chip('Still open', 'doubt', `data-id="${q.id}" data-v="1"`)}</div></div>`)}</section>` : ''}
    <section class="card"><h3>5–8 direct questions on paper</h3><div class="row between"><span class="muted">From today’s module or NCERT examples</span>${raw(stepperHTML('qs', ui.form.qs ?? 0))}</div></section>
    <div class="row center"><button class="btn primary big" data-act="lockDone">${icon(I.check)} Locked in</button></div>
  </div>`
}
act('lockAI', async (el) => {
  const id = el.dataset.ch, txt = ((S().days[today()] || {}).lock || {})[id]?.txt || ''
  el.disabled = true
  try { const { data } = await ask('check', { chapter: chName(id), text: txt }); update((s) => { day(s).lock[id].ai = data }) } catch (e) { toast(e.message) }
  render()
})
onInput('lockTxt', (el) => update((s) => { const d = day(s); d.lock ||= {}; (d.lock[el.dataset.ch] ||= {}).txt = el.value }))
act('lockRate', (el) => update((s) => { const d = day(s); d.lock ||= {}; (d.lock[el.dataset.ch] ||= {}).rating = el.dataset.v }))
act('doubt', (el) => update((s) => { const q = s.doubts.find((x) => x.id === el.dataset.id); if (q) { q.open = el.dataset.v === '1'; q.answered = q.open ? null : today() } }))
act('lockDone', () => {
  const s = S(), lk = (s.days[today()] || {}).lock || {}, r = ui.run
  for (const ch of r.chs.filter(Boolean)) logSession({ kind: 'lockin', ch, rating: (lk[ch] || {}).rating || 'partly', qs: 0 })
  logSession({ kind: 'lockqs', qs: ui.form.qs || 0 }, { block: r.block })
  ui.run = null; render()
})

views.run = () => {
  const r = ui.run, v = views['run:' + r.type]
  return v ? v(r) : html`<div class="runwrap">${runHead('…')}</div>`
}
