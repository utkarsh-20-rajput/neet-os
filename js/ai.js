/* AI, only where it saves him effort. Online: Gemini with his own free AI Studio key (kept on this iPad only, never
   in backups). Offline / out of quota: a small model in Safari via WebGPU (WebLLM, downloaded once, ~1.6 GB).
   Photos need Gemini (the local model reads text only). Every answer asks for JSON and is validated. */

const AI_KEY = 'neetos.ai'
const conf = () => { try { return JSON.parse(localStorage.getItem(AI_KEY)) || {} } catch { return {} } }
const saveConf = (c) => localStorage.setItem(AI_KEY, JSON.stringify(c))
export const aiConf = conf
export function setKey(k) { const c = conf(); c.key = (k || '').trim(); delete c.model; saveConf(c) }
export const LOCAL_MODELS = { std: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC', lite: 'gemma3-1b-it-q4f16_1-MLC' }
export function setLocal(which) { const c = conf(); c.local = which || null; saveConf(c) }

// ---------- Gemini ----------
const BASE = 'https://generativelanguage.googleapis.com/v1beta'
/** pick the newest Flash model this key can use (names change; ask the API instead of hard-coding) */
async function geminiModel(c) {
  if (c.model && c.modelAt > Date.now() - 7 * 864e5) return c.model
  const r = await fetch(`${BASE}/models?key=${encodeURIComponent(c.key)}&pageSize=200`)
  if (!r.ok) throw new Error(r.status === 400 || r.status === 403 ? 'Key not accepted' : `Gemini ${r.status}`)
  const j = await r.json()
  const ok = (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent') && /flash/i.test(m.name) && !/lite|image|tts|live|audio|thinking-exp/i.test(m.name))
  const ver = (n) => { const m = n.match(/(\d+(?:\.\d+)?)/); return m ? +m[1] : 0 }
  ok.sort((a, b) => ver(b.name) - ver(a.name) || (/preview|exp/.test(a.name) ? 1 : 0) - (/preview|exp/.test(b.name) ? 1 : 0))
  if (!ok.length) throw new Error('No Flash model on this key')
  c.model = ok[0].name; c.modelAt = Date.now(); saveConf(c)
  return c.model
}
async function gemini(prompt, image) {
  const c = conf(); if (!c.key) throw Object.assign(new Error('no key'), { code: 'nokey' })
  const model = await geminiModel(c)
  const parts = [{ text: prompt }]
  if (image) parts.push({ inline_data: { mime_type: image.type, data: image.b64 } })
  const r = await fetch(`${BASE}/${model}:generateContent?key=${encodeURIComponent(c.key)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.3 } }),
  })
  if (r.status === 429) throw Object.assign(new Error('Gemini limit reached for today'), { code: 'quota' })
  if (!r.ok) throw Object.assign(new Error(`Gemini ${r.status}`), { code: 'http' })
  const j = await r.json()
  return (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('')
}

// ---------- on-device (WebLLM) ----------
let engine = null, loading = null
export const localState = { progress: 0, text: '', ready: false }
export async function loadLocal(onProgress) {
  const c = conf(); if (!c.local) throw Object.assign(new Error('Offline AI is off'), { code: 'nolocal' })
  if (engine) return engine
  if (!navigator.gpu) throw Object.assign(new Error('This Safari has no WebGPU'), { code: 'nogpu' })
  loading ||= (async () => {
    const webllm = await import('../vendor/web-llm/index.js')
    engine = await webllm.CreateMLCEngine(LOCAL_MODELS[c.local] || LOCAL_MODELS.std, {
      initProgressCallback: (p) => { localState.progress = p.progress; localState.text = p.text; onProgress && onProgress(p) },
    })
    localState.ready = true
    return engine
  })().catch((e) => { loading = null; throw e })
  return loading
}
async function local(prompt) {
  const e = await loadLocal()
  const r = await e.chat.completions.create({ messages: [{ role: 'system', content: 'Reply with JSON only.' }, { role: 'user', content: prompt }], temperature: 0.3, max_tokens: 500 })
  return r.choices[0].message.content
}

// ---------- one entry point ----------
const parse = (t) => { const m = String(t).match(/\{[\s\S]*\}/); if (!m) throw new Error('Bad AI reply'); return JSON.parse(m[0]) }
/** ask(task, input) -> { data, via } . Tries Gemini, falls back to the local model for text tasks. */
export async function ask(task, input) {
  const p = PROMPTS[task](input)
  const online = navigator.onLine && conf().key
  if (online) {
    try { return { data: TASKS_CHECK[task](parse(await gemini(p, input.image))), via: 'Gemini' } } catch (e) {
      if (input.image || !conf().local || !['quota', 'http'].includes(e.code)) throw e
    }
  }
  if (input.image) throw new Error(online ? 'Gemini failed' : 'Photos need internet (Gemini)')
  return { data: TASKS_CHECK[task](parse(await local(p))), via: 'on-device' }
}
export const aiAvailable = () => !!(conf().key || conf().local)

const NEET = 'You help a Class 11 Indian student preparing for NEET UG (NCERT-based). Be brief, exact and NCERT-consistent. Plain text inside JSON, no markdown, no LaTeX (use ², θ, √).'
const PROMPTS = {
  // Photo of a stuck question -> three hints that get stronger, then the answer (worked-example fading, not a lecture)
  hint: ({ chapter }) => `${NEET}\nThe photo is a question he is stuck on${chapter ? ` (chapter: ${chapter})` : ''}. Don't solve it at once.\nReturn {"question":"one-line restatement","hints":["a nudge: what to draw or which idea","the key relation to use","the setup with numbers in, last step left for him"],"answer":"final answer with the correct option","method":"the full solution in ≤ 5 short steps","tag":"math|angle|concept|misread|ncert|time","fix":"one line to remember"}`,
  // Photo of a question he got wrong -> a ready mistake card
  mistake: ({ chapter }) => `${NEET}\nThe photo shows a question he got wrong (maybe with his working)${chapter ? `, chapter: ${chapter}` : ''}.\nReturn {"note":"the question in ≤ 20 words","why":"what most likely went wrong, one line","tag":"math|angle|concept|misread|ncert|time","fix":"the one line that prevents it next time","answer":"correct answer"}`,
  // Pre-read help: what to look at + two questions worth asking in class
  prime: ({ chapter }) => `${NEET}\nChapter: ${chapter}. He will skim it for 15 minutes before today's class.\nReturn {"look":["4 short things to look for: headings/figures/formulas"],"questions":["2 sharp questions a curious student would ask the teacher about this chapter"]}`,
  // Lock-in check: his 3 lines vs what the chapter's class day usually covers
  check: ({ chapter, text }) => `${NEET}\nChapter: ${chapter}. His 3-line summary from memory:\n"""${String(text).slice(0, 1200)}"""\nReturn {"good":"what he got right, one line","missing":["up to 3 key points he missed or got wrong, short"],"next":"one question to answer on paper now"}`,
  // A card he doesn't get: explain it simply
  explain: ({ front, back }) => `${NEET}\nFlashcard. Q: ${front}\nA: ${back}\nReturn {"why":"why this is true, in ≤ 3 plain sentences","example":"one NEET-style example using it"}`,
}
const arr = (x, n) => (Array.isArray(x) ? x.map(String).filter(Boolean).slice(0, n) : [])
const str = (x) => (x == null ? '' : String(x)).slice(0, 600)
const TAGS = ['math', 'angle', 'concept', 'misread', 'ncert', 'time']
const TASKS_CHECK = {
  hint: (d) => ({ question: str(d.question), hints: arr(d.hints, 3), answer: str(d.answer), method: str(d.method), tag: TAGS.includes(d.tag) ? d.tag : 'concept', fix: str(d.fix) }),
  mistake: (d) => ({ note: str(d.note), why: str(d.why), tag: TAGS.includes(d.tag) ? d.tag : 'concept', fix: str(d.fix), answer: str(d.answer) }),
  prime: (d) => ({ look: arr(d.look, 4), questions: arr(d.questions, 2) }),
  check: (d) => ({ good: str(d.good), missing: arr(d.missing, 3), next: str(d.next) }),
  explain: (d) => ({ why: str(d.why), example: str(d.example) }),
}

/** a camera/photo File -> { type, b64 } downscaled to ≤ 1600 px (smaller upload, fewer tokens) */
export async function photo(file) {
  const img = await createImageBitmap(file)
  const k = Math.min(1, 1600 / Math.max(img.width, img.height))
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  const url = c.toDataURL('image/jpeg', 0.85)
  return { type: 'image/jpeg', b64: url.split(',')[1], url }
}
