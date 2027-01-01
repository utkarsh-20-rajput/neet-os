/* NEET OS content. Chapters follow the NMC NEET UG syllabus (NCERT chapters; 2026 syllabus unchanged from 2025).
   w = rough priority 1–5 from typical NEET question counts (a guide, not data). Starting status = the student's
   own tracker (1 Jan 2027), corrected against the Aakash Phase-01 test planner: chapters his list missed but that
   Aakash already tested (PT-02/04/05, TE-04) were taught -> 'unknown' (he rates them once), not 'new'. */

export const SUBJECTS = {
  phy: { name: 'Physics', short: 'Phy', target: 155, max: 180, pace: 75, hue: 'blue' },
  chem: { name: 'Chemistry', short: 'Chem', target: 160, max: 180, pace: 60, hue: 'amber' },
  bot: { name: 'Botany', short: 'Bot', target: 168, max: 180, pace: 30, hue: 'green' },
  zoo: { name: 'Zoology', short: 'Zoo', target: 172, max: 180, pace: 30, hue: 'teal' },
}
export const GOAL = { exam: 'NEET UG 2028', date: '2028-05-07', target: 650, startTotal: 450 }   // his own starting scores come from the setup file (not in the public code)

// status ladder: new (not taught yet) · left (taught, never studied) · weak · shaky · solid · strong · unknown (rate it)
export const STATUS = [
  ['new', 'Not taught'], ['left', 'Left'], ['weak', 'Weak'], ['shaky', 'Shaky'], ['solid', 'Solid'], ['strong', 'Strong'],
]
export const STATUS_RANK = { unknown: 1, new: 0, left: 1, weak: 1, shaky: 2, solid: 3, strong: 4 }

