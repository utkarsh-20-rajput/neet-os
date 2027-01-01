/* Visual physics: small interactive SVG diagrams (one slider each). render(id, p) -> { svg, readout, slider }.
   Colours come from CSS (.dg-*), so they follow light/dark. 37/53 use the 3-4-5 values, as NEET does. */
const R = Math.PI / 180
const f1 = (x) => (Math.round(x * 10) / 10).toString()
const sinT = (d) => (d === 37 ? 0.6 : d === 53 ? 0.8 : Math.sin(d * R))
const cosT = (d) => (d === 37 ? 0.8 : d === 53 ? 0.6 : Math.cos(d * R))
const arrow = (x1, y1, x2, y2, cls, head = 9) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h1 = [x2 - head * Math.cos(a - 0.45), y2 - head * Math.sin(a - 0.45)], h2 = [x2 - head * Math.cos(a + 0.45), y2 - head * Math.sin(a + 0.45)]
  return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><path d="M${x2},${y2} L${h1} L${h2} Z"/></g>`
}
const label = (x, y, t, cls = 'dg-label', anchor = 'middle') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${t}</text>`
const arc = (cx, cy, r, a0, a1, cls = 'dg-arc') => { const p = (a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `<path class="${cls}" d="M${x0},${y0} A${r},${r} 0 0 ${a1 > a0 ? 0 : 1} ${x1},${y1}"/>` }
const wrap = (inner, w = 360, h = 240) => `<svg viewBox="0 0 ${w} ${h}" class="dg" role="img">${inner}</svg>`

export const DIAGRAMS = {
  tri3753: { name: '3-4-5 triangle', slider: null },
  resolve: { name: 'Resolving a vector', slider: ['θ', 0, 90, 37] },
  incline: { name: 'Block on an incline', slider: ['θ', 10, 60, 37] },
  torque: { name: 'Torque at an angle', slider: ['θ', 10, 170, 53] },
  moi: { name: 'Moments of inertia', slider: null },
  paxis: { name: 'Parallel-axis theorem', slider: ['d (×L)', 0, 50, 50] },
  roll: { name: 'Rolling race', slider: ['θ', 10, 60, 30] },
  torricelli: { name: 'Hole in a tank', slider: ['h (×H)', 5, 95, 50] },
  pv: { name: 'PV processes (work = area)', slider: ['V₂ (×V₁)', 110, 300, 200], modes: [['iso', 'Isothermal'], ['adi', 'Adiabatic'], ['bar', 'Isobaric'], ['chor', 'Isochoric']] },
  shm: { name: 'SHM = a shadow of circular motion', slider: ['phase ωt', 0, 360, 60, '°'] },
  standing: { name: 'Standing waves', slider: ['harmonic', 1, 5, 1, ''], modes: [['string', 'String / open pipe'], ['closed', 'Closed pipe']] },
}

export function render(id, v, opts = {}) {
  const d = DIAGRAMS[id]; if (!d) return { svg: '', readout: '' }
  const val = v ?? (d.slider ? d.slider[3] : 0)
  switch (id) {
    case 'tri3753': {
      const A = [60, 200], B = [300, 200], C = [300, 20]   // 4 along the base, 3 up: angle at A = 37°
      return { svg: wrap(`<path class="dg-body" d="M${A} L${B} L${C} Z"/><path class="dg-thin" d="M${B[0] - 16},${B[1]} v-16 h16"/>${arc(A[0], A[1], 46, 0, 37 * R)}${label(118, 192, '37°')}${arc(C[0], C[1], 40, -Math.PI / 2, -Math.PI / 2 - 53 * R)}${label(286, 76, '53°')}${label(180, 224, '4', 'dg-big')}${label(322, 116, '3', 'dg-big')}${label(160, 100, '5', 'dg-big')}`),
        readout: 'sin 37 = 3/5 · cos 37 = 4/5 · tan 37 = 3/4' }
    }
    case 'resolve': {
      const fromV = !!opts.fromV, O = [80, 200], L = 170
      const a = (fromV ? 90 - val : val) * R, tip = [O[0] + L * Math.cos(a), O[1] - L * Math.sin(a)]
      const c = cosT(val), s = sinT(val)
      return { svg: wrap(`${arrow(O[0], O[1], 330, O[1], 'dg-axis', 7)}${arrow(O[0], O[1], O[0], 20, 'dg-axis', 7)}${label(338, O[1] + 4, 'x', 'dg-label', 'start')}${label(O[0], 14, 'y')}
          <line class="dg-dash" x1="${tip[0]}" y1="${tip[1]}" x2="${tip[0]}" y2="${O[1]}"/><line class="dg-dash" x1="${tip[0]}" y1="${tip[1]}" x2="${O[0]}" y2="${tip[1]}"/>
          ${arrow(O[0], O[1], tip[0], O[1], 'dg-c1')}${arrow(O[0], O[1], O[0], tip[1], 'dg-c2')}${arrow(O[0], O[1], tip[0], tip[1], 'dg-main')}
          ${fromV ? arc(O[0], O[1], 40, Math.PI / 2, a) : arc(O[0], O[1], 40, 0, a)}${label(tip[0] + 8, tip[1] - 6, 'F', 'dg-big', 'start')}`),
        readout: fromV ? `θ from vertical: Fx = F sin θ = ${f1(s)}F · Fy = F cos θ = ${f1(c)}F` : `Fx = F cos θ = ${f1(c)}F · Fy = F sin θ = ${f1(s)}F` }
    }
    case 'incline': {
      const a = val * R, O = [40, 210], len = 290, top = [O[0] + len, O[1] - len * Math.tan(a) > 20 ? O[1] - len * Math.tan(a) : 20]
      const run = (O[1] - top[1]) / Math.tan(a), T = [O[0] + run, top[1]]
      const m = [O[0] + run * 0.55, O[1] - run * 0.55 * Math.tan(a)]   // block centre on the slope
      const u = [Math.cos(a), -Math.sin(a)], nrm = [-Math.sin(a), -Math.cos(a)]
      const bc = [m[0] + nrm[0] * 18, m[1] + nrm[1] * 18]
      const sq = [[-22, 0], [22, 0], [22, 36], [-22, 36]].map(([x, y]) => [m[0] + u[0] * x + nrm[0] * y, m[1] + u[1] * x + nrm[1] * y])
      const g = 80, s = sinT(val), c = cosT(val)
      return { svg: wrap(`<path class="dg-body" d="M${O} L${T[0]},${O[1]} L${T} Z"/>${arc(O[0], O[1], 44, 0, a)}${label(O[0] + 56, O[1] - 8, 'θ', 'dg-label', 'start')}
          <path class="dg-block" d="M${sq.join(' L')} Z"/>
          ${arrow(bc[0], bc[1], bc[0], bc[1] + g, 'dg-main')}${label(bc[0] + 8, bc[1] + g + 4, 'mg', 'dg-big', 'start')}
          ${arrow(bc[0], bc[1], bc[0] - u[0] * g * s, bc[1] - u[1] * g * s, 'dg-c1')}${arrow(bc[0], bc[1], bc[0] - nrm[0] * g * c, bc[1] - nrm[1] * g * c, 'dg-c2')}
          ${arrow(bc[0], bc[1], bc[0] + nrm[0] * g * c * 0.9, bc[1] + nrm[1] * g * c * 0.9, 'dg-n')}${label(bc[0] + nrm[0] * g * c * 0.9 - 4, bc[1] + nrm[1] * g * c * 0.9 - 6, 'N', 'dg-big', 'end')}`),
        readout: `Along the slope: mg sin θ = ${f1(s)} mg · Into it: mg cos θ = ${f1(c)} mg` }
    }
    case 'torque': {
      const P = [70, 150], L = 220, E = [P[0] + L, P[1]], a = val * R, Fl = 95
      const F = [E[0] + Fl * Math.cos(a), E[1] - Fl * Math.sin(a)]
      // perpendicular from the pivot to the line of action of F
      const dx = Math.cos(a), dy = -Math.sin(a), t = (P[0] - E[0]) * dx + (P[1] - E[1]) * dy, foot = [E[0] + t * dx, E[1] + t * dy]
      const s = sinT(val)
      return { svg: wrap(`<line class="dg-dash" x1="${E[0] - 240 * dx}" y1="${E[1] - 240 * dy}" x2="${F[0] + 30 * dx}" y2="${F[1] + 30 * dy}"/>
          <rect class="dg-block" x="${P[0]}" y="${P[1] - 7}" width="${L}" height="14" rx="7"/><circle class="dg-pivot" cx="${P[0]}" cy="${P[1]}" r="9"/>
          <line class="dg-perp" x1="${P[0]}" y1="${P[1]}" x2="${foot[0]}" y2="${foot[1]}"/>${label((P[0] + foot[0]) / 2 - 10, (P[1] + foot[1]) / 2 - 8, 'r⊥', 'dg-big', 'end')}
          ${arrow(E[0], E[1], F[0], F[1], 'dg-main')}${label(F[0] + 6, F[1] - 6, 'F', 'dg-big', 'start')}${arc(E[0], E[1], 34, 0, a)}${label(E[0] + 42, E[1] - 12, 'θ', 'dg-label', 'start')}
          ${arrow(E[0], E[1], E[0], E[1] - Fl * s, 'dg-c2')}${label(E[0] - 6, E[1] - Fl * s + 4, 'F⊥', 'dg-label', 'end')}`, 360, 260),
        readout: `τ = r F sin θ = ${f1(s)} rF · r⊥ = r sin θ · F⊥ = F sin θ` }
    }
    case 'moi': {
      const rows = [['Ring', 'MR²', 'ring'], ['Disc', '½MR²', 'disc'], ['Hollow sphere', '⅔MR²', 'hs'], ['Solid sphere', '⅖MR²', 'ss'], ['Rod, centre', 'ML²/12', 'rc'], ['Rod, end', 'ML²/3', 're']]
      const cell = (i, [n, f, k]) => {
        const x = 60 + (i % 3) * 120, y = 60 + Math.floor(i / 3) * 110
        const shape = { ring: `<circle class="dg-ring" cx="${x}" cy="${y}" r="26"/>`, disc: `<circle class="dg-disc" cx="${x}" cy="${y}" r="26"/>`, hs: `<circle class="dg-ring" cx="${x}" cy="${y}" r="26"/><ellipse class="dg-thin" cx="${x}" cy="${y}" rx="26" ry="8"/>`, ss: `<circle class="dg-disc" cx="${x}" cy="${y}" r="26"/>`, rc: `<rect class="dg-block" x="${x - 40}" y="${y - 4}" width="80" height="8" rx="4"/>`, re: `<rect class="dg-block" x="${x - 20}" y="${y - 4}" width="80" height="8" rx="4"/>` }[k]
        const ax = k === 're' ? x - 20 : x
        return `${shape}<line class="dg-axisline" x1="${ax}" y1="${y - 38}" x2="${ax}" y2="${y + 38}"/>${label(x, y + 54, n, 'dg-label')}${label(x, y + 72, f, 'dg-big')}`
      }
      return { svg: wrap(rows.map((r, i) => cell(i, r)).join(''), 360, 260), readout: 'Axis through the centre (rods: ⊥ to the rod). Diameter of a flat body = half the central value.' }
    }
    case 'paxis': {
      const d = val / 100, x0 = 180, y = 120, Lpx = 200, ax = x0 + d * Lpx
      const I = 1 / 12 + d * d
      return { svg: wrap(`<rect class="dg-block" x="${x0 - Lpx / 2}" y="${y - 6}" width="${Lpx}" height="12" rx="6"/><circle class="dg-pivot" cx="${x0}" cy="${y}" r="5"/>${label(x0, y + 34, 'CM')}
          <line class="dg-axisline" x1="${ax}" y1="${y - 70}" x2="${ax}" y2="${y + 70}"/>${d > 0.02 ? arrow(x0, y - 50, ax, y - 50, 'dg-c1', 7) + label((x0 + ax) / 2, y - 58, 'd') : ''}`, 360, 240),
        readout: `I = ML²/12 + Md² = ${(Math.round(I * 1000) / 1000)} ML²${Math.abs(d - 0.5) < 0.01 ? ' = ML²/3 (end)' : ''}` }
    }
    case 'roll': {
      const a = val * R, bodies = [['Solid sphere', 0.4], ['Disc', 0.5], ['Hollow sphere', 2 / 3], ['Ring', 1]], tt = opts.t ?? 1
      const O = [30, 220], len = 300, T = [O[0] + len * Math.cos(a), O[1] - len * Math.sin(a)]
      const maxA = 1 / 1.4
      const dots = bodies.map(([n, k], i) => {
        const acc = 1 / (1 + k), sfrac = Math.min(1, (acc / maxA) * tt * tt)   // all start at the top together
        const pos = [T[0] - (T[0] - O[0]) * sfrac, T[1] + (O[1] - T[1]) * sfrac]
        return `<circle class="dg-roll dg-r${i}" cx="${pos[0]}" cy="${pos[1] - 10 - i * 0}" r="9"/>`
      }).join('')
      return { svg: wrap(`<path class="dg-body" d="M${O} L${T[0]},${O[1]} L${T} Z"/>${dots}`, 360, 240),
        readout: `a = g sin θ/(1 + k²/R²): solid sphere ${f1(1 / 1.4 * 10 * sinT(val))}, disc ${f1(1 / 1.5 * 10 * sinT(val))}, hollow ${f1(0.6 * 10 * sinT(val))}, ring ${f1(0.5 * 10 * sinT(val))} m/s²` }
    }
    case 'torricelli': {
      const h = val / 100, H = 1, X = 70, top = 30, bot = 210, Wt = 90, hy = top + h * (bot - top)
      const Rr = 2 * Math.sqrt(h * (H - h)), pxPerH = bot - top
      const pts = []; for (let i = 0; i <= 24; i++) { const f = i / 24, x = X + Wt + f * Rr * pxPerH, yv = hy + (bot - hy) * f * f; pts.push(`${x},${yv}`) }
      return { svg: wrap(`<rect class="dg-tank" x="${X}" y="${top}" width="${Wt}" height="${bot - top}"/><rect class="dg-water" x="${X}" y="${top + 6}" width="${Wt}" height="${bot - top - 6}"/>
          <polyline class="dg-jet" points="${pts.join(' ')}"/><line class="dg-thin" x1="20" y1="${bot}" x2="350" y2="${bot}"/>
          ${arrow(X - 14, top + 6, X - 14, hy, 'dg-c2', 6)}${label(X - 20, (top + hy) / 2, 'h', 'dg-big', 'end')}`, 360, 240),
        readout: `v = √(2gh) · range = 2√(h(H−h)) = ${f1(Rr)} H ${Math.abs(h - 0.5) < 0.01 ? '(max, at h = H/2)' : ''}` }
    }
    case 'pv': {
      const mode = opts.mode || 'iso', r = val / 100, g = 1.4
      const X = (v) => 50 + (v - 0.5) * 100, Y = (p) => 210 - p * 60   // V in units of V₁ (0.5..3.2), P in P₁ (0..3)
      const P2 = mode === 'iso' ? 1 / r : mode === 'adi' ? Math.pow(1 / r, g) : mode === 'bar' ? 1 : 2.5
      const V2 = mode === 'chor' ? 1 : r
      const pts = []
      for (let i = 0; i <= 40; i++) {
        const v = 1 + (V2 - 1) * i / 40
        const p = mode === 'iso' ? 1 / v : mode === 'adi' ? Math.pow(1 / v, g) : mode === 'bar' ? 1 : 1 + (P2 - 1) * i / 40
        pts.push([X(mode === 'chor' ? 1 : v), Y(p)])
      }
      const area = mode === 'chor' ? '' : `<path class="dg-area" d="M${X(1)},${Y(0)} L${pts.map((q) => q.join(',')).join(' L')} L${X(V2)},${Y(0)} Z"/>`
      const W = mode === 'iso' ? Math.log(r) : mode === 'adi' ? (1 - Math.pow(1 / r, g - 1)) / (g - 1) : mode === 'bar' ? r - 1 : 0
      const rd = { iso: `W = nRT ln(V₂/V₁) = ${f1(W)} P₁V₁ · ΔU = 0 · Q = W`, adi: `W = (P₁V₁ − P₂V₂)/(γ−1) = ${f1(W)} P₁V₁ · Q = 0 · ΔU = −W (gas cools)`, bar: `W = PΔV = ${f1(W)} P₁V₁ · Q = ΔU + W`, chor: 'ΔV = 0 → W = 0 · Q = ΔU = nCᵥΔT' }[mode]
      return { svg: wrap(`${arrow(40, 210, 345, 210, 'dg-axis', 7)}${arrow(40, 210, 40, 18, 'dg-axis', 7)}${label(350, 214, 'V', 'dg-label', 'start')}${label(40, 12, 'P')}
          ${area}<polyline class="dg-curve" points="${pts.map((q) => q.join(',')).join(' ')}"/><circle class="dg-pivot" cx="${pts[0][0]}" cy="${pts[0][1]}" r="4"/>${label(pts[0][0] - 6, pts[0][1] - 8, '1', 'dg-big', 'end')}
          <circle class="dg-pivot" cx="${pts[40][0]}" cy="${pts[40][1]}" r="4"/>${label(pts[40][0] + 8, pts[40][1] - 8, '2', 'dg-big', 'start')}`), readout: rd }
    }
    case 'shm': {
      const a = val * R, C = [90, 120], A = 70, pt = [C[0] + A * Math.cos(a), C[1] - A * Math.sin(a)]
      const gx = (t) => 190 + t * 160 / (2 * Math.PI), gy = (t) => C[1] - A * Math.sin(t)
      const curve = Array.from({ length: 61 }, (_, i) => { const t = (i / 60) * 2 * Math.PI; return `${gx(t)},${gy(t)}` }).join(' ')
      const v = Math.cos(a), acc = -Math.sin(a)
      return { svg: wrap(`<circle class="dg-thin" cx="${C[0]}" cy="${C[1]}" r="${A}"/><line class="dg-axis" x1="${C[0]}" y1="${C[1] - A - 10}" x2="${C[0]}" y2="${C[1] + A + 10}" style="stroke:var(--muted)"/>
          <line class="dg-dash" x1="${pt[0]}" y1="${pt[1]}" x2="${gx(a)}" y2="${pt[1]}"/><line class="dg-perp" x1="${C[0]}" y1="${C[1]}" x2="${pt[0]}" y2="${pt[1]}" style="stroke-dasharray:none;stroke:var(--accent)"/>
          <circle class="dg-pivot" cx="${pt[0]}" cy="${pt[1]}" r="6"/><circle class="dg-pivot" cx="${C[0]}" cy="${pt[1]}" r="6" style="fill:var(--chem)"/>
          <line class="dg-thin" x1="190" y1="${C[1]}" x2="352" y2="${C[1]}"/><polyline class="dg-curve" points="${curve}"/><circle class="dg-pivot" cx="${gx(a)}" cy="${gy(a)}" r="5" style="fill:var(--chem)"/>
          ${label(270, 228, 'y = A sin ωt')}`), readout: `y = ${f1(Math.sin(a))}A · v = ${f1(v)}Aω · a = ${f1(acc)}Aω² (a = −ω²y: always back to the middle)` }
    }
    case 'standing': {
      const mode = opts.mode || 'string', n = Math.round(val), L = 280, x0 = 40, yc = 120
      const k = mode === 'closed' ? (2 * n - 1) * Math.PI / (2 * L) : n * Math.PI / L
      const env = (sgn) => Array.from({ length: 81 }, (_, i) => { const x = (i / 80) * L; const y = mode === 'closed' ? Math.cos(k * (L - x)) : Math.sin(k * x); return `${x0 + x},${yc - sgn * 60 * (mode === 'closed' ? Math.sin(k * x) : y)}` }).join(' ')
      const lam = mode === 'closed' ? `4L/${2 * n - 1}` : `2L/${n}`, f = mode === 'closed' ? `${2 * n - 1}v/4L` : `${n}v/2L`
      return { svg: wrap(`<line class="dg-thin" x1="${x0}" y1="${yc}" x2="${x0 + L}" y2="${yc}"/>${mode === 'closed' ? `<rect class="dg-block" x="${x0 - 8}" y="${yc - 70}" width="8" height="140"/>` : `<circle class="dg-pivot" cx="${x0}" cy="${yc}" r="5"/><circle class="dg-pivot" cx="${x0 + L}" cy="${yc}" r="5"/>`}
          <polyline class="dg-curve" points="${env(1)}"/><polyline class="dg-curve2" points="${env(-1)}"/>${label(180, 226, mode === 'closed' ? 'closed end = node, open end = antinode' : 'fixed ends = nodes')}`, 360, 240),
        readout: `${mode === 'closed' ? `${2 * n - 1}${['st', 'rd', 'th', 'th', 'th'][n - 1]} harmonic (odd only)` : `harmonic ${n}`} · λ = ${lam} · f = ${f}` }
    }
  }
  return { svg: '', readout: '' }
}
