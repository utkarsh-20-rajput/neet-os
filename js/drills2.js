/* Chapter drills, part 2: twisted NEET-style MCQs for every numeric chapter (pure; tests/drills2.test.js).
   Same shape as CHGEN/CHDRILLS in drills.js: generator(rng) -> { q, opts: [4 strings], ans, why, steps: [2-4], _check }.
   _check holds the raw inputs so the test can recompute the answer with its own formula. Numbers are chosen so
   answers come out exact; distractors are the classic slips (missed factor, sign, wrong formula, unit). */
import { trigVal, sup } from './drills.js'

const pick = (r, a) => a[Math.floor(r() * a.length)]
const fmt = (x, d = 2) => { const p = 10 ** d, v = Math.round(x * p) / p; return String(v === 0 ? 0 : v).replace('-', '−') }
const sg = (x, d = 2) => (x > 0 ? '+' : '') + fmt(x, d)
const opt4 = (r, right, wrongs) => {
  const opts = [right]
  for (const w of wrongs) if (w && !/NaN|Infinity|undefined/.test(w) && !opts.includes(w) && opts.length < 4) opts.push(w)
  const m = right.match(/^([+−]?)(\d+(?:\.\d+)?)((?: [^√π×]*)?|%|×)$/)   // last resort: the missed-factor slips
  for (const k of [2, 0.5, 1.5, 3, 0.25]) { if (opts.length >= 4 || !m || +m[2] === 0) break; const w = m[1] + fmt(+m[2] * k, 4) + m[3]; if (!opts.includes(w)) opts.push(w) }
  const order = opts.map((o) => [r(), o]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
  return { opts: order, ans: order.indexOf(right) }
}
// c√k with a unit ("20√3 m", "√3 s")
const sv = (c, k, u) => (k === 1 ? `${fmt(c)} ${u}` : `${c === 1 ? '' : fmt(c)}√${k} ${u}`)
// scientific, optionally with π: "4π × 10⁻⁴"
const sciP = (x, pi = false, d = 2) => {
  let p = Math.floor(Math.log10(Math.abs(x)) + 1e-9), m = Math.round(Math.abs(x) / 10 ** p * 10 ** d) / 10 ** d
  if (m >= 10) { m = Math.round(m) / 10; p++ }
  return `${x < 0 ? '−' : ''}${pi && m === 1 ? '' : m}${pi ? 'π' : ''}${p ? ` × 10${sup(p)}` : ''}`
}
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a))
const ratio = (a, b) => { const g = gcd(a, b) || 1; return `${a / g} : ${b / g}` }
const fr = (n, d) => { const g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d } return (d === 1 ? `${n}` : `${n}/${d}`).replace('-', '−') }
// n/d of a symbol: "9F/4", "F/2", "2E", "0"
const times = (n, d, s) => {
  if (n === 0) return '0'
  const g = gcd(n, d); n /= g; d /= g
  return (n === 1 ? '' : n) + s + (d === 1 ? '' : `/${d}`)
}
// √n in simplest form; ratio √n : √d
const rt = (n) => { let o = 1, i = n; for (let k = 2; k * k <= i; k++) while (i % (k * k) === 0) { i /= k * k; o *= k } return i === 1 ? `${o}` : `${o === 1 ? '' : o}√${i}` }
const sratio = (n, d) => { const g = gcd(n, d); return `${rt(n / g)} : ${rt(d / g)}` }
const art = (w) => (/^[aeiouα]/i.test(w) ? 'an' : 'a')
const ORD = { 2: '2nd', 3: '3rd', 4: '4th', 5: '5th', 6: '6th', 10: '10th' }
const SIN = (d) => trigVal('sin', d), COS = (d) => trigVal('cos', d)

const DIM = {
  force: [1, 1, -2, 'F = ma'], work: [1, 2, -2, 'W = F·d'], power: [1, 2, -3, 'P = W/t'], pressure: [1, -1, -2, 'P = F/A'],
  momentum: [1, 1, -1, 'p = mv'], torque: [1, 2, -2, 'τ = r × F'], 'surface tension': [1, 0, -2, 'S = F/L'],
  'coefficient of viscosity': [1, -1, -1, 'η = F/(A · dv/dx)'], "Planck's constant": [1, 2, -1, 'h = E/ν'],
  'gravitational constant G': [-1, 3, -2, 'G = Fr²/m²'], 'angular momentum': [1, 2, -1, 'L = mvr'],
  'spring constant': [1, 0, -2, 'k = F/x'], "Young's modulus": [1, -1, -2, 'Y = stress/strain'], 'angular velocity': [0, 0, -1, 'ω = θ/t'],
}
const dimS = (m, l, t) => `[M${m === 1 ? '' : sup(m)} L${l === 1 ? '' : sup(l)} T${t === 1 ? '' : sup(t)}]`
const PART = { proton: [1, 1], deuteron: [2, 1], 'α-particle': [4, 2] }   // [mass in u, charge in e]
const PAIRS = [['proton', 'deuteron'], ['proton', 'α-particle'], ['deuteron', 'α-particle']]
const GATE = { AND: (a, b) => a & b, OR: (a, b) => a | b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b, XNOR: (a, b) => 1 - (a ^ b) }
const col = (f) => [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => f(a, b)).join(', ')
const EO = { Zn: [-0.76, '²⁺'], Cu: [0.34, '²⁺'], Ag: [0.8, '⁺'], Mg: [-2.37, '²⁺'], Fe: [-0.44, '²⁺'], Ni: [-0.25, '²⁺'], Al: [-1.66, '³⁺'] }
const v2 = (x) => x.toFixed(2).replace('-', '−')

