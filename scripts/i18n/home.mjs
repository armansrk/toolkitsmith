/* Homepage template shared by the English homepage (identical markup to the original static
   page, plus hreflang + language switcher + real counts) and the nine localized homepages. */
import { EN, pagePath, PRIORITY_TOOLS } from './locales.mjs';
import { esc, jsonLd, icon, BRAND_ICON, SEARCH_ICON, fill } from './shared.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { languageSwitcher, switcherTargets, hreflangTags } from './switcher.mjs';

const HOME_JS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../assets/js');
const DATA_SCRIPTS = fs.readdirSync(HOME_JS_DIR).filter((f) => /^data-.*\.js$/.test(f)).sort();
const EXTRA_NAV = { finance: 'Finance', health: 'Health', cooking: 'Cooking', home: 'Home', travel: 'Travel', elec: 'Electronics', biz: 'Business' };
const CORE_NAV_IDS = ['pdf', 'image', 'text', 'dev', 'calc'];
const LOCALIZED_CAT_IDS = ['pdf', 'image', 'text', 'dev', 'convert', 'calc', 'web', 'gen'];

/* The four guide cards on the homepage keep their editorial homepage wording (English only,
   guides are not localized); the link points at the English guide page. */
export const HOME_GUIDE_CARDS = [
  { slug: 'compress-images-without-losing-quality', title: 'Compress images without losing quality', desc: 'Formats, quality settings and how to check the result in 2026.' },
  { slug: 'merge-pdf-files-free', title: 'Merge PDF files for free', desc: 'Combine PDFs privately, without uploading a single byte.' },
  { slug: 'word-count-and-readability-guide', title: 'Word count and readability', desc: 'Which count matters where — essays, meta tags and social limits.' },
  { slug: 'seo-meta-tags-checklist', title: 'The SEO meta tags checklist', desc: 'Everything a page needs in its head to get found and clicked.' }
];

function homeSiteGraph({ site, strings, lang, toolCount }) {
  const home = lang.code === 'en' ? `${site}/` : `${site}/${lang.code}/`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', '@id': `${site}/#organization`, name: 'ToolkitSmith', url: `${site}/`,
        logo: { '@type': 'ImageObject', url: `${site}/assets/icon.svg` },
        description: fill(strings.ui.orgDescription, { n: toolCount })
      },
      {
        '@type': 'WebSite', '@id': `${home}#website`, name: 'ToolkitSmith', url: home,
        inLanguage: lang.htmlLang,
        publisher: { '@id': `${site}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${home}?q={search_term_string}` },
          'query-input': 'required name=search_term_string'
        }
      }
    ]
  };
}

/* Static catalog for localized homepages: indexable without JavaScript, searchable by app.js. */
function staticCatalog({ strings, tools, categories, lang }) {
  const prefix = `/${lang.code}`;
  return categories.map((cat) => {
    const list = tools.filter((t) => t.cat === cat.id);
    const catCopy = strings.categories[cat.id];
    const cards = list.map((tool) => {
      const localized = PRIORITY_TOOLS.includes(tool.slug);
      const t = localized ? strings.tools[tool.slug] : null;
      const title = t ? t.title : tool.title;
      const desc = t ? t.desc : tool.desc;
      const href = localized ? `${prefix}/tools/${tool.slug}/` : `/tools/${tool.slug}/`;
      const haystack = [title, desc, tool.title, tool.desc, tool.keywords, catCopy.name, cat.name].join(' ').toLowerCase();
      return `<a class="tn-card" href="${href}" data-cat="${tool.cat}" data-search="${esc(haystack)}">
        <span class="tn-card-icon">${icon(cat.icon)}</span>
        <span class="tn-card-body"><strong>${esc(title)}</strong><small>${esc(desc)}</small></span>
        <span class="tn-card-arrow" aria-hidden="true">→</span>
      </a>`;
    }).join('');
    return `<section class="tn-cat" id="cat-${cat.id}" data-cat="${cat.id}">
          <div class="tn-cat-head">
            <span class="tn-cat-icon">${icon(cat.icon)}</span>
            <div><h2>${esc(catCopy.name)} <span class="tn-cat-count">${list.length}</span></h2><p>${esc(catCopy.blurb)}</p></div>
          </div>
          <div class="tn-grid">${cards}</div>
        </section>`;
  }).join('');
}

