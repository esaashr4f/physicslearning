# Builds the "Everything to know" cheat sheet as an HTML fragment (for the app) and a print HTML (for the PDF).
import json, html, re
S = '/tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad'
D = S + '/site/data/'
defs = json.load(open(D + 'definitions.json'))['items']
gaps = json.load(open(D + 'gaps.json'))['gaps']
pb = json.load(open(D + 'playbook.json'))
know = {i['id']: i for i in json.load(open(D + 'knowledge.json'))['items']}

def e(s): return html.escape(s, quote=False)

def bold_keys(d):
    t = e(d['model'])
    for grp in d['keys']:
        for alt in grp:
            m = re.search(re.escape(alt), t, re.I)
            if m and '<b>' not in t[max(0, m.start() - 3):m.end() + 4]:
                t = t[:m.start()] + '<b>' + t[m.start():m.end()] + '</b>' + t[m.end():]
                break
    return t

out = []
H = out.append

H('<section><h2>How to use this</h2><p>Everything the AS papers expect you to <i>know</i>, on a few pages. Everything else you work out from the principles in section 1. '
  '<b>Bold</b> marks the words a mark scheme needs; <span class="not">Not</span> marks wording it refuses. '
  'Learn sections 1–5 first; 6–9 are the habits that stop you dropping marks you have earned.</p></section>')

# 1 principles
H('<section><h2>1 · The 14 principles (reason from these)</h2><ul class="tight">')
for k in ['P-energy', 'P-momentum', 'P-charge', 'P-kirchhoff2', 'P-newton1', 'P-newton2', 'P-newton3', 'P-moments', 'P-vectors', 'P-resistance', 'P-waves', 'P-superposition', 'P-photon', 'P-duality']:
    it = know[k]; H(f'<li><b>{e(it["name"])}</b>: {e(it["text"])}</li>')
H('</ul></section>')

# 2 equations
H('''<section><h2>2 · Equations</h2>
<h3>Not in the data booklet: you must know these</h3>
<table class="eq"><tr><td>F = ma (constant mass)</td><td>W = mg</td><td>E<sub>k</sub> = ½mv²</td></tr>
<tr><td>E<sub>p</sub> = mgh</td><td>R = V/I</td><td>speed = distance / time</td></tr>
<tr><td>upthrust = weight of fluid displaced</td><td>eV = ½mv² (charge accelerated through V)</td><td>1 kW h = 3.6 × 10⁶ J</td></tr>
<tr><td>phase difference = (Δx/λ) × 360°</td><td>path difference nλ → constructive; (n + ½)λ → destructive</td><td>node–node = λ/2; node–antinode = λ/4</td></tr>
<tr><td>photons per second = P ÷ hf</td><td>intensity ∝ amplitude²</td><td>p = √(2mE<sub>k</sub>) → λ = h/√(2meV)</td></tr>
<tr><td>stopping = thinking + braking distance</td><td>thinking ∝ v; braking ∝ v² (same braking force)</td><td>Δp = m(v + u) for a rebound (speeds)</td></tr>
<tr><td>% uncertainty: add for × ÷; × n for a power</td><td>absolute uncertainties add for + and −</td><td>% difference = |yours − accepted| / accepted × 100</td></tr></table>
<h3>In the data booklet (know what each means and when to use it)</h3>
<p class="small"><b>Vectors</b> F<sub>x</sub> = F cos θ, F<sub>y</sub> = F sin θ · <b>suvat</b> v = u + at, s = ½(u + v)t, s = ut + ½at², v² = u² + 2as · <b>Force</b> F = Δp/Δt, p = mv · <b>Turning</b> moment = Fx, torque = Fd · <b>Density/pressure</b> ρ = m/V, p = F/A, p = hρg · <b>Energy</b> W = Fx cos θ, efficiency = useful output / total input × 100%, P = W/t, P = Fv · <b>Materials</b> F = kx, E = ½Fx = ½kx², σ = F/A, ε = x/L, E = σ/ε · <b>Charge</b> ΔQ = IΔt, I = Anev, W = VQ = εQ = VIt · <b>Resistance</b> R = ρL/A, series R = R₁ + R₂, parallel 1/R = 1/R₁ + 1/R₂, P = VI = I²R = V²/R · <b>Internal resistance</b> ε = I(R + r) = V + Ir · <b>Potential divider</b> V<sub>out</sub> = R₂/(R₁ + R₂) × V<sub>in</sub>, V₁/V₂ = R₁/R₂ · <b>Waves</b> v = fλ, f = 1/T, I = P/A, λ = ax/D · <b>Refraction</b> n = c/v, n sin θ = constant, n₁ sin θ₁ = n₂ sin θ₂, sin C = 1/n · <b>Quantum</b> E = hf = hc/λ, hf = φ + KE<sub>max</sub>, λ = h/p · <b>Maths</b> circle area πr², sphere surface area 4πr², volume of cylinder πr²h, small angles sin θ ≈ tan θ ≈ θ.
<br><b>Constants given:</b> g = 9.81 m s⁻², e = 1.60 × 10⁻¹⁹ C, c = 3.00 × 10⁸ m s⁻¹, h = 6.63 × 10⁻³⁴ J s, mₑ = 9.11 × 10⁻³¹ kg, 1 eV = 1.60 × 10⁻¹⁹ J.</p></section>''')

