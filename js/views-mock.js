/* Mocks: full papers from imported packs in an NTA-style computer test, the analysis at the end, and PYQs by
   chapter. Results feed chapter statuses (pyq step), the score trend and the mistake cards. */
import { html, raw, uid, fmtDay } from './util.js'
import { views, act, onInput, ui, S, render, update, today, icon, I, chip, seg, chName, subDot, ring, mmss, toast } from './core.js'
import { SUBJECTS, CH, CHAPTERS } from './data.js'
import { analyse, byChapter, demand, validPack, isRight, paperQs, pool, buildMock, freshLeft, qkey } from './mocks.js'
import { phaseOn, taughtSet, chStatus } from './engine.js'
import { putPack, delPack, allPacks } from './store.js'
import { logSession } from './log.js'
import { runHead } from './views-now.js'
import { guessEV, targetOn } from './coach.js'

let PACKS = null
export async function packs() { if (!PACKS) PACKS = (await allPacks()) || []; return PACKS }
packs().then(() => render())
export const packsNow = () => PACKS || []
const papersNow = () => packsNow().filter((p) => p.kind !== 'bank')

// built mocks: until Boards, only what he has been taught (a part test, like Aakash's); from Boards on, everything
const scopeAll = () => ui.mockAll ?? ['boards', 'final'].includes(phaseOn(today()).id)
const scopeSet = () => (scopeAll() ? null : taughtSet(S(), today()))
views['practice:mocks'] = () => {
  const ps = papersNow(), banks = packsNow().filter((p) => p.kind === 'bank'), s = S(), dem = demand(packsNow())
  const top = Object.entries(dem).sort((a, b) => b[1] - a[1]).slice(0, 12)
  const sc = scopeSet(), inPool = pool(ps).filter((q) => !sc || sc.has(q.ch)).length, fresh = freshLeft(ps, s.pyqSeen, sc)
  return html`${ps.length ? html`<section class="card"><div class="row between wrap"><h3>New mock <span class="muted">from ${ps.length} real papers</span></h3>${seg([['taught', 'Taught so far'], ['all', 'Whole syllabus']], scopeAll() ? 'all' : 'taught', 'mockScope')}</div>
      <p class="muted small">NEET pattern, new questions first · ${fresh} of ${inPool} not done yet${sc ? ` · ${sc.size} chapters taught` : ''}</p>
      <div class="row gap wrap"><button class="btn primary" data-act="mockBuild" data-size="180">${icon(I.play)} Full · 180 Qs · 3 h</button><button class="btn ghost" data-act="mockBuild" data-size="90">Half · 90 Qs · 90 min</button><button class="btn ghost" data-act="mockBuild" data-size="45">Quick · 45 Qs · 45 min</button></div></section>` : ''}
    <section class="card"><div class="row between wrap"><h3>Past papers <span class="muted">+4 / −1</span></h3>
      <label class="btn small ghost">${icon(I.down)}Add a paper pack<input type="file" accept=".json,application/json" data-in="packImport" hidden></label></div>
    ${ps.length ? html`<div class="list">${ps.slice().sort((a, b) => (b.year || 0) - (a.year || 0) || String(a.id).localeCompare(b.id)).slice(0, ui.allPapers ? 99 : 5).map((p) => { const best = s.mocks.filter((m) => m.pack === p.id).sort((a, b) => b.score - a.score)[0]; return html`<div class="li" data-key="${p.id}"><span><b>${p.name}</b><small>${paperQs(p).length} questions${p.qs.length > paperQs(p).length ? ` (${p.qs.length - paperQs(p).length} off-syllabus left out)` : ''}${best ? ` · best ${best.score}/${best.max || 720}` : ''}</small></span>
      <span class="row gap"><button class="btn small primary" data-act="cbtGo" data-id="${p.id}">${icon(I.play)} Start</button><button class="btn small ghost" data-act="packDel" data-id="${p.id}">Remove</button></span></div>` })}</div>${ps.length > 5 && !ui.allPapers ? html`<button class="btn small ghost" data-act="allPapers">All ${ps.length} papers</button>` : ''}${banks.length ? html`<p class="muted small">Chapter practice also uses ${banks.map((b) => `${b.name} (${b.qs.length})`).join(', ')}.</p>` : ''}`
      : html`<p class="muted">No papers yet. Packs of real NEET papers come as a file: open it here once.</p>`}
    <div class="row between wrap"><span class="muted small">Aakash test booklet or any paper on paper?</span><button class="btn small ghost" data-act="mockStart">3-hour clock + OMR</button></div></section>
    ${s.mocks.length ? html`<section class="card"><h3>Past mocks</h3><div class="list">${s.mocks.slice().reverse().map((m) => html`<button class="li" data-act="mockOpen" data-id="${m.id}"><span><b>${m.score}/${m.max || 720}</b> · ${m.name}<small>${fmtDay(m.date)} · target then ${targetOn(m.date)}</small></span>${icon(I.chev)}</button>`)}</div></section>` : ''}
    ${top.length ? html`<section class="card"><h3>PYQs by chapter <span class="muted">most asked first</span></h3><div class="chips">${top.map(([ch, n]) => chip(`${chName(ch)} · ${n}`, 'pyqGo', `data-ch="${ch}"`))}</div></section>` : ''}`
}
onInput('packImport', async (el) => {
  const f = el.files && el.files[0]; if (!f) return
  try {
    const j = JSON.parse(await f.text())
    // one file can carry everything: { app: 'neet-os-bundle', setup: { baseline }, packs: [...] }, or a single pack
    const list = j.app === 'neet-os-bundle' ? j.packs || [] : [j]
    for (const p of list) { const bad = validPack(p); if (bad) throw new Error(`${p.name || p.id || 'Pack'}: ${bad}`) }
    for (const p of list) await putPack(p)
    if (j.app === 'neet-os-bundle' && j.setup) update((s) => { if (j.setup.baseline) s.settings.baseline = j.setup.baseline })
    PACKS = null; await packs()
    toast(`${list.length} paper${list.length === 1 ? '' : 's'} added${j.setup ? ' + your setup' : ''}`)
  } catch (e) { toast(e.message || 'Could not read that file') }
  render()
})
act('allPapers', () => { ui.allPapers = true; render() })
act('mockScope', (el) => { ui.mockAll = el.dataset.id === 'all'; render() })
act('mockBuild', (el) => {
  const s = S(), size = +el.dataset.size, sc = scopeSet()
  const weak = CHAPTERS.filter((c) => ['weak', 'left'].includes(chStatus(s, c.id))).map((c) => c.id)
  const qs = buildMock(packsNow(), { size, scope: sc, seen: s.pyqSeen, weak })
  if (qs.length < 10) return toast('Too few questions for the chapters taught so far')
  const name = `Mock ${s.mocks.filter((m) => m.refs).length + 1} · ${qs.length} Qs${sc ? ' · taught' : ''}`
  ui.run = { type: 'cbt', built: { name, scope: sc ? 'taught' : 'all' }, qsInline: qs, i: 0, answers: {}, marked: {}, guess: {}, times: {}, seen: { [qs[0].n]: 1 }, t0: Date.now(), q0: Date.now(), mins: qs.length }
  render()
})
act('packDel', async (el) => { await delPack(el.dataset.id); PACKS = null; await packs(); render() })

