(() => {
  const track = document.getElementById('track');
  const panels = [...track.querySelectorAll('.panel')];
  const bar = document.querySelector('.progress span');
  const cur = document.getElementById('cur');
  const reader = document.getElementById('reader');
  const readerBody = document.getElementById('reader-body');
  const pad = n => String(n).padStart(2, '0');
  let win = null;   // currently open floating window (POPS!, press), if any
  const modalOpen = () => !reader.hidden || !!win;
  let lastFocus = null;

  document.getElementById('tot').textContent = pad(panels.length);

  const index = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = i => {
    i = Math.max(0, Math.min(panels.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  };

  // Mouse wheel / trackpad -> one panel per gesture
  let locked = false;
  track.addEventListener('wheel', e => {
    if (modalOpen()) return;
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    e.preventDefault();
    if (locked || Math.abs(d) < 6) return;
    locked = true;
    go(index() + Math.sign(d));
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
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k)) { e.preventDefault(); go(index() + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) { e.preventDefault(); go(index() - 1); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(panels.length - 1);
  });

  // Progress, counter, parallax
  const onScroll = () => {
    const w = track.clientWidth, x = track.scrollLeft;
    bar.style.width = (x / (track.scrollWidth - w || 1)) * 100 + '%';
    cur.textContent = pad(index() + 1);
    panels.forEach((p, i) => p.querySelector('.bg')?.style.setProperty('--shift', ((i * w - x) / w).toFixed(3)));
  };
  track.addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // Reveal text as panels come into view
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => en.isIntersecting && en.target.classList.add('in'));
  }, { root: track, threshold: 0.4 });
  panels.forEach(p => io.observe(p));

  // Pop-out reader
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

  // Floating windows (POPS! deck, press article)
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

  document.addEventListener('click', e => {
    const w = e.target.closest('[data-pops]');
    if (w) return openWin(w.dataset.pops);
    if (e.target.closest('[data-pops-close]')) return closeWin();
    const t = e.target.closest('[data-open],[data-close],[data-step],[data-goto]');
    if (!t) return;
    if (t.dataset.open) openReader(t.dataset.open);
    else if (t.hasAttribute('data-close')) closeReader();
    else if (t.dataset.step) go(index() + Number(t.dataset.step));
    else if (t.dataset.goto) go(panels.indexOf(document.getElementById(t.dataset.goto)));
  });
})();
