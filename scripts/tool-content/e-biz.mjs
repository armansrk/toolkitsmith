export default {
  'break-even-calculator': {
    intro:
      'This calculator answers the first question a pricing decision raises: how many units must you sell before you are no longer losing money? It divides fixed costs by the contribution margin per unit — the gap between the selling price and the variable cost of one unit. The result panel shows the break-even volume in units, and then converts it into break-even revenue by multiplying back by the price. Two extra figures make the answer usable: the contribution margin as a percentage of price, so you can compare products, and the margin of safety, which is how far actual sales sit above break-even, expressed as (actual units − break-even units) ÷ actual units. Everything runs in your browser and recalculates while you type, so you can try a price change and see the break-even point move instantly.',
    bullets: [
      'Break-even units = fixed costs ÷ (price per unit − variable cost per unit).',
      'Break-even revenue = break-even units × price, the sales value at which profit is zero.',
      'Margin of safety compares your actual sold units with the break-even volume and is left out when the actual field is empty.',
      'Profit at actual sales = (actual units − break-even units) × contribution margin per unit.',
      'A price at or below the variable cost is rejected with a message, because no volume can break even.',
    ],
    steps: [
      'Enter the costs that do not change with volume in Fixed costs — rent, salaries, software subscriptions.',
      'Type the selling Price per unit and the Variable cost per unit for the same product.',
      'Optionally enter the Actual units sold to unlock the margin of safety and the profit at that volume.',
      'Read the large figure for break-even units and compare it with your realistic monthly sales.',
      'Check Break-even revenue to see the sales value needed before profit starts.',
      'Change the price or variable cost one at a time; the panel updates after every keystroke.',
    ],
    example:
      'With fixed costs of 10,000, a price of 50 and a variable cost of 20 the contribution per unit is 30, which is 60.00% of the price. Break-even volume is 10,000 ÷ 30 = 333.33 units and break-even revenue is 16,666.67. Selling 1,500 units puts the margin of safety at 77.78% and the profit at actual sales at 35,000.00. If fixed costs rise to 20,000 while the price stays at 40 and the variable cost at 25, the contribution drops to 15, break-even climbs to 1,333.33 units and the margin of safety for 2,000 units falls to 33.33%.',
    tips: [
      'Count fixed costs per period (month, quarter, year) and keep the unit price and variable cost on the same period basis.',
      'Decide carefully which costs are truly fixed: a step cost such as an extra shift behaves like a variable cost once volume passes a threshold.',
      'Break-even units are shown to two decimals; a real order has to be a whole number, so round up.',
      'If the answer looks impossibly large, check whether you entered fixed costs as monthly and price per unit as annual or vice versa.',
    ],
    privacy: [
      'The cost, price and volume figures are processed entirely on your device; nothing runs in your browser through a server.',
      'No accounting integration or login is needed and no figures are sent anywhere.',
      'Closing the tab discards everything; the page does not save your numbers between visits.',
      'The page works offline once loaded, so it can be used on a laptop without a network connection.',
    ],
    faqs: [
      ['What happens if the price is lower than the variable cost?', 'The contribution margin per unit would be zero or negative, so no volume can ever cover fixed costs. The calculator stops and shows “Price must be higher than the variable cost per unit.” instead of returning a meaningless negative number.'],
      ['What does margin of safety mean?', 'It is the percentage of your actual sales that sits above break-even: (actual units − break-even units) ÷ actual units. A margin of safety of 77.78% on 1,500 units means sales could fall by 77.78% before the business starts making a loss.'],
      ['Why is break-even shown as 333.33 units?', 'The maths divides costs by the margin without rounding early, so the volume is a fractional number. In practice you cannot sell a third of a unit, so round up: 334 units covers the fixed costs.'],
      ['Does the calculator assume all units sell at the same price?', 'Yes. It uses one price and one variable cost per unit, which is typical for a single product line. For a multi-product business, run it once per product and add the fixed costs they share.'],
      ['Which currency does it use?', 'None — amounts are plain numbers with no currency symbol or conversion. Enter everything in one currency and the output is in the same currency.'],
    ],
  },

  'profit-loss-calculator': {
    intro:
      'This tool builds a compact income statement from five numbers: revenue, cost of goods sold, operating expenses, other income and a tax rate. It computes gross profit as revenue minus COGS, operating profit as gross profit minus operating expenses, pre-tax profit by adding other income, and net profit as pre-tax profit × (1 − tax rate). Each stage also gets a margin as a percentage of revenue, so you can see whether a drop in profit comes from production costs, overheads or tax. Tax is applied only when pre-tax profit is positive, which matches how a loss-making period is usually treated for planning purposes. Everything runs in your browser and the panel updates as you edit any field.',
    bullets: [
      'Gross profit = revenue − cost of goods sold, with the gross margin shown beside it.',
      'Operating profit subtracts operating expenses from gross profit; other income is added afterwards to reach pre-tax profit.',
      'Net profit = pre-tax profit × (1 − tax rate ÷ 100), with tax reported as its own row.',
      'Margins at each stage (gross, operating and net) are shown as percentages of revenue.',
      'When pre-tax profit is zero or negative no tax is charged, so the loss is not reduced further.',
    ],
    steps: [
      'Enter total sales for the period in Revenue.',
      'Type the direct cost of the goods or services you sold in Cost of goods sold.',
      'Add rent, salaries, marketing and other running costs in Operating expenses.',
      'Enter any interest, rental income or grants in Other income (optional); leave it blank for none.',
      'Set the effective tax rate in Tax rate (%) — use 0 if you want to see the pre-tax result.',
      'Read the large net profit figure, then check the stage rows to see where the money went.',
    ],
    example:
      'A business with revenue of 100,000, COGS of 40,000, operating expenses of 25,000, other income of 2,000 and a 20% tax rate ends with gross profit of 60,000.00 (60.00% gross margin), operating profit of 35,000.00 (35.00% operating margin) and pre-tax profit of 37,000.00. Tax comes to 7,400.00, leaving net profit of 29,600.00 and a 29.60% net margin. Doubling the revenue to 200,000 with 120,000 of COGS, 50,000 of expenses, 5,000 of other income and a 25% tax rate gives 26,250.00 of net profit on a 13.13% net margin.',
    tips: [
      'Keep COGS limited to costs that scale directly with sales; counting rent there exaggerates gross margin and distorts the operating picture.',
      'Compare margins period over period rather than absolute profits — a growing business can have shrinking margins.',
      'Use the tax rate that actually applies to your entity, or set it to zero to compare two scenarios fairly before tax.',
      'For a multi-year view, enter each year separately and note the trends in gross margin and operating expenses.',
    ],
    privacy: [
      'All five figures are calculated inside the page; nothing runs in your browser through an external service.',
      'No financial data is uploaded, logged or shared with an accountant or bank.',
      'Nothing is stored in cookies or local storage — reloading clears the form back to the defaults.',
      'Works offline after first load, which makes it safe to use for confidential budgets.',
    ],
    faqs: [
      ['Is tax charged when the business makes a loss?', 'No. The tax row applies the rate only to a positive pre-tax profit; when the pre-tax figure is zero or negative the tax is shown as 0.00 so a loss is not made worse.'],
      ['What is the difference between gross, operating and net profit?', 'Gross profit subtracts only the direct cost of goods sold from revenue. Operating profit also subtracts operating expenses. Net profit adds other income and then deducts tax. Each margin divides that profit by revenue.'],
      ['Where should one-off income go?', 'Put it in Other income. That leaves gross and operating profit clean and shows how much the item adds before tax. Leave the field blank when there is none.'],
      ['Why is the net profit lower than operating profit when other income is positive?', 'Because tax is applied to the combined pre-tax profit. Other income raises pre-tax profit and therefore increases the tax on that profit, although the net effect is still positive when the tax rate is below 100%.'],
      ['Can I use it for a personal budget or a project?', 'Yes. Any income-and-cost structure works: use Revenue for the income, COGS for direct costs, Operating expenses for ongoing costs and set the tax rate to whichever applies.'],
    ],
  },

  'quote-total-calculator': {
    intro:
      'This calculator turns a short list of quote or invoice lines into a single justified total. Each line holds a quantity and a unit price and is rounded to two decimals on its own, so the subtotal is the sum of rounded line amounts rather than a rounded sum. A percentage discount is taken from the subtotal first, tax is then charged on the discounted amount, and shipping is added last — the order in which most quotes are actually written. The panel lists every line in a table, then the subtotal, the discount amount, the taxable amount, the tax and the total. A print-ready summary box underneath repeats the whole calculation in plain text that you can copy to an email or download and print. Everything runs in your browser.',
    bullets: [
      'Line items are typed one per line as quantity × unit price, accepted with x, ×, *, a comma or a space.',
      'Each line total is rounded to two decimals before being added to the subtotal.',
      'The discount is applied to the subtotal, and tax is charged on the discounted amount — never on the pre-discount total.',
      'Shipping is added after tax, so it is not discounted and not taxed.',
      'Invalid lines are reported by line number instead of silently producing a wrong total.',
    ],
    steps: [
      'List each product or service in Line items, one per line, for example 3 x 49.99.',
      'Enter the Discount (%) you are offering; use 0 for no discount.',
      'Type the tax rate that applies in Tax (%).',
      'Add any Shipping amount; leave it at 0 if the quote is collected in person.',
      'Read the large total and check the rows for subtotal, discount, taxable amount and tax.',
      'Copy or download the print-ready summary box to send with the quote or attach to an invoice.',
    ],
    example:
      'A quote with three lines — 3 × 49.99 = 149.97, 2 × 19.50 = 39.00 and 1 × 129.00 = 129.00 — has a subtotal of 317.97. A 10% discount removes 31.80, leaving a taxable amount of 286.17. Tax at 8% adds 22.89 and shipping of 15.00 goes on last, so the printed total is 324.06. The same list with a 5% discount, 10% tax and no shipping comes to 261.25: subtotal 250.00, discount 12.50, tax 23.75.',
    tips: [
      'Write quantities and prices together on one line; anything that is not a number stops the calculation and tells you which line to fix.',
      'State clearly on the quote that the discount is applied before tax, so the customer sees why the tax is lower than on the list price.',
      'Use the print-ready summary as the audit trail when a client asks how the total was reached.',
      'Round your unit prices to market convention before entering them — the calculator rounds line totals, not the price you typed.',
    ],
    privacy: [
      'The item list, prices and rates are processed inside the page; nothing runs in your browser through a server.',
      'No client names, addresses or payment details are asked for, so the tool never holds anything sensitive.',
      'The summary exists only in the tab; reloading clears it and nothing is saved automatically.',
      'Works without a connection after the page has loaded, which makes it usable on site.',
    ],
    faqs: [
      ['Why is the subtotal different from my own multiplication?', 'Each line is rounded to two decimals individually and then summed. That matches how most invoicing systems and tax rules treat line items, so a line of 3 × 0.335 is 1.01, not 1.005 folded into the total.'],
      ['In what order does the calculator apply discount, tax and shipping?', 'Subtotal → discount takes a percentage off the subtotal → tax is charged on the discounted amount → shipping is added last. Shipping is therefore neither discounted nor taxed.'],
      ['What if one of my lines is wrong?', 'The result panel replaces the total with a message naming the line number, for example that line 2 should look like “3 x 49.99”. Fix that line and the total returns.'],
      ['Can I use it as an invoice total calculator?', 'Yes. Enter the invoice lines, discount, tax and any shipping, then copy the print-ready summary. It is a planning total, not a formal tax invoice.'],
      ['How do I print the summary?', 'Use the Copy or Download buttons on the print-ready summary box, paste into your email or word processor and print from there.'],
    ],
  },

  'employee-cost-calculator': {
    intro:
      'An employee costs more than their salary. This calculator builds the true annual cost of a hire from four numbers: the gross annual salary, the employer’s tax and insurance percentage, the annual cost of benefits and an overhead percentage. It adds the employer tax and insurance on top of salary, adds benefits as a fixed amount, and adds overhead as a percentage of salary for things like equipment, training, software seats and workspace. The annual figure is divided by 12 for a monthly cost and by 2,080 working hours for a true hourly cost, so you can compare a salaried hire with a contractor quote on equal terms. Everything runs in your browser and updates as you type.',
    bullets: [
      'Annual cost = salary × (1 + tax & insurance %) + benefits + salary × overhead %.',
      'Monthly cost is the annual figure divided by 12; the true hourly cost divides it by 2,080 working hours.',
      'Overhead is entered as a percentage of salary and shown as its own row so you can see what it adds.',
      'Cost as % of salary shows how much more than the headline salary the hire really costs.',
      'Salary must be above zero; percentages above 100% and negative benefits are rejected with a message.',
    ],
    steps: [
      'Enter the gross Annual salary you plan to pay.',
      'Add the employer-side taxes and insurance in Employer tax & insurance (%) — not the employee’s deductions.',
      'Type the yearly value of benefits in Annual benefits: health cover, pension contributions, allowances.',
      'Set Overhead (%) for the non-salary running cost of the role, such as equipment and training.',
      'Read the annual cost, then compare Monthly cost and True hourly cost with a contractor quote.',
      'Check Cost as % of salary for a quick sanity check on the total burden.',
    ],
    example:
      'A 60,000 salary with 18% employer tax and insurance adds 10,800.00, benefits of 5,000.00 add their full amount and 15% overhead adds 9,000.00, for a true annual cost of 84,800.00. That is 7,066.67 a month and 40.77 per working hour across 2,080 hours — 141.33% of the salary. A 90,000 salary with 10% tax and no benefits or overhead would cost 99,000.00 a year, 8,250.00 a month and 47.60 an hour.',
    tips: [
      'Use employer-side rates only. Employee income tax and social insurance come out of the salary, not on top of it.',
      'Put recurring per-seat software and equipment inside Overhead (%) and treat one-off signing costs separately.',
      'The 2,080-hour divisor assumes 40 paid hours a week for 52 weeks; if your team gets more holiday, use a higher divisor in your own head for comparison.',
      'Compare the true hourly cost with a freelance rate to see whether hiring or contracting is cheaper for the workload.',
    ],
    privacy: [
      'Salary and benefit figures stay in the page; nothing runs in your browser through a payroll service.',
      'No names, tax IDs or contract data are requested or uploaded.',
      'Nothing is saved between visits, so reloading returns the form to the example numbers.',
      'Works offline once loaded, which is useful when modelling confidential offers.',
    ],
    faqs: [
      ['What counts as employer tax and insurance?', 'Any mandated employer contribution: social security, payroll taxes, workers’ compensation, mandatory insurance and levies. Enter the combined rate as a percentage of gross salary for your country.'],
      ['Why is the hourly cost divided by 2,080?', '2,080 is 40 hours × 52 weeks, the standard paid-hours year used for planning. It includes paid holidays and sick days, so it reflects what the hour actually costs the employer.'],
      ['Is overhead the same as benefits?', 'No. Benefits are a fixed yearly amount you enter directly (health cover, pension), while overhead is a percentage of salary for the supporting costs of the role — equipment, software, training, workspace.'],
      ['Does the tool include the employee’s own taxes?', 'No. Only the employer’s side is modelled here. The employee’s income tax is withheld from the salary, so it does not change what the role costs the company.'],
      ['How do I model a part-time hire?', 'Enter the pro-rated annual salary and pro-rated benefits and overhead. The monthly and hourly figures will scale with the salary you enter.'],
    ],
  },

  'freelance-hourly-rate': {
    intro:
      'A freelance rate has to cover more than the money you want to take home. This calculator starts from the annual income you want, adds business expenses and taxes, and divides the total by the number of hours you can realistically bill in a year — billable hours per week multiplied by working weeks. That gives a base hourly rate. Dividing again by (1 − profit margin) leaves room for profit and for the unpaid work that every freelancer does: quoting, admin, learning and slow weeks. The result panel shows the target revenue, the billable hours, the base rate, the margin buffer per hour and the annual revenue the final rate would produce. Everything runs in your browser.',
    bullets: [
      'Rate = (desired annual income + business expenses + taxes) ÷ (billable hours per week × weeks per year) ÷ (1 − profit margin).',
      'Target revenue is the sum of income, expenses and taxes you need to earn in a year.',
      'The profit margin is applied as a division by (1 − margin), not a simple add-on, so 15% really is 15% of the final rate.',
      'Annual revenue at this rate shows what billing every planned hour at the suggested rate would bring in.',
      'A margin of 100% or more is rejected because dividing by zero or a negative number would be meaningless.',
    ],
    steps: [
      'Enter the take-home figure you want in Desired annual income.',
      'Add your yearly business costs in Annual business expenses — software, equipment, insurance, accounting.',
      'Enter the annual tax you expect to owe in Annual taxes.',
      'Be honest about Billable hours per week: only hours you can invoice, not hours spent working.',
      'Set Working weeks per year — 46 or 48 usually allows for holiday and quiet weeks.',
      'Choose a Profit margin (%) buffer and read the hourly rate, then test your actual rates against the annual revenue row.',
    ],
    example:
      'Wanting 60,000 of income, 12,000 of business expenses and 15,000 for taxes gives a target revenue of 87,000. At 25 billable hours a week for 46 weeks there are 1,150 billable hours, a base rate of 75.65, and after a 15% margin the suggested rate is 89.00. Billing every one of those hours at that rate would produce 102,352.94. Doubling the target to 120,000 over 20 hours a week for 40 weeks gives 800 billable hours, a base of 150.00 and, at a 20% margin, 187.50 per hour.',
    tips: [
      'Count only billable hours. Most freelancers can sell half to two thirds of their working time, so 20–30 hours a week is a realistic range.',
      'Revisit the rate whenever your expenses or tax rate change; a small rise in annual costs moves the hourly figure more than expected.',
      'A margin buffer protects you against slow months and unbilled admin time, so do not set it to zero.',
      'Round the suggested rate to a clean number and check that it still covers the annual target.',
    ],
    privacy: [
      'Your income goals, expenses and tax figures are calculated locally; nothing runs in your browser through an online service.',
      'No client names, invoices or financial accounts are involved or requested.',
      'Refreshing the page clears everything you entered; no history is kept.',
      'Works offline, so you can review your pricing on a train or in a café without a signal.',
    ],
    faqs: [
      ['Why divide by (1 − margin) instead of adding the margin to the rate?', 'Adding 15% to a base rate leaves only about 13% of the final price as margin. Dividing by (1 − 0.15) makes the margin exactly 15% of what the client pays, which is what a margin is normally understood to mean.'],
      ['Should taxes be entered as a percentage or an amount?', 'As an annual amount. The tool only asks for the total tax you expect to pay this year, because tax rules vary widely and depend on expenses and deductions.'],
      ['How many billable hours should I count?', 'Only hours you can invoice. Subtract quoting, admin, marketing, learning and holidays from your working time; many freelancers land between 20 and 30 billable hours a week.'],
      ['What does the annual revenue row tell me?', 'It multiplies the suggested rate by every planned billable hour. If it is far below your target revenue, you will need a higher rate or more billable hours.'],
      ['Can I use this for an agency or a team?', 'Yes. Enter the combined annual costs and the billable hours across the people who invoice clients; the result is a blended rate for the team.'],
    ],
  },

  'mrr-calculator': {
    intro:
      'Monthly recurring revenue is the backbone metric of any subscription business. This calculator first sums MRR across your plans: for each plan it multiplies the number of customers by the monthly price and adds the results. It then applies the four movements that change MRR in a month — new, expansion, contraction and churn — to show net new MRR and the ending MRR. On top of that it reports ARR (ending MRR × 12) and the churn rate (churned MRR ÷ starting MRR), which tells you how fast the base is leaking. Everything runs in your browser and recalculates as you type.',
    bullets: [
      'Starting MRR = Σ(customers × monthly plan price) across every line you list.',
      'Net new MRR = new + expansion − contraction − churn.',
      'Ending MRR = starting MRR + net new MRR, and ARR is ending MRR × 12.',
      'Churn rate = churned MRR ÷ starting MRR, shown so you can track revenue lost from the existing base.',
      'Plans are entered as name, customers, monthly price — one plan per line, in any order.',
    ],
    steps: [
      'List each plan on its own line in Plans as name, customers, monthly price, for example Starter, 40, 29.',
      'Enter this month’s New MRR from brand-new customers.',
      'Add Expansion MRR from upgrades and add-ons bought by existing customers.',
      'Enter Contraction MRR from downgrades and Churned MRR from cancellations.',
      'Read the starting MRR as the large figure, then check Net new MRR and Ending MRR below it.',
      'Use ARR and Churn rate to compare this month with previous months.',
    ],
    example:
      'Three plans — Starter with 40 customers at 29 (1,160.00), Pro with 18 at 99 (1,782.00) and Agency with 5 at 299 (1,495.00) — give a starting MRR of 4,437.00 across 63 customers. With 600.00 new, 350.00 expansion, 120.00 contraction and 480.00 churn, net new MRR is 350.00, ending MRR is 4,787.00, ARR is 57,444.00 and the churn rate is 10.82%. A simpler book of 100 customers at 10 and 50 at 25 starts at 2,250.00; with 200 new, 100 expansion, 50 contraction and 150 churned, ending MRR is 2,350.00 and churn is 6.67%.',
    tips: [
      'Use monthly prices only. An annual plan should be entered at its monthly equivalent so the sum stays comparable.',
      'Track churn rate alongside net growth: a fast-growing MRR can still hide a leaking customer base.',
      'Enter movements for the same month as the starting MRR so ending MRR matches your billing system at month end.',
      'Plan lines can be any product tier, region or segment — the calculator only cares about customer count and monthly price.',
    ],
    privacy: [
      'Plan counts, prices and movements are processed in the page itself; nothing runs in your browser through a server.',
      'No customer data, names or payment details are required — only aggregate figures.',
      'The form resets when you reload the page and nothing is stored in your browser.',
      'Works offline once loaded, so the numbers stay on your machine entirely.',
    ],
    faqs: [
      ['What counts as MRR?', 'Recurring subscription revenue normalised to a monthly figure. One-off setup fees, professional services and usage above the plan are excluded — only ongoing plan fees count.'],
      ['How is churn rate calculated here?', 'Churn rate is churned MRR divided by starting MRR, expressed as a percentage. It measures the share of the existing recurring revenue lost to cancellations this month.'],
      ['What is the difference between net new and expansion MRR?', 'New MRR is revenue from customers who were not paying before. Expansion MRR is additional revenue from existing customers who upgraded or added seats. Net new combines new and expansion minus contraction and churn.'],
      ['Should I enter an annual plan as 12 times its monthly price?', 'No. Enter the monthly equivalent in the monthly price field, and the ARR row will multiply the total MRR by 12. Entering an annual price directly would overstate MRR twelvefold.'],
      ['Can I leave a movement field at zero?', 'Yes. Set new, expansion, contraction or churn to 0 when nothing happened in that category; all four fields accept zero or more.'],
    ],
  },

  'business-days-calculator': {
    intro:
      'Deadlines rarely fall on calendar days — they fall on working days, and which days count depends on where you are. This calculator has two modes. In count mode it walks from a start date to an end date inclusive, skips the weekend set you choose (Saturday–Sunday or Friday–Saturday) and any holiday dates you list, and reports the number of business days together with calendar days, weekdays and weekend days. In add mode it starts from a date and moves forward the number of business days you ask for, giving you the resulting calendar date, its weekday and how many weekend and holiday days were skipped. Both modes run entirely in your browser and update instantly.',
    bullets: [
      'Count mode counts both the start and end dates and excludes weekends and listed holidays.',
      'Add mode starts after the start date, so adding 1 business day moves to the next working day.',
      'Weekend set is selectable: Saturday–Sunday for most countries, Friday–Saturday for the Gulf region.',
      'Holidays are typed as YYYY-MM-DD dates, separated by commas, spaces or new lines.',
      'A holiday that falls on a weekend is counted once, as a weekend day, so nothing is double-subtracted.',
    ],
    steps: [
      'Choose Count business days between dates or Add business days to a start date in Mode.',
      'Pick the Start date, and in count mode the End date as well.',
      'In add mode type how many business days to add.',
      'Select the Weekend that applies, Saturday & Sunday or Friday & Saturday.',
      'List any public or company holidays in Holidays (optional), one date per line.',
      'Read the large result, then check the breakdown rows for calendar days, weekends and holidays skipped.',
    ],
    example:
      'Counting from 2027-01-04 to 2027-01-15 with a Saturday–Sunday weekend and 2027-01-08 as a holiday gives 9 business days: 12 calendar days, 10 weekdays, 2 weekend days and 1 holiday skipped. Removing the holiday makes it 10 business days. In add mode, 5 business days after 2027-01-04 lands on 2027-01-12, a Tuesday — 8 calendar days later with 2 weekend days and 1 holiday skipped along the way.',
    tips: [
      'List every public holiday in the range, including company days, because only the dates you type are excluded.',
      'In add mode the start date itself is not counted, which matches the usual delivery promise of “within 5 business days”.',
      'Switch to Friday–Saturday for Gulf and some other regions; the count changes as soon as you do.',
      'Use count mode to check the lead time a supplier promised, then add mode to find the actual delivery date.',
    ],
    privacy: [
      'Date arithmetic happens entirely in the tab; nothing runs in your browser through a calendar service.',
      'The dates you choose are not tied to a calendar account and are not uploaded.',
      'Reloading the page resets the fields; nothing is saved to storage.',
      'Works offline after the first load, which makes it usable during a call with no connection.',
    ],
    faqs: [
      ['Are both the start and end dates included in count mode?', 'Yes. A start and end on the same working day gives 1 business day. If the range starts or ends on a weekend or holiday, that day is not counted as a business day.'],
      ['What does add mode do with the start date?', 'The start date is excluded: adding 1 business day moves to the next day that is not a weekend or holiday. That matches how “ships within N business days” is normally counted.'],
      ['How do I handle a Friday–Saturday weekend?', 'Select Friday & Saturday in the Weekend list. Friday and Saturday are then skipped and Sunday is a working day, which suits several Gulf countries.'],
      ['What if one of the holiday dates is invalid?', 'The panel reports the offending date and asks for YYYY-MM-DD format, so a typo cannot silently shift the count. Fix or remove the line and the result returns.'],
      ['Why is a holiday skipped only once?', 'The calculator checks weekends before holidays, so a holiday that falls on a Saturday or Sunday is already excluded as a weekend day and is not subtracted twice.'],
    ],
  },

  'roi-calculator': {
    intro:
      'Return on investment compares what you put in with what you got back. This calculator takes the investment cost, the total return and the number of months held, then reports net profit, ROI as (total return − investment cost) ÷ investment cost × 100, and the annualised ROI, which compounds the same return multiple over the holding period so projects of different lengths become comparable. It also shows the return multiple (total return ÷ cost) and, when you enter a monthly net gain, the payback period in months — how long the investment takes to earn back its cost. Everything runs in your browser and the panel recalculates as you edit.',
    bullets: [
      'ROI % = (total return − investment cost) ÷ investment cost × 100.',
      'Annualised ROI = (total return ÷ cost)^(12 ÷ months) − 1, shown as a percentage.',
      'Return multiple is total return divided by cost — 1.5× means you got back half as much again as you put in.',
      'Payback period = investment cost ÷ monthly net gain, omitted when the monthly field is empty.',
      'A return lower than the cost produces a negative ROI instead of an error.',
    ],
    steps: [
      'Enter what you paid in Investment cost.',
      'Type the total value you received back in Total return — the proceeds or end value, not just the profit.',
      'Set Months held to the time the money was tied up.',
      'Optionally enter a Monthly net gain to see the payback period in months.',
      'Read the ROI as the large figure, then compare it with the annualised ROI for a like-for-like rate.',
      'Try two scenarios by changing the cost or the return to see which holds up over time.',
    ],
    example:
      'Paying 10,000 for an investment that returns 15,000 after 24 months gives a net profit of 5,000.00, an ROI of 50.00% and an annualised ROI of 22.47% — the yearly rate that compounds to the same total. With a monthly net gain of 450 the payback period is 22.2 months. A losing position — 5,000 returned 4,000 after 12 months — reports -20.00% ROI and -20.00% annualised, while 20,000 growing to 50,000 over 36 months gives 150.00% ROI, 35.72% annualised and 22.2 months of payback at 900 a month.',
    tips: [
      'Put the total returned value in Total return, not the profit; entering the profit there understates ROI badly.',
      'Use annualised ROI to compare a two-year project with a five-year one — the plain ROI favours the longer term.',
      'Payback period ignores the time value of money, so treat it as a liquidity indicator rather than a measure of profitability.',
      'For a business purchase, include one-off setup costs in the investment cost so the payback figure is realistic.',
    ],
    privacy: [
      'Cost, return and holding-period figures are calculated locally; nothing runs in your browser through a financial service.',
      'No brokerage connection, account or personal details are involved.',
      'The form resets on reload and nothing is saved to cookies or storage.',
      'Works offline once loaded, which makes it safe for confidential deal numbers.',
    ],
    faqs: [
      ['What is the difference between ROI and annualised ROI?', 'ROI is the total percentage gain over the whole holding period. Annualised ROI compounds that gain to a one-year rate, so a 50% return over two years becomes about 22.47% a year and can be compared with other investments.'],
      ['Should Total return include the original cost?', 'Yes. Enter the full amount you received back, including the capital. For a 10,000 investment that returns 15,000, enter 15,000 and the calculator reports a 5,000.00 net profit.'],
      ['How is the payback period calculated?', 'Investment cost divided by the monthly net gain. A 10,000 cost with 450 a month of net gain takes 22.2 months to recover. Leave the field empty to hide the row.'],
      ['Is a negative ROI an error?', 'No. When the total return is below the cost the ROI goes negative and the annualised figure follows, which is the correct result for a loss-making investment.'],
      ['How do I compare two opportunities of different lengths?', 'Run each one with its own cost, return and months, then compare the annualised ROI. The plain ROI will always look better for the longer project even if its yearly rate is lower.'],
    ],
  },
};
