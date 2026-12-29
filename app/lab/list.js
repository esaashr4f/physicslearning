/* The practicals, one or more for each of the twelve activity groups, and the five things a teacher judges. */
export const PRACTICALS = [
  { id: 'freefall', group: 'Motion', title: 'Acceleration of free fall', mins: 40, uses: 'Electromagnet, trapdoor, electronic timer', spec: ['3.1.2(b)(ii)'], cover: 'acd' },
  { id: 'young', group: 'Materials', title: 'The Young modulus of a wire', mins: 60, uses: 'Long wire, pulley, micrometer, marker', spec: ['3.4.2(d)(ii)'], cover: 'abce' },
  { id: 'resistivity', group: 'Electrical properties', title: 'Resistivity of a wire', mins: 50, uses: 'Micrometer, meters, metre rule', spec: ['4.2.4(a)(ii)'], cover: 'abef' },
  { id: 'sensor', group: 'Electrical circuits', title: 'A temperature sensor circuit', mins: 50, uses: 'Thermistor, potential divider, water bath', spec: ['4.3.3(b)', '4.3.3(c)(ii)', '4.2.3(c)(ii)'], cover: 'abfg' },
  { id: 'grating', group: 'Waves', title: 'Wavelength of laser light', mins: 40, uses: 'Laser, diffraction grating, screen', spec: ['4.4.3(g)(ii)', '5.5.2(g)'], cover: 'aj' },
  { id: 'sound', group: 'Waves', title: 'Speed of sound in a tube', mins: 50, uses: 'Signal generator, oscilloscope, resonance tube', spec: ['4.4.4(e)(ii)', '4.4.1(b)(ii)'], cover: 'acfhi' },
  { id: 'planck', group: 'Quantum effects', title: 'The Planck constant from LEDs', mins: 45, uses: 'LEDs, potentiometer, meters', spec: ['4.5.1(e)(ii)'], cover: 'bcf' },
  { id: 'radiation', group: 'Ionising radiation', title: 'Absorbing gamma rays', mins: 60, uses: 'Sealed source, Geiger tube, lead sheets', spec: ['6.4.3(b)(ii)'], cover: 'abel' },
  { id: 'boyle', group: 'Gases', title: 'Boyle’s law', mins: 40, uses: 'Oil column, pump, pressure gauge', spec: ['5.1.4(d)(ii)'], cover: 'ac' },
  { id: 'capacitor', group: 'Capacitors', title: 'Discharging a capacitor', mins: 50, uses: 'Capacitor, resistor, voltmeter, stopwatch', spec: ['6.1.3(a)(ii)'], cover: 'bdf' },
  { id: 'spring', group: 'Oscillations', title: 'Mass on a spring', mins: 50, uses: 'Stand, spring, masses, stopwatch', spec: ['5.3.1(c)(ii)'], cover: 'abcd' },
  { id: 'heat', group: 'Investigation', title: 'Plan it yourself: specific heat capacity', mins: 70, uses: 'Your own method, from a cupboard of apparatus', spec: ['5.1.3(b)(i)', '5.1.3(b)(ii)'], cover: 'abdgk' },
  { id: 'research', group: 'Research skills', title: 'Research and reference a report', mins: 60, uses: 'Sources, notes and a reference list', spec: [], cover: '' }
];
/* number, plain name, what it means. The official headings are paraphrased. */
export const CPAC = [
  [1, 'Following instructions', 'You work through the sheet in order, without being told what to do next, and in a sensible sequence.'],
  [2, 'Investigating well', 'You choose the right instrument, control what should be controlled, take enough readings over a wide range and repeat them.'],
  [3, 'Working safely', 'You spot the hazards, act on them, and use equipment in the way it is meant to be used.'],
  [4, 'Recording', 'Readings go straight into a clear table with headings, units and the right precision.'],
  [5, 'Reporting', 'You process the results, draw a proper graph, reach a conclusion the data supports and say where information came from.']
];
/* the apparatus and techniques every candidate must have used, in our own words */
export const TECH = { a: 'Reading analogue scales', b: 'Reading digital instruments', c: 'Methods that improve accuracy', d: 'Stopwatch or light gates', e: 'Micrometer or calipers', f: 'Building a circuit from a diagram', g: 'Designing and checking a circuit', h: 'Signal generator and oscilloscope', i: 'Making and measuring waves', j: 'Laser or light source', k: 'Data logging or computer modelling', l: 'Ionising radiation' };
