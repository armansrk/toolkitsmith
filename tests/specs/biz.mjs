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
  /* ============================ BREAK-EVEN ============================ */
  'break-even-calculator': async (page) => {
    await expectResult(page, {
      main: '333.33 units',
      sub: 'Break-even point at 60.00% contribution margin',
      rows: {
        'Contribution margin per unit': '30.00',
        'Contribution margin': '60.00%',
        'Break-even revenue': '16,666.67',
        'Margin of safety': '77.78%',
        'Profit at actual sales': '35,000.00',
      },
    });

    await setInput(page, 'Actual units sold (optional)', '');
    await expectResult(page, { main: '333.33 units' });
    assert.equal(await rowCount(page, 'Margin of safety'), 0);
    assert.equal(await rowCount(page, 'Profit at actual sales'), 0);

    await setInput(page, 'Fixed costs', '20000');
    await setInput(page, 'Price per unit', '40');
    await setInput(page, 'Variable cost per unit', '25');
    await setInput(page, 'Actual units sold (optional)', '2000');
    await expectResult(page, {
      main: '1,333.33 units',
      rows: {
        'Contribution margin per unit': '15.00',
        'Contribution margin': '37.50%',
        'Break-even revenue': '53,333.33',
        'Margin of safety': '33.33%',
      },
    });

    await setInput(page, 'Price per unit', '15');
    assert.equal(await emptyText(page), 'Price must be higher than the variable cost per unit.');
  },

  /* ============================ PROFIT & LOSS ============================ */
  'profit-loss-calculator': async (page) => {
    await expectResult(page, {
      main: '29,600.00',
      sub: 'Net profit after 20% tax',
      rows: {
        'Gross profit': '60,000.00',
        'Gross margin': '60.00%',
        'Operating profit': '35,000.00',
        'Operating margin': '35.00%',
        'Pre-tax profit': '37,000.00',
        'Tax': '7,400.00',
        'Net margin': '29.60%',
      },
    });

    await setInput(page, 'Revenue', '200000');
    await setInput(page, 'Cost of goods sold', '120000');
    await setInput(page, 'Operating expenses', '50000');
    await setInput(page, 'Other income (optional)', '5000');
    await setInput(page, 'Tax rate (%)', '25');
    await expectResult(page, {
      main: '26,250.00',
      sub: 'Net profit after 25% tax',
      rows: {
        'Gross profit': '80,000.00',
        'Gross margin': '40.00%',
        'Operating profit': '30,000.00',
        'Operating margin': '15.00%',
        'Pre-tax profit': '35,000.00',
        'Tax': '8,750.00',
        'Net margin': '13.13%',
      },
    });

    await setInput(page, 'Tax rate (%)', '');
    assert.equal(await emptyText(page), EMPTY);
  },

  /* ============================ QUOTE TOTAL ============================ */
  'quote-total-calculator': async (page) => {
    await expectResult(page, {
      main: '324.06',
      sub: 'Quote total for 3 line items with a 10% discount and 8% tax',
      rows: {
        'Item 1 (3 × 49.99)': '149.97',
        'Item 2 (2 × 19.50)': '39.00',
        'Item 3 (1 × 129.00)': '129.00',
        'Subtotal': '317.97',
        'Discount (10%)': '-31.80',
        'Taxable amount': '286.17',
        'Tax (8%)': '22.89',
        'Shipping': '15.00',
      },
    });

    await setInput(page, 'Line items', '2 x 100\n1 x 50');
    await setInput(page, 'Discount (%)', '5');
    await setInput(page, 'Tax (%)', '10');
    await setInput(page, 'Shipping', '0');
    await expectResult(page, {
      main: '261.25',
      rows: {
        'Item 1 (2 × 100.00)': '200.00',
        'Subtotal': '250.00',
        'Discount (5%)': '-12.50',
        'Taxable amount': '237.50',
        'Tax (10%)': '23.75',
        'Shipping': '0.00',
      },
    });

    await setInput(page, 'Line items', '3 x abc');
    assert.equal(await emptyText(page), 'Line 1 should look like “3 x 49.99” (quantity × unit price).');
  },

  /* ============================ EMPLOYEE COST ============================ */
  'employee-cost-calculator': async (page) => {
    await expectResult(page, {
      main: '84,800.00',
      sub: 'True annual cost of the employee',
      rows: {
        'Salary': '60,000.00',
        'Employer tax & insurance': '10,800.00',
        'Benefits': '5,000.00',
        'Overhead': '9,000.00',
        'Monthly cost': '7,066.67',
        'True hourly cost': '40.77',
        'Cost as % of salary': '141.33%',
      },
    });

    await setInput(page, 'Annual salary', '90000');
    await setInput(page, 'Employer tax & insurance (%)', '10');
    await setInput(page, 'Annual benefits', '0');
    await setInput(page, 'Overhead (%)', '0');
    await expectResult(page, {
      main: '99,000.00',
      rows: {
        'Salary': '90,000.00',
        'Employer tax & insurance': '9,000.00',
        'Monthly cost': '8,250.00',
        'True hourly cost': '47.60',
        'Cost as % of salary': '110.00%',
      },
    });

    await setInput(page, 'Annual salary', '');
    assert.equal(await emptyText(page), EMPTY);
  },

  /* ============================ FREELANCE RATE ============================ */
  'freelance-hourly-rate': async (page) => {
    await expectResult(page, {
      main: '89.00',
      sub: 'Hourly rate for 1,150 billable hours a year',
      rows: {
        'Target revenue': '87,000.00',
        'Billable hours per year': '1,150',
        'Base rate before margin': '75.65',
        'Margin buffer per hour': '13.35',
        'Annual revenue at this rate': '102,352.94',
      },
    });

    await setInput(page, 'Desired annual income', '80000');
    await setInput(page, 'Annual business expenses', '20000');
    await setInput(page, 'Annual taxes', '20000');
    await setInput(page, 'Billable hours per week', '20');
    await setInput(page, 'Working weeks per year', '40');
    await setInput(page, 'Profit margin (%)', '20');
    await expectResult(page, {
      main: '187.50',
      sub: 'Hourly rate for 800 billable hours a year',
      rows: {
        'Target revenue': '120,000.00',
        'Billable hours per year': '800',
        'Base rate before margin': '150.00',
        'Margin buffer per hour': '37.50',
        'Annual revenue at this rate': '150,000.00',
      },
    });

    await setInput(page, 'Profit margin (%)', '100');
    assert.equal(await emptyText(page), 'Profit margin must be between 0 and 99.');
  },

  /* ============================ MRR ============================ */
  'mrr-calculator': async (page) => {
    await expectResult(page, {
      main: '4,437.00',
      sub: 'Starting MRR from 3 plans and 63 customers',
      rows: {
        'New MRR': '600.00',
        'Expansion MRR': '350.00',
        'Contraction MRR': '-120.00',
        'Churned MRR': '-480.00',
        'Net new MRR': '350.00',
        'Ending MRR': '4,787.00',
        'ARR': '57,444.00',
        'Churn rate': '10.82%',
      },
    });

    await setInput(page, 'Plans', 'Basic, 100, 10\nPlus, 50, 25');
    await setInput(page, 'New MRR', '200');
    await setInput(page, 'Expansion MRR', '100');
    await setInput(page, 'Contraction MRR', '50');
    await setInput(page, 'Churned MRR', '150');
    await expectResult(page, {
      main: '2,250.00',
      sub: 'Starting MRR from 2 plans and 150 customers',
      rows: {
        'Contraction MRR': '-50.00',
        'Churned MRR': '-150.00',
        'Net new MRR': '100.00',
        'Ending MRR': '2,350.00',
        'ARR': '28,200.00',
        'Churn rate': '6.67%',
      },
    });

    await setInput(page, 'Plans', 'Basic only');
    assert.equal(await emptyText(page), 'Line 1 should look like “Starter, 40, 29” (name, customers, monthly price).');
  },

  /* ============================ BUSINESS DAYS ============================ */
  'business-days-calculator': async (page) => {
    await expectResult(page, {
      main: '9 business days',
      sub: '2027-01-04 to 2027-01-15 · Saturday & Sunday weekend',
      rows: {
        'Calendar days': '12',
        'Weekdays': '10',
        'Weekend days': '2',
        'Holidays skipped': '1',
        'Business days': '9',
      },
    });

    await setInput(page, 'Holidays (optional)', '');
    await expectResult(page, {
      main: '10 business days',
      rows: { 'Holidays skipped': '0', 'Business days': '10' },
    });

    await setInput(page, 'Holidays (optional)', '2027-01-08');
    await setSelect(page, 'Mode', 'add');
    await expectResult(page, {
      main: '2027-01-12',
      sub: '5 business days after 2027-01-04 · Saturday & Sunday weekend',
      rows: {
        'Day of week': 'Tuesday',
        'Calendar days later': '8',
        'Weekends skipped': '2',
        'Holidays skipped': '1',
        'Business days added': '5',
      },
    });

    await setSelect(page, 'Mode', 'count');
    await setInput(page, 'End date', '2027-01-04');
    await setInput(page, 'Holidays (optional)', '');
    await expectResult(page, {
      main: '1 business day',
      sub: '2027-01-04 to 2027-01-04 · Saturday & Sunday weekend',
    });

    await setInput(page, 'Start date', '2027-01-15');
    assert.equal(await emptyText(page), 'The end date must be on or after the start date.');
  },

  /* ============================ ROI ============================ */
  'roi-calculator': async (page) => {
    await expectResult(page, {
      main: '50.00%',
      sub: 'Return on investment over 24 months',
      rows: {
        'Net profit': '5,000.00',
        'ROI': '50.00%',
        'Annualised ROI over 24 months': '22.47%',
        'Return multiple': '1.5×',
        'Payback period': '22.2 months',
      },
    });

    await setInput(page, 'Investment cost', '5000');
    await setInput(page, 'Total return', '4000');
    await setInput(page, 'Months held', '12');
    await setInput(page, 'Monthly net gain (optional)', '');
    await expectResult(page, {
      main: '-20.00%',
      sub: 'Return on investment over 12 months',
      rows: {
        'Net profit': '-1,000.00',
        'Annualised ROI over 12 months': '-20.00%',
        'Return multiple': '0.8×',
      },
    });
    assert.equal(await rowCount(page, 'Payback period'), 0);

    await setInput(page, 'Investment cost', '20000');
    await setInput(page, 'Total return', '50000');
    await setInput(page, 'Months held', '36');
    await setInput(page, 'Monthly net gain (optional)', '900');
    await expectResult(page, {
      main: '150.00%',
      rows: {
        'Net profit': '30,000.00',
        'Annualised ROI over 36 months': '35.72%',
        'Return multiple': '2.5×',
        'Payback period': '22.2 months',
      },
    });

    await setInput(page, 'Investment cost', '');
    assert.equal(await emptyText(page), EMPTY);
  },
};
