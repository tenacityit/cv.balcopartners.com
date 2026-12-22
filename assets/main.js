(() => {
  const track = document.getElementById('track');
  const panels = [...track.querySelectorAll(':scope > .panel')];   // top-level pages only
  const stacks = [...track.querySelectorAll('.vstack')];            // pages you scroll down through
  const bar = document.querySelector('.progress span');
  const cur = document.getElementById('cur');
  const reader = document.getElementById('reader');
  const readerBody = document.getElementById('reader-body');
  const pad = n => String(n).padStart(2, '0');
  let win = null;   // currently open floating window (POPS!, press), if any
  const modalOpen = () => !reader.hidden || !!win;
  let lastFocus = null;

  document.getElementById('tot').textContent = pad(panels.length);

  // ---------- Horizontal ----------
  const index = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = i => {
    i = Math.max(0, Math.min(panels.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  };

  // ---------- Vertical (inside a page) ----------
  // A page scrolls vertically if it holds a .vstack, or if its own content
  // overflows (e.g. the decades page on a phone).
  const vScroller = panel =>
    panel.querySelector(':scope > .vstack') ||
    (/(auto|scroll)/.test(getComputedStyle(panel).overflowY) && panel.scrollHeight > panel.clientHeight + 2 ? panel : null);

  // Move one screen up/down inside sc; returns false at the top/bottom edge.
  const stepV = (sc, dir) => {
    const h = sc.clientHeight, max = sc.scrollHeight - h;
    if (dir > 0 ? sc.scrollTop >= max - 2 : sc.scrollTop <= 2) return false;
    const target = sc.classList.contains('vstack')
      ? (Math.round(sc.scrollTop / h) + dir) * h
      : sc.scrollTop + dir * h * 0.85;
    sc.scrollTo({ top: Math.max(0, Math.min(max, target)), behavior: 'smooth' });
    return true;
  };

  // Down/up: scroll inside the current page first; at its end, move sideways.
  const step = dir => {
    const sc = vScroller(panels[index()]);
    if (sc && stepV(sc, dir)) return;
    go(index() + dir);
  };

  // Mouse wheel / trackpad -> one screen per gesture
  let locked = false;
  track.addEventListener('wheel', e => {
    if (modalOpen()) return;
    e.preventDefault();
    const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    const d = horizontal ? e.deltaX : e.deltaY;
    if (locked || Math.abs(d) < 6) return;
    locked = true;
    horizontal ? go(index() + Math.sign(d)) : step(Math.sign(d));
    setTimeout(() => (locked = false), 750);
  }, { passive: false });

  addEventListener('keydown', e => {
    if (win) {
      const sc = win.querySelector('.pops__scroll');
      const page = sc.clientHeight * 0.9;
      if (e.key === 'Escape') closeWin();
      else if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); sc.scrollBy({ top: page, behavior: 'smooth' }); }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); sc.scrollBy({ top: -page, behavior: 'smooth' }); }
      return;
    }
    if (!reader.hidden) { if (e.key === 'Escape') closeReader(); return; }
    const k = e.key;
    if (k === 'ArrowRight') { e.preventDefault(); go(index() + 1); }
    else if (k === 'ArrowLeft') { e.preventDefault(); go(index() - 1); }
    else if (['ArrowDown', 'PageDown', ' '].includes(k)) { e.preventDefault(); step(1); }
    else if (['ArrowUp', 'PageUp'].includes(k)) { e.preventDefault(); step(-1); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(panels.length - 1);
  });

  // ---------- Progress, counter, parallax ----------
  const onScroll = () => {
    const w = track.clientWidth, x = track.scrollLeft;
    bar.style.width = (x / (track.scrollWidth - w || 1)) * 100 + '%';
    cur.textContent = pad(index() + 1);
    panels.forEach((p, i) => p.querySelector(':scope > .bg')?.style.setProperty('--shift', ((i * w - x) / w).toFixed(3)));
  };
  track.addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // ---------- Reveal text as pages come into view ----------
  const vIndex = vs => Math.round(vs.scrollTop / vs.clientHeight);
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      // a stack reveals whichever of its screens is showing
      const vs = en.target.querySelector(':scope > .vstack');
      if (vs) vs.children[vIndex(vs)]?.classList.add('in');
    });
  }, { root: track, threshold: 0.4 });
  panels.forEach(p => io.observe(p));

  stacks.forEach(vs => {
    const outer = vs.closest('.panel');
    const screens = [...vs.children];
    const sio = new IntersectionObserver(entries => {
      entries.forEach(en => en.isIntersecting && outer.classList.contains('in') && en.target.classList.add('in'));
    }, { root: vs, threshold: 0.5 });
    screens.forEach(s => sio.observe(s));

    // dots on the right edge: where you are in the stack
    const nav = document.createElement('nav');
    nav.className = 'vdots';
    nav.setAttribute('aria-label', 'Scroll down through this page');
    const dots = screens.map((s, i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', s.getAttribute('aria-label') || `Screen ${i + 1}`);
      b.onclick = () => vs.scrollTo({ top: i * vs.clientHeight, behavior: 'smooth' });
      nav.appendChild(b);
      return b;
    });
    outer.appendChild(nav);
    const mark = () => dots.forEach((d, i) => d.setAttribute('aria-current', i === vIndex(vs)));
    vs.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
    mark();
  });

  // ---------- Pop-out reader ----------
  const openReader = key => {
    const tpl = document.getElementById('t-' + key);
    if (!tpl) return;
    lastFocus = document.activeElement;
    readerBody.replaceChildren(tpl.content.cloneNode(true));
    readerBody.scrollTop = 0;
    reader.hidden = false;
    reader.querySelector('.reader__close').focus();
  };
  const closeReader = () => { reader.hidden = true; lastFocus?.focus(); };

  // ---------- Floating windows (POPS! deck, press article) ----------
  const openWin = id => {
    const el = document.getElementById(id);
    if (!el) return;
    lastFocus = document.activeElement;
    el.querySelector('.pops__scroll').scrollTop = 0;
    el.hidden = false;
    win = el;
    el.querySelector('.pops__close').focus();
  };
  const closeWin = () => { if (!win) return; win.hidden = true; win = null; lastFocus?.focus(); };

  // Jump to any page or screen by id (screens inside a stack included)
  const goTo = el => {
    if (!el) return;
    const vs = el.parentElement?.classList.contains('vstack') ? el.parentElement : null;
    go(panels.indexOf(vs ? vs.closest('.panel') : el));
    if (vs) vs.scrollTo({ top: el.offsetTop, behavior: 'smooth' });
  };

  document.addEventListener('click', e => {
    const w = e.target.closest('[data-pops]');
    if (w) return openWin(w.dataset.pops);
    if (e.target.closest('[data-pops-close]')) return closeWin();
    const t = e.target.closest('[data-open],[data-close],[data-step],[data-goto]');
    if (!t) return;
    if (t.dataset.open) openReader(t.dataset.open);
    else if (t.hasAttribute('data-close')) closeReader();
    else if (t.dataset.step) go(index() + Number(t.dataset.step));
    else if (t.dataset.goto) goTo(document.getElementById(t.dataset.goto));
  });
})();