# 3 definitions
H('<section><h2>3 · Definitions, worded the way mark schemes need</h2>')
topics = []
for d in defs:
    if d['topic'] not in topics: topics.append(d['topic'])
for t in topics:
    H(f'<h3>{e(t)}</h3><dl class="defs">')
    for d in [x for x in defs if x['topic'] == t]:
        nots = '; '.join(f'“{e(r["t"])}”' for r in d['refused'])
        H(f'<dt>{e(d["term"])}</dt><dd>{bold_keys(d)}' + (f' <span class="not">Not</span> {nots}' if nots else '') + '</dd>')
    H('</dl>')
H('</section>')

# 4 graph meanings
H('''<section><h2>4 · What graphs mean</h2><table class="g"><tr><th>Graph</th><th>Gradient</th><th>Area under it</th></tr>
<tr><td>displacement–time</td><td>velocity (tangent for instantaneous)</td><td>–</td></tr>
<tr><td>velocity–time</td><td>acceleration</td><td>displacement</td></tr>
<tr><td>acceleration–time</td><td>–</td><td>change in velocity</td></tr>
<tr><td>momentum–time</td><td>resultant force</td><td>–</td></tr>
<tr><td>force–time</td><td>–</td><td>impulse = change in momentum</td></tr>
<tr><td>force–extension</td><td>force constant k (linear part)</td><td>work done = elastic energy stored</td></tr>
<tr><td>stress–strain</td><td>Young modulus (linear part)</td><td>–</td></tr>
<tr><td>charge–time / current–time</td><td>current</td><td>charge (under I–t)</td></tr>
<tr><td>power–time</td><td>–</td><td>energy</td></tr>
<tr><td>I–V characteristic</td><td colspan="2">R = V ÷ I <b>at that point</b> (not 1/gradient unless it is a straight line through the origin)</td></tr>
<tr><td>terminal p.d. V against current I</td><td>−r (internal resistance)</td><td>y-intercept = e.m.f.</td></tr>
<tr><td>KE<sub>max</sub> against f</td><td>h</td><td>f-intercept = threshold frequency; y-intercept = −φ</td></tr>
<tr><td>LED striking p.d. V against 1/λ</td><td>hc/e</td><td>–</td></tr>
<tr><td>R against L (a wire)</td><td>ρ/A</td><td>–</td></tr>
<tr><td>fringe spacing x against D</td><td>λ/a</td><td>–</td></tr>
<tr><td>h against t² (free fall from rest)</td><td>g/2</td><td>–</td></tr>
<tr><td>f against 1/L (closed tube, fundamental)</td><td>v/4</td><td>–</td></tr>
<tr><td>displacement–distance (wave)</td><td colspan="2">a snapshot: read wavelength and amplitude</td></tr>
<tr><td>displacement–time (wave)</td><td colspan="2">one point over time: read period (f = 1/T) and amplitude</td></tr></table>
<p class="small">To linearise y = kxⁿ: plot y against xⁿ (gradient k). For y = kx + c the intercept is c. Direct proportion needs a straight line <b>through the origin</b>.</p></section>''')