// ---------- the computer-based test ----------
act('cbtGo', (el) => { const p = packsNow().find((x) => x.id === el.dataset.id), qs = paperQs(p); ui.run = { type: 'cbt', pack: p.id, i: 0, answers: {}, marked: {}, guess: {}, times: {}, seen: { [qs[0].n]: 1 }, t0: Date.now(), q0: Date.now(), mins: Math.round((p.mins || 180) * qs.length / p.qs.length) }; render() })
act('pyqGo', (el) => {
  const seen = S().pyqSeen, rank = (q) => { const x = seen[qkey(q)]; return x ? (x.ok ? 2 : 1) : 0 }
  const qs = byChapter(packsNow(), el.dataset.ch).sort((a, b) => rank(a) - rank(b)).slice(0, 15).map((q, i) => ({ ...q, n: i + 1 }))   // not done first, then got wrong
  ui.run = { type: 'cbt', practice: el.dataset.ch, qsInline: qs, i: 0, answers: {}, marked: {}, guess: {}, times: {}, seen: {}, t0: Date.now(), q0: Date.now(), mins: Math.ceil(qs.length * 1.2) }
  render()
})
const runQs = (r) => r.qsInline || paperQs(packsNow().find((p) => p.id === r.pack) || { qs: [] })
function stamp(r) { const q = runQs(r)[r.i]; if (q) r.times[q.n] = (r.times[q.n] || 0) + (Date.now() - r.q0) / 1000; r.q0 = Date.now() }
views['run:cbt'] = (r) => {
  const qs = runQs(r), q = qs[r.i]
  if (!q) return html`<div class="runwrap">${runHead('Paper not found')}</div>`
  const left = r.mins * 60 - (Date.now() - r.t0) / 1000
  if (left <= 0 && !r.done) { setTimeout(() => acts_submit(), 0) }
  const secs = Object.keys(SUBJECTS).filter((sub) => qs.some((x) => x.sub === sub))
  const a = r.answers[q.n]
  return html`<div class="cbt">
    <div class="cbt-top"><button class="iconbtn" data-act="cbtQuit" aria-label="Leave">${icon(I.x)}</button>
      <div class="cbt-secs">${secs.map((sub) => html`<button class="${q.sub === sub ? 'on' : ''}" data-act="cbtSec" data-sub="${sub}">${SUBJECTS[sub].name}</button>`)}</div>
      <div class="cbt-time ${left < 600 ? 'warn' : ''}">${mmss(left)}</div></div>
    <div class="cbt-main"><section class="card cbt-q">
        <div class="fc-meta">Q${r.practice ? r.i + 1 : q.n}${q.src ? ` · ${q.src}` : ''}${q.ch ? html` · ${subDot(q.sub)}${chName(q.ch)}` : ''}</div>
        <div class="cbt-text">${q.q}</div>${q.img ? html`<img class="cbt-img" src="${q.img}" alt="">` : ''}
        <div class="cbt-opts ${q.opts.every((o) => /^Option \d$/.test(o)) ? 'compact' : ''}">${q.opts.map((o, k) => html`<button class="cbt-opt ${a === k ? 'on' : ''} ${r.practice && a != null ? (isRight(q, k) ? 'right' : a === k ? 'wrong' : '') : ''}" data-act="cbtPick" data-k="${k}"><b>${k + 1}</b><span>${q.optImgs && q.optImgs[k] ? raw(`<img src="${q.optImgs[k]}" alt="">`) : o}</span></button>`)}</div>
        <div class="row between wrap"><span class="chips">${chip(r.marked[q.n] ? 'Marked' : 'Mark for review', 'cbtMark', '', !!r.marked[q.n])}${chip(r.guess[q.n] ? 'Guess' : 'It’s a guess', 'cbtGuess', '', !!r.guess[q.n])}${a != null ? chip('Clear', 'cbtClear') : ''}</span>
          <span class="row gap"><button class="btn ghost" data-act="cbtMove" data-d="-1" ${r.i === 0 ? 'disabled' : ''}>Back</button><button class="btn primary" data-act="cbtMove" data-d="1">${r.i === qs.length - 1 ? 'Review' : 'Save & next'}</button></span></div>
      </section>
      <aside class="card cbt-pal"><div class="pal">${qs.map((x, k) => html`<button class="${k === r.i ? 'cur' : ''} ${r.answers[x.n] != null ? 'ans' : r.seen[x.n] ? 'seen' : ''} ${r.marked[x.n] ? 'mark' : ''}" data-act="cbtJump" data-k="${k}">${r.practice ? k + 1 : x.n}</button>`)}</div>
        <div class="pal-key"><span><i class="ans"></i>answered ${Object.keys(r.answers).length}</span><span><i class="mark"></i>marked</span><span><i class="seen"></i>seen</span></div>
        <button class="btn primary" data-act="cbtSubmit">Submit</button></aside></div></div>`
}
act('cbtPick', (el) => { const r = ui.run, q = runQs(r)[r.i]; r.answers[q.n] = +el.dataset.k; render() })
act('cbtClear', () => { const r = ui.run, q = runQs(r)[r.i]; delete r.answers[q.n]; render() })
act('cbtMark', () => { const r = ui.run, q = runQs(r)[r.i]; r.marked[q.n] = !r.marked[q.n]; render() })
act('cbtGuess', () => { const r = ui.run, q = runQs(r)[r.i]; r.guess[q.n] = !r.guess[q.n]; render() })
const go = (k) => { const r = ui.run, qs = runQs(r); stamp(r); r.i = Math.max(0, Math.min(qs.length - 1, k)); r.seen[qs[r.i].n] = 1; render() }
act('cbtMove', (el) => { const r = ui.run; if (+el.dataset.d > 0 && r.i === runQs(r).length - 1) return toast('Check the palette, then Submit'); go(r.i + +el.dataset.d) })
act('cbtJump', (el) => go(+el.dataset.k))
act('cbtSec', (el) => { const qs = runQs(ui.run); go(qs.findIndex((x) => x.sub === el.dataset.sub)) })
act('cbtQuit', () => { if (confirm('Leave this test? Answers so far are lost.')) { ui.run = null; render() } })
act('cbtSubmit', () => { const r = ui.run, n = runQs(r).length - Object.keys(r.answers).length; if (!confirm(n ? `${n} unanswered. Submit anyway?` : 'Submit the test?')) return; acts_submit() })
function acts_submit() {
  const r = ui.run; if (!r || r.done) return
  stamp(r); r.done = true
  const qs = runQs(r), pack = r.qsInline ? { id: 'practice', qs } : { ...packsNow().find((p) => p.id === r.pack), qs }
  const res = analyse(pack, r.answers, r.times, r.guess)
  const id = uid('mock'), name = r.practice ? `PYQs: ${chName(r.practice)}` : r.built ? r.built.name : pack.name || pack.id
  const key = (q) => (q.pack ? qkey(q) : `${r.pack}:${q.n}`)
  // evidence per chapter (2+ questions): counts as a PYQ set for that chapter
  for (const [ch, c] of Object.entries(res.chs)) if (c.n >= 2) logSession({ kind: 'set', ch, n: c.n, correct: c.right, secs: Math.round(qs.filter((q) => q.ch === ch).reduce((a, q) => a + (r.times[q.n] || 0), 0)), src: 'pyq', qs: c.n })
  update((s) => {
    if (r.practice !== 'review') for (const q of qs) if (!q.bonus) s.pyqSeen[key(q)] = { d: today(), ok: r.answers[q.n] != null && isRight(q, r.answers[q.n]) }
    for (const n of res.wrongs) {
      const q = qs.find((x) => x.n === n), mid = uid('mk')
      s.mistakes.push({ id: mid, date: today(), sub: q.sub, ch: q.ch || null, tag: r.guess[n] ? 'time' : 'concept', note: `${q.src || pack.name || ''} Q${q.n0 ?? n}: ${String(q.q).slice(0, 90)}`.trim(), fix: '', pyq: { pack: q.pack || r.pack, n: q.n0 ?? n } })
    }
    const subs = Object.fromEntries(Object.entries(res.subs).map(([k, v]) => [k, v.score]))
    if (!r.practice && (r.pack || r.built)) s.mocks.push({ id, pack: r.pack || null, refs: r.built ? qs.map(key) : undefined, scope: r.built ? r.built.scope : 'all', name, date: today(), score: res.score, max: res.max, subs, answers: r.answers, times: r.times, guesses: r.guess })
    // only full-syllabus papers of 150+ questions count as a score on the road to 650
    if (!r.practice && qs.length >= 150 && !(r.built && r.built.scope !== 'all')) s.tests[`${name} (${fmtDay(today())})`] = { date: today(), ...subs }
  })
  ui.run = { type: 'mockResult', res, name, practice: r.practice, packId: r.pack, inline: r.qsInline || null, answers: r.answers }
  render()
}
act('mockOpen', (el) => {
  const m = S().mocks.find((x) => x.id === el.dataset.id)
  if (m.refs) {   // a built mock: find its questions again in the packs
    const all = new Map(pool(packsNow()).map((q) => [qkey(q), q])), qs = m.refs.map((k, i) => all.get(k) && { ...all.get(k), n: i + 1 })
    if (qs.some((q) => !q)) return toast('A paper pack it used was removed')
    ui.run = { type: 'mockResult', res: analyse({ id: 'built', qs }, m.answers, m.times, m.guesses), name: m.name, inline: qs, answers: m.answers }; return render()
  }
  const p = packsNow().find((x) => x.id === m.pack)
  if (!p) return toast('That paper pack was removed')
  ui.run = { type: 'mockResult', res: analyse({ ...p, qs: paperQs(p) }, m.answers, m.times, m.guesses), name: m.name, packId: m.pack, answers: m.answers }; render()
})

