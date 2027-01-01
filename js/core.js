/* UI core: view/action registry, one render loop (morph), shared components. Views live in views-*.js. */
import { html, raw, morph, dayKey, nowMin, fmt12 } from './util.js'
import * as store from './store.js'
import { SUBJECTS, CH, STATUS } from './data.js'
import { chStatus } from './engine.js'

export const views = {}, acts = {}, inputs = {}, mounts = []
export const ui = { tab: 'now', sheet: null, run: null, toast: null, sub: {} }
export const S = () => store.get()
export const today = () => (ui.debugDay || dayKey())
export const minute = () => (ui.debugMin ?? nowMin())

let queued = false
export function render() {
  if (queued) return; queued = true
  requestAnimationFrame(() => {
    queued = false
    const root = document.getElementById('app')
    morph(root, shell())
    for (const m of mounts) m(root)
  })
}
export function act(name, fn) { acts[name] = fn }
export function onInput(name, fn) { inputs[name] = fn }
export function toast(text, undo) {
  ui.toast = { text, undo, id: Date.now() }; render()
  const id = ui.toast.id; setTimeout(() => { if (ui.toast && ui.toast.id === id) { ui.toast = null; render() } }, undo ? 5000 : 2600)
}
export const update = (fn) => { store.set(fn); render() }

// ---------- components ----------
export const icon = (d, cls = '') => raw(`<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`)
export const I = {
  now: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  practice: '<path d="M4 20h16"/><path d="M6 16l4-9 4 6 4-8"/>',
  recall: '<rect x="4" y="5" width="13" height="15" rx="3"/><path d="M8 3h10a2 2 0 0 1 2 2v12"/>',
  chapters: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  play: '<path d="M8 5.5v13l11-6.5z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  down: '<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>',
  up: '<path d="M12 20V8M6 13l6-6 6 6M5 4h14"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
}
export const chip = (label, act, attrs = '', on = false) => html`<button class="chip ${on ? 'on' : ''}" data-act="${act}" ${raw(attrs)}>${label}</button>`
export const subDot = (sub) => html`<span class="sdot s-${sub}"></span>`
export const chName = (id) => (CH[id] ? CH[id].name : id)
export const statusPill = (id) => { const st = chStatus(S(), id); const lab = (STATUS.find((x) => x[0] === st) || ['', 'Rate it'])[1]; return html`<span class="pill st-${st}">${lab}</span>` }
export const seg = (items, cur, act) => html`<div class="seg" role="tablist">${items.map(([id, label]) => html`<button role="tab" class="${cur === id ? 'on' : ''}" data-act="${act}" data-id="${id}">${label}</button>`)}</div>`
export const stepper = (name, v, min = 0, max = 99) => html`<div class="stepper"><button data-act="step" data-name="${name}" data-d="-1" data-min="${min}" ${v <= min ? 'disabled' : ''}>−</button><b>${v}</b><button data-act="step" data-name="${name}" data-d="1" data-max="${max}" ${v >= max ? 'disabled' : ''}>+</button></div>`
export function ring(frac, size = 44, stroke = 5, cls = '') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac))
  return raw(`<svg class="ring ${cls}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg" stroke-width="${stroke}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-width="${stroke}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - f)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`)
}
export const mmss = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`
export const t12 = fmt12
export const subName = (sub) => SUBJECTS[sub].name

// ---------- shell ----------
const TABS = [['now', 'Now', I.now], ['practice', 'Practice', I.practice], ['recall', 'Recall', I.recall], ['chapters', 'Chapters', I.chapters]]
function shell() {
  if (ui.run) return html`<main class="run">${views.run()}</main>${overlay()}`
  return html`
    <header class="top">
      <nav class="tabs" role="tablist">${TABS.map(([id, label, d]) => html`<button role="tab" class="${ui.tab === id ? 'on' : ''}" data-act="tab" data-id="${id}">${icon(d)}<span>${label}</span></button>`)}</nav>
      <button class="iconbtn gear" data-act="sheet" data-id="settings" aria-label="Settings">${icon(I.gear)}</button>
    </header>
    <main class="page" data-key="page-${ui.tab}">${views[ui.tab] ? views[ui.tab]() : ''}</main>
    ${overlay()}`
}
function overlay() {
  return html`${ui.sheet ? html`<div class="scrim" data-act="closeSheet"></div><section class="sheet" data-key="sheet-${ui.sheet.id}" role="dialog">${views['sheet:' + ui.sheet.id] ? views['sheet:' + ui.sheet.id](ui.sheet) : ''}</section>` : ''}
    ${ui.toast ? html`<div class="toast" data-key="toast-${ui.toast.id}">${ui.toast.text}${ui.toast.undo ? html`<button data-act="undo">Undo</button>` : ''}</div>` : ''}`
}
act('tab', (el) => { ui.tab = el.dataset.id; window.scrollTo({ top: 0 }); render() })
act('sheet', (el) => { ui.sheet = { id: el.dataset.id, ...el.dataset }; render() })
act('closeSheet', () => { ui.sheet = null; render() })
act('undo', () => { const u = ui.toast && ui.toast.undo; ui.toast = null; if (u) u(); render() })
act('step', (el) => {
  const k = el.dataset.name, d = +el.dataset.d, v = (ui.form[k] || 0) + d
  if ((el.dataset.min !== undefined && v < +el.dataset.min) || (el.dataset.max !== undefined && v > +el.dataset.max)) return
  ui.form[k] = v; render()
})
ui.form = {}
export const when = (min) => t12(`${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`)

// ---------- events ----------
export function wire() {
  const root = document.getElementById('app')
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return
    const f = acts[el.dataset.act]; if (f) { e.preventDefault(); f(el, e) }
  })
  const inp = (e) => { const el = e.target.closest('[data-in]'); if (el && inputs[el.dataset.in]) inputs[el.dataset.in](el, e) }
  root.addEventListener('input', inp); root.addEventListener('change', inp)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render() })
  setInterval(() => { if (ui.run && ui.run.tick) ui.run.tick(); render() }, 1000)
}