export function renderHome({ lang = EN, strings, tools, categories, GUIDES, site }) {
  const code = lang.code;
  const localized = code !== 'en';
  const p = localized ? `/${code}/` : '';        // locale-prefixed page links
  const r = localized ? '/' : '';                 // root-absolute links to English-only pages
  const a = localized ? '/' : '';                 // asset prefix
  const ui = strings.ui;
  const H = strings.home;
  const n = tools.length;
  const c = categories.length;
  const g = GUIDES.length;
  const canonical = `${site}${pagePath(code, 'home')}`;
  const vars = { n, c };
  const title = fill(H.title, vars);
  const description = fill(H.description, vars);
  const ogTitle = fill(H.ogTitle, vars);
  const ogDescription = fill(H.ogDescription, vars);
  const imageAlt = fill(H.imageAlt, vars);
  const prefix = localized ? `/${code}` : '';
  const toolLabel = (slug) => {
    const base = tools.find((t) => t.slug === slug);
    return localized && PRIORITY_TOOLS.includes(slug) ? strings.tools[slug].title : (base ? base.title : slug);
  };
  const toolHref = (slug) => (localized && PRIORITY_TOOLS.includes(slug) ? `${prefix}/tools/${slug}/` : `${r}tools/${slug}/`);
  const switcher = languageSwitcher({
    lang, ui, targets: switcherTargets({ kind: 'home', slug: '', enPath: '/' })
  });
  const catalogCountAll = fill(H.catalogCountAll, { n, c });
  const catalogHtml = localized ? staticCatalog({ strings, tools, categories, lang }) : '';
  const demoTool = tools.some((t) => t.slug === 'case-converter') ? 'case-converter' : 'word-counter';

  return `<!doctype html>
<html lang="${lang.htmlLang}"${localized ? ` dir="${lang.dir}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="google-site-verification" content="google3e927c3ee128cf56">
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${canonical}">
${hreflangTags(site, 'home')}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(ogTitle)}">
<meta property="og:description" content="${esc(ogDescription)}">
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:site_name" content="ToolkitSmith">
<meta property="og:locale" content="${lang.ogLocale}">
<meta property="og:image" content="${site}/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:title" content="${esc(ogTitle)}">
<meta name="twitter:description" content="${esc(ogDescription)}">
<meta name="twitter:image" content="${site}/assets/og-image.png">
<meta name="theme-color" content="#ECEFE8">
<link rel="icon" href="${a}assets/icon.svg" type="image/svg+xml">
<link rel="manifest" href="${a}manifest.webmanifest">
${localized ? '' : '<link rel="alternate" type="text/markdown" href="/llms.txt">\n'}<link rel="stylesheet" href="${a}assets/styles.css">
<link rel="stylesheet" href="${a}assets/theme-v2.css">
${jsonLd(homeSiteGraph({ site, strings, lang, toolCount: n }))}
</head>
<body data-page="home"${localized ? ` data-base="/" data-count-all="${esc(catalogCountAll)}" data-count-match="${esc(H.catalogCountMatch)}"` : ''}>
<a class="wb-skip" href="#main">${esc(ui.skipToContent)}</a>
<div class="wb-grid" aria-hidden="true"></div>