// [id, subject, class, name, w, start status, branch (chem: pc/ic/oc; numeric = needs the math core)]
const C = [
  ['p01', 'phy', 11, 'Units & Measurements', 2, 'strong', 'num'],
  ['p02', 'phy', 11, 'Motion in a Straight Line', 2, 'strong', 'num'],
  ['p03', 'phy', 11, 'Motion in a Plane (vectors)', 3, 'solid', 'num'],
  ['p04', 'phy', 11, 'Laws of Motion', 3, 'strong', 'num'],
  ['p05', 'phy', 11, 'Work, Energy & Power', 3, 'strong', 'num'],
  ['p06', 'phy', 11, 'Rotational Motion', 4, 'weak', 'num'],
  ['p07', 'phy', 11, 'Gravitation', 3, 'shaky', 'num'],
  ['p08', 'phy', 11, 'Mechanical Properties of Solids', 1, 'shaky', 'num'],
  ['p09', 'phy', 11, 'Mechanical Properties of Fluids', 3, 'weak', 'num'],
  ['p10', 'phy', 11, 'Thermal Properties of Matter', 2, 'new', 'num'],
  ['p11', 'phy', 11, 'Thermodynamics', 3, 'new', 'num'],
  ['p12', 'phy', 11, 'Kinetic Theory', 2, 'new', 'num'],
  ['p13', 'phy', 11, 'Oscillations', 2, 'new', 'num'],
  ['p14', 'phy', 11, 'Waves', 2, 'new', 'num'],
  ['p15', 'phy', 12, 'Electric Charges & Fields', 3, 'new', 'num'],
  ['p16', 'phy', 12, 'Potential & Capacitance', 3, 'new', 'num'],
  ['p17', 'phy', 12, 'Current Electricity', 4, 'new', 'num'],
  ['p18', 'phy', 12, 'Moving Charges & Magnetism', 3, 'new', 'num'],
  ['p19', 'phy', 12, 'Magnetism & Matter', 2, 'new', 'num'],
  ['p20', 'phy', 12, 'Electromagnetic Induction', 2, 'new', 'num'],
  ['p21', 'phy', 12, 'Alternating Current', 2, 'new', 'num'],
  ['p22', 'phy', 12, 'Electromagnetic Waves', 1, 'new', 'num'],
  ['p23', 'phy', 12, 'Ray Optics', 4, 'new', 'num'],
  ['p24', 'phy', 12, 'Wave Optics', 2, 'new', 'num'],
  ['p25', 'phy', 12, 'Dual Nature of Matter', 3, 'new', 'num'],
  ['p26', 'phy', 12, 'Atoms & Nuclei', 3, 'new', 'num'],
  ['p27', 'phy', 12, 'Semiconductor Electronics', 4, 'new', 'num'],

  ['c01', 'chem', 11, 'Some Basic Concepts (Mole)', 2, 'strong', 'pc'],
  ['c02', 'chem', 11, 'Structure of Atom', 3, 'shaky', 'pc'],
  ['c03', 'chem', 11, 'Classification & Periodicity', 2, 'strong', 'ic'],
  ['c04', 'chem', 11, 'Chemical Bonding', 4, 'strong', 'ic'],
  ['c05', 'chem', 11, 'Thermodynamics (Chem)', 3, 'strong', 'pc'],
  ['c06', 'chem', 11, 'Equilibrium', 4, 'weak', 'pc'],
  ['c07', 'chem', 11, 'Redox Reactions', 2, 'strong', 'pc'],
  ['c08', 'chem', 11, 'p-Block (Groups 13–14)', 2, 'shaky', 'ic'],
  ['c09', 'chem', 11, 'Organic: Basic Principles (GOC)', 4, 'new', 'oc'],
  ['c10', 'chem', 11, 'Hydrocarbons', 3, 'new', 'oc'],
  ['c11', 'chem', 12, 'Solutions', 3, 'new', 'pc'],
  ['c12', 'chem', 12, 'Electrochemistry', 3, 'new', 'pc'],
  ['c13', 'chem', 12, 'Chemical Kinetics', 3, 'new', 'pc'],
  ['c14', 'chem', 12, 'p-Block (Groups 15–18)', 3, 'new', 'ic'],
  ['c15', 'chem', 12, 'd- & f-Block', 3, 'new', 'ic'],
  ['c16', 'chem', 12, 'Coordination Compounds', 4, 'new', 'ic'],
  ['c17', 'chem', 12, 'Haloalkanes & Haloarenes', 2, 'new', 'oc'],
  ['c18', 'chem', 12, 'Alcohols, Phenols & Ethers', 2, 'new', 'oc'],
  ['c19', 'chem', 12, 'Aldehydes, Ketones & Acids', 3, 'new', 'oc'],
  ['c20', 'chem', 12, 'Amines', 2, 'new', 'oc'],
  ['c21', 'chem', 12, 'Biomolecules (Chem)', 2, 'new', 'oc'],

  ['b01', 'bot', 11, 'The Living World', 1, 'strong'],
  ['b02', 'bot', 11, 'Biological Classification', 3, 'unknown'],
  ['b03', 'bot', 11, 'Plant Kingdom', 3, 'unknown'],
  ['b04', 'bot', 11, 'Morphology of Flowering Plants', 3, 'unknown'],
  ['b05', 'bot', 11, 'Anatomy of Flowering Plants', 2, 'strong'],
  ['b06', 'bot', 11, 'Cell: The Unit of Life', 3, 'strong'],
  ['b07', 'bot', 11, 'Cell Cycle & Division', 3, 'strong'],
  ['b08', 'bot', 11, 'Photosynthesis', 2, 'strong'],
  ['b09', 'bot', 11, 'Respiration in Plants', 2, 'left'],
  ['b10', 'bot', 11, 'Plant Growth & Development', 2, 'left'],
  ['b11', 'bot', 12, 'Sexual Reproduction in Plants', 3, 'new'],
  ['b12', 'bot', 12, 'Principles of Inheritance', 5, 'new'],
  ['b13', 'bot', 12, 'Molecular Basis of Inheritance', 5, 'new'],
  ['b14', 'bot', 12, 'Microbes in Human Welfare', 2, 'new'],
  ['b15', 'bot', 12, 'Organisms & Populations', 3, 'new'],
  ['b16', 'bot', 12, 'Ecosystem', 2, 'new'],
  ['b17', 'bot', 12, 'Biodiversity & Conservation', 2, 'new'],

  ['z01', 'zoo', 11, 'Animal Kingdom', 4, 'new'],
  ['z02', 'zoo', 11, 'Animal Tissues', 2, 'strong'],
  ['z03', 'zoo', 11, 'Cockroach & Frog (morphology)', 2, 'new'],
  ['z04', 'zoo', 11, 'Biomolecules', 3, 'unknown'],
  ['z05', 'zoo', 11, 'Breathing & Exchange of Gases', 2, 'solid'],
  ['z06', 'zoo', 11, 'Body Fluids & Circulation', 3, 'solid'],
  ['z07', 'zoo', 11, 'Excretory Products', 2, 'solid'],
  ['z08', 'zoo', 11, 'Locomotion & Movement', 2, 'solid'],
  ['z09', 'zoo', 11, 'Neural Control', 2, 'solid'],
  ['z10', 'zoo', 11, 'Chemical Coordination', 2, 'solid'],
  ['z11', 'zoo', 12, 'Human Reproduction', 3, 'new'],
  ['z12', 'zoo', 12, 'Reproductive Health', 2, 'new'],
  ['z13', 'zoo', 12, 'Evolution', 3, 'new'],
  ['z14', 'zoo', 12, 'Human Health & Disease', 3, 'new'],
  ['z15', 'zoo', 12, 'Biotechnology: Principles', 3, 'new'],
  ['z16', 'zoo', 12, 'Biotechnology: Applications', 2, 'new'],
]
export const CHAPTERS = C.map(([id, sub, cls, name, w, status, branch]) => ({ id, sub, cls, name, w, status, branch: branch || null }))
export const CH = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]))
// the human-physiology chapters were done in coaching but not yet at school: solid, not strong

