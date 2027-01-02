/* Electronics, circuit and PCB calculators */
(function () {
  const { h, ui, registerEngine } = Nivra;

  const num = (n, digits = 2) => (Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: digits }) : '—');
  const sig = (n, digits = 3) => (Number.isFinite(n) ? Number(n.toPrecision(digits)).toLocaleString('en-US', { maximumFractionDigits: 6 }) : '—');
  const valid = (...nums) => nums.every((n) => Number.isFinite(n));
  const trim = (n, digits = 4) => Number(n.toPrecision(digits)).toLocaleString('en-US', { maximumFractionDigits: digits });

  const ohms = (v) => {
    if (!Number.isFinite(v)) return '—';
    if (Math.abs(v) >= 1e6) return `${trim(v / 1e6)} MΩ`;
    if (Math.abs(v) >= 1e3) return `${trim(v / 1e3)} kΩ`;
    return `${trim(v)} Ω`;
  };
  const current = (a) => {
    if (!Number.isFinite(a)) return '—';
    if (Math.abs(a) >= 1) return `${sig(a, 3)} A`;
    if (Math.abs(a) >= 1e-3) return `${sig(a * 1e3, 3)} mA`;
    return `${sig(a * 1e6, 3)} µA`;
  };
  const watts = (w) => {
    if (!Number.isFinite(w)) return '—';
    if (Math.abs(w) >= 1) return `${sig(w, 3)} W`;
    if (Math.abs(w) >= 1e-3) return `${sig(w * 1e3, 3)} mW`;
    return `${sig(w * 1e6, 3)} µW`;
  };

  function tableFor(rows) {
    const table = h('table', { class: 'tn-table' });
    const body = h('tbody');
    for (const [label, val] of rows) body.append(h('tr', null, h('th', { text: label }), h('td', { text: val })));
    table.append(body);
    return table;
  }

  function calcForm(mount, fields, compute) {
    const inputs = {};
    const row = h('div', { class: 'tn-row tn-row-wrap' });
    for (const f of fields) {
      let el;
      if (f.type === 'select') {
        el = ui.select(f.options.map((o) => [o[0], o[1]]), { value: f.value });
        if (f.value !== undefined) el.value = f.value;
      } else {
        el = ui.input({ type: f.type || 'number', step: f.step || 'any', value: f.value !== undefined ? f.value : '', placeholder: f.placeholder || '' });
      }
      inputs[f.id] = el;
      row.append(ui.field(f.label, el, f.hint));
    }
    const out = h('div', { class: 'tn-result-box' });
    const EMPTY = 'Fill in the fields to see the result.';
    const run = () => {
      const values = {};
      for (const f of fields) {
        const el = inputs[f.id];
        values[f.id] = f.type === 'select' ? el.value : (el.value === '' ? NaN : parseFloat(el.value));
      }
      let res;
      try { res = compute(values); } catch (err) { res = null; }
      out.innerHTML = '';
      if (!res) { out.append(h('p', { class: 'tn-empty', text: EMPTY })); return; }
      if (res.error) { out.append(h('p', { class: 'tn-empty', text: res.error })); return; }
      out.append(h('strong', { class: 'tn-result-main', text: res.main }));
      if (res.sub) out.append(h('span', { class: 'tn-result-sub', text: res.sub }));
      if (res.rows) out.append(tableFor(res.rows));
      if (res.note) out.append(h('p', { class: 'tn-result-note', text: res.note }));
    };
    Object.values(inputs).forEach((el) => { el.addEventListener('input', run); el.addEventListener('change', run); });
    mount.append(row, out);
    run();
  }

  /* ---------- E-series helpers ---------- */
  const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
  const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];
  const E96 = [100, 102, 105, 107, 110, 113, 115, 118, 121, 124, 127, 130, 133, 137, 140, 143, 147, 150, 154, 158, 162, 165, 169, 174, 178, 182, 187, 191, 196, 200, 205, 210, 215, 221, 226, 232, 237, 243, 249, 255, 261, 267, 274, 280, 287, 294, 301, 309, 316, 324, 332, 340, 348, 357, 365, 374, 383, 392, 402, 412, 422, 432, 442, 453, 464, 475, 487, 499, 511, 523, 536, 549, 562, 576, 590, 604, 619, 634, 649, 665, 681, 698, 715, 732, 750, 768, 787, 806, 825, 845, 866, 887, 909, 931, 953, 976];
  const normalize = (list) => list.map((v) => (v >= 100 ? v / 100 : v / 10));
  const SERIES_E12 = normalize(E12);
  const SERIES_E24 = normalize(E24);
  const SERIES_E96 = normalize(E96);

  const nearestSeries = (value, list) => {
    if (!(value > 0)) return NaN;
    const exp = Math.floor(Math.log10(value));
    let best = Infinity;
    for (const m of list) {
      for (const e of [exp - 1, exp, exp + 1]) {
        const cand = m * Math.pow(10, e);
        if (Math.abs(Math.log(cand / value)) < Math.abs(Math.log(best / value))) best = cand;
      }
    }
    return best;
  };

  const nextSeries = (value, list) => {
    if (!(value > 0)) return NaN;
    const exp = Math.floor(Math.log10(value));
    let best = Infinity;
    for (const m of list) {
      for (const e of [exp - 1, exp, exp + 1]) {
        const cand = m * Math.pow(10, e);
        if (cand >= value * (1 - 1e-9) && cand < best) best = cand;
      }
    }
    return best;
  };

  /* ---------- resistor colour bands ---------- */
  const BAND_DIGITS = [
    ['black', 'Black (0)'], ['brown', 'Brown (1)'], ['red', 'Red (2)'], ['orange', 'Orange (3)'], ['yellow', 'Yellow (4)'],
    ['green', 'Green (5)'], ['blue', 'Blue (6)'], ['violet', 'Violet (7)'], ['grey', 'Grey (8)'], ['white', 'White (9)']
  ];
  const DIGIT_VALUE = { black: 0, brown: 1, red: 2, orange: 3, yellow: 4, green: 5, blue: 6, violet: 7, grey: 8, white: 9 };
  const DIGIT_COLOR = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
  const MULT_BANDS = [
    ['0.01', 'Silver (×0.01)'], ['0.1', 'Gold (×0.1)'], ['1', 'Black (×1)'], ['10', 'Brown (×10)'], ['100', 'Red (×100)'],
    ['1000', 'Orange (×1k)'], ['10000', 'Yellow (×10k)'], ['100000', 'Green (×100k)'], ['1000000', 'Blue (×1M)'],
    ['10000000', 'Violet (×10M)'], ['100000000', 'Grey (×100M)']
  ];
  const MULT_EXP_COLOR = { '-2': 'Silver', '-1': 'Gold', 0: 'Black', 1: 'Brown', 2: 'Red', 3: 'Orange', 4: 'Yellow', 5: 'Green', 6: 'Blue', 7: 'Violet', 8: 'Grey', 9: 'White' };
  const TOL_BANDS = [
    ['brown', 'Brown (±1%)'], ['red', 'Red (±2%)'], ['green', 'Green (±0.5%)'], ['blue', 'Blue (±0.25%)'],
    ['violet', 'Violet (±0.1%)'], ['gold', 'Gold (±5%)'], ['silver', 'Silver (±10%)']
  ];
  const TOL_VALUE = { brown: 1, red: 2, green: 0.5, blue: 0.25, violet: 0.1, gold: 5, silver: 10 };
  const TOL_COLOR = { brown: 'Brown', red: 'Red', green: 'Green', blue: 'Blue', violet: 'Violet', gold: 'Gold', silver: 'Silver' };
  const TEMP_BANDS = [
    ['brown', 'Brown (100 ppm/K)'], ['red', 'Red (50 ppm/K)'], ['orange', 'Orange (15 ppm/K)'],
    ['yellow', 'Yellow (25 ppm/K)'], ['blue', 'Blue (10 ppm/K)'], ['violet', 'Violet (5 ppm/K)']
  ];
  const TEMP_VALUE = { brown: 100, red: 50, orange: 15, yellow: 25, blue: 10, violet: 5 };

  registerEngine('resistorColorCode', (mount) => {
    const state = { mode: 'decode', bands: '4', b1: 'brown', b2: 'black', b3: 'black', mult: '100', tol: 'gold', temp: 'brown', resistance: '1000', targetTol: 'gold' };
    const modeEl = ui.select([['decode', 'Bands → value'], ['encode', 'Value → bands']]);
    modeEl.value = 'decode';
    const body = h('div');
    const out = h('div', { class: 'tn-result-box' });
    const EMPTY = 'Fill in the fields to see the result.';

    const decodeBands = () => {
      const n = parseInt(state.bands, 10);
      const d1 = DIGIT_VALUE[state.b1], d2 = DIGIT_VALUE[state.b2], d3 = DIGIT_VALUE[state.b3];
      const mult = parseFloat(state.mult), tol = TOL_VALUE[state.tol];
      if (d1 === undefined || d2 === undefined || (n >= 5 && d3 === undefined) || !valid(mult, tol)) return { error: EMPTY };
      const digits = n === 4 ? d1 * 10 + d2 : d1 * 100 + d2 * 10 + d3;
      const value = digits * mult;
      if (!(value > 0)) return { error: 'This band combination does not form a valid resistance.' };
      const seriesName = tol <= 2 ? 'E96' : 'E24';
      const near = nearestSeries(value, seriesName === 'E96' ? SERIES_E96 : SERIES_E24);
      const rows = [
        ['Resistance', ohms(value)],
        ['Tolerance', `±${num(tol, 2)}%`],
        ['Range', `${ohms(value * (1 - tol / 100))} – ${ohms(value * (1 + tol / 100))}`],
        ['Nearest E-series value', `${ohms(near)} (${seriesName})`]
      ];
      if (n === 6 && TEMP_VALUE[state.temp]) rows.push(['Temperature coefficient', `${TEMP_VALUE[state.temp]} ppm/K`]);
      const names = [state.b1, state.b2]
        .concat(n >= 5 ? [state.b3] : [], [MULT_BANDS.find((m) => m[0] === state.mult)[1].split(' ')[0].toLowerCase(), state.tol], n === 6 ? [state.temp] : [])
        .join(', ');
      return {
        main: ohms(value),
        sub: `${n}-band code: ${names}`,
        rows,
        note: 'Value = first digits × multiplier. The tolerance band sets the allowed spread and the sixth band is the temperature coefficient in ppm/K.'
      };
    };

    const encodeValue = () => {
      const v = parseFloat(state.resistance);
      if (!Number.isFinite(v) || v <= 0) return { error: 'Enter a positive resistance value in ohms.' };
      const exp = Math.floor(Math.log10(v));
      let m = Math.round(v / Math.pow(10, exp - 2));
      let e = exp - 2;
      if (m >= 1000) { m = Math.round(m / 10); e += 1; }
      const d1 = Math.floor(m / 100), d2 = Math.floor(m / 10) % 10, d3 = m % 10;
      const twoDigit = d3 === 0;
      const multExp = twoDigit ? e + 1 : e;
      const multColor = MULT_EXP_COLOR[String(multExp)];
      if (!multColor) return { error: 'Standard colour bands cover 0.1 Ω to 99 GΩ.' };
      const tol = TOL_VALUE[state.targetTol];
      const colors = [DIGIT_COLOR[d1], DIGIT_COLOR[d2]].concat(twoDigit ? [] : [DIGIT_COLOR[d3]], [multColor.toLowerCase(), state.targetTol])
        .map((c) => c.charAt(0).toUpperCase() + c.slice(1));
      const actual = (twoDigit ? d1 * 10 + d2 : m) * Math.pow(10, multExp);
      return {
        main: colors.join(' · '),
        sub: `${colors.length}-band code for ${ohms(actual)} ±${num(tol, 2)}%`,
        rows: [
          ['Resistance', ohms(actual)],
          ['Bands', String(colors.length)],
          ['Tolerance', `±${num(tol, 2)}%`],
          ['Colour order', colors.join(', ')]
        ],
        note: 'Digits first, then the multiplier band, then the tolerance band. Rounding to the nearest band value is shown as the decoded resistance.'
      };
    };

    let els = {};
    const empty = (msg) => { out.innerHTML = ''; out.append(h('p', { class: 'tn-empty', text: msg })); };
    const update = () => {
      const res = state.mode === 'decode' ? decodeBands() : encodeValue();
      if (res.error) { empty(res.error); return; }
      out.innerHTML = '';
      out.append(
        h('strong', { class: 'tn-result-main', text: res.main }),
        h('span', { class: 'tn-result-sub', text: res.sub }),
        tableFor(res.rows),
        h('p', { class: 'tn-result-note', text: res.note })
      );
    };

    const pick = (label, options, key, rebuild) => {
      const el = ui.select(options);
      el.value = state[key];
      el.addEventListener('change', () => { state[key] = el.value; if (rebuild) build(); update(); });
      els[key] = el;
      return ui.field(label, el);
    };

    const build = () => {
      body.innerHTML = '';
      els = {};
      const row = h('div', { class: 'tn-row tn-row-wrap' });
      if (state.mode === 'decode') {
        const n = parseInt(state.bands, 10);
        row.append(pick('Bands', [['4', '4 bands'], ['5', '5 bands'], ['6', '6 bands']], 'bands', true));
        row.append(pick('Band 1', BAND_DIGITS, 'b1'), pick('Band 2', BAND_DIGITS, 'b2'));
        if (n >= 5) row.append(pick('Band 3', BAND_DIGITS, 'b3'));
        row.append(pick('Multiplier', MULT_BANDS, 'mult'), pick('Tolerance band', TOL_BANDS, 'tol'));
        if (n === 6) row.append(pick('Temperature coefficient', TEMP_BANDS, 'temp'));
      } else {
        const el = ui.input({ type: 'number', step: 'any', value: state.resistance });
        el.addEventListener('input', () => { state.resistance = el.value; update(); });
        els.resistance = el;
        row.append(ui.field('Resistance (Ω)', el), pick('Tolerance', TOL_BANDS, 'targetTol'));
      }
      body.append(row);
    };

    modeEl.addEventListener('change', () => { state.mode = modeEl.value; build(); update(); });
    mount.append(ui.row(ui.field('Mode', modeEl)), body, out);
    build();
    update();
  });

  /* ---------- Ohm's law ---------- */
  registerEngine('ohmsLawCalculator', (mount) => {
    calcForm(mount, [
      { id: 'v', label: 'Voltage (V)', value: 12 },
      { id: 'i', label: 'Current (A)', value: 0.5 },
      { id: 'r', label: 'Resistance (Ω)', value: '' },
      { id: 'p', label: 'Power (W)', value: '' }
    ], (x) => {
      const has = (k) => Number.isFinite(x[k]);
      const count = ['v', 'i', 'r', 'p'].filter(has).length;
      if (count < 2) return { error: 'Enter any two of voltage, current, resistance or power.' };
      for (const k of ['v', 'i', 'r', 'p']) if (has(k) && x[k] < 0) return { error: 'Enter zero or positive values only.' };
      if (has('r') && x.r === 0) return { error: 'Resistance must be greater than zero.' };
      let V = x.v, I = x.i, R = x.r, P = x.p, formula;
      if (has('v') && has('i')) {
        if (x.i <= 0) return { error: 'Current must be greater than zero to find resistance.' };
        R = V / I; P = V * I; formula = 'V = I × R and P = V × I';
      } else if (has('v') && has('r')) {
        if (x.v <= 0) return { error: 'Voltage must be greater than zero to find current.' };
        I = V / R; P = V * V / R; formula = 'I = V ÷ R and P = V² ÷ R';
      } else if (has('v') && has('p')) {
        if (x.v <= 0) return { error: 'Voltage must be greater than zero to find current.' };
        I = P / V; R = V * V / P; formula = 'I = P ÷ V and R = V² ÷ P';
      } else if (has('i') && has('r')) {
        if (x.i <= 0) return { error: 'Current must be greater than zero to find voltage.' };
        V = I * R; P = I * I * R; formula = 'V = I × R and P = I² × R';
      } else if (has('i') && has('p')) {
        if (x.i <= 0) return { error: 'Current must be greater than zero to find voltage.' };
        V = P / I; R = P / (I * I); formula = 'V = P ÷ I and R = P ÷ I²';
      } else {
        if (x.p <= 0) return { error: 'Power must be greater than zero to find voltage and current.' };
        V = Math.sqrt(P * R); I = Math.sqrt(P / R); formula = 'V = √(P × R) and I = √(P ÷ R)';
      }
      return {
        main: `${num(P, 4)} W`,
        sub: formula,
        rows: [
          ['Voltage', `${num(V, 4)} V`],
          ['Current', current(I)],
          ['Resistance', ohms(R)],
          ['Power', watts(P)]
        ],
        note: 'Fill any two fields and the other two are derived from V = I × R, P = V × I, P = I² × R and P = V² ÷ R.'
      };
    });
  });

  /* ---------- Voltage divider ---------- */
  registerEngine('voltageDividerCalculator', (mount) => {
    calcForm(mount, [
      { id: 'vin', label: 'Input voltage (V)', value: 12 },
      { id: 'r1', label: 'R1 (Ω)', value: 10000 },
      { id: 'r2', label: 'R2 (Ω)', value: 4700 },
      { id: 'solve', label: 'Solve for', type: 'select', options: [['vout', 'Output voltage'], ['r1', 'R1'], ['r2', 'R2']], value: 'vout' },
      { id: 'target', label: 'Target output voltage (V)', value: 5, hint: 'Used only when solving for R1 or R2' }
    ], (v) => {
      if (!valid(v.vin) || v.vin <= 0) return { error: 'Enter an input voltage greater than zero.' };
      let R1 = v.r1, R2 = v.r2, Vout = v.target;
      if (v.solve === 'vout') {
        if (!valid(R1, R2) || R1 <= 0 || R2 <= 0) return { error: 'Enter positive values for R1 and R2.' };
        Vout = v.vin * R2 / (R1 + R2);
      } else if (v.solve === 'r1') {
        if (!valid(R2, Vout) || R2 <= 0) return { error: 'Enter a positive R2 and target output voltage.' };
        if (!(Vout > 0 && Vout < v.vin)) return { error: 'The target output voltage must sit between 0 V and the input voltage.' };
        R1 = R2 * (v.vin - Vout) / Vout;
      } else {
        if (!valid(R1, Vout) || R1 <= 0) return { error: 'Enter a positive R1 and target output voltage.' };
        if (!(Vout > 0 && Vout < v.vin)) return { error: 'The target output voltage must sit between 0 V and the input voltage.' };
        R2 = R1 * Vout / (v.vin - Vout);
      }
      const I = Vout / R2;
      const p1 = I * I * R1, p2 = I * I * R2;
      return {
        main: `${num(Vout, 4)} V`,
        sub: v.solve === 'vout'
          ? `Output across R2 from a ${num(v.vin, 3)} V input`
          : `R${v.solve === 'r1' ? '1' : '2'} = ${ohms(v.solve === 'r1' ? R1 : R2)} for ${num(Vout, 3)} V from ${num(v.vin, 3)} V`,
        rows: [
          ['Output voltage', `${num(Vout, 4)} V`],
          ['Divider current', current(I)],
          ['Power in R1', watts(p1)],
          ['Power in R2', watts(p2)],
          ['R1', ohms(R1)],
          ['R2', ohms(R2)]
        ],
        note: 'Vout = Vin × R2 ÷ (R1 + R2), series current = Vin ÷ (R1 + R2) and each resistor dissipates I² × R. Solving uses R1 = R2 × (Vin − Vout) ÷ Vout and R2 = R1 × Vout ÷ (Vin − Vout).'
      };
    });
  });

  /* ---------- LED series resistor ---------- */
  registerEngine('ledResistorCalculator', (mount) => {
    calcForm(mount, [
      { id: 'vs', label: 'Supply voltage (V)', value: 12 },
      { id: 'vf', label: 'LED forward voltage (V)', value: 2 },
      { id: 'ma', label: 'LED current (mA)', value: 20 },
      { id: 'count', label: 'LEDs in series', value: 1, step: '1' }
    ], (v) => {
      if (!valid(v.vs, v.vf, v.ma, v.count)) return { error: 'Fill in all four fields with numbers.' };
      if (v.vs <= 0 || v.vf <= 0 || v.ma <= 0) return { error: 'Voltage and current values must be greater than zero.' };
      if (!Number.isInteger(v.count) || v.count < 1 || v.count > 50) return { error: 'LEDs in series must be a whole number between 1 and 50.' };
      const drop = v.vs - v.count * v.vf;
      if (drop <= 0) return { error: 'The supply voltage must be higher than the total forward voltage of the LEDs.' };
      const I = v.ma / 1000;
      const R = drop / I;
      const P = I * I * R;
      const r12 = nextSeries(R, SERIES_E12);
      const iActual = drop / r12;
      const pActual = drop * drop / r12;
      return {
        main: ohms(r12),
        sub: `Nearest E12 value above ${ohms(R)} — actual current ${current(iActual)}`,
        rows: [
          ['Required resistance', ohms(R)],
          ['Power in resistor', watts(P)],
          ['Nearest E12', ohms(r12)],
          ['Actual current', current(iActual)],
          ['Voltage across resistor', `${num(drop, 3)} V`],
          ['Power with E12', watts(pActual)],
          ['LEDs in series', String(v.count)]
        ],
        note: 'R = (Vs − n × Vf) ÷ I. The next higher E12 value is suggested so the LED current never exceeds the target, and the actual current is recalculated with it.'
      };
    });
  });

  /* ---------- Series and parallel resistors ---------- */
  registerEngine('parallelResistorCalculator', (mount) => {
    const listEl = ui.textarea({ rows: 3, value: '100, 220, 470' });
    const modeEl = ui.select([['both', 'Series and parallel'], ['parallel', 'Parallel only'], ['series', 'Series only']]);
    modeEl.value = 'both';
    const out = h('div', { class: 'tn-result-box' });
    const empty = (msg) => { out.innerHTML = ''; out.append(h('p', { class: 'tn-empty', text: msg })); };
    const parseOhm = (t) => {
      const m = /^(\d*\.?\d+)([kKmM]?)$/.exec(t);
      if (!m) return NaN;
      const scale = /^[kK]$/.test(m[2]) ? 1e3 : /^[mM]$/.test(m[2]) ? 1e6 : 1;
      return parseFloat(m[1]) * scale;
    };
    const run = () => {
      const tokens = String(listEl.value).split(/[\s,;]+/).filter((t) => t !== '');
      const list = tokens.map(parseOhm);
      if (!list.length) { empty('Enter at least one resistance value in ohms.'); return; }
      if (list.some((n) => !Number.isFinite(n) || n <= 0)) { empty('Every resistor must be a positive number in ohms, separated by commas or spaces.'); return; }
      const seriesTotal = list.reduce((a, b) => a + b, 0);
      const parallelTotal = 1 / list.reduce((a, b) => a + 1 / b, 0);
      const rows = [
        ['Resistors', String(list.length)],
        ['Series total', ohms(seriesTotal)],
        ['Parallel total', ohms(parallelTotal)],
        ['Smallest resistor', ohms(Math.min(...list))],
        ['Nearest E24 (parallel)', ohms(nearestSeries(parallelTotal, SERIES_E24))],
        ['Nearest E24 (series)', ohms(nearestSeries(seriesTotal, SERIES_E24))]
      ];
      if (list.length === 2) rows.push(['Two-resistor shortcut', ohms(list[0] * list[1] / (list[0] + list[1]))]);
      const lead = modeEl.value === 'series' ? seriesTotal : parallelTotal;
      out.innerHTML = '';
      out.append(
        h('strong', { class: 'tn-result-main', text: ohms(lead) }),
        h('span', { class: 'tn-result-sub', text: `${modeEl.value === 'series' ? 'Series' : 'Parallel'} equivalent of ${list.length} resistor${list.length === 1 ? '' : 's'}` }),
        tableFor(rows),
        h('p', { class: 'tn-result-note', text: 'Series: R = R1 + R2 + … . Parallel: 1 ÷ R = 1 ÷ R1 + 1 ÷ R2 + … . For two resistors the shortcut R1 × R2 ÷ (R1 + R2) gives the same parallel value.' })
      );
    };
    listEl.addEventListener('input', run);
    modeEl.addEventListener('change', run);
    mount.append(
      ui.field('Resistors (Ω)', listEl, 'Any number of resistors separated by commas, spaces or new lines; k and M suffixes work too'),
      ui.row(ui.field('Mode', modeEl)),
      out
    );
    run();
  });

  /* ---------- Capacitor code decoder ---------- */
  registerEngine('capacitorCodeDecoder', (mount) => {
    const codeEl = ui.input({ type: 'text', value: '104', placeholder: '104' });
    const tolEl = ui.select([
      ['', 'Not marked'], ['B', 'B (±0.1 pF)'], ['C', 'C (±0.25 pF)'], ['D', 'D (±0.5 pF)'], ['F', 'F (±1%)'],
      ['G', 'G (±2%)'], ['J', 'J (±5%)'], ['K', 'K (±10%)'], ['M', 'M (±20%)'], ['Z', 'Z (+80% / −20%)']
    ]);
    tolEl.value = 'K';
    const voltEl = ui.input({ type: 'text', value: '', placeholder: '1H' });
    const out = h('div', { class: 'tn-result-box' });
    const empty = (msg) => { out.innerHTML = ''; out.append(h('p', { class: 'tn-empty', text: msg })); };

    const SCALE = { '': 1, p: 1, n: 1e3, u: 1e6, 'µ': 1e6, 'μ': 1e6 };
    const parseCap = (raw) => {
      const s = String(raw || '').trim().replace(/\s+/g, '').replace(',', '.');
      if (!s) return null;
      let m = /^(\d+)([pnuµμ])(\d+)$/i.exec(s);
      if (m) return { pf: parseFloat(`${m[1]}.${m[3]}`) * SCALE[m[2].toLowerCase()], kind: 'unit notation' };
      m = /^(\d+)([pnuµμ])$/i.exec(s);
      if (m) return { pf: parseFloat(m[1]) * SCALE[m[2].toLowerCase()], kind: 'unit notation' };
      m = /^(\d)R(\d)$/i.exec(s);
      if (m) return { pf: parseFloat(`${m[1]}.${m[2]}`), kind: 'unit notation' };
      m = /^(\d{3})$/.exec(s);
      if (m) {
        const third = parseInt(m[1][2], 10);
        const mult = third === 9 ? 0.1 : Math.pow(10, third);
        return { pf: parseInt(m[1].slice(0, 2), 10) * mult, kind: 'three-digit EIA code' };
      }
      m = /^(\d{2})$/.exec(s);
      if (m) return { pf: parseInt(m[1], 10), kind: 'two-digit code' };
      return null;
    };

    const TOL = { B: { abs: 0.1 }, C: { abs: 0.25 }, D: { abs: 0.5 }, F: { pct: 1 }, G: { pct: 2 }, J: { pct: 5 }, K: { pct: 10 }, M: { pct: 20 }, Z: { lo: 20, hi: 180 } };
    const VOLT = { A: 1, B: 1.25, C: 1.6, D: 2, E: 2.5, V: 3.5, G: 4, H: 5, J: 6.3, K: 8, L: 9 };

    const capText = (pf) => {
      if (!Number.isFinite(pf)) return '—';
      if (pf >= 1e6) return `${num(pf / 1e6, 4)} µF`;
      if (pf >= 1e3) return `${num(pf / 1e3, 4)} nF`;
      return `${num(pf, 4)} pF`;
    };

    const run = () => {
      const parsed = parseCap(codeEl.value);
      if (!parsed || !(parsed.pf > 0)) {
        empty(codeEl.value.trim() ? 'Enter a capacitor code such as 104, 47 or 4n7.' : 'Fill in the fields to see the result.');
        return;
      }
      const pf = parsed.pf;
      const letter = tolEl.value;
      let tolText = 'Not marked';
      let range = null;
      if (letter && TOL[letter]) {
        const t = TOL[letter];
        if (t.abs !== undefined) {
          tolText = `±${t.abs} pF`;
          range = `${capText(pf - t.abs)} – ${capText(pf + t.abs)}`;
        } else if (t.pct !== undefined) {
          tolText = `±${t.pct}%`;
          range = `${capText(pf * (1 - t.pct / 100))} – ${capText(pf * (1 + t.pct / 100))}`;
        } else {
          tolText = '+80% / −20%';
          range = `${capText(pf * t.lo / 100)} – ${capText(pf * t.hi / 100)}`;
        }
      }
      const rows = [
        ['Capacitance', capText(pf)],
        ['In picofarads', `${num(pf, 4)} pF`],
        ['In nanofarads', `${num(pf / 1e3, 6)} nF`],
        ['In microfarads', `${num(pf / 1e6, 6)} µF`],
        ['Tolerance', tolText]
      ];
      if (range) rows.push(['Tolerance range', range]);
      const voltRaw = voltEl.value.trim().toUpperCase();
      let voltage = null;
      if (voltRaw) {
        const vm = /^(\d)([A-Z])$/.exec(voltRaw);
        if (!vm || !VOLT[vm[2]]) { empty('Unknown voltage code — use codes like 1H (50 V) or 2A (100 V).'); return; }
        voltage = VOLT[vm[2]] * Math.pow(10, parseInt(vm[1], 10));
        rows.push(['Voltage rating', `${num(voltage, 3)} V`]);
      }
      const summary = `${codeEl.value.trim().toUpperCase()} = ${num(pf, 4)} pF${letter ? ` ${tolText}` : ''}`;
      out.innerHTML = '';
      out.append(
        h('strong', { class: 'tn-result-main', text: capText(pf) }),
        h('span', { class: 'tn-result-sub', text: summary }),
        tableFor(rows),
        h('p', { class: 'tn-result-note', text: 'Three-digit codes read the first two digits and multiply by 10 to the power of the third digit, in picofarads (a third digit of 9 means ×0.1). Two-digit codes are already in picofarads and letters mark the tolerance.' })
      );
    };
    codeEl.addEventListener('input', run);
    tolEl.addEventListener('change', run);
    voltEl.addEventListener('input', run);
    mount.append(
      ui.row(ui.field('Capacitor code', codeEl, 'e.g. 104, 47, 4n7'), ui.field('Tolerance letter', tolEl)),
      ui.row(ui.field('Voltage code (optional)', voltEl, 'e.g. 1H for 50 V')),
      out
    );
    run();
  });

  /* ---------- AWG wire gauge ---------- */
  registerEngine('awgWireGaugeCalculator', (mount) => {
    const AMPACITY = { 0: 150, 2: 115, 4: 85, 6: 70, 8: 50, 10: 35, 12: 25, 14: 20, 16: 13, 18: 10, 20: 7.5, 22: 5, 24: 3.5, 26: 2.2, 28: 1.5, 30: 1 };
    const gauges = Object.keys(AMPACITY).map(Number).sort((a, b) => a - b);
    const ampacityFor = (n) => {
      for (const g of gauges) if (g >= n) return { amp: AMPACITY[g], gauge: g };
      return null;
    };
    calcForm(mount, [
      { id: 'awg', label: 'AWG gauge', value: 18, step: '1' }
    ], (v) => {
      if (!valid(v.awg)) return { error: 'Fill in the fields to see the result.' };
      if (v.awg < -3 || v.awg > 40) return { error: 'Enter an AWG gauge between -3 and 40.' };
      const dIn = 0.005 * Math.pow(92, (36 - v.awg) / 39);
      const dMm = dIn * 25.4;
      const area = Math.PI * Math.pow(dMm / 2, 2);
      const rPerM = 1.72e-8 / (area * 1e-6);
      const table = ampacityFor(v.awg);
      return {
        main: `${num(dMm, 3)} mm`,
        sub: `AWG ${num(v.awg, 1)} · ${num(area, 3)} mm² · ${sig(rPerM, 3)} Ω per metre`,
        rows: [
          ['Diameter (mm)', `${num(dMm, 3)} mm`],
          ['Diameter (in)', `${num(dIn, 4)} in`],
          ['Cross-section (mm²)', `${num(area, 3)} mm²`],
          ['Resistance per metre', `${sig(rPerM, 3)} Ω`],
          ['Resistance per 100 m', `${sig(rPerM * 100, 3)} Ω`],
          ['Ampacity (chassis wiring)', table ? `${num(table.amp, 2)} A` : '≤ 1 A']
        ],
        note: 'Diameter d (in) = 0.005 × 92^((36 − n) ÷ 39) for copper at 20 °C with ρ = 1.72 × 10⁻⁸ Ω·m. The ampacity row is a conservative chassis-wiring table, not a substitute for a code or thermal calculation.'
      };
    });
  });

  /* ---------- PCB trace width (IPC-2221) ---------- */
  registerEngine('pcbTraceWidthCalculator', (mount) => {
    calcForm(mount, [
      { id: 'i', label: 'Current (A)', value: 1 },
      { id: 'dt', label: 'Temperature rise (°C)', value: 10 },
      { id: 'oz', label: 'Copper weight (oz)', value: 1 },
      { id: 'layer', label: 'Layer', type: 'select', options: [['external', 'External layer'], ['internal', 'Internal layer']], value: 'external' }
    ], (v) => {
      if (!valid(v.i, v.dt, v.oz)) return { error: 'Fill in the fields to see the result.' };
      if (v.i <= 0 || v.dt <= 0 || v.oz <= 0) return { error: 'Current, temperature rise and copper weight must all be greater than zero.' };
      const k = v.layer === 'internal' ? 0.024 : 0.048;
      const area = Math.pow(v.i / (k * Math.pow(v.dt, 0.44)), 1 / 0.725);
      const mil = area / (1.378 * v.oz);
      const mm = mil * 0.0254;
      return {
        main: `${num(mm, 3)} mm`,
        sub: `${v.layer === 'internal' ? 'Internal' : 'External'} layer, ${num(v.oz, 2)} oz copper at ${num(v.dt, 2)} °C rise`,
        rows: [
          ['Trace width (mm)', `${num(mm, 3)} mm`],
          ['Trace width (mil)', `${num(mil, 2)} mil`],
          ['Cross-section (mil²)', `${num(area, 2)} mil²`],
          ['Copper weight', `${num(v.oz, 2)} oz`],
          ['Temperature rise', `${num(v.dt, 2)} °C`],
          ['Layer', v.layer === 'internal' ? 'Internal' : 'External']
        ],
        note: 'IPC-2221: A (mil²) = (I ÷ (k × ΔT^0.44))^(1 ÷ 0.725) with k = 0.048 for external and 0.024 for internal layers; width (mil) = A ÷ (1.378 × copper oz).'
      };
    });
  });
})();