# 5 facts
H('''<section><h2>5 · Facts you have to know</h2>
<h3>Units and prefixes</h3><p class="small"><b>Base units</b>: mass kg, length m, time s, current A, temperature K, amount of substance mol. <b>Derived</b>: N = kg m s⁻², J = kg m² s⁻², W = kg m² s⁻³, Pa = kg m⁻¹ s⁻², C = A s, V = kg m² s⁻³ A⁻¹, Ω = kg m² s⁻³ A⁻². N s = kg m s⁻¹ (impulse = momentum). <b>Units to know</b>: resistivity Ω m; force constant N m⁻¹; stress and Young modulus Pa; strain none; intensity W m⁻²; Planck constant J s; number density m⁻³; refractive index none. <b>Prefixes</b>: p 10⁻¹², n 10⁻⁹, μ 10⁻⁶, m 10⁻³, c 10⁻², d 10⁻¹, k 10³, M 10⁶, G 10⁹, T 10¹². Graph axes and table columns: <i>quantity / unit</i>, e.g. speed / m s⁻¹.</p>
<h3>Electricity</h3><ul class="tight">
<li><b>Meters</b>: ammeter in series (ideal: zero resistance); voltmeter in parallel across the component only (ideal: infinite resistance).</li>
<li><b>Symbols</b> to draw: cell, battery, switch, resistor, variable resistor, potentiometer, thermistor, LDR, lamp, diode, LED, ammeter, voltmeter, fuse.</li>
<li><b>I–V shapes</b>: ohmic resistor straight through origin; filament lamp S-curve, gradient falling (resistance rises as it heats: ions vibrate more, more collisions); diode/LED almost no current until a threshold p.d. in forward bias (≈ 0.6 V silicon, ≈ 1.5–3 V LEDs), very high resistance in reverse; NTC thermistor curves the other way as self-heating lowers R.</li>
<li><b>LDR</b>: resistance falls as light intensity rises. <b>NTC thermistor</b>: resistance falls as temperature rises (more free charge carriers).</li>
<li><b>Charge carriers</b>: electrons in metals; ions in electrolytes. Conventional current flows + to −, opposite to electron flow.</li>
<li><b>Number density n</b>: metals ~10²⁸–10²⁹ m⁻³; semiconductors far smaller (rises with temperature); insulators tiny. Same current, smaller n or A → larger drift velocity.</li>
<li><b>Metals vs semiconductors with temperature</b>: metal resistivity rises (ion vibration); semiconductor resistance falls (more carriers).</li>
<li><b>Potentiometer</b> gives p.d. from zero to the supply p.d.; a series variable resistor cannot reach zero.</li></ul>
<h3>Waves</h3><ul class="tight">
<li><b>EM spectrum</b>, long to short wavelength (orders of magnitude, ranges overlap): radio (above ~10⁻¹ m), microwave (10⁻³–10⁻¹ m), infrared (7 × 10⁻⁷–10⁻³ m), visible (4–7 × 10⁻⁷ m, red ≈ 700 nm to violet ≈ 400 nm), ultraviolet (10⁻⁸–4 × 10⁻⁷ m), X-rays (10⁻¹³–10⁻⁸ m), gamma (10⁻¹⁶–10⁻¹⁰ m). All travel at c in a vacuum, are transverse, can be polarised, reflected, refracted, diffracted.</li>
<li><b>Polarisation</b>: only transverse waves. Sound (longitudinal) cannot be polarised. Light: Polaroid filters (crossed at 90° → dark); microwaves: metal grille; microwave transmitters emit plane-polarised waves (λ ≈ 3 cm).</li>
<li><b>Stationary waves</b>: string fixed at both ends: nodes at both ends, fundamental L = λ/2, all harmonics. Tube closed at one end: node at the closed end, antinode at the open end, fundamental L = λ/4, odd harmonics only (f, 3f, 5f). Tube open at both ends: antinodes at both ends, L = λ/2, all harmonics. Points between adjacent nodes are in phase; neighbouring loops are in antiphase.</li>
<li><b>Stationary vs progressive</b>: stationary has no net energy transfer and amplitude varying with position; progressive transfers energy, same amplitude everywhere, phase varies continuously along it.</li>
<li><b>Refraction</b>: frequency stays the same; speed and wavelength change; slower medium → bends towards the normal. TIR needs travel from higher to lower n and angle of incidence > C.</li>
<li><b>Diffraction</b> is greatest when the gap is about the wavelength. <b>Coherent</b> sources: one laser through two slits, or two speakers/slits fed from one generator; two separate lamps are not coherent. Double slit: wider fringes for longer λ, larger D, smaller a; white light gives a white central fringe.</li>
<li><b>Sound</b>: longitudinal, needs a medium, about 340 m s⁻¹ in air. Intensity from a point source ∝ 1/r².</li></ul>
<h3>Quantum</h3><ul class="tight">
<li><b>Photoelectric observations</b>: no emission below the threshold frequency however intense the light; emission is instant; KE<sub>max</sub> depends on frequency, not intensity; intensity changes the <b>number</b> of electrons per second. Explanation: one photon gives all its energy to one electron.</li>
<li><b>Gold-leaf electroscope</b> with zinc plate: negatively charged + UV → leaf falls; bright visible light → nothing; positively charged → no discharge; glass blocks UV.</li>
<li><b>Electron diffraction</b> through graphite: rings show wave behaviour (λ ≈ atomic spacing ≈ 10⁻¹⁰ m); higher accelerating p.d. → faster electrons → shorter λ → smaller rings.</li>
<li><b>Energies</b>: visible photons ≈ 1.6–3.1 eV; metal work functions are a few eV (many need UV).</li></ul>
<h3>Mechanics and materials</h3><ul class="tight">
<li><b>Drag</b> increases with speed, cross-sectional area and fluid density, and depends on shape. Opening a parachute: drag > weight, decelerates (acceleration upwards) to a lower terminal velocity.</li>
<li><b>Thinking distance</b>: speed × reaction time (tiredness, alcohol, drugs, distraction). <b>Braking distance</b>: speed, mass, road surface, tyres, brakes.</li>
<li>A projectile's horizontal velocity is unchanged; at the top the vertical velocity is zero but the speed is the horizontal component. On a slope: mg sin θ along, mg cos θ into the slope. In a lift: scale reading = m(g + a) accelerating up.</li>
<li>Weight of a uniform object acts at its midpoint. Three forces in equilibrium form a closed triangle. Floating: displaces its own weight; fraction submerged = ρ<sub>object</sub>/ρ<sub>fluid</sub>.</li>
<li><b>Materials</b>: ductile (copper, steel: large plastic region), brittle (glass, cast iron: breaks with little plastic deformation), polymeric (rubber, polythene). E = ½Fx only on the straight (Hooke's law) part; beyond it count squares. Young modulus is a material property; k depends on dimensions (k = EA/L).</li>
<li><b>Safety features</b> (crumple zones, airbags, seat belts) increase the time of the momentum change, so the force is smaller.</li></ul></section>''')