// Aakash Phase-01 tests left (planner v2.0). Diagnostic checkpoints only: the plan never crams for them.
export const TESTS = [
  { id: 'TE-05', from: '2027-01-06', to: '2027-01-10', opts: ['2027-01-06', '2027-01-09', '2027-01-10'], chs: ['p10', 'p11', 'c08', 'c06', 'b08', 'b09', 'z01'] },
  { id: 'NRT-05', from: '2027-01-17', to: '2027-01-17', chs: ['p08', 'p09', 'p10', 'c08', 'c06', 'c07', 'b03', 'b08', 'z01'] },
  { id: 'AIATS-05', from: '2027-01-24', to: '2027-01-24', chs: ['p08', 'p09', 'p10', 'c08', 'c06', 'c07', 'b03', 'b08', 'z01'] },
  { id: 'TE-06', from: '2027-02-03', to: '2027-02-07', opts: ['2027-02-03', '2027-02-06', '2027-02-07'], chs: ['p12', 'p13', 'p14', 'c09', 'c10', 'b10', 'z01', 'z03'] },
  { id: 'NRT-06', from: '2027-02-07', to: '2027-02-07', chs: ['p11', 'p12', 'p13', 'p14', 'c09', 'c10', 'b09', 'b10', 'z01', 'z03'] },
  { id: 'AIATS-06', from: '2027-02-14', to: '2027-02-14', chs: ['p11', 'p12', 'p13', 'p14', 'c09', 'c10', 'b09', 'b10', 'z01', 'z03'] },
  { id: 'AIATS-07', from: '2027-03-14', to: '2027-03-14', chs: 'class11' },
  { id: 'AIATS-08', from: '2027-03-21', to: '2027-03-21', chs: 'class11' },
]
// what coaching is teaching now (the pre-read default; he changes it in one tap when the teacher moves on)
export const COACHING_NOW = { phy: 'p10', chem: 'c06', bot: 'b03', zoo: 'z01' }

