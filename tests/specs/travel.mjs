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
  /* ============================ TIME ZONE MEETING PLANNER ============================ */
  'time-zone-meeting-planner': async (page) => {
    await expectResult(page, {
      main: '14:00 UTC',
      sub: '3 of 3 zones inside 09:00–17:00 working hours',
      rows: {
        'America/New_York': '09:00 (UTC-5)',
        'Europe/London': '14:00 (UTC+0)',
        'Europe/Berlin': '15:00 (UTC+1)',
        'Rank 1 · 14:00 UTC': '3/3 at work',
        'Working hours': '09:00–17:00',
      },
    });

    await setInput(page, 'Time zones', 'America/New_York, Europe/London, Asia/Tehran, Asia/Tokyo');
    await expectResult(page, {
      main: '10:00 UTC',
      sub: '2 of 4 zones inside 09:00–17:00 working hours',
      rows: {
        'Asia/Tehran': '13:30 (UTC+3:30)',
        'Asia/Tokyo': '19:00 (UTC+9)',
        'Rank 1 · 10:00 UTC': '2/4 at work',
      },
    });

    await setInput(page, 'Work start (hour)', '10');
    await setInput(page, 'Work end (hour)', '15');
    await expectResult(page, { rows: { 'Working hours': '10:00–15:00' } });

    await setInput(page, 'Time zones', 'Mars/Olympus');
    assert.equal(await emptyText(page), '“Mars/Olympus” is not a recognised IANA time zone.');
    assert.equal(await rowCount(page, 'Working hours'), 0);
  },

  /* ============================ FLIGHT DURATION ============================ */
  'flight-duration-calculator': async (page) => {
    await expectResult(page, {
      main: '7 h 00 min',
      sub: '10:00 → 22:00 local · +5 h clock change',
      rows: {
        'Duration (minutes)': '420',
        'Day change': 'same day',
        'Clock difference': '+5 h',
        'Departure in UTC': '2027-06-10 14:00 UTC',
        'Arrival in UTC': '2027-06-10 21:00 UTC',
        'Departure offset': 'UTC-4',
        'Arrival offset': 'UTC+1',
      },
    });

    await setInput(page, 'Departure time', '23:30');
    await setInput(page, 'Arrival date', '2027-06-11');
    await setInput(page, 'Arrival time', '11:15');
    await expectResult(page, {
      main: '6 h 45 min',
      sub: '23:30 → 11:15 local · +5 h clock change',
      rows: {
        'Duration (minutes)': '405',
        'Day change': '+1 day',
        'Departure in UTC': '2027-06-11 03:30 UTC',
      },
    });

    await setInput(page, 'Departure date', '2027-12-20');
    await setInput(page, 'Departure time', '18:00');
    await setInput(page, 'Departure time zone', 'Asia/Tokyo');
    await setInput(page, 'Arrival date', '2027-12-20');
    await setInput(page, 'Arrival time', '11:00');
    await setInput(page, 'Arrival time zone', 'America/Los_Angeles');
    await expectResult(page, {
      main: '10 h 00 min',
      sub: '18:00 → 11:00 local · -17 h clock change',
      rows: {
        'Clock difference': '-17 h',
        'Day change': 'same day',
        'Arrival in UTC': '2027-12-20 19:00 UTC',
      },
    });

    await setInput(page, 'Arrival time zone', '');
    assert.equal(await emptyText(page), EMPTY);
  },

  /* ============================ SHOE SIZE CONVERTER ============================ */
  'shoe-size-converter': async (page) => {
    await expectResult(page, {
      main: 'EU 42',
      sub: 'Men · foot length 26.7 cm (10.5 in)',
      rows: {
        EU: '42',
        US: '9.5',
        UK: '8.5',
        'Foot length (cm)': '26.7',
        'Foot length (in)': '10.5',
      },
    });

    await setSelect(page, 'Gender', 'women');
    await setSelect(page, 'Size system', 'us');
    await setInput(page, 'Size', '8');
    await expectResult(page, {
      main: 'US 8',
      sub: 'Women · foot length 24.1 cm (9.5 in)',
      rows: {
        EU: '38.2',
        US: '8',
        UK: '6',
        'Foot length (cm)': '24.1',
      },
    });

    await setSelect(page, 'Gender', 'kids');
    await setSelect(page, 'Size system', 'uk');
    await setInput(page, 'Size', '11.5');
    await expectResult(page, {
      main: 'UK 11.5',
      sub: 'Kids · foot length 20.1 cm (7.92 in)',
      rows: {
        EU: '32.2',
        US: '12',
        UK: '11.5',
        'Foot length (in)': '7.92',
      },
    });

    await setInput(page, 'Size', '');
    assert.equal(await emptyText(page), EMPTY);
  },

  /* ============================ TRIP BUDGET SPLITTER ============================ */
  'trip-budget-splitter': async (page) => {
    await expectResult(page, {
      main: '2 transfers',
      sub: '210.00 spent across 3 people',
      rows: {
        'Total spent': '210.00',
        'Net · Ali': '+50.00',
        'Net · Sara': '+20.00',
        'Net · Reza': '-70.00',
        'Settlement 1': 'Reza → Ali: 50.00',
        'Settlement 2': 'Reza → Sara: 20.00',
      },
    });

    await setInput(page, 'Expenses', 'Ali, 100, Ali; Sara\nSara, 40, Ali; Sara; Reza\nReza, 20, Reza');
    await expectResult(page, {
      main: '2 transfers',
      sub: '160.00 spent across 3 people',
      rows: {
        'Net · Ali': '+36.67',
        'Net · Sara': '-23.33',
        'Net · Reza': '-13.33',
        'Settlement 1': 'Sara → Ali: 23.33',
        'Settlement 2': 'Reza → Ali: 13.33',
      },
    });

    await setInput(page, 'Expenses', 'Ali, 90, Ali; Sara; Reza\nSara, 60, Ali; Sara; Reza\nReza, 30, Ali; Sara; Reza');
    await expectResult(page, {
      main: '1 transfer',
      sub: '180.00 spent across 3 people',
      rows: {
        'Net · Ali': '+30.00',
        'Net · Sara': '0.00',
        'Net · Reza': '-30.00',
        'Settlement 1': 'Reza → Ali: 30.00',
      },
    });

    await setInput(page, 'Expenses', 'Ali, -5, Ali');
    assert.equal(await emptyText(page), 'Line 1: the amount must be a positive number.');

    await setInput(page, 'Expenses', '');
    assert.equal(await emptyText(page), 'Add at least one expense line such as “Ali, 120, Ali; Sara; Reza”.');
  },

  /* ============================ JET LAG PLANNER ============================ */
  'jet-lag-planner': async (page) => {
    await expectResult(page, {
      main: '5 days before travel',
      sub: 'Shift your schedule 1.50 h later each day (-7 h 30 min)',
      rows: {
        'Time difference': '-7 h 30 min',
        'Days to adjust': '5',
        'Daily shift': '1.50 h later',
        'Start adjusting': '2027-06-10',
        'Home offset': 'UTC+3:30',
        'Destination offset': 'UTC-4',
        'Sleep window (local)': '15:30–23:30',
        'Light to seek': '17:00–19:00 local late afternoons',
        'Light to avoid': '06:00–08:00 local early mornings',
      },
    });

    await setInput(page, 'Home time zone', 'America/New_York');
    await setInput(page, 'Destination time zone', 'Asia/Tokyo');
    await expectResult(page, {
      main: '9 days before travel',
      sub: 'Shift your schedule 1.44 h earlier each day (+13 h)',
      rows: {
        'Time difference': '+13 h',
        'Days to adjust': '9',
        'Daily shift': '1.44 h earlier',
        'Start adjusting': '2027-06-06',
        'Sleep window (local)': '12:00–20:00',
        'Light to seek': '07:00–09:00 local mornings',
      },
    });

    await setInput(page, 'Destination time zone', 'Nowhere/Nope');
    assert.equal(await emptyText(page), EMPTY);
  },

  /* ============================ TRAVEL COST PER DAY ============================ */
  'travel-cost-per-day': async (page) => {
    await expectResult(page, {
      main: '3,110.00',
      sub: '222.14 per person-day · 444.29 per night',
      rows: {
        Flights: '1,200.00',
        Accommodation: '840.00',
        Food: '560.00',
        'Local transport': '210.00',
        Activities: '300.00',
        'Cost per person': '1,555.00',
        'Cost per person-day': '222.14',
        'Cost per night': '444.29',
      },
    });

    await setInput(page, 'Flights (total)', '800');
    await setInput(page, 'Accommodation per night', '90');
    await setInput(page, 'Food per day (per person)', '30');
    await setInput(page, 'Local transport per day (per person)', '10');
    await setInput(page, 'Activities (total)', '150');
    await setInput(page, 'Nights', '5');
    await setInput(page, 'Travelers', '3');
    await expectResult(page, {
      main: '2,000.00',
      sub: '133.33 per person-day · 400.00 per night',
      rows: {
        Accommodation: '450.00',
        Food: '450.00',
        'Local transport': '150.00',
        'Cost per person': '666.67',
      },
    });

    await setInput(page, 'Nights', '0');
    assert.equal(await emptyText(page), EMPTY);
  },

  /* ============================ TRAVEL MONEY ============================ */
  'travel-money-calculator': async (page) => {
    await expectResult(page, {
      main: '1,033.56',
      sub: 'Received on a travel card at an effective rate of 1.0336',
      rows: {
        'Card total extra cost': '43.00',
        'Card extra cost %': '4.30%',
        'Card effective rate': '1.0336',
        'Exchange office received': '1,069.20',
        'Exchange office total extra cost': '10.00',
        'Exchange office extra cost %': '1.00%',
        'Exchange office effective rate': '1.0692',
        'Cheaper option': 'Exchange office',
        'Savings with cheaper option': '35.64',
      },
    });

    await setInput(page, 'Amount to convert', '500');
    await setInput(page, 'Mid-market exchange rate', '1.25');
    await setInput(page, 'Card fee (%)', '1');
    await setInput(page, 'Card rate markup (%)', '0');
    await setInput(page, 'Card fixed fee', '0');
    await setInput(page, 'Exchange office fee (%)', '3');
    await expectResult(page, {
      main: '618.75',
      sub: 'Received on a travel card at an effective rate of 1.2375',
      rows: {
        'Card total extra cost': '5.00',
        'Card extra cost %': '1.00%',
        'Card effective rate': '1.2375',
        'Exchange office received': '606.25',
        'Exchange office total extra cost': '15.00',
        'Cheaper option': 'Card',
        'Savings with cheaper option': '12.50',
      },
    });

    await setInput(page, 'Amount to convert', '');
    assert.equal(await emptyText(page), EMPTY);
  },
};