export const CHGEN2 = {
  // ---------- p01 Units & Measurements ----------
  unitsDim(r) {
    const names = Object.keys(DIM), a = pick(r, names), b0 = pick(r, names), b = r() < 0.4 && b0 !== a ? b0 : null
    const [m, l, t] = b ? [0, 1, 2].map((i) => DIM[a][i] - DIM[b][i]) : DIM[a]
    const right = dimS(m, l, t)
    const wr = [dimS(m, l, t - 1), dimS(m, l + 1, t), dimS(m, l - 1, t), dimS(m, l, t + 1), dimS(m + 1, l, t)]
    if (b) wr.unshift(dimS(...[0, 1, 2].map((i) => DIM[a][i] + DIM[b][i])))
    const { opts, ans } = opt4(r, right, wr)
    return { q: b ? `Dimensions of (${a}) ÷ (${b})?` : `Dimensional formula of ${a}?`, opts, ans,
      why: b ? 'Dividing two quantities subtracts their powers of M, L, T.' : 'Write it through a defining formula, then reduce each factor to M, L, T.',
      steps: b ? [`[${a}] = ${dimS(...DIM[a])}.`, `[${b}] = ${dimS(...DIM[b])}.`, `Subtract the powers: ${right}`] : [`${DIM[a][3]}.`, `Reduce each factor to M, L, T: ${right}`], _check: { a, b } }
  },
  unitsSig(r) {
    const a = pick(r, ['4.23', '2.5', '3.14', '6.02', '1.5', '9.8', '7.25', '2.0', '5.00', '8.1']), b = pick(r, ['1.2', '2.05', '3.0', '1.11', '2.4', '4.0', '1.25'])
    const mul = r() < 0.6, sf = (s) => s.replace('.', '').replace(/^0+/, '').length
    const n = Math.min(sf(a), sf(b)), v = mul ? a * b : a / b, u = mul ? ' m²' : ' m/s'
    const P = (k) => (k >= 1 ? v.toPrecision(k) : '')
    const right = P(n) + u
    const { opts, ans } = opt4(r, right, [P(n + 1), P(n + 2), P(n - 1), String(+v.toFixed(4)), P(n + 3)].filter((s) => s && !/e/.test(s)).map((s) => s + u))
    return { q: mul ? `A plate measures ${a} m × ${b} m. Its area to the correct significant figures?` : `A car covers ${a} m in ${b} s. Its speed to the correct significant figures?`, opts, ans,
      why: 'In × and ÷ the answer keeps as many significant figures as the least precise input.',
      steps: [`${a} has ${sf(a)} sig figs; ${b} has ${sf(b)}.`, `Keep the fewer: ${n}.`, `${String(+v.toFixed(4))} → ${P(n)}`], _check: { a, b, mul } }
  },
  unitsErr(r) {
    const p = pick(r, [1, 2, 3]), q = pick(r, [1, 2, 3, 0.5]), s = pick(r, [1, 2, 0.5]), x = pick(r, [1, 2, 0.5]), y = pick(r, [1, 2, 3]), z = pick(r, [1, 2, 4])
    const T = (v, k) => (k === 1 ? v : k === 0.5 ? `√${v}` : v + sup(k)), one = (k) => (k === 0.5 ? 1 : k), pc = (v) => `${fmt(v)}%`
    const right = p * x + q * y + s * z
    const { opts, ans } = opt4(r, pc(right), [pc(x + y + z), pc(Math.abs(p * x + q * y - s * z)), pc(p * x + q * y), pc(one(p) * x + one(q) * y + one(s) * z), pc(2 * right)])
    return { q: `Q = ${T('a', p)}${T('b', q)}/${T('c', s)}. Errors: a ${x}%, b ${y}%, c ${z}%. Maximum % error in Q?`, opts, ans,
      why: 'Relative errors add, each multiplied by its power; division adds too (worst case).',
      steps: ['ΔQ/Q = p(Δa/a) + q(Δb/b) + s(Δc/c); √ means power ½.', `${p}(${x}) + ${q}(${y}) + ${s}(${z})`, `= ${pc(right)}`], _check: { p, q, s, x, y, z } }
  },
  // ---------- p02 Motion in a Straight Line ----------
  kinStop(r) {
    const u = pick(r, [10, 15, 20, 30]), a = pick(r, [2, 5]), s = u * u / (2 * a), m = (x) => `${fmt(x)} m`
    if (r() < 0.4) {
      const { opts, ans } = opt4(r, m(s), [m(2 * s), m(s / 2), m(s + u), m(u * u / 4)])
      return { q: `A car at ${u} m/s brakes with a steady ${a} m/s² retardation. Stopping distance?`, opts, ans, why: 'v² = u² − 2as with v = 0 gives s = u²/2a.',
        steps: ['0 = u² − 2as.', `s = ${u}²/(2 × ${a})`, `= ${m(s)}`], _check: { u, a } }
    }
    const k = pick(r, [2, 3, 0.5]), kt = k === 0.5 ? 'half that speed' : `${k}× that speed`
    const { opts, ans } = opt4(r, m(s * k * k), [m(s * k), m(s * k ** 3), m(s), m(2 * s * k)])
    return { q: `A car at ${u} m/s stops in ${fmt(s)} m under steady braking. At ${kt}, same braking, it stops in?`, opts, ans, why: 'Same retardation: s = u²/2a, so s ∝ u².',
      steps: ['s = u²/2a with a fixed.', `Speed × ${k} → distance × ${fmt(k * k)}.`, `${fmt(s)} × ${fmt(k * k)} = ${m(s * k * k)}`], _check: { u, s, k } }
  },
  kinNth(r) {
    const u = pick(r, [0, 0, 2, 5]), a = pick(r, [2, 4, 6, 10]), n = pick(r, [3, 4, 5, 6, 10]), m = (x) => `${fmt(x)} m`
    const right = u + a * (2 * n - 1) / 2
    const { opts, ans } = opt4(r, m(right), [m(u * n + a * n * n / 2), m(u + a * n), m(u + a * (2 * n + 1) / 2), m(u + a * (2 * n - 1))])
    return { q: `A body ${u ? `moving at ${u} m/s` : 'starting from rest'} accelerates at ${a} m/s². Distance covered in the ${ORD[n]} second alone?`, opts, ans,
      why: 'Distance in the nth second: sₙ = u + a(2n − 1)/2 (not the total ut + ½at²).',
      steps: ['sₙ = s(n) − s(n − 1) = u + a(2n − 1)/2.', `= ${u} + ${a} × ${2 * n - 1}/2`, `= ${m(right)}`], _check: { u, a, n } }
  },
  kinTrain(r) {
    const L1 = pick(r, [100, 150, 200]), L2 = pick(r, [50, 100, 150, 250]), same = r() < 0.5, v1 = pick(r, [20, 25, 30]), v2 = pick(r, [5, 10, 15])
    const vr = same ? v1 - v2 : v1 + v2, t = (L1 + L2) / vr, s = (x) => `${fmt(x)} s`
    const { opts, ans } = opt4(r, s(t), [s((L1 + L2) / (same ? v1 + v2 : v1 - v2)), s(L1 / vr), s((L1 + L2) / v1), s(L2 / vr), s(2 * t), s(t / 2)])
    return { q: `Trains ${L1} m and ${L2} m long run at ${v1} m/s and ${v2} m/s in ${same ? 'the same direction' : 'opposite directions'}. Time to cross each other?`, opts, ans,
      why: 'Use relative speed; the distance to cover is the sum of both lengths.',
      steps: [`Relative speed = ${v1} ${same ? '−' : '+'} ${v2} = ${vr} m/s.`, `Distance = ${L1} + ${L2} = ${L1 + L2} m.`, `t = ${L1 + L2}/${vr} = ${s(t)}`], _check: { L1, L2, v1, v2, same } }
  },
  kinGraph(r) {
    const V = pick(r, [10, 20, 30]), t1 = pick(r, [2, 4, 5]), t2 = pick(r, [4, 5, 10]), t3 = pick(r, [2, 5, 6]), T = t1 + t2 + t3
    const d = V * (t1 / 2 + t2 + t3 / 2), avg = r() < 0.4
    const u = avg ? ' m/s' : ' m', f = (x) => fmt(x) + u
    const { opts, ans } = avg ? opt4(r, f(d / T), [f(V / 2), f(V), f(2 * V / 3), f(d / (t1 + t2))]) : opt4(r, f(d), [f(V * T), f(V * T / 2), f(V * t2), f(V * (t1 + t2 + t3 / 2))])
    return { q: `A car speeds up uniformly from rest to ${V} m/s in ${t1} s, holds it for ${t2} s, then stops uniformly in ${t3} s. ${avg ? 'Average speed' : 'Total distance'}?`, opts, ans,
      why: 'Distance = area under the v–t graph (triangle + rectangle + triangle).',
      steps: [`Area = ½·${V}·${t1} + ${V}·${t2} + ½·${V}·${t3}.`, `= ${fmt(d)} m`, ...(avg ? [`Average = ${fmt(d)}/${T} = ${f(d / T)}`] : [])], _check: { V, t1, t2, t3, avg } }
  },
  // ---------- p03 Motion in a Plane ----------
  projRange(r) {
    const u = pick(r, [10, 20, 30, 40]), th = pick(r, [15, 30, 37, 45, 53, 60, 75])
    const [c, k, s] = { 15: [0.5, 1, '1/2'], 30: [0.5, 3, '√3/2'], 37: [0.96, 1, '0.96'], 45: [1, 1, '1'], 53: [0.96, 1, '0.96'], 60: [0.5, 3, '√3/2'], 75: [0.5, 1, '1/2'] }[th]
    const base = u * u / 10, R = (f) => sv(base * c * f, k, 'm')
    const { opts, ans } = opt4(r, R(1), [R(2), R(0.5), `${fmt(th === 45 ? base / 2 : base)} m`, R(0.25)])
    return { q: `A ball is projected at ${u} m/s at ${th}° to the horizontal. Horizontal range? (g = 10 m/s²)`, opts, ans,
      why: `R = u² sin 2θ / g; ${90 - th}° would give the same range.`,
      steps: [`sin ${2 * th}° = ${s}${th === 37 || th === 53 ? ' (2 × 3/5 × 4/5)' : ''}.`, `R = ${u * u} × ${s} / 10`, `= ${R(1)}`], _check: { u, th } }
  },
  projHT(r) {
    const u = pick(r, [20, 30, 40, 50]), th = pick(r, [30, 37, 53, 60, 90]), askT = r() < 0.5
    const S = { 30: [0.5, 1, '1/2'], 37: [0.6, 1, '3/5'], 53: [0.8, 1, '4/5'], 60: [0.5, 3, '√3/2'], 90: [1, 1, '1'] }[th]
    const C = { 30: [0.5, 3], 37: [0.8, 1], 53: [0.6, 1], 60: [0.5, 1], 90: [0, 1] }[th]
    if (askT) {
      const T = (f, [c, k] = S) => sv(u / 10 * c * f, k, 's')
      const { opts, ans } = opt4(r, T(2), [T(1), T(2, C), `${fmt(u / 5)} s`, T(4)])
      return { q: `A stone is thrown at ${u} m/s at ${th}° to the horizontal. Time of flight? (g = 10 m/s²)`, opts, ans, why: 'T = 2u sin θ / g (up and down); u sin θ / g is only the time to the top.',
        steps: [`u sin θ = ${u} × ${S[2]}.`, `T = 2 × ${u} × ${S[2]} / 10`, `= ${T(2)}`], _check: { u, th, askT } }
    }
    const s2 = { 30: 0.25, 37: 0.36, 53: 0.64, 60: 0.75, 90: 1 }[th], c2 = 1 - s2, H = u * u * s2 / 20, m = (x) => `${fmt(x)} m`
    const { opts, ans } = opt4(r, m(H), [m(2 * H), sv(u * u / 20 * S[0], S[1], 'm'), m(u * u * c2 / 20), m(u * u / 20)])
    return { q: `A stone is thrown at ${u} m/s at ${th}° to the horizontal. Maximum height? (g = 10 m/s²)`, opts, ans, why: 'H = u² sin²θ / 2g: only the vertical part of the velocity lifts it.',
      steps: [`sin²${th}° = ${fmt(s2)}.`, `H = ${u * u} × ${fmt(s2)} / 20`, `= ${m(H)}`], _check: { u, th, askT } }
  },
  projComp(r) {
    const th = pick(r, [30, 37, 53, 60]), what = pick(r, ['maximum heights', 'times of flight', 'ranges'])
    const T = { 30: ['1 : √3', '1 : 3'], 37: ['3 : 4', '9 : 16'], 53: ['4 : 3', '16 : 9'], 60: ['√3 : 1', '3 : 1'] }[th]
    const inv = (s) => s.split(' : ').reverse().join(' : ')
    const right = what === 'ranges' ? '1 : 1' : what === 'times of flight' ? T[0] : T[1]
    const { opts, ans } = opt4(r, right, [T[0], T[1], '1 : 1', inv(T[0]), inv(T[1])])
    return { q: `Two balls are thrown with equal speed at ${th}° and ${90 - th}°. Ratio of their ${what} (first : second)?`, opts, ans,
      why: 'Complementary angles: same range; T ∝ sin θ and H ∝ sin²θ, so ratios go as tan θ and tan²θ.',
      steps: [`sin ${90 - th}° = cos ${th}°.`, what === 'ranges' ? 'sin 2θ is the same for θ and 90° − θ.' : `Ratio = ${what === 'times of flight' ? 'tan' : 'tan²'} ${th}°`, `= ${right}`], _check: { th, what } }
  },
  relRain(r) {
    const [vr, vm, th] = pick(r, [['4', '3', 37], ['8', '6', 37], ['3', '4', 53], ['6', '8', 53], ['5', '5', 45], ['10√3', '10', 30], ['10', '10√3', 60], ['20', '20√3', 60]])
    const right = `${th}° forward`
    const { opts, ans } = opt4(r, right, [`${90 - th}° forward`, `${th}° backward`, `${90 - th}° backward`, `${th === 45 ? 53 : 45}° forward`, '0° (hold it vertical)'])
    return { q: `Rain falls vertically at ${vr} m/s. A man walks at ${vm} m/s. At what angle from the vertical should he tilt his umbrella?`, opts, ans,
      why: 'Rain relative to him = v_rain − v_man: it slants towards him from the front.',
      steps: [`Relative to him the rain has ${vm} m/s backwards and ${vr} m/s down.`, `tan θ = ${vm}/${vr} (from the vertical).`, `θ = ${th}°, tilt forward`], _check: { vr, vm } }
  },
  // ---------- p04 Laws of Motion ----------
  lawAtwood(r) {
    const [m1, m2] = pick(r, [[3, 2], [5, 3], [4, 1], [6, 4], [3, 1], [7, 3], [9, 1]]), askA = r() < 0.5
    const a = (m1 - m2) * 10 / (m1 + m2), T = 2 * m1 * m2 * 10 / (m1 + m2)
    const A = (x) => `${fmt(x)} m/s²`, N = (x) => `${fmt(x)} N`
    const { opts, ans } = askA ? opt4(r, A(a), [A((m1 - m2) * 10 / m1), A(10), A((m1 - m2) * 10 / m2), A((m1 - m2) * 10 / (m1 + m2) / 2)])
      : opt4(r, N(T), [N(m1 * 10), N(m2 * 10), N((m1 + m2) * 5), N(m1 * m2 * 10 / (m1 + m2))])
    return { q: `${m1} kg and ${m2} kg hang on either side of a light frictionless pulley. ${askA ? 'Acceleration' : 'Tension in the string'}? (g = 10 m/s²)`, opts, ans,
      why: 'Net pull (m₁ − m₂)g moves the total mass; T lies between the two weights.',
      steps: ['Net force (m₁ − m₂)g acts on the total mass m₁ + m₂.', `a = (${m1} − ${m2}) × 10/${m1 + m2} = ${A(a)}`, ...(askA ? [] : [`T = m₂(g + a) = ${m2} × ${fmt(10 + a)}`, `= ${N(T)}`])], _check: { m1, m2, askA } }
  },
  lawIncline(r) {
    const [th, mu, ms] = pick(r, [[37, 0.25, '0.25'], [37, 0.5, '0.5'], [53, 0.5, '0.5'], [53, 1 / 3, '1/3'], [37, 0.8, '0.8'], [53, 1.5, '1.5']])
    const s = SIN(th), c = COS(th), raw = 10 * (s - mu * c), stays = raw <= 0, A = (x) => `${fmt(x)} m/s²`
    const right = stays ? '0 (it stays at rest)' : A(raw)
    const { opts, ans } = opt4(r, right, [A(raw), A(10 * (s + mu * c)), A(10 * s), A(10 * (c - mu * s))])
    return { q: `A block is released on a ${th}° incline; μ = ${ms}. Its acceleration? (g = 10 m/s²${th === 37 || th === 53 ? ', sin 37° = 3/5' : ''})`, opts, ans,
      why: 'It slides only if mg sin θ beats the maximum friction μmg cos θ (i.e. tan θ > μ).',
      steps: [`g sin θ = ${fmt(10 * s)}, μ g cos θ = ${fmt(10 * mu * c)}.`, stays ? 'Friction can fully balance the pull (tan θ ≤ μ).' : `a = ${fmt(10 * s)} − ${fmt(10 * mu * c)}`, stays ? 'a = 0' : `= ${A(raw)}`], _check: { th, mu } }
  },
  lawLift(r) {
    const m = pick(r, [50, 60, 70]), a = pick(r, [2, 5])
    const [desc, sgn] = pick(r, [[`accelerating upward at ${a} m/s²`, 1], [`accelerating downward at ${a} m/s²`, -1], ['moving up at constant speed', 0], [`moving down while slowing at ${a} m/s²`, 1], [`moving up while slowing at ${a} m/s²`, -1], ['falling freely (cable snapped)', 'free']])
    const N = (x) => `${fmt(x)} N`, R = sgn === 'free' ? 0 : m * (10 + sgn * a)
    const { opts, ans } = opt4(r, N(R), sgn === 'free' ? [N(m * 10), N(m * 20), N(m * 5)] : [N(m * (10 + a)), N(m * (10 - a)), N(m * 10), N(m * a)])
    return { q: `A ${m} kg person stands on a weighing scale in a lift ${desc}. Scale reading? (g = 10 m/s²)`, opts, ans,
      why: 'N − mg = ma (a taken upward). Slowing while going down means the acceleration points up.',
      steps: [sgn === 'free' ? 'Free fall: a = g downward.' : `Acceleration is ${sgn === 0 ? 'zero' : sgn > 0 ? 'upward' : 'downward'}.`, sgn === 'free' ? 'N = m(g − g) = 0' : `N = ${m}(10 ${sgn < 0 ? '−' : '+'} ${sgn === 0 ? 0 : a})`, `= ${N(R)}`], _check: { m, a, desc } }
  },
  lawContact(r) {
    const F = pick(r, [12, 24, 30, 60]), [m1, m2] = pick(r, [[2, 1], [3, 2], [1, 2], [4, 2], [1, 5], [3, 1]]), onA = r() < 0.5
    const mo = onA ? m2 : m1, mp = onA ? m1 : m2, N = (x) => `${fmt(x)} N`, c = F * mo / (m1 + m2)
    const { opts, ans } = opt4(r, N(c), [N(F * mp / (m1 + m2)), N(F), N(F / 2), N(F * mo / mp)])
    return { q: `Blocks A (${m1} kg) and B (${m2} kg) touch on a smooth floor. A ${F} N horizontal push on ${onA ? 'A' : 'B'} moves both. Contact force between them?`, opts, ans,
      why: 'The contact force only has to accelerate the block that is NOT pushed.',
      steps: [`a = ${F}/(${m1} + ${m2}) = ${fmt(F / (m1 + m2))} m/s².`, `N = m(other) × a = ${mo} × ${fmt(F / (m1 + m2))}`, `= ${N(c)}`], _check: { F, m1, m2, onA } }
  },
  // ---------- p05 Work, Energy & Power ----------
  wepVar(r) {
    const x1 = pick(r, [0, 1]), x2 = pick(r, [2, 3, 4]), J = (x) => `${fmt(x)} J`
    if (r() < 0.5) {
      const A = pick(r, [2, 5, 10]), B = pick(r, [2, 4, 6]), W = A * (x2 - x1) + B * (x2 * x2 - x1 * x1) / 2
      const { opts, ans } = opt4(r, J(W), [J((A + B * x2) * (x2 - x1)), J(A * (x2 - x1) + B * (x2 * x2 - x1 * x1)), J((A + B * x1) * (x2 - x1)), J(B * (x2 * x2 - x1 * x1) / 2)])
      return { q: `A force F = (${A} + ${B}x) N acts along x. Work done from x = ${x1} m to x = ${x2} m?`, opts, ans, why: 'Variable force: W = ∫F dx (area under F–x), not F × distance.',
        steps: [`W = ∫(${A} + ${B}x) dx = ${A}x + ${B / 2}x².`, `Evaluate from ${x1} to ${x2}.`, `= ${J(W)}`], _check: { A, B, x1, x2 } }
    }
    const c = pick(r, [3, 6]), W = c * (x2 ** 3 - x1 ** 3) / 3
    const { opts, ans } = opt4(r, J(W), [J(c * x2 * x2 * (x2 - x1)), J(c * (x2 ** 3 - x1 ** 3)), J(c * (x2 ** 2 - x1 ** 2) / 2), J(c * (x2 ** 3 - x1 ** 3) / 2)])
    return { q: `A force F = ${c}x² N acts along x. Work done from x = ${x1} m to x = ${x2} m?`, opts, ans, why: 'W = ∫F dx; ∫x² dx = x³/3.',
      steps: [`W = ∫${c}x² dx = ${c / 3 === 1 ? '' : c / 3}x³.`, `Evaluate from ${x1} to ${x2}.`, `= ${J(W)}`], _check: { c, x1, x2 } }
  },
  wepPower(r) {
    const m = pick(r, [100, 200, 500, 1000]), h = pick(r, [10, 20, 30]), t = pick(r, [10, 20, 50, 100]), eta = pick(r, [40, 50, 80])
    const P = m * 10 * h / (t * eta / 100), W = (x) => `${fmt(x)} W`
    const { opts, ans } = opt4(r, W(P), [W(m * 10 * h / t), W(m * 10 * h * eta / 100 / t), W(P / 10), W(m * 10 * h / (t * eta))])
    return { q: `A pump of ${eta}% efficiency lifts ${m} kg of water through ${h} m in ${t} s. Power input? (g = 10 m/s²)`, opts, ans,
      why: 'Useful power = mgh/t; input = useful ÷ efficiency (input is always bigger).',
      steps: [`Useful = ${m} × 10 × ${h}/${t} = ${fmt(m * 10 * h / t)} W.`, `Input = ${fmt(m * 10 * h / t)} / ${eta / 100}`, `= ${W(P)}`], _check: { m, h, t, eta } }
  },
  wepColl(r) {
    const m1 = pick(r, [1, 2, 3]), m2 = pick(r, [1, 2, 3]), u = pick(r, [6, 10, 12]), e = pick(r, [1, 0.5, 0])
    const v2 = m1 * u * (1 + e) / (m1 + m2), S = (x) => `${fmt(x)} m/s`
    const { opts, ans } = opt4(r, S(v2), [S(m1 * u / (m1 + m2)), S(m1 * u * (1 - e) / (m1 + m2)), S(u), S(2 * m1 * u / (m1 + m2)), S(m1 * u / m2)])
    return { q: `A ${m1} kg ball at ${u} m/s hits a ${m2} kg ball at rest head-on (e = ${e}). Speed of the struck ball after?`, opts, ans,
      why: 'Momentum is conserved; e = (separation speed)/(approach speed).',
      steps: [`${m1}·${u} = ${m1}v₁ + ${m2}v₂ and v₂ − v₁ = ${e} × ${u}.`, `v₂ = m₁u(1 + e)/(m₁ + m₂)`, `= ${S(v2)}`], _check: { m1, m2, u, e } }
  },
  wepKEloss(r) {
    const [m1, m2] = pick(r, [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3]])
    const right = fr(m2, m1 + m2)
    const { opts, ans } = opt4(r, right, [fr(m1, m1 + m2), '1/2', fr(m1 * m2, (m1 + m2) ** 2), fr((m1 + m2) ** 2 - m1 * m1, (m1 + m2) ** 2), '1/4', '1/3', '2/3'])
    return { q: `A ${m1} kg block moving on ice hits a ${m2} kg block at rest; they stick together. Fraction of KE lost?`, opts, ans,
      why: 'Perfectly inelastic: momentum conserved, KE after = KE before × m₁/(m₁ + m₂).',
      steps: [`v = ${m1}u/${m1 + m2}.`, `KE after/before = ${fr(m1, m1 + m2)}.`, `Lost = 1 − ${fr(m1, m1 + m2)} = ${right}`], _check: { m1, m2 } }
  },
  // ---------- p07 Gravitation ----------
  gravHD(r) {
    const [kind, fs, f] = pick(r, [['height', 'R', 1], ['height', 'R/2', 0.5], ['height', '2R', 2], ['height', 'R/4', 0.25], ['depth', 'R/2', 0.5], ['depth', 'R/4', 0.25], ['depth', 'R', 1], ['depth', '3R/4', 0.75]])
    const up = kind === 'height', g = up ? 10 / (1 + f) ** 2 : 10 * (1 - f), A = (x) => (x < 0 ? '' : `${fmt(x)} m/s²`)
    const { opts, ans } = opt4(r, A(g), up ? [A(10 * (1 - f)), A(10 / (1 + f)), A(10 * (1 - 2 * f)), A(10 / (1 + f) ** 3)] : [A(10 / (1 + f) ** 2), A(10 * (1 - f) ** 2), A(10 / (1 + f)), A(10 * (1 - 2 * f)), A(10)])
    return { q: `g on Earth's surface is 10 m/s². Value of g at a ${kind} of ${fs} (R = Earth's radius)?`, opts, ans,
      why: up ? 'Above: g′ = g R²/(R + h)² (the 1 − 2h/R shortcut is only for h ≪ R).' : 'Below: g′ = g(1 − d/R); zero at the centre.',
      steps: up ? [`g′ = g/(1 + h/R)² = 10/(1 + ${fmt(f)})².`, `= ${A(g)}`] : [`g′ = g(1 − d/R) = 10(1 − ${fmt(f)}).`, `= ${A(g)}`], _check: { kind, f } }
  },
  gravSmall(r) {
    const x = pick(r, [0.5, 1, 2, 3, 4]), mode = pick(r, ['h2d', 'd2h', 'h2h']), pc = (v) => `${fmt(v)}%`
    const right = { h2d: x / 2, d2h: 2 * x, h2h: 2 * x }[mode]
    const q = { h2d: `At a small height h above Earth, g is ${x}% less than on the surface. At a depth h, it is less by?`,
      d2h: `At a small depth d below Earth's surface, g is ${x}% less. At a height d above the surface, it is less by?`,
      h2h: `At a small height h, g is ${x}% less than on the surface. At height 2h (still ≪ R), it is less by?` }[mode]
    const { opts, ans } = opt4(r, pc(right), [pc(x), pc(x / 2), pc(2 * x), pc(4 * x), pc(x / 4)])
    return { q, opts, ans, why: 'For h ≪ R: height drops g by 2h/R, depth by d/R.',
      steps: [mode === 'd2h' ? `d/R = ${x}%.` : `2h/R = ${x}% → h/R = ${fmt(x / 2)}%.`, mode === 'h2d' ? 'Depth h: Δg/g = h/R.' : 'Height: Δg/g = 2 × (height)/R.', `= ${pc(right)}`], _check: { x, mode } }
  },
  gravKepler(r) {
    const [k, kt] = pick(r, [[4, '4 times'], [9, '9 times'], [0.25, 'one-fourth']]), askT = r() < 0.55
    if (askT) {
      const T0 = pick(r, [2, 3, 24]), T = T0 * k ** 1.5, H = (x) => `${fmt(x, 3)} h`
      const { opts, ans } = opt4(r, H(T), [H(T0 * k), H(T0 * k * k), H(T0 * Math.sqrt(k)), H(T0 / k ** 1.5)])
      return { q: `A satellite circles a planet with period ${T0} h. If its orbit radius becomes ${kt} as large, new period?`, opts, ans, why: "Kepler's third law: T² ∝ r³.",
        steps: [`T ∝ r^(3/2).`, `Factor = ${fmt(k)}^(3/2) = ${fmt(k ** 1.5, 3)}.`, `T = ${H(T)}`], _check: { k, T0, askT } }
    }
    const v0 = pick(r, k === 9 ? [6, 9, 12] : [4, 6, 8]), v = v0 / Math.sqrt(k), S = (x) => `${fmt(x)} km/s`
    const { opts, ans } = opt4(r, S(v), [S(v0 / k), S(v0 * Math.sqrt(k)), S(v0), S(v0 * k)])
    return { q: `A satellite orbits at ${v0} km/s. If its orbit radius becomes ${kt} as large, new orbital speed?`, opts, ans, why: 'v = √(GM/r): a wider orbit is slower.',
      steps: ['v ∝ 1/√r.', `v = ${v0}/√${fmt(k)}`, `= ${S(v)}`], _check: { k, v0, askT } }
  },
  gravEscape(r) {
    const S = (x) => `${fmt(x)} km/s`
    if (r() < 0.3) {
      const [k, kt] = pick(r, [[2, 'twice'], [3, 'three times'], [0.5, 'half']])
      const { opts, ans } = opt4(r, S(11.2 * k), [S(11.2 * k * k), S(11.2 * Math.sqrt(k)), S(11.2), S(11.2 / k)])
      return { q: `A planet has Earth's density but ${kt} its radius. Escape speed there? (Earth: 11.2 km/s)`, opts, ans, why: 'vₑ = √(2GM/R) and M ∝ ρR³, so vₑ ∝ R√ρ.',
        steps: ['M ∝ R³ at equal density.', 'vₑ ∝ √(R³/R) = R.', `= 11.2 × ${k} = ${S(11.2 * k)}`], _check: { dens: true, k } }
    }
    const [a, b] = pick(r, [[4, 1], [8, 2], [9, 4], [2, 8], [16, 4], [1, 4], [9, 1], [27, 3], [4, 9]]), v = 11.2 * Math.sqrt(a / b)
    const t = (n, w) => (n === 1 ? `the same ${w}` : `${n}× the ${w}`)
    const { opts, ans } = opt4(r, S(v), [S(11.2 * a / b), S(11.2 * Math.sqrt(b / a)), S(v / Math.SQRT2), S(11.2 * Math.sqrt(a * b))])
    return { q: `A planet has ${t(a, 'mass')} and ${t(b, 'radius')} of Earth. Escape speed there? (Earth: 11.2 km/s)`, opts, ans, why: 'vₑ = √(2GM/R).',
      steps: [`vₑ ∝ √(M/R) = √(${a}/${b}).`, `= 11.2 × ${fmt(Math.sqrt(a / b), 3)}`, `= ${S(v)}`], _check: { a, b } }
  },
  // ---------- p08 Mechanical Properties of Solids ----------
  solidRatio(r) {
    const [a, b] = pick(r, [[1, 2], [2, 1], [1, 1], [3, 1], [2, 3]]), [c, d] = pick(r, [[1, 2], [2, 1], [1, 3], [2, 3]])
    const right = ratio(a * d * d, b * c * c)
    const { opts, ans } = opt4(r, right, [ratio(a * d, b * c), ratio(a * c * c, b * d * d), ratio(a, b), ratio(b * c * c, a * d * d), ratio(d * d, c * c)])
    return { q: `Two wires of the same material carry the same load. Lengths are in ratio ${a} : ${b}, radii ${c} : ${d}. Ratio of their extensions?`, opts, ans,
      why: 'ΔL = FL/(πr²Y): ΔL ∝ L/r² for the same F and Y.',
      steps: ['ΔL ∝ L/r².', `(${a}/${c}²) : (${b}/${d}²)`, `= ${right}`], _check: { a, b, c, d } }
  },
  solidY(r) {
    const F = pick(r, [50, 100, 200]), A = pick(r, [0.5, 1, 2]), L = pick(r, [1, 2, 3]), dl = pick(r, [0.5, 1, 2])
    const Y = F * L / (A * 1e-6 * dl * 1e-3), P = (x) => `${sciP(x)} N/m²`
    const { opts, ans } = opt4(r, P(Y), [P(Y * 1e3), P(Y * 1e-3), P(Y / L), P(Y * 1e-6)])
    return { q: `A ${L} m wire of cross-section ${A} mm² stretches by ${dl} mm under ${F} N. Young's modulus?`, opts, ans,
      why: 'Y = (F/A)/(ΔL/L); convert mm² → 10⁻⁶ m² and mm → 10⁻³ m.',
      steps: [`Stress = ${F}/(${A} × 10⁻⁶) = ${sciP(F / (A * 1e-6))} N/m².`, `Strain = ${dl} × 10⁻³/${L} = ${sciP(dl * 1e-3 / L)}.`, `Y = ${P(Y)}`], _check: { F, A, L, dl } }
  },
  solidEnergy(r) {
    const J = (x) => `${fmt(x, 3)} J`
    if (r() < 0.5) {
      const F = pick(r, [100, 200, 500]), x = pick(r, [1, 2, 4]), U = F * x * 1e-3 / 2
      const { opts, ans } = opt4(r, J(U), [J(2 * U), J(U / 2), J(U * 1000), J(4 * U)])
      return { q: `A wire stretches by ${x} mm under a final load of ${F} N (within the elastic limit). Elastic energy stored?`, opts, ans, why: 'U = ½ F ΔL (force grows from 0 to F).',
        steps: ['U = ½ × load × extension.', `= ½ × ${F} × ${x} × 10⁻³`, `= ${J(U)}`], _check: { F, x } }
    }
    const U0 = pick(r, [0.2, 0.5, 2]), k = pick(r, [2, 3])
    const { opts, ans } = opt4(r, J(U0 * k * k), [J(U0 * k), J(U0 * 2 * k), J(U0 * k ** 3), J(U0)])
    return { q: `A wire stores ${U0} J under a load. If the load is made ${k}× (elastic limit not crossed), energy stored?`, opts, ans, why: 'ΔL ∝ F, so U = ½FΔL ∝ F².',
      steps: [`Extension also becomes ${k}×.`, `U ∝ F² → × ${k * k}.`, `= ${J(U0 * k * k)}`], _check: { U0, k } }
  },
  // ---------- p12 Kinetic Theory ----------
  ktScale(r) {
    const v = pick(r, [300, 400, 500]), S = (x) => `${fmt(x)} m/s`
    if (r() < 0.5) {
      const [T1, T2] = pick(r, [[300, 1200], [300, 2700], [400, 100], [200, 800], [300, 75]]), cel = T1 === 300 && T2 > 273 && r() < 0.6
      const ts = (T) => (cel ? `${T - 273} °C` : `${T} K`)
      const right = S(v * Math.sqrt(T2 / T1))
      const { opts, ans } = opt4(r, right, [S(v * T2 / T1), S(v), S(v * Math.sqrt(T1 / T2)), cel ? S(v * Math.sqrt((T2 - 273) / (T1 - 273))) : S(v * (T2 / T1) ** 2)])
      return { q: `vrms of a gas is ${v} m/s at ${ts(T1)}. Its vrms at ${ts(T2)}?`, opts, ans, why: 'vrms = √(3RT/M) with T in kelvin.',
        steps: [`T: ${T1} K → ${T2} K.`, `Factor √(${T2}/${T1}) = ${fmt(Math.sqrt(T2 / T1))}.`, `= ${right}`], _check: { v, T1, T2 } }
    }
    const [A, MA, B, MB] = pick(r, [['O₂', 32, 'H₂', 2], ['H₂', 2, 'O₂', 32], ['CH₄', 16, 'He', 4], ['He', 4, 'CH₄', 16], ['SO₂', 64, 'He', 4]])
    const right = S(v * Math.sqrt(MA / MB))
    const { opts, ans } = opt4(r, right, [S(v * MA / MB), S(v * Math.sqrt(MB / MA)), S(v), S(v * MB / MA)])
    return { q: `vrms of ${A} (M = ${MA}) at some temperature is ${v} m/s. vrms of ${B} (M = ${MB}) at the same temperature?`, opts, ans, why: 'Same T: vrms ∝ 1/√M.',
      steps: [`Factor √(${MA}/${MB}) = ${fmt(Math.sqrt(MA / MB))}.`, `= ${right}`], _check: { v, MA, MB } }
  },
  ktGamma(r) {
    const [n1, n2] = pick(r, [[1, 1], [2, 1], [1, 2], [1, 3], [3, 1], [2, 3]])
    const right = fr(5 * n1 + 7 * n2, 3 * n1 + 5 * n2)
    const { opts, ans } = opt4(r, right, [fr(25 * n1 + 21 * n2, 15 * (n1 + n2)), fr(7 * n1 + 5 * n2, 5 * n1 + 3 * n2), '5/3', '7/5', fr(5 * n1 + 7 * n2, 4 * (n1 + n2))])
    return { q: `${n1} mol of He is mixed with ${n2} mol of O₂ (rigid diatomic, ideal). γ of the mixture?`, opts, ans,
      why: 'Average the heat capacities (mole-weighted), not the γ values.',
      steps: ['Cv = (n₁·3R/2 + n₂·5R/2)/(n₁ + n₂).', `Cv = ${fr(3 * n1 + 5 * n2, 2 * (n1 + n2))} R; Cp = Cv + R.`, `γ = Cp/Cv = ${right}`], _check: { n1, n2 } }
  },
  ktSpeeds(r) {
    const a = pick(r, [50, 100, 200]), toMp = r() < 0.5
    const f = toMp ? 2 * a : 3 * a, S = (x) => `${fmt(x)} m/s`
    const { opts, ans } = opt4(r, S(f), toMp ? [S(3 * a), `${a}√6 m/s`, `${fmt(2 * a / 3)}√6 m/s`, `${a}√2 m/s`] : [S(2 * a), `${a}√6 m/s`, `${fmt(1.5 * a)}√6 m/s`, `${a}√3 m/s`])
    return { q: toMp ? `vrms of a gas is ${a}√6 m/s. Its most probable speed vmp?` : `The most probable speed of a gas is ${a}√6 m/s. Its vrms?`, opts, ans,
      why: 'vrms : vavg : vmp = √3 : √(8/π) : √2.',
      steps: ['vmp/vrms = √2/√3.', toMp ? `vmp = ${a}√6 × √2/√3 = ${a} × √4` : `vrms = ${a}√6 × √3/√2 = ${a} × √9`, `= ${S(f)}`], _check: { a, toMp } }
  },
  // ---------- p13 Oscillations ----------
  shmSpring(r) {
    const [k1, k2] = pick(r, [[100, 100], [200, 200], [300, 600], [100, 300]]), ser = r() < 0.5
    const ks = k1 * k2 / (k1 + k2), kp = k1 + k2, ke = ser ? ks : kp, ko = ser ? kp : ks, s = pick(r, [0.1, 0.2])
    const m = Math.round(ke * s * s * 100) / 100, P = (c) => `${fmt(c)}π s`
    const { opts, ans } = opt4(r, P(2 * s), [P(2 * Math.sqrt(m / ko)), P(s), P(2 * Math.sqrt(m / k1)), P(2 * Math.sqrt(ke / m))])
    return { q: `Springs of ${k1} N/m and ${k2} N/m are joined in ${ser ? 'series' : 'parallel'} and carry a ${fmt(m)} kg mass. Period of oscillation?`, opts, ans,
      why: 'Series: 1/k = 1/k₁ + 1/k₂ (softer). Parallel: k = k₁ + k₂ (stiffer). T = 2π√(m/k).',
      steps: [`k = ${fmt(ke)} N/m.`, `T = 2π√(${fmt(m)}/${fmt(ke)}) = 2π × ${s}`, `= ${P(2 * s)}`], _check: { k1, k2, ser, m } }
  },
  shmEnergy(r) {
    const n = pick(r, ['2', '3', '4', '√2']), nv = n === '√2' ? 2 : +n * +n
    const right = ratio(nv - 1, 1), w = n === '√2' ? ['2 : 1', '1 : 2', '3 : 1', '1 : 3'] : [ratio(+n - 1, 1), ratio(1, nv - 1), ratio(nv, 1), ratio(nv + 1, 1)]
    const { opts, ans } = opt4(r, right, w)
    return { q: `A particle in SHM has amplitude A. At displacement x = A/${n}, KE : PE = ?`, opts, ans,
      why: 'PE = ½kx², KE = ½k(A² − x²).',
      steps: [`x² = A²/${nv}.`, `KE : PE = (A² − x²) : x² = (${nv} − 1) : 1`, `= ${right}`], _check: { n } }
  },
  shmPend(r) {
    if (r() < 0.5) {
      const [p, c] = pick(r, [[21, 10], [44, 20], [69, 30], [-19, -10], [125, 50], [-36, -20]]), pc = (x) => (x > 0 ? '+' : '') + fmt(x) + '%'
      const { opts, ans } = opt4(r, pc(c), [pc(p / 2), pc(p), pc(-c), pc(2 * p)])
      return { q: `A simple pendulum's length is ${p > 0 ? 'increased' : 'decreased'} by ${Math.abs(p)}%. Percentage change in its period?`, opts, ans,
        why: 'T ∝ √L. The p/2 shortcut only works for small changes: use the exact root.',
        steps: [`L → ${fmt(1 + p / 100)}L.`, `T → √${fmt(1 + p / 100)} T = ${fmt(1 + c / 100)}T.`, `Change = ${pc(c)}`], _check: { p } }
    }
    const [k, gt] = pick(r, [[4, 'one-fourth of'], [9, 'one-ninth of'], [0.25, '4 times']]), T0 = pick(r, [1, 2, 3]), s = (x) => `${fmt(x)} s`
    const { opts, ans } = opt4(r, s(T0 * Math.sqrt(k)), [s(T0 * k), s(T0 / Math.sqrt(k)), s(T0), s(T0 / k)])
    return { q: `A pendulum has period ${T0} s on Earth. On a planet where g is ${gt} Earth's, its period is?`, opts, ans, why: 'T = 2π√(L/g): smaller g → slower swing.',
      steps: [`T ∝ 1/√g; g → g/${fmt(k)}.`, `T = ${T0} × √${fmt(k)}`, `= ${s(T0 * Math.sqrt(k))}`], _check: { k, T0 } }
  },
  // ---------- p14 Waves ----------
  waveString(r) {
    const H = (x) => `${fmt(x)} Hz`
    if (r() < 0.5) {
      const [T, mu] = pick(r, [[100, 0.01], [400, 0.01], [90, 0.1], [160, 0.1], [250, 0.1], [36, 0.01]]), L = pick(r, [0.5, 1, 2]), v = Math.sqrt(T / mu), f = v / (2 * L)
      const { opts, ans } = opt4(r, H(f), [H(v / L), H(v / (4 * L)), H(T / mu / (2 * L)), H(2 * v / L)])
      return { q: `A string fixed at both ends: length ${L} m, tension ${T} N, mass per length ${mu} kg/m. Fundamental frequency?`, opts, ans, why: 'v = √(T/μ); fundamental f = v/2L (node at each end).',
        steps: [`v = √(${T}/${mu}) = ${fmt(v)} m/s.`, `f = ${fmt(v)}/(2 × ${L})`, `= ${H(f)}`], _check: { T, mu, L } }
    }
    const [desc, tf, lf, mf] = pick(r, [['tension is made 4 times', 4, 1, 1], ['tension is made 9 times', 9, 1, 1], ['tension is cut to one-fourth', 0.25, 1, 1], ['length is doubled', 1, 2, 1], ['length is halved and tension made 4 times', 4, 0.5, 1], ['mass per unit length is made 4 times', 1, 1, 4]])
    const f0 = pick(r, [100, 200, 256]), f = f0 * Math.sqrt(tf / mf) / lf
    const { opts, ans } = opt4(r, H(f), [H(f0 * tf / (mf * lf)), H(f0 * Math.sqrt(tf / mf) * lf), H(f0), H(f0 * Math.sqrt(mf / tf) / lf)])
    return { q: `A stretched string's fundamental is ${f0} Hz. If its ${desc}, new fundamental?`, opts, ans, why: 'f = (1/2L)√(T/μ).',
      steps: ['f ∝ √T / (L√μ).', `Factor = √${fmt(tf / mf)} / ${fmt(lf)} = ${fmt(Math.sqrt(tf / mf) / lf)}.`, `= ${H(f)}`], _check: { f0, tf, lf, mf } }
  },
  wavePipe(r) {
    const L = pick(r, [0.85, 0.17, 0.34, 0.5, 0.25]), open = r() < 0.5, w = pick(r, [0, 1, 2]), names = ['fundamental', 'first overtone', 'second overtone']
    const fo = (k) => (k + 1) * 340 / (2 * L), fc = (k) => (2 * k + 1) * 340 / (4 * L), H = (x) => `${fmt(x)} Hz`
    const right = open ? fo(w) : fc(w)
    const { opts, ans } = opt4(r, H(right), [H(open ? fc(w) : fo(w)), H(open ? (2 * w + 1) * 340 / (2 * L) : (w + 1) * 340 / (4 * L)), H(w ? (open ? fo(0) : fc(0)) : 2 * right), H(right / 2), H(3 * right)])
    return { q: `${open ? 'An open' : 'A closed'} organ pipe is ${fmt(L * 100)} cm long (v = 340 m/s). Frequency of its ${names[w]}?`, opts, ans,
      why: 'Open pipe: all harmonics, f₁ = v/2L. Closed pipe: odd harmonics only, f₁ = v/4L.',
      steps: [`f₁ = 340/(${open ? 2 : 4} × ${L}) = ${H(open ? fo(0) : fc(0))}.`, `${names[w]} = ${open ? w + 1 : 2 * w + 1} × f₁`, `= ${H(right)}`], _check: { L, open, w } }
  },
  waveBeats(r) {
    const fA = pick(r, [256, 320, 384, 512]), b = pick(r, [4, 5, 6]), wax = r() < 0.5, dec = r() < 0.5, b2 = dec ? b - pick(r, [1, 2, 3]) : b + 2
    const fB = (wax === dec) ? fA + b : fA - b, H = (x) => `${x} Hz`
    const { opts, ans } = opt4(r, H(fB), [H(fB === fA + b ? fA - b : fA + b), H(fA + b2), H(fA - b2)])
    return { q: `Fork A (${fA} Hz) gives ${b} beats/s with fork B. B is ${wax ? 'loaded with wax' : 'filed'}; the beats ${dec ? 'drop' : 'rise'} to ${b2}/s. Frequency of B?`, opts, ans,
      why: 'Wax lowers a fork\'s frequency; filing raises it. Check which guess moves closer to/away from A.',
      steps: [`B = ${fA} ± ${b}.`, `${wax ? 'Wax lowers' : 'Filing raises'} B; beats ${dec ? 'fell' : 'rose'}, so B was ${fB > fA ? 'above' : 'below'} A.`, `B = ${H(fB)}`], _check: { fA, b, wax, dec } }
  },
  waveDoppler(r) {
    const [who, toward, s, f] = pick(r, [['s', true, 34, 900], ['s', false, 34, 1100], ['s', true, 68, 800], ['s', false, 68, 1200], ['o', true, 34, 1000], ['o', true, 68, 500], ['o', false, 34, 1000], ['o', false, 68, 500]])
    const v = 340, sgn = toward ? 1 : -1, H = (x) => `${fmt(x)} Hz`
    const right = who === 's' ? f * v / (v - sgn * s) : f * (v + sgn * s) / v
    const other = who === 's' ? f * (v + sgn * s) / v : f * v / (v - sgn * s)
    const flip = who === 's' ? f * v / (v + sgn * s) : f * (v - sgn * s) / v
    const { opts, ans } = opt4(r, H(right), [H(other), H(flip), H(f), H(2 * f - right)])
    return { q: who === 's' ? `A ${f} Hz source moves ${toward ? 'towards' : 'away from'} a still listener at ${s} m/s (v = 340 m/s). Frequency heard?` : `A listener moves ${toward ? 'towards' : 'away from'} a still ${f} Hz source at ${s} m/s (v = 340 m/s). Frequency heard?`, opts, ans,
      why: 'f′ = f (v ± v_o)/(v ∓ v_s): approach raises the pitch. Source speed goes in the denominator.',
      steps: [who === 's' ? `f′ = f·v/(v ${toward ? '−' : '+'} v_s).` : `f′ = f(v ${toward ? '+' : '−'} v_o)/v.`, who === 's' ? `= ${f} × 340/${v - sgn * s}` : `= ${f} × ${v + sgn * s}/340`, `= ${H(right)}`], _check: { who, toward, s, f } }
  },
  // ---------- p15 Electric Charges & Fields ----------
  coulombChange(r) {
    const W = { doubled: [2, 1], tripled: [3, 1], halved: [1, 2], unchanged: [1, 1] }
    const q1 = pick(r, ['doubled', 'tripled', 'unchanged']), q2 = pick(r, ['doubled', 'halved', 'unchanged']), dd = pick(r, ['doubled', 'halved', 'tripled']), K = r() < 0.3 ? 4 : 1
    const [a1, a2] = W[q1], [b1, b2] = W[q2], [c1, c2] = W[dd]
    const n = a1 * b1 * c2 * c2, d = a2 * b2 * c1 * c1 * K
    const { opts, ans } = opt4(r, times(n, d, 'F'), [times(a1 * b1 * c2, a2 * b2 * c1 * K, 'F'), times(a1 * b1 * c1 * c1, a2 * b2 * c2 * c2 * K, 'F'), K > 1 ? times(n, d / K, 'F') : times(2 * n, d, 'F'), times(n, 2 * d, 'F'), 'F'])
    return { q: `Two point charges exert force F. One charge is ${q1}, the other ${q2}, and their separation ${dd}${K > 1 ? ', all in a medium of K = 4' : ''}. New force?`, opts, ans,
      why: 'F = kq₁q₂/(Kr²): charges multiply, distance enters squared, K divides.',
      steps: [`Charges: × ${fr(a1 * b1, a2 * b2)}. Distance² : × ${fr(c1 * c1, c2 * c2)}${K > 1 ? '; K = 4' : ''}.`, `F′ = F × ${fr(a1 * b1, a2 * b2)} ÷ ${fr(c1 * c1 * K, c2 * c2)}`, `= ${times(n, d, 'F')}`], _check: { q1, q2, dd, K } }
  },
  coulombNull(r) {
    const [q1, q2] = pick(r, [[1, 4], [4, 9], [1, 9], [1, -4], [1, -9], [4, -9]]), d = pick(r, [30, 60, 90]), like = q2 > 0
    const s1 = Math.sqrt(q1), s2 = Math.sqrt(Math.abs(q2))
    const bet = (x) => `${fmt(x)} cm from A, between A and B`, out = (x) => `${fmt(x)} cm from A, on the far side of A`
    const xIn = d * s1 / (s1 + s2), xOut = d * s1 / (s2 - s1)
    const right = like ? bet(xIn) : out(xOut)
    const { opts, ans } = opt4(r, right, like ? [bet(d - xIn), bet(d * q1 / (q1 + q2)), out(xOut), out(xIn)] : [bet(xIn), out(d * q1 / (Math.abs(q2) - q1)), bet(d / 2), out(d)])
    return { q: `Charges +${q1} μC (A) and ${like ? '+' : '−'}${Math.abs(q2)} μC (B) are ${d} cm apart. Where is the electric field zero?`, opts, ans,
      why: like ? 'Like charges: the zero lies between them, nearer the smaller charge.' : 'Unlike charges: the zero lies outside, beyond the smaller charge.',
      steps: [like ? `${q1}/x² = ${q2}/(${d} − x)².` : `${q1}/x² = ${Math.abs(q2)}/(${d} + x)².`, like ? `x/(${d} − x) = √${q1}/√${q2} = ${s1}/${s2}.` : `(${d} + x)/x = ${s2}/${s1}.`, `x = ${fmt(like ? xIn : xOut)} cm`], _check: { q1, q2, d } }
  },
  dipoleField(r) {
    const [s, st, c3] = pick(r, [[1, 'r', [1, 1]], [2, '2r', [8, 1]], [0.5, 'r/2', [1, 8]]]), fromAx = r() < 0.5
    const [sn, sd] = c3, s2 = s === 2 ? [4, 1] : s === 0.5 ? [1, 4] : [1, 1]
    const right = fromAx ? times(sd, 2 * sn, 'E') : times(2 * sd, sn, 'E')
    const { opts, ans } = opt4(r, right, [times(sd, sn, 'E'), fromAx ? times(2 * sd, sn, 'E') : times(sd, 2 * sn, 'E'), fromAx ? times(s2[1], 2 * s2[0], 'E') : times(2 * s2[1], s2[0], 'E'), times(4 * sd, sn, 'E'), times(sd, 4 * sn, 'E')])
    return { q: `A short dipole gives field E at distance r on its ${fromAx ? 'axis' : 'equatorial line'}. Field at ${st} on its ${fromAx ? 'equatorial line' : 'axis'}?`, opts, ans,
      why: 'E(axial) = 2kp/r³, E(equatorial) = kp/r³: both fall as 1/r³.',
      steps: [`${fromAx ? 'Axial' : 'Equatorial'}: E = ${fromAx ? '2' : ''}kp/r³.`, `${fromAx ? 'Equatorial' : 'Axial'} at ${st}: ${fromAx ? '' : '2'}kp/(${st})³.`, `= ${right}`], _check: { s, fromAx } }
  },
  // ---------- p16 Potential & Capacitance ----------
  capCombo(r) {
    const serFirst = r() < 0.5, u = (x) => `${fmt(x)} μF`
    const [C1, C2, C3] = serFirst ? [...pick(r, [[3, 6], [2, 2], [4, 12], [6, 12], [4, 4], [6, 3]]), pick(r, [1, 2, 4, 5])] : pick(r, [[1, 2, 6], [2, 4, 3], [4, 2, 6], [3, 3, 12], [2, 2, 4], [1, 5, 3]])
    const A = C1 * C2 / (C1 + C2) + C3, B = (C1 + C2) * C3 / (C1 + C2 + C3), all = 1 / (1 / C1 + 1 / C2 + 1 / C3)
    const { opts, ans } = opt4(r, u(serFirst ? A : B), [u(serFirst ? B : A), u(C1 + C2 + C3), u(all), u(serFirst ? C1 * C2 / (C1 + C2) : C1 + C2)])
    return { q: `${C1} μF and ${C2} μF are in ${serFirst ? 'series' : 'parallel'}; this pair is in ${serFirst ? 'parallel' : 'series'} with ${C3} μF. Net capacitance?`, opts, ans,
      why: 'Capacitors: parallel add; series combine like 1/C = 1/C₁ + 1/C₂ (opposite of resistors).',
      steps: serFirst ? [`Pair: ${C1}·${C2}/(${C1 + C2}) = ${fmt(C1 * C2 / (C1 + C2))} μF.`, `+ ${C3} = ${u(A)}`] : [`Pair: ${C1} + ${C2} = ${C1 + C2} μF.`, `${C1 + C2}·${C3}/(${C1 + C2 + C3}) = ${u(B)}`], _check: { C1, C2, C3, serFirst } }
  },
  capDielectric(r) {
    const K = pick(r, [2, 3, 4]), conn = r() < 0.5, qty = pick(r, ['energy', 'charge', 'voltage'])
    const [base, unit, what, has] = { energy: [pick(r, [60, 90, 120]), 'μJ', 'energy stored', 'stores'], charge: [pick(r, [20, 40, 60]), 'μC', 'charge', 'holds a charge of'], voltage: [pick(r, [12, 24, 60]), 'V', 'potential difference', 'is at'] }[qty]
    const f = { energy: conn ? K : 1 / K, charge: conn ? K : 1, voltage: conn ? 1 : 1 / K }[qty], o = { energy: conn ? 1 / K : K, charge: conn ? 1 : K, voltage: conn ? 1 / K : 1 }[qty]
    const x = (m) => `${fmt(base * m)} ${unit}`
    const { opts, ans } = opt4(r, x(f), [x(o), x(1), x(f > 1 || o < 1 ? K * K : 1 / (K * K)), x(K), x(1 / K)])
    return { q: `A capacitor ${has} ${base} ${unit}. It ${conn ? 'stays connected to its battery' : 'is first disconnected from the battery'}, then a K = ${K} slab fills the gap. New ${what}?`, opts, ans,
      why: conn ? 'Battery on: V stays fixed; C → KC, so Q and U grow K times.' : 'Isolated: Q stays fixed; C → KC, so V and U drop K times.',
      steps: [conn ? 'V fixed, C × K.' : 'Q fixed, C × K.', qty === 'energy' ? (conn ? 'U = ½CV² → × K.' : 'U = Q²/2C → ÷ K.') : qty === 'charge' ? (conn ? 'Q = CV → × K.' : 'Q unchanged.') : (conn ? 'V unchanged.' : 'V = Q/C → ÷ K.'), `= ${x(f)}`], _check: { K, conn, qty, base } }
  },
  capShare(r) {
    const [C1, C2] = pick(r, [[2, 2], [4, 4], [6, 6], [2, 6], [6, 2], [4, 12], [12, 6]]), V = pick(r, [10, 20, 30]), J = (x) => `${fmt(x)} μJ`
    const loss = C1 * C2 * V * V / (2 * (C1 + C2))
    const { opts, ans } = opt4(r, J(loss), [J(C1 * V * V / 2), J(C1 * C1 * V * V / (2 * (C1 + C2))), J(2 * loss), J(C1 * V * V), J(loss / 2)])
    return { q: `A ${C1} μF capacitor charged to ${V} V is joined to an uncharged ${C2} μF capacitor. Energy lost as heat?`, opts, ans,
      why: 'Charge is shared (conserved), but energy is not: ΔU = ½·C₁C₂V²/(C₁ + C₂).',
      steps: [`Common V = ${C1}·${V}/${C1 + C2} = ${fmt(C1 * V / (C1 + C2))} V.`, `Before ${fmt(C1 * V * V / 2)} μJ; after ${fmt((C1 + C2) * (C1 * V / (C1 + C2)) ** 2 / 2)} μJ.`, `Lost = ${J(loss)}`], _check: { C1, C2, V } }
  },
  // ---------- p17 Current Electricity ----------
  curDivide(r) {
    const [R2, R3] = pick(r, [[3, 6], [4, 12], [6, 6], [2, 2], [10, 15], [20, 5]]), R1 = pick(r, [1, 2, 3, 4, 5]), I = pick(r, [1, 2, 3])
    const p = R2 * R3 / (R2 + R3), V = I * (R1 + p), A = (x) => `${fmt(x)} A`
    const { opts, ans } = opt4(r, A(I * R3 / (R2 + R3)), [A(I * R2 / (R2 + R3)), A(I), A(V / R2), A(V / (R1 + R2 + R3))])
    return { q: `R₁ = ${R1} Ω in series with (R₂ = ${R2} Ω ∥ R₃ = ${R3} Ω) across an ideal ${fmt(V)} V cell. Current through R₂?`, opts, ans,
      why: 'Current divides inversely to resistance: I₂ = I·R₃/(R₂ + R₃).',
      steps: [`R(eq) = ${R1} + ${fmt(p)} = ${fmt(R1 + p)} Ω → I = ${I} A.`, `I₂ = ${I} × ${R3}/${R2 + R3}`, `= ${A(I * R3 / (R2 + R3))}`], _check: { R1, R2, R3, V } }
  },
  curMeter(r) {
    const l = pick(r, [20, 25, 40, 60, 75, 80]), R = pick(r, [2, 3, 6, 10, 12])
    if (r() < 0.35) {
      const c = (x) => `${fmt(x)} cm`
      const { opts, ans } = opt4(r, c(100 - l), [c(l), c(50), c((100 - l) / 2), c(l / 2)])
      return { q: `A meter bridge balances at ${l} cm from the left with X in the left gap and ${R} Ω in the right. X and R are swapped. New balance point?`, opts, ans,
        why: 'Swapping the gaps swaps the two lengths.', steps: ['X/R = l/(100 − l).', 'Swap → R/X = l′/(100 − l′).', `l′ = ${c(100 - l)}`], _check: { l, R, swap: true } }
    }
    const X = R * l / (100 - l), O = (x) => `${fmt(x)} Ω`
    const { opts, ans } = opt4(r, O(X), [O(R * (100 - l) / l), O(R * l / 100), O(R), O(R * 100 / l)])
    return { q: `Meter bridge: unknown X in the left gap, ${R} Ω in the right. Balance point is ${l} cm from the left end. X?`, opts, ans,
      why: 'Balanced bridge: X/R = l/(100 − l), each length on its own side.',
      steps: [`X/${R} = ${l}/${100 - l}.`, `X = ${R} × ${l}/${100 - l}`, `= ${O(X)}`], _check: { l, R, swap: false } }
  },
  curBulbs(r) {
    const [P1, P2] = pick(r, [[100, 100], [60, 40], [100, 25], [40, 40], [60, 30], [200, 50]]), one = r() < 0.5, W = (x) => `${fmt(x)} W`
    const tot = P1 * P2 / (P1 + P2), p1 = P1 * P2 * P2 / (P1 + P2) ** 2
    const { opts, ans } = one ? opt4(r, W(p1), [W(P1), W(P1 / 2), W(P2 * P1 * P1 / (P1 + P2) ** 2), W(tot)]) : opt4(r, W(tot), [W(P1 + P2), W((P1 + P2) / 2), W(Math.abs(P1 - P2) || P1 / 4), W(Math.sqrt(P1 * P2))])
    return { q: `Bulbs rated ${P1} W and ${P2} W (both 220 V) are joined in series across 220 V. ${one ? `Power drawn by the ${P1} W bulb` : 'Total power drawn'}?`, opts, ans,
      why: 'Fixed R = V²/P for each bulb; in series the lower-rated (higher R) bulb glows brighter.',
      steps: [`R = 220²/P: R₁ ∝ 1/${P1}, R₂ ∝ 1/${P2}.`, one ? `P₁ = I²R₁ = P₁·P₂²/(P₁ + P₂)²` : 'P = V²/(R₁ + R₂) = P₁P₂/(P₁ + P₂)', `= ${W(one ? p1 : tot)}`], _check: { P1, P2, one } }
  },
  curCells(r) {
    const r1 = pick(r, [0.5, 1]), r2 = pick(r, [0.5, 1]), tot = pick(r, [4, 5, 8]), R = tot - r1 - r2, E1 = pick(r, [6, 10, 12]), E2 = pick(r, [2, 4])
    const mode = pick(r, ['aid', 'opp', 'term']), aid = mode === 'aid', I = (E1 + (aid ? E2 : -E2)) / tot, A = (x) => `${fmt(x)} A`, V = (x) => `${fmt(x)} V`
    const q = `Cells of ${E1} V (r = ${r1} Ω) and ${E2} V (r = ${r2} Ω) are in series ${aid ? 'aiding' : 'opposing'} each other across ${R} Ω. ${mode === 'term' ? `Terminal voltage of the ${E2} V cell?` : 'Current?'}`
    if (mode === 'term') {
      const { opts, ans } = opt4(r, V(E2 + I * r2), [V(E2 - I * r2), V(E2), V(E1 - I * r1), V(I * R)])
      return { q, opts, ans, why: 'The weaker cell is being charged: current enters its + terminal, so V = E + Ir.',
        steps: [`I = (${E1} − ${E2})/${tot} = ${A(I)}.`, `V = ${E2} + ${fmt(I)} × ${r2}`, `= ${V(E2 + I * r2)}`], _check: { E1, E2, r1, r2, R, mode } }
    }
    const { opts, ans } = opt4(r, A(I), [A((E1 + (aid ? -E2 : E2)) / tot), A((E1 + (aid ? E2 : -E2)) / R), A((E1 + E2) / (tot + 1)), A(E1 / tot)])
    return { q, opts, ans, why: 'Series loop: I = (net emf)/(R + r₁ + r₂); opposing emfs subtract.',
      steps: [`Net emf = ${E1} ${aid ? '+' : '−'} ${E2} = ${aid ? E1 + E2 : E1 - E2} V.`, `Total R = ${R} + ${r1} + ${r2} = ${tot} Ω.`, `I = ${A(I)}`], _check: { E1, E2, r1, r2, R, mode } }
  },
  // ---------- p18 Moving Charges & Magnetism ----------
  magB(r) {
    const type = pick(r, ['loop', 'wire', 'sol']), T = (x, pi) => `${sciP(x, pi)} T`
    if (type === 'loop') {
      const N = pick(r, [1, 10, 100]), I = pick(r, [1, 2, 5]), Rc = pick(r, [5, 10, 20]), c = 2e-7 * N * I / (Rc / 100)
      const { opts, ans } = opt4(r, T(c, true), [T(c, false), T(2 * c, true), T(c / 100, true), T(c / 2, true)])
      return { q: `${N === 1 ? 'A circular loop' : `A ${N}-turn circular coil`} of radius ${Rc} cm carries ${I} A. Magnetic field at its centre?`, opts, ans, why: 'Centre of a coil: B = μ₀NI/2R (μ₀ = 4π × 10⁻⁷).',
        steps: [`B = 4π × 10⁻⁷ × ${N} × ${I}/(2 × ${Rc / 100}).`, `= ${T(c, true)}`], _check: { type, N, I, Rc } }
    }
    if (type === 'wire') {
      const I = pick(r, [2, 5, 10]), rc = pick(r, [1, 2, 5, 10]), c = 2e-7 * I / (rc / 100)
      const { opts, ans } = opt4(r, T(c, false), [T(c, true), T(2 * c, false), T(c / 100, false), T(c / 2, false)])
      return { q: `Magnetic field ${rc} cm from a long straight wire carrying ${I} A?`, opts, ans, why: 'Long wire: B = μ₀I/(2πr) = 2 × 10⁻⁷ I/r (no π left).',
        steps: [`B = 2 × 10⁻⁷ × ${I}/${rc / 100}.`, `= ${T(c, false)}`], _check: { type, I, rc } }
    }
    const n = pick(r, [10, 20, 50]), I = pick(r, [1, 2, 5]), c = 4e-7 * n * 100 * I
    const { opts, ans } = opt4(r, T(c, true), [T(c / 100, true), T(c / 4, true), T(c / 2, true), T(c, false)])
    return { q: `A long solenoid has ${n} turns per cm and carries ${I} A. Magnetic field inside?`, opts, ans, why: 'Solenoid: B = μ₀nI with n in turns per metre.',
      steps: [`n = ${n * 100} turns/m.`, `B = 4π × 10⁻⁷ × ${n * 100} × ${I}`, `= ${T(c, true)}`], _check: { type, n, I } }
  },
  magRadius(r) {
    const [a, b] = pick(r, PAIRS), cond = pick(r, ['speed', 'momentum', 'kinetic energy', 'voltage'])
    const X = (p, c) => { const [m, q] = PART[p]; return { speed: [m * m, q * q], momentum: [1, q * q], 'kinetic energy': [m, q * q], voltage: [m, q] }[c] }   // r² as a fraction
    const R = (c) => { const [n1, d1] = X(a, c), [n2, d2] = X(b, c); return sratio(n1 * d2, n2 * d1) }
    const right = R(cond), inv = right.split(' : ').reverse().join(' : ')
    const { opts, ans } = opt4(r, right, [...['speed', 'momentum', 'kinetic energy', 'voltage'].filter((c) => c !== cond).map(R), inv, '1 : 1', '1 : 2', '2 : 1', '1 : √2'])
    return { q: `${art(a) === 'an' ? 'An' : 'A'} ${a} and ${art(b)} ${b} ${cond === 'voltage' ? 'are accelerated from rest through the same voltage' : `have equal ${cond}`} and enter the same uniform B ⊥ to it. Ratio of radii (${a} : ${b})?`, opts, ans,
      why: 'r = mv/qB = p/qB = √(2mK)/qB = √(2mV/q)/B.',
      steps: [{ speed: 'r ∝ m/q.', momentum: 'r ∝ 1/q.', 'kinetic energy': 'r ∝ √m/q.', voltage: 'r ∝ √(m/q).' }[cond], `${a}: m = ${PART[a][0]}, q = ${PART[a][1]}; ${b}: m = ${PART[b][0]}, q = ${PART[b][1]}.`, `= ${right}`], _check: { a, b, cond } }
  },
  magForce(r) {
    const q = pick(r, [2, 4]), v = pick(r, [1, 2, 5]), B = pick(r, [0.1, 0.5, 2]), th = pick(r, [0, 30, 37, 53, 90, 180])
    const base = q * v * 0.1 * B, s = SIN(th), c = COS(th), N = (x) => `${fmt(Math.abs(x), 4)} N`
    const { opts, ans } = opt4(r, N(base * s), th % 180 === 0 ? [N(base), N(base / 2), N(2 * base)] : [N(base * c), N(base), N(2 * base * s), N(base * s / 2)])
    return { q: `A ${q} μC charge moves at ${v} × 10⁵ m/s at ${th}° to a ${B} T magnetic field. Force on it?${th === 37 || th === 53 ? ' (sin 37° = 3/5)' : ''}`, opts, ans,
      why: 'F = qvB sin θ: zero along the field (0° or 180°), maximum at 90°.',
      steps: [`qvB = ${q} × 10⁻⁶ × ${v} × 10⁵ × ${B} = ${fmt(base, 4)} N.`, `× sin ${th}° = ${fmt(s, 3)}`, `= ${N(base * s)}`], _check: { q, v, B, th } }
  },
  // ---------- p20 Electromagnetic Induction ----------
  emiRod(r) {
    const B = pick(r, [0.5, 1, 2]), L = pick(r, [0.5, 1, 2]), V = (x) => `${fmt(x, 3)} V`
    if (r() < 0.5) {
      const v = pick(r, [2, 4, 10]), e = B * L * v
      const { opts, ans } = opt4(r, V(e), [V(e / 2), V(2 * e), V(B * L / v), V(B * v)])
      return { q: `A ${L} m rod slides at ${v} m/s on rails, ⊥ to a ${B} T field. Induced emf?`, opts, ans, why: 'Motional emf: ε = BLv (all three mutually ⊥).',
        steps: ['ε = BLv.', `= ${B} × ${L} × ${v}`, `= ${V(e)}`], _check: { B, L, v } }
    }
    const w = pick(r, [10, 20, 50]), e = B * w * L * L / 2
    const { opts, ans } = opt4(r, V(e), [V(2 * e), V(e / 2), V(B * w * L), V(B * w * L * L * 2)])
    return { q: `A ${L} m rod spins at ${w} rad/s about one end, in a plane ⊥ to a ${B} T field. emf between its ends?`, opts, ans, why: 'Each bit moves at ωx: ε = ∫Bωx dx = ½BωL².',
      steps: ['Average speed of the rod = ωL/2.', `ε = ½ × ${B} × ${w} × ${L}²`, `= ${V(e)}`], _check: { B, L, w } }
  },
  emiFlux(r) {
    const N = pick(r, [50, 100, 200]), A = pick(r, [100, 200, 500]), B = pick(r, [0.1, 0.2, 0.5]), t = pick(r, [0.1, 0.2, 0.5])
    const [ev, f] = pick(r, [['The field is switched off', 1], ['The coil is flipped over (180°)', 2], ['The coil is turned until its plane is parallel to B', 1]])
    const e = N * B * A * 1e-4 * f / t, V = (x) => `${fmt(x, 3)} V`
    const { opts, ans } = opt4(r, V(e), [V(f === 2 ? e / 2 : 2 * e), V(e / N), V(e * 1e4), f === 2 ? '0 V' : V(e / 2)])
    return { q: `A ${N}-turn coil of area ${A} cm² lies ⊥ to a ${B} T field. ${ev} in ${t} s. Average induced emf?`, opts, ans,
      why: 'ε = NΔΦ/Δt. Flipping reverses the flux: ΔΦ = 2BA, not 0.',
      steps: [`Φ per turn = ${B} × ${A} × 10⁻⁴ = ${fmt(B * A * 1e-4, 4)} Wb.`, `ΔΦ = ${f === 2 ? '2BA' : 'BA'} per turn.`, `ε = ${N} × ${fmt(B * A * 1e-4 * f, 4)}/${t} = ${V(e)}`], _check: { N, A, B, t, ev } }
  },
  emiL(r) {
    const L = pick(r, [0.1, 0.2, 0.5, 2]), I = pick(r, [2, 4, 5, 10])
    if (r() < 0.5) {
      const J = (x) => `${fmt(x, 3)} J`, U = L * I * I / 2
      const { opts, ans } = opt4(r, J(U), [J(2 * U), J(L * I / 2), J(U / 2), J(L * I)])
      return { q: `A ${L} H inductor carries a steady ${I} A. Magnetic energy stored?`, opts, ans, why: 'U = ½LI² (like ½mv²).',
        steps: ['U = ½LI².', `= ½ × ${L} × ${I}²`, `= ${J(U)}`], _check: { L, I } }
    }
    const t = pick(r, [10, 20, 50]), rev = r() < 0.5, e = L * (rev ? 2 * I : I) / (t * 1e-3), V = (x) => `${fmt(x, 3)} V`
    const { opts, ans } = opt4(r, V(e), rev ? [V(e / 2), '0 V', V(e / 1000), V(2 * e)] : [V(2 * e), V(e / 1000), V(e / 2), V(L * I * t)])
    return { q: `Current in a ${L} H coil ${rev ? `reverses from +${I} A to −${I} A` : `falls from ${I} A to 0`} in ${t} ms. Average self-induced emf?`, opts, ans,
      why: 'ε = L ΔI/Δt; a reversal changes I by 2I.',
      steps: [`ΔI = ${rev ? 2 * I : I} A, Δt = ${t} × 10⁻³ s.`, `ε = ${L} × ${rev ? 2 * I : I}/${fmt(t * 1e-3, 3)}`, `= ${V(e)}`], _check: { L, I, t, rev } }
  },
  // ---------- p21 Alternating Current ----------
  acRms(r) {
    const a = pick(r, [100, 110, 220]), w = pick(r, [100, 120, 200]), ask = pick(r, ['rms', 'f', 'T'])
    const q = `e = ${a}√2 sin(${w}πt) V. ${{ rms: 'rms voltage', f: 'Frequency', T: 'Time period' }[ask]}?`
    if (ask === 'rms') {
      const { opts, ans } = opt4(r, `${a} V`, [`${a}√2 V`, `${2 * a} V`, `${fmt(a / 2)}√2 V`])
      return { q, opts, ans, why: 'V(rms) = V₀/√2.', steps: [`V₀ = ${a}√2 V.`, `V(rms) = ${a}√2/√2 = ${a} V`], _check: { a, w, ask } }
    }
    if (ask === 'f') {
      const H = (x) => `${fmt(x)} Hz`
      const { opts, ans } = opt4(r, H(w / 2), [H(w), `${w}π Hz`, H(2 * w)])
      return { q, opts, ans, why: 'ω = 2πf, so f = ω/2π.', steps: [`ω = ${w}π rad/s.`, `f = ${w}π/2π = ${H(w / 2)}`], _check: { a, w, ask } }
    }
    const s = (x) => `${fmt(x, 4)} s`
    const { opts, ans } = opt4(r, s(2 / w), [s(1 / w), s(4 / w), s(1 / (w * Math.PI))])
    return { q, opts, ans, why: 'T = 2π/ω.', steps: [`ω = ${w}π rad/s.`, `T = 2π/${w}π = ${s(2 / w)}`], _check: { a, w, ask } }
  },
  acLCR(r) {
    const [R, X] = pick(r, [[30, 40], [40, 30], [60, 80], [80, 60], [6, 8], [8, 6]]), Z = Math.hypot(R, X), ind = r() < 0.5
    const base = pick(r, [20, 50, 100]), XL = ind ? base + X : base, XC = ind ? base : base + X, I = pick(r, [2, 4, 5]), V = I * Z, ask = pick(r, ['I', 'pf', 'P'])
    const q = `Series LCR across ${fmt(V)} V rms: R = ${R} Ω, X_L = ${XL} Ω, X_C = ${XC} Ω. ${{ I: 'rms current', pf: 'Power factor', P: 'Average power' }[ask]}?`
    const A = (x) => `${fmt(x)} A`, W = (x) => `${fmt(x)} W`
    const { opts, ans } = ask === 'I' ? opt4(r, A(I), [A(V / R), A(V / (R + X)), A(V / Math.sqrt(R * R + XL * XL + XC * XC)), A(V / X)])
      : ask === 'pf' ? opt4(r, fmt(R / Z), [fmt(X / Z), '1', fmt(R / (R + X)), fmt(R / XL)])
        : opt4(r, W(I * I * R), [W(V * I), W(I * I * X), W(V * V / R), W(I * I * Z)])
    return { q, opts, ans, why: 'Z = √(R² + (X_L − X_C)²); cos φ = R/Z; only R takes average power.',
      steps: [`X_L − X_C = ${fmt(XL - XC)} Ω → Z = ${fmt(Z)} Ω.`, ask === 'I' ? `I = ${fmt(V)}/${fmt(Z)}` : ask === 'pf' ? `cos φ = ${R}/${fmt(Z)}` : `I = ${I} A; P = I²R = ${I}² × ${R}`, `= ${ask === 'I' ? A(I) : ask === 'pf' ? fmt(R / Z) : W(I * I * R)}`], _check: { R, XL, XC, V, ask } }
  },
  acRes(r) {
    const H = (x) => `${fmt(x)} Hz`
    if (r() < 0.55) {
      const [a, b] = pick(r, [[1, 1], [4, 1], [1, 4], [1, 16], [4, 4], [1, 25], [4, 25]]), f = 500 / Math.sqrt(a * b)
      const { opts, ans } = opt4(r, H(f), [H(2 * f), H(500 * Math.sqrt(a * b)), H(500 / (a * b)), H(f / 2), H(2 * Math.PI * f)])
      return { q: `Series LC circuit: L = ${a}/π H, C = ${b}/π μF. Resonant frequency?`, opts, ans, why: 'f₀ = 1/(2π√(LC)); the π in L and C cancels the 2π neatly.',
        steps: [`√(LC) = √(${a * b} × 10⁻⁶)/π = ${fmt(Math.sqrt(a * b))} × 10⁻³/π.`, `f₀ = 1/(2π × that) = 500/${fmt(Math.sqrt(a * b))}`, `= ${H(f)}`], _check: { a, b } }
    }
    const [k, kt] = pick(r, [[4, '4 times'], [9, '9 times'], [0.25, 'one-fourth']]), f0 = pick(r, [300, 600, 900])
    const { opts, ans } = opt4(r, H(f0 / Math.sqrt(k)), [H(f0 / k), H(f0 * Math.sqrt(k)), H(f0 * k), H(f0)])
    return { q: `An LC circuit resonates at ${f0} Hz. If C is made ${kt} as large (L fixed), new resonant frequency?`, opts, ans, why: 'f₀ ∝ 1/√(LC).',
      steps: ['f₀ ∝ 1/√C.', `f = ${f0}/√${fmt(k)}`, `= ${H(f0 / Math.sqrt(k))}`], _check: { k, f0 } }
  },
  // ---------- p23 Ray Optics ----------
  rayMirror(r) {
    const [type, F, U] = pick(r, [['concave', 10, 15], ['concave', 10, 20], ['concave', 20, 30], ['concave', 10, 5], ['concave', 15, 10], ['concave', 20, 60], ['convex', 20, 20], ['convex', 10, 30], ['convex', 30, 60], ['convex', 20, 60]])
    const f = type === 'concave' ? -F : F, u = -U, v = 1 / (1 / f - 1 / u), c = (x) => `${sg(x)} cm`
    const lens = 1 / (1 / f + 1 / u), mag = F * U / (F + U)
    const { opts, ans } = opt4(r, c(v), [c(-v), c(lens), c(-lens), c(mag), c(-mag), c(F), c(-F), c(U)])
    return { q: `An object is ${U} cm in front of a ${type} mirror of focal length ${F} cm. Image distance v (Cartesian signs)?`, opts, ans,
      why: `Mirror: 1/v + 1/u = 1/f; u = −${U}, f = ${sg(f)} (${type}).`,
      steps: [`1/v = 1/f − 1/u = 1/(${fmt(f)}) + 1/${U}.`, `v = ${c(v)}`, v < 0 ? 'Negative: real image in front of the mirror.' : 'Positive: virtual image behind the mirror.'], _check: { type, F, U } }
  },
  rayLens(r) {
    const mode = pick(r, ['P', 'm', 'liq'])
    if (mode === 'P') {
      const f1 = pick(r, [20, 25, 50, 10]), f20 = pick(r, [-40, -50, -100, 50, 20]), f2 = f20 === -f1 ? -40 : f20, P = 100 / f1 + 100 / f2, D = (x) => `${sg(x)} D`
      const { opts, ans } = opt4(r, D(P), [D(100 / f1 - 100 / f2), D(1 / f1 + 1 / f2), D(100 / (f1 + f2)), D(-P)])
      return { q: `Thin lenses of focal length ${sg(f1)} cm and ${sg(f2)} cm are in contact. Net power?`, opts, ans, why: 'Powers add: P = 100/f(cm) each, signs kept.',
        steps: [`P₁ = 100/${sg(f1)} = ${sg(100 / f1)} D; P₂ = ${sg(100 / f2)} D.`, `P = ${D(P)}`], _check: { mode, f1, f2 } }
    }
    if (mode === 'm') {
      const [F, U] = pick(r, [[20, 30], [10, 15], [20, 10], [10, 20], [20, 60], [10, 5]]), v = 1 / (1 / F - 1 / U), m = v / -U
      const { opts, ans } = opt4(r, sg(m), [sg(-m), sg(1 / m), sg(-1 / m), sg(2 * m), sg(-2 * m), sg(m / 2)])
      return { q: `An object is ${U} cm from a convex lens of focal length ${F} cm. Magnification?`, opts, ans, why: 'Lens: 1/v − 1/u = 1/f and m = v/u (no minus sign, unlike a mirror).',
        steps: [`1/v = 1/${F} + 1/(${fmt(-U)}) → v = ${sg(v)} cm.`, `m = v/u = ${sg(v)}/(${fmt(-U)})`, `= ${sg(m)}`], _check: { mode, F, U } }
    }
    const [nls, nl] = pick(r, [['4/3', 4 / 3], ['1.25', 1.25], ['1.6', 1.6], ['1.5', 1.5]]), f = pick(r, [10, 15, 20]), c = (x) => `${sg(x)} cm`
    const inf = '∞ (acts like a plane sheet)', k = nl === 1.5 ? null : 0.5 / (1.5 / nl - 1)
    const right = k === null ? inf : c(f * k)
    const { opts, ans } = opt4(r, right, k === null ? [c(f), c(4 * f), c(-f), c(2 * f)] : [c(f * nl), c(-f * k), c(f), inf, c(f / k)])
    return { q: `A glass lens (μ = 1.5) has f = ${sg(f)} cm in air. Its focal length inside a liquid of μ = ${nls}?`, opts, ans,
      why: "Lens maker: 1/f ∝ (μ_lens/μ_medium − 1). If μ_liquid > μ_glass, a convex lens diverges.",
      steps: [`f_liq/f_air = (1.5 − 1)/(1.5/${nls} − 1).`, k === null ? 'Denominator = 0 → f → ∞.' : `= ${fmt(k)}`, `f = ${right}`], _check: { mode, nl, f } }
  },
  rayTIR(r) {
    const [a, av, b, bv, C] = pick(r, [['2', 2, '1', 1, 30], ['√2', Math.SQRT2, '1', 1, 45], ['2', 2, '√3', Math.sqrt(3), 60], ['2.5', 2.5, '1.5', 1.5, 37], ['2', 2, '1.6', 1.6, 53], ['5/3', 5 / 3, '1', 1, 37], ['1.25', 1.25, '1', 1, 53]])
    const rev = r() < 0.2, no = 'TIR not possible', D = (x) => `${x}°`
    const others = [30, 37, 45, 53, 60].filter((x) => x !== C && x !== 90 - C).map(D)
    const { opts, ans } = opt4(r, rev ? no : D(C), rev ? [D(C), D(90 - C), ...others] : [D(90 - C), no, ...others])
    return { q: `Light goes from a medium of μ = ${rev ? b : a} into one of μ = ${rev ? a : b}. Critical angle for total internal reflection? (sin 37° = 3/5)`, opts, ans,
      why: 'TIR needs denser → rarer; then sin C = μ(rarer)/μ(denser).',
      steps: rev ? ['Here light goes from rarer to denser.', 'It bends towards the normal: no critical angle.'] : [`sin C = ${b}/${a} = ${fmt(bv / av, 3)}.`, `C = ${D(C)}`], _check: { av, bv, rev } }
  },
  rayPrism(r) {
    const D = (x) => `${fmt(x)}°`
    if (r() < 0.55) {
      const [A, ns, n] = pick(r, [[60, '√3', Math.sqrt(3)], [60, '√2', Math.SQRT2], [90, '√2', Math.SQRT2]]), askI = A === 60 && r() < 0.4
      const half = (Math.asin(n * Math.sin(A * Math.PI / 360)) * 180 / Math.PI), d = Math.round(2 * half - A), i = Math.round(half)
      const right = askI ? D(i) : D(d)
      const { opts, ans } = opt4(r, right, [D((n - 1) * A), D(A), askI ? D(d) : D(i), D(d / 2), D(2 * d)])
      return { q: `A prism has angle ${A}° and μ = ${ns}. ${askI ? 'Angle of incidence at minimum deviation' : 'Angle of minimum deviation'}?`, opts, ans,
        why: 'μ = sin((A + δm)/2)/sin(A/2); the thin-prism δ = (μ − 1)A holds only for small A.',
        steps: [`sin((A + δ)/2) = ${ns} × sin ${A / 2}° = ${fmt(n * Math.sin(A * Math.PI / 360), 3)}.`, `(A + δ)/2 = ${i}° → δ = ${D(d)}.`, askI ? `i = (A + δ)/2 = ${D(i)}` : `δm = ${D(d)}`], _check: { A, n, askI } }
    }
    const A = pick(r, [4, 5, 6, 10]), n = pick(r, [1.5, 1.6, 1.4])
    const { opts, ans } = opt4(r, D((n - 1) * A), [D(n * A), D(A), D((n - 1) * A / 2), D((n + 1) * A)])
    return { q: `A thin prism of angle ${A}° has μ = ${n}. Deviation it produces?`, opts, ans, why: 'Thin prism: δ = (μ − 1)A.',
      steps: ['δ = (μ − 1)A.', `= ${fmt(n - 1)} × ${A}`, `= ${D((n - 1) * A)}`], _check: { A, n, thin: true } }
  },
  // ---------- p24 Wave Optics ----------
  ydse(r) {
    const lam = pick(r, [400, 500, 600]), D = pick(r, [1, 1.5, 2]), d = pick(r, [0.2, 0.3, 0.5, 1]), water = r() < 0.35
    const b = lam * D / (d * 1000), bw = water ? b * 0.75 : b, mm = (x) => `${fmt(x, 3)} mm`
    const { opts, ans } = opt4(r, mm(bw), water ? [mm(b), mm(b * 4 / 3), mm(bw * 10), mm(bw / 2)] : [mm(10 * b), mm(b / 10), mm(2 * b), mm(b / 2)])
    return { q: `YDSE: λ = ${lam} nm, slits ${d} mm apart, screen ${D} m away${water ? ', whole set-up in water (μ = 4/3)' : ''}. Fringe width?`, opts, ans,
      why: water ? 'β = λD/d, and in a medium λ → λ/μ, so β shrinks μ times.' : 'β = λD/d.',
      steps: [`β = ${lam} × 10⁻⁹ × ${D}/(${d} × 10⁻³).`, `= ${mm(b)}`, ...(water ? [`÷ 4/3 → ${mm(bw)}`] : [])], _check: { lam, D, d, water } }
  },
  malus(r) {
    const I0 = pick(r, [32, 64, 80]), th = pick(r, [30, 45, 60]), mode = pick(r, ['pol', 'two', 'three'])
    const c = Math.cos(th * Math.PI / 180), s = Math.sin(th * Math.PI / 180), W = (x) => `${fmt(x)} W/m²`
    const right = { pol: I0 * c * c, two: I0 / 2 * c * c, three: I0 / 2 * c * c * s * s }[mode]
    const q = { pol: `Polarised light of intensity ${I0} W/m² meets a polariser whose axis is at ${th}° to its plane of polarisation. Transmitted intensity?`,
      two: `Unpolarised light (${I0} W/m²) passes two polarisers whose axes are at ${th}°. Final intensity?`,
      three: `Unpolarised light (${I0} W/m²) meets crossed polarisers with a third between them at ${th}° to the first. Final intensity?` }[mode]
    const wr = { pol: [W(I0 * c), W(I0 * s * s), W(I0 / 2 * c * c), W(I0 / 2)], two: [W(I0 * c * c), W(I0 / 2 * c), W(I0 / 2 * s * s), W(I0 / 2), W(I0 / 4 * c * c), W(I0 * c)], three: ['0 W/m²', W(I0 * c * c * s * s), W(I0 / 2 * c * c), W(I0 / 4)] }[mode]
    const { opts, ans } = opt4(r, W(right), wr)
    return { q, opts, ans, why: 'Unpolarised → first polariser passes half; after that Malus: I = I₀cos²θ at each polariser.',
      steps: [mode === 'pol' ? 'No halving: the light is already polarised.' : `After the first: ${fmt(I0 / 2)} W/m².`, mode === 'three' ? `× cos²${th}° × cos²${90 - th}°` : `× cos²${th}° = ${fmt(c * c)}`, `= ${W(right)}`], _check: { I0, th, mode } }
  },
  ydseInt(r) {
    const [ds, num, den, fn, fd] = pick(r, [['λ/4', 1, 4, 1, 2], ['λ/3', 1, 3, 1, 4], ['λ/6', 1, 6, 3, 4], ['λ/2', 1, 2, 0, 1], ['λ', 1, 1, 1, 1], ['2λ/3', 2, 3, 1, 4]])
    const I = (n, d) => times(n, d, 'I₀'), right = I(fn, fd)
    const { opts, ans } = opt4(r, right, [I(fd - fn, fd), fn ? I(fn, 2 * fd) : I(1, 2), I(1, 2), I(1, 4), I(3, 4), I(1, 1), '0'])
    return { q: `In YDSE the central bright fringe has intensity I₀. Intensity at a point where the path difference is ${ds}?`, opts, ans,
      why: 'φ = 2πΔ/λ and I = I₀cos²(φ/2).',
      steps: [`φ = 2π × ${fr(num, den)} = ${fr(2 * num, den)}π.`, `cos²(φ/2) = cos²(${fr(num, den)}π) = ${fr(fn, fd)}`, `I = ${right}`], _check: { num, den } }
  },
  // ---------- p25 Dual Nature ----------
  photoV(r) {
    const [lam, E] = pick(r, [[124, 10], [248, 5], [310, 4], [200, 6.2], [400, 3.1], [620, 2], [496, 2.5]]), no = 'No photoemission'
    const phis = [1.8, 2, 2.3, 2.5, 3], hi = phis.filter((p) => p > E), lo = phis.filter((p) => p < E)
    const phi = hi.length && r() < 0.2 ? pick(r, hi) : pick(r, lo), V = (x) => `${fmt(x)} V`, emit = E > phi
    const { opts, ans } = opt4(r, emit ? V(E - phi) : no, emit ? [V(E), V(E + phi), V(phi), no] : [V(E - phi), V(E), V(E + phi), V(phi)])
    return { q: `Light of λ = ${lam} nm falls on a metal of work function ${phi} eV. Stopping potential? (hc = 1240 eV nm)`, opts, ans,
      why: 'eV₀ = hν − φ; if hν < φ nothing comes out, however bright the light.',
      steps: [`E = 1240/${lam} = ${fmt(E)} eV.`, emit ? `K(max) = ${fmt(E)} − ${phi} = ${fmt(E - phi)} eV.` : `${fmt(E)} eV < ${phi} eV.`, emit ? `V₀ = ${V(E - phi)}` : 'No electrons are emitted'], _check: { lam, phi } }
  },
  photoDouble(r) {
    const phi = pick(r, [1.5, 2, 2.5]), Vs = pick(r, [1, 1.5, 2, 3]), V = (x) => `${fmt(x)} V`, right = 2 * Vs + phi
    const { opts, ans } = opt4(r, V(right), [V(2 * Vs), V(Vs), V(2 * Vs + 2 * phi), V(Vs + phi)])
    return { q: `Light of frequency ν gives a stopping potential of ${Vs} V on a metal of work function ${phi} eV. Stopping potential at frequency 2ν?`, opts, ans,
      why: 'eV₀ = hν − φ: doubling ν does NOT double V₀ (φ is subtracted once).',
      steps: [`hν = ${Vs} + ${phi} = ${fmt(Vs + phi)} eV.`, `At 2ν: ${fmt(2 * (Vs + phi))} − ${phi}.`, `= ${V(right)}`], _check: { phi, Vs } }
  },
  dbRatio(r) {
    if (r() < 0.3) {
      const k = pick(r, [2, 3]), A = (x) => `${fmt(x, 4)} Å`
      const { opts, ans } = opt4(r, A(1.227 / k), [A(1.227 / (k * k)), A(1.227 * k), A(1.227), A(1.227 * k * k)])
      return { q: `An electron accelerated through 100 V has λ = 1.227 Å. Accelerated through ${100 * k * k} V instead, its λ?`, opts, ans, why: 'λ = h/√(2meV), so λ ∝ 1/√V.',
        steps: [`V × ${k * k}.`, `λ ÷ √${k * k} = ÷ ${k}.`, `= ${A(1.227 / k)}`], _check: { k } }
    }
    const [a, b] = pick(r, PAIRS), cond = pick(r, ['speed', 'momentum', 'kinetic energy', 'voltage'])
    const P2 = (p, c) => { const [m, q] = PART[p]; return { speed: m * m, momentum: 1, 'kinetic energy': m, voltage: m * q }[c] }   // p² (up to a common factor)
    const R = (c) => sratio(P2(b, c), P2(a, c))
    const right = R(cond), inv = right.split(' : ').reverse().join(' : ')
    const { opts, ans } = opt4(r, right, [...['speed', 'momentum', 'kinetic energy', 'voltage'].filter((c) => c !== cond).map(R), inv, '1 : 1', '2 : 1', '1 : 2', '2√2 : 1'])
    return { q: `${art(a) === 'an' ? 'An' : 'A'} ${a} and ${art(b)} ${b} ${cond === 'voltage' ? 'are accelerated from rest through the same voltage' : `have equal ${cond}`}. Ratio of de Broglie wavelengths (${a} : ${b})?`, opts, ans,
      why: 'λ = h/p, with p = mv = √(2mK) = √(2mqV).',
      steps: [{ speed: 'λ ∝ 1/m.', momentum: 'Same p → same λ.', 'kinetic energy': 'λ ∝ 1/√m.', voltage: 'λ ∝ 1/√(mq).' }[cond], `${a}: m = ${PART[a][0]}, q = ${PART[a][1]}; ${b}: m = ${PART[b][0]}, q = ${PART[b][1]}.`, `= ${right}`], _check: { a, b, cond } }
  },
  // ---------- p26 Atoms & Nuclei ----------
  bohrCount(r) {
    const n = pick(r, [3, 4, 5, 6]), mode = pick(r, ['all', 'one', 'balmer']), all = n * (n - 1) / 2
    const right = { all, one: n - 1, balmer: n - 2 }[mode]
    const q = { all: `Electrons in a sample of H atoms are excited to n = ${n}. Maximum number of distinct spectral lines emitted?`,
      one: `A single H atom has its electron in n = ${n}. Maximum number of photons it can emit on its way to n = 1?`,
      balmer: `H atoms are excited to n = ${n}. How many lines of the Balmer series can appear in the emission?` }[mode]
    const { opts, ans } = opt4(r, String(right), [all, n - 1, n - 2, n, n * (n + 1) / 2, all - 1].map(String))
    return { q, opts, ans, why: 'Many atoms: every pair of levels gives a line, n(n − 1)/2. One atom: at most one step at a time, n − 1.',
      steps: [mode === 'all' ? `Pairs of ${n} levels: ${n}(${n - 1})/2.` : mode === 'one' ? `Cascade ${n} → ${n - 1} → … → 1.` : `Balmer lines end on n = 2: from n = 3…${n}.`, `= ${right}`], _check: { n, mode } }
  },
  bohrEnergy(r) {
    const [n2, n1] = pick(r, [[2, 1], [3, 1], [3, 2], [4, 2], [4, 1], [4, 3], [5, 2]]), [sp, Z] = pick(r, [['H', 1], ['He⁺', 2], ['Li²⁺', 3]])
    const k = 1 / (n1 * n1) - 1 / (n2 * n2), E = 13.6 * Z * Z * k, e = (x) => `${fmt(x)} eV`
    const { opts, ans } = opt4(r, e(E), [e(13.6 * k), e(13.6 * Z * k), e(13.6 * Z * Z * (1 / n1 - 1 / n2)), e(13.6 * Z * Z / (n2 * n2)), e(13.6 * Z * Z * (1 / (n1 * n1) + 1 / (n2 * n2)))])
    return { q: `Energy of the photon emitted when the electron in ${sp} falls from n = ${n2} to n = ${n1}? (E₁ of H = −13.6 eV)`, opts, ans,
      why: 'Eₙ = −13.6 Z²/n² eV; photon energy = difference of levels.',
      steps: [`ΔE = 13.6 × ${Z * Z}(1/${n1 * n1} − 1/${n2 * n2}).`, `= 13.6 × ${Z * Z} × ${fmt(k, 4)}`, `= ${e(E)}`], _check: { n1, n2, Z } }
  },
  nucHalf(r) {
    const m0 = pick(r, [64, 80, 160, 200]), T = pick(r, [2, 5, 10]), n = pick(r, [2, 3, 4]), mode = pick(r, ['left', 'gone', 'T']), g = (x) => `${fmt(x)} g`, d = (x) => `${fmt(x)} days`
    if (mode === 'T') {
      const t = n * T
      const { opts, ans } = opt4(r, d(T), [d(t / 2), d(t / (2 ** n - 1)), d(t / (n + 1)), d(t * 2 ** -n), d(t), d(2 * t)])
      return { q: `${fr(2 ** n - 1, 2 ** n)} of a radioactive sample decays in ${t} days. Its half-life?`, opts, ans, why: `Left = 1/${2 ** n} = (1/2)^${n}: ${n} half-lives.`,
        steps: [`Remaining = 1/${2 ** n} = (1/2)^${n}.`, `${n} half-lives = ${t} days.`, `T½ = ${d(T)}`], _check: { n, t, mode } }
    }
    const left = m0 / 2 ** n, right = mode === 'left' ? left : m0 - left
    const { opts, ans } = opt4(r, g(right), [g(mode === 'left' ? m0 - left : left), g(m0 / n), g(m0 / (2 * n)), g(m0 / 2 ** (n + 1)), g(m0 - m0 / n)])
    return { q: `A ${m0} g radioactive sample has a half-life of ${T} days. Mass ${mode === 'left' ? 'left undecayed' : 'that has decayed'} after ${n * T} days?`, opts, ans,
      why: 'Each half-life halves what is left (not a fixed amount per day).',
      steps: [`${n * T}/${T} = ${n} half-lives.`, `Left = ${m0}/${2 ** n} = ${g(left)}.`, mode === 'left' ? `= ${g(left)}` : `Decayed = ${m0} − ${fmt(left)} = ${g(m0 - left)}`], _check: { m0, T, n, mode } }
  },
  nucBE(r) {
    const M = (x) => `${fmt(x)} MeV`
    if (r() < 0.4) {
      const b = pick(r, [7, 7.1]), Q = 4 * b - 2 * 2 * 1.1
      const { opts, ans } = opt4(r, M(Q), [M(4 * b - 2.2), M(b - 1.1), M(4 * b + 4.4), M(4 * b)])
      return { q: `BE per nucleon: ²H = 1.1 MeV, ⁴He = ${b} MeV. Energy released in ²H + ²H → ⁴He?`, opts, ans, why: 'Q = total BE of products − total BE of reactants (BE/A × A each).',
        steps: [`Products: 4 × ${b} = ${fmt(4 * b)} MeV.`, 'Reactants: 2 × (2 × 1.1) = 4.4 MeV.', `Q = ${M(Q)}`], _check: { fus: true, b } }
    }
    const A = pick(r, [200, 240]), bp = pick(r, [7.6, 7.8]), bd = pick(r, [8.4, 8.5]), Q = A * (bd - bp)
    const { opts, ans } = opt4(r, M(Q), [M(bd - bp), M(A * bd), M(Q / 2), M(2 * Q)])
    return { q: `A nucleus (A = ${A}, BE/A = ${bp} MeV) splits into two equal nuclei with BE/A = ${bd} MeV. Energy released?`, opts, ans, why: 'Q = ΣBE(after) − ΣBE(before); nucleon count stays A.',
      steps: [`After: ${A} × ${bd} = ${fmt(A * bd)} MeV.`, `Before: ${A} × ${bp} = ${fmt(A * bp)} MeV.`, `Q = ${M(Q)}`], _check: { fus: false, A, bp, bd } }
  },
  // ---------- p27 Semiconductors ----------
  semiGate(r) {
    const [desc, eq] = pick(r, [['A and B go into a NAND gate followed by a NOT gate', 'AND'], ['A and B are each inverted, then fed to an OR gate', 'NAND'], ['A and B are each inverted, then fed to an AND gate', 'NOR'],
      ['A and B are each inverted, then fed to a NAND gate', 'OR'], ['A and B are each inverted, then fed to a NOR gate', 'AND'], ['A and B go into an OR gate followed by a NOT gate', 'NOR'],
      ['A and B go into an XOR gate followed by a NOT gate', 'XNOR'], ['A and B go into a NOR gate followed by a NOT gate', 'OR']])
    const names = Object.keys(GATE), named = r() < 0.5
    const { opts, ans } = named ? opt4(r, eq, names.filter((g) => g !== eq).sort(() => r() - 0.5)) : opt4(r, col(GATE[eq]), names.filter((g) => g !== eq).map((g) => col(GATE[g])).sort(() => r() - 0.5))
    return { q: `${desc}. ${named ? 'The circuit is equivalent to which single gate?' : 'Output Y for AB = 00, 01, 10, 11?'}`, opts, ans,
      why: "De Morgan: NOT A + NOT B = NOT(AB); NOT A · NOT B = NOT(A + B).",
      steps: ['Work out Y for each input pair.', `Y = ${col(GATE[eq])} for 00, 01, 10, 11.`, `That is ${eq}.`], _check: { desc, named } }
  },
  semiZener(r) {
    let Vs, Vz, R, RL, Iz
    for (let g = 0; g < 60; g++) {
      Vs = pick(r, [12, 15, 20]); Vz = pick(r, [5, 6, 10]); R = pick(r, [100, 200, 250, 500]); RL = pick(r, [500, 1000, 2000])
      Iz = ((Vs - Vz) / R - Vz / RL) * 1000
      if (Iz > 0.5) break
    }
    const Is = (Vs - Vz) / R * 1000, IL = Vz / RL * 1000, mA = (x) => `${fmt(x)} mA`
    const { opts, ans } = opt4(r, mA(Iz), [mA(Is), mA(IL), mA(Is + IL), mA(Vs / R * 1000), mA((Vs + Vz) / R * 1000)])
    return { q: `Zener regulator: ${Vs} V source, ${R} Ω series resistor, ${Vz} V zener, ${RL} Ω load. Current through the zener?`, opts, ans,
      why: 'The zener holds V_z across the load; series current splits: I_z = I_s − I_L.',
      steps: [`I_s = (${Vs} − ${Vz})/${R} = ${mA(Is)}.`, `I_L = ${Vz}/${RL} = ${mA(IL)}.`, `I_z = ${mA(Iz)}`], _check: { Vs, Vz, R, RL } }
  },
  semiDiode(r) {
    const si = r() < 0.6, Vd = si ? 0.7 : 0.3, Vo = si ? 0.3 : 0.7, Vs = pick(r, [3, 5, 10]), R = pick(r, [0.5, 1, 2]), fwd = r() < 0.75, mA = (x) => `${fmt(x)} mA`
    const right = fwd ? mA((Vs - Vd) / R) : '0 mA'
    const { opts, ans } = opt4(r, right, fwd ? [mA(Vs / R), mA((Vs + Vd) / R), mA((Vs - Vo) / R), '0 mA'] : [mA(Vs / R), mA((Vs - Vd) / R), mA((Vs + Vd) / R)])
    return { q: `A ${si ? 'silicon (0.7 V)' : 'germanium (0.3 V)'} diode, ${fwd ? 'forward' : 'reverse'} biased, is in series with ${R} kΩ across ${Vs} V. Current?`, opts, ans,
      why: 'Forward: the diode keeps its knee voltage, the rest drops on R. Reverse (ideal): no current.',
      steps: fwd ? [`V across R = ${Vs} − ${Vd} = ${fmt(Vs - Vd)} V.`, `I = ${fmt(Vs - Vd)}/${R} kΩ`, `= ${right}`] : ['Reverse biased: the diode blocks.', 'I ≈ 0'], _check: { Vd, Vs, R, fwd } }
  },
  // ---------- c01 Some Basic Concepts (Mole) ----------
  moleMolarity(r) {
    const M = (x) => `${fmt(x, 4)} M`
    if (r() < 0.35) {
      const V1 = pick(r, [50, 100, 250]), M1 = pick(r, [0.5, 1, 2]), V2 = pick(r, [500, 1000]), M2 = M1 * V1 / V2
      const { opts, ans } = opt4(r, M(M2), [M(M1 * V2 / V1), M(M1 * V1 / (V1 + V2)), M(M1), M(M2 * 10)])
      return { q: `${V1} mL of ${M1} M HCl is diluted with water to ${V2} mL. New molarity?`, opts, ans, why: 'Moles of solute stay the same: M₁V₁ = M₂V₂.',
        steps: ['M₁V₁ = M₂V₂.', `M₂ = ${M1} × ${V1}/${V2}`, `= ${M(M2)}`], _check: { V1, M1, V2 } }
    }
    const [name, Mw] = pick(r, [['NaOH', 40], ['glucose', 180], ['urea', 60], ['NaCl', 58.5], ['H₂SO₄', 98]]), n = pick(r, [0.1, 0.2, 0.25, 0.5]), V = pick(r, [100, 200, 250, 500])
    const mass = Math.round(n * Mw * 1000) / 1000, Mo = n * 1000 / V
    const { opts, ans } = opt4(r, M(Mo), [M(n / V), M(mass * 1000 / V), M(n * V / 1000), M(Mo / 2)])
    return { q: `${fmt(mass, 3)} g of ${name} (M = ${Mw} g/mol) is dissolved to make ${V} mL of solution. Molarity?`, opts, ans, why: 'M = moles of solute per litre of solution.',
      steps: [`n = ${fmt(mass, 3)}/${Mw} = ${n} mol.`, `V = ${V / 1000} L.`, `M = ${n}/${V / 1000} = ${M(Mo)}`], _check: { mass, Mw, V } }
  },
  moleLimit(r) {
    const [eq, [A, MA, cA], [B, MB, cB], [P, MP, cP]] = pick(r, [['2H₂ + O₂ → 2H₂O', ['H₂', 2, 2], ['O₂', 32, 1], ['H₂O', 18, 2]], ['N₂ + 3H₂ → 2NH₃', ['N₂', 28, 1], ['H₂', 2, 3], ['NH₃', 17, 2]], ['C + O₂ → CO₂', ['C', 12, 1], ['O₂', 32, 1], ['CO₂', 44, 1]], ['2Mg + O₂ → 2MgO', ['Mg', 24, 2], ['O₂', 32, 1], ['MgO', 40, 2]]])
    const a = pick(r, [1, 2, 3, 4]), b = pick(r, [0.5, 1, 1.5, 2, 3]), mA = a * MA, mB = b * MB, g = (x) => `${fmt(x)} g`
    const fromA = a / cA * cP * MP, fromB = b / cB * cP * MP, right = Math.min(fromA, fromB)
    const { opts, ans } = opt4(r, g(right), [g(Math.max(fromA, fromB)), g(mA + mB), g(right / 2), g(2 * right), g(right * 1.5)])
    return { q: `${fmt(mA)} g of ${A} reacts with ${fmt(mB)} g of ${B}: ${eq}. Maximum mass of ${P} formed?`, opts, ans,
      why: 'The limiting reagent (fewest moles per coefficient) decides the yield; the other is left over.',
      steps: [`${A}: ${a} mol ÷ ${cA}; ${B}: ${b} mol ÷ ${cB}.`, `Limiting: ${fromA <= fromB ? A : B}.`, `${P} = ${fmt(right / MP)} mol × ${MP} = ${g(right)}`], _check: { eq, mA, mB } }
  },
  moleEmp(r) {
    const [c, h, o, right, w] = pick(r, [['40', '6.67', '53.33', 'CH₂O', ['C₂H₄O₂', 'CHO', 'CH₂O₂']], ['92.3', '7.7', null, 'CH', ['C₆H₆', 'CH₂', 'C₂H']], ['85.7', '14.3', null, 'CH₂', ['C₂H₄', 'CH₃', 'CH']],
      ['52.17', '13.04', '34.78', 'C₂H₆O', ['CH₃O', 'C₂H₅O', 'CH₆O']], ['37.5', '12.5', '50', 'CH₄O', ['CH₃O', 'CH₂O', 'C₂H₄O']], ['81.82', '18.18', null, 'C₃H₈', ['CH₃', 'C₂H₅', 'CH₂']],
      ['82.76', '17.24', null, 'C₂H₅', ['C₄H₁₀', 'CH₂', 'CH₃']], ['54.55', '9.09', '36.36', 'C₂H₄O', ['CH₂O', 'C₄H₈O₂', 'C₂H₄O₂']]])
    const { opts, ans } = opt4(r, right, w)
    return { q: `A compound has C ${c}%, H ${h}%${o ? `, O ${o}%` : ''} by mass. Empirical formula? (C = 12, H = 1, O = 16)`, opts, ans,
      why: 'Divide % by atomic mass, divide by the smallest, then scale to whole numbers (never round 2.5 or 2.67).',
      steps: [`C ${fmt(c / 12, 3)} : H ${fmt(+h, 3)}${o ? ` : O ${fmt(o / 16, 3)}` : ''}.`, `÷ smallest → ${[c / 12, +h, ...(o ? [o / 16] : [])].map((x) => fmt(x / Math.min(c / 12, +h, ...(o ? [o / 16] : [])), 2)).join(' : ')}.`, `Whole numbers: ${right}`], _check: { c, h, o } }
  },
  // ---------- c02 Structure of Atom ----------
  atomRatio(r) {
    const SP = [['H', 1], ['He⁺', 2], ['Li²⁺', 3], ['Be³⁺', 4]], [s1, Z1] = pick(r, SP), [s2, Z2] = pick(r, SP), n1 = pick(r, [1, 2, 3])
    let n2 = pick(r, [1, 2, 3]); if (Z1 === Z2 && n1 === n2) n2 = n1 % 3 + 1
    const qty = pick(r, ['orbit radius', 'energy (magnitude)', 'speed'])
    const R = { 'orbit radius': ratio(n1 * n1 * Z2, n2 * n2 * Z1), 'energy (magnitude)': ratio(Z1 * Z1 * n2 * n2, Z2 * Z2 * n1 * n1), speed: ratio(Z1 * n2, Z2 * n1) }
    const right = R[qty], inv = right.split(' : ').reverse().join(' : ')
    const { opts, ans } = opt4(r, right, [...Object.keys(R).filter((k) => k !== qty).map((k) => R[k]), inv, ratio(n1 * Z2, n2 * Z1), ratio(n1, n2), '1 : 2', '2 : 1', '1 : 4', '4 : 1', '1 : 1'])
    return { q: `Ratio of the ${qty} of the electron in n = ${n1} of ${s1} to that in n = ${n2} of ${s2}?`, opts, ans,
      why: 'Bohr: r ∝ n²/Z, v ∝ Z/n, |E| ∝ Z²/n².',
      steps: [{ 'orbit radius': 'r ∝ n²/Z.', 'energy (magnitude)': '|E| ∝ Z²/n².', speed: 'v ∝ Z/n.' }[qty], `${s1}: Z = ${Z1}, n = ${n1}; ${s2}: Z = ${Z2}, n = ${n2}.`, `= ${right}`], _check: { Z1, Z2, n1, n2, qty } }
  },
  atomQN(r) {
    const n = pick(r, [2, 3, 4, 5]), t = pick(r, ['e', 'o', 'ms', 'ml0', 'l', 'mlm']), l = Math.floor(r() * n), m = pick(r, [1, -1, 2].filter((x) => Math.abs(x) < n))
    const mls = (x) => (x > 0 ? `+${x}` : `−${-x}`)
    const [q, right, what] = {
      e: [`Maximum number of electrons in the shell n = ${n}?`, 2 * n * n, 'electrons'], o: [`Number of orbitals in the shell n = ${n}?`, n * n, 'orbitals'],
      ms: [`How many electrons in an atom can have n = ${n} and mₛ = +½?`, n * n, 'electrons'], ml0: [`How many electrons in an atom can have n = ${n} and mₗ = 0?`, 2 * n, 'electrons'],
      l: [`How many electrons in an atom can have n = ${n} and l = ${l}?`, 2 * (2 * l + 1), 'electrons'], mlm: [`How many electrons in an atom can have n = ${n} and mₗ = ${mls(m)}?`, 2 * (n - Math.abs(m)), 'electrons'],
    }[t]
    const { opts, ans } = opt4(r, String(right), [2 * n * n, n * n, 2 * n, n, 2 * (2 * l + 1), 2 * l + 1, right + 2, 2 * right].map(String))
    return { q, opts, ans, why: 'Shell n: l = 0…n − 1; each l has 2l + 1 orbitals (mₗ = −l…+l); each orbital holds 2 electrons.',
      steps: [`Allowed l for n = ${n}: 0 to ${n - 1}.`, { e: '2n² electrons.', o: 'n² orbitals.', ms: 'Half of 2n²: n².', ml0: 'One mₗ = 0 orbital per l → n orbitals.', l: `${2 * l + 1} orbitals.`, mlm: `l ≥ ${Math.abs(m)}: ${n - Math.abs(m)} orbitals.` }[t], `= ${right} ${what}`], _check: { n, t, l, m } }
  },
  atomEn(r) {
    const [sp, Z] = pick(r, [['H', 1], ['He⁺', 2], ['Li²⁺', 3]]), n = pick(r, [1, 2, 3, 4]), ion = r() < 0.35, e = (x) => `${fmt(x)} eV`
    const E = -13.6 * Z * Z / (n * n), right = ion ? -E : E, s = ion ? -1 : 1
    const { opts, ans } = opt4(r, e(right), [e(s * -13.6 / (n * n)), e(s * -13.6 * Z / (n * n)), e(-right), e(s * -13.6 * Z * Z / n), e(s * -13.6 * Z * Z / ((n + 1) ** 2)), e(right / 2), e(right * 2)])
    return { q: ion ? `Energy needed to remove the electron from n = ${n} of ${sp}? (E₁ of H = −13.6 eV)` : `Energy of the electron in n = ${n} of ${sp}? (E₁ of H = −13.6 eV)`, opts, ans,
      why: 'Eₙ = −13.6 Z²/n² eV (bound → negative); removing it needs +|Eₙ|.',
      steps: [`Z = ${Z}, n = ${n}.`, `Eₙ = −13.6 × ${Z * Z}/${n * n} = ${e(E)}.`, ion ? `Ionisation = ${e(-E)}` : `= ${e(E)}`], _check: { Z, n, ion } }
  },
  // ---------- c05 Thermodynamics (Chem) ----------
  thermoBond(r) {
    const [eq, list, br, fm] = pick(r, [['H₂ + Cl₂ → 2HCl', 'H–H 436, Cl–Cl 242, H–Cl 431', [436, 242], [431, 431]], ['H₂ + F₂ → 2HF', 'H–H 436, F–F 158, H–F 568', [436, 158], [568, 568]],
      ['H₂ + Br₂ → 2HBr', 'H–H 436, Br–Br 193, H–Br 366', [436, 193], [366, 366]], ['N₂ + 3H₂ → 2NH₃', 'N≡N 946, H–H 436, N–H 391', [946, 436, 436, 436], [391, 391, 391, 391, 391, 391]],
      ['C₂H₄ + H₂ → C₂H₆', 'C=C 614, C–C 347, C–H 414, H–H 436', [614, 436], [347, 414, 414]]])
    const sum = (a) => a.reduce((x, y) => x + y, 0), dH = sum(br) - sum(fm), k = (x) => `${fmt(x)} kJ`
    const { opts, ans } = opt4(r, k(dH), [k(-dH), k(dH / 2), k(sum(br) - sum([...new Set(fm)])), k(sum(br) + sum(fm)), k(2 * dH)])
    return { q: `Bond energies (kJ/mol): ${list}. ΔH for ${eq}?`, opts, ans,
      why: 'ΔH = Σ(bonds broken) − Σ(bonds formed); count every bond via the coefficients.',
      steps: [`Broken: ${sum(br)} kJ.`, `Formed: ${sum(fm)} kJ.`, `ΔH = ${sum(br)} − ${sum(fm)} = ${k(dH)}`], _check: { eq, list } }
  },
  thermoGibbs(r) {
    const k = (x) => `${fmt(x)} kJ/mol`, K = (x) => `${fmt(x, 3)} K`
    if (r() < 0.5) {
      const dH = pick(r, [-20, -40, 30, 50, -10]), dS = pick(r, [-50, 100, 50, -100, 150]), T = pick(r, [300, 400, 500]), G = dH - T * dS / 1000
      const { opts, ans } = opt4(r, k(G), [k(dH + T * dS / 1000), k(dH - T * dS), k(-G), k(dH)])
      return { q: `ΔH = ${sg(dH)} kJ/mol and ΔS = ${sg(dS)} J/K/mol. ΔG at ${T} K?`, opts, ans, why: 'ΔG = ΔH − TΔS, with ΔS turned into kJ first.',
        steps: [`TΔS = ${T} × ${fmt(dS / 1000, 3)} = ${fmt(T * dS / 1000)} kJ/mol.`, `ΔG = ${fmt(dH)} − (${fmt(T * dS / 1000)})`, `= ${k(G)}`], _check: { dH, dS, T } }
    }
    const all = r() < 0.2, H0 = pick(r, [30, 40, 60]), dS = pick(r, [100, 120, 150, 200]), dH = all ? -H0 : H0, T = H0 * 1000 / dS, A = 'At all temperatures'
    const { opts, ans } = opt4(r, all ? A : K(T), all ? [K(T), 'Never spontaneous', K(H0 / dS)] : [K(H0 / dS), K(T + 273), A, 'Never spontaneous'])
    return { q: `ΔH = ${sg(dH)} kJ/mol, ΔS = +${dS} J/K/mol. Above what temperature is the reaction spontaneous?`, opts, ans,
      why: 'Spontaneous when ΔG = ΔH − TΔS < 0. ΔH < 0 with ΔS > 0 → always.',
      steps: all ? ['ΔH < 0 and −TΔS < 0.', 'ΔG < 0 at every T.'] : ['ΔG = 0 at T = ΔH/ΔS.', `= ${H0 * 1000} J / ${dS} J/K`, `= ${K(T)}`], _check: { dH, dS } }
  },
  thermoHess(r) {
    const k = (x) => `${fmt(x)} kJ`, t = pick(r, ['CO', 'SO3', 'CH4', 'rev'])
    if (t === 'rev') {
      const [sp, H, eq] = pick(r, [['H₂O(l)', -286, '2H₂O(l) → 2H₂ + O₂'], ['NH₃', -46, '2NH₃ → N₂ + 3H₂'], ['HCl', -92, '2HCl → H₂ + Cl₂']])
      const { opts, ans } = opt4(r, k(-2 * H), [k(2 * H), k(-H), k(H)])
      return { q: `ΔHf of ${sp} = ${fmt(H)} kJ/mol. ΔH for ${eq}?`, opts, ans, why: 'Reverse a reaction → flip the sign; double it → double ΔH.',
        steps: ['Reverse formation: sign flips.', `Two moles: × 2 → ${k(-2 * H)}`], _check: { t, H } }
    }
    const D = { CO: ['C + O₂ → CO₂: −393.5 kJ; CO + ½O₂ → CO₂: −283 kJ. ΔH for C + ½O₂ → CO?', -110.5, [-676.5, 110.5, -393.5], ['Target = (1) − (2).', '−393.5 − (−283)']],
      SO3: ['S + O₂ → SO₂: −297 kJ; SO₂ + ½O₂ → SO₃: −99 kJ. ΔH for S + 3/2 O₂ → SO₃?', -396, [-198, 396, -297], ['Target = (1) + (2).', '−297 + (−99)']],
      CH4: ['ΔH(combustion), kJ/mol: C −393.5, H₂ −285.8, CH₄ −890.3. ΔHf of CH₄?', -74.8, [74.8, 211, -1855.4], ['ΔHf = ΔHc(C) + 2ΔHc(H₂) − ΔHc(CH₄).', '−393.5 − 571.6 + 890.3']] }[t]
    const { opts, ans } = opt4(r, k(D[1]), D[2].map(k))
    return { q: D[0], opts, ans, why: "Hess's law: add/subtract the given equations (and their ΔH) to build the target.", steps: [...D[3], `= ${k(D[1])}`], _check: { t } }
  },
  chemFirst(r) {
    const Q = pick(r, [200, 300, 500]), W = pick(r, [50, 100, 150]), abs = r() < 0.5, on = r() < 0.5, J = (x) => `${sg(x)} J`
    const q = abs ? Q : -Q, w = on ? W : -W
    const { opts, ans } = opt4(r, J(q + w), [J(q - w), J(-q + w), J(-q - w), J(Q + W)])
    return { q: `A system ${abs ? 'absorbs' : 'releases'} ${Q} J of heat and ${on ? `has ${W} J of work done on it` : `does ${W} J of work`}. ΔU?`, opts, ans,
      why: 'Chemistry sign convention: ΔU = q + w; q > 0 into the system, w > 0 done ON it.',
      steps: [`q = ${sg(q)} J, w = ${sg(w)} J.`, `ΔU = ${sg(q)} + (${sg(w)})`, `= ${J(q + w)}`], _check: { Q, W, abs, on } }
  },
  // ---------- c11 Solutions ----------
  solMolal(r) {
    if (r() < 0.45) {
      const [w, n] = pick(r, [[90, 1.25], [180, 2.5], [81, 0.5], [162, 1], [54, 1]]), x = n / (w / 18 + n)
      const { opts, ans } = opt4(r, fmt(x, 3), [fmt(1 - x, 3), fmt(n / (w / 18), 3), fmt(n * 60 / (n * 60 + w), 3), fmt(n / w, 3)])
      return { q: `${fmt(n * 60)} g of urea (M = 60) is dissolved in ${w} g of water. Mole fraction of urea?`, opts, ans, why: 'x = n(solute)/(n(solute) + n(solvent)), by moles not grams.',
        steps: [`n(urea) = ${n}; n(water) = ${w}/18 = ${fmt(w / 18)}.`, `x = ${n}/(${n} + ${fmt(w / 18)})`, `= ${fmt(x, 3)}`], _check: { w, n } }
    }
    const [name, M] = pick(r, [['glucose', 180], ['urea', 60], ['NaOH', 40], ['sucrose', 342]]), n = pick(r, [0.1, 0.2, 0.25, 0.5]), w = pick(r, [200, 250, 500])
    const mass = Math.round(n * M * 100) / 100, m = n * 1000 / w, u = (x) => `${fmt(x, 4)} mol/kg`
    const { opts, ans } = opt4(r, u(m), [u(n * 1000 / (w + mass)), u(n / w), u(mass * 1000 / w), u(n * w / 1000)])
    return { q: `${fmt(mass)} g of ${name} (M = ${M}) is dissolved in ${w} g of water. Molality?`, opts, ans, why: 'Molality = mol of solute per kg of SOLVENT (not solution).',
      steps: [`n = ${fmt(mass)}/${M} = ${n} mol.`, `Solvent = ${w / 1000} kg.`, `m = ${u(m)}`], _check: { mass, M, w } }
  },
  solRaoult(r) {
    const nB = pick(r, [0.25, 0.5, 1]), p0 = pick(r, [20, 30, 40, 100]), nA = 5 - nB, mw = nA * 18, ms = nB * 180, P = (x) => `${fmt(x)} mm Hg`, p = p0 * nA / 5
    const { opts, ans } = opt4(r, P(p), [P(p0 * nB / 5), P(p0 * (1 - nB / nA)), P(p0 * (1 + nB / 5)), P(p0)])
    return { q: `${fmt(ms)} g of glucose (M = 180) is dissolved in ${fmt(mw)} g of water; p° of water = ${p0} mm Hg. Vapour pressure of the solution?`, opts, ans,
      why: "Raoult: p = x(solvent) p°; relative lowering = x(solute).",
      steps: [`n(glucose) = ${nB}; n(water) = ${fmt(nA)}.`, `x(water) = ${fmt(nA)}/5 = ${fmt(nA / 5)}.`, `p = ${P(p)}`], _check: { ms, mw, p0 } }
  },
  solColl(r) {
    const [salt, i] = pick(r, [['urea', 1], ['glucose', 1], ['NaCl', 2], ['KCl', 2], ['CaCl₂', 3], ['K₂SO₄', 3], ['AlCl₃', 4], ['Al₂(SO₄)₃', 5]]), m = pick(r, [0.05, 0.1, 0.2]), fp = r() < 0.6
    const K = fp ? 1.86 : 0.52, T = (j) => `${fmt(fp ? -j * K * m : 100 + j * K * m, 3)} °C`
    const { opts, ans } = opt4(r, T(i), [T(1), T(i + 1), T(i - 1), `${fmt(fp ? i * K * m : 100 - i * K * m, 3)} °C`])
    return { q: `${fp ? 'Freezing' : 'Boiling'} point of a ${m} m aqueous ${salt} solution${salt === 'urea' || salt === 'glucose' || salt === 'sucrose' ? '' : ' (complete dissociation)'}? (K${fp ? '_f = 1.86' : '_b = 0.52'} K kg/mol)`, opts, ans,
      why: 'ΔT = i K m; i = number of ions per formula unit.',
      steps: [`i = ${i}.`, `ΔT = ${i} × ${K} × ${m} = ${fmt(i * K * m, 3)} K.`, fp ? `T_f = 0 − ${fmt(i * K * m, 3)} = ${T(i)}` : `T_b = 100 + ${fmt(i * K * m, 3)} = ${T(i)}`], _check: { salt, m, fp } }
  },
  // ---------- c12 Electrochemistry ----------
  elecEcell(r) {
    const ms = Object.keys(EO), A = pick(r, ms); let B = pick(r, ms); if (B === A) B = ms[(ms.indexOf(A) + 1) % ms.length]
    const [ea] = EO[A], [eb] = EO[B], hi = Math.max(ea, eb), lo = Math.min(ea, eb), cat = ea > eb ? A : B, V = (x) => `${v2(x)} V`
    const { opts, ans } = opt4(r, V(hi - lo), [V(hi + lo), V(lo - hi), V(2 * hi - lo), V(hi - 2 * lo), V(Math.abs(hi) - Math.abs(lo))])
    return { q: `E° values: ${A}${EO[A][1]}/${A} = ${sg(ea)} V, ${B}${EO[B][1]}/${B} = ${sg(eb)} V. E°cell of the cell made from these two?`, opts, ans,
      why: 'E°cell = E°(cathode) − E°(anode); E° does not scale with the stoichiometric coefficients.',
      steps: [`Higher E° → cathode: ${cat}.`, `E°cell = ${sg(hi)} − (${sg(lo)})`, `= ${V(hi - lo)}`], _check: { ea, eb } }
  },
  elecNernst(r) {
    const ms = ['Zn', 'Cu', 'Fe', 'Ni', 'Mg'], X = pick(r, ms); let Y = pick(r, ms); if (Y === X) Y = ms[(ms.indexOf(X) + 1) % ms.length]
    const [an, ca] = EO[X][0] < EO[Y][0] ? [X, Y] : [Y, X], E0 = Math.round((EO[ca][0] - EO[an][0]) * 100) / 100
    const a = pick(r, [1, 0.1, 0.01]); let c = pick(r, [1, 0.1, 0.01, 0.001]); if (c === a) c = a === 1 ? 0.1 : 1
    const lg = Math.log10(a / c), E = E0 - 0.0295 * lg, V = (x) => `${fmt(x, 4)} V`
    const { opts, ans } = opt4(r, V(E), [V(E0 + 0.0295 * lg), V(E0 - 0.059 * lg), V(E0 + 0.059 * lg), V(E0)])
    return { q: `${an}|${an}²⁺(${a} M) ∥ ${ca}²⁺(${c} M)|${ca}; E°cell = ${v2(E0)} V. E(cell) at 298 K? (2.303RT/F = 0.059 V)`, opts, ans,
      why: 'Nernst: E = E° − (0.059/n) log Q, Q = [anode ion]/[cathode ion], here n = 2.',
      steps: [`Q = ${a}/${c}; log Q = ${fmt(lg)}.`, `E = ${v2(E0)} − 0.0295 × (${fmt(lg)})`, `= ${V(E)}`], _check: { E0, a, c } }
  },
  elecGibbs(r) {
    const E = pick(r, [1.1, 0.46, 1.56, 0.78, -0.34]), n = pick(r, [1, 2, 3]), G = -n * 96.5 * E, k = (x) => `${fmt(x)} kJ/mol`
    const { opts, ans } = opt4(r, k(G), [k(-G), k(-96.5 * E), k(G * 1000), k(G / 2)])
    return { q: `A cell reaction with n = ${n} has E°cell = ${v2(E)} V. ΔG°? (F = 96500 C/mol)`, opts, ans,
      why: 'ΔG° = −nFE°: positive E° → negative ΔG° (spontaneous).',
      steps: [`ΔG° = −${n} × 96500 × ${v2(E)} J.`, `= ${fmt(G * 1000)} J`, `= ${k(G)}`], _check: { n, E } }
  },
  elecFaraday(r) {
    const g = (x) => `${fmt(x, 4)} g`
    if (r() < 0.35) {
      const mAg = pick(r, [1.08, 2.16, 10.8]), cu = mAg / 108 * 63.5 / 2
      const { opts, ans } = opt4(r, g(cu), [g(mAg / 108 * 63.5), g(mAg / 2), g(mAg * 108 / 63.5), g(cu / 2)])
      return { q: `The same charge passes through AgNO₃ and CuSO₄ cells in series. ${mAg} g of Ag deposits. Mass of Cu deposited? (Ag = 108, Cu = 63.5)`, opts, ans,
        why: "Faraday's 2nd law: masses ∝ equivalent weights (M/n).",
        steps: [`Moles of e⁻ = ${mAg}/108 = ${fmt(mAg / 108, 3)}.`, `Cu²⁺ needs 2e⁻: ${fmt(mAg / 216, 4)} mol Cu.`, `× 63.5 = ${g(cu)}`], _check: { mAg } }
    }
    const [name, ion, M, n] = pick(r, [['Cu', 'Cu²⁺', 63.5, 2], ['Ag', 'Ag⁺', 108, 1], ['Al', 'Al³⁺', 27, 3], ['Zn', 'Zn²⁺', 65, 2]]), [I, t] = pick(r, [[2, 965], [4, 965], [5, 1930], [10, 1930]])
    const Q = I * t, m = M * Q / (n * 96500)
    const { opts, ans } = opt4(r, g(m), [g(M * Q / 96500), g(M * Q * n / 96500), g(m / 2), g(m * 2)])
    return { q: `${I} A flows for ${t} s through a solution of ${ion} (${name} = ${M} g/mol). Mass of ${name} deposited? (F = 96500 C/mol)`, opts, ans,
      why: 'm = (M/n) × Q/F.',
      steps: [`Q = ${I} × ${t} = ${Q} C = ${fmt(Q / 96500, 3)} F.`, `mol ${name} = ${fmt(Q / 96500, 3)}/${n}.`, `m = ${g(m)}`], _check: { M, n, I, t } }
  },
  // ---------- c13 Chemical Kinetics ----------
  kinOrder(r) {
    const x = pick(r, [0, 1, 2]), y = pick(r, [0, 1, 2]), law = (a, b) => `rate = k${a ? `[A]${a > 1 ? sup(a) : ''}` : ''}${b ? `[B]${b > 1 ? sup(b) : ''}` : ''}`
    const ft = (f, w) => (f === 1 ? `leaves ${w} unchanged` : `makes ${w} ${f}×`)
    const { opts, ans } = opt4(r, law(x, y), [law(y, x), law(2 ** x, y), law(x, 3 ** y), law(x + 1, y), law(x, y + 1), law(x ? x - 1 : 2, y)])
    return { q: `Doubling [A] (B fixed) ${ft(2 ** x, 'the rate')}; tripling [B] (A fixed) ${ft(3 ** y, 'it')}. Rate law?`, opts, ans,
      why: 'Factor = (concentration factor)^order.',
      steps: [`2^x = ${2 ** x} → x = ${x}.`, `3^y = ${3 ** y} → y = ${y}.`, law(x, y)], _check: { x, y } }
  },
  kinHalf1(r) {
    const m = (x) => `${fmt(x, 3)} min`
    if (r() < 0.6) {
      const [p, k] = pick(r, [[50, 1], [75, 2], [87.5, 3], [93.75, 4]]), t = pick(r, [10, 20, 30])
      const { opts, ans } = opt4(r, m(k * t), [m(p / 50 * t), m(t * 2 ** k), m(t * k / 2), m(t * (k + 1))])
      return { q: `A first-order reaction has t½ = ${t} min. Time for ${p}% completion?`, opts, ans, why: 'First order: each t½ halves what remains; it is not linear.',
        steps: [`Left = ${fmt(100 - p)}% = (1/2)^${k}.`, `${k} half-lives.`, `= ${m(k * t)}`], _check: { p, t } }
    }
    const [kv, ks] = pick(r, [[0.0693, '6.93 × 10⁻²'], [0.00693, '6.93 × 10⁻³'], [0.693, '0.693'], [0.0231, '2.31 × 10⁻²']])
    const { opts, ans } = opt4(r, m(0.693 / kv), [m(kv / 0.693), m(1 / kv), m(2 * 0.693 / kv), m(0.693 * kv)])
    return { q: `A first-order reaction has k = ${ks} min⁻¹. Its half-life?`, opts, ans, why: 't½ = 0.693/k, independent of concentration.',
      steps: ['t½ = 0.693/k.', `= 0.693/${ks}`, `= ${m(0.693 / kv)}`], _check: { kv } }
  },
  kinTemp(r) {
    const mu = pick(r, [2, 3]), n = pick(r, [2, 3, 4]), T1 = pick(r, [25, 30, 40]), x = (v) => `${v}×`
    const { opts, ans } = opt4(r, x(mu ** n), [x(mu * n), x(mu ** (n - 1)), x(mu ** (n + 1)), x(n ** mu), x(2 ** n), x(mu * (n + 1))])
    return { q: `A reaction's rate ${mu === 2 ? 'doubles' : 'triples'} for every 10 °C rise. Heating from ${T1} °C to ${T1 + 10 * n} °C multiplies the rate by?`, opts, ans,
      why: 'Each 10 °C step multiplies again: factor = μ^(ΔT/10).',
      steps: [`ΔT/10 = ${n} steps.`, `${mu}^${n}`, `= ${mu ** n}`], _check: { mu, n } }
  },
  kinHalfDep(r) {
    const ord = pick(r, [0, 1, 2]), f = pick(r, [2, 3, 4]), t = pick(r, [10, 20, 40]), a = pick(r, [0.1, 0.2, 0.5]), m = (x) => `${fmt(x)} min`
    const right = t * f ** (1 - ord)
    const { opts, ans } = opt4(r, m(right), [m(t), m(t * f), m(t / f), m(t * f * f), m(t / (f * f))])
    return { q: `A ${['zero', 'first', 'second'][ord]}-order reaction has t½ = ${t} min at [A]₀ = ${a} M. Its t½ at [A]₀ = ${fmt(a * f)} M?`, opts, ans,
      why: 't½ ∝ [A]₀^(1 − n): zero order ∝ [A]₀, first order constant, second order ∝ 1/[A]₀.',
      steps: [['t½ = [A]₀/2k.', 't½ = 0.693/k.', 't½ = 1/(k[A]₀).'][ord], `[A]₀ × ${f} → t½ × ${fmt(f ** (1 - ord), 3)}.`, `= ${m(right)}`], _check: { ord, f, t } }
  },
}