// Math core: the skills under Physics + Physical Chemistry, in order. One a day in the fresh-brain block.
export const MATH = [
  { id: 'm01', name: '37°/53° and standard angles', gen: 'trig' },
  { id: 'm02', name: 'Signs by quadrant (ASTC)', gen: 'astc' },
  { id: 'm03', name: 'Resolving a vector', gen: 'resolve' },
  { id: 'm04', name: 'Block on an incline', gen: 'incline' },
  { id: 'm05', name: 'Torque = r F sin θ', gen: 'torque' },
  { id: 'm06', name: 'Logs and pH', gen: 'ph' },
  { id: 'm07', name: 'Powers of ten, quick multiplication', gen: 'sci' },
  { id: 'm08', name: 'Proportionality: if x doubles…', gen: 'prop' },
  { id: 'm09', name: 'Binomial approximation', gen: 'binom' },
  { id: 'm10', name: 'Derivatives (xⁿ, slope)', gen: 'deriv' },
  { id: 'm11', name: 'Percentage error', gen: 'perr' },
  { id: 'm12', name: 'Moment of inertia picks', gen: 'moi' },
]

// Mistake tags: one tap, ≤ 15 s to log
export const TAGS = [
  ['math', 'Math slip'], ['angle', 'Angle / diagram'], ['concept', 'Concept gap'], ['misread', 'Misread'], ['ncert', 'NCERT line'], ['time', 'Time / OMR'],
]

// The 10-min solo ladder (worked-example fading, then a short clip only as a last resort)
export const LADDER = [
  { id: 'draw', min: 2, title: 'Draw it', do: 'Sketch the setup. Mark pivot, angles, forces.' },
  { id: 'example', min: 3, title: 'Faded example', do: 'Open one solved example. Cover the last two steps. Finish it.' },
  { id: 'solo', min: 5, title: 'Solo retry', do: 'Back to your question. Paper only.' },
  { id: 'clip', min: 4, title: 'Last resort', do: 'One clip, max 4 min. Close it, re-solve blind.' },
]

/* Starter cards (from the handoff, checked one by one: 31 right; fixed the log/pH sign, the Ksp example, the
   10⁻⁸ M HCl note and a typo). s = sketch card: draw from memory, then compare with the diagram. */
