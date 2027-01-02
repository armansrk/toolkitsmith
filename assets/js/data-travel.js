(function (global) {
  const data = global.ToolkitSmithData;
  if (!data) return;
  const T = (slug, title, cat, engine, params, desc, keywords) => ({ slug, title, cat, engine, params: params || {}, desc, keywords: keywords || '' });
  data.categories.push({
    id: 'travel',
    slug: 'travel-tools',
    name: 'Travel Tools',
    icon: 'travel',
    blurb: 'Plan trips across time zones and budgets without spreadsheets.'
  });
  data.tools.push(
    T('time-zone-meeting-planner', 'Time Zone Meeting Planner', 'travel', 'timeZoneMeetingPlanner', {},
      'Find the best meeting hour across several IANA time zones by ranking every UTC hour on the chosen date. Working hours are highlighted and the top slots are listed. Runs in your browser.',
      'time zone meeting planner, meeting scheduler, world clock, time zone converter'),
    T('flight-duration-calculator', 'Flight Duration Calculator', 'travel', 'flightDurationCalculator', {},
      'Work out the real flight duration from local departure and arrival times in two time zones, with day change and clock difference shown. Runs in your browser.',
      'flight duration calculator, flight time, time zone difference, jet lag, travel time'),
    T('shoe-size-converter', 'Shoe Size Converter', 'travel', 'shoeSizeConverter', {},
      'Convert shoe sizes between EU, US, UK, centimetres and inches for men, women and kids, and see the full conversion row including foot length. Runs in your browser.',
      'shoe size converter, eu to us shoe size, uk shoe size, kids shoe size, foot length'),
    T('trip-budget-splitter', 'Trip Budget Splitter', 'travel', 'tripBudgetSplitter', {},
      'Split shared trip expenses between friends, work out each person’s net balance and settle the group with the fewest payments. Runs in your browser.',
      'trip budget splitter, expense splitter, shared expenses, settle up, travel budget'),
    T('jet-lag-planner', 'Jet Lag Planner', 'travel', 'jetLagPlanner', {},
      'Plan a gradual jet lag adjustment from the time-zone shift: days before travel, daily shift, a local sleep window and light exposure windows. Runs in your browser.',
      'jet lag planner, jet lag calculator, time zone shift, sleep schedule, travel circadian'),
    T('travel-cost-per-day', 'Travel Cost Per Day Calculator', 'travel', 'travelCostPerDay', {},
      'Add up flights, accommodation, food, transport and activities to get the total trip cost, cost per night and cost per person-day. Runs in your browser.',
      'travel cost per day calculator, trip cost calculator, cost per night, travel budget, holiday cost'),
    T('travel-money-calculator', 'Travel Money Calculator', 'travel', 'travelMoneyCalculator', {},
      'Compare a travel card and an exchange office after percentage fees, exchange-rate markup and fixed fees, with the effective rate and total extra cost. Runs in your browser.',
      'travel money calculator, travel card fees, exchange rate markup, currency conversion fee, exchange office')
  );
})(typeof window !== 'undefined' ? window : globalThis);
