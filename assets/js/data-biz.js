(function (global) {
  const data = global.ToolkitSmithData;
  if (!data) return;
  const T = (slug, title, cat, engine, params, desc, keywords) => ({ slug, title, cat, engine, params: params || {}, desc, keywords: keywords || '' });
  data.categories.push({
    id: 'biz',
    slug: 'business-tools',
    name: 'Business Tools',
    icon: 'biz',
    blurb: 'Pricing, profit and planning calculators for small businesses and freelancers.'
  });
  data.tools.push(
    T('break-even-calculator', 'Break-Even Calculator', 'biz', 'breakEvenCalculator', {},
      'Find break-even units and revenue from fixed costs, price and variable cost, with contribution margin and margin of safety. Runs in your browser.',
      'break even calculator, break even point, contribution margin, margin of safety, fixed costs'),
    T('profit-loss-calculator', 'Profit & Loss Calculator', 'biz', 'profitLossCalculator', {},
      'Turn revenue, COGS, operating expenses, other income and a tax rate into gross, operating, pre-tax and net profit with margins. Runs in your browser.',
      'profit and loss calculator, net profit, gross margin, operating profit, income statement'),
    T('quote-total-calculator', 'Quote Total Calculator', 'biz', 'quoteTotalCalculator', {},
      'Add line items, apply a discount before tax, charge tax on the discounted subtotal, add shipping and get a print-ready quote summary. Runs in your browser.',
      'quote total calculator, invoice calculator, discount before tax, line items, quote summary'),
    T('employee-cost-calculator', 'Employee Cost Calculator', 'biz', 'employeeCostCalculator', {},
      'See the true annual, monthly and hourly cost of an employee from salary, employer tax and insurance, benefits and overhead. Runs in your browser.',
      'employee cost calculator, true cost of employee, employer taxes, payroll cost, hourly cost'),
    T('freelance-hourly-rate', 'Freelance Hourly Rate Calculator', 'biz', 'freelanceRateCalculator', {},
      'Work out the hourly rate that covers your income goal, business expenses, taxes and profit margin over real billable hours. Runs in your browser.',
      'freelance hourly rate calculator, freelance rate, billable hours, contractor rate, profit margin'),
    T('mrr-calculator', 'MRR Calculator', 'biz', 'mrrCalculator', {},
      'Calculate monthly recurring revenue from your plans, add new, expansion, contraction and churn to see net new MRR, ARR and churn rate. Runs in your browser.',
      'mrr calculator, monthly recurring revenue, arr, net new mrr, churn rate, saas metrics'),
    T('business-days-calculator', 'Business Days Calculator', 'biz', 'businessDaysCalculator', {},
      'Count business days between two dates or add a number of working days, skipping your weekend set and any holidays you list. Runs in your browser.',
      'business days calculator, working days calculator, add business days, weekend friday saturday, holidays'),
    T('roi-calculator', 'ROI Calculator', 'biz', 'roiCalculator', {},
      'Calculate return on investment, annualised ROI, return multiple and payback months from cost, return and holding period. Runs in your browser.',
      'roi calculator, return on investment, annualised roi, payback period, investment return')
  );
})(typeof window !== 'undefined' ? window : globalThis);
