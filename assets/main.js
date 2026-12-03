(() => {
  const track = document.getElementById('track');
  const panels = [...track.querySelectorAll('.panel')];
  const bar = document.querySelector('.progress span');
  const dotsNav = document.querySelector('.dots');
  const reader = document.getElementById('reader');
  const readerBody = document.getElementById('reader-body');
  let lastFocus = null;

  // Dots
  const dots = panels.map((p, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Section ${i + 1}`);
    b.onclick = () => go(i);
    dotsNav.appendChild(b);
    return b;
  });

  const index = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = i => {
    i = Math.max(0, Math.min(panels.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  };

  // Vertical wheel -> one panel per gesture
  let locked = false;
  track.addEventListener('wheel', e => {
    if (!reader.hidden) return;
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(d) < 4) return;
    e.preventDefault();
    if (locked) return;
    locked = true;
    go(index() + Math.sign(d));
    setTimeout(() => (locked = false), 700);
  }, { passive: false });

  // Keyboard
  addEventListener('keydown', e => {
    if (!reader.hidden) { if (e.key === 'Escape') closeReader(); return; }
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(index() + 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(index() - 1); }
    if (e.key === 'Home') go(0);
    if (e.key === 'End') go(panels.length - 1);
  });

  // Progress, parallax, active dot
  const onScroll = () => {
    const w = track.clientWidth, x = track.scrollLeft;
    const max = track.scrollWidth - w || 1;
    bar.style.width = (x / max) * 100 + '%';
    panels.forEach((p, i) => p.querySelector('.bg')?.style.setProperty('--shift', ((i * w - x) / w).toFixed(3)));
    const cur = index();
    dots.forEach((d, i) => d.setAttribute('aria-current', i === cur));
  };
  track.addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // Reveal text as panels enter
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => en.isIntersecting && en.target.classList.add('in'));
  }, { root: track, threshold: 0.45 });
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
  document.addEventListener('click', e => {
    const open = e.target.closest('[data-open]');
    if (open) openReader(open.dataset.open);
    if (e.target.closest('[data-close]')) closeReader();
  });
})();
