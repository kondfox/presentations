/* Shared slide-deck engine.
   Markup: .viewport > .stage#stage > section.slide[data-title] …
   Each slide receives a `slideenter` / `slideleave` event when it becomes active / inactive.
   Build steps: <section class="slide" data-steps="3"> reveals in parts — the slide gets classes
   step-1 … step-N cumulatively; next/prev walk the steps before changing slide.
   Keys: →/Space/PageDown next · ←/PageUp back · Home/End · f fullscreen · Esc all slides (overview).
   Overview: a grid of assets/thumbs/NN.jpg (one per slide; click to jump) with a PDF download when
   <body data-pdf="file.pdf"> names one. Both are built by make-pdf.cjs. */
(function () {
  const slides = [...document.querySelectorAll('.slide')];
  const stage = document.getElementById('stage');

  const nav = document.createElement('nav');
  nav.className = 'chrome';
  nav.innerHTML = `
    <span class="left"><a href="../">← All presentations</a><button data-overview aria-label="All slides">▦ Slides</button></span>
    <div class="dots"></div>
    <div class="right">
      <button data-go="-1" aria-label="Previous slide">←</button>
      <span class="count"></span>
      <button data-go="1" aria-label="Next slide">→</button>
    </div>`;
  document.body.appendChild(nav);
  const dots = nav.querySelector('.dots');
  const count = nav.querySelector('.count');
  slides.forEach((s, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', s.dataset.title || `Slide ${i + 1}`);
    b.onclick = () => go(i);
    dots.appendChild(b);
  });
  nav.querySelectorAll('[data-go]').forEach(b => b.onclick = () => Number(b.dataset.go) > 0 ? next() : prev());

  let cur = -1, step = 0;
  const stepsOf = s => Number(s.dataset.steps) || 0;
  function setStep(n) {
    const s = slides[cur], max = stepsOf(s);
    step = n;
    for (let k = 1; k <= max; k++) s.classList.toggle('step-' + k, k <= n);
    count.textContent = `${cur + 1} / ${slides.length}` + (max ? ` · part ${n}/${max}` : '');
    s.dispatchEvent(new CustomEvent('slidestep', { detail: n }));
  }
  function next() {
    const max = stepsOf(slides[cur]);
    if (max && step < max) setStep(step + 1); else go(cur + 1);
  }
  function prev() {
    if (stepsOf(slides[cur]) && step > 1) setStep(step - 1); else go(cur - 1, true);
  }
  function go(i, fromEnd = false) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur) return;
    slides.forEach((s, k) => {
      const on = k === i, was = k === cur;
      s.classList.toggle('active', on);
      s.querySelectorAll('video').forEach(v => { if (on) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); });
      if (was && !on) s.dispatchEvent(new CustomEvent('slideleave'));
    });
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k <= i));
    count.textContent = `${i + 1} / ${slides.length}`;
    cur = i;
    history.replaceState(null, '', '#' + (i + 1));
    if (stepsOf(slides[i])) setStep(fromEnd ? stepsOf(slides[i]) : 1);
    slides[i].dispatchEvent(new CustomEvent('slideenter'));
  }

  // ---- overview: all slides as thumbnails, plus the PDF download
  const pdf = document.body.dataset.pdf;
  const ov = document.createElement('div');
  ov.className = 'overview'; ov.hidden = true;
  ov.innerHTML = `
    <header>
      <h2>All slides</h2>
      <div class="ov-actions">
        ${pdf ? `<a class="ov-btn" href="${pdf}" download>⬇ Download PDF</a>` : ''}
        <a class="ov-btn" href="../">All presentations</a>
        <button class="ov-btn" data-close>Close · Esc</button>
      </div>
    </header>
    <div class="ov-grid"></div>`;
  document.body.appendChild(ov);
  const thumbs = slides.map((s, i) => {
    const b = document.createElement('button');
    b.className = 'ov-thumb';
    b.innerHTML = `<img loading="lazy" alt="" src="assets/thumbs/${String(i + 1).padStart(2, '0')}.jpg"><span><b>${i + 1}</b> ${s.dataset.title || ''}</span>`;
    b.onclick = () => { overview(false); go(i); };
    ov.querySelector('.ov-grid').appendChild(b);
    return b;
  });
  function overview(on) {
    ov.hidden = !on;
    if (!on) return;
    thumbs.forEach((b, k) => b.classList.toggle('cur', k === cur));
    thumbs[cur].focus(); thumbs[cur].scrollIntoView({ block: 'center' });
  }
  ov.querySelector('[data-close]').onclick = () => overview(false);
  nav.querySelector('[data-overview]').onclick = () => overview(true);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { overview(ov.hidden); return; }
    if (!ov.hidden) return;   // in the overview the keys belong to the grid (Tab / Enter)
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(slides.length - 1);
    else if (e.key === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  });

  let tx = null;
  addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', e => { if (tx === null || !ov.hidden) { tx = null; return; } const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) (dx < 0 ? next : prev)(); tx = null; });

  function fit() { stage.style.transform = `scale(${Math.min(innerWidth / 1600, innerHeight / 900)})`; }
  addEventListener('resize', fit); fit();

  let idleT;
  function wake() { document.body.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => document.body.classList.add('idle'), 2500); }
  addEventListener('mousemove', wake); wake();

  window.deck = { go, next, prev, get current() { return cur; } };
  // start after the page's own scripts have attached their slideenter listeners
  const start = () => go((parseInt(location.hash.slice(1), 10) || 1) - 1);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start);
})();