# 6 practical
H('''<section><h2>6 · Practical know-how</h2><table class="g"><tr><th>Measure</th><th>Use</th><th>Resolution / note</th></tr>
<tr><td>wire diameter</td><td>micrometer</td><td>0.01 mm; several places along the wire, take the mean; check zero error</td></tr>
<tr><td>small lengths (mm)</td><td>vernier calipers</td><td>0.1 mm (often 0.02 mm)</td></tr>
<tr><td>lengths (cm–m)</td><td>metre rule</td><td>1 mm; read at eye level (avoid parallax); use a set square for heights</td></tr>
<tr><td>short times</td><td>light gates + data-logger</td><td>removes reaction time (~0.2 s); speed = card length ÷ time blocked</td></tr>
<tr><td>longer times</td><td>stopwatch</td><td>time many oscillations or repeat; reaction time limits it</td></tr>
<tr><td>forces / masses</td><td>newtonmeter / top-pan balance</td><td>balance reads to 0.01 g or 0.1 g</td></tr>
<tr><td>angles</td><td>protractor</td><td>1°</td></tr>
<tr><td>fast-changing data</td><td>data-logger</td><td>many readings at short intervals; feeds a spreadsheet</td></tr></table>
<ul class="tight">
<li><b>A workable method</b>: name the independent variable and its range (at least 5–6 values), the dependent variable and how it is measured, the control variables, repeats and means, the graph to plot and how the gradient or intercept gives the answer.</li>
<li><b>Safety</b> must fit the experiment: goggles if a wire may snap; a sand tray or clamp under hanging masses; low currents so wires don't overheat; don't look into lasers; tie back hair near rotating apparatus.</li>
<li><b>Graphs</b>: axes labelled quantity / unit; scale using more than half the grid; points to ± half a small square; one best-fit line; gradient triangle over at least half the line using points <b>on the line</b>; tangents for curves.</li>
<li><b>Uncertainty</b>: absolute ±; % = absolute ÷ value × 100; gradient uncertainty = |best − worst|; a result is consistent if the accepted value lies within its uncertainty range.</li>
<li><b>Errors</b>: systematic (zero error, a constant offset, shifts the line: intercept) vs random (scatter: repeat and average). Evaluate with a specific problem → its effect on the result → a specific fix.</li>
<li><b>The standard practicals</b>: g (light gates or electromagnet and trapdoor; h against t², gradient g/2); terminal velocity (ball in a tube of oil, marks well below the surface); Young modulus (long thin wire over a pulley, marker and ruler, micrometer); resistivity (R against L); internal resistance (V against I); I–V characteristics (potentiometer, reverse for negatives); potential dividers with LDR or thermistor; speed of sound (resonance tube or two microphones); stationary waves (vibration generator and string; microwaves and a reflector); double slit (laser, x against D); refraction (ray box and semicircular block: the ray along a radius is undeviated at the curved face); Planck constant from LEDs (raise p.d. until each just lights, view through a tube; V against 1/λ); momentum (trolleys and light gates); photoelectric (electroscope and zinc).</li></ul></section>''')

