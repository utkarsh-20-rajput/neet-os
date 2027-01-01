/* Calendar file: the next N days' key blocks as events with an alert at the start, so the iPad's own Calendar
   rings even with the app closed (a web app can't schedule notifications on iPadOS without a server).
   Pure: build(state, fromDay, days) -> ICS text (tests/ics.test.js). */
import { plan } from './engine.js'
import { CH } from './data.js'
import { addDays } from './util.js'

const RING = { fresh: 'Fresh brain', prime: 'Pre-read', lockin: 'Lock-in', test: 'Aakash test', min: 'Minimum day' }
const stamp = (k, t) => `${k.replace(/-/g, '')}T${t.replace(':', '')}00`
const fold = (line) => { const out = []; let s = line; while (s.length > 74) { out.push(s.slice(0, 74)); s = ' ' + s.slice(74) } out.push(s); return out.join('\r\n') }
const txt = (s) => s.replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n')

export function build(s, from, days = 56) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NEET OS//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:NEET OS',
    'BEGIN:VTIMEZONE', 'TZID:Asia/Kolkata', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0530', 'TZOFFSETTO:+0530', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE']
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  for (let i = 0; i < days; i++) {
    const k = addDays(from, i)
    for (const b of plan(s, k)) {
      if (!RING[b.kind]) continue
      const what = b.kind === 'test' ? b.title : RING[b.kind]
      const chs = b.kind === 'prime' || b.kind === 'lockin' ? '' : (b.chs || []).map((id) => CH[id].name).join(', ')
      L.push('BEGIN:VEVENT', `UID:neetos-${k}-${b.kind}-${b.start.replace(':', '')}@neet-os`, `DTSTAMP:${now}`,
        `DTSTART;TZID=Asia/Kolkata:${stamp(k, b.start)}`, `DTEND;TZID=Asia/Kolkata:${stamp(b.end < b.start ? addDays(k, 1) : k, b.end)}`,
        fold(`SUMMARY:${txt(what)}${chs ? txt(' · ' + chs) : ''}`), fold(`DESCRIPTION:${txt('Open NEET OS. ' + (b.detail || ''))}`),
        'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${txt(what)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT')
    }
  }
  L.push('END:VCALENDAR')
  return L.join('\r\n') + '\r\n'
}