export const CARDS = [
  ['math', 'p03', 'sin 37°, cos 37°, sin 53°, cos 53°?', 'sin 37 = cos 53 = 3/5 = 0.6\ncos 37 = sin 53 = 4/5 = 0.8\nSmaller angle faces the smaller side (3).', 'tri3753'],
  ['math', 'p03', 'F makes angle θ with the x-axis. Which component gets cos θ?', 'The side θ touches gets cos θ: Fx = F cos θ, Fy = F sin θ.\nθ given from the vertical: Fy = F cos θ, Fx = F sin θ.', 'resolve'],
  ['math', 'p13', 'Small angle (radians): sin θ, tan θ, cos θ ≈ ?', 'sin θ ≈ tan θ ≈ θ\ncos θ ≈ 1 − θ²/2\nDegrees → radians first (× π/180).'],
  ['math', 'c06', 'log 2, log 3, log 5, log 7?', '0.301 · 0.477 · 0.699 · 0.845\nln x = 2.303 log x\npH trick: −log(a × 10⁻ⁿ) = n − log a'],
  ['math', 'p07', '(1 + x)ⁿ for |x| ≪ 1?', '≈ 1 + nx\ng at height h: g(1 + h/R)⁻² ≈ g(1 − 2h/R)'],
  ['math', 'p02', 'd/dx xⁿ, ∫xⁿ dx, and how to find a max or min?', 'n xⁿ⁻¹ · xⁿ⁺¹/(n+1)\nSet dy/dx = 0. Max if d²y/dx² < 0, min if > 0.'],
  ['math', 'p01', 'Z = Aᵃ Bᵇ / Cᶜ. % error in Z?', 'a(%A) + b(%B) + c(%C)\nErrors always add, even for division.'],
  ['math', 'p03', 'cos 120°, sin 120°, cos 135°, cos 150°?', '−1/2 · +√3/2 · −1/√2 · −√3/2\n2nd quadrant: only sin is positive.'],
  ['phy', 'p06', 'Torque when F acts at an odd angle: fastest way?', 'τ = r F sin θ (θ between r and F).\nOr: perpendicular distance to the line of force × F.\nOr: only F⊥ to the rod turns it; F along the rod gives 0.', 'torque', true],
  ['phy', 'p06', 'Thin rod (M, L): I about centre ⊥, end ⊥, and about an axis through the end at angle θ?', 'ML²/12 · ML²/3 · (ML²/3) sin²θ'],
  ['phy', 'p06', 'I about the central axis: ring, disc, hollow sphere, solid sphere?', 'MR² · ½MR² · ⅔MR² · ⅖MR²\n(k²/R² = 1, 0.5, 0.67, 0.4)', 'moi'],
  ['phy', 'p06', 'Rectangular plate (a × b) about centre ⊥ plane; solid cone about its axis?', 'M(a² + b²)/12 (square: Ma²/6)\nSolid cone: 3MR²/10 · hollow cone: MR²/2'],
  ['phy', 'p06', 'Parallel and perpendicular axis theorems: the trap in each?', 'Parallel: I = Icm + Md², one axis MUST pass through the centre of mass.\nPerpendicular: Iz = Ix + Iy only for flat (2D) bodies.', 'paxis', true],
  ['phy', 'p06', 'Rolling down an incline: a, μ min, who wins?', 'a = g sin θ / (1 + k²/R²)\nμmin = tan θ / (1 + R²/k²)\nSolid sphere > disc > hollow sphere > ring', 'roll'],
  ['phy', 'p06', 'Rolling KE split: translational : rotational : total?', '1 : k²/R² : 1 + k²/R²\nSolid sphere: 5 : 2 : 7'],
  ['phy', 'p06', 'No external torque, I halves. ω and KE?', 'L = Iω conserved → ω doubles.\nKE = L²/2I → KE doubles (work done pulling mass in).'],
  ['phy', 'p09', 'Excess pressure: drop, air bubble in water, soap bubble?', '2T/R · 2T/R · 4T/R (two surfaces)\nSmaller bubble = higher pressure.'],
  ['phy', 'p09', 'Terminal velocity vs radius. 8 drops merge: new vT?', 'vT = 2r²(ρ − σ)g / 9η, so vT ∝ r²\nR = n^⅓ r → vT × n^⅔ = 4× for 8 drops.'],
  ['phy', 'p09', 'Capillary rise h? Tube shorter than h?', 'h = 2T cos θ / ρgr (h·r constant)\nShort tube: no overflow, the meniscus flattens.'],
  ['phy', 'p09', 'Hole at depth h in a tank of height H: speed and range?', 'v = √(2gh)\nR = 2√(h(H − h)), max R = H at h = H/2', 'torricelli', true],
  ['phy', 'p09', 'Ice floating in water melts: level? With a heavy coin inside? In salt water?', 'Pure ice in water: no change.\nWith a coin: falls.\nIce in salt water: rises.'],
  ['chem', 'c06', 'Kp and Kc? What is Δng?', 'Kp = Kc (RT)^Δng\nΔng = gas moles of products − gas moles of reactants (skip solids, liquids).\nR = 0.0821 L atm/mol K with atm.'],
  ['chem', 'c06', 'Inert gas added at constant V vs constant P?', 'Constant V: no shift.\nConstant P: shifts to the side with more gas moles.'],
  ['chem', 'c06', 'Ksp from solubility S: AB, AB₂, AB₃, A₂B₃?', 'S² · 4S³ · 27S⁴ · 108S⁵\nAxBy: xˣ yʸ S^(x+y)'],
  ['chem', 'c06', 'pH: weak acid, acidic buffer, salt of weak acid + strong base?', 'pH = ½(pKa − log C)\npH = pKa + log([salt]/[acid])\npH = 7 + ½(pKa + log C)'],
  ['chem', 'c06', 'pH of 10⁻⁸ M HCl?', 'Not 8. Add water’s 10⁻⁷:\n[H⁺] ≈ 1.1 × 10⁻⁷, pH ≈ 6.96 (exact ≈ 6.98).'],
  ['chem', 'c06', 'Polyprotic acid: Ka₁, Ka₂, Ka₃ order; overall Ka?', 'Ka₁ ≫ Ka₂ ≫ Ka₃; overall Ka = Ka₁·Ka₂·Ka₃\npH: usually only Ka₁ matters.'],
  ['chem', 'c05', 'First law: chemistry vs physics sign convention?', 'Chemistry: ΔU = q + w, w = −PΔV\nPhysics: ΔQ = ΔU + W, W = +PΔV'],
  ['chem', 'c02', 'Bohr (H-like, Z, n): r, v, E?', 'r = 0.529 n²/Z Å · v = 2.18×10⁶ Z/n m/s · E = −13.6 Z²/n² eV\nKE = |E|, PE = 2E'],
  ['chem', 'c05', 'ΔG: spontaneity and link to K?', 'ΔG < 0 spontaneous, = 0 equilibrium.\nΔG° = −2.303 RT log K\nΔH > 0, ΔS > 0: spontaneous only at high T.'],
  ['chem', 'c08', 'Inert pair effect; diborane bonds?', 'Lower oxidation state gets more stable down the group (Tl⁺, Pb²⁺; PbO₂ oxidises).\nB₂H₆: 4 terminal 2c-2e + 2 bridge 3c-2e bonds, B sp³.'],
  ['bio', 'b09', 'ATP: glycolysis net, aerobic total (NCERT)?', 'Glycolysis: 2 ATP + 2 NADH\nAerobic: 38 ATP (NCERT: NADH = 3, FADH₂ = 2)'],
  ['bio', 'b09', 'RQ: carbohydrate, fat (tripalmitin), protein?', '1.0 · 0.7 · 0.9 (organic acids > 1)'],
  ['bio', 'b10', 'PGRs: one keyword each for auxin, GA, cytokinin, ethylene, ABA?', 'Auxin: apical dominance, 2,4-D\nGA: bolting, malting\nCytokinin: delays senescence\nEthylene: ripening, climacteric\nABA: stomata close, dormancy'],
  ['bio', 'b09', 'ETS complexes I–V; the mobile carriers?', 'I NADH dehydrogenase · II succinate dehydrogenase · III cyt bc₁ · IV cyt c oxidase · V ATP synthase\nMobile: ubiquinone, cytochrome c'],
].map(([deck, ch, front, back, diagram, sketch], i) => ({ id: `s${String(i + 1).padStart(2, '0')}`, deck, ch, front, back, diagram: diagram || null, sketch: !!sketch }))

