/* Sketch pad for Apple Pencil (finger works too). Pressure sets the width; once the Pencil has touched the pad,
   fingers and palms are ignored on it (palm rejection). The host element carries data-own so re-renders skip it. */
const pads = new WeakMap()

export function mount(host, { bg = null } = {}) {
  if (pads.has(host)) return pads.get(host)
  const c = document.createElement('canvas'), ctx = c.getContext('2d')
  c.className = 'pad-canvas'; host.append(c)
  const strokes = []; let cur = null, penSeen = false, dpr = 1
  const ink = () => getComputedStyle(host).getPropertyValue('--ink').trim() || '#111'
  function size() {
    const r = host.getBoundingClientRect(); dpr = window.devicePixelRatio || 1
    c.width = Math.max(1, r.width * dpr); c.height = Math.max(1, r.height * dpr); c.style.width = r.width + 'px'; c.style.height = r.height + 'px'
    redraw()
  }
  function seg(p, q, col) {
    ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.lineWidth = (1.2 + 3.2 * (q.p ?? 0.5)) * dpr
    ctx.beginPath(); ctx.moveTo(p.x * dpr, p.y * dpr); ctx.lineTo(q.x * dpr, q.y * dpr); ctx.stroke()
  }
  function redraw() {
    ctx.clearRect(0, 0, c.width, c.height)
    const col = ink()
    for (const s of strokes) for (let i = 1; i < s.length; i++) seg(s[i - 1], s[i], col)
  }
  const pt = (e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, p: e.pointerType === 'pen' ? e.pressure || 0.5 : 0.5 } }
  c.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'pen') penSeen = true
    else if (penSeen && e.pointerType === 'touch') return   // palm / resting hand
    e.preventDefault(); c.setPointerCapture(e.pointerId)
    cur = [pt(e)]; strokes.push(cur)
  })
  c.addEventListener('pointermove', (e) => {
    if (!cur) return
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]
    for (const ev of evs) { const q = pt(ev); seg(cur[cur.length - 1], q, ink()); cur.push(q) }
  })
  const end = () => { cur = null; api.dirty = strokes.length > 0 }
  c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end)
  c.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false })   // no scroll / zoom while drawing
  new ResizeObserver(size).observe(host)
  const api = {
    dirty: false,
    undo() { strokes.pop(); api.dirty = strokes.length > 0; redraw() },
    clear() { strokes.length = 0; api.dirty = false; redraw() },
    empty: () => strokes.length === 0,
    /** PNG on a solid background (readable in both themes when shown later) */
    blob() {
      const o = document.createElement('canvas'); o.width = c.width; o.height = c.height
      const x = o.getContext('2d'); x.fillStyle = bg || '#ffffff'; x.fillRect(0, 0, o.width, o.height)
      for (const s of strokes) for (let i = 1; i < s.length; i++) { const p = s[i - 1], q = s[i]; x.strokeStyle = '#111'; x.lineCap = 'round'; x.lineWidth = (1.2 + 3.2 * (q.p ?? 0.5)) * dpr; x.beginPath(); x.moveTo(p.x * dpr, p.y * dpr); x.lineTo(q.x * dpr, q.y * dpr); x.stroke() }
      return new Promise((res) => o.toBlob(res, 'image/png'))
    },
  }
  size(); pads.set(host, api)
  return api
}
export const padOf = (host) => pads.get(host)
