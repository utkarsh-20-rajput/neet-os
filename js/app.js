/* Boot: load state, wire events, mount Pencil pads and stored drawings after each render, offline cache. */
import * as store from './store.js'
import { render, wire, mounts, ui } from './core.js'
import { mount } from './sketch.js'
import { registerDrills } from './drills.js'
import { CHGEN2, CHDRILLS2 } from './drills2.js'
registerDrills(CHGEN2, CHDRILLS2)
import './views-now.js'
import './views-practice.js'
import './views-recall.js'
import './views-chapters.js'
import './views-settings.js'
import './views-tools.js'
import './views-mock.js'

store.load()
// test hooks (?day=2027-01-11&min=1270): see a given day/time without touching the clock
const q = new URLSearchParams(location.search)
if (q.get('day')) ui.debugDay = q.get('day')
if (q.get('min')) ui.debugMin = +q.get('min')
if (q.get('tab')) ui.tab = q.get('tab')

const urls = new Map()
mounts.push((root) => {
  root.querySelectorAll('[data-pad]').forEach((el) => mount(el))
  root.querySelectorAll('img[data-sketch]:not([src])').forEach(async (img) => {
    const id = img.dataset.sketch
    if (!urls.has(id)) { const b = await store.getSketch(id); if (b) urls.set(id, URL.createObjectURL(b)) }
    if (urls.has(id)) img.src = urls.get(id)
  })
})
// keep the screen awake during a timed run (Safari 16.4+)
let lock = null
mounts.push(async () => {
  try {
    if (ui.run && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null }) }
    else if (!ui.run && lock) { lock.release(); lock = null }
  } catch { lock = null }
})
wire()
render()
import('./log.js').then((m) => m.unlockDecks())
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js')
