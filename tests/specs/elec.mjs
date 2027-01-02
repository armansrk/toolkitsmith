import assert from 'node:assert/strict';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function field(page, label) {
  return page.locator('#tool-mount label.tn-field').filter({
    has: page.locator('span.tn-field-label', { hasText: new RegExp(`^${esc(label)}$`) }),
  });
}

async function setInput(page, label, value) {
  const el = field(page, label).locator('input, textarea, select').first();
  await el.fill(String(value));
}

async function setSelect(page, label, value) {
  await field(page, label).locator('select').first().selectOption(value);
}

async function main(page) {
  return (await page.locator('#tool-mount .tn-result-box .tn-result-main').first().textContent()).trim();
}

async function sub(page) {
  return (await page.locator('#tool-mount .tn-result-box .tn-result-sub').first().textContent()).trim();
}

async function row(page, label) {
  const tr = page.locator('#tool-mount .tn-result-box table.tn-table tr').filter({
    has: page.locator('th', { hasText: new RegExp(`^${esc(label)}$`) }),
  });
  assert.equal(await tr.count(), 1, `one result row labelled "${label}"`);
  return (await tr.locator('td').textContent()).trim();
}

async function expectResult(page, { main: m, sub: s, rows }) {
  if (m !== undefined) assert.equal(await main(page), m);
  if (s !== undefined) assert.equal(await sub(page), s);
  for (const [label, val] of Object.entries(rows || {})) assert.equal(await row(page, label), val);
}

async function emptyText(page) {
  const node = page.locator('#tool-mount .tn-result-box .tn-empty').first();
  await node.waitFor({ state: 'visible' });
  return (await node.textContent()).trim();
}

async function rowCount(page, label) {
  return page.locator('#tool-mount .tn-result-box table.tn-table tr').filter({
    has: page.locator('th', { hasText: new RegExp(`^${esc(label)}$`) }),
  }).count();
}

const EMPTY = 'Fill in the fields to see the result.';

