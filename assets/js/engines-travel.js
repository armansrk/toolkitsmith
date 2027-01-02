/* Travel calculators */
(function () {
  const { h, ui, registerEngine } = Nivra;

  const money = (n) => (Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—');
  const num = (n, digits = 2) => (Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: digits }) : '—');
  const pct = (n, digits = 2) => (Number.isFinite(n) ? `${n.toFixed(digits)}%` : '—');
  const valid = (...nums) => nums.every((n) => Number.isFinite(n));
  const pad2 = (n) => String(n).padStart(2, '0');

  const hhmm = (mins) => {
    const m = ((Math.round(mins) % 1440) + 1440) % 1440;
    return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
  };

  const signedSpan = (mins) => {
    const abs = Math.abs(Math.round(mins));
    const h = Math.floor(abs / 60), m = abs % 60;
    return `${mins < 0 ? '-' : '+'}${h} h${m ? ` ${m} min` : ''}`;
  };

  const dayLabel = (n) => (n === 0 ? 'same day' : `${n > 0 ? '+' : ''}${n} day${Math.abs(n) === 1 ? '' : 's'}`);

  const signedMoney = (n) => `${n > 0.005 ? '+' : n < -0.005 ? '-' : ''}${money(Math.abs(n))}`;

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
      } else if (f.type === 'date' || f.type === 'time' || f.type === 'text') {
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
        values[f.id] = f.type === 'select' || f.type === 'date' || f.type === 'time' || f.type === 'text'
          ? el.value
          : (el.value === '' ? NaN : parseFloat(el.value));
      }
      let res;
      try { res = compute(values); } catch (err) { res = null; }
      out.innerHTML = '';
      if (!res) { out.append(h('p', { class: 'tn-empty', text: 'Fill in the fields to see the result.' })); return; }
      out.append(h('strong', { class: 'tn-result-main', text: res.main }));
      if (res.sub) out.append(h('span', { class: 'tn-result-sub', text: res.sub }));
      if (res.rows) out.append(tableFor(res.rows));
      if (res.note) out.append(h('p', { class: 'tn-result-note', text: res.note }));
    };
    Object.values(inputs).forEach((el) => { el.addEventListener('input', run); el.addEventListener('change', run); });
    mount.append(row, out);
    run();
  }

  /* ---------- time zone helpers ---------- */
  const zoneSupported = (() => {
    let list = null;
    try { list = Intl.supportedValuesOf('timeZone'); } catch (err) { list = null; }
    return (tz) => {
      if (!tz || /\s/.test(tz)) return false;
      if (list && list.includes(tz)) return true;
      try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch (err) { return false; }
    };
  })();

  const tzParts = (ms, tz) => {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    });
    const p = {};
    for (const part of fmt.formatToParts(new Date(ms))) p[part.type] = part.value;
    return { year: +p.year, month: +p.month, day: +p.day, hour: +p.hour % 24, minute: +p.minute };
  };

  const offsetMinutes = (ms, tz) => {
    const p = tzParts(ms, tz);
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - ms) / 60000);
  };

  const offsetLabel = (ms, tz) => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(new Date(ms));
    const found = parts.find((x) => x.type === 'timeZoneName');
    return found ? found.value.replace('GMT', 'UTC') : 'UTC';
  };

  const parseDate = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    const y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    return { y, m: mo, d };
  };

  const parseTime = (s) => {
    const m = /^(\d{1,2}):(\d{2})/.exec(String(s || ''));
    if (!m) return null;
    const hh = +m[1], mm = +m[2];
    if (hh > 23 || mm > 59) return null;
    return { h: hh, m: mm };
  };

  const shiftDate = (dateStr, delta) => {
    const d = parseDate(dateStr);
    if (!d) return null;
    const dt = new Date(Date.UTC(d.y, d.m - 1, d.d + delta));
    return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
  };

  const zonedToUtc = (dateStr, timeStr, tz) => {
    const d = parseDate(dateStr), t = parseTime(timeStr);
    if (!d || !t) return NaN;
    const guess = Date.UTC(d.y, d.m - 1, d.d, t.h, t.m);
    const off = offsetMinutes(guess, tz);
    let utc = guess - off * 60000;
    const off2 = offsetMinutes(utc, tz);
    if (off2 !== off) utc = guess - off2 * 60000;
    return utc;
  };

  const fmtLocal = (ms, tz) => {
    const p = tzParts(ms, tz);
    return `${p.year}-${pad2(p.month)}-${pad2(p.day)} ${pad2(p.hour)}:${pad2(p.minute)}`;
  };

  /* ---------- 1. Time zone meeting planner ---------- */
  registerEngine('timeZoneMeetingPlanner', (mount) => {
    const dateEl = ui.input({ type: 'date', value: '2027-01-15' });
    const zonesEl = ui.textarea({ rows: 4, value: 'America/New_York, Europe/London, Europe/Berlin' });
    const startEl = ui.input({ type: 'number', step: '1', value: 9 });
    const endEl = ui.input({ type: 'number', step: '1', value: 17 });
    const out = h('div', { class: 'tn-result-box' });
    const empty = (msg) => { out.innerHTML = ''; out.append(h('p', { class: 'tn-empty', text: msg })); };
    const run = () => {
      const date = parseDate(dateEl.value);
      if (!date) { empty('Choose a date to plan the meeting.'); return; }
      const zones = Array.from(new Set(String(zonesEl.value).split(/[\n,;]+/).map((z) => z.trim()).filter(Boolean)));
      if (!zones.length) { empty('Add at least one IANA time zone, for example Europe/London.'); return; }
      if (zones.length > 16) { empty('Add at most 16 time zones.'); return; }
      const bad = zones.find((z) => !zoneSupported(z));
      if (bad) { empty(`“${bad}” is not a recognised IANA time zone.`); return; }
      const start = parseFloat(startEl.value), end = parseFloat(endEl.value);
      if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end > 24 || start >= end) {
        empty('Working hours must satisfy 0 ≤ start < end ≤ 24.');
        return;
      }
      const startMin = Math.round(start * 60), endMin = Math.round(end * 60);
      const base = Date.UTC(date.y, date.m - 1, date.d);
      const slots = [];
      for (let hr = 0; hr < 24; hr++) {
        const ms = base + hr * 3600000;
        const locals = zones.map((tz) => {
          const p = tzParts(ms, tz);
          const mins = p.hour * 60 + p.minute;
          return { tz, mins, inWork: mins >= startMin && mins < endMin };
        });
        const score = locals.filter((l) => l.inWork).length;
        const comfort = locals.reduce((sum, l) => sum + (l.inWork ? Math.min(l.mins - startMin, endMin - l.mins) : 0), 0);
        slots.push({ hr, ms, locals, score, comfort });
      }
      const ranked = slots.slice().sort((a, b) => b.score - a.score || b.comfort - a.comfort || a.hr - b.hr);
      const best = ranked[0];
      const rows = [];
      for (const l of best.locals) rows.push([l.tz, `${hhmm(l.mins)} (${offsetLabel(best.ms, l.tz)})`]);
      ranked.slice(0, 3).forEach((s, i) => rows.push([`Rank ${i + 1} · ${pad2(s.hr)}:00 UTC`, `${s.score}/${zones.length} at work`]));
      rows.push(['Working hours', `${hhmm(startMin)}–${hhmm(endMin)}`]);
      out.innerHTML = '';
      out.append(
        h('strong', { class: 'tn-result-main', text: `${pad2(best.hr)}:00 UTC` }),
        h('span', { class: 'tn-result-sub', text: `${best.score} of ${zones.length} zones inside ${hhmm(startMin)}–${hhmm(endMin)} working hours` }),
        tableFor(rows),
        h('p', { class: 'tn-result-note', text: 'Each candidate UTC hour on the chosen date is converted to local time in every zone. Hours are ranked by how many zones fall inside the working window, then by how far they sit from the window edges. Offsets come from the built-in IANA time-zone database in your browser.' })
      );
    };
    [dateEl, zonesEl, startEl, endEl].forEach((el) => { el.addEventListener('input', run); el.addEventListener('change', run); });
    mount.append(
      ui.field('Date', dateEl, 'Meeting date (UTC)'),
      ui.field('Time zones', zonesEl, 'IANA names separated by commas or new lines'),
      ui.row(ui.field('Work start (hour)', startEl, 'Decimals are allowed, e.g. 9.5'), ui.field('Work end (hour)', endEl, 'End of the working window')),
      out
    );
    run();
  });

  /* ---------- 2. Flight duration calculator ---------- */
  registerEngine('flightDurationCalculator', (mount) => {
    calcForm(mount, [
      { id: 'depDate', label: 'Departure date', type: 'date', value: '2027-06-10' },
      { id: 'depTime', label: 'Departure time', type: 'time', value: '10:00' },
      { id: 'depZone', label: 'Departure time zone', type: 'text', value: 'America/New_York', placeholder: 'e.g. Europe/Paris' },
      { id: 'arrDate', label: 'Arrival date', type: 'date', value: '2027-06-10' },
      { id: 'arrTime', label: 'Arrival time', type: 'time', value: '22:00' },
      { id: 'arrZone', label: 'Arrival time zone', type: 'text', value: 'Europe/London', placeholder: 'e.g. Asia/Tokyo' }
    ], (v) => {
      if (!zoneSupported(v.depZone) || !zoneSupported(v.arrZone)) return null;
      const depUtc = zonedToUtc(v.depDate, v.depTime, v.depZone);
      const arrUtc = zonedToUtc(v.arrDate, v.arrTime, v.arrZone);
      if (!Number.isFinite(depUtc) || !Number.isFinite(arrUtc)) return null;
      const totalMin = Math.round((arrUtc - depUtc) / 60000);
      if (totalMin <= 0 || totalMin > 7 * 1440) return null;
      const depLocal = tzParts(depUtc, v.depZone), arrLocal = tzParts(arrUtc, v.arrZone);
      const dayDiff = Math.round((Date.UTC(arrLocal.year, arrLocal.month - 1, arrLocal.day) - Date.UTC(depLocal.year, depLocal.month - 1, depLocal.day)) / 86400000);
      const clockDiff = offsetMinutes(arrUtc, v.arrZone) - offsetMinutes(depUtc, v.depZone);
      return {
        main: `${Math.floor(totalMin / 60)} h ${pad2(totalMin % 60)} min`,
        sub: `${hhmm(depLocal.hour * 60 + depLocal.minute)} → ${hhmm(arrLocal.hour * 60 + arrLocal.minute)} local · ${signedSpan(clockDiff)} clock change`,
        rows: [
          ['Duration (minutes)', String(totalMin)],
          ['Day change', dayLabel(dayDiff)],
          ['Clock difference', signedSpan(clockDiff)],
          ['Departure in UTC', `${fmtLocal(depUtc, 'UTC')} UTC`],
          ['Arrival in UTC', `${fmtLocal(arrUtc, 'UTC')} UTC`],
          ['Departure offset', offsetLabel(depUtc, v.depZone)],
          ['Arrival offset', offsetLabel(arrUtc, v.arrZone)]
        ],
        note: 'Duration = (arrival local time − arrival UTC offset) − (departure local time − departure UTC offset). Offsets follow the IANA daylight-saving rules for those dates, and the calculation runs in your browser.'
      };
    });
  });

  /* ---------- 3. Shoe size converter ---------- */
  registerEngine('shoeSizeConverter', (mount) => {
    calcForm(mount, [
      { id: 'gender', label: 'Gender', type: 'select', options: [['men', 'Men'], ['women', 'Women'], ['kids', 'Kids']], value: 'men' },
      { id: 'system', label: 'Size system', type: 'select', options: [['eu', 'EU'], ['us', 'US'], ['uk', 'UK'], ['cm', 'Foot length (cm)'], ['in', 'Foot length (in)']], value: 'eu' },
      { id: 'value', label: 'Size', value: 42 }
    ], (v) => {
      if (!valid(v.value) || v.value <= 0) return null;
      const g = v.gender;
      const inch = 2.54;
      let cm;
      if (v.system === 'cm') cm = v.value;
      else if (v.system === 'in') cm = v.value * inch;
      else if (v.system === 'eu') cm = (v.value - 2) / 1.5;
      else if (v.system === 'us') {
        if (g === 'kids') cm = ((v.value + 11.75) / 3) * inch;
        else if (g === 'women') cm = ((v.value - 1.5 + 22) / 3) * inch;
        else cm = ((v.value + 22) / 3) * inch;
      } else {
        if (g === 'kids') cm = ((v.value + 0.5 + 11.75) / 3) * inch;
        else if (g === 'women') cm = ((v.value + 0.5 + 22) / 3) * inch;
        else cm = ((v.value + 1 + 22) / 3) * inch;
      }
      if (!Number.isFinite(cm) || cm < 5 || cm > 40) return null;
      const inches = cm / inch;
      const usMen = 3 * inches - 22;
      const usWomen = usMen + 1.5;
      const ukMen = usMen - 1;
      const ukWomen = usWomen - 2;
      const usKids = 3 * inches - 11.75;
      const ukKids = usKids - 0.5;
      const eu = cm * 1.5 + 2;
      const us = g === 'women' ? usWomen : g === 'kids' ? usKids : usMen;
      const uk = g === 'women' ? ukWomen : g === 'kids' ? ukKids : ukMen;
      const labels = { men: 'Men', women: 'Women', kids: 'Kids' };
      const systemLabel = { eu: 'EU', us: 'US', uk: 'UK', cm: 'cm', in: 'in' }[v.system];
      const shown = v.system === 'eu' ? eu : v.system === 'us' ? us : v.system === 'uk' ? uk : v.system === 'cm' ? cm : inches;
      return {
        main: `${systemLabel} ${num(shown, v.system === 'in' ? 2 : 1)}`,
        sub: `${labels[g]} · foot length ${num(cm, 1)} cm (${num(inches, 2)} in)`,
        rows: [
          ['EU', num(eu, 1)],
          ['US', num(us, 1)],
          ['UK', num(uk, 1)],
          ['Foot length (cm)', num(cm, 1)],
          ['Foot length (in)', num(inches, 2)]
        ],
        note: 'US men = 3 × inches − 22; US women = US men + 1.5; UK men = US men − 1; UK women = US women − 2; EU ≈ cm × 1.5 + 2; US kids = 3 × inches − 11.75 and UK kids = US kids − 0.5. One inch is 2.54 cm. Brands vary, so treat the row as a guide. Runs in your browser.'
      };
    });
  });

  /* ---------- 4. Trip budget splitter ---------- */
  const computeSplit = (text) => {
    const lines = String(text).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return { error: 'Add at least one expense line such as “Ali, 120, Ali; Sara; Reza”.' };
    const expenses = [];
    for (let i = 0; i < lines.length; i++) {
      const parts = lines[i].split(',');
      if (parts.length < 3) return { error: `Line ${i + 1}: use Payer, amount, participants — for example “Ali, 120, Ali; Sara”.` };
      const payer = parts[0].trim();
      const amount = parseFloat(parts[1].replace(/[^0-9.\-]/g, ''));
      const participants = Array.from(new Set(parts.slice(2).join(',').split(/[;|]/).flatMap((chunk) => chunk.split(',')).map((name) => name.trim()).filter(Boolean)));
      if (!payer) return { error: `Line ${i + 1}: add the name of the person who paid.` };
      if (!Number.isFinite(amount) || amount <= 0) return { error: `Line ${i + 1}: the amount must be a positive number.` };
      if (!participants.length) return { error: `Line ${i + 1}: list at least one participant after the amount.` };
      expenses.push({ payer, amount, participants });
    }
    const paid = new Map(), owed = new Map();
    const add = (map, key, val) => map.set(key, (map.get(key) || 0) + val);
    for (const e of expenses) {
      add(paid, e.payer, e.amount);
      const share = e.amount / e.participants.length;
      for (const p of e.participants) add(owed, p, share);
    }
    const people = Array.from(new Set([...paid.keys(), ...owed.keys()]));
    const net = people.map((name) => ({ name, value: (paid.get(name) || 0) - (owed.get(name) || 0) }));
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const debtors = net.filter((n) => n.value < -0.005).map((n) => ({ name: n.name, amount: -n.value })).sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));
    const creditors = net.filter((n) => n.value > 0.005).map((n) => ({ name: n.name, amount: n.value })).sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));
    const transfers = [];
    let di = 0, ci = 0;
    while (di < debtors.length && ci < creditors.length) {
      const d = debtors[di], c = creditors[ci];
      const amount = Math.min(d.amount, c.amount);
      if (amount > 0.005) transfers.push({ from: d.name, to: c.name, amount });
      d.amount -= amount;
      c.amount -= amount;
      if (d.amount <= 0.005) di++;
      if (c.amount <= 0.005) ci++;
    }
    return { net, total, people, transfers };
  };

  registerEngine('tripBudgetSplitter', (mount) => {
    const textEl = ui.textarea({ rows: 5, value: 'Ali, 120, Ali; Sara; Reza\nSara, 90, Ali; Sara; Reza' });
    const out = h('div', { class: 'tn-result-box' });
    const run = () => {
      const res = computeSplit(textEl.value);
      out.innerHTML = '';
      if (res.error) { out.append(h('p', { class: 'tn-empty', text: res.error })); return; }
      const rows = [['Total spent', money(res.total)]];
      for (const n of res.net) rows.push([`Net · ${n.name}`, signedMoney(n.value)]);
      res.transfers.forEach((t, i) => rows.push([`Settlement ${i + 1}`, `${t.from} → ${t.to}: ${money(t.amount)}`]));
      out.append(
        h('strong', { class: 'tn-result-main', text: `${res.transfers.length} transfer${res.transfers.length === 1 ? '' : 's'}` }),
        h('span', { class: 'tn-result-sub', text: `${money(res.total)} spent across ${res.people.length} ${res.people.length === 1 ? 'person' : 'people'}` }),
        tableFor(rows),
        h('p', { class: 'tn-result-note', text: 'Each expense is split equally between its participants. Net = paid − share. The greedy matcher pairs the largest debtor with the largest creditor until every balance is zero, which settles the group in the fewest payments. Everything is calculated in your browser.' })
      );
    };
    textEl.addEventListener('input', run);
    textEl.addEventListener('change', run);
    mount.append(
      ui.field('Expenses', textEl, 'One expense per line: Payer, amount, participant; participant; …'),
      out
    );
    run();
  });

  /* ---------- 5. Jet lag planner ---------- */
  registerEngine('jetLagPlanner', (mount) => {
    calcForm(mount, [
      { id: 'origin', label: 'Home time zone', type: 'text', value: 'Asia/Tehran', placeholder: 'e.g. Europe/London' },
      { id: 'destination', label: 'Destination time zone', type: 'text', value: 'America/New_York', placeholder: 'e.g. Asia/Tokyo' },
      { id: 'date', label: 'Travel date', type: 'date', value: '2027-06-15' },
      { id: 'bedtime', label: 'Home bedtime', type: 'time', value: '23:00' },
      { id: 'sleep', label: 'Sleep hours', value: 8 }
    ], (v) => {
      if (!zoneSupported(v.origin) || !zoneSupported(v.destination)) return null;
      const d = parseDate(v.date);
      const bed = parseTime(v.bedtime);
      if (!d || !bed) return null;
      if (!valid(v.sleep) || v.sleep <= 0 || v.sleep > 16) return null;
      const ref = Date.UTC(d.y, d.m - 1, d.d, 12);
      const originOff = offsetMinutes(ref, v.origin);
      const destOff = offsetMinutes(ref, v.destination);
      const shiftMin = destOff - originOff;
      const absShift = Math.abs(shiftMin);
      const days = absShift < 30 ? 0 : Math.ceil(absShift / 90);
      const daily = days ? absShift / days / 60 : 0;
      const east = shiftMin > 0;
      const direction = east ? 'earlier' : 'later';
      const bedMin = bed.h * 60 + bed.m;
      const sleepStart = (((bedMin + shiftMin) % 1440) + 1440) % 1440;
      const sleepEnd = sleepStart + Math.round(v.sleep * 60);
      const startDate = days ? shiftDate(v.date, -days) : v.date;
      const rows = [
        ['Time difference', signedSpan(shiftMin)],
        ['Days to adjust', String(days)],
        ['Daily shift', days ? `${daily.toFixed(2)} h ${direction}` : '0 h'],
        ['Start adjusting', startDate || v.date],
        ['Home offset', offsetLabel(ref, v.origin)],
        ['Destination offset', offsetLabel(ref, v.destination)],
        ['Sleep window (local)', `${hhmm(sleepStart)}–${hhmm(sleepEnd)}`],
        ['Light to seek', east ? '07:00–09:00 local mornings' : '17:00–19:00 local late afternoons'],
        ['Light to avoid', east ? '20:00–23:00 local evenings' : '06:00–08:00 local early mornings']
      ];
      if (!days) {
        return {
          main: 'No time-zone shift',
          sub: `${v.origin} and ${v.destination} share ${offsetLabel(ref, v.origin)} on this date`,
          rows,
          note: 'There is no jet lag to plan for because both zones are on the same UTC offset. Keep your usual sleep schedule.'
        };
      }
      return {
        main: `${days} days before travel`,
        sub: `Shift your schedule ${daily.toFixed(2)} h ${direction} each day (${signedSpan(shiftMin)})`,
        rows,
        note: 'Time difference = destination offset − home offset. Move bedtime and wake time by the daily step starting on the date shown, and use the light windows at the destination to anchor your body clock. Offsets are read in your browser from the IANA time-zone database.'
      };
    });
  });

  /* ---------- 6. Travel cost per day ---------- */
  registerEngine('travelCostPerDay', (mount) => {
    calcForm(mount, [
      { id: 'flights', label: 'Flights (total)', value: 1200 },
      { id: 'lodging', label: 'Accommodation per night', value: 120 },
      { id: 'food', label: 'Food per day (per person)', value: 40 },
      { id: 'transport', label: 'Local transport per day (per person)', value: 15 },
      { id: 'activities', label: 'Activities (total)', value: 300 },
      { id: 'nights', label: 'Nights', value: 7, step: '1' },
      { id: 'people', label: 'Travelers', value: 2, step: '1' }
    ], (v) => {
      if (!valid(v.flights, v.lodging, v.food, v.transport, v.activities, v.nights, v.people)) return null;
      if (v.flights < 0 || v.lodging < 0 || v.food < 0 || v.transport < 0 || v.activities < 0) return null;
      if (!Number.isInteger(v.nights) || !Number.isInteger(v.people) || v.nights < 1 || v.people < 1) return null;
      const lodging = v.lodging * v.nights;
      const food = v.food * v.nights * v.people;
      const transport = v.transport * v.nights * v.people;
      const total = v.flights + lodging + food + transport + v.activities;
      const perPersonDay = total / (v.nights * v.people);
      const perNight = total / v.nights;
      return {
        main: money(total),
        sub: `${money(perPersonDay)} per person-day · ${money(perNight)} per night`,
        rows: [
          ['Flights', money(v.flights)],
          ['Accommodation', money(lodging)],
          ['Food', money(food)],
          ['Local transport', money(transport)],
          ['Activities', money(v.activities)],
          ['Cost per person', money(total / v.people)],
          ['Cost per person-day', money(perPersonDay)],
          ['Cost per night', money(perNight)]
        ],
        note: 'Total = flights + accommodation per night × nights + (food + local transport) per person per day × nights × travelers + activities. Cost per person-day divides the total by nights × travelers. Runs in your browser.'
      };
    });
  });

  /* ---------- 7. Travel money calculator ---------- */
  registerEngine('travelMoneyCalculator', (mount) => {
    calcForm(mount, [
      { id: 'amount', label: 'Amount to convert', value: 1000 },
      { id: 'rate', label: 'Mid-market exchange rate', value: 1.08, hint: 'Foreign units per 1 home unit' },
      { id: 'cardFee', label: 'Card fee (%)', value: 2.5 },
      { id: 'markup', label: 'Card rate markup (%)', value: 1.5 },
      { id: 'fixed', label: 'Card fixed fee', value: 3 },
      { id: 'exFee', label: 'Exchange office fee (%)', value: 1 }
    ], (v) => {
      if (!valid(v.amount, v.rate, v.cardFee, v.markup, v.fixed, v.exFee)) return null;
      if (v.amount <= 0 || v.rate <= 0) return null;
      if (v.cardFee < 0 || v.markup < 0 || v.fixed < 0 || v.exFee < 0) return null;
      if (v.cardFee >= 100 || v.markup >= 100 || v.exFee >= 100) return null;
      const cardFees = v.amount * (v.cardFee + v.markup) / 100 + v.fixed;
      const cardNet = v.amount - cardFees;
      const exFees = v.amount * v.exFee / 100;
      const exNet = v.amount - exFees;
      if (cardNet <= 0 || exNet <= 0) return null;
      const cardReceived = cardNet * v.rate;
      const exReceived = exNet * v.rate;
      const cardEffective = cardReceived / v.amount;
      const exEffective = exReceived / v.amount;
      const cheaper = cardReceived >= exReceived ? 'Card' : 'Exchange office';
      const savings = Math.abs(cardReceived - exReceived);
      return {
        main: money(cardReceived),
        sub: `Received on a travel card at an effective rate of ${cardEffective.toFixed(4)}`,
        rows: [
          ['Card total extra cost', money(cardFees)],
          ['Card extra cost %', pct(cardFees / v.amount * 100)],
          ['Card effective rate', cardEffective.toFixed(4)],
          ['Exchange office received', money(exReceived)],
          ['Exchange office total extra cost', money(exFees)],
          ['Exchange office extra cost %', pct(exFees / v.amount * 100)],
          ['Exchange office effective rate', exEffective.toFixed(4)],
          ['Cheaper option', cheaper],
          ['Savings with cheaper option', money(savings)]
        ],
        note: 'Card total extra cost = amount × (card fee % + markup %) + fixed fee; exchange office cost = amount × exchange fee %. The effective rate is the foreign amount you receive divided by the home amount you spend, so it always sits below the mid-market rate. Runs in your browser.'
      };
    });
  });
})();