export const CHDRILLS2 = [
  { id: 'd-units', ch: 'p01', name: 'Units & errors', gens: ['unitsDim', 'unitsSig', 'unitsErr'] },
  { id: 'd-line', ch: 'p02', name: 'Straight-line motion', gens: ['kinStop', 'kinNth', 'kinTrain', 'kinGraph'] },
  { id: 'd-plane', ch: 'p03', name: 'Projectiles & relative motion', gens: ['projRange', 'projHT', 'projComp', 'relRain'] },
  { id: 'd-nlm', ch: 'p04', name: 'Laws of motion', gens: ['lawAtwood', 'lawIncline', 'lawLift', 'lawContact'] },
  { id: 'd-wep', ch: 'p05', name: 'Work, energy, power', gens: ['wepVar', 'wepPower', 'wepColl', 'wepKEloss'] },
  { id: 'd-grav', ch: 'p07', name: 'Gravitation', gens: ['gravHD', 'gravSmall', 'gravKepler', 'gravEscape'] },
  { id: 'd-solid', ch: 'p08', name: 'Elasticity', gens: ['solidRatio', 'solidY', 'solidEnergy'] },
  { id: 'd-ktg', ch: 'p12', name: 'Kinetic theory', gens: ['ktScale', 'ktGamma', 'ktSpeeds'] },
  { id: 'd-shm', ch: 'p13', name: 'Oscillations', gens: ['shmSpring', 'shmEnergy', 'shmPend'] },
  { id: 'd-waves', ch: 'p14', name: 'Waves', gens: ['waveString', 'wavePipe', 'waveBeats', 'waveDoppler'] },
  { id: 'd-field', ch: 'p15', name: 'Charges & fields', gens: ['coulombChange', 'coulombNull', 'dipoleField'] },
  { id: 'd-cap', ch: 'p16', name: 'Capacitance', gens: ['capCombo', 'capDielectric', 'capShare'] },
  { id: 'd-current', ch: 'p17', name: 'Current electricity', gens: ['curDivide', 'curMeter', 'curBulbs', 'curCells'] },
  { id: 'd-mag', ch: 'p18', name: 'Moving charges & magnetism', gens: ['magB', 'magRadius', 'magForce'] },
  { id: 'd-emi', ch: 'p20', name: 'EM induction', gens: ['emiRod', 'emiFlux', 'emiL'] },
  { id: 'd-ac', ch: 'p21', name: 'Alternating current', gens: ['acRms', 'acLCR', 'acRes'] },
  { id: 'd-ray', ch: 'p23', name: 'Ray optics', gens: ['rayMirror', 'rayLens', 'rayTIR', 'rayPrism'] },
  { id: 'd-wave-opt', ch: 'p24', name: 'Wave optics', gens: ['ydse', 'malus', 'ydseInt'] },
  { id: 'd-dual', ch: 'p25', name: 'Dual nature', gens: ['photoV', 'photoDouble', 'dbRatio'] },
  { id: 'd-atoms', ch: 'p26', name: 'Atoms & nuclei', gens: ['bohrCount', 'bohrEnergy', 'nucHalf', 'nucBE'] },
  { id: 'd-semi', ch: 'p27', name: 'Semiconductors', gens: ['semiGate', 'semiZener', 'semiDiode'] },
  { id: 'd-mole', ch: 'c01', name: 'Mole concept', gens: ['moleMolarity', 'moleLimit', 'moleEmp'] },
  { id: 'd-atom', ch: 'c02', name: 'Atomic structure', gens: ['atomRatio', 'atomQN', 'atomEn'] },
  { id: 'd-chthermo', ch: 'c05', name: 'Chemical thermodynamics', gens: ['thermoBond', 'thermoGibbs', 'thermoHess', 'chemFirst'] },
  { id: 'd-soln', ch: 'c11', name: 'Solutions', gens: ['solMolal', 'solRaoult', 'solColl'] },
  { id: 'd-electro', ch: 'c12', name: 'Electrochemistry', gens: ['elecEcell', 'elecNernst', 'elecGibbs', 'elecFaraday'] },
  { id: 'd-kinetics', ch: 'c13', name: 'Chemical kinetics', gens: ['kinOrder', 'kinHalf1', 'kinTemp', 'kinHalfDep'] },
]
