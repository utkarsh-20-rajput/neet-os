/* Settings (a sheet): the fixed day, exam/off days, OMR, calendar alerts, iPad Focus setup, backup. Plus the
   weekly review sheet. */
import { html, addDays, fmtDay, dayKey } from './util.js'
import { views, act, onInput, ui, S, render, update, today, icon, I, chip, toast } from './core.js'
import { build as buildICS } from './ics.js'
import { exportBackup, importBackup } from './store.js'
import { weekKept } from './engine.js'
import { CH } from './data.js'
import { aiConf, setKey, setLocal, loadLocal, localState, LOCAL_MODELS } from './ai.js'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const time = (label, path, v) => html`<label class="trow"><span>${label}</span><input type="time" value="${v}" data-in="setTime" data-path="${path}"></label>`
const get = (o, path) => path.split('.').reduce((a, k) => a[k], o)
function setPath(o, path, v) { const ks = path.split('.'); const last = ks.pop(); ks.reduce((a, k) => a[k], o)[last] = v }

views['sheet:settings'] = () => {
  const st = S().settings, sec = ui.sub.settings || 'day'
  return html`<div class="row between"><h2>Settings</h2><button class="iconbtn" data-act="closeSheet">${icon(I.x)}</button></div>
    <div class="seg">${[['day', 'Day'], ['dates', 'Dates'], ['alerts', 'Alerts + Focus'], ['ai', 'AI'], ['data', 'Backup']].map(([id, l]) => html`<button class="${sec === id ? 'on' : ''}" data-act="setSec" data-id="${id}">${l}</button>`)}</div>
    ${sec === 'day' ? html`
      <div class="group"><h3>Sleep</h3>${time('Wake', 'wake', st.wake)}${time('Lights out', 'sleep', st.sleep)}<p class="muted small">${sleepNote(st)}</p></div>
      <div class="group"><h3>School</h3>${time('Summer start', 'school.summer.0', st.school.summer[0])}${time('Summer end', 'school.summer.1', st.school.summer[1])}
        ${time('Winter start', 'school.winter.0', st.school.winter[0])}${time('Winter end', 'school.winter.1', st.school.winter[1])}
        <div class="trow"><span>School days</span><span class="chips">${DAYS.map((d, i) => chip(d, 'togDay', `data-path="school.days" data-d="${i}"`, st.school.days.includes(i)))}</span></div>
        <div class="trow"><span>Winter timings in</span><span class="chips">${['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'].map((m, i) => { const n = [10, 11, 12, 1, 2, 3, 4][i]; return chip(m, 'togMonth', `data-m="${n}"`, st.winterMonths.includes(n)) })}</span></div></div>
      <div class="group"><h3>Coaching</h3>${time('Starts', 'coaching.start', st.coaching.start)}${time('Ends', 'coaching.end', st.coaching.end)}
        <div class="trow"><span>Days</span><span class="chips">${DAYS.map((d, i) => chip(d, 'togDay', `data-path="coaching.days" data-d="${i}"`, st.coaching.days.includes(i)))}</span></div></div>
      <div class="group"><h3>Evening</h3>${time('Dinner', 'dinner.0', st.dinner[0])}${time('Stroll', 'stroll.0', st.stroll[0])}${time('Stroll ends', 'stroll.1', st.stroll[1])}</div>` : ''}
    ${sec === 'dates' ? datesSec(st) : ''}
    ${sec === 'alerts' ? html`
      <div class="group"><h3>Calendar alerts</h3><p class="muted">A web app can’t ring on its own. This adds the next 8 weeks of Fresh brain, Pre-read and Lock-in to the iPad’s Calendar, each with an alert. Redo it after changing times.</p>
        <button class="btn primary" data-act="ics">${icon(I.cal)} Add to Calendar</button></div>
      <div class="group"><h3>WhatsApp off while studying</h3><ol class="steps small">
        <li>Settings › Focus › + › Custom › name it <b>Study</b>.</li><li>Allowed notifications: People = family only. Apps = none.</li>
        <li>Add a schedule: 21:00–22:45 every day, and the morning block.</li><li>Screen Time › App Limits › WhatsApp: 30 min a day, on a passcode someone else holds.</li></ol></div>
      <div class="group"><h3>Exam mode</h3><div class="trow"><span>Batch OMR bubbling in timed sets</span><span class="chips">${chip(st.omr ? 'On' : 'Off', 'togOmr', '', st.omr)}</span></div>
        <p class="muted small">NEET is pen and paper so far. If NTA moves to computer-based, turn this off.</p></div>` : ''}
    ${sec === 'ai' ? aiSec() : ''}
    ${sec === 'data' ? html`
      <div class="group"><h3>Backup</h3><p class="muted">Everything lives on this iPad only. Save a backup to Files every week.${S().lastBackup ? ` Last: ${fmtDay(S().lastBackup)}.` : ''}</p>
        <div class="row gap"><button class="btn primary" data-act="backup">${icon(I.down)} Save backup</button><label class="btn ghost">${icon(I.up)} Restore or setup file<input type="file" accept="application/json,.json" data-in="restore" hidden></label></div></div>` : ''}`
}
const sleepNote = (st) => {
  const [wh, wm] = st.wake.split(':').map(Number), [sh, sm] = st.sleep.split(':').map(Number)
  const h = ((wh * 60 + wm - (sh * 60 + sm) + 1440) % 1440) / 60
  return `${h.toFixed(1)} h of sleep. ${h < 7 ? 'Below 7 h, memory from the day doesn’t stick.' : 'Teens do best on 8; 7 is the floor.'}`
}
act('setSec', (el) => { ui.sub.settings = el.dataset.id; render() })
onInput('setTime', (el) => { if (el.value) update((s) => setPath(s.settings, el.dataset.path, el.value)) })
act('togDay', (el) => update((s) => { const a = get(s.settings, el.dataset.path), d = +el.dataset.d; const i = a.indexOf(d); if (i >= 0) a.splice(i, 1); else a.push(d) }))
act('togMonth', (el) => update((s) => { const a = s.settings.winterMonths, m = +el.dataset.m, i = a.indexOf(m); if (i >= 0) a.splice(i, 1); else a.push(m) }))
act('togOmr', () => update((s) => { s.settings.omr = !s.settings.omr }))