<header class="tn-header">
  <div class="tn-wrap tn-header-in">
    <a class="tn-brand" href="${localized ? '/' : './'}"><span class="tn-brand-mark">${BRAND_ICON}</span>ToolkitSmith</a>
    <nav class="tn-nav" aria-label="${esc(ui.navAria)}">
      ${categories.filter((cat) => CORE_NAV_IDS.includes(cat.id) || (!localized && EXTRA_NAV[cat.id])).map((cat) => { const label = ui.nav[cat.id] || EXTRA_NAV[cat.id] || cat.name; return `<a href="${p}categories/${cat.slug}/">${esc(label)}</a>`; }).join('')}<a href="${r}guides/">${esc(ui.nav.guides)}</a>
    </nav>
    <div class="tn-header-actions">
      <a class="tn-icon-btn" href="#tools" aria-label="${esc(ui.allTools)}">${SEARCH_ICON}</a>
      <button class="tn-icon-btn" type="button" data-theme-toggle aria-label="${esc(ui.toggleTheme)}"${localized ? ` data-label-dark="${esc(ui.themeDark)}" data-label-light="${esc(ui.themeLight)}"` : ''}></button>
      ${switcher}
      <button class="tn-install-btn" type="button" data-install hidden>${esc(ui.installApp)}</button>
    </div>
  </div>
</header>

