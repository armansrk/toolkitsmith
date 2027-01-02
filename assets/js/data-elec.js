(function (global) {
  const data = global.ToolkitSmithData;
  if (!data) return;
  const T = (slug, title, cat, engine, params, desc, keywords) => ({ slug, title, cat, engine, params: params || {}, desc, keywords: keywords || '' });
  data.categories.push({
    id: 'elec',
    slug: 'electronics-tools',
    name: 'Electronics Tools',
    icon: 'elec',
    blurb: 'Resistor, circuit and PCB calculators for makers and engineers.'
  });
  data.tools.push(
    T('resistor-color-code', 'Resistor Color Code Calculator', 'elec', 'resistorColorCode', {},
      'Decode 4, 5 or 6 band resistors into ohms, tolerance and temperature coefficient, or turn a resistance into its colour bands with the nearest E-series value. Runs in your browser.',
      'resistor color code calculator, 4 band 5 band 6 band, resistor colour bands, e series, tolerance'),
    T('ohms-law-calculator', "Ohm's Law Calculator", 'elec', 'ohmsLawCalculator', {},
      'Enter any two of voltage, current, resistance or power and see the other two, with the formula that was used. Runs in your browser.',
      'ohms law calculator, voltage current resistance, power formula, v=ir, p=vi'),
    T('voltage-divider-calculator', 'Voltage Divider Calculator', 'elec', 'voltageDividerCalculator', {},
      'Find the output voltage, divider current and power in each resistor of a two-resistor divider, or solve for R1 or R2 from a target output voltage. Runs in your browser.',
      'voltage divider calculator, resistor divider, vout formula, r1 r2, output voltage'),
    T('led-resistor-calculator', 'LED Resistor Calculator', 'elec', 'ledResistorCalculator', {},
      'Work out the series resistor for one LED or a series string, its power dissipation, the nearest E12 value and the actual current that flows with it. Runs in your browser.',
      'led resistor calculator, series resistor, led current, e12 resistor, led power'),
    T('parallel-resistor-calculator', 'Parallel Resistor Calculator', 'elec', 'parallelResistorCalculator', {},
      'Total resistance of any list of resistors in series or in parallel, with the two-resistor shortcut and the nearest E24 value for each result. Runs in your browser.',
      'parallel resistor calculator, series resistor, equivalent resistance, two resistors, e24'),
    T('capacitor-code-decoder', 'Capacitor Code Decoder', 'elec', 'capacitorCodeDecoder', {},
      'Decode three-digit and two-digit capacitor codes into picofarads, nanofarads and microfarads, with tolerance letter, tolerance range and optional voltage code. Runs in your browser.',
      'capacitor code decoder, 104 capacitor, ceramic capacitor code, tolerance letter, voltage code'),
    T('awg-wire-gauge-calculator', 'AWG Wire Gauge Calculator', 'elec', 'awgWireGaugeCalculator', {},
      'Convert an AWG gauge into diameter in millimetres and inches, wire cross-section, copper resistance per metre and a conservative ampacity figure. Runs in your browser.',
      'awg calculator, wire gauge calculator, wire diameter, cross section, copper resistance'),
    T('pcb-trace-width-calculator', 'PCB Trace Width Calculator', 'elec', 'pcbTraceWidthCalculator', {},
      'IPC-2221 trace width from current, allowed temperature rise and copper weight for external or internal layers, in millimetres, mils and square mils. Runs in your browser.',
      'pcb trace width calculator, ipc-2221, copper weight, current capacity, temperature rise')
  );
})(typeof window !== 'undefined' ? window : globalThis);
