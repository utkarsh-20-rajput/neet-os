/* Math-core drills: generated NEET-style MCQs with a one-line "why" (pure; tests/drills.test.js).
   Each generator(rng) -> { q, opts: [4 strings], ans: index, why }. Numbers are chosen so answers are exact. */

export function rng(seed = Date.now()) {   // mulberry32
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const pick = (r, a) => a[Math.floor(r() * a.length)]
const D = Math.PI / 180
const near = (a, b) => Math.abs(a - b) < 1e-9

// exact forms for the values NEET uses
const FORMS = [[0, '0'], [1, '1'], [0.5, '1/2'], [Math.SQRT1_2, '1/√2'], [Math.sqrt(3) / 2, '√3/2'], [0.6, '3/5'], [0.8, '4/5'], [0.75, '3/4'], [4 / 3, '4/3'], [Math.sqrt(3), '√3'], [1 / Math.sqrt(3), '1/√3']]
export function exact(x) {
  for (const [v, s] of FORMS) { if (near(Math.abs(x), v)) return (x < 0 && v !== 0 ? '−' : '') + s }
  return null
}
// 37/53 use the 3-4-5 triangle values (what NEET means by them), not the true trig values
const TRIG = {
  sin: { 0: 0, 30: 0.5, 37: 0.6, 45: Math.SQRT1_2, 53: 0.8, 60: Math.sqrt(3) / 2, 90: 1 },
  cos: { 0: 1, 30: Math.sqrt(3) / 2, 37: 0.8, 45: Math.SQRT1_2, 53: 0.6, 60: 0.5, 90: 0 },
}
export function trigVal(fn, deg) {   // any angle: reference angle in the first quadrant + ASTC sign
  const a = ((deg % 360) + 360) % 360, q = Math.floor(a / 90) % 4
  const ref = [a, 180 - a, a - 180, 360 - a][q]
  if (TRIG.sin[ref] === undefined) return null
  const sin = [1, 1, -1, -1][q] * TRIG.sin[ref], cos = [1, -1, -1, 1][q] * TRIG.cos[ref]
  return fn === 'sin' ? sin : fn === 'cos' ? cos : Math.abs(cos) < 1e-12 ? null : sin / cos
}
const TRIG_POOL = ['0', '1', '1/2', '√3/2', '1/√2', '3/5', '4/5', '−1/2', '−1', '√3']
const uniq4 = (r, right, wrongs, pool = TRIG_POOL) => {
  const opts = [right]
  for (const w of wrongs) if (w && !opts.includes(w) && opts.length < 4) opts.push(w)
  for (let g = 0; opts.length < 4 && pool.length && g < 60; g++) { const w = pick(r, pool); if (!opts.includes(w)) opts.push(w) }
  const order = opts.map((o) => [r(), o]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
  return { opts: order, ans: order.indexOf(right) }
}
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }
export const sup = (e) => String(e).split('').map((c) => SUP[c]).join('')
const num = (x) => { const v = Math.round(x * 1000) / 1000; return String(v).replace('-', '−') }
// a × √3 style answers for 30/60 components
const mag = (f, v) => { const e = exact(v); if (near(Math.abs(v), Math.sqrt(3) / 2)) return `${v < 0 ? '−' : ''}${f / 2}√3`; if (near(Math.abs(v), Math.SQRT1_2)) return `${v < 0 ? '−' : ''}${f / 2}√2`; return e === null ? num(f * v) : num(f * v) }

export const GEN = {
  trig(r) {
    const fn = pick(r, ['sin', 'cos', 'tan']), deg = pick(r, [30, 37, 45, 53, 60])
    const right = exact(trigVal(fn, deg))
    const other = exact(trigVal(fn === 'sin' ? 'cos' : fn === 'cos' ? 'sin' : 'tan', fn === 'tan' ? 90 - deg : deg))
    const { opts, ans } = uniq4(r, right, [other, exact(trigVal(fn, 90 - deg)), '3/4'])
    return { q: `${fn} ${deg}° = ?`, opts, ans, why: deg === 37 || deg === 53 ? '3-4-5 triangle: 37° faces 3, 53° faces 4.' : 'Standard angle table.' }
  },
  astc(r) {
    const fn = pick(r, ['sin', 'cos', 'tan']), deg = pick(r, [120, 135, 150, 210, 225, 240, 300, 315, 330, 143, 127, 233, 307])
    const v = trigVal(fn, deg)
    if (v === null) return GEN.astc(r)
    const right = exact(v), flip = exact(-v)
    const { opts, ans } = uniq4(r, right, [flip, exact(trigVal(fn === 'sin' ? 'cos' : 'sin', deg)), exact(-trigVal(fn === 'sin' ? 'cos' : 'sin', deg))])
    const quad = Math.floor((((deg % 360) + 360) % 360) / 90) + 1
    return { q: `${fn} ${deg}° = ?`, opts, ans, why: `Quadrant ${quad}: ${['all +', 'only sin +', 'only tan +', 'only cos +'][quad - 1]}.` }
  },
  resolve(r) {
    const F = pick(r, [10, 20, 50, 100]), deg = pick(r, [30, 37, 53, 60]), fromV = r() < 0.4, ask = pick(r, ['x', 'y'])
    const c = trigVal('cos', deg), s = trigVal('sin', deg)
    const xv = fromV ? s : c, yv = fromV ? c : s
    const right = `${mag(F, ask === 'x' ? xv : yv)} N`, wrong = `${mag(F, ask === 'x' ? yv : xv)} N`
    const { opts, ans } = uniq4(r, right, [wrong, `${F} N`, `${F / 2} N`, `${F * 2} N`, `${num(F * 0.75)} N`], [])
    return { q: `F = ${F} N at ${deg}° from the ${fromV ? 'vertical (y-axis)' : 'x-axis'}. F${ask} = ?`, opts, ans, why: 'The axis the angle touches gets cos.', diagram: 'resolve' }
  },
  incline(r) {
    const m = pick(r, [2, 5, 10]), deg = pick(r, [30, 37, 53, 60]), ask = pick(r, ['along', 'normal'])
    const W = m * 10, s = trigVal('sin', deg), c = trigVal('cos', deg)
    const right = `${mag(W, ask === 'along' ? s : c)} N`, wrong = `${mag(W, ask === 'along' ? c : s)} N`
    const { opts, ans } = uniq4(r, right, [wrong, `${W} N`, `${W / 2} N`, `${W * 2} N`, `${num(W * 0.75)} N`], [])
    return { q: `${m} kg block on a ${deg}° incline (g = 10). Weight component ${ask === 'along' ? 'along the incline' : 'into the surface'}?`, opts, ans, why: 'Along = mg sin θ, into the surface = mg cos θ (θ = incline angle).', diagram: 'incline' }
  },
  torque(r) {
    const F = pick(r, [10, 20, 40]), L = pick(r, [0.5, 1, 2]), deg = pick(r, [30, 37, 53, 90, 150])
    const s = trigVal('sin', deg), c = trigVal('cos', deg)
    const right = `${mag(F * L, s)} N m`
    const { opts, ans } = uniq4(r, right, [`${mag(F * L, c)} N m`, `${num(F * L)} N m`, `${num(F / L)} N m`, `${num(2 * F * L)} N m`, `${num(F * L / 4)} N m`], [])
    return { q: `${F} N pulls the end of a ${L} m rod at ${deg}° to the rod. Torque about the other end?`, opts, ans, why: 'τ = rF sin θ, θ between rod and force.', diagram: 'torque' }
  },
  ph(r) {
    const a = pick(r, [1, 2, 3, 5]), n = pick(r, [2, 3, 4, 5]), base = r() < 0.35
    const L = { 1: 0, 2: 0.301, 3: 0.477, 5: 0.699 }[a]
    const p = n - L, right = (base ? 14 - p : p).toFixed(2)
    const f = (x) => (base ? 14 - x : x).toFixed(2)
    const { opts, ans } = uniq4(r, right, [f(n + L), (base ? p : 14 - p).toFixed(2), f(n - 1 - L), f(n + 1 - L), f(p + 0.3)], [])
    return { q: `[${base ? 'OH⁻' : 'H⁺'}] = ${a === 1 ? '' : a + ' × '}10${sup(-n)} M. pH = ? (25 °C)`, opts, ans, why: base ? 'pOH = n − log a, pH = 14 − pOH.' : 'pH = −log[H⁺] = n − log a.' }
  },
  sci(r) {
    const a = pick(r, [2, 3, 4, 5, 6]), b = pick(r, [2, 3, 4, 5]), p = pick(r, [-3, -2, 2, 3, 5]), q = pick(r, [-6, -4, 4, 7])
    let m = a * b, e = p + q
    if (m >= 10) { m /= 10; e += 1 }
    const f = (mm, ee) => `${num(mm)} × 10${sup(ee)}`
    const { opts, ans } = uniq4(r, f(m, e), [f(m, e - 1), f(m, e + 1), f(a + b, p + q), f(m * 10, e)], [])
    return { q: `(${a} × 10${sup(p)}) × (${b} × 10${sup(q)}) = ?`, opts, ans, why: 'Multiply the numbers, add the powers, then keep one digit before the point.' }
  },
  prop(r) {
    const cases = [
      ['Terminal velocity vT ∝ r²', 2, 'r doubles', '4×'], ['Period of a pendulum T ∝ √l', 4, 'l becomes 4×', '2×'], ['Gravity F ∝ 1/r²', 2, 'r doubles', '1/4×'],
      ['KE = p²/2m (same m)', 2, 'p doubles', '4×'], ['Heat in a resistor P = V²/R', 3, 'V triples', '9×'], ['Capillary rise h ∝ 1/r', 2, 'r doubles', '1/2×'],
      ['Stokes drag F ∝ r v', 2, 'r and v both double', '4×'], ['Escape speed ∝ √(M/R)', 4, 'M becomes 4×', '2×'],
    ]
    const [law, , change, right] = pick(r, cases)
    const { opts, ans } = uniq4(r, right, ['2×', '4×', '1/2×', '1/4×', '9×', '√2×'].filter((x) => x !== right), [])
    return { q: `${law}. If ${change}, the quantity becomes?`, opts, ans, why: 'Put the factor into the power and multiply.' }
  },
  binom(r) {
    const cases = [
      ['√1.02 ≈ ?', '1.01', ['1.02', '1.04', '1.001']], ['(1.01)³ ≈ ?', '1.03', ['1.01', '1.3', '1.003']], ['1/(1.02) ≈ ?', '0.98', ['0.99', '0.96', '1.02']],
      ['(0.99)⁻² ≈ ?', '1.02', ['0.98', '1.01', '0.99']], ['g at height h = R/100 ≈ ? (× g)', '0.98', ['0.99', '0.96', '1.02']], ['(1.03)^½ ≈ ?', '1.015', ['1.03', '1.06', '1.0015']],
    ]
    const [q, right, w] = pick(r, cases)
    const { opts, ans } = uniq4(r, right, w, [])
    return { q, opts, ans, why: '(1 + x)ⁿ ≈ 1 + nx for small x.' }
  },
  deriv(r) {
    const a = pick(r, [1, 2, 3]), n = pick(r, [2, 3]), b = pick(r, [1, 2, 4, 5]), x = pick(r, [1, 2, 3])
    const v = a * n * x ** (n - 1) + b
    const { opts, ans } = uniq4(r, String(v), [a * x ** n + b * x, a * n * x ** n + b, v - b, v + 2, v - 2, v * 2, a * (n - 1) * x ** (n - 1) + b].map(String), [])
    return { q: `x = ${a === 1 ? '' : a}t${n === 2 ? '²' : '³'} + ${b === 1 ? '' : b}t. Velocity at t = ${x} s?`, opts, ans, why: 'v = dx/dt = n a tⁿ⁻¹ + b.' }
  },
  perr(r) {
    const a = pick(r, [1, 2, 3]), b = pick(r, [1, 2]), ea = pick(r, [1, 2]), eb = pick(r, [1, 2, 3]), ec = pick(r, [1, 2, 4])
    const right = `${a * ea + b * eb + ec / 2}%`
    const { opts, ans } = uniq4(r, right, [`${a * ea + b * eb - ec / 2}%`, `${ea + eb + ec}%`, `${a * ea + b * eb + ec}%`, `${a * ea + b * eb + ec / 2 + 1}%`, `${a * ea + b * eb}%`], [])
    return { q: `Z = A${a > 1 ? ['', '', '²', '³'][a] : ''}B${b > 1 ? '²' : ''}/√C. Errors: A ${ea}%, B ${eb}%, C ${ec}%. Error in Z?`, opts, ans, why: 'Multiply each % error by its power, then add all.' }
  },
  moi(r) {
    const cases = [['Ring, central axis', 'MR²'], ['Disc, central axis', '½MR²'], ['Solid sphere, diameter', '⅖MR²'], ['Hollow sphere, diameter', '⅔MR²'], ['Rod, centre ⊥', 'ML²/12'], ['Rod, end ⊥', 'ML²/3'], ['Ring, diameter', '½MR²'], ['Disc, diameter', '¼MR²'], ['Solid cone, axis', '3MR²/10']]
    const [body, right] = pick(r, cases)
    const { opts, ans } = uniq4(r, right, cases.map((c) => c[1]).filter((x) => x !== right).sort(() => r() - 0.5), [])
    return { q: `Moment of inertia: ${body}?`, opts, ans, why: 'Diameter axes: perpendicular-axis theorem (I_diameter = I_axis/2 for flat bodies).', diagram: 'moi' }
  },
}

/** n questions for a skill's generator */
export function drill(gen, n = 10, seed = Date.now()) {
  const r = rng(seed), out = []
  for (let i = 0; i < n; i++) out.push({ ...GEN[gen](r), i })
  return out
}

/* ---------- chapter drills: twisted NEET-style questions with a faded worked solution (steps shown one at a time
   only when he asks: worked-example fading instead of a video). Numbers chosen so answers are exact. ---------- */
const opt4 = (r, right, wrongs) => uniq4(r, right, wrongs, [])
const fmt = (x) => { const v = Math.round(x * 100) / 100; return String(v).replace('-', '−') }

export const CHGEN = {
  // Rotational Motion
  rotParallel(r) {
    const cases = [
      ['disc', 'its rim, ⊥ to its plane', '½MR² + MR²', '3/2 MR²', ['½MR²', '2MR²', '5/4 MR²']],
      ['ring', 'its rim, ⊥ to its plane', 'MR² + MR²', '2MR²', ['MR²', '3/2 MR²', '½MR²']],
      ['disc', 'a tangent in its plane', '¼MR² + MR²', '5/4 MR²', ['3/2 MR²', '½MR²', '¾MR²']],
      ['ring', 'a tangent in its plane', '½MR² + MR²', '3/2 MR²', ['2MR²', 'MR²', '5/2 MR²']],
      ['solid sphere', 'a tangent', '⅖MR² + MR²', '7/5 MR²', ['⅖MR²', '5/3 MR²', '2MR²']],
      ['hollow sphere', 'a tangent', '⅔MR² + MR²', '5/3 MR²', ['7/5 MR²', '⅔MR²', '2MR²']],
    ]
    const [body, axis, sum, right, w] = pick(r, cases)
    const { opts, ans } = opt4(r, right, w)
    return { q: `I of a ${body} (M, R) about ${axis}?`, opts, ans, why: 'Parallel axis: I = I_cm + Md², d = R.',
      steps: [`Start from the axis through the centre parallel to it${axis.includes('in its plane') ? ' (a diameter: flat body → half the central value)' : ''}.`, `Shift by d = R: I = I_cm + MR².`, `${sum} = ${right}`], diagram: 'paxis' }
  },
  rotRoll(r) {
    const bodies = [['solid sphere', 2 / 5, '2/5'], ['disc', 1 / 2, '1/2'], ['ring', 1, '1'], ['hollow sphere', 2 / 3, '2/3']]
    const [b, k, ks] = pick(r, bodies), deg = pick(r, [30, 37, 53])
    const s = trigVal('sin', deg), a = 10 * s / (1 + k)
    const right = `${fmt(a)} m/s²`
    const { opts, ans } = opt4(r, right, [`${fmt(10 * s)} m/s²`, `${fmt(10 * s / (1 + 1 / k))} m/s²`, `${fmt(10 * s / 2)} m/s²`, `${fmt(a * 1.2)} m/s²`, `${fmt(a * 0.8)} m/s²`, `${fmt(10 * s * k)} m/s²`])
    return { q: `A ${b} rolls without slipping down a ${deg}° incline. Acceleration? (g = 10)`, opts, ans, why: 'a = g sin θ / (1 + k²/R²).',
      steps: [`k²/R² for a ${b} = ${ks}.`, `g sin ${deg}° = ${fmt(10 * s)} m/s².`, `a = ${fmt(10 * s)} / (1 + ${ks}) = ${fmt(a)} m/s²`], diagram: 'roll' }
  },
  rotSkater(r) {
    const f = pick(r, [2, 3, 4]), w0 = pick(r, [2, 3, 5])
    const { opts, ans } = opt4(r, `${w0 * f} rad/s`, [`${fmt(w0 / f)} rad/s`, `${w0 * f * f} rad/s`, `${w0} rad/s`, `${w0 + f} rad/s`])
    return { q: `A skater spinning at ${w0} rad/s pulls in her arms; I becomes 1/${f} of before. New ω?`, opts, ans, why: 'No external torque: L = Iω stays constant.',
      steps: ['τ_ext = 0 → I₁ω₁ = I₂ω₂.', `ω₂ = ω₁ · I₁/I₂ = ${w0} × ${f}.`, `KE rises ${f}× too (she does work pulling in).`] }
  },
  // Mechanical Properties of Fluids
  fluidFloat(r) {
    const body = pick(r, [[900, 'ice'], [600, 'wood'], [800, 'oil-soaked wood'], [750, 'a plastic block']]), liq = pick(r, [[1000, 'water'], [1200, 'brine']])
    const frac = body[0] / liq[0], right = `${fmt(frac * 100)}%`
    const { opts, ans } = opt4(r, right, [`${fmt(100 - frac * 100)}%`, `${fmt(frac * 50)}%`, '50%', '100%', `${fmt(Math.min(99, frac * 120))}%`])
    return { q: `${body[1][0].toUpperCase() + body[1].slice(1)} (ρ = ${body[0]} kg/m³) floats in ${liq[1]} (ρ = ${liq[0]}). Fraction under the surface?`, opts, ans, why: 'Floating: weight = buoyancy → V_in/V = ρ_body/ρ_liquid.',
      steps: ['Weight = ρ_b V g; buoyancy = ρ_l V_in g.', 'Set equal: V_in/V = ρ_b/ρ_l.', `${body[0]}/${liq[0]} = ${fmt(frac)}`] }
  },
  fluidPipe(r) {
    const k = pick(r, [2, 3]), v = pick(r, [1, 2, 4])
    const { opts, ans } = opt4(r, `${v * k * k} m/s`, [`${v * k} m/s`, `${fmt(v / k)} m/s`, `${fmt(v / (k * k))} m/s`, `${v * k * k * k} m/s`])
    return { q: `Water flows at ${v} m/s in a pipe. Where the radius is 1/${k} of that, the speed is?`, opts, ans, why: 'Continuity: A₁v₁ = A₂v₂, and A ∝ r².',
      steps: ['A v = constant (incompressible flow).', `r → r/${k} means A → A/${k * k}.`, `v₂ = ${v} × ${k * k}`] }
  },
  fluidDepth(r) {
    const h = pick(r, [5, 10, 20, 30]), P0 = 1e5, P = P0 + 1000 * 10 * h
    const at = (x) => `${fmt(x / 1e5)} × 10⁵ Pa`
    const { opts, ans } = opt4(r, at(P), [at(1000 * 10 * h), at(P0 + 1000 * h), at(P0 * (1 + h)), at(P + P0)])
    return { q: `Absolute pressure ${h} m below a lake surface? (P₀ = 1 × 10⁵ Pa, g = 10)`, opts, ans, why: 'P = P₀ + ρgh. Gauge pressure leaves out P₀.',
      steps: [`ρgh = 1000 × 10 × ${h} = ${fmt(1000 * 10 * h / 1e5)} × 10⁵ Pa.`, 'Add the atmosphere on top: P₀ + ρgh.'] }
  },
  // Thermal Properties / Thermodynamics
  thermExp(r) {
    const a = pick(r, [1, 2, 1.2]), dT = pick(r, [50, 100]), L = pick(r, [1, 2])
    const dl = L * a * 1e-5 * dT * 1000
    const { opts, ans } = opt4(r, `${fmt(dl)} mm`, [`${fmt(dl * 10)} mm`, `${fmt(dl / 10)} mm`, `${fmt(dl * 3)} mm`, `${fmt(dl * 2)} mm`])
    return { q: `A ${L} m rod, α = ${a} × 10⁻⁵ /°C, heated by ${dT} °C. Extension?`, opts, ans, why: 'ΔL = L α ΔT (area: 2α, volume: 3α).',
      steps: [`ΔL = ${L} × ${a}×10⁻⁵ × ${dT} m.`, `= ${fmt(dl / 1000)} m = ${fmt(dl)} mm`] }
  },
  thermCarnot(r) {
    const [th, tc] = pick(r, [[500, 300], [400, 300], [600, 300], [800, 400], [1000, 250]])
    const e = 1 - tc / th
    const { opts, ans } = opt4(r, `${fmt(e * 100)}%`, [`${fmt(tc / th * 100)}%`, `${fmt((1 - (tc - 273) / (th - 273)) * 100)}%`, `${fmt(e * 50)}%`, '100%'])
    return { q: `Carnot engine between ${th} K and ${tc} K. Efficiency?`, opts, ans, why: 'η = 1 − T_cold/T_hot, in kelvin.',
      steps: [`T_c/T_h = ${tc}/${th} = ${fmt(tc / th)}.`, `η = 1 − ${fmt(tc / th)}`] }
  },
  thermWork(r) {
    const P = pick(r, [1, 2, 3]) * 1e5, V1 = pick(r, [1, 2]), V2 = V1 + pick(r, [1, 2, 3]), W = P * (V2 - V1) * 1e-3
    const { opts, ans } = opt4(r, `${fmt(W)} J`, [`${fmt(-W)} J`, `${fmt(W * 1000)} J`, `${fmt(P * V2 * 1e-3)} J`, `${fmt(W / 2)} J`])
    return { q: `Gas expands at constant ${P / 1e5} × 10⁵ Pa from ${V1} L to ${V2} L. Work done BY the gas?`, opts, ans, why: 'Isobaric: W = PΔV (1 L = 10⁻³ m³). Physics: positive on expansion.',
      steps: [`ΔV = ${V2 - V1} L = ${V2 - V1} × 10⁻³ m³.`, `W = ${P / 1e5}×10⁵ × ${V2 - V1}×10⁻³`], diagram: null }
  },
  thermFirst(r) {
    const Q = pick(r, [200, 300, 500]), W = pick(r, [50, 100, 150])
    const { opts, ans } = opt4(r, `${Q - W} J`, [`${Q + W} J`, `${fmt(W - Q)} J`, `${Q} J`, `${Q - 2 * W} J`])
    return { q: `A gas absorbs ${Q} J of heat and does ${W} J of work. ΔU?`, opts, ans, why: 'Physics first law: ΔQ = ΔU + W (W by the gas).',
      steps: ['ΔU = ΔQ − W.', `${Q} − ${W}`] }
  },
  // Equilibrium
  eqKp(r) {
    const cases = [['N₂ + 3H₂ ⇌ 2NH₃', -2], ['PCl₅ ⇌ PCl₃ + Cl₂', 1], ['H₂ + I₂ ⇌ 2HI', 0], ['2SO₂ + O₂ ⇌ 2SO₃', -1], ['CaCO₃(s) ⇌ CaO(s) + CO₂', 1], ['N₂O₄ ⇌ 2NO₂', 1]]
    const [eq, dn] = pick(r, cases), f = (n) => (n === 0 ? 'Kp = Kc' : `Kp = Kc(RT)${n === 1 ? '' : sup(n)}`)
    const { opts, ans } = opt4(r, f(dn), [f(-dn || 1), f(dn + 1), f(dn - 1), f(2)])
    return { q: `${eq}. Relation between Kp and Kc?`, opts, ans, why: 'Kp = Kc(RT)^Δn, Δn = gas moles (products − reactants); solids ignored.',
      steps: ['Count only gases.', `Δn = ${dn}.`] }
  },
  eqKsp(r) {
    const cases = [['AgCl', 1, 1], ['CaF₂', 1, 2], ['Ag₂CrO₄', 2, 1], ['Fe(OH)₃', 1, 3], ['Ca₃(PO₄)₂', 3, 2]]
    const [salt, x, y] = pick(r, cases), k = x ** x * y ** y, n = x + y
    const f = (kk, nn) => `${kk === 1 ? '' : kk}S${nn === 1 ? '' : sup(nn)}`
    const { opts, ans } = opt4(r, f(k, n), [f(x * y, n), f(k, n - 1), f(n, n), f(4, 3), 'S²'])
    return { q: `Ksp of ${salt} in terms of its solubility S?`, opts, ans, why: 'AxBy → xA + yB: Ksp = (xS)ˣ(yS)ʸ.',
      steps: [`${salt} gives ${x} cation${x > 1 ? 's' : ''} and ${y} anion${y > 1 ? 's' : ''}.`, `Ksp = (${x}S)${sup(x)} (${y}S)${sup(y)}`, `= ${f(k, n)}`] }
  },
  eqBuffer(r) {
    const pKa = pick(r, [4.74, 4.2, 5]), ratio = pick(r, [[1, 1], [10, 1], [1, 10], [2, 1]]), lg = { '1': 0, '10': 1, '0.1': -1, '2': 0.301 }[String(ratio[0] / ratio[1])]
    const pH = pKa + lg
    const { opts, ans } = opt4(r, pH.toFixed(2), [(pKa - lg).toFixed(2), (14 - pH).toFixed(2), (pKa + 2 * lg + 0.5).toFixed(2), (pKa + 0.5).toFixed(2), (pKa - 1).toFixed(2), (pH + 1).toFixed(2)])
    return { q: `Acidic buffer: pKa = ${pKa}, [salt]:[acid] = ${ratio[0]}:${ratio[1]}. pH?`, opts, ans, why: 'Henderson: pH = pKa + log([salt]/[acid]).',
      steps: [`log(${ratio[0]}/${ratio[1]}) = ${lg}.`, `pH = ${pKa} + ${lg}`] }
  },
  eqAlpha(r) {
    const C = pick(r, [0.1, 0.01]), Ka = pick(r, [1e-5, 4e-5, 1e-6]), a = Math.sqrt(Ka / C)
    const e = (x) => { const p = Math.floor(Math.log10(x)), m = x / 10 ** p; return `${fmt(m)} × 10${sup(p)}` }
    const { opts, ans } = opt4(r, e(a), [e(Ka / C), e(Math.sqrt(Ka * C)), e(a * 10), e(a / 10)])
    return { q: `Weak acid, C = ${C} M, Ka = ${e(Ka)}. Degree of dissociation α?`, opts, ans, why: 'Ostwald: α ≈ √(Ka/C) for a weak acid (α ≪ 1).',
      steps: ['Ka = Cα²/(1 − α) ≈ Cα².', `α = √(${e(Ka)}/${C})`] }
  },
}
/* more chapters live in drills2.js; registerDrills() merges them (kept separate so each file stays readable) */
export const EXTRA = { gen: {} }
export function registerDrills(gens, list) { Object.assign(EXTRA.gen, gens); for (const d of list) if (!CHDRILLS.some((x) => x.id === d.id)) CHDRILLS.push(d) }
export const CHDRILLS = [
  { id: 'd-rot', ch: 'p06', name: 'Rotation: twisted', gens: ['rotParallel', 'rotRoll', 'rotSkater'] },
  { id: 'd-fluid', ch: 'p09', name: 'Fluids', gens: ['fluidFloat', 'fluidPipe', 'fluidDepth'] },
  { id: 'd-therm', ch: 'p10', name: 'Thermal properties', gens: ['thermExp'] },
  { id: 'd-thermo', ch: 'p11', name: 'Thermodynamics', gens: ['thermCarnot', 'thermWork', 'thermFirst'] },
  { id: 'd-eq', ch: 'c06', name: 'Equilibrium', gens: ['eqKp', 'eqKsp', 'eqBuffer', 'eqAlpha'] },
]
/** a mixed chapter drill: generators rotate so the same type doesn't repeat back to back */
export function chapterDrill(d, n = 10, seed = Date.now()) {
  const r = rng(seed), out = [], G = { ...CHGEN, ...EXTRA.gen }
  for (let i = 0; i < n; i++) out.push({ ...G[d.gens[i % d.gens.length]](r), i })
  return out.sort(() => r() - 0.5)
}
