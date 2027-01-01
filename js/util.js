/* Templating, DOM morph (re-renders keep focus, scroll and transitions), dates. No dependencies. */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c])
export const raw = (s) => ({ __html: s })
function val(v) {
  if (v == null || v === false || v === true) return ''
  if (Array.isArray(v)) return v.map(val).join('')
  if (typeof v === 'object' && '__html' in v) return v.__html
  return esc(v)
}
export function html(strings, ...vals) {
  let out = strings[0]
  for (let i = 0; i < vals.length; i++) out += val(vals[i]) + strings[i + 1]
  return raw(out)
}

// ---------- morph: a tiny DOM diff ----------
const keyOf = (n) => (n.nodeType === 1 ? n.getAttribute('data-key') : null)
const same = (a, b) => a.nodeType === b.nodeType && (a.nodeType !== 1 || (a.tagName === b.tagName && keyOf(a) === keyOf(b)))
function syncAttrs(a, b) {
  const aa = a.attributes, ba = b.attributes
  for (let i = aa.length - 1; i >= 0; i--) { const n = aa[i].name; if (!b.hasAttribute(n)) a.removeAttribute(n) }
  for (let i = 0; i < ba.length; i++) { const { name, value } = ba[i]; if (a.getAttribute(name) !== value) a.setAttribute(name, value) }
}
function morphNode(a, b) {
  if (a.nodeType === 3 || a.nodeType === 8) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return }
  if (a.hasAttribute('data-own')) return   // owned by JS (sketch canvas, live diagram)
  const tag = a.tagName
  if (tag === 'INPUT') {
    const oldV = a.getAttribute('value'), newV = b.getAttribute('value'), oldC = a.hasAttribute('checked'), newC = b.hasAttribute('checked')
    syncAttrs(a, b)
    if (oldV !== newV && document.activeElement !== a) a.value = newV ?? ''
    if (oldC !== newC) a.checked = newC
    return
  }
  if (tag === 'TEXTAREA') {
    const oldT = a.getAttribute('data-v'), newT = b.getAttribute('data-v')
    syncAttrs(a, b)
    if (oldT !== newT && document.activeElement !== a) a.value = b.value
    return
  }
  syncAttrs(a, b)
  morphChildren(a, b)
}
function morphChildren(from, to) {
  const toKids = [...to.childNodes]
  const keyed = new Map()
  for (const n of from.childNodes) { const k = keyOf(n); if (k) keyed.set(k, n) }
  let i = 0
  for (const tn of toKids) {
    const cur = from.childNodes[i] || null
    const k = keyOf(tn)
    let match = null
    if (k) { match = keyed.get(k) || null; if (match) keyed.delete(k) }
    else if (cur && !keyOf(cur) && same(cur, tn)) match = cur
    if (match) { if (match !== cur) from.insertBefore(match, cur); morphNode(match, tn) }
    else from.insertBefore(tn, cur)
    i++
  }
  while (from.childNodes.length > i) from.removeChild(from.lastChild)
}
export function morph(el, markup) {
  const tpl = document.createElement('template')
  tpl.innerHTML = typeof markup === 'string' ? markup : markup.__html
  morphChildren(el, tpl.content)
}

// ---------- dates (local time; the student is in IST) ----------
const pad = (n) => String(n).padStart(2, '0')
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dayKey(d) }
export const diffDays = (a, b) => Math.round((parseKey(a) - parseKey(b)) / 864e5)
export const weekday = (k) => parseKey(k).getDay()   // 0 = Sunday
export const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
export const toTime = (m) => `${pad(Math.floor(((m % 1440) + 1440) % 1440 / 60))}:${pad(((m % 60) + 60) % 60)}`
export const nowMin = (d = new Date()) => d.getHours() * 60 + d.getMinutes()
export const fmtDay = (k, o = { weekday: 'short', day: 'numeric', month: 'short' }) => parseKey(k).toLocaleDateString('en-IN', o)
export const fmt12 = (t) => { const m = toMin(t), h = Math.floor(m / 60) % 24; return `${((h + 11) % 12) + 1}:${pad(m % 60)} ${h < 12 ? 'AM' : 'PM'}` }
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
export const uid = (p = 'x') => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
