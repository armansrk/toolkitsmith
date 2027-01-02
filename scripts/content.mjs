/* ToolkitSmith editorial copy generator: per-tool and per-category unique-ish content. */
import { loadToolContent } from './tool-content/index.mjs';
import { USER_FAQS_A } from './tool-content/user-faqs-a.mjs';
import { USER_FAQS_B } from './tool-content/user-faqs-b.mjs';

const RICH_TOOL_CONTENT = await loadToolContent();
const USER_FAQS = { ...USER_FAQS_A, ...USER_FAQS_B };

export const CAT_COPY = {

  pdf: {
    verb: 'edit',
    unit: 'PDF files',
    intro: 'PDF is the format contracts, invoices and resumes arrive in — and the one format that is hardest to change without paid software. ToolkitSmith’s PDF tools open the file in your browser tab instead of a server, so you can change it right where it already sits on your disk.',
    steps: ['Choose your PDF file from your computer (or drag it into the box).', 'Pick the options you need — page ranges, order, rotation or quality.', 'Download the finished PDF. The original stays untouched on your device.'],
    tips: ['Keep a backup of the original file before making PDF edits. Page removal and reordering are not reversible.', 'Very large PDFs (50 MB+) may take a few seconds on older phones — keep the tab open until the progress bar ends.', 'If a PDF is password protected, unlock it first, then run the other PDF tools on the unlocked copy.'],
    cap: ['Pages are processed at their original resolution, so text stays sharp.', 'Up to hundreds of pages can be handled at once — the limit is your device’s memory, not a server quota.', 'Works offline once loaded: airplane mode will not stop you.']
  },
  image: {
    verb: 'prepare',
    unit: 'images',
    intro: 'Images are the heaviest part of most pages — and the easiest place to give away privacy or performance. These tools read the pixels directly in your browser with the Canvas API, so photos never have to leave your device.',
    steps: ['Drop an image (PNG, JPG, WebP or GIF) into the tool.', 'Adjust the settings — quality, dimensions, rotation or format.', 'Download the result and preview it side-by-side with the original.'],
    tips: ['For the web, aim for a target file size instead of a fixed quality slider: most product images look great under 150 KB.', 'WebP usually beats PNG for photos by 25–40% at the same visual quality.', 'Always check the output at 100% zoom after cropping or resizing to catch soft edges.'],
    cap: ['EXIF metadata (including GPS coordinates) is never uploaded anywhere.', 'Transparency is preserved where the output format supports it.', 'Batch-friendly: repeat the same action on several images without reloading.']
  },
  text: {
    verb: 'clean up',
    unit: 'text',
    intro: 'Text work is repetitive: counting, de-duplicating, changing case, pulling out numbers. Doing it in a one-off tool beats writing a throwaway script — and because the text is processed locally, passwords, drafts and private notes stay private.',
    steps: ['Paste or type your text into the left box.', 'Choose the option or transformation you need.', 'Copy the result from the right box — you can press the copy button to grab it in one click.'],
    tips: ['Work on a copy: keep the original text in a notes app until the output looks right.', 'For very large inputs (100k+ characters), trimming the text first makes the result easier to verify.', 'Use the character and word counters after cleanup to confirm nothing was lost.'],
    cap: ['Nothing is sent over the network — you can disconnect from the internet after the page loads.', 'Unicode, emoji and right-to-left text are handled as UTF-8.', 'The result can be copied, downloaded or edited further without losing formatting.']
  },
  dev: {
    verb: 'inspect',
    unit: 'developer tasks',
    intro: 'Small developer chores should not require installing a CLI or uploading a payload to a stranger’s server. These utilities run the same algorithms a library would — JSON parsing, hashing, encoding, regex — right in the tab, so they also work on an air-gapped machine.',
    steps: ['Paste your input — JSON, text, a URL, a token or a hash target.', 'Pick the format or option you need (indent size, encoding, algorithm).', 'Copy the result or download it as a file.'],
    tips: ['Double-check the input before hashing: a single whitespace change produces a completely different digest.', 'Use the byte/character counts shown next to the output to confirm nothing was truncated.', 'Keep a test vector handy when debugging — the same input should always give the same output offline.'],
    cap: ['Runs client-side, so secrets never leave your machine.', 'Deterministic: the same input always returns the same output.', 'Zero dependencies to install — the page is the tool.']
  },
  convert: {
    verb: 'convert',
    unit: 'units',
    intro: 'Unit conversions are simple arithmetic wrapped in a forgotten constant. Having every conversion factor in one place — with the formula shown — makes it easy to check the maths instead of trusting a black box.',
    steps: ['Enter the value you want to convert.', 'Choose the source unit and the target unit.', 'Read the converted value — the formula is shown underneath so you can verify it.'],
    tips: ['Watch for US and imperial units: a US gallon differs from an imperial gallon by about 20%.', 'Temperature conversions are not simple multiples — offset is applied after the scale factor.', 'When precision matters, round only at the end of a chain of calculations.'],
    cap: ['The exact factor is displayed with every result.', 'No rounding is applied to intermediate steps.', 'Works offline once the page is loaded.']
  },
  calc: {
    verb: 'calculate',
    unit: 'calculations',
    intro: 'Everyday maths — loans, percentages, tips, dates, BMI — is where people make the most expensive mistakes. A calculator that transparently shows the formula and each step lets you check the result rather than hope for it.',
    steps: ['Fill in the fields with your numbers.', 'The result updates as you type — the formula and a breakdown appear underneath.', 'Copy or note the result; adjust a field to explore scenarios.'],
    tips: ['For loans, check whether the rate is yearly and whether the term is in months or years.', 'Percentage changes are not reversible: +20% followed by −20% leaves you at 96% of where you started.', 'Use realistic rounding in money calculations but keep the unrounded value for later steps.'],
    cap: ['Formula and intermediate values are shown for every calculation.', 'Nothing is stored — refreshing clears the inputs.', 'Works offline.']
  },
  web: {
    verb: 'generate',
    unit: 'web assets',
    intro: 'SEO and web metadata are small pieces of text that decide how your page looks in search results, social cards and AI answers. These generators produce valid, copy-paste-ready snippets in the right order for the platforms that read them.',
    steps: ['Fill in the fields for your page or campaign.', 'Preview the generated snippet.', 'Copy it into your HTML head, robots.txt or campaign spreadsheet.'],
    tips: ['Keep meta descriptions under ~155 characters so search engines do not cut them mid-sentence.', 'One canonical URL per page — duplicates split ranking signals.', 'Test the output with a link preview tool after pasting it into the site.'],
    cap: ['Generates standards-compliant markup (Open Graph, Twitter cards, schema hints).', 'Escapes special characters for you.', 'Everything is generated locally.']
  },
  gen: {
    verb: 'create',
    unit: 'random data',
    intro: 'Passwords, UUIDs, QR codes and sample data need to be unpredictable or unique — not retrieved from a server. These generators use the browser’s cryptographic RNG, so the values are created on your device and never seen by anyone else.',
    steps: ['Choose the generator and set its options (length, type, quantity).', 'Generate — values appear instantly and can be regenerated with one click.', 'Copy or download what you need.'],
    tips: ['Longer beats complex: a 20-character passphrase is stronger and easier to remember than a short symbol soup.', 'Never reuse a generated password for two accounts.', 'Store passwords in a password manager — the generator cannot be reset.'],
    cap: ['Uses crypto.getRandomValues, not Math.random.', 'Nothing is logged or transmitted.', 'Works offline.']
  },
  finance: {
    verb: 'work out',
    unit: 'money decisions',
    intro: 'Money maths goes wrong in small, compounding ways: a fee counted twice, an annual rate used as a monthly one, profit shown before fees. These finance and crypto calculators spell out the formula, show every intermediate number and run entirely in your tab — so you can check the maths yourself before committing real money.',
    steps: ['Enter your amounts, rates and dates.', 'Adjust the options — fees, compounding frequency, entry and exit prices.', 'Read the headline figure and the breakdown below it, then test a second scenario.'],
    tips: ['Rates are annual unless the field says otherwise — a 12% yearly rate is 1% a month, not 12% a month.', 'Always include fees and taxes: on short trades they can be the difference between profit and loss.', 'These calculators are arithmetic, not financial advice; check the rules your broker or bank applies.'],
    cap: ['Every formula and intermediate value is printed so you can verify the result.', 'Nothing is stored or sent — your balances never leave the page.', 'Works offline once the page is loaded.']
  },
  health: {
    verb: 'estimate',
    unit: 'health numbers',
    intro: 'Health calculators are estimates, not diagnoses — but a good estimate with a visible formula is far better than a guess. These tools use the published equations (US Navy body fat, Tanaka max heart rate, Epley and Brzycki one-rep max) and print the numbers they used, so you can see exactly why a result came out the way it did.',
    steps: ['Enter your measurements in metric or imperial units.', 'Pick your age, sex and activity level where the formula needs them.', 'Read the main result and the breakdown, then check the note explaining what the range means.'],
    tips: ['BMI ignores muscle mass and body composition — use it as a rough screening number, not a verdict.', 'Consistency matters more than precision: measure at the same time of day, under the same conditions.', 'For medical decisions or symptoms, talk to a qualified clinician; these are general-population estimates.'],
    cap: ['Uses published, widely cited formulas with the inputs shown.', 'All data stays on your device — nothing is uploaded or logged.', 'Works offline.']
  },
  cooking: {
    verb: 'scale',
    unit: 'recipes and portions',
    intro: 'Kitchen maths is scaling, converting and timing — and it is the sort of arithmetic that goes wrong at 7 pm with flour on your hands. These cooking calculators rescale ingredient lists, convert cups to grams for real ingredients, translate oven temperatures and gas marks, and sort out pan sizes and coffee ratios without sending anything to a server.',
    steps: ['Enter your recipe amounts, tin size or oven temperature.', 'Choose the target servings, units or pan shape.', 'Read the converted value — and check the notes below for the assumptions used.'],
    tips: ['Weigh dry ingredients when you can: a cup of flour varies by 20% depending on how it is scooped.', 'When scaling, multiply all ingredients by the same factor but keep salt, yeast and spices closer to the original amount.', 'Fan (convection) ovens run about 20°C hotter than conventional — drop the temperature or shorten the time.'],
    cap: ['Ingredient densities (g per cup) come from standard reference tables and are listed on the page.', 'Nothing is uploaded; your recipes stay in the tab.', 'Works offline.']
  },
  home: {
    verb: 'plan',
    unit: 'home projects',
    intro: 'Paint, tiles, concrete and wallpaper are sold in fixed packs, so estimating too low means a second trip to the shop and estimating too high means money sitting in a garage. These calculators work out the area or volume from room measurements, add a waste allowance you choose, and round up to whole tins, boxes or bags.',
    steps: ['Measure your room, wall or slab and enter the dimensions.', 'Pick the product coverage or unit size from the options (or type your own).', 'Read the quantity needed, including the waste allowance and the rounded-up pack count.'],
    tips: ['Add 10% for tiles and 10–15% for complex layouts with diagonals and lots of cuts.', 'Paint coverage on the tin is usually for one coat at ideal conditions — multiply by the number of coats and subtract doors and windows.', 'Round every estimate up to the next full pack; leftovers of the same batch are useful for touch-ups.'],
    cap: ['Shows the area, the waste allowance and the pack count separately so you can check each step.', 'Works in metric and imperial units where relevant.', 'No uploads, no account, works offline.']
  },
  travel: {
    verb: 'plan',
    unit: 'trips',
    intro: 'Travel maths is mostly arithmetic with a time zone in the middle: a flight that lands "before" it took off, a meeting that is 3 am for one attendee, a shared bill split five ways, a pocket of foreign cash. These tools handle the offsets, the splits and the per-day costs in your browser, with the calculation shown.',
    steps: ['Pick your cities or time zones, or enter the local departure and arrival times.', 'Add the amounts, people or budget lines your trip uses.', 'Read the result and the breakdown — the offset or exchange rate used is listed underneath.'],
    tips: ['Cross-check a flight arrival by subtracting the offset difference from the elapsed time; a day lost or gained is the usual sign of a slipped date line.', 'When splitting a trip bill, settle in the fewest transfers rather than sending money back and forth.', 'For exchange costs, compare the effective rate after fees against the rate you started with.'],
    cap: ['Time zone offsets come from your browser’s own IANA database via the Intl API.', 'All calculations stay on your device; nothing is sent to a server.', 'Works offline.']
  },
  elec: {
    verb: 'calculate',
    unit: 'resistors, wires and boards',
    intro: 'Electronics maths is small arithmetic with real smoke potential: a resistor band read backwards, an LED without a current-limiting resistor, a trace too thin for the current it carries. These calculators apply the standard formulas (Ohm’s law, E-series rounding, AWG, IPC-2221) and print the steps so you can check a value before you solder it.',
    steps: ['Choose the calculator and enter the two known values, or the colour bands or part code.', 'Pick the tolerance, E-series or copper weight where the tool needs one.', 'Read the result, the nearest standard part value and the power or current derived from it.'],
    tips: ['Round to the next common resistor value and re-check the current with the real resistance, not the ideal one.', 'Keep at least 20% margin on power ratings, and remember a resistor’s rating drops as ambient temperature rises.', 'Double-check band order: read from the end with the gap, or from the gold or silver band.'],
    cap: ['Uses standard published formulas and E-series tables, with the intermediate numbers shown.', 'No uploads, no accounts — every value stays in your browser.', 'Works offline.']
  },
  biz: {
    verb: 'model',
    unit: 'prices and plans',
    intro: 'Business numbers get used by other people — an invoice, a quote, a payroll budget — so the arithmetic has to hold up when someone checks the total. These tools cover break-even, profit and loss, quotes and invoices, the true cost of an employee, freelance rates, MRR and business days, with each step of the sum laid out.',
    steps: ['Enter your revenue, costs or rates in the units you actually use.', 'Choose the tax, discount or period options that apply.', 'Read the headline figure, then the breakdown that produced it.'],
    tips: ['Break-even volume is fixed costs divided by contribution margin per unit — if the answer looks impossible, check which costs you entered as fixed.', 'Apply discounts before tax, and state on the quote which one you did.', 'For rates and salaries, work from annual figures and divide by the real billable hours, not the calendar ones.'],
    cap: ['Formulas and intermediate numbers are shown so each total can be checked by hand.', 'Numbers stay on your device; nothing is stored or transmitted.', 'No sign-up, works offline.']
  }
};