<main id="main">
  <!-- ============================ HERO ============================ -->
  <section class="wb-hero">
    <div class="tn-wrap wb-hero-in">
      <div class="wb-hero-copy">
        <p class="wb-kicker"><i></i>${esc(fill(H.kicker, vars))}</p>
        <h1 class="wb-title">
          <span class="ln"><span>${esc(H.headline[0])}</span></span>
          <span class="ln"><span>${esc(H.headline[1])}</span></span>
          <span class="ln"><span><em>${esc(H.headline[2])}</em></span></span>
        </h1>
        <p class="wb-sub">${esc(H.subtitle)}</p>
        <div class="tn-searchbar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input id="tool-search" name="q" autocomplete="off" type="search" placeholder="${esc(fill(H.searchPlaceholder, vars))}" aria-label="${esc(H.searchAria)}">
        </div>
        <div class="tn-chip-row" id="category-chips">
          <a class="tn-chip" data-filter="pdf" href="#cat-pdf">${esc(H.chips.pdf)}</a>
          <a class="tn-chip" data-filter="image" href="#cat-image">${esc(H.chips.image)}</a>
          <a class="tn-chip" data-filter="text" href="#cat-text">${esc(H.chips.text)}</a>
          <a class="tn-chip" data-filter="dev" href="#cat-dev">${esc(H.chips.dev)}</a>
          <a class="tn-chip" data-filter="convert" href="#cat-convert">${esc(H.chips.convert)}</a>
          <a class="tn-chip" data-filter="calc" href="#cat-calc">${esc(H.chips.calc)}</a>
          <a class="tn-chip" data-filter="gen" href="#cat-gen">${esc(H.chips.gen)}</a>
        </div>
        <div class="wb-stats">
          <div class="wb-stat"><b>${n}</b><span>${esc(H.stats[0])}</span></div>
          <div class="wb-stat"><b>0</b><span>${esc(H.stats[1])}</span></div>
          <div class="wb-stat"><b>100%</b><span>${esc(H.stats[2])}</span></div>
        </div>
      </div>

      <div class="wb-stage">
        <div class="wb-frame" data-demo>
          <div class="wb-demo-head">
            <span class="wb-demo-kicker">Live demo · runs in your browser</span>
            <a class="wb-demo-link" href="${p}tools/${demoTool}/">Open full tool →</a>
          </div>
          <div class="wb-demo-modes" role="group" aria-label="Conversion mode">
            <button class="wb-demo-mode" type="button" data-mode="upper" aria-pressed="true">UPPERCASE</button>
            <button class="wb-demo-mode" type="button" data-mode="lower" aria-pressed="false">lowercase</button>
            <button class="wb-demo-mode" type="button" data-mode="base64" aria-pressed="false">Base64</button>
          </div>
          <label class="wb-demo-label" for="wb-demo-input">Type anything — the output updates as you type</label>
          <textarea id="wb-demo-input" class="wb-demo-input" rows="2" spellcheck="false" autocomplete="off" maxlength="300">hello from ToolkitSmith</textarea>
          <div class="wb-demo-out">
            <div class="wb-demo-out-top">
              <span class="wb-demo-label">Output</span>
              <button class="tn-btn ghost wb-demo-copy" type="button" data-demo-copy>Copy</button>
            </div>
            <output id="wb-demo-output" class="wb-demo-output" for="wb-demo-input" aria-live="polite">HELLO FROM TOOLKITSMITH</output>
          </div>
          <p class="wb-demo-note">No upload, no sign-up — every ToolkitSmith tool works the same way.</p>
        </div>
      </div>
    </div>

    <div class="wb-marquee" aria-hidden="true">
      <div class="wb-marquee-track" id="wb-marquee"></div>
    </div>
  </section>

  <!-- ============================ CATEGORIES ============================ -->
  <section class="wb-sec" id="categories">
    <div class="tn-wrap">
      <div class="wb-sec-head">
        <div>
          <span class="tn-pill">${esc(H.categoriesPill)}</span>
          <h2>${esc(H.categoriesHeading[0])}<br>${esc(H.categoriesHeading[1])}</h2>
        </div>
        <p>${esc(H.categoriesSub)}</p>
      </div>
      <div class="wb-cats">
        ${categories.map((cat, i) => {
          const catCopy = strings.categories[cat.id];
          const count = tools.filter((t) => t.cat === cat.id).length;
          const slug = { pdf: 'pdf-tools', image: 'image-tools', text: 'text-tools', dev: 'developer-tools', convert: 'unit-converters', calc: 'calculators', web: 'web-seo-tools', gen: 'generators' }[cat.id];
          return `<a class="wb-cat" href="${p}categories/${slug}/"><span class="wb-cat-num">${String(i + 1).padStart(2, '0')}</span><span class="wb-cat-name">${esc(catCopy.name)}</span><span class="wb-cat-desc">${esc(H.categoryTiles[cat.id])}</span><span class="wb-cat-count">${esc(fill(H.categoryCount, { n: count }))}</span><span class="wb-cat-arrow" aria-hidden="true">→</span></a>`;
        }).join('\n        ')}
      </div>
    </div>
  </section>

  <!-- ============================ PRIVACY BAND ============================ -->
  <section class="tn-wrap">
    <div class="wb-privacy">
      <div>
        <span class="tn-pill">${esc(H.privacyPill)}</span>
        <h2>${esc(H.privacyHeading[0])}<br>${esc(H.privacyHeading[1])}</h2>
        <p>${esc(H.privacyBody)}</p>
        <div class="wb-privacy-points">
          <div><b>0 B</b><span>${esc(H.privacyPoints[0])}</span></div>
          <div><b>${n}</b><span>${esc(H.privacyPoints[1])}</span></div>
          <div><b>0</b><span>${esc(H.privacyPoints[2])}</span></div>
        </div>
      </div>
      <div class="wb-privacy-art">
        <img src="${a}assets/img/privacy-art.svg" alt="${esc(H.privacyArtAlt)}" width="560" height="560" loading="lazy" decoding="async">
      </div>
    </div>
  </section>

  <!-- ============================ CATALOG ============================ -->
  <section class="tn-section" id="tools">
    <div class="tn-wrap">
      <div class="wb-sec-head">
        <div>
          <span class="tn-pill">${esc(H.catalogPill)}</span>
          <h2>${esc(H.catalogHeading)}</h2>
        </div>
        <p id="search-count">${localized ? esc(catalogCountAll) : ''}</p>
      </div>
      <div id="catalog">${catalogHtml}</div>
      <div id="no-results" class="tn-empty-state" hidden>${esc(H.catalogNoResults)}</div>
    </div>
  </section>

  <!-- ============================ GUIDES ============================ -->
  <section class="wb-sec" id="guides">
    <div class="tn-wrap">
      <div class="wb-sec-head">
        <div>
          <span class="tn-pill">${esc(H.guidesPill)}</span>
          <h2>${esc(H.guidesHeading)}</h2>
        </div>
        <p><a class="tn-btn secondary" href="${r}guides/">${esc(fill(H.guidesCta, { n: g }))}</a></p>
      </div>
      <div class="tn-grid">
        ${HOME_GUIDE_CARDS.map((x) => `<a class="tn-card" href="${r}guides/${x.slug}/"><span class="tn-card-body"><strong>${esc(x.title)}</strong><small>${esc(x.desc)}</small></span><span class="tn-card-arrow" aria-hidden="true">→</span></a>`).join('\n        ')}
      </div>
    </div>
  </section>

  <!-- ============================ CTA ============================ -->
  <section class="wb-sec" id="closing">
    <div class="tn-wrap">
      <div class="wb-privacy" style="grid-template-columns:1fr;text-align:center;place-items:center">
        <div>
          <span class="tn-pill">${esc(H.ctaPill)}</span>
          <h2 style="margin-inline:auto">${esc(H.ctaHeading)}</h2>
          <p style="margin-inline:auto">${esc(fill(H.ctaBody, vars))}</p>
          <a class="tn-btn primary tn-btn-lg" href="#tools">${esc(H.ctaButton)}</a>
        </div>
      </div>
    </div>
  </section>

  <div class="tn-wrap">
    <div class="tn-ad" data-ad="footer"></div>
    <div class="tn-offers" hidden></div>
  </div>
