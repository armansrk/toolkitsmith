/* ToolkitSmith app shell: catalog, search, tool mounting, theme, PWA, ads */
(function () {
  const { tools, categories } = window.ToolkitSmithData;
  const config = window.TOOLKITSMITH_CONFIG || {};
  const page = document.body.dataset.page || 'home';
  const base = document.body.dataset.base ?? (page === 'tool' ? '../../' : '');
  Nivra.asset = (p) => base + p;

  const catById = Object.fromEntries(categories.map((c) => [c.id, c]));
  const esc = Nivra.escapeHtml;

  const ICONS = {
    pdf: '<path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5-9 9"/>',
    text: '<path d="M4 6h16M4 11h10M4 16h13M4 21h7"/>',
    dev: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    convert: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21M12 3c-2.5 2.7-3.8 5.7-3.8 9S9.5 18.3 12 21"/>',
    gen: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="3.5"/>',
    finance: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.4c-.6-.7-1.6-1.1-2.8-1.1-1.8 0-3.2.9-3.2 2.1 0 1.2 1.1 1.8 3.2 2.3 2.1.5 3.2 1.1 3.2 2.3 0 1.2-1.4 2.1-3.2 2.1-1.2 0-2.2-.4-2.8-1.1M12 6.5v11"/>',
    health: '<path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 7a4 4 0 0 1 7 3.5C19 15.6 12 20 12 20Z"/>',
    cooking: '<path d="M4 12h16a8 8 0 0 1-16 0Z"/><path d="M8 9c0-1.6 1-2.2 1-4M12 9c0-1.6 1-2.2 1-4M16 9c0-1.6 1-2.2 1-4"/>',
    travel: '<path d="M12 3c.8 0 1.4.7 1.4 1.6V9l6.6 3.9v1.7l-6.6-2v3.6l2.2 1.7v1.4L12 18.4 8.4 19.3v-1.4l2.2-1.7v-3.6l-6.6 2V13L10.6 9V4.6C10.6 3.7 11.2 3 12 3Z"/>',
    elec: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v3M14 3v3M10 18v3M14 18v3M3 10h3M3 14h3M18 10h3M18 14h3"/>',
    biz: '<rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3 12.5h18"/>',
    home: '<path d="M4 11 12 4l8 7"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>'
  };
  const icon = (name, cls = '') => `<svg class="tn-icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.gen}</svg>`;

  /* ---------------- Theme ---------------- */
  const root = document.documentElement;
  const storedTheme = localStorage.getItem('tn-theme');
  if (storedTheme === 'light' || storedTheme === 'dark') root.dataset.theme = storedTheme;
  const themeBtn = document.querySelector('[data-theme-toggle]');
  const isDarkTheme = () => (root.dataset.theme || 'light') === 'dark';
  const syncThemeMeta = () => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDarkTheme() ? '#0A0E0C' : '#ECEFE8');
  };
  const paintThemeBtn = () => {
    syncThemeMeta();
    if (!themeBtn) return;
    const dark = isDarkTheme();
    themeBtn.setAttribute('aria-label', dark ? (themeBtn.dataset.labelDark || 'Switch to dark theme') : (themeBtn.dataset.labelLight || 'Switch to light theme'));
    themeBtn.innerHTML = dark
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>';
  };
  paintThemeBtn();
  themeBtn?.addEventListener('click', () => {
    const next = isDarkTheme() ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('tn-theme', next);
    paintThemeBtn();
  });

  /* ---------------- Ads ---------------- */
  function renderAds() {
    if (document.body.classList.contains('tn-embed')) return;
    const ads = config.adsense || {};
    const slots = ads.slots || {};
    const custom = config.customAds || {};
    const enabled = ads.client && /^ca-pub-\d+$/.test(ads.client);

    if (enabled && !document.querySelector('script[data-adsense]')) {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ads.client;
      s.crossOrigin = 'anonymous';
      s.dataset.adsense = '1';
      document.head.append(s);
      const meta = document.createElement('meta');
      meta.name = 'google-adsense-account';
      meta.content = ads.client;
      document.head.append(meta);
    }

    document.querySelectorAll('.tn-ad').forEach((slot) => {
      const key = slot.dataset.ad;
      if (custom[key]) { slot.innerHTML = custom[key]; slot.classList.add('filled'); return; }
      if (enabled && slots[key]) {
        slot.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${ads.client}" data-ad-slot="${slots[key]}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
        slot.classList.add('filled');
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        return;
      }
      if (config.showAdPlaceholders !== false && !slot.querySelector('.tn-ad-placeholder')) {
        slot.innerHTML = '<span class="tn-ad-placeholder">Advertisement</span>';
      }
    });

    const offersHost = document.querySelector('.tn-offers');
    if (offersHost && Array.isArray(config.offers) && config.offers.length) {
      offersHost.innerHTML = config.offers.map((o) => `
        <a class="tn-offer" href="${esc(o.url || '#')}" target="_blank" rel="sponsored noopener">
          <span class="tn-offer-icon">${esc((o.title || 'A')[0].toUpperCase())}</span>
          <span class="tn-offer-body"><strong>${esc(o.title || 'Sponsored app')}</strong><small>${esc(o.desc || '')}</small></span>
          <span class="tn-offer-cta">${esc(o.cta || 'Install')}</span>
        </a>`).join('');
      offersHost.hidden = false;
    }
  }
  renderAds();

  /* ---------------- Home catalog ---------------- */
  if (page === 'home') {
    const catalog = document.getElementById('catalog');
    const search = document.getElementById('tool-search');
    const chips = document.getElementById('category-chips');
    const count = document.getElementById('search-count');
    const countAllTpl = document.body.dataset.countAll || '{n} tools in {c} categories';
    const countMatchTpl = document.body.dataset.countMatch || '{shown} of {total} tools match “{q}”';
    const fillCount = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    const countAll = () => fillCount(countAllTpl, { n: tools.length, c: categories.length });

    const cardHtml = (tool) => {
      const cat = catById[tool.cat];
      return `<a class="tn-card" href="${base}tools/${tool.slug}/index.html" data-cat="${tool.cat}" data-search="${esc((tool.title + ' ' + tool.desc + ' ' + tool.keywords + ' ' + cat.name).toLowerCase())}">
        <span class="tn-card-icon">${icon(cat.icon)}</span>
        <span class="tn-card-body"><strong>${esc(tool.title)}</strong><small>${esc(tool.desc)}</small></span>
        <span class="tn-card-arrow" aria-hidden="true">→</span>
      </a>`;
    };

    if (catalog) {
      if (!catalog.children.length) catalog.innerHTML = categories.map((cat) => {
        const list = tools.filter((t) => t.cat === cat.id);
        return `<section class="tn-cat" id="cat-${cat.id}" data-cat="${cat.id}">
          <div class="tn-cat-head">
            <span class="tn-cat-icon">${icon(cat.icon)}</span>
            <div><h2>${esc(cat.name)} <span class="tn-cat-count">${list.length}</span></h2><p>${esc(cat.blurb)}</p></div>
          </div>
          <div class="tn-grid">${list.map(cardHtml).join('')}</div>
        </section>`;
      }).join('');

      if (count && !count.textContent.trim()) count.textContent = countAll();

      const applyFilter = () => {
        const q = (search?.value || '').trim().toLowerCase();
        const max = tools.length;
        let visible = 0;
        catalog.querySelectorAll('.tn-cat').forEach((section) => {
          let shown = 0;
          section.querySelectorAll('.tn-card').forEach((card) => {
            const match = !q || card.dataset.search.includes(q);
            card.hidden = !match;
            if (match) shown++;
          });
          section.hidden = shown === 0;
          visible += shown;
        });
        const empty = document.getElementById('no-results');
        if (empty) empty.hidden = visible !== 0;
        if (count) count.textContent = q ? fillCount(countMatchTpl, { shown: visible, total: max, q: search.value.trim() }) : countAll();
      };
      search?.addEventListener('input', applyFilter);
      chips?.querySelectorAll('a').forEach((chip) => chip.addEventListener('click', (e) => {
        if (chip.dataset.filter && search) { search.value = ''; applyFilter(); }
      }));
    }
  }

  /* ---------------- Tool page ---------------- */
  if (page === 'tool') {
    const host = document.getElementById('tool-mount');
    const slug = host?.dataset.tool;
    if (host) {
      const card = host.closest('.tn-tool-card');
      if (card && !card.querySelector('.tn-tool-state')) {
        const strip = document.createElement('p');
        strip.className = 'tn-tool-state';
        strip.dataset.state = 'idle';
        strip.setAttribute('role', 'status');
        strip.setAttribute('aria-live', 'polite');
        strip.innerHTML = '<i aria-hidden="true"></i><span>Ready</span>';
        const skel = document.createElement('div');
        skel.className = 'tn-tool-skeleton';
        skel.setAttribute('aria-hidden', 'true');
        skel.innerHTML = '<span></span><span></span><span></span>';
        card.dataset.state = 'idle';
        card.insertBefore(strip, host);
        card.insertBefore(skel, host);
      }
    }
    const tool = tools.find((t) => t.slug === slug);
    if (host && tool) {
      const engine = Nivra.engines[tool.engine];
      if (engine) {
        try { engine(host, tool.params || {}, tool); }
        catch (err) { host.innerHTML = '<p class="tn-empty">This tool could not start. Try reloading the page.</p>'; Nivra.toolState('error'); console.error(err); }
      } else {
        host.innerHTML = '<p class="tn-empty">This tool is not available offline yet.</p>';
      }
    }

    const related = document.getElementById('related-tools');
    if (related && tool && !related.children.length) {
      const same = tools.filter((t) => t.cat === tool.cat && t.slug !== tool.slug);
      const others = tools.filter((t) => t.cat !== tool.cat);
      const pool = [...same, ...others].slice(0, 6);
      related.innerHTML = pool.map((t) => {
        const cat = catById[t.cat];
        return `<a class="tn-card" href="../${t.slug}/index.html">
          <span class="tn-card-icon">${icon(cat.icon)}</span>
          <span class="tn-card-body"><strong>${esc(t.title)}</strong><small>${esc(t.desc)}</small></span>
          <span class="tn-card-arrow" aria-hidden="true">→</span>
        </a>`;
      }).join('');
    }
  }

  /* ---------------- Embed copy ---------------- */
  document.querySelectorAll('[data-embed-copy]').forEach((btn) => {
    const box = btn.closest('.tn-embed-box');
    const ta = box?.querySelector('textarea');
    const status = box?.querySelector('.tn-embed-status');
    let timer;
    const announce = (msg) => {
      if (!status) return;
      status.textContent = msg;
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ''; }, 2000);
    };
    btn.addEventListener('click', async () => {
      const text = ta?.value || '';
      let ok = false;
      try {
        if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); ok = true; }
      } catch (err) { ok = false; }
      if (!ok) {
        ta?.focus();
        ta?.select();
        try { ok = Boolean(document.execCommand && document.execCommand('copy')); } catch (err) { ok = false; }
      }
      announce(ok ? 'Copied' : 'Selected — press Ctrl+C to copy');
    });
  });

  /* ---------------- PWA ---------------- */
  const installBtn = document.querySelector('[data-install]');
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.hidden = false;
  });
  installBtn?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.hidden = true;
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(base + 'sw.js').catch(() => {});
    });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