const pick = (arr, i) => arr[i % arr.length];

export function toolCopy(tool, cat) {
  const c = CAT_COPY[cat.id] || { verb: 'calculate', unit: 'numbers', intro: 'Everyday estimates are easier when the formula is visible. These tools run inside your browser and show the steps behind each answer.', steps: ['Enter your values.'], tips: ['Check your units before typing a number.'], cap: ['Shows the inputs and intermediate values behind each result.'] };
  const rich = RICH_TOOL_CONTENT[tool.slug];
  if (rich) {
    return {
      intro: rich.intro,
      bullets: rich.bullets,
      steps: rich.steps,
      tips: rich.tips,
      faqs: [...rich.faqs, ...(USER_FAQS[tool.slug] || [])],
      example: rich.example,
      privacy: rich.privacy,
      catIntro: c.intro
    };
  }
  const kw = (tool.keywords || '').split(',').map((s) => s.trim()).filter(Boolean);
  const kwList = kw.length ? kw : [tool.title.toLowerCase()];
  const kwSentence = kwList.slice(0, 3).join(kwList.length > 1 ? ', ' : '');
  const index = (tool.slug || '').split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const isFile = ['pdf', 'image'].includes(cat.id);

  const kwNote = kwList.length > 1 ? ` It is also searched for as ${kwSentence}.` : '';
  const intro = `${tool.title} is a free browser-based tool from ToolkitSmith. ${tool.desc}${kwNote} It runs inside the current tab, so there is nothing to install and no account to create — open the page and the tool is ready. ${pick(c.cap, index)}`;

  const bullets = [
    `Works on desktop, tablet and phone — no app, install or account required.`,
    `People also search for it as ${kwSentence}, so it covers the same job under different names.`,
    pick(c.cap, index)
  ];

  const steps = c.steps.map((s) => s.replace('your PDF file', 'your file'));

  const tips = [pick(c.tips, index), pick(c.tips, index + 1)];

  const faqs = [
    [`Is ${tool.title} really free?`, `Yes. ${tool.title} is free with no sign-up, no watermark and no daily limit. Optional ads keep ToolkitSmith running.`],
    [`Does ${tool.title} upload my ${isFile ? 'file' : 'data'}?`, `No. ${tool.title} runs entirely in your browser, so your ${isFile ? 'files' : 'input'} never leaves your device.`],
    [`Can I use ${tool.title} offline?`, `Yes. After the first load the page is cached by the service worker and keeps working without an internet connection.`],
    [`What is ${tool.title} used for?`, `${tool.desc} It is handy for ${c.verb} ${c.unit} quickly without installing software.`],
    [`Is there a limit on ${tool.title}?`, `No artificial limit — the practical ceiling is your device’s memory. Very large inputs may take a moment on older phones.`]
  ];

  return { intro, bullets, steps, tips, faqs: [...faqs, ...(USER_FAQS[tool.slug] || [])], catIntro: c.intro };
}

export function categoryFaqs(cat, count, total, catCount) {
  return [
    [`Are these ${cat.name.toLowerCase()} really free?`, `Yes — every tool in ${cat.name} is free, with no sign-up, no watermark and no limits.`],
    [`Do ${cat.name.toLowerCase()} upload my files?`, `No. Every tool runs inside your browser with JavaScript, so files and text never leave your device.`],
    [`Do these tools work offline?`, `Yes. Install ToolkitSmith as a PWA and the cached tools keep working without internet.`],
    [`How many ${cat.name.toLowerCase()} are there?`, `There are ${count} tools in this category, and the whole ToolkitSmith collection has ${total} tools across ${catCount} categories.`],
    [`Which ${cat.name.replace(/s$/, '')} should I start with?`, `Pick the most popular tool at the top of the list — or use search to jump straight to the task you need.`]
  ];
}