</main>

<footer class="tn-footer">
  <div class="tn-wrap">
    <div class="tn-footer-grid">
      <div>
        <a class="tn-brand" href="${localized ? '/' : './'}"><span class="tn-brand-mark">${BRAND_ICON}</span>ToolkitSmith</a>
        <p>${esc(fill(H.footerTagline, { n }))}</p>
      </div>
      <div><h3>${esc(ui.footerPopular)}</h3><a href="${toolHref('merge-pdf')}">${esc(toolLabel('merge-pdf'))}</a><a href="${toolHref('compress-image')}">${esc(toolLabel('compress-image'))}</a><a href="${toolHref('word-counter')}">${esc(toolLabel('word-counter'))}</a><a href="${toolHref('qr-code-generator')}">${esc(toolLabel('qr-code-generator'))}</a></div>
      <div><h3>${esc(ui.footerCategories)}</h3>${(localized ? categories.filter((cat) => LOCALIZED_CAT_IDS.includes(cat.id)) : categories).map((cat) => `<a href="${p}categories/${cat.slug}/">${esc(strings.categories[cat.id].name)}</a>`).join('')}</div>
      <div><h3>${esc(ui.footerSite)}</h3><a href="${r}guides/">${esc(ui.footerGuides)}</a><a href="${p}tools/">${esc(ui.footerAllTools)}</a><a href="${r}about/">${esc(ui.footerAbout)}</a><a href="${r}contact/">${esc(ui.footerContact)}</a><a href="${r}privacy/">${esc(ui.footerPrivacy)}</a><a href="${r}terms/">${esc(ui.footerTerms)}</a><a href="#tools">${esc(ui.allTools)}</a></div>
    </div>
    <div class="tn-footer-bottom"><span>© <span id="year">2026</span> ToolkitSmith</span><span>${esc(ui.footerBottom)}</span></div>
  </div>
</footer>

<script src="${a}assets/js/tools-data.js" defer></script>\n${localized ? '' : DATA_SCRIPTS.map((f) => `<script src="${a}assets/js/${f}" defer></script>`).join('\n')}
<script src="${a}assets/js/core.js" defer></script>
<script src="${a}assets/js/config.js" defer></script>
<script src="${a}assets/js/app.js" defer></script>
<script src="${a}assets/js/consent.js" defer></script>
<script src="${a}assets/js/home-motion.js" defer></script>
</body>
</html>
`;
}
