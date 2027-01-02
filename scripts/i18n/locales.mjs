/* Single source of truth for ToolkitSmith's locales, URL scheme and the priority page set.
   English (en) stays at the root URLs; every other locale lives under /<code>/ with the same slugs. */

export const EN = { code: 'en', hreflang: 'en', htmlLang: 'en', dir: 'ltr', name: 'English', short: 'EN', ogLocale: 'en_US' };

export const LOCALES = [
  { code: 'es', hreflang: 'es', htmlLang: 'es', dir: 'ltr', name: 'Español', short: 'ES', ogLocale: 'es_ES' },
  { code: 'pt-br', hreflang: 'pt-BR', htmlLang: 'pt-BR', dir: 'ltr', name: 'Português (Brasil)', short: 'PT', ogLocale: 'pt_BR' },
  { code: 'de', hreflang: 'de', htmlLang: 'de', dir: 'ltr', name: 'Deutsch', short: 'DE', ogLocale: 'de_DE' },
  { code: 'fr', hreflang: 'fr', htmlLang: 'fr', dir: 'ltr', name: 'Français', short: 'FR', ogLocale: 'fr_FR' },
  { code: 'ja', hreflang: 'ja', htmlLang: 'ja', dir: 'ltr', name: '日本語', short: 'JA', ogLocale: 'ja_JP' },
  { code: 'id', hreflang: 'id', htmlLang: 'id', dir: 'ltr', name: 'Bahasa Indonesia', short: 'ID', ogLocale: 'id_ID' },
  { code: 'hi', hreflang: 'hi', htmlLang: 'hi', dir: 'ltr', name: 'हिन्दी', short: 'HI', ogLocale: 'hi_IN' },
  { code: 'ar', hreflang: 'ar', htmlLang: 'ar', dir: 'rtl', name: 'العربية', short: 'AR', ogLocale: 'ar_AR' },
  { code: 'tr', hreflang: 'tr', htmlLang: 'tr', dir: 'ltr', name: 'Türkçe', short: 'TR', ogLocale: 'tr_TR' }
];

export const ALL_LANGS = [EN, ...LOCALES];
export const LOCALE_CODES = LOCALES.map((l) => l.code);
export const isLocaleCode = (code) => LOCALE_CODES.includes(code);
export const getLang = (code) => ALL_LANGS.find((l) => l.code === code) || null;

export const CAT_SLUG = {
  pdf: 'pdf-tools', image: 'image-tools', text: 'text-tools', dev: 'developer-tools',
  convert: 'unit-converters', calc: 'calculators', web: 'web-seo-tools', gen: 'generators',
  finance: 'finance-tools', health: 'health-fitness-tools', cooking: 'cooking-tools', home: 'home-diy-tools',
  travel: 'travel-tools', elec: 'electronics-tools', biz: 'business-tools'
};
export const CAT_IDS = Object.keys(CAT_SLUG);

export const PRIORITY_TOOLS = [
  'merge-pdf', 'split-pdf', 'compress-pdf', 'pdf-to-jpg', 'images-to-pdf',
  'compress-image', 'resize-image', 'convert-image', 'crop-image',
  'word-counter', 'character-counter', 'remove-duplicate-lines', 'text-diff',
  'json-formatter', 'base64-encoder', 'regex-tester', 'jwt-decoder', 'unix-timestamp-converter',
  'temperature-converter', 'length-converter', 'kg-to-lbs', 'cm-to-inches',
  'percentage-calculator', 'bmi-calculator', 'loan-emi-calculator', 'age-calculator',
  'meta-tag-generator', 'password-generator', 'qr-code-generator', 'uuid-generator'
];

export const isPriorityTool = (slug) => PRIORITY_TOOLS.includes(slug);

/* Page kinds that exist per locale and therefore carry hreflang alternates. */
export function hasLocalizedPage(kind, slug) {
  if (kind === 'home' || kind === 'tools' || kind === 'category') return true;
  if (kind === 'tool') return isPriorityTool(slug);
  return false;
}

/* Path (no origin) of a page. kind: home | tools | category | tool */
export function pagePath(code, kind, slug = '') {
  const prefix = code === 'en' ? '' : `/${code}`;
  if (kind === 'home') return `${prefix}/`;
  if (kind === 'tools') return `${prefix}/tools/`;
  if (kind === 'category') {
    if (!CAT_SLUG[slug]) throw new Error(`Unknown category id: ${slug}`);
    return `${prefix}/categories/${CAT_SLUG[slug]}/`;
  }
  if (kind === 'tool') return `${prefix}/tools/${slug}/`;
  throw new Error(`Unknown page kind: ${kind}`);
}

export const pageUrl = (site, code, kind, slug = '') => `${site}${pagePath(code, kind, slug)}`;

/* hreflang alternates for a priority page: en + every locale + x-default (= English URL). */
export function alternates(kind, slug = '') {
  const list = ALL_LANGS.map((l) => ({ hreflang: l.hreflang, lang: l.code, href: pagePath(l.code, kind, slug) }));
  list.push({ hreflang: 'x-default', lang: 'en', href: pagePath('en', kind, slug) });
  return list;
}

/* Prefixed copy of a locale's editable text, with values joined as given. */
export const swapLocale = (html, repl) => {
  let out = html;
  for (const [from, to] of Object.entries(repl)) out = out.split(from).join(to);
  return out;
};
