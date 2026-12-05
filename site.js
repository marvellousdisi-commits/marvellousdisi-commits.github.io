// Marvellous Disi — portfolio behaviour
(() => {
  window.__siteReady = true;
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = [...document.querySelectorAll('[data-reveal]')];

  // 1. Open blank, wait for the fonts (or a short moment), draw the line, then reveal
  const show = el => el.classList.add('in');
  const begin = () => {
    root.classList.add('ready');
    if (calm || !('IntersectionObserver' in window)) { reveals.forEach(show); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(el => io.observe(el));
  };
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fonts, new Promise(r => setTimeout(r, 900))]).then(() => setTimeout(begin, calm ? 0 : 260));

  // 2. Leave the page with a short fade, so the next page can open from blank
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || calm || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href') || '';
    if (!/^[\w-]+\.html(#.*)?$/.test(href)) return;          // only our own pages
    if (a.getAttribute('aria-current') === 'page') { e.preventDefault(); return; }
    e.preventDefault();
    root.classList.add('leaving');
    setTimeout(() => { window.location.href = a.href; }, 360);
  });
  window.addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('leaving'); });

  // 3. The portrait leans toward the mouse and catches the light
  const frame = document.querySelector('.frame');
  const portrait = frame && frame.querySelector('.portrait');
  if (portrait && !calm && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    frame.addEventListener('pointermove', e => {
      const r = frame.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      portrait.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 12}deg) rotateX(${(0.5 - y) * 10}deg)`;
      portrait.style.setProperty('--gx', `${x * 100}%`);
      portrait.style.setProperty('--gy', `${y * 100}%`);
    });
    frame.addEventListener('pointerleave', () => { portrait.style.transform = ''; });
  }

  // 4. Sample class report: bars fill and numbers count up when it comes into view
  const report = document.querySelector('.report');
  if (report) {
    const fills = [...report.querySelectorAll('.fillb')];
    const nums = [...report.querySelectorAll('[data-n]')];
    const run = () => {
      fills.forEach(f => { f.style.transition = 'none'; f.style.width = '0'; });
      nums.forEach(n => { n.textContent = '0'; });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        fills.forEach((f, i) => { f.style.transition = ''; f.style.transitionDelay = `${i * 0.15}s`; f.style.width = f.dataset.w; });
        nums.forEach(n => {
          const to = Number(n.dataset.n), t0 = performance.now();
          const step = now => {
            const k = Math.min(1, (now - t0) / 900);
            n.textContent = Math.round(to * (1 - (1 - k) ** 3));
            if (k < 1) requestAnimationFrame(step);
          };
          calm ? (n.textContent = to) : requestAnimationFrame(step);
        });
      }));
    };
    if (calm || !('IntersectionObserver' in window)) run();
    else {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { run(); io.disconnect(); } }, { threshold: 0.35 });
      io.observe(report);
    }
    const again = report.querySelector('[data-replay]');
    if (again) again.addEventListener('click', run);
  }

  // 5. Copy email
  const copy = document.querySelector('[data-copy]');
  if (copy) {
    const note = document.querySelector('.copied');
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(copy.dataset.copy); note.textContent = 'Copied.'; }
      catch { note.textContent = 'Select the address above to copy it.'; }
      setTimeout(() => { note.textContent = ''; }, 2600);
    });
  }

  // 6. Year in the footer
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
})();