function datesSec(st) {
  const off = Object.entries(st.offDays).filter(([d]) => d >= today()).sort()
  return html`<div class="group"><h3>School exams</h3><p class="muted small">School comes first on these days; NEET keeps a minimum day.</p>
      ${st.schoolExams.map((r, i) => html`<div class="trow"><span>${fmtDay(r.from)} – ${fmtDay(r.to)}</span><button class="btn small ghost" data-act="rmExam" data-i="${i}">Remove</button></div>`)}
      <div class="trow"><input type="date" data-in="exF" value="${ui.form.exF || ''}"><input type="date" data-in="exT" value="${ui.form.exT || ''}"><button class="btn small primary" data-act="addExam">Add</button></div></div>
    <div class="group"><h3>Days off</h3><p class="muted small">Travel, sick, a wedding. The plan just slides.</p>
      ${off.map(([d, l]) => html`<div class="trow"><span>${fmtDay(d)} · ${l}</span><button class="btn small ghost" data-act="rmOff" data-d="${d}">Remove</button></div>`)}
      <div class="trow"><input type="date" data-in="offD" value="${ui.form.offD || ''}"><span class="chips">${['Sick', 'Travel', 'Family'].map((l) => chip(l, 'addOff', `data-l="${l}"`))}</span></div>
      <div class="trow"><span>Today</span><span class="chips">${chip('Off today', 'offToday')}</span></div></div>`
}
onInput('exF', (el) => { ui.form.exF = el.value }); onInput('exT', (el) => { ui.form.exT = el.value }); onInput('offD', (el) => { ui.form.offD = el.value })
act('addExam', () => { const f = ui.form; if (!f.exF) return; update((s) => { s.settings.schoolExams.push({ from: f.exF, to: f.exT && f.exT >= f.exF ? f.exT : f.exF }) }); ui.form.exF = ui.form.exT = '' })
act('rmExam', (el) => update((s) => { s.settings.schoolExams.splice(+el.dataset.i, 1) }))
act('addOff', (el) => { const d = ui.form.offD; if (!d) return toast('Pick a date first'); update((s) => { s.settings.offDays[d] = el.dataset.l }) })
act('offToday', () => { update((s) => { s.settings.offDays[today()] = 'Off' }); toast('Minimum day today: 10 cards + 10 Qs.') })
act('rmOff', (el) => update((s) => { delete s.settings.offDays[el.dataset.d] }))