export const MIN_DAY = { cards: 10, qs: 10 }

/* The road to the first attempt. Dates are estimates he can edit (Settings › Dates): NTA hasn't published NEET 2028;
   it has been the first Sunday of May. Board exams (CBSE Class 12) usually run mid-Feb to early Apr. */
export const PHASES = [
  { id: 'c11', from: '2027-01-02', to: '2027-03-21', name: 'Close Class 11', aim: 'Finish 11, fix the weak chapters, two full-syllabus tests' },
  { id: 'c12', from: '2027-03-22', to: '2027-12-31', name: 'Class 12 + keep 11 alive', aim: 'Learn 12 with coaching; every Class 11 chapter comes back every 6 weeks' },
  { id: 'boards', from: '2028-01-01', to: '2028-03-31', name: 'Boards + NEET', aim: 'Board exams first on their days; a full mock every Sunday' },
  { id: 'final', from: '2028-04-01', to: '2028-05-06', name: 'Final 5 weeks', aim: 'Full mocks every third day at 2 PM, fix mistakes, no new material' },
]
export const NEET_DATE = '2028-05-07'

/* The method: every chapter walks the same pipeline, whatever month it is. Numeric chapters (Physics, Physical
   Chemistry) climb problem levels; NCERT-line chapters (Biology, Inorganic, Organic) need repeated NCERT reads.
   Revisions are spaced from the day the chapter was first mastered (timed set), the Study OS ladder: +7, +30, +90. */
