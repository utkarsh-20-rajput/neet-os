/* Persistence: the state in localStorage (small, synchronous), drawings in IndexedDB (PNG blobs).
   Installed to the Home Screen, Safari keeps this storage; navigator.storage.persist() asks it to never evict.
   Backup = one JSON file (state + drawings as data URLs) saved to Files. */
import { freshState, migrate } from './state.js'
import { dayKey } from './util.js'

const KEY = 'neetos.state.v1'
let state = null, saveT = 0

export function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) state = migrate(JSON.parse(raw)) } catch { state = null }
  if (!state) state = freshState(dayKey())
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {})
  return state
}
export const get = () => state
export function save(now = false) {
  clearTimeout(saveT)
  const w = () => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) { console.warn('save failed', e) } }
  if (now) w(); else saveT = setTimeout(w, 250)
}
/** change the state in place and save */
export function set(fn) { fn(state); save() }
export function replace(s) { state = migrate(s); save(true) }

// ---------- drawings ----------
let dbp = null
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open('neetos', 2)
    r.onupgradeneeded = () => { const d = r.result; for (const n of ['sketch', 'packs']) if (!d.objectStoreNames.contains(n)) d.createObjectStore(n) }
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error)
  })
  return dbp
}
const tx = async (mode, f, store = 'sketch') => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(store, mode); const r = f(t.objectStore(store)); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error) }) }
export const putPack = (p) => tx('readwrite', (s) => s.put(p, p.id), 'packs')
export const delPack = (id) => tx('readwrite', (s) => s.delete(id), 'packs')
export const allPacks = () => tx('readonly', (s) => s.getAll(), 'packs')
export const putSketch = (id, blob) => tx('readwrite', (s) => s.put(blob, id))
export const getSketch = (id) => tx('readonly', (s) => s.get(id))
export const delSketch = (id) => tx('readwrite', (s) => s.delete(id))
const allSketches = () => tx('readonly', (s) => s.getAllKeys()).then(async (keys) => Promise.all((keys || []).map(async (k) => [k, await getSketch(k)])))
const toDataURL = (b) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b) })

// ---------- backup ----------
export async function exportBackup() {
  const sketches = {}
  for (const [k, b] of await allSketches()) if (b) sketches[k] = await toDataURL(b)
  const blob = new Blob([JSON.stringify({ app: 'neet-os', at: new Date().toISOString(), state, sketches })], { type: 'application/json' })
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `NEET-OS-backup-${dayKey()}.json` })
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  set((s) => { s.lastBackup = dayKey() })
}
export async function importBackup(file) {
  const j = JSON.parse(await file.text())
  if (j.app === 'neet-os-setup') {   // one-time personal setup (starting scores), kept out of the public code
    set((s) => { if (j.baseline) s.settings.baseline = j.baseline; if (j.coachNow) Object.assign(s.coachNow, j.coachNow) })
    return 'setup'
  }
  if (j.app !== 'neet-os' || !j.state || !j.state.settings) throw new Error('Not a NEET OS backup')
  for (const [k, u] of Object.entries(j.sketches || {})) await putSketch(k, await (await fetch(u)).blob())
  replace(j.state)
}
