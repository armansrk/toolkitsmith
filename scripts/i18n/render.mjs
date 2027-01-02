/* Localized page renderer: writes /<code>/… pages for every declared locale.
   Localized pages use root-absolute URLs (/assets/…, /sw.js, /<code>/…), carry self-referencing
   canonicals, hreflang alternates, localized JSON-LD, header, footer and language switcher.
   Strings come from the locale bundle with English fallback for anything not translated yet. */
import fs from 'node:fs';
import path from 'node:path';
import { EN, LOCALES, ALL_LANGS, CAT_SLUG, PRIORITY_TOOLS } from './locales.mjs';
import { esc, jsonLd, icon, BRAND_ICON, SEARCH_ICON, CHECK_ICON, fill } from './shared.mjs';
import { languageSwitcher, switcherTargets, hreflangTags } from './switcher.mjs';
import { loadAllLocales } from './load.mjs';
import { renderHome } from './home.mjs';

const POPULAR_SLUGS = ['merge-pdf', 'compress-image', 'word-counter', 'qr-code-generator', 'password-generator', 'json-formatter'];

const isPriority = (slug) => PRIORITY_TOOLS.includes(slug);

function locSiteGraph({ site, lang, strings, toolCount }) {
  const home = `${site}/${lang.code}/`;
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
        publisher: { '@id': `${site}/#organization` }
      }
    ]
  };
}

