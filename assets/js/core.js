/* ToolkitSmith core helpers: DOM, downloads, clipboard, ZIP, toasts, CSV. */
(function (global) {
  const Nivra = (global.Nivra = global.Nivra || {});
  Nivra.engines = Nivra.engines || {};

  Nivra.registerEngine = function (name, fn) {
    Nivra.engines[name] = fn;
  };

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [key, val] of Object.entries(attrs)) {
        if (val === null || val === undefined || val === false) continue;
        if (key === 'class') el.className = val;
        else if (key === 'html') el.innerHTML = val;
        else if (key === 'text') el.textContent = val;
        else if (key === 'dataset') Object.assign(el.dataset, val);
        else if (key.startsWith('on') && typeof val === 'function') el.addEventListener(key.slice(2).toLowerCase(), val);
        else if (key === 'value') el.value = val;
        else if (key === 'checked' || key === 'disabled' || key === 'placeholder' || key === 'type' || key === 'min' || key === 'max' || key === 'step' || key === 'rows' || key === 'cols' || key === 'accept' || key === 'multiple' || key === 'id' || key === 'for' || key === 'name' || key === 'title' || key === 'href' || key === 'target' || key === 'rel') el.setAttribute(key, val);
        else el.setAttribute(key, val);
      }
    }
    for (const child of children.flat(Infinity)) {
      if (child === null || child === undefined || child === false) continue;
      el.append(child.nodeType ? child : document.createTextNode(String(child)));
    }
    return el;
  }
  Nivra.h = h;

  Nivra.escapeHtml = function (str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  };

  Nivra.formatBytes = function (bytes) {
    if (!Number.isFinite(bytes)) return '—';
    if (bytes < 1024) return bytes + ' B';
    const units = ['KB', 'MB', 'GB', 'TB'];
    let value = bytes / 1024, i = 0;
    while (value >= 1024 && i < units.length - 1) { value /= 1024; i++; }
    return value.toFixed(value >= 10 ? 1 : 2) + ' ' + units[i];
  };

  function copyFeedback(btn, ok) {
    if (!btn || !btn.classList) return;
    if (btn.__copyLabel === undefined) btn.__copyLabel = btn.textContent;
    btn.classList.toggle('is-copied', ok);
    btn.classList.toggle('is-error', !ok);
    btn.textContent = ok ? '✓ Copied' : 'Copy failed';
    clearTimeout(btn.__copyTimer);
    btn.__copyTimer = setTimeout(() => {
      btn.classList.remove('is-copied', 'is-error');
      btn.textContent = btn.__copyLabel || 'Copy';
    }, 1600);
  }

  Nivra.copy = async function (text, btn) {
    const target = btn || (document.activeElement && document.activeElement.tagName === 'BUTTON' ? document.activeElement : null);
    try {
      await navigator.clipboard.writeText(text);
      copyFeedback(target, true);
      Nivra.toast('Copied to clipboard');
      return true;
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      copyFeedback(target, ok);
      if (ok) Nivra.toast('Copied to clipboard');
      else Nivra.toast('Copy failed — select the text manually');
      return ok;
    }
  };

  let toastTimer = null;
  Nivra.toast = function (message) {
    let node = document.querySelector('.tn-toast');
    if (!node) {
      node = h('div', { class: 'tn-toast', role: 'status', 'aria-live': 'polite' });
      document.body.append(node);
    }
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('show'), 2400);
  };

  const TOOL_STATES = { idle: 'Ready', file: 'File selected', processing: 'Processing…', result: 'Result ready', error: 'Something went wrong' };
  Nivra.toolState = function (state) {
    const card = document.querySelector('.tn-tool-card');
    if (!card) return;
    card.dataset.state = state;
    const strip = card.querySelector('.tn-tool-state');
    if (strip) {
      strip.dataset.state = state;
      const label = strip.querySelector('span');
      if (label) label.textContent = TOOL_STATES[state] || state;
    }
  };

  Nivra.shake = function (el) {
    if (!el || !el.classList) return;
    el.classList.remove('is-shake');
    void el.offsetWidth;
    el.classList.add('is-shake');
    setTimeout(() => el.classList.remove('is-shake'), 400);
  };

  Nivra.downloadBlob = function (blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: filename, style: 'display:none' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  Nivra.downloadText = function (text, filename, mime = 'text/plain;charset=utf-8') {
    Nivra.downloadBlob(new Blob([text], { type: mime }), filename);
  };

  Nivra.readFile = function (file, mode = 'text') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      if (mode === 'dataURL') reader.readAsDataURL(file);
      else if (mode === 'arrayBuffer') reader.readAsArrayBuffer(file);
      else reader.readAsText(file);
    });
  };

  Nivra.loadScript = function (src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[data-src="${src}"]`)) return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.dataset.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Could not load ' + src));
      document.head.append(s);
    });
  };

  Nivra.uid = () => Math.random().toString(36).slice(2, 9);

  /* ---------- CSVs ---------- */
  Nivra.parseCsv = function (text) {
    const rows = [];
    let row = [], field = '', inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQuotes) {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else inQuotes = false;
        } else field += c;
      } else if (c === '"') inQuotes = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else if (c !== '\r') field += c;
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    return rows.filter((r) => !(r.length === 1 && r[0] === ''));
  };

  Nivra.toCsv = function (rows) {
    return rows.map((row) => row.map((cell) => {
      const s = cell === null || cell === undefined ? '' : String(cell);
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\n');
  };

  /* ---------- ICO (PNG-in-ICO container) ---------- */
  Nivra.packIco = function (entries) {
    // entries: [{ size, data: Uint8Array }] — each payload is a PNG file
    const count = entries.length;
    const headerSize = 6 + count * 16;
    let total = headerSize;
    for (const e of entries) total += e.data.length;
    const out = new Uint8Array(total);
    const dv = new DataView(out.buffer);
    dv.setUint16(0, 0, true);
    dv.setUint16(2, 1, true);
    dv.setUint16(4, count, true);
    let offset = headerSize;
    for (let i = 0; i < count; i++) {
      const e = entries[i];
      const p = 6 + i * 16;
      out[p] = e.size >= 256 ? 0 : e.size;
      out[p + 1] = e.size >= 256 ? 0 : e.size;
      out[p + 2] = 0;
      out[p + 3] = 0;
      dv.setUint16(p + 4, 1, true);
      dv.setUint16(p + 6, 32, true);
      dv.setUint32(p + 8, e.data.length, true);
      dv.setUint32(p + 12, offset, true);
      out.set(e.data, offset);
      offset += e.data.length;
    }
    return out;
  };

  /* ---------- ZIP (store, no compression) ---------- */
  const crcTable = new Uint32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }
  Nivra.makeZip = function (files) {
    // files: [{ name, data: Uint8Array }]
    const enc = new TextEncoder();
    const chunks = [], central = [];
    let offset = 0;
    const now = new Date();
    const dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff;
    const dosDate = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;

    for (const file of files) {
      const name = enc.encode(file.name);
      const data = file.data;
      const crc = crc32(data);
      const local = new Uint8Array(30 + name.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, name.length, true);
      lv.setUint16(28, 0, true);
      local.set(name, 30);
      chunks.push(local, data);

      const cd = new Uint8Array(46 + name.length);
      const cv = new DataView(cd.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true);
      cv.setUint32(42, offset, true);
      cd.set(name, 46);
      central.push(cd);
      offset += local.length + data.length;
    }
    let centralSize = 0;
    for (const c of central) { chunks.push(c); centralSize += c.length; }
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    chunks.push(end);
    return new Blob(chunks, { type: 'application/zip' });
  };

  /* ---------- UI building blocks ---------- */
  Nivra.ui = {
    field(labelText, control, hint) {
      return h('label', { class: 'tn-field' },
        h('span', { class: 'tn-field-label', text: labelText }),
        control,
        hint ? h('small', { class: 'tn-hint', text: hint }) : null
      );
    },
    textarea(attrs = {}) {
      return h('textarea', Object.assign({ class: 'tn-input tn-textarea', rows: 8, spellcheck: 'false', autocomplete: 'off' }, attrs));
    },
    input(attrs = {}) {
      return h('input', Object.assign({ class: 'tn-input', type: 'text', spellcheck: 'false', autocomplete: 'off' }, attrs));
    },
    select(options, attrs = {}) {
      const el = h('select', Object.assign({ class: 'tn-input tn-select' }, attrs));
      for (const opt of options) {
        const value = Array.isArray(opt) ? opt[0] : opt;
        const label = Array.isArray(opt) ? opt[1] : opt;
        el.append(h('option', { value, text: label }));
      }
      return el;
    },
    button(label, onClick, variant = 'primary', attrs = {}) {
      return h('button', Object.assign({ class: 'tn-btn ' + variant, type: 'button', onClick }, attrs), label);
    },
    actions(...children) {
      return h('div', { class: 'tn-actions' }, ...children);
    },
    row(...children) {
      return h('div', { class: 'tn-row' }, ...children);
    },
    notice(text, tone = 'info') {
      return h('div', { class: 'tn-notice ' + tone, text });
    },
    resultText(label = 'Result', filename = 'result.txt', opts = {}) {
      const out = h('textarea', { class: 'tn-input tn-textarea tn-output', rows: opts.rows || 8, readonly: 'readonly', spellcheck: 'false' });
      const copyBtn = h('button', { type: 'button', class: 'tn-btn ghost', text: 'Copy', onClick: () => Nivra.copy(out.value) });
      const dlBtn = h('button', { type: 'button', class: 'tn-btn ghost', text: 'Download', onClick: () => Nivra.downloadText(out.value, filename, opts.mime || 'text/plain;charset=utf-8') });
      const node = h('div', { class: 'tn-output-wrap' },
        h('div', { class: 'tn-output-head' }, h('span', { class: 'tn-field-label', text: label }), h('div', { class: 'tn-mini-actions' }, copyBtn, dlBtn)),
        out
      );
      return {
        node, el: out,
        set(text) { out.value = text; if (text) Nivra.toolState('result'); },
        get() { return out.value; }
      };
    },
    fileDrop(accept, multiple, onFiles) {
      const input = h('input', { type: 'file', class: 'tn-file-input', accept: accept || '', multiple: multiple || false });
      const label = h('span', { class: 'tn-drop-text', text: multiple ? 'Choose files or drop them here' : 'Choose a file or drop it here' });
      const privacy = h('span', { class: 'tn-drop-privacy', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>Your file never leaves this device' });
      const drop = h('label', { class: 'tn-drop' }, input, h('span', { class: 'tn-drop-icon', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>' }), label, privacy);
      const handle = async (files) => {
        if (!files || !files.length) return;
        const list = Array.from(files);
        label.textContent = list.map((f) => f.name).join(', ');
        drop.classList.remove('drag', 'is-error');
        Nivra.toolState('file');
        try {
          const result = onFiles(list);
          if (result && typeof result.then === 'function') {
            Nivra.toolState('processing');
            const out = await result;
            if (out !== false) Nivra.toolState('result');
          }
        } catch (err) {
          Nivra.toolState('error');
          drop.classList.add('is-error');
          Nivra.shake(drop);
          Nivra.toast((err && err.message) || 'Could not read that file');
        }
      };
      input.addEventListener('change', () => handle(input.files));
      let depth = 0;
      drop.addEventListener('dragenter', (e) => { e.preventDefault(); depth++; drop.classList.add('drag'); });
      drop.addEventListener('dragover', (e) => { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'; });
      drop.addEventListener('dragleave', () => { depth = Math.max(0, depth - 1); if (!depth) drop.classList.remove('drag'); });
      drop.addEventListener('drop', (e) => {
        e.preventDefault();
        depth = 0;
        drop.classList.remove('drag');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) handle(e.dataTransfer.files);
      });
      return drop;
    },
    fileCard(name, blob, meta) {
      Nivra.toolState('result');
      const url = URL.createObjectURL(blob);
      return h('div', { class: 'tn-file-card' },
        h('div', { class: 'tn-file-meta' }, h('strong', { text: name }), meta ? h('small', { text: meta }) : null),
        h('a', { class: 'tn-btn primary', href: url, download: name, text: 'Download' })
      );
    }
  };

  /* ---------- scroll reveal: opt-in from JS so content is never hidden without it ---------- */
  (function reveal() {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const nodes = Array.from(document.querySelectorAll('.tn-panel, .tn-flow-step, .wb-sec-head, .wb-privacy, .wb-cat, .tn-cat, .tn-grid > .tn-card'));
    if (!nodes.length) return;
    nodes.forEach((el) => {
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [el];
      el.dataset.reveal = '';
      el.style.setProperty('--reveal-i', String(Math.min(siblings.indexOf(el), 5)));
    });
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    nodes.forEach((el) => io.observe(el));
  })();

  window.addEventListener('dragover', (e) => { if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) e.preventDefault(); });
  window.addEventListener('drop', (e) => { if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) e.preventDefault(); });
})(window);