export const PIPE = {
  num: [['lock', 'Lock-in'], ['ncert', 'NCERT theory + examples'], ['l1', 'Module L1, solo ladder'], ['pyq', 'Level 2 + NEET PYQs'], ['timed', 'Timed set ≥ 85%'], ['r7', 'Re-test +7 d'], ['r30', 'Re-test +30 d'], ['r90', 'Re-test +90 d']],
  line: [['lock', 'Lock-in'], ['ncert', 'NCERT read 1'], ['ncert2', 'NCERT read 2 (+3 d)'], ['pyq', 'NEET PYQs'], ['timed', 'Timed set ≥ 85%'], ['r7', 'Re-test +7 d'], ['r30', 'Re-test +30 d'], ['r90', 'Re-test +90 d']],
}
export const pipeOf = (c) => (c.sub === 'phy' || (c.sub === 'chem' && c.branch === 'pc') ? PIPE.num : PIPE.line)
// starting point from the tracker: strong chapters are past the learning steps (but still owe their re-tests)
export const START_STEPS = { strong: 5, solid: 4, shaky: 2, weak: 1, left: 1, unknown: 1, new: 0 }

/* Score trajectory to 650 (from 450 in coaching tests, Jan 2027). Physics carries the biggest gap. */
export const TRAJECTORY = [
  { by: '2027-03-21', total: 500, phy: 95, chem: 120, bot: 140, zoo: 145 },
  { by: '2027-09-30', total: 560, phy: 115, chem: 135, bot: 152, zoo: 158 },
  { by: '2028-01-31', total: 610, phy: 135, chem: 150, bot: 160, zoo: 165 },
  { by: '2028-04-30', total: 650, phy: 150, chem: 160, bot: 168, zoo: 172 },
]

/* Free aids per chapter, links checked Jan 1 2027. NCERT: official chapter PDFs (rationalised books; p-Block has
   no current NCERT chapter: use the coaching module). PhET: HTML5 sims, University of Colorado Boulder, CC BY 4.0. */