views['run:mockResult'] = (r) => {
  const x = r.res, tgt = targetOn(today())
  const subRows = Object.entries(x.subs)
  return html`<div class="runwrap">${runHead(r.name, r.practice ? 'Chapter PYQs' : `Target by now ${tgt}`)}
    <section class="card mres"><div class="bigscore"><b>${x.score}</b><span>of ${x.max} · ${x.att} attempted · ${x.right} right · ${x.wrong} wrong · ${x.blank} blank</span></div>
      <table class="stab"><tr><th></th><th>Score</th><th>Right</th><th>Wrong</th><th>Blank</th><th>Time / Q</th></tr>
      ${subRows.map(([sub, v]) => html`<tr><td>${subDot(sub)}${SUBJECTS[sub].name}</td><td><b>${v.score}</b></td><td>${v.right}</td><td>${v.att - v.right}</td><td>${v.n - v.att}</td><td class="${v.secs / Math.max(1, v.n) > SUBJECTS[sub].pace ? 'warn' : ''}">${Math.round(v.secs / Math.max(1, v.n))} s</td></tr>`)}</table></section>
    <div class="two"><section class="card"><h3>Guessing</h3><p>Marked guesses: ${x.guess.right} right, ${x.guess.wrong} wrong → <b class="${x.guess.net >= 0 ? 'good' : 'warn'}">${x.guess.net >= 0 ? '+' : ''}${x.guess.net} marks</b>.</p>
        <p class="muted small">A blind guess is worth +${guessEV(0)} on average; rule out one option and it's +${guessEV(1)}. Leaving ${x.blank} blank cost about ${Math.round(x.blank * guessEV(1))} expected marks.</p></section>
      <section class="card"><h3>Weakest chapters here</h3>${x.weakChs.length ? html`<div class="chips">${x.weakChs.slice(0, 10).map((ch) => chip(chName(ch), 'sheet', `data-id="status" data-ch="${ch}"`))}</div><p class="muted small">Their status and the PYQ step were updated from this paper.</p>` : html`<p class="muted">No chapter tags in this pack.</p>`}</section></div>
    <section class="card"><div class="row between"><h3>${x.wrongs.length} wrong → in Mistakes</h3><button class="btn small ghost" data-act="wrongReview">Go through them</button></div><p class="muted small">Each one is logged; add the fix line while it's fresh.</p></section></div>`
}
act('wrongReview', () => { const r = ui.run, qs = r.inline || runQs({ pack: r.packId }); ui.run = { type: 'cbt', practice: 'review', qsInline: qs.filter((q) => r.res.wrongs.includes(q.n)), i: 0, answers: { ...r.answers }, marked: {}, guess: {}, times: {}, seen: {}, t0: Date.now(), q0: Date.now(), mins: 999, done: true }; render() })
