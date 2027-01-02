export default {
  'time-zone-meeting-planner': {
    intro:
      'This planner looks at the 24 whole UTC hours of a chosen date and converts each one into local time for every IANA time zone you list. For each candidate hour it counts how many participants fall inside the working window you set (9:00 to 17:00 by default) and scores the slot by how far those local times sit from the edges of the window, so a meeting at 10:00–16:00 beats one pressed against 9:00 or 17:00. The best hour is shown in UTC, the local time and current UTC offset are listed for each zone, and the next two ranked slots are shown for comparison. Offsets are read from the IANA time-zone database built into the browser, so daylight saving is handled for the date you pick. Everything runs in your browser.',
    bullets: [
      'Every UTC hour from 00:00 to 23:00 on the chosen date is tested against your working window.',
      'Slots are ranked first by how many zones are inside the working window, then by the total distance from the window edges, then by the earlier UTC hour.',
      'Time zones are entered as IANA names such as America/New_York or Asia/Tehran, separated by commas or new lines, up to 16 zones.',
      'Work start and end are hours in local time; decimals are accepted, so 9.5 means 09:30 and 17 means 17:00.',
      'The working window includes the start hour and excludes the end hour, so 17:00 is outside a 09:00–17:00 window.',
    ],
    steps: [
      'Pick the Date of the meeting; it is treated as a UTC date when the 24 candidate hours are generated.',
      'List the Time zones of the attendees using IANA names, for example America/New_York, Europe/London, Europe/Berlin.',
      'Set Work start (hour) and Work end (hour) to the shared acceptable window, such as 9 and 17.',
      'Read the large UTC time: it is the highest-ranked slot that day.',
      'Check the rows for each zone: the local time and UTC offset at that slot are shown next to the zone name.',
      'Compare Rank 1, Rank 2 and Rank 3 to see the alternatives when the top slot does not suit everyone.',
    ],
    example:
      'With the defaults — 15 January 2027, America/New_York, Europe/London and Europe/Berlin, 09:00–17:00 — the planner returns 14:00 UTC, where New York is 09:00 (UTC-5), London is 14:00 (UTC+0) and Berlin is 15:00 (UTC+1). Rank 2 is 15:00 UTC with Berlin at 16:00. Adding Asia/Tehran and Asia/Tokyo to the list changes the answer to 10:00 UTC with only 2 of 4 zones inside the window: Tehran is 13:30 and London 10:00, while New York is 05:00 and Tokyo 19:00. An invalid name such as Mars/Olympus stops the result and names the zone that could not be recognised.',
    tips: [
      'Enter the date in UTC terms: a slot at 22:00 UTC lands on the next calendar day in Tokyo, which the local time column makes obvious.',
      'Add a zone for each attendee cluster rather than each person; two people in the same zone share one row.',
      'If nobody fits inside a single working window, widen the window to see the compromise slot with the fewest people outside it.',
      'For recurring meetings, re-check the planner around daylight-saving change dates because the offsets shift by an hour.',
    ],
    privacy: [
      'All time-zone math runs in your browser using the built-in IANA database; no calendar, account or server is contacted.',
      'The date, zones and working hours you type never leave the device and are not stored.',
      'Reloading the page returns the fields to the default example.',
      'The planner works offline once the page and its scripts have loaded.',
    ],
    faqs: [
      ['Why does the planner choose 14:00 UTC instead of 15:00 UTC when both fit everyone?', 'Both slots have three zones inside 09:00–17:00, so the comfort score decides. At 14:00 UTC the local times are 09:00, 14:00 and 15:00, whose total distance from the window edges is larger than at 15:00 UTC (10:00, 15:00 and 16:00 is closer to the 17:00 edge). Ties are finally broken by the earlier UTC hour.'],
      ['Is the working window inclusive or exclusive?', 'The start hour is included and the end hour is excluded. A 09:00–17:00 window accepts 09:00 and 16:59 but rejects 17:00. The same rule applies with decimals such as 9.5 for 09:30.'],
      ['How are daylight-saving rules handled?', 'Offsets are computed for the date you choose using the browser’s IANA time-zone data, so a January meeting in New York shows UTC-5 and a July meeting shows UTC-4 automatically.'],
      ['Which zone names can I use?', 'Any IANA identifier supported by the browser, for example Europe/London, America/New_York, Asia/Kolkata or UTC. Common country names such as “EST” are not accepted because they are ambiguous.'],
      ['What happens if nobody can fit inside the working window?', 'The planner still returns the highest-ranked hour and shows how many zones are inside the window, for example “2 of 4 zones inside 09:00–17:00 working hours”. You can then widen the window or accept the compromise.'],
    ],
  },

  'flight-duration-calculator': {
    intro:
      'This calculator converts a local departure time and a local arrival time, each in its own IANA time zone, into UTC so the real elapsed flight time is simply the difference. It reads the UTC offset of the departure zone at the departure instant and the offset of the arrival zone at the arrival instant, which means daylight-saving changes between the two cities are included automatically. The result shows the duration in hours and minutes, the calendar-day change at the arrival city (same day, +1 day or −1 day), the clock difference between the two zones and both instants in UTC. It runs entirely in your browser.',
    bullets: [
      'Duration = (arrival local time − arrival UTC offset) − (departure local time − departure UTC offset).',
      'Time zones are IANA names, so the offset used is the one in force on the travel date, including daylight saving.',
      'The day change is computed from the local calendar dates of departure and arrival, not from the UTC dates.',
      'The clock difference is arrival offset minus departure offset, shown with a sign.',
      'Arrival must be after departure in real time and within seven days; otherwise the result is cleared.',
    ],
    steps: [
      'Enter the Departure date and Departure time exactly as printed on the ticket, in the departure city’s local clock.',
      'Type the Departure time zone as an IANA name such as America/New_York.',
      'Enter the Arrival date and Arrival time as printed for the destination, in the destination’s local clock.',
      'Type the Arrival time zone, for example Europe/London.',
      'Read the large figure for the flight duration in hours and minutes.',
      'Check Day change for a next-day arrival and Clock difference to see how far the destination clock is ahead or behind.',
    ],
    example:
      'The defaults describe a 10:00 departure from New York on 10 June 2027 and a 22:00 arrival in London the same date. New York is UTC-4 and London UTC+1 that day, so departure is 14:00 UTC and arrival is 21:00 UTC: the flight lasts 7 h 00 min, the day change is “same day” and the clock difference is +5 h. Changing departure to 23:30 and arrival to 11:15 on 11 June gives 6 h 45 min with a +1 day change. A 18:00 departure from Tokyo on 20 December 2027 reaching Los Angeles at 11:00 the same date takes 10 h 00 min with a -17 h clock difference.',
    tips: [
      'Use the local time printed on the itinerary; do not convert it yourself, because the calculator already applies the offsets.',
      'For a flight that lands the next morning, remember to increase the arrival date by one day before calculating.',
      'Airline schedules show door-to-door times; this figure is the pure clock difference between the two airports.',
      'If a zone name is rejected, check its IANA spelling — for example America/Los_Angeles, not PST.',
    ],
    privacy: [
      'The dates, times and zone names are processed entirely in your browser and are never sent to any airline or server.',
      'Nothing is saved, so the fields return to the example values after a reload.',
      'Offsets come from the browser’s own IANA database rather than a network lookup.',
      'The page keeps working offline once loaded.',
    ],
    faqs: [
      ['Why is the duration not just arrival time minus departure time?', 'Local clocks in the two cities show different UTC offsets. Converting both instants to UTC first removes the offset difference; for 10:00 New York to 22:00 London that changes a 12-hour clock gap into a 7-hour flight.'],
      ['How is the day change calculated?', 'The tool compares the local calendar date at departure and at arrival. A flight that leaves New York at 23:30 and lands in London at 11:15 the next local date shows “+1 day”.'],
      ['Does it include daylight saving?', 'Yes. The offset for each zone is read for the instant of departure or arrival, so a June flight from New York uses UTC-4 while a January flight uses UTC-5.'],
      ['Can I calculate a flight longer than a day?', 'Yes, up to seven days. Anything beyond that is rejected as a likely data-entry error, as is an arrival time that is not after the departure time.'],
      ['What is the clock difference row?', 'It is the arrival zone’s offset minus the departure zone’s offset at those moments. +5 h means the destination clock is five hours ahead of the origin clock.'],
    ],
  },

  'shoe-size-converter': {
    intro:
      'This converter turns a shoe size in one system into the full row of EU, US, UK, centimetre and inch values. It first derives the foot length in centimetres from whichever system you entered — EU uses cm ≈ (EU − 2) ÷ 1.5, US sizes use US men = 3 × inches − 22 with a +1.5 step for women and US kids = 3 × inches − 11.75, and UK sizes are derived from the US formulas — then rebuilds every other size from that foot length. Men, women and kids use different US and UK scales, so the gender choice changes the answer. The complete row is shown so you can compare a brand’s chart at a glance. It runs entirely in your browser.',
    bullets: [
      'Input can be an EU size, a US size, a UK size, or a foot length in centimetres or inches.',
      'US men = 3 × (cm ÷ 2.54) − 22; US women = US men + 1.5; UK men = US men − 1; UK women = US women − 2.',
      'Kids use US kids = 3 × (cm ÷ 2.54) − 11.75 and UK kids = US kids − 0.5.',
      'EU is approximated as cm × 1.5 + 2, so the EU value is a guide rather than an exact brand conversion.',
      'One inch is exactly 2.54 cm, and sizes are shown to one decimal place.',
    ],
    steps: [
      'Choose Gender: Men, Women or Kids.',
      'Choose the Size system you already know: EU, US, UK, Foot length (cm) or Foot length (in).',
      'Type the size or foot length into Size.',
      'Read the large figure for that size restated in the chosen system.',
      'Check the rows for EU, US, UK, centimetres and inches to get the full conversion row.',
      'Switch the gender or system to see how the same foot length maps to the other scales.',
    ],
    example:
      'A men’s EU 42 gives a foot length of 26.7 cm (about 10.5 in), which converts to US 9.5 and UK 8.5. Switching to women and entering US 8 gives a 24.1 cm foot, EU 38.2 and UK 6. For kids, entering UK 11.5 gives US 12, EU 32.2 and a 20.1 cm foot length (7.92 in). The rows update on every keystroke.',
    tips: [
      'Measure your foot in the evening and add about 0.5 cm of room for thicker socks before converting.',
      'Brand charts differ by up to half a size, so use the row as a starting point rather than a guarantee.',
      'For kids, buy a little longer than the exact foot length because feet grow quickly.',
      'If a brand gives only EU sizes, convert from cm rather than from EU to avoid compounding the EU approximation.',
    ],
    privacy: [
      'The size and gender you select are used only in the browser and are never transmitted.',
      'No account, shop or affiliate lookup is involved and no data is stored between visits.',
      'Refreshing the page resets the converter to its example values.',
      'The conversion tables are plain formulas, so the tool keeps working offline once loaded.',
    ],
    faqs: [
      ['Why do men’s and women’s US sizes differ?', 'The US scale is offset by 1.5 sizes between the men’s and women’s charts, so the same foot length is a larger number on the women’s scale. The UK scale then offsets the two by another step, which is why UK women = US women − 2.'],
      ['How accurate is the EU conversion?', 'The tool uses the common approximation EU ≈ cm × 1.5 + 2. That matches the standard Paris point (2/3 cm) method rounded, but different brands round differently, so treat the EU value as a guide.'],
      ['What about kids’ UK sizes?', 'Kids’ UK is derived from US kids by subtracting 0.5, for example US 12 becomes UK 11.5.'],
      ['Why is my size shown with a decimal?', 'Foot lengths and the linear formulas rarely land on whole numbers, so each value is rounded for display to one decimal place; the full precision is kept while converting the rest of the row.'],
      ['Does it support half sizes exactly?', 'Yes, the formulas are linear so a half size converts naturally. Entering 42.5 in EU, for example, produces the corresponding US, UK and centimetre values.'],
    ],
  },

  'trip-budget-splitter': {
    intro:
      'This splitter takes a list of shared trip expenses — who paid, how much, and who shared it — and settles the group with the fewest possible payments. Each expense is divided equally among its participants, so the amount a person has already paid is compared with their share of every expense they joined: net = paid − share. People with a negative net owe money and people with a positive net are owed money. The matcher repeatedly pairs the largest debtor with the largest creditor, paying the smaller of the two balances each time, until every balance is zero. The result lists each person’s net balance and the exact transfers needed. Everything is calculated in your browser.',
    bullets: [
      'Enter one expense per line as “Payer, amount, participant; participant”.',
      'The payer can also be a participant in their own expense; repeat names exactly to match them.',
      'Each expense is split equally between the listed participants.',
      'Net = amount paid by the person − their total share of all expenses.',
      'Settlements pair the largest debtor with the largest creditor, which clears the group in the fewest transfers.',
    ],
    steps: [
      'In the Expenses box, type the first expense: the name of the payer, the amount, and the participants separated by semicolons.',
      'Add one expense per line for every shared cost of the trip.',
      'Check the Net rows: a plus sign means the person should receive money, a minus sign means they owe it.',
      'Read the large figure for the number of transfers needed to settle the whole group.',
      'Follow the Settlement rows to see exactly who pays whom and how much.',
      'Add or edit a line to recalculate immediately.',
    ],
    example:
      'For two expenses — “Ali, 120, Ali; Sara; Reza” and “Sara, 90, Ali; Sara; Reza” — the total is 210.00, so each of the three owes 70.00. Ali paid 120 and is owed +50.00, Sara paid 90 and is owed +20.00, and Reza paid nothing and owes -70.00. Greedy matching produces two transfers: Reza → Ali 50.00 and Reza → Sara 20.00. A less even example (“Ali, 100, Ali; Sara”, “Sara, 40, Ali; Sara; Reza”, “Reza, 20, Reza”) shows net balances +36.67, -23.33 and -13.33, settled by Sara → Ali 23.33 and Reza → Ali 13.33.',
    tips: [
      'Use short, consistent names, and keep the spelling identical in the payer and participant positions.',
      'Amounts are plain numbers with no currency symbol, so one trip can use any currency as long as all lines match.',
      'Decimals from uneven splits are shown rounded to two places; the net rows are computed at full precision, so tiny rounding differences can appear in the last digit.',
      'If someone opts out of one meal, simply leave their name off that line’s participant list.',
    ],
    privacy: [
      'Every expense line is parsed and settled inside your browser; no account or spreadsheet service is involved.',
      'The names and amounts you enter are never uploaded and nothing is stored between visits.',
      'Refreshing the page restores the default example expenses.',
      'The splitter works offline once the page is loaded.',
    ],
    faqs: [
      ['How do I list several participants for one expense?', 'Separate them with semicolons after the amount, for example “Ali, 120, Ali; Sara; Reza”. Commas also work after the amount as long as the payer and amount stay in the first two positions.'],
      ['How is the split divided?', 'Equally among the participants on that line. For a 120 expense shared by three people each share is 40. There is no weighted split option.'],
      ['Why are the settlements rounded but the nets do not add up to the cent?', 'Balances are calculated at full precision and only displayed rounded to two decimal places, so the displayed nets can differ from their exact sum by a cent. The transfers clear the exact balances.'],
      ['Does greedy matching always give the fewest transfers?', 'For the common case of one-to-many debts it produces the minimal set of payments, and it never produces more transfers than the number of people minus one. It prioritises the largest amounts at each step.'],
      ['What happens if a line is malformed?', 'The result is replaced by a message naming the line number and the fix, such as “Line 1: the amount must be a positive number.”'],
    ],
  },

  'jet-lag-planner': {
    intro:
      'This planner turns the time-zone difference between home and destination into a gradual adjustment schedule. It reads the UTC offset of both zones on the travel date, takes the signed difference (destination offset minus home offset), and splits it into daily steps of at most 1.5 hours: the number of preparation days is the shift in hours divided by 1.5, rounded up, so a 7.5-hour shift becomes five days of 1.5 hours. The plan also maps your usual home bedtime into destination local time, so you know which local hours to protect for sleep after arrival, and suggests light windows based on the direction of the shift — morning light when the destination is ahead of home, late-afternoon light when it is behind. Everything runs in your browser.',
    bullets: [
      'Time difference = destination UTC offset − home UTC offset, with a sign; positive means the destination is ahead.',
      'Days to adjust = ceil(|time difference| ÷ 1.5 h), and the daily shift is the difference divided evenly across those days.',
      'Shifting east means moving sleep and meals earlier each day; shifting west means moving them later.',
      'The local sleep window maps your home bedtime into destination time: local = home bedtime + time difference.',
      'Light windows point toward morning light for eastward travel and evening light for westward travel.',
    ],
    steps: [
      'Enter your Home time zone as an IANA name such as Asia/Tehran.',
      'Enter the Destination time zone, for example America/New_York.',
      'Set the Travel date so daylight-saving rules are read for the right time of year.',
      'Enter your usual Home bedtime and Sleep hours.',
      'Read the large figure for how many days before departure to start adjusting.',
      'Check the rows for the daily shift, the start date, the local sleep window and the light windows to seek or avoid.',
    ],
    example:
      'Flying from Asia/Tehran to America/New_York on 15 June 2027, the offsets are UTC+3:30 and UTC-4, so the time difference is -7 h 30 min. The planner returns 5 days before travel with a daily shift of 1.50 h later, starting on 2027-06-10. Your 23:00 home bedtime maps to 15:30 local, giving a sleep window of 15:30–23:30, and you should seek late-afternoon light (17:00–19:00) while avoiding early morning light. Going the other way, New York to Tokyo is a +13 h shift: 9 days before travel, 1.44 h earlier each day starting 2027-06-06, with a local sleep window of 12:00–20:00 and morning light to seek.',
    tips: [
      'Start the adjustment on a day when your schedule allows an earlier or later bedtime so the first step is easy.',
      'Keep your wake time consistent as you shift, and use the light window rather than naps to stay alert.',
      'If the shift is under half an hour the tool reports no jet lag to plan for.',
      'Re-run the plan for the exact travel date because offsets change at daylight-saving boundaries.',
    ],
    privacy: [
      'The time-zone offsets are read in your browser from the IANA database and no itinerary is shared with anyone.',
      'The home and destination zones, date and bedtime are never stored or transmitted.',
      'Reloading the page restores the example values.',
      'The planner works offline once loaded.',
    ],
    faqs: [
      ['Why 1.5 hours per day?', 'Circadian researchers usually recommend shifting sleep and light exposure by one to one and a half hours per day. The planner divides the whole shift evenly over ceil(|shift| ÷ 1.5) days, which keeps every step within that range.'],
      ['How is the sleep window calculated?', 'Your home bedtime is moved into destination time by adding the signed time difference. At 23:00 home with a -7 h 30 min shift, the local equivalent is 15:30, and adding eight hours of sleep gives 15:30–23:30.'],
      ['Which light window should I use?', 'When the destination is ahead (eastward travel) seek morning light from 07:00 to 09:00 and avoid evening light. When it is behind (westward travel) seek late-afternoon light from 17:00 to 19:00 and avoid early morning light.'],
      ['Why is the daily shift a decimal?', 'The shift is spread evenly across whole days, so 13 hours over 9 days gives 1.44 hours per day. Round the time to the nearest 10 or 15 minutes when applying it.'],
      ['Does this replace medical advice?', 'No. It is a general planning guide based on offset differences and typical circadian advice. Shift workers and people with sleep disorders should consult a professional.'],
    ],
  },

  'travel-cost-per-day': {
    intro:
      'This calculator totals the full cost of a trip from its building blocks and turns it into per-day figures that are easy to compare between destinations. Flights, accommodation per night, activities and other one-off costs are added to food and local transport, which are multiplied by nights and by the number of travellers. The plan leads with the total, then divides it two ways: by nights to get the cost of one night, and by nights × travellers to get the cost per person-day — the number to use when comparing a week in one city with a week somewhere else. All sums run entirely in your browser.',
    bullets: [
      'Total = flights + accommodation per night × nights + (food + local transport) per person per day × nights × travellers + activities.',
      'Cost per person-day = total ÷ (nights × travellers), which is the fairest comparison between trips of different lengths.',
      'Cost per night = total ÷ nights, including flights and one-off activities.',
      'Food and local transport are per-person rates; flights, accommodation and activities are group totals.',
      'Nights and travellers must be whole numbers of at least 1, and cost fields cannot be negative.',
    ],
    steps: [
      'Enter the total airfare for the group in Flights (total).',
      'Type the nightly room rate in Accommodation per night.',
      'Enter Food per day (per person) and Local transport per day (per person).',
      'Add one-off tours, tickets or fees in Activities (total).',
      'Set Nights and Travelers for the trip.',
      'Read the total and compare the Cost per person-day and Cost per night rows.',
    ],
    example:
      'With the defaults — 1,200 flights, 120 per night, 40 food and 15 transport per person per day, 300 activities, 7 nights and 2 travellers — accommodation comes to 840.00, food to 560.00 and transport to 210.00, for a total of 3,110.00. That is 222.14 per person-day, 444.29 per night and 1,555.00 per person. A cheaper five-night trip for three travellers (800 flights, 90 per night, 30 food, 10 transport, 150 activities) totals 2,000.00, which works out at 133.33 per person-day and 400.00 per night.',
    tips: [
      'Put city taxes and resort fees into Accommodation per night so the per-night figure reflects the true room cost.',
      'Use the per person-day figure when comparing destinations, and the per night figure when comparing hotels.',
      'Add an activities amount for tours and tickets you already know about, then re-run with a higher figure to stress-test the budget.',
      'Flights are a group total; divide your per-person ticket price by multiplying it by the number of travellers first.',
    ],
    privacy: [
      'All trip costs are calculated in your browser and are never uploaded or linked to a booking account.',
      'Nothing is stored, so refreshing the page restores the example values.',
      'No currency conversion is applied; the figures are plain numbers in whichever currency you enter.',
      'The calculator works offline once loaded.',
    ],
    faqs: [
      ['Why divide by nights rather than days?', 'Nights are the unit accommodation is sold in, and the prompt treats a trip of N nights as the cost base. Using nights × travellers gives a consistent per-person-day figure across trips of different lengths.'],
      ['Which inputs are per person and which are totals?', 'Flights, accommodation and activities are totals for the whole group. Food and local transport are per-person daily rates, which the calculator multiplies by nights and travellers.'],
      ['What if the trip has 8 days but 7 nights?', 'Enter 7 nights. The formula uses nights for every per-day figure, so a seven-night trip is priced as seven nights of food and transport.'],
      ['Can I use this for a one-way trip or a day trip?', 'Yes. Enter 1 night for a one-night trip, or put the day costs in Activities and set nights to 1 to compare day trips with the same formula.'],
      ['Does it include travel insurance or visa fees?', 'Not automatically — add them to Activities (total) or flights so they are included in the total.'],
    ],
  },

  'travel-money-calculator': {
    intro:
      'This calculator works out how much foreign currency you actually receive when spending through a travel card versus changing money at an exchange office. For the card it adds the percentage card fee, the exchange-rate markup and any fixed fee, subtracts them from the amount you convert, and multiplies what remains by the mid-market rate. The exchange office applies its own percentage fee. Because both routes deliver less than the mid-market rate, the tool reports the effective rate you really achieved — the foreign amount received divided by the home amount spent — the total extra cost in home currency and that cost as a percentage of the amount. A final comparison names the cheaper option and the savings. Everything runs in your browser.',
    bullets: [
      'Card total extra cost = amount × (card fee % + markup %) ÷ 100 + fixed fee.',
      'Exchange office cost = amount × exchange office fee % ÷ 100.',
      'Effective rate = foreign currency received ÷ home amount spent, so it always sits below the mid-market rate.',
      'Extra cost % expresses the total fees as a share of the amount you converted.',
      'The cheaper option and savings row compare the foreign amount received on each route.',
    ],
    steps: [
      'Enter the amount of home currency you want to spend in Amount to convert.',
      'Type the mid-market rate in Mid-market exchange rate, meaning foreign units per one home unit.',
      'Set Card fee (%) and Card rate markup (%) from your card’s terms, and any Card fixed fee per transaction.',
      'Enter the Exchange office fee (%) you would pay when changing cash.',
      'Read the large figure for the foreign amount a card would deliver and the effective rate below it.',
      'Check the two extra-cost rows and the Cheaper option row to decide which route to use.',
    ],
    example:
      'Converting 1,000 at a mid-market rate of 1.08 with a 2.5% card fee, 1.5% markup and a 3.00 fixed fee gives card fees of 43.00, so 957.00 is converted and you receive 1,033.56 at an effective rate of 1.0336 — 4.30% more cost than the mid-market rate. A 1% exchange office charges 10.00 and delivers 1,069.20 at an effective rate of 1.0692, so the exchange office is cheaper by 35.64 in foreign currency. A second example — 500 at 1.25 with a 1% card fee, no markup, no fixed fee and a 3% exchange fee — gives 618.75 on the card against 606.25 at the exchange office, making the card the cheaper option by 12.50.',
    tips: [
      'Always decline the “pay in your home currency” option at the terminal: its dynamic conversion is effectively a large hidden markup on top of the card fee.',
      'Add your bank’s non-sterling transaction fee and its exchange-rate markup together, because both reduce what you receive.',
      'For small amounts the fixed fee dominates, so split withdrawals into fewer, larger transactions if the exchange office charges per visit.',
      'Compare the effective rate rather than the advertised rate: the cheaper option is the one with the higher number here.',
    ],
    privacy: [
      'The amount, rate and fees are processed entirely in your browser and are never sent to a bank or comparison service.',
      'No card number, account or identity information is requested or stored.',
      'Refreshing the page resets the calculator to the example values.',
      'The calculator works offline once loaded, so you can check rates on the go without a connection.',
    ],
    faqs: [
      ['How is the card extra cost different from the exchange office cost?', 'The card route combines a percentage card fee, a percentage exchange-rate markup and a fixed fee per transaction. The exchange office route uses only the percentage commission you enter, with no fixed fee in this model. Both are shown as an amount and as a percentage of the amount converted.'],
      ['Why is the effective rate lower than the mid-market rate?', 'Fees and markup reduce the amount you convert before it is multiplied by the mid-market rate, so the foreign currency received per home unit spent is lower. Dividing the received amount by the spent amount gives the effective rate.'],
      ['Does the order of fee and markup matter?', 'This calculator treats both as percentages of the original amount and the fixed fee as a flat deduction, which is the common simplified model. Real card terms can differ slightly in the order they apply, so use your statement for exact figures.'],
      ['Which option is cheaper for small amounts?', 'The comparison row shows the cheaper route for the figures you enter. Fixed fees hurt small conversions more, so the exchange office often wins on small amounts even when its percentage fee is higher.'],
      ['Is this financial advice?', 'No. It is an arithmetic comparison based on the inputs you provide. Actual bank fees, exchange rates and card terms change, so check your agreement before relying on the result.'],
    ],
  },
};