function locHead({ site, lang, strings, title, description, canonical, kind, slug, extraJsonLd = [], type = 'website', toolCount }) {
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="google-site-verification" content="google3e927c3ee128cf56">
<link rel="canonical" href="${canonical}">
${hreflangTags(site, kind, slug)}
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="ToolkitSmith">
<meta property="og:locale" content="${lang.ogLocale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site}/assets/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${site}/assets/og-image.png">
<meta name="theme-color" content="#ECEFE8">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/assets/styles.css">
<link rel="stylesheet" href="/assets/theme-v2.css">
${[locSiteGraph({ site, lang, strings, toolCount }), ...extraJsonLd].map(jsonLd).join('\n')}`;
}

function locHeader({ lang, strings, kind, slug }) {
  const ui = strings.ui;
  const p = `/${lang.code}/`;
  const switcher = languageSwitcher({ lang, ui, targets: switcherTargets({ kind, slug, enPath: '/' }) });
  return `<a class="wb-skip" href="#main">${esc(ui.skipToContent)}</a>
<header class="tn-header">
  <div class="tn-wrap tn-header-in">
    <a class="tn-brand" href="${p}"><span class="tn-brand-mark">${BRAND_ICON}</span>ToolkitSmith</a>
    <nav class="tn-nav" aria-label="${esc(ui.navAria)}">
      <a href="${p}categories/pdf-tools/">${esc(ui.nav.pdf)}</a><a href="${p}categories/image-tools/">${esc(ui.nav.image)}</a><a href="${p}categories/text-tools/">${esc(ui.nav.text)}</a><a href="${p}categories/developer-tools/">${esc(ui.nav.dev)}</a><a href="${p}categories/calculators/">${esc(ui.nav.calc)}</a><a href="/guides/">${esc(ui.nav.guides)}</a>
    </nav>
    <div class="tn-header-actions">
      <a class="tn-icon-btn" href="${p}#tools" aria-label="${esc(ui.allTools)}">${SEARCH_ICON}</a>
      <button class="tn-icon-btn" type="button" data-theme-toggle aria-label="${esc(ui.toggleTheme)}" data-label-dark="${esc(ui.themeDark)}" data-label-light="${esc(ui.themeLight)}"></button>
      ${switcher}
      <button class="tn-install-btn" type="button" data-install hidden>${esc(ui.installApp)}</button>
    </div>
  </div>
</header>`;
}

function locFooter({ lang, strings, categories }) {
  const ui = strings.ui;
  const p = `/${lang.code}/`;
  return `<footer class="tn-footer">
  <div class="tn-wrap">
    <div class="tn-footer-grid">
      <div>
        <a class="tn-brand" href="${p}"><span class="tn-brand-mark">${BRAND_ICON}</span>ToolkitSmith</a>
        <p>${esc(fill(ui.footerTagline, { n: categories.total }))}</p>
      </div>
      <div><h3>${esc(ui.footerPopular)}</h3><a href="${p}tools/merge-pdf/">${esc(strings.tools['merge-pdf'].title)}</a><a href="${p}tools/compress-image/">${esc(strings.tools['compress-image'].title)}</a><a href="${p}tools/word-counter/">${esc(strings.tools['word-counter'].title)}</a><a href="${p}tools/qr-code-generator/">${esc(strings.tools['qr-code-generator'].title)}</a></div>
      <div><h3>${esc(ui.footerCategories)}</h3>${categories.list.slice(0, 6).map((c) => `<a href="${p}categories/${CAT_SLUG[c.id]}/">${esc(strings.categories[c.id].name)}</a>`).join('')}</div>
      <div><h3>${esc(ui.footerSite)}</h3><a href="/guides/">${esc(ui.footerGuides)}</a><a href="${p}tools/">${esc(ui.footerAllTools)}</a><a href="/about/">${esc(ui.footerAbout)}</a><a href="/contact/">${esc(ui.footerContact)}</a><a href="/privacy/">${esc(ui.footerPrivacy)}</a><a href="/terms/">${esc(ui.footerTerms)}</a></div>
    </div>
    <div class="tn-footer-bottom"><span>© <span id="year">2026</span> ToolkitSmith</span><span>${esc(ui.footerBottom)}</span></div>
  </div>
</footer>
<script src="/assets/js/consent.js" defer></script>`;
}

/* Tool card: localized title/desc + localized URL for the 30 priority tools, English otherwise. */
function toolCard({ lang, strings, tool, cat, toolByName }) {
  const t = isPriority(tool.slug) ? strings.tools[tool.slug] : null;
  const title = t ? t.title : (tool.toolTitle || tool.title);
  const desc = t ? t.desc : tool.desc;
  const href = isPriority(tool.slug) ? `/${lang.code}/tools/${tool.slug}/` : `/tools/${tool.slug}/`;
  return `<a class="tn-card" href="${href}"><span class="tn-card-icon">${icon(cat.icon)}</span><span class="tn-card-body"><strong>${esc(title)}</strong><small>${esc(desc)}</small></span><span class="tn-card-arrow" aria-hidden="true">→</span></a>`;
}

function guideCard(guide, catById) {
  return `<a class="tn-card" href="/guides/${guide.slug}/"><span class="tn-card-icon">${icon(catById[guide.cat].icon)}</span><span class="tn-card-body"><strong>${esc(guide.title)}</strong><small>${esc(guide.description)}</small></span><span class="tn-card-arrow" aria-hidden="true">→</span></a>`;
}

function guidesSection(strings, list, catById) {
  if (!list.length) return '';
  return `<section class="tn-panel">
        <h2>${esc(strings.ui.guidesHeading)}</h2>
        <div class="tn-grid">${list.map((g) => guideCard(g, catById)).join('')}</div>
      </section>`;
}

function shareBox(strings, url, text) {
  const ui = strings.ui;
  const u = encodeURIComponent(url), t = encodeURIComponent(text);
  return `<div class="tn-side-links tn-share">
        <strong>${esc(ui.shareHeading)}</strong>
        <div class="tn-share-row">
          <a href="https://twitter.com/intent/tweet?url=${u}&text=${t}" target="_blank" rel="noopener nofollow" aria-label="${esc(ui.shareOn.x)}">X</a>
          <a href="https://api.whatsapp.com/send?text=${t}%20${u}" target="_blank" rel="noopener nofollow" aria-label="${esc(ui.shareOn.whatsapp)}">WhatsApp</a>
          <a href="https://t.me/share/url?url=${u}&text=${t}" target="_blank" rel="noopener nofollow" aria-label="${esc(ui.shareOn.telegram)}">Telegram</a>
          <a href="https://www.linkedin.com/sharing/share-offsite/?url=${u}" target="_blank" rel="noopener nofollow" aria-label="${esc(ui.shareOn.linkedin)}">LinkedIn</a>
          <a href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener nofollow" aria-label="${esc(ui.shareOn.facebook)}">Facebook</a>
        </div>
      </div>`;
}

/* ============================ LOCALIZED TOOL PAGE ============================ */
function locToolPage(ctx) {
  const { site, lang, strings, tool, cat, catById, tools, GUIDES, toolCount } = ctx;
  const ui = strings.ui;
  const copy = strings.tools[tool.slug];
  const catCopy = strings.categories[cat.id];
  const title = copy.title;
  const desc = copy.desc;
  const catSlug = CAT_SLUG[cat.id];
  const p = `/${lang.code}/`;
  const url = `${site}/${lang.code}/tools/${tool.slug}/`;
  const faqs = copy.faqs;
  const steps = copy.steps;
  const toolGuides = GUIDES.filter((g) => g.tools.includes(tool.slug));
  const guide = toolGuides[0];
  const related = tools.filter((t) => t.cat === tool.cat && t.slug !== tool.slug).slice(0, 6);
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: title, description: desc, url,
      applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web browser',
      browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, inLanguage: lang.htmlLang,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@type': 'Organization', name: 'ToolkitSmith', url: `${site}/` }
    },
    {
      '@context': 'https://schema.org', '@type': 'HowTo', name: fill(ui.howToUse, { title }),
      inLanguage: lang.htmlLang,
      step: steps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text }))
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang.htmlLang,
      mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: ui.home, item: `${site}/${lang.code}/` },
        { '@type': 'ListItem', position: 2, name: catCopy.name, item: `${site}/${lang.code}/categories/${catSlug}/` },
        { '@type': 'ListItem', position: 3, name: title, item: url }
      ]
    }
  ];

  return `<!doctype html>
<html lang="${lang.htmlLang}" dir="${lang.dir}">
<head>
${locHead({ site, lang, strings, title: fill(ui.toolTitle, { title }), description: desc, canonical: url, kind: 'tool', slug: tool.slug, extraJsonLd: ld, toolCount })}
</head>
<body data-page="tool" data-base="/">
${locHeader({ lang, strings, kind: 'tool', slug: tool.slug })}
<main id="main" class="tn-wrap tn-tool-page">
  <nav class="tn-breadcrumb" aria-label="${esc(ui.breadcrumbAria)}">
    <a href="${p}">${esc(ui.home)}</a><span>/</span><a href="${p}categories/${catSlug}/">${esc(catCopy.name)}</a><span>/</span><span>${esc(title)}</span>
  </nav>
  <header class="tn-tool-head">
    <span class="tn-pill">${esc(catCopy.name)}</span>
    <h1>${esc(title)}</h1>
    <p class="tn-lead">${esc(desc)}</p>
  </header>
  <section class="tn-tool-card" aria-label="${esc(title)}">
    <div id="tool-mount" data-tool="${tool.slug}"></div>
  </section>
  <div class="tn-trustrow">
    ${ui.trust.map((label) => `<span>${CHECK_ICON}${esc(label)}</span>`).join('\n    ')}
  </div>
  <div class="tn-ad" data-ad="inline"></div>
  <div class="tn-content">
    <div class="tn-main">
      <section class="tn-panel">
        <h2>${esc(fill(ui.whatIs, { title }))}</h2>
        <p>${esc(copy.intro)}</p>
        <ul>
          ${copy.bullets.map((b) => `<li>${esc(b)}</li>`).join('\n          ')}
        </ul>
      </section>
      <section class="tn-panel">
        <h2>${esc(fill(ui.howToUse, { title }))}</h2>
        <ol>
          ${steps.map((s) => `<li>${esc(s)}</li>`).join('\n          ')}
        </ol>
      </section>${copy.example ? `
      <section class="tn-panel">
        <h2>${esc(fill(ui.exampleHeading, { title }))}</h2>
        <p>${esc(copy.example)}</p>
      </section>` : ''}
      <section class="tn-panel">
        <h2>${esc(fill(ui.tipsHeading, { title }))}</h2>
        <ul>
          ${copy.tips.map((t) => `<li>${esc(t)}</li>`).join('\n          ')}
        </ul>
        <p>${esc(catCopy.intro)}</p>
        ${guide ? `<p><a class="tn-btn secondary" href="/guides/${guide.slug}/">${esc(fill(ui.readGuide, { title: guide.title }))} →</a></p>` : ''}
      </section>${copy.privacy && copy.privacy.length ? `
      <section class="tn-panel">
        <h2>${esc(fill(ui.privacyHeading, { title }))}</h2>
        <ul>
          ${copy.privacy.map((t) => `<li>${esc(t)}</li>`).join('\n          ')}
        </ul>
      </section>` : ''}
      <section class="tn-panel tn-faq">
        <h2>${esc(fill(ui.faqHeading, { title }))}</h2>
        ${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n        ')}
      </section>
      ${guidesSection(strings, toolGuides, catById)}
      <section class="tn-panel">
        <h2>${esc(fill(ui.relatedCategory, { category: catCopy.name.toLowerCase() }))}</h2>
        <div class="tn-grid" id="related-tools">${related.map((t) => toolCard({ lang, strings, tool: t, cat })).join('')}</div>
        <p style="margin-top:16px"><a class="tn-btn secondary" href="${p}categories/${catSlug}/">${esc(fill(ui.browseAllCategory, { category: catCopy.name }))} →</a></p>
      </section>
    </div>
    <aside class="tn-side">
      <div class="tn-ad" data-ad="sidebar"></div>
      <div class="tn-side-links">
        <strong>${esc(ui.popularTools)}</strong>
        ${POPULAR_SLUGS.map((s) => `<a href="${p}tools/${s}/">${esc(strings.tools[s].title)}</a>`).join('')}
      </div>
      ${shareBox(strings, url, fill(ui.shareText, { title }))}
    </aside>
  </div>
</main>
${locFooter({ lang, strings, categories: { list: ctx.categories, total: toolCount } })}
<script src="/assets/js/tools-data.js"></script>
<script src="/assets/js/data-biz.js"></script>
<script src="/assets/js/data-cooking.js"></script>
<script src="/assets/js/data-elec.js"></script>
<script src="/assets/js/data-finance.js"></script>
<script src="/assets/js/data-health.js"></script>
<script src="/assets/js/data-home.js"></script>
<script src="/assets/js/data-travel.js"></script>
<script src="/assets/js/core.js"></script>
<script src="/assets/js/engines-calc.js"></script>
<script src="/assets/js/engines-chart.js"></script>
<script src="/assets/js/engines-biz.js"></script>
<script src="/assets/js/engines-cooking.js"></script>
<script src="/assets/js/engines-elec.js"></script>
<script src="/assets/js/engines-dev.js"></script>
<script src="/assets/js/engines-file.js"></script>
<script src="/assets/js/engines-finance.js"></script>
<script src="/assets/js/engines-health.js"></script>
<script src="/assets/js/engines-home.js"></script>
<script src="/assets/js/engines-travel.js"></script>
<script src="/assets/js/engines-text.js"></script>
<script src="/assets/js/engines-webgen.js"></script>
<script src="/assets/js/config.js"></script>
<script src="/assets/js/app.js"></script>
</body>
</html>
`;
}

/* ============================ LOCALIZED CATEGORY HUB ============================ */
function locCategoryPage(ctx) {
  const { site, lang, strings, cat, catById, tools, categories, GUIDES, toolCount } = ctx;
  const ui = strings.ui;
  const catCopy = strings.categories[cat.id];
  const list = tools.filter((t) => t.cat === cat.id);
  const slug = CAT_SLUG[cat.id];
  const p = `/${lang.code}/`;
  const url = `${site}/${lang.code}/categories/${slug}/`;
  const title = fill(ui.categoryTitle, { name: catCopy.name, n: list.length });
  const desc = fill(ui.categoryMetaDesc, { blurb: catCopy.blurb, n: list.length, nameLower: catCopy.name.toLowerCase() });
  const faqs = catCopy.faqs;
  const catGuides = GUIDES.filter((g) => g.cat === cat.id);
  const others = categories.filter((c) => c.id !== cat.id);
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, url,
      inLanguage: lang.htmlLang,
      mainEntity: {
        '@type': 'ItemList', numberOfItems: list.length,
        itemListElement: list.map((t, i) => ({
          '@type': 'ListItem', position: i + 1,
          name: isPriority(t.slug) ? strings.tools[t.slug].title : t.title,
          url: isPriority(t.slug) ? `${site}/${lang.code}/tools/${t.slug}/` : `${site}/tools/${t.slug}/`
        }))
      }
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: ui.home, item: `${site}/${lang.code}/` },
        { '@type': 'ListItem', position: 2, name: catCopy.name, item: url }
      ]
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang.htmlLang,
      mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
    }
  ];

  return `<!doctype html>
<html lang="${lang.htmlLang}" dir="${lang.dir}">
<head>
${locHead({ site, lang, strings, title, description: desc, canonical: url, kind: 'category', slug: cat.id, extraJsonLd: ld, toolCount })}
</head>
<body data-page="category" data-base="/">
${locHeader({ lang, strings, kind: 'category', slug: cat.id })}
<main id="main" class="tn-wrap tn-tool-page">
  <nav class="tn-breadcrumb" aria-label="${esc(ui.breadcrumbAria)}">
    <a href="${p}">${esc(ui.home)}</a><span>/</span><span>${esc(catCopy.name)}</span>
  </nav>
  <header class="tn-tool-head">
    <span class="tn-pill">${esc(fill(ui.freeToolsPill, { n: list.length }))}</span>
    <h1>${esc(catCopy.name)}</h1>
    <p class="tn-lead">${esc(fill(ui.categoryLead, { blurb: catCopy.blurb }))}</p>
  </header>
  <img class="tn-cat-banner" src="/assets/img/cat-${cat.id}.svg" alt="${esc(fill(ui.categoryBannerAlt, { name: catCopy.name }))}" width="1200" height="420" decoding="async">
  <div class="tn-ad" data-ad="top"></div>
  <div class="tn-grid">
    ${list.map((t) => toolCard({ lang, strings, tool: t, cat })).join('\n    ')}
  </div>
  <div class="tn-ad" data-ad="inline"></div>
  <div class="tn-content" style="grid-template-columns:1fr;max-width:840px">
    <div class="tn-main">
      <section class="tn-panel tn-faq">
        <h2>${esc(fill(ui.categoryFaqHeading, { name: catCopy.name }))}</h2>
        ${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n        ')}
      </section>
      ${guidesSection(strings, catGuides, catById)}
      <section class="tn-panel">
        <h2>${esc(ui.otherCategories)}</h2>
        <div class="tn-grid">
          ${others.map((c) => `<a class="tn-card" href="${p}categories/${CAT_SLUG[c.id]}/"><span class="tn-card-icon">${icon(c.icon)}</span><span class="tn-card-body"><strong>${esc(strings.categories[c.id].name)}</strong><small>${esc(strings.categories[c.id].blurb)}</small></span><span class="tn-card-arrow" aria-hidden="true">→</span></a>`).join('\n          ')}
        </div>
      </section>
    </div>
  </div>
</main>
${locFooter({ lang, strings, categories: { list: categories, total: toolCount } })}
<script src="/assets/js/tools-data.js"></script>
<script src="/assets/js/core.js"></script>
<script src="/assets/js/config.js"></script>
<script src="/assets/js/app.js"></script>
</body>
</html>
`;
}

/* ============================ LOCALIZED ALL TOOLS INDEX ============================ */
function locToolsIndex(ctx) {
  const { site, lang, strings, tools, toolsBySlug, toolCount } = ctx;
  const ui = strings.ui;
  const ti = strings.toolsIndex;
  const url = `${site}/${lang.code}/tools/`;
  const titleOf = (t) => (isPriority(t.slug) ? strings.tools[t.slug].title : t.title);
  const listItems = () => tools.map((t) => ({
    name: titleOf(t),
    url: isPriority(t.slug) ? `${site}/${lang.code}/tools/${t.slug}/` : `${site}/tools/${t.slug}/`
  }));
  const sorted = [...tools].sort((a, b) => titleOf(a).localeCompare(titleOf(b), lang.htmlLang));
  const groups = {};
  for (const t of sorted) {
    const letter = titleOf(t).charAt(0).toUpperCase();
    (groups[letter] = groups[letter] || []).push(t);
  }
  const letters = Object.keys(groups).sort((a, b) => a.localeCompare(b, lang.htmlLang));
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: ti.h1, url, inLanguage: lang.htmlLang,
      mainEntity: { '@type': 'ItemList', numberOfItems: sorted.length, itemListElement: listItems().map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: it.url })) }
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: ti.home, item: `${site}/${lang.code}/` },
        { '@type': 'ListItem', position: 2, name: ti.allTools, item: url }
      ]
    }
  ];

  return `<!doctype html>
<html lang="${lang.htmlLang}" dir="${lang.dir}">
<head>
${locHead({ site, lang, strings, title: fill(ti.title, { n: tools.length }), description: fill(ti.description, { n: tools.length }), canonical: url, kind: 'tools', slug: '', extraJsonLd: ld, toolCount })}
</head>
<body data-page="sub" data-base="/">
${locHeader({ lang, strings, kind: 'tools', slug: '' })}
<main id="main" class="tn-wrap tn-tool-page">
  <nav class="tn-breadcrumb" aria-label="${esc(ui.breadcrumbAria)}"><a href="/${lang.code}/">${esc(ti.home)}</a><span>/</span><span>${esc(ti.allTools)}</span></nav>
  <header class="tn-tool-head">
    <span class="tn-pill">${esc(fill(ti.pill, { n: tools.length }))}</span>
    <h1>${esc(ti.h1)}</h1>
    <p class="tn-lead">${esc(ti.lead)}</p>
  </header>
  <div class="tn-az-index">${letters.map((l) => `<a href="#az-${esc(l)}">${esc(l)}</a>`).join('')}</div>
  ${letters.map((l) => `<section class="tn-panel" id="az-${esc(l)}"><h2>${esc(l)}</h2><ul class="tn-az-list">${groups[l].map((t) => {
    const href = isPriority(t.slug) ? `/${lang.code}/tools/${t.slug}/` : `/tools/${t.slug}/`;
    const desc = isPriority(t.slug) ? strings.tools[t.slug].desc : t.desc;
    return `<li><a href="${href}">${esc(titleOf(t))}</a><small>${esc(desc)}</small></li>`;
  }).join('')}</ul></section>`).join('\n  ')}
</main>
${locFooter({ lang, strings, categories: { list: ctx.categories, total: toolCount } })}
<script src="/assets/js/tools-data.js"></script>
<script src="/assets/js/core.js"></script>
<script src="/assets/js/config.js"></script>
<script src="/assets/js/app.js"></script>
</body>
</html>
`;
}

/* ============================ PUBLIC ENTRY ============================ */
export function renderLocalized({ root, site, tools, categories, GUIDES, catById, en }) {
  const bundles = loadAllLocales(en);
  const toolCount = tools.length;
  const written = [];
  const summary = {};

  for (const bundle of bundles) {
    const { locale: lang, strings } = bundle;
    const code = lang.code;
    const base = path.join(root, code);
    const ctx = { site, lang, strings, tools, categories, catById, GUIDES, toolCount };
    const write = (rel, html) => {
      const file = path.join(base, rel, 'index.html');
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, html, 'utf8');
      written.push({ code, rel });
    };

    write('.', renderHome({ lang, strings, tools, categories, GUIDES, site }));
    write('tools', locToolsIndex(ctx));
    for (const cat of categories) write(path.join('categories', CAT_SLUG[cat.id]), locCategoryPage({ ...ctx, cat }));
    for (const slug of PRIORITY_TOOLS) {
      const tool = tools.find((t) => t.slug === slug);
      if (!tool) throw new Error(`[i18n] Priority tool "${slug}" is missing from tools-data.js`);
      write(path.join('tools', slug), locToolPage({ ...ctx, tool, cat: catById[tool.cat] }));
    }
    summary[code] = 2 + categories.length + PRIORITY_TOOLS.length;
  }

  return { written, summary, bundles };
}