const NC = (code) => `https://ncert.nic.in/textbook/pdf/${code}.pdf`
export const NCERT = {
  p01: 'keph101', p02: 'keph102', p03: 'keph103', p04: 'keph104', p05: 'keph105', p06: 'keph106', p07: 'keph107',
  p08: 'keph201', p09: 'keph202', p10: 'keph203', p11: 'keph204', p12: 'keph205', p13: 'keph206', p14: 'keph207',
  p15: 'leph101', p16: 'leph102', p17: 'leph103', p18: 'leph104', p19: 'leph105', p20: 'leph106', p21: 'leph107', p22: 'leph108',
  p23: 'leph201', p24: 'leph202', p25: 'leph203', p26: 'leph204', p27: 'leph206',
  c01: 'kech101', c02: 'kech102', c03: 'kech103', c04: 'kech104', c05: 'kech105', c06: 'kech106', c07: 'kech201', c09: 'kech202', c10: 'kech203',
  c11: 'lech101', c12: 'lech102', c13: 'lech103', c15: 'lech104', c16: 'lech105', c17: 'lech201', c18: 'lech202', c19: 'lech203', c20: 'lech204', c21: 'lech205',
  b01: 'kebo101', b02: 'kebo102', b03: 'kebo103', z01: 'kebo104', b04: 'kebo105', b05: 'kebo106', z02: 'kebo107', z03: 'kebo107', b06: 'kebo108', z04: 'kebo109',
  b07: 'kebo110', b08: 'kebo111', b09: 'kebo112', b10: 'kebo113', z05: 'kebo114', z06: 'kebo115', z07: 'kebo116', z08: 'kebo117', z09: 'kebo118', z10: 'kebo119',
  b11: 'lebo101', z11: 'lebo102', z12: 'lebo103', b12: 'lebo104', b13: 'lebo105', z13: 'lebo106', z14: 'lebo107', b14: 'lebo108', z15: 'lebo109', z16: 'lebo110',
  b15: 'lebo111', b16: 'lebo112', b17: 'lebo113',
}
export const ncertUrl = (id) => (NCERT[id] ? NC(NCERT[id]) : null)
const P = (slug, name) => ({ name, url: `https://phet.colorado.edu/sims/html/${slug}/latest/${slug}_all.html` })
export const PHET = {
  p03: [P('vector-addition', 'Vector addition'), P('projectile-motion', 'Projectile motion')],
  p04: [P('forces-and-motion-basics', 'Forces and motion'), P('friction', 'Friction')],
  p05: [P('energy-skate-park', 'Energy skate park')],
  p06: [P('balancing-act', 'Balancing act (torque)')],
  p07: [P('gravity-and-orbits', 'Gravity and orbits'), P('gravity-force-lab', 'Gravity force lab')],
  p08: [P('hookes-law', 'Hooke’s law')],
  p09: [P('under-pressure', 'Under pressure'), P('buoyancy', 'Buoyancy'), P('density', 'Density')],
  p10: [P('states-of-matter', 'States of matter'), P('energy-forms-and-changes', 'Energy forms')],
  p11: [P('gas-properties', 'Gas properties')],
  p12: [P('gas-properties', 'Gas properties'), P('diffusion', 'Diffusion')],
  p13: [P('masses-and-springs', 'Masses and springs'), P('pendulum-lab', 'Pendulum lab')],
  p14: [P('wave-on-a-string', 'Wave on a string'), P('waves-intro', 'Waves'), P('normal-modes', 'Normal modes')],
  p15: [P('charges-and-fields', 'Charges and fields'), P('coulombs-law', 'Coulomb’s law')],
  p16: [P('capacitor-lab-basics', 'Capacitor lab')],
  p17: [P('circuit-construction-kit-dc', 'Circuit kit (DC)'), P('ohms-law', 'Ohm’s law'), P('resistance-in-a-wire', 'Resistance in a wire')],
  p20: [P('faradays-law', 'Faraday’s law'), P('faradays-electromagnetic-lab', 'Electromagnetic lab')],
  p21: [P('circuit-construction-kit-ac', 'Circuit kit (AC)')],
  p23: [P('bending-light', 'Bending light'), P('geometric-optics', 'Geometric optics')],
  p24: [P('wave-interference', 'Wave interference')],
  p26: [P('models-of-the-hydrogen-atom', 'Hydrogen atom models'), P('rutherford-scattering', 'Rutherford scattering')],
  c01: [P('reactants-products-and-leftovers', 'Limiting reagent'), P('balancing-chemical-equations', 'Balancing equations'), P('molarity', 'Molarity')],
  c02: [P('build-an-atom', 'Build an atom'), P('models-of-the-hydrogen-atom', 'Hydrogen atom models'), P('isotopes-and-atomic-mass', 'Isotopes')],
  c04: [P('molecule-shapes', 'Molecule shapes (VSEPR)'), P('molecule-polarity', 'Molecule polarity')],
  c05: [P('energy-forms-and-changes', 'Energy forms')],
  c06: [P('ph-scale', 'pH scale'), P('acid-base-solutions', 'Acid–base solutions')],
  c11: [P('concentration', 'Concentration'), P('molarity', 'Molarity')],
  z13: [P('natural-selection', 'Natural selection')],
  b13: [P('gene-expression-essentials', 'Gene expression')],
}
