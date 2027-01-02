/* Business calculators */
(function () {
  const { h, ui, registerEngine } = Nivra;

  const money = (n) => (Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—');
  const num = (n, digits = 2) => (Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: digits }) : '—');
  const pct = (n, digits = 2) => (Number.isFinite(n) ? `${n.toFixed(digits)}%` : '—');
  const valid = (...nums) => nums.every((n) => Number.isFinite(n));
  const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const EMPTY = 'Fill in the fields to see the result.';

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
      } else if (f.type === 'textarea') {
        el = ui.textarea({ rows: f.rows || 4, value: f.value !== undefined ? f.value : '', placeholder: f.placeholder || '' });
      } else if (f.type === 'date' || f.type === 'text') {
        el = ui.input({ type: f.type, value: f.value !== undefined ? f.value : '', placeholder: f.placeholder || '' });
      } else {
        el = ui.input({ type: 'number', step: f.step || 'any', value: f.value !== undefined ? f.value : '', placeholder: f.placeholder || '' });
      }
      inputs[f.id] = el;
      row.append(ui.field(f.label, el, f.hint));
    }
    const out = h('div', { class: 'tn-result-box' });
    const run = () => {
      const values = {};
      for (const f of fields) {
        const el = inputs[f.id];
        const isText = f.type === 'select' || f.type === 'date' || f.type === 'text' || f.type === 'textarea';
        values[f.id] = isText ? el.value : (el.value === '' ? NaN : parseFloat(el.value));
      }
      let res;
      try { res = compute(values); } catch (err) { res = null; }
      out.innerHTML = '';
      if (res && res.error) { out.append(h('p', { class: 'tn-empty', text: res.error })); return; }
      if (!res) { out.append(h('p', { class: 'tn-empty', text: EMPTY })); return; }
      out.append(h('strong', { class: 'tn-result-main', text: res.main }));
      if (res.sub) out.append(h('span', { class: 'tn-result-sub', text: res.sub }));
      if (res.rows) out.append(tableFor(res.rows));
      if (res.note) out.append(h('p', { class: 'tn-result-note', text: res.note }));
      if (res.extra) out.append(res.extra);
    };
    Object.values(inputs).forEach((el) => { el.addEventListener('input', run); el.addEventListener('change', run); });
    mount.append(row, out);
    run();
  }

  const parseISODate = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
    if (!m) return null;
    const y = +m[1], mo = +m[2], d = +m[3];
    const dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return dt;
  };
  const isoOf = (dt) => `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  registerEngine('breakEvenCalculator', (mount) => {
    calcForm(mount, [
      { id: 'fixed', label: 'Fixed costs', value: 10000 },
      { id: 'price', label: 'Price per unit', value: 50 },
      { id: 'variable', label: 'Variable cost per unit', value: 20 },
      { id: 'actual', label: 'Actual units sold (optional)', value: 1500 }
    ], (v) => {
      if (!valid(v.fixed, v.price, v.variable)) return null;
      if (v.fixed < 0 || v.price <= 0 || v.variable < 0) return { error: 'Enter non-negative costs and a price above zero.' };
      const contribution = v.price - v.variable;
      if (contribution <= 0) return { error: 'Price must be higher than the variable cost per unit.' };
      const beUnits = v.fixed / contribution;
      const margin = contribution / v.price * 100;
      const rows = [
        ['Contribution margin per unit', money(contribution)],
        ['Contribution margin', pct(margin)],
        ['Break-even revenue', money(beUnits * v.price)]
      ];
      if (Number.isFinite(v.actual)) {
        if (v.actual <= 0) return { error: 'Actual units sold must be above zero.' };
        rows.push(['Margin of safety', pct((v.actual - beUnits) / v.actual * 100)]);
        rows.push(['Profit at actual sales', money((v.actual - beUnits) * contribution)]);
      }
      return {
        main: `${num(beUnits, 2)} units`,
        sub: `Break-even point at ${pct(margin)} contribution margin`,
        rows,
        note: 'Break-even units = fixed costs ÷ (price − variable cost per unit). Margin of safety = (actual units − break-even units) ÷ actual units.'
      };
    });
  });

  registerEngine('profitLossCalculator', (mount) => {
    calcForm(mount, [
      { id: 'revenue', label: 'Revenue', value: 100000 },
      { id: 'cogs', label: 'Cost of goods sold', value: 40000 },
      { id: 'opex', label: 'Operating expenses', value: 25000 },
      { id: 'other', label: 'Other income (optional)', value: 2000 },
      { id: 'tax', label: 'Tax rate (%)', value: 20 }
    ], (v) => {
      const other = Number.isNaN(v.other) ? 0 : v.other;
      if (!valid(v.revenue, v.cogs, v.opex, v.tax, other)) return null;
      if (v.revenue <= 0) return { error: 'Revenue must be above zero.' };
      if (v.cogs < 0 || v.opex < 0 || v.tax < 0 || v.tax > 100) return { error: 'Use non-negative costs and a tax rate between 0 and 100.' };
      const gross = v.revenue - v.cogs;
      const operating = gross - v.opex;
      const preTax = operating + other;
      const taxAmount = preTax > 0 ? preTax * v.tax / 100 : 0;
      const net = preTax - taxAmount;
      return {
        main: money(net),
        sub: `Net profit after ${num(v.tax, 2)}% tax`,
        rows: [
          ['Gross profit', money(gross)],
          ['Gross margin', pct(gross / v.revenue * 100)],
          ['Operating profit', money(operating)],
          ['Operating margin', pct(operating / v.revenue * 100)],
          ['Pre-tax profit', money(preTax)],
          ['Tax', money(taxAmount)],
          ['Net margin', pct(net / v.revenue * 100)]
        ],
        note: 'Gross profit = revenue − COGS; operating profit = gross profit − operating expenses; pre-tax profit adds other income; net profit = pre-tax × (1 − tax rate).'
      };
    });
  });

  const parseQuoteLines = (text) => {
    const items = [];
    const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return { error: 'Add at least one line item, for example “3 x 49.99”.' };
    for (let i = 0; i < lines.length; i++) {
      const m = /^(-?\d+(?:\.\d+)?)\s*(?:x|×|\*|,|\s)\s*(-?\d+(?:\.\d+)?)$/i.exec(lines[i]);
      if (!m) return { error: `Line ${i + 1} should look like “3 x 49.99” (quantity × unit price).` };
      const qty = parseFloat(m[1]), price = parseFloat(m[2]);
      if (!(qty > 0) || !(price >= 0)) return { error: `Line ${i + 1} needs a quantity above zero and a price of zero or more.` };
      items.push({ qty, price, total: round2(qty * price), line: i + 1 });
    }
    return { items };
  };

  registerEngine('quoteTotalCalculator', (mount) => {
    calcForm(mount, [
      { id: 'items', label: 'Line items', type: 'textarea', rows: 4, value: '3 x 49.99\n2 x 19.50\n1 x 129.00', hint: 'One item per line as quantity × unit price, e.g. 3 x 49.99' },
      { id: 'discount', label: 'Discount (%)', value: 10 },
      { id: 'tax', label: 'Tax (%)', value: 8 },
      { id: 'shipping', label: 'Shipping', value: 15 }
    ], (v) => {
      if (!valid(v.discount, v.tax, v.shipping)) return null;
      if (v.discount < 0 || v.discount > 100 || v.tax < 0 || v.tax > 100) return { error: 'Discount and tax must be between 0 and 100.' };
      if (v.shipping < 0) return { error: 'Shipping cannot be negative.' };
      const parsed = parseQuoteLines(v.items);
      if (parsed.error) return { error: parsed.error };
      const subtotal = round2(parsed.items.reduce((s, it) => s + it.total, 0));
      const discountAmount = round2(subtotal * v.discount / 100);
      const taxable = round2(subtotal - discountAmount);
      const taxAmount = round2(taxable * v.tax / 100);
      const total = round2(taxable + taxAmount + v.shipping);
      const rows = parsed.items.map((it, i) => [`Item ${i + 1} (${num(it.qty, 2)} × ${money(it.price)})`, money(it.total)]);
      rows.push(['Subtotal', money(subtotal)]);
      rows.push([`Discount (${num(v.discount, 2)}%)`, `-${money(discountAmount)}`]);
      rows.push(['Taxable amount', money(taxable)]);
      rows.push([`Tax (${num(v.tax, 2)}%)`, money(taxAmount)]);
      rows.push(['Shipping', money(v.shipping)]);
      const summary = ui.resultText('Print-ready quote summary', 'quote-summary.txt', { rows: 9 });
      summary.set([
        'QUOTE',
        ...parsed.items.map((it, i) => `Item ${i + 1}: ${num(it.qty, 2)} × ${money(it.price)} = ${money(it.total)}`),
        `Subtotal: ${money(subtotal)}`,
        `Discount (${num(v.discount, 2)}%): -${money(discountAmount)}`,
        `Taxable amount: ${money(taxable)}`,
        `Tax (${num(v.tax, 2)}%): ${money(taxAmount)}`,
        `Shipping: ${money(v.shipping)}`,
        `Total: ${money(total)}`
      ].join('\n'));
      return {
        main: money(total),
        sub: `Quote total for ${num(parsed.items.length, 0)} line item${parsed.items.length === 1 ? '' : 's'} with a ${num(v.discount, 2)}% discount and ${num(v.tax, 2)}% tax`,
        rows,
        note: 'Each line is rounded to two decimals. The discount is taken from the subtotal, tax is charged on the discounted subtotal, and shipping is added last.',
        extra: summary.node
      };
    });
  });

  registerEngine('employeeCostCalculator', (mount) => {
    calcForm(mount, [
      { id: 'salary', label: 'Annual salary', value: 60000 },
      { id: 'tax', label: 'Employer tax & insurance (%)', value: 18 },
      { id: 'benefits', label: 'Annual benefits', value: 5000 },
      { id: 'overhead', label: 'Overhead (%)', value: 15 }
    ], (v) => {
      if (!valid(v.salary, v.tax, v.benefits, v.overhead)) return null;
      if (v.salary <= 0) return { error: 'Annual salary must be above zero.' };
      if (v.benefits < 0) return { error: 'Annual benefits cannot be negative.' };
      if (v.tax < 0 || v.tax > 100 || v.overhead < 0 || v.overhead > 100) return { error: 'Tax and overhead percentages must be between 0 and 100.' };
      const taxAmount = v.salary * v.tax / 100;
      const overheadAmount = v.salary * v.overhead / 100;
      const annual = v.salary + taxAmount + v.benefits + overheadAmount;
      return {
        main: money(annual),
        sub: 'True annual cost of the employee',
        rows: [
          ['Salary', money(v.salary)],
          ['Employer tax & insurance', money(taxAmount)],
          ['Benefits', money(v.benefits)],
          ['Overhead', money(overheadAmount)],
          ['Monthly cost', money(annual / 12)],
          ['True hourly cost', money(annual / 2080)],
          ['Cost as % of salary', pct(annual / v.salary * 100)]
        ],
        note: 'Annual cost = salary × (1 + tax & insurance %) + benefits + salary × overhead %. Monthly divides by 12 and the true hourly cost divides by 2,080 working hours a year.'
      };
    });
  });

  registerEngine('freelanceRateCalculator', (mount) => {
    calcForm(mount, [
      { id: 'income', label: 'Desired annual income', value: 60000 },
      { id: 'expenses', label: 'Annual business expenses', value: 12000 },
      { id: 'taxes', label: 'Annual taxes', value: 15000 },
      { id: 'hours', label: 'Billable hours per week', value: 25 },
      { id: 'weeks', label: 'Working weeks per year', value: 46 },
      { id: 'margin', label: 'Profit margin (%)', value: 15 }
    ], (v) => {
      if (!valid(v.income, v.expenses, v.taxes, v.hours, v.weeks, v.margin)) return null;
      if (v.income <= 0) return { error: 'Desired annual income must be above zero.' };
      if (v.expenses < 0 || v.taxes < 0) return { error: 'Expenses and taxes cannot be negative.' };
      if (v.hours <= 0 || v.hours > 168) return { error: 'Billable hours per week must be between 0 and 168.' };
      if (v.weeks <= 0 || v.weeks > 52) return { error: 'Working weeks per year must be between 1 and 52.' };
      if (v.margin < 0 || v.margin >= 100) return { error: 'Profit margin must be between 0 and 99.' };
      const target = v.income + v.expenses + v.taxes;
      const billable = v.hours * v.weeks;
      const baseRate = target / billable;
      const rate = baseRate / (1 - v.margin / 100);
      return {
        main: money(rate),
        sub: `Hourly rate for ${num(billable, 0)} billable hours a year`,
        rows: [
          ['Target revenue', money(target)],
          ['Billable hours per year', num(billable, 0)],
          ['Base rate before margin', money(baseRate)],
          ['Margin buffer per hour', money(rate - baseRate)],
          ['Annual revenue at this rate', money(rate * billable)]
        ],
        note: 'Rate = (desired income + business expenses + taxes) ÷ (billable hours per week × weeks per year) ÷ (1 − profit margin).'
      };
    });
  });

  const parsePlanLines = (text) => {
    const plans = [];
    const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return { error: 'Add at least one plan line, for example “Starter, 40, 29”.' };
    for (let i = 0; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim()).filter(Boolean);
      let name, customersRaw, priceRaw;
      if (parts.length === 3) [name, customersRaw, priceRaw] = parts;
      else if (parts.length === 2) { name = `Plan ${i + 1}`; [customersRaw, priceRaw] = parts; }
      else return { error: `Line ${i + 1} should look like “Starter, 40, 29” (name, customers, monthly price).` };
      const customers = parseFloat(customersRaw), price = parseFloat(priceRaw);
      if (!Number.isFinite(customers) || !Number.isFinite(price) || customers < 0 || price < 0) {
        return { error: `Line ${i + 1} needs a customer count and a monthly price of zero or more.` };
      }
      plans.push({ name, customers, price });
    }
    return { plans };
  };

  registerEngine('mrrCalculator', (mount) => {
    calcForm(mount, [
      { id: 'plans', label: 'Plans', type: 'textarea', rows: 3, value: 'Starter, 40, 29\nPro, 18, 99\nAgency, 5, 299', hint: 'One plan per line as name, customers, monthly price' },
      { id: 'addNew', label: 'New MRR', value: 600 },
      { id: 'expansion', label: 'Expansion MRR', value: 350 },
      { id: 'contraction', label: 'Contraction MRR', value: 120 },
      { id: 'churned', label: 'Churned MRR', value: 480 }
    ], (v) => {
      if (!valid(v.addNew, v.expansion, v.contraction, v.churned)) return null;
      if (v.addNew < 0 || v.expansion < 0 || v.contraction < 0 || v.churned < 0) return { error: 'MRR movement amounts cannot be negative.' };
      const parsed = parsePlanLines(v.plans);
      if (parsed.error) return { error: parsed.error };
      const starting = parsed.plans.reduce((s, p) => s + p.customers * p.price, 0);
      if (starting <= 0) return { error: 'Add at least one plan with customers and a monthly price above zero.' };
      const customers = parsed.plans.reduce((s, p) => s + p.customers, 0);
      const netNew = v.addNew + v.expansion - v.contraction - v.churned;
      const ending = starting + netNew;
      return {
        main: money(starting),
        sub: `Starting MRR from ${num(parsed.plans.length, 0)} plan${parsed.plans.length === 1 ? '' : 's'} and ${num(customers, 0)} customer${customers === 1 ? '' : 's'}`,
        rows: [
          ['New MRR', money(v.addNew)],
          ['Expansion MRR', money(v.expansion)],
          ['Contraction MRR', `-${money(v.contraction)}`],
          ['Churned MRR', `-${money(v.churned)}`],
          ['Net new MRR', money(netNew)],
          ['Ending MRR', money(ending)],
          ['ARR', money(ending * 12)],
          ['Churn rate', pct(v.churned / starting * 100)]
        ],
        note: 'MRR = Σ(customers × plan price). Net new MRR = new + expansion − contraction − churn; ARR = MRR × 12; churn rate = churned MRR ÷ starting MRR.'
      };
    });
  });

  registerEngine('businessDaysCalculator', (mount) => {
    const WEEKENDS = { 'sat-sun': { days: [6, 0], label: 'Saturday & Sunday' }, 'fri-sat': { days: [5, 6], label: 'Friday & Saturday' } };
    const modeEl = ui.select([['count', 'Count business days between dates'], ['add', 'Add business days to a start date']]);
    const startEl = ui.input({ type: 'date', value: '2027-01-04' });
    const endEl = ui.input({ type: 'date', value: '2027-01-15' });
    const addEl = ui.input({ type: 'number', step: '1', value: 5 });
    const weekendEl = ui.select([['sat-sun', 'Saturday & Sunday'], ['fri-sat', 'Friday & Saturday']]);
    const holidaysEl = ui.textarea({ rows: 2, value: '2027-01-08', placeholder: 'YYYY-MM-DD, one per line or comma separated' });
    const endField = ui.field('End date', endEl);
    const addField = ui.field('Business days to add', addEl);
    const out = h('div', { class: 'tn-result-box' });
    const empty = (msg) => { out.innerHTML = ''; out.append(h('p', { class: 'tn-empty', text: msg })); };
    const syncMode = () => {
      const addMode = modeEl.value === 'add';
      endField.style.display = addMode ? 'none' : '';
      addField.style.display = addMode ? '' : 'none';
    };
    const run = () => {
      syncMode();
      const addMode = modeEl.value === 'add';
      const start = parseISODate(startEl.value);
      if (!start) { empty('Enter a valid start date in YYYY-MM-DD format.'); return; }
      const weekend = WEEKENDS[weekendEl.value] || WEEKENDS['sat-sun'];
      const holidays = new Set();
      const tokens = holidaysEl.value.split(/[\s,;]+/).map((t) => t.trim()).filter(Boolean);
      for (const tok of tokens) {
        const dt = parseISODate(tok);
        if (!dt) { empty(`“${tok}” is not a valid holiday date — use YYYY-MM-DD.`); return; }
        holidays.add(isoOf(dt));
      }
      const isWeekend = (dt) => weekend.days.includes(dt.getUTCDay());
      const isHoliday = (dt) => holidays.has(isoOf(dt));
      const DAY_MS = 86400000;
      if (!addMode) {
        const end = parseISODate(endEl.value);
        if (!end) { empty('Enter a valid end date in YYYY-MM-DD format.'); return; }
        if (end < start) { empty('The end date must be on or after the start date.'); return; }
        let calendarDays = 0, weekendDays = 0, holidaySkips = 0, businessDays = 0;
        for (let t = start.getTime(); t <= end.getTime(); t += DAY_MS) {
          const dt = new Date(t);
          calendarDays++;
          if (isWeekend(dt)) weekendDays++;
          else if (isHoliday(dt)) holidaySkips++;
          else businessDays++;
        }
        out.innerHTML = '';
        out.append(
          h('strong', { class: 'tn-result-main', text: `${num(businessDays, 0)} business day${businessDays === 1 ? '' : 's'}` }),
          h('span', { class: 'tn-result-sub', text: `${isoOf(start)} to ${isoOf(end)} · ${weekend.label} weekend` }),
          tableFor([
            ['Calendar days', num(calendarDays, 0)],
            ['Weekdays', num(calendarDays - weekendDays, 0)],
            ['Weekend days', num(weekendDays, 0)],
            ['Holidays skipped', num(holidaySkips, 0)],
            ['Business days', num(businessDays, 0)]
          ]),
          h('p', { class: 'tn-result-note', text: 'Both dates are included. A holiday that falls on a weekend is counted once, as a weekend day.' })
        );
        return;
      }
      const n = parseInt(addEl.value, 10);
      if (!Number.isInteger(n) || n < 1) { empty('Enter a whole number of business days to add (1 or more).'); return; }
      if (n > 5000) { empty('Enter 5,000 business days or fewer.'); return; }
      let cursor = new Date(start.getTime());
      let added = 0, weekendsSkipped = 0, holidaysSkipped = 0, calendarLater = 0;
      while (added < n) {
        cursor = new Date(cursor.getTime() + DAY_MS);
        calendarLater++;
        if (isWeekend(cursor)) weekendsSkipped++;
        else if (isHoliday(cursor)) holidaysSkipped++;
        else added++;
      }
      out.innerHTML = '';
      out.append(
        h('strong', { class: 'tn-result-main', text: isoOf(cursor) }),
        h('span', { class: 'tn-result-sub', text: `${num(n, 0)} business day${n === 1 ? '' : 's'} after ${isoOf(start)} · ${weekend.label} weekend` }),
        tableFor([
          ['Day of week', DAY_NAMES[cursor.getUTCDay()]],
          ['Calendar days later', num(calendarLater, 0)],
          ['Weekends skipped', num(weekendsSkipped, 0)],
          ['Holidays skipped', num(holidaysSkipped, 0)],
          ['Business days added', num(n, 0)]
        ]),
        h('p', { class: 'tn-result-note', text: 'The start date is not counted: adding 1 business day moves to the next working day.' })
      );
    };
    [modeEl, startEl, endEl, addEl, weekendEl, holidaysEl].forEach((el) => {
      el.addEventListener('input', run);
      el.addEventListener('change', run);
    });
    mount.append(
      ui.field('Mode', modeEl),
      ui.row(ui.field('Start date', startEl), endField, addField),
      ui.row(ui.field('Weekend', weekendEl), ui.field('Holidays (optional)', holidaysEl, 'Extra non-working dates, one per line or comma separated')),
      out
    );
    run();
  });

  registerEngine('roiCalculator', (mount) => {
    calcForm(mount, [
      { id: 'cost', label: 'Investment cost', value: 10000 },
      { id: 'gain', label: 'Total return', value: 15000 },
      { id: 'months', label: 'Months held', value: 24 },
      { id: 'monthlyGain', label: 'Monthly net gain (optional)', value: 450 }
    ], (v) => {
      if (!valid(v.cost, v.gain, v.months)) return null;
      if (v.cost <= 0) return { error: 'Investment cost must be above zero.' };
      if (v.gain < 0) return { error: 'Total return cannot be negative.' };
      if (v.months <= 0 || v.months > 600) return { error: 'Months held must be between 0 and 600.' };
      const profit = v.gain - v.cost;
      const roi = profit / v.cost * 100;
      const years = v.months / 12;
      const annualised = v.gain === 0 ? -100 : (Math.pow(v.gain / v.cost, 1 / years) - 1) * 100;
      const rows = [
        ['Net profit', money(profit)],
        ['ROI', pct(roi)],
        [`Annualised ROI over ${num(v.months, 1)} months`, pct(annualised)],
        ['Return multiple', `${num(v.gain / v.cost, 2)}×`]
      ];
      if (Number.isFinite(v.monthlyGain)) {
        if (v.monthlyGain <= 0) return { error: 'Monthly net gain must be above zero.' };
        rows.push(['Payback period', `${num(v.cost / v.monthlyGain, 1)} months`]);
      }
      return {
        main: pct(roi),
        sub: `Return on investment over ${num(v.months, 1)} months`,
        rows,
        note: 'ROI = (total return − investment cost) ÷ investment cost × 100. Annualised ROI compounds the same multiple over the holding period; payback months = cost ÷ monthly net gain.'
      };
    });
  });
})();