export default {
  /* ============================ RESISTOR COLOUR CODE ============================ */
  'resistor-color-code': async (page) => {
    await expectResult(page, {
      main: '1 kΩ',
      sub: '4-band code: brown, black, red, gold',
      rows: {
        Resistance: '1 kΩ',
        Tolerance: '±5%',
        Range: '950 Ω – 1.05 kΩ',
        'Nearest E-series value': '1 kΩ (E24)',
      },
    });

    await setSelect(page, 'Bands', '5');
    await setSelect(page, 'Band 1', 'yellow');
    await setSelect(page, 'Band 2', 'violet');
    await setSelect(page, 'Band 3', 'black');
    await setSelect(page, 'Multiplier', '100');
    await setSelect(page, 'Tolerance band', 'brown');
    await expectResult(page, {
      main: '47 kΩ',
      sub: '5-band code: yellow, violet, black, red, brown',
      rows: {
        Tolerance: '±1%',
        'Nearest E-series value': '47.5 kΩ (E96)',
      },
    });

    await setSelect(page, 'Bands', '6');
    await setSelect(page, 'Temperature coefficient', 'red');
    await expectResult(page, {
      main: '47 kΩ',
      sub: '6-band code: yellow, violet, black, red, brown, red',
      rows: { 'Temperature coefficient': '50 ppm/K' },
    });

    await setSelect(page, 'Mode', 'encode');
    await expectResult(page, {
      main: 'Brown · Black · Red · Gold',
      sub: '4-band code for 1 kΩ ±5%',
      rows: { Resistance: '1 kΩ', Bands: '4', Tolerance: '±5%' },
    });

    await setInput(page, 'Resistance (Ω)', '4700');
    await expectResult(page, {
      main: 'Yellow · Violet · Red · Gold',
      sub: '4-band code for 4.7 kΩ ±5%',
      rows: { Resistance: '4.7 kΩ', 'Colour order': 'Yellow, Violet, Red, Gold' },
    });

    await setInput(page, 'Resistance (Ω)', '');
    assert.equal(await emptyText(page), 'Enter a positive resistance value in ohms.');
  },

  /* ============================ OHM'S LAW ============================ */
  'ohms-law-calculator': async (page) => {
    await expectResult(page, {
      main: '6 W',
      sub: 'V = I × R and P = V × I',
      rows: {
        Voltage: '12 V',
        Current: '500 mA',
        Resistance: '24 Ω',
        Power: '6 W',
      },
    });

    await setInput(page, 'Current (A)', '');
    await setInput(page, 'Resistance (Ω)', '100');
    await expectResult(page, {
      main: '1.44 W',
      sub: 'I = V ÷ R and P = V² ÷ R',
      rows: { Current: '120 mA', Resistance: '100 Ω' },
    });

    await setInput(page, 'Voltage (V)', '');
    await setInput(page, 'Resistance (Ω)', '');
    await setInput(page, 'Current (A)', '2');
    await setInput(page, 'Power (W)', '50');
    await expectResult(page, {
      main: '50 W',
      sub: 'V = P ÷ I and R = P ÷ I²',
      rows: { Voltage: '25 V', Resistance: '12.5 Ω' },
    });

    await setInput(page, 'Power (W)', '');
    assert.equal(await emptyText(page), 'Enter any two of voltage, current, resistance or power.');
  },

  /* ============================ VOLTAGE DIVIDER ============================ */
  'voltage-divider-calculator': async (page) => {
    await expectResult(page, {
      main: '3.8367 V',
      sub: 'Output across R2 from a 12 V input',
      rows: {
        'Output voltage': '3.8367 V',
        'Divider current': '816 µA',
        'Power in R1': '6.66 mW',
        'Power in R2': '3.13 mW',
        R1: '10 kΩ',
        R2: '4.7 kΩ',
      },
    });

    await setSelect(page, 'Solve for', 'r1');
    await setInput(page, 'Target output voltage (V)', '5');
    await expectResult(page, {
      main: '5 V',
      sub: 'R1 = 6.58 kΩ for 5 V from 12 V',
      rows: { R1: '6.58 kΩ', 'Divider current': '1.06 mA' },
    });

    await setSelect(page, 'Solve for', 'r2');
    await setInput(page, 'R1 (Ω)', '10000');
    await setInput(page, 'Target output voltage (V)', '3.3');
    await expectResult(page, {
      main: '3.3 V',
      sub: 'R2 = 3.793 kΩ for 3.3 V from 12 V',
      rows: { R2: '3.793 kΩ', 'Power in R1': '7.57 mW' },
    });

    await setInput(page, 'Target output voltage (V)', '13');
    assert.equal(await emptyText(page), 'The target output voltage must sit between 0 V and the input voltage.');
  },

  /* ============================ LED RESISTOR ============================ */
  'led-resistor-calculator': async (page) => {
    await expectResult(page, {
      main: '560 Ω',
      sub: 'Nearest E12 value above 500 Ω — actual current 17.9 mA',
      rows: {
        'Required resistance': '500 Ω',
        'Power in resistor': '200 mW',
        'Nearest E12': '560 Ω',
        'Actual current': '17.9 mA',
        'Voltage across resistor': '10 V',
        'Power with E12': '179 mW',
        'LEDs in series': '1',
      },
    });

    await setInput(page, 'Supply voltage (V)', '5');
    await setInput(page, 'LED forward voltage (V)', '2.1');
    await setInput(page, 'LED current (mA)', '15');
    await expectResult(page, {
      main: '220 Ω',
      sub: 'Nearest E12 value above 193.3 Ω — actual current 13.2 mA',
      rows: { 'Required resistance': '193.3 Ω', 'Power with E12': '38.2 mW' },
    });

    await setInput(page, 'Supply voltage (V)', '12');
    await setInput(page, 'LED forward voltage (V)', '3.1');
    await setInput(page, 'LED current (mA)', '20');
    await setInput(page, 'LEDs in series', '3');
    await expectResult(page, {
      main: '150 Ω',
      sub: 'Nearest E12 value above 135 Ω — actual current 18 mA',
      rows: { 'Voltage across resistor': '2.7 V', 'Power with E12': '48.6 mW' },
    });

    await setInput(page, 'Supply voltage (V)', '4');
    assert.equal(await emptyText(page), 'The supply voltage must be higher than the total forward voltage of the LEDs.');
  },

  /* ============================ PARALLEL RESISTORS ============================ */
  'parallel-resistor-calculator': async (page) => {
    await expectResult(page, {
      main: '59.98 Ω',
      sub: 'Parallel equivalent of 3 resistors',
      rows: {
        Resistors: '3',
        'Series total': '790 Ω',
        'Parallel total': '59.98 Ω',
        'Smallest resistor': '100 Ω',
        'Nearest E24 (parallel)': '62 Ω',
        'Nearest E24 (series)': '820 Ω',
      },
    });
    assert.equal(await rowCount(page, 'Two-resistor shortcut'), 0);

    await setInput(page, 'Resistors (Ω)', '1000, 1000');
    await expectResult(page, {
      main: '500 Ω',
      sub: 'Parallel equivalent of 2 resistors',
      rows: {
        Resistors: '2',
        'Series total': '2 kΩ',
        'Nearest E24 (parallel)': '510 Ω',
        'Two-resistor shortcut': '500 Ω',
      },
    });

    await setSelect(page, 'Mode', 'series');
    await expectResult(page, {
      main: '2 kΩ',
      sub: 'Series equivalent of 2 resistors',
      rows: { 'Parallel total': '500 Ω' },
    });

    await setInput(page, 'Resistors (Ω)', '10k, 4.7k');
    await expectResult(page, {
      main: '14.7 kΩ',
      rows: { 'Smallest resistor': '4.7 kΩ' },
    });

    await setInput(page, 'Resistors (Ω)', '470, 0');
    assert.equal(await emptyText(page), 'Every resistor must be a positive number in ohms, separated by commas or spaces.');
  },

  /* ============================ CAPACITOR CODE ============================ */
  'capacitor-code-decoder': async (page) => {
    await expectResult(page, {
      main: '100 nF',
      sub: '104 = 100,000 pF ±10%',
      rows: {
        Capacitance: '100 nF',
        'In picofarads': '100,000 pF',
        'In nanofarads': '100 nF',
        'In microfarads': '0.1 µF',
        Tolerance: '±10%',
        'Tolerance range': '90 nF – 110 nF',
      },
    });

    await setInput(page, 'Capacitor code', '105');
    await expectResult(page, {
      main: '1 µF',
      sub: '105 = 1,000,000 pF ±10%',
      rows: { 'In nanofarads': '1,000 nF', 'In microfarads': '1 µF' },
    });

    await setInput(page, 'Capacitor code', '103');
    await setSelect(page, 'Tolerance letter', 'J');
    await setInput(page, 'Voltage code (optional)', '1H');
    await expectResult(page, {
      main: '10 nF',
      sub: '103 = 10,000 pF ±5%',
      rows: {
        Tolerance: '±5%',
        'Tolerance range': '9.5 nF – 10.5 nF',
        'Voltage rating': '50 V',
      },
    });

    await setInput(page, 'Capacitor code', '47');
    await setSelect(page, 'Tolerance letter', 'M');
    await setInput(page, 'Voltage code (optional)', '');
    await expectResult(page, {
      main: '47 pF',
      sub: '47 = 47 pF ±20%',
      rows: { 'Tolerance range': '37.6 pF – 56.4 pF' },
    });

    await setInput(page, 'Capacitor code', '4n7');
    await expectResult(page, { main: '4.7 nF', rows: { 'In picofarads': '4,700 pF' } });

    await setInput(page, 'Capacitor code', '12X');
    assert.equal(await emptyText(page), 'Enter a capacitor code such as 104, 47 or 4n7.');
  },

  /* ============================ AWG WIRE GAUGE ============================ */
  'awg-wire-gauge-calculator': async (page) => {
    await expectResult(page, {
      main: '1.024 mm',
      sub: 'AWG 18 · 0.823 mm² · 0.0209 Ω per metre',
      rows: {
        'Diameter (mm)': '1.024 mm',
        'Diameter (in)': '0.0403 in',
        'Cross-section (mm²)': '0.823 mm²',
        'Resistance per metre': '0.0209 Ω',
        'Resistance per 100 m': '2.09 Ω',
        'Ampacity (chassis wiring)': '10 A',
      },
    });

    await setInput(page, 'AWG gauge', '24');
    await expectResult(page, {
      main: '0.511 mm',
      sub: 'AWG 24 · 0.205 mm² · 0.084 Ω per metre',
      rows: {
        'Cross-section (mm²)': '0.205 mm²',
        'Resistance per metre': '0.084 Ω',
        'Resistance per 100 m': '8.4 Ω',
        'Ampacity (chassis wiring)': '3.5 A',
      },
    });

    await setInput(page, 'AWG gauge', '10');
    await expectResult(page, {
      main: '2.588 mm',
      sub: 'AWG 10 · 5.261 mm² · 0.00327 Ω per metre',
      rows: {
        'Resistance per metre': '0.00327 Ω',
        'Ampacity (chassis wiring)': '35 A',
      },
    });

    await setInput(page, 'AWG gauge', '99');
    assert.equal(await emptyText(page), 'Enter an AWG gauge between -3 and 40.');
  },

  /* ============================ PCB TRACE WIDTH ============================ */
  'pcb-trace-width-calculator': async (page) => {
    await expectResult(page, {
      main: '0.3 mm',
      sub: 'External layer, 1 oz copper at 10 °C rise',
      rows: {
        'Trace width (mm)': '0.3 mm',
        'Trace width (mil)': '11.83 mil',
        'Cross-section (mil²)': '16.3 mil²',
        'Copper weight': '1 oz',
        'Temperature rise': '10 °C',
        Layer: 'External',
      },
    });

    await setSelect(page, 'Layer', 'internal');
    await expectResult(page, {
      main: '0.781 mm',
      sub: 'Internal layer, 1 oz copper at 10 °C rise',
      rows: {
        'Trace width (mil)': '30.76 mil',
        'Cross-section (mil²)': '42.39 mil²',
        Layer: 'Internal',
      },
    });

    await setSelect(page, 'Layer', 'external');
    await setInput(page, 'Current (A)', '3');
    await setInput(page, 'Temperature rise (°C)', '20');
    await setInput(page, 'Copper weight (oz)', '2');
    await expectResult(page, {
      main: '0.449 mm',
      sub: 'External layer, 2 oz copper at 20 °C rise',
      rows: {
        'Trace width (mm)': '0.449 mm',
        'Trace width (mil)': '17.67 mil',
        'Cross-section (mil²)': '48.7 mil²',
      },
    });

    await setInput(page, 'Current (A)', '0');
    assert.equal(await emptyText(page), 'Current, temperature rise and copper weight must all be greater than zero.');
  },
};