# 7 units conversions
H('<section><h2>7 · Conversions that cost marks</h2><table class="g">')
for a, b in pb['units']:
    H(f'<tr><td>{e(a)}</td><td>{e(b)}</td></tr>')
H('</table></section>')

# 8 marking rules
H('''<section><h2>8 · Marking rules</h2><ul class="tight">
<li>Most multi-step calculations are C1 C1 A1: the working earns two of three marks, so write the equation and substitution every time.</li>
<li>Show that: work the value to <b>one more significant figure</b> than printed and never start from the printed answer.</li>
<li>Give answers to 2–3 s.f. (matching the data); fewer than 2 s.f. is penalised. Keep full calculator values until the final line.</li>
<li>Write the unit whenever the answer line doesn't print it. Use g = 9.81 m s⁻².</li>
<li>Error carried forward: a wrong earlier answer used correctly later still scores, but not if it makes the physics silly.</li>
<li>Contradictions cancel: a right and a wrong statement together score zero. In lists only the first n answers are marked.</li>
<li>Explain questions: one separate, linked point per mark (cause → change → effect), using the key term.</li>
<li>Multiple choice: exactly one letter in the box.</li>
<li>Six-markers are marked by level: Level 3 needs every strand of the question answered, clearly and in a logical order.</li></ul></section>''')

# 9 model explanation chains
H('''<section><h2>9 · Explanation chains worth knowing by heart</h2><ul class="tight">
<li><b>Photoelectric effect</b>: one photon gives all its energy hf to one electron → if hf &lt; φ no electron can escape, whatever the intensity → above threshold KE<sub>max</sub> = hf − φ depends on f → more intense light means more photons per second, so more electrons per second, not more energetic ones.</li>
<li><b>Filament lamp</b>: more current → filament hotter → metal ions vibrate more → electrons collide more often → resistance rises → I–V graph curves (gradient falls).</li>
<li><b>Thermistor or LDR in a divider</b>: temperature or light rises → more free charge carriers → resistance falls → its share of the p.d. falls → the p.d. across the fixed resistor rises (state which one V<sub>out</sub> is across).</li>
<li><b>Stationary wave</b>: a wave reflects from the end → the incident and reflected waves (same frequency, travelling in opposite directions) superpose → nodes where they always cancel, antinodes where they reinforce; resonance when the length fits a whole pattern.</li>
<li><b>Terminal velocity</b>: at release only weight acts → speed rises → drag rises with speed → resultant force and acceleration fall → drag (+ upthrust) equals weight → resultant force zero → constant (terminal) velocity.</li>
<li><b>Two-source interference</b>: coherent sources → at each point the path difference sets the phase difference → nλ in phase, constructive (loud or bright) → (n + ½)λ antiphase, destructive (quiet or dark).</li>
<li><b>Electron diffraction</b>: electrons have λ = h/p comparable with the gaps between carbon atoms → they diffract → rings → so they behave as waves; higher p.d. → larger p → smaller λ → rings closer together.</li>
<li><b>Safety features</b>: the change in momentum is fixed → increase the time Δt → force F = Δp/Δt is smaller.</li></ul></section>''')

# 10 also worth knowing (medium-priority gap items)
med = [g for g in gaps if g['priority'] == 'medium']
order = ['Forces and motion', 'Momentum and energy', 'Materials', 'Electricity', 'Waves', 'Quantum', 'Units and data', 'Maths', 'Practical', 'How science works']
H('<section><h2>10 · Also worth knowing</h2><p class="small">Second-tier facts: needed less often, but assumed when they are.</p>')
for grp in order:
    items = [g for g in med if g['group'] == grp]
    if not items: continue
    H(f'<h3>{e(grp)}</h3><ul class="tight">')
    for g in items:
        w = e(g['what']).replace('^-', '⁻').replace('10⁻19', '10⁻¹⁹').replace('⁻1', '⁻¹').replace('⁻3', '⁻³')
        H(f'<li><b>{e(g["name"])}</b>: {w}</li>')
    H('</ul>')
H('</section>')
frag = '\n'.join(out)
open(S + '/site/data/cheatsheet.html', 'w').write(frag)
print('fragment chars', len(frag), 'definitions', len(defs))
