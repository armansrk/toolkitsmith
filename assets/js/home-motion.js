/* ToolkitSmith — home interactive layer: marquee, live hero demo, pointer parallax.
   Pure DOM + CSS transforms, no animation library, no idle rAF loop. */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = (s) => document.querySelector(s);
  const qa = (s) => Array.from(document.querySelectorAll(s));

  /* ---------------------------------------------------------------- marquee content */
  const track = q('#wb-marquee');
  if (track) {
    const names = [
      'Merge PDF', 'Compress Image', 'Word Counter', 'JSON Formatter', 'QR Code', 'Password Generator',
      'Resize Image', 'Unit Converter', 'Loan EMI', 'Base64', 'JWT Decoder', 'UUID', 'Case Converter',
      'Image to PDF', 'Color Picker', 'Regex Tester', 'GPA Calculator', 'Pomodoro'
    ];
    const row = names.map((n) => `<span>${n}</span>`).join('');
    track.innerHTML = row + row;
  }

  /* ---------------------------------------------------------------- year */
  const year = q('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------------- live hero demo */
  const demo = q('[data-demo]');
  if (demo) {
    const input = demo.querySelector('#wb-demo-input');
    const output = demo.querySelector('#wb-demo-output');
    const modes = Array.from(demo.querySelectorAll('[data-mode]'));
    const copyBtn = demo.querySelector('[data-demo-copy]');
    const encoder = new TextEncoder();
    const encode = {
      upper: (s) => s.toUpperCase(),
      lower: (s) => s.toLowerCase(),
      base64: (s) => {
        let out = '';
        for (const byte of encoder.encode(s)) out += String.fromCharCode(byte);
        return btoa(out);
      }
    };
    let mode = 'upper';

    const render = () => {
      const value = input.value || '';
      try {
        output.textContent = value ? encode[mode](value) : '';
      } catch (err) {
        output.textContent = 'Could not convert this text.';
      }
    };

    const setMode = (next) => {
      mode = next;
      modes.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.mode === mode)));
      render();
    };

    modes.forEach((btn) => btn.addEventListener('click', () => setMode(btn.dataset.mode)));
    input.addEventListener('input', render);

    let copyTimer = null;
    copyBtn?.addEventListener('click', async () => {
      const text = output.textContent || '';
      if (!text) { copyBtn.classList.add('is-shake'); setTimeout(() => copyBtn.classList.remove('is-shake'), 360); return; }
      let ok = false;
      try {
        if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); ok = true; }
      } catch (err) { ok = false; }
      if (!ok) {
        const range = document.createRange();
        range.selectNodeContents(output);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        try { ok = Boolean(document.execCommand && document.execCommand('copy')); } catch (err) { ok = false; }
      }
      copyBtn.classList.toggle('is-copied', ok);
      copyBtn.classList.toggle('is-error', !ok);
      copyBtn.textContent = ok ? '✓ Copied' : 'Press Ctrl+C';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyBtn.classList.remove('is-copied', 'is-error');
        copyBtn.textContent = 'Copy';
      }, 1800);
    });

    if (copyBtn) copyBtn.textContent = 'Copy';
    render();

    /* pointer parallax: transform only, one rAF per frame while the pointer moves */
    const frame = demo.querySelector('.wb-frame');
    const stage = q('.wb-stage');
    if (frame && stage && !reduce && window.matchMedia('(pointer: fine)').matches) {
      let raf = 0;
      let px = 0;
      let py = 0;
      const apply = () => {
        raf = 0;
        frame.style.transform = `perspective(900px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg)`;
      };
      stage.addEventListener('pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        px = (e.clientX - r.left) / r.width - 0.5;
        py = (e.clientY - r.top) / r.height - 0.5;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      stage.addEventListener('pointerleave', () => {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        frame.style.transform = '';
      });
    }
  }

  /* ---------------------------------------------------------------- legacy reveal hooks for the home page */
  if (!('IntersectionObserver' in window)) return;
  const targets = qa('.wb-sec-head, .wb-privacy');
  targets.forEach((el, i) => {
    el.dataset.reveal = '';
    el.style.setProperty('--reveal-i', String(i % 3));
  });
  const show = (el) => el.classList.add('is-in');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { show(entry.target); io.unobserve(entry.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  targets.forEach((el) => io.observe(el));
})();