act('ics', () => {
  const txt = buildICS(S(), today(), 56)
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })), download: 'NEET-OS-alerts.ics' })
  document.body.append(a); a.click(); a.remove()
  toast('Open the file, then “Add All”.')
})
act('backup', () => exportBackup().then(() => toast('Saved to Files › Downloads')))
onInput('restore', async (el) => {
  const f = el.files && el.files[0]; if (!f) return
  try { const k = await importBackup(f); toast(k === 'setup' ? 'Setup applied' : 'Restored'); ui.sheet = null; render() } catch (e) { toast(e.message || 'Not a backup file') }
})

// ---------- weekly review ----------
views['sheet:week'] = () => {
  const s = S(), k = today(), from = addDays(k, -6), ses = s.sessions.filter((x) => x.date >= from)
  const sum = (f) => ses.reduce((a, x) => a + (f(x) || 0), 0)
  const qs = Object.entries(s.days).filter(([d]) => d >= from).reduce((a, [, d]) => a + (d.qs || 0), 0)
  const cards = Object.entries(s.days).filter(([d]) => d >= from).reduce((a, [, d]) => a + (d.cards || 0), 0)
  const moved = ses.filter((x) => x.ch && ['set', 'read', 'lockin'].includes(x.kind)).map((x) => x.ch).filter((v, i, a) => a.indexOf(v) === i)
  return html`<div class="row between"><h2>This week</h2><button class="iconbtn" data-act="closeSheet">${icon(I.x)}</button></div>
    <div class="stats card"><div><b>${weekKept(s, k)}/7</b><span>days kept</span></div><div><b>${qs}</b><span>questions</span></div><div><b>${cards}</b><span>cards</span></div><div><b>${sum((x) => x.solo)}</b><span>solo solves</span></div></div>
    ${moved.length ? html`<p class="muted">Worked on: ${moved.map((id) => CH[id].name).join(', ')}</p>` : ''}
    <label class="q">One thing to change next week<input data-in="weekNote" value="${(s.days[k] || {}).weekNote || ''}" placeholder="Be specific: when, what"></label>`
}
onInput('weekNote', (el) => update((s) => { (s.days[today()] ||= { cards: 0, qs: 0, done: {} }).weekNote = el.value }))

// ---------- AI ----------
function aiSec() {
  const c = aiConf()
  return html`<div class="group"><h3>Gemini (online)</h3><p class="muted small">Free key: aistudio.google.com › Get API key. It stays on this iPad. Photos you snap go to Google to be read.</p>
      <div class="trow"><input type="password" autocomplete="off" placeholder="${c.key ? 'Key saved · paste to replace' : 'Paste the key'}" data-in="aiKey"><button class="btn small primary" data-act="aiKeySave">Save</button></div>
      ${c.model ? html`<p class="muted small">Using ${c.model.replace('models/', '')}</p>` : ''}</div>
    <div class="group"><h3>On-device (offline, and when Gemini runs out)</h3><p class="muted small">A small model that runs in Safari. Text only: hints, checks, explanations. Downloads once over Wi-Fi.</p>
      <div class="chips">${[['', 'Off'], ['lite', 'Lite · 0.7 GB'], ['std', 'Standard · 1.6 GB']].map(([v, l]) => chip(l, 'aiLocal', `data-v="${v}"`, (c.local || '') === v))}</div>
      ${c.local ? html`<div class="trow"><span>${localState.ready ? 'Ready' : localState.text ? localState.text.slice(0, 60) : 'Not downloaded yet'}</span>${localState.ready ? '' : html`<button class="btn small primary" data-act="aiLocalLoad">Download now</button>`}</div>` : ''}</div>`
}
onInput('aiKey', (el) => { ui.form.aiKey = el.value })
act('aiKeySave', () => { setKey(ui.form.aiKey || ''); ui.form.aiKey = ''; toast(aiConf().key ? 'Key saved' : 'Key removed') })
act('aiLocal', (el) => { setLocal(el.dataset.v || null); render() })
act('aiLocalLoad', async () => {
  toast('Downloading… keep the app open')
  try { await loadLocal(() => render()); toast('Offline AI ready') } catch (e) { toast(e.message || 'Could not load') }
  render()
})
