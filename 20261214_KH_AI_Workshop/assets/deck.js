(function () {
  'use strict';
  const slides = [...document.querySelectorAll('.slide')];
  const stage = document.getElementById('stage');
  const countEl = document.getElementById('count');
  const bar = document.getElementById('bar');
  let EMBED = false; try { EMBED = window.top !== window; } catch (e) { EMBED = true; }
  // A főoldal keretében: a „← Témák” a keretet zárja be (oldalváltás nélkül, így marad a teljes képernyő)
  if (EMBED) document.addEventListener('click', e => {
    const a = e.target.closest('a.homelink, a.rd-back');
    if (!a) return;
    e.preventDefault(); e.stopPropagation(); parent.postMessage({ khdeck: 'home' }, '*');
  }, true);
  const TOUCH = matchMedia('(hover: none) and (pointer: coarse)').matches || /[?&]touch\b/.test(location.search);
  document.body.classList.toggle('touch', TOUCH);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Workflow-ábra: „Így készül egy ajánlat", Excalidraw-stílusban ---------- */
  const MX = -130, BX = -455, BW = 260;
  const FN = [
    ['start', 't', MX, 0, 60, 'ÜGYFÉLIGÉNY'],
    ['orch', 'a', MX, 130, 60, 'Indítás, beállítás'],
    ['ctx', 'h', MX, 260, 70, 'Ügyfélkontextus'],
    ['ba', 'a', MX, 400, 70, 'Üzleti elemző\n→ BRD'],
    ['clar', 'a', MX, 530, 70, 'Tisztázó\n→ nyitott kérdések'],
    ['pm', 'a', MX, 660, 70, 'Termékmenedzser\n→ PRD'],
    ['scadv', 'a', MX, 790, 60, 'Scope-tanácsadó'],
    ['scope', 'h', MX, 920, 60, 'Scope-döntés'],
    ['tasks', 'a', MX, 1070, 60, 'Feladatlista'],
    ['coder', 'a', MX, 1200, 70, 'Kódoló\n→ prototípus'],
    ['prdv', 'a', MX, 1330, 60, 'PRD-ellenőr'],
    ['accept', 'h', MX, 1460, 60, 'Prototípus elfogadása'],
    ['scrum', 'a', MX, 1610, 70, 'Scrum master\n→ backlog'],
    ['blv', 'a', MX, 1740, 60, 'Backlog-ellenőr'],
    ['plan', 'a', MX, 2060, 70, 'Ajánlatíró\n→ fejezetterv'],
    ['approve', 'h', MX, 2190, 60, 'Terv jóváhagyása'],
    ['chap', 'a', MX, 2340, 70, 'Ajánlatíró\n→ egy fejezet'],
    ['lint', 'p', MX, 2470, 60, 'Stílus-lint szkript'],
    ['style', 'a', MX, 2600, 70, 'Stílusszerkesztő\n→ javítás'],
    ['review', 'h', MX, 2730, 60, 'Fejezet átnézése', 1],
    ['asm', 'p', MX, 2890, 60, 'Összefűző szkript'],
    ['stylef', 'a', MX, 3020, 60, 'Teljes stílusszerkesztés'],
    ['final', 'h', MX, 3160, 60, 'Végső átolvasás'],
    ['facts', 'p', MX, 3310, 60, 'Számellenőrző szkript', 1],
    ['qc', 'a', MX, 3440, 70, 'Minőségellenőrzés\n3 AI-bíráló', 1],
    ['go', 'h', MX, 3570, 60, 'Kimehet?', 1],
    ['tr', 'a', MX, 3700, 60, 'Fordítás', 1],
    ['end', 't', MX, 3830, 60, 'AJÁNLAT ELKÜLDVE'],
    ['est', 'a', BX, 2060, 60, 'Becslő'],
    ['estv', 'a', BX, 2190, 60, 'Becslés-ellenőr'],
    ['xls', 'p', BX, 2320, 70, 'Excel-export\nszkript'],
  ];
  const VB = { x: -560, y: -50, w: 730, h: 3990 };
  function flowSVG() {
    let seed = 20261118;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const j = a => (rnd() - .5) * 2 * a;
    const f = n => n.toFixed(1);
    // egy „kézzel húzott" vonal: enyhén ívelt, a végpontok picit elcsúsznak
    const stroke = (x1, y1, x2, y2, w = 1.6) => {
      const len = Math.hypot(x2 - x1, y2 - y1), b = Math.min(4, len / 40 + 1);
      return `M${f(x1 + j(w))},${f(y1 + j(w))} Q${f((x1 + x2) / 2 + j(b))},${f((y1 + y2) / 2 + j(b))} ${f(x2 + j(w))},${f(y2 + j(w))}`;
    };
    const poly = (pts, closed, passes = 2) => {
      let d = '';
      for (let p = 0; p < passes; p++) for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length]; d += stroke(a[0], a[1], b[0], b[1]);
      }
      return d;
    };
    const arrow = (pts, cls = '') => {
      const [ax, ay] = pts[pts.length - 2], [bx, by] = pts[pts.length - 1];
      const ang = Math.atan2(by - ay, bx - ax); let d = poly(pts, false);
      for (const s of [-1, 1]) { const a = ang + Math.PI + s * .46; d += stroke(bx, by, bx + Math.cos(a) * 15, by + Math.sin(a) * 15, .8); }
      return `<path class="e ${cls}" d="${d}"/>`;
    };
    const hachure = (x, y, w, h) => {
      let d = '';
      for (let k = x + y + 11; k < x + w + y + h - 4; k += 10.5) {
        const x1 = Math.min(k - y, x + w), x2 = Math.max(k - (y + h), x);
        d += stroke(x1 - 3, k - x1 + 3, x2 + 3, k - x2 - 3, 1.2);
      }
      return d;
    };
    const N = {}; FN.forEach(n => { N[n[0]] = { x: n[2], y: n[3], h: n[4], cx: n[2] + BW / 2, cy: n[3] + n[4] / 2 }; });
    let s = `<svg class="fl" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" role="img" aria-label="Az ajánlatadási workflow ábrája">`;
    // fő folyam
    const main = FN.filter(n => n[2] === MX).map(n => n[0]);
    const D = { cy: 1930 }; // „párhuzamosan" rombusz
    for (let i = 0; i < main.length - 1; i++) {
      const a = N[main[i]], b = N[main[i + 1]];
      if (main[i] === 'blv') { s += arrow([[0, a.y + a.h + 6], [0, D.cy - 66]]) + arrow([[0, D.cy + 66], [0, b.y - 6]]); }
      else s += arrow([[0, a.y + a.h + 6], [0, b.y - 6]]);
    }
    s += `<path class="e" d="${poly([[0, D.cy - 60], [120, D.cy], [0, D.cy + 60], [-120, D.cy]], true)}"/>`;
    s += `<text class="lbl" x="0" y="${D.cy}" text-anchor="middle" dominant-baseline="central" style="font-size:19px;fill:#c9cedb">párhuzamosan</text>`;
    // becslési ág
    const bcx = BX + BW / 2;
    s += arrow([[-126, D.cy], [bcx, D.cy], [bcx, N.est.y - 6]]);
    s += arrow([[bcx, N.est.y + 66], [bcx, N.estv.y - 6]]) + arrow([[bcx, N.estv.y + 66], [bcx, N.xls.y - 6]]);
    s += arrow([[BX + BW + 6, 2355], [-178, 2355], [-178, 2366], [-136, 2366]], 'dash vio');
    s += `<text class="lbl vio" x="${BX + 4}" y="2424">a beruházás fejezet megvárja</text><text class="lbl vio" x="${BX + 4}" y="2446">a végleges óraszámokat</text>`;
    s += `<text class="lbl" x="${bcx + 14}" y="${D.cy - 14}">becslés</text><text class="lbl" x="14" y="2030">ajánlat</text>`;
    // visszacsatolások
    const loop = (from, to, off, label, lx, ly) => {
      const a = N[from], b = N[to], ty = b.cy + (off > 100 ? -12 : 6);
      let r = arrow([[a.x - 6, a.cy], [a.x - off, a.cy], [a.x - off, ty], [b.x - 6, ty]]);
      if (label) label.split('\n').forEach((t, i) => { r += `<text class="lbl" x="${lx}" y="${ly + i * 21}" text-anchor="end">${t}</text>`; });
      return r;
    };
    s += loop('prdv', 'tasks', 44, 'elutasítva\n(max. 3)', -188, 1222);
    s += loop('accept', 'tasks', 214, 'módosítás', -356, 1300);
    s += loop('blv', 'scrum', 44, 'elutasítva', -188, 1712);
    s += loop('estv', 'est', 28);
    s += loop('approve', 'plan', 44);
    s += loop('review', 'chap', 44, 'következő\nfejezet', -188, 2570);
    s += loop('stylef', 'asm', 44, 'újrafűzés', -188, 2990);
    // dobozok
    FN.slice().sort((a, b) => a[3] - b[3]).forEach((n, i) => {
      const [, t, x, y, h, label, opt] = n, cx = x + BW / 2, cy = y + h / 2, lines = label.split('\n');
      s += `<g class="n ${t}${opt ? ' opt' : ''}" style="--i:${i % 9}"><rect class="bg" x="${x}" y="${y}" width="${BW}" height="${h}" rx="6"/>`;
      if (t !== 't') s += `<path class="hach" pathLength="1" d="${hachure(x, y, BW, h)}"/>`;
      s += `<path class="bx" d="${poly([[x, y], [x + BW, y], [x + BW, y + h], [x, y + h]], true)}"/>`;
      s += `<text x="${cx}" y="${cy - (lines.length - 1) * 12}">${lines.map((l, k) => `<tspan x="${cx}" dy="${k ? 24 : 0}">${l}</tspan>`).join('')}</text></g>`;
    });
    return s + '</svg>';
  }
  const flowMarkup = flowSVG();
  document.querySelectorAll('[data-flow]').forEach(el => {
    el.innerHTML = `<div class="mask"><div class="scroller">${flowMarkup}</div></div>`;
    const dispH = 716 * VB.h / VB.w;
    el.querySelector('.scroller').style.setProperty('--travel', Math.round(dispH - 764) + 'px');
  });


  /* ---------- QR-kódok ---------- */
  document.querySelectorAll('[data-qr]').forEach(el => {
    const q = qrcode(0, 'M'); q.addData(el.dataset.qr); q.make();
    el.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  });
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => deck.go(Number(b.dataset.go))));

  /* ---------- Szakmai háttér: idővonal (a szélességek az évekkel arányosak) ---------- */
  const career = [
    { years: 8, color: '#e20074', logos: [['../assets/logos/iwiw.png', 'iWiW'], ['../assets/logos/freemail.svg', 'freemail'], ['../assets/logos/telekom.svg', 'Telekom']] },
    { years: 5, color: '#3fbf7f', logos: [['../assets/logos/greenfox.png', 'Green Fox Academy', 'sq gfa']] },
    { years: 1, color: '#f7cf61', logos: [['../assets/logos/bridge.svg', 'Bridge']] },
    { years: 2, color: '#ffc2d6', logos: [['../assets/logos/bobcats-logo.png', 'Bobcats Coding', 'sq']] },
    { now: true, color: '#1fa3dd', logos: [['../assets/logos/attrecto-logo.png', 'Attrecto']] },
  ];
  if (document.getElementById('careerSlide')) (function buildTimeline() {
    const tl = document.getElementById('timeline');
    const fill = tl.querySelector('.fill'), seps = tl.querySelector('.seps');
    const NOW_UNITS = 3.5;
    const total = career.reduce((s, c) => s + (c.years || NOW_UNITS), 0);
    const FILL_START = 0.4, FILL_DUR = 2.6;
    const easeInv = p => Math.pow(p, 0.8);
    let acc = 0;
    career.forEach((c, i) => {
      const units = c.years || NOW_UNITS;
      const startP = acc / total;
      acc += units;
      if (i < 4) fill.style.setProperty('--p' + (i + 1), (acc / total * 100) + '%');
      if (i > 0) { const s = document.createElement('span'); s.style.left = (startP * 100) + '%'; seps.appendChild(s); }
      const stop = document.createElement('div');
      stop.className = 'stop ' + (i % 2 ? 'down' : 'up') + (i === 0 || c.now ? ' edge-l' : '') + (c.now ? ' now' : '');
      const at = c.years === 1 ? startP + units / total / 2 : startP;
      stop.style.left = (at * 100) + '%';
      stop.style.setProperty('--c', c.color);
      stop.style.setProperty('--t', (FILL_START + easeInv(at) * FILL_DUR).toFixed(2) + 's');
      const logos = c.logos.map(([src, alt, cls]) => `<div class="lg ${cls || ''}"><img src="${src}" alt="${alt}"></div>`).join('');
      const yrs = c.now ? `<b>Most</b><span>Attrecto</span>` : `<b>${c.years}</b><span>év</span>`;
      stop.innerHTML = `<div class="stem"></div><div class="pin"></div><div class="tcard"><div class="lgs">${logos}</div><div class="yrs">${yrs}</div></div>`;
      tl.appendChild(stop);
    });
  })();
  let yearsRaf = 0;
  if (document.getElementById('careerSlide')) document.getElementById('careerSlide').addEventListener('slideenter', () => {
    const el = document.getElementById('years');
    const target = career.reduce((s, c) => s + (c.years || 0), 0);
    cancelAnimationFrame(yearsRaf);
    if (reduced) { el.textContent = target; return; }
    const t0 = performance.now() + 400, dur = 2600;
    el.textContent = '0';
    const tick = now => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur));
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) yearsRaf = requestAnimationFrame(tick);
    };
    yearsRaf = requestAnimationFrame(tick);
  });
  if (document.getElementById('careerSlide')) document.getElementById('careerSlide').addEventListener('slideleave', () => { cancelAnimationFrame(yearsRaf); document.getElementById('years').textContent = '16'; });

  /* ---------- Bunsday-mozaik: 9×6 rács, öt 2×2-es videó + 34 fotó ---------- */
  (function buildMosaic() {
    const BIG = ['v12.mp4', 'v21.mp4', 'v33.mp4', 'v38.mp4', 'v39.mp4'];
    const PHOTOS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '13', '14', '15', '16', '17', '18', '19', '20', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '34', '35', '36', '37'].map(n => 'p' + n + '.jpg');
    const m = document.getElementById('mosaic');
    if (!m) return;
    const bigPos = [[1, 1], [8, 1], [3, 4], [6, 3], [8, 5]];
    const items = [...BIG.map((f, i) => ({ f, pos: bigPos[i] })), ...PHOTOS.map(f => ({ f }))];
    const order = items.map((_, i) => i).sort(() => Math.random() - 0.5);
    const START = 0.5, END = 4.1, step = (END - START) / (items.length - 1);
    items.forEach((it, i) => {
      const t = document.createElement('div');
      t.className = 'tile';
      if (it.pos) { t.style.gridColumn = `${it.pos[0]} / span 2`; t.style.gridRow = `${it.pos[1]} / span 2`; }
      t.style.setProperty('--d', (START + order.indexOf(i) * step).toFixed(2) + 's');
      t.style.setProperty('--rot', ((Math.random() - 0.5) * 16).toFixed(1) + 'deg');
      const src = '../assets/bunsday/' + it.f;
      t.innerHTML = it.f.endsWith('.mp4') ? `<video src="${src}" muted loop playsinline preload="auto"></video>` : `<img src="${src}" alt="" loading="eager">`;
      m.appendChild(t);
    });
  })();

  /* ---------- Élő oldal: az iframe az első megjelenéskor töltődik be (alatta a képernyőkép marad) ---------- */
  document.querySelectorAll('.slide[data-site]').forEach(s => {
    s.addEventListener('slideenter', () => {
      const view = s.querySelector('.bview'), frame = s.querySelector('.bframe');
      if (TOUCH || view.querySelector('iframe')) return; // érintőképernyőn a képernyőkép marad: az iframe elnyelné a húzást
      const f = document.createElement('iframe');
      f.src = s.dataset.site; f.loading = 'eager'; f.title = s.dataset.title;
      f.onload = () => frame.classList.add('loaded');
      view.appendChild(f);
    });
  });

  /* ---------- Nagyítás: [data-zoom] képre kattintva teljes méretben; kattintás vagy Esc zárja ---------- */
  const lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('data-noclick', '');
  lb.innerHTML = '<img alt=""><span class="cap">Kattints vagy nyomd meg az Esc-et a bezáráshoz</span>';
  document.body.appendChild(lb);
  const lbImg = lb.querySelector('img');
  const lbClose = () => { lb.classList.remove('open'); };
  document.querySelectorAll('[data-zoom]').forEach(el => {
    el.setAttribute('data-noclick', '');
    el.addEventListener('click', e => {
      e.stopPropagation();
      const img = el.tagName === 'IMG' ? el : el.querySelector('img');
      lbImg.src = el.dataset.zoom || img.src; lbImg.alt = img.alt || '';
      lb.scrollTop = 0; lbImg.classList.toggle('tall', img.naturalHeight > img.naturalWidth); lb.classList.add('open');
    });
  });
  lb.addEventListener('click', e => { e.stopPropagation(); lbClose(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    e.stopImmediatePropagation();
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) return; // görgetés a nagy képen
    e.preventDefault(); lbClose();
  }, true);

  /* ---------- Zenei videó: kattintásra a kereten belül indul (file://-ról a YouTube nem engedi a beágyazást, ott új lapon nyílik) ---------- */
  document.querySelectorAll('.slide[data-video]').forEach(s => {
    const id = s.dataset.video, box = s.querySelector('.bview');
    box.addEventListener('click', () => {
      if (box.querySelector('iframe')) return;
      if (location.protocol === 'file:') { window.open('https://www.youtube.com/watch?v=' + id, '_blank'); return; }
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = s.dataset.title;
      box.appendChild(f);
    });
    s.addEventListener('slideleave', () => { const f = box.querySelector('iframe'); if (f) f.remove(); });
  });

  /* ---------- Csoportmunka-időzítő ---------- */
  (function () {
    const box = document.getElementById('timer'); if (!box) return;
    const out = document.getElementById('timerT'), goBtn = box.querySelector('[data-t="go"]');
    let total = 10 * 60, left = total, endAt = 0, tick = 0;
    const show = () => {
      const s = Math.max(0, Math.ceil(left));
      out.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      box.classList.toggle('over', left <= 0);
      box.classList.toggle('running', !!tick && left > 0);
      goBtn.textContent = tick ? 'Szünet' : (left < total && left > 0 ? 'Folytatás' : 'Indítás');
    };
    const stop = () => { clearInterval(tick); tick = 0; };
    const start = () => {
      if (left <= 0) left = total;
      endAt = Date.now() + left * 1000;
      tick = setInterval(() => { left = (endAt - Date.now()) / 1000; if (left <= 0) { left = 0; stop(); } show(); }, 250);
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.t;
      if (a === 'go') { tick ? stop() : start(); }
      else if (a === 'reset') { stop(); left = total; }
      else {
        const d = Number(a) * 60;
        if (!tick && left === total) { total = Math.max(300, total + d); left = total; }
        else { left = Math.max(0, left + d); if (tick) endAt = Date.now() + left * 1000; }
      }
      show();
    });
    show();
  })();

  /* ---------- Automatizációs animációk (a Cosys-deckből, magyarítva) ---------- */
const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const ANIMS = {};
const fmt = min => { const h = Math.floor(min / 60), m = Math.floor(min % 60), s = Math.floor((min * 60) % 60); return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; };
// animate a number over time
function tween(ms, fn, ease = t => t) { return new Promise(res => { const t0 = performance.now(); const tick = now => { const p = Math.min(1, (now - t0) / ms); fn(ease(p)); p < 1 ? requestAnimationFrame(tick) : res(); }; requestAnimationFrame(tick); }); }
const easeOut = t => 1 - Math.pow(1 - t, 3);
async function typeInto(el, text, ms = 28) { el.textContent = ''; for (const ch of text) { el.textContent += ch; await wait(ms); } }

/* =====================================================================
   1 · /peti — one config by hand (15 min) vs. any number with the skill (~1 min)
   ===================================================================== */
ANIMS.peti = !document.getElementById('boxPeti') ? null : (() => {
  const box = document.getElementById('boxPeti');
  const STAGES = ['beolvasás', 'sorok', 'párosítás', 'konfig írása', 'validálás', 'pull request'];
  const N = 12;
  box.innerHTML = `
    <div class="panel" style="left:0;top:0;width:540px;height:430px"><span class="ph">Előtte · kézzel</span>
      <div class="cfg" style="left:24px;top:64px"><div class="t">konfig #1</div>
        ${['partner', 'venue', 'campaign', 'products', 'invitations', 'staff', 'fees', 'review'].map(f => `<div class="row"><span>${f}</span><span class="v"><i></i></span></div>`).join('')}</div>
      <div class="clock" style="left:340px;top:90px">
        <svg viewBox="0 0 150 150" width="150" height="150"><circle cx="75" cy="75" r="66" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="10"/>
          <circle class="arc" cx="75" cy="75" r="66" fill="none" stroke="#9fbcff" stroke-width="10" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-90 75 75)"/></svg>
        <div class="lbl">00:00</div><div class="sub">konfigonként</div></div>
    </div>
    <div class="panel" style="left:580px;top:0;right:0;height:430px"><span class="ph">Utána · automatizálva</span>
      <div class="term" style="left:24px;right:270px;top:52px"><span class="pr">❯ </span><span class="cmd"></span><span class="cur"></span></div>
      ${STAGES.map((s, i) => `<span class="stg" data-s="${i}" style="left:${90 + i * 140}px;top:172px">${s}</span>`).join('')}
      <div class="sheet" style="left:24px;top:232px"><div class="t">▦ táblázat</div>${'<i></i>'.repeat(9)}</div>
      <div class="rows"></div>
      <div class="cnt"><div class="v big"><span class="n">0</span><span style="font-size:22px;color:var(--muted)"> konfig</span></div><div class="l t">eltelt idő 00:00</div></div>
    </div>
    <div class="race panel" style="left:0;right:0;bottom:0;height:200px"><span class="cap">${N} KONFIG</span>
      <div class="lane" style="top:56px"><span class="nm">Kézzel</span><span class="trk"><span class="fbar" style="background:linear-gradient(90deg,#6f5fe0,#9fbcff)"></span></span><span class="val"><span class="vt">0 perc</span><small>${N} × 15 perc</small></span></div>
      <div class="lane" style="top:118px"><span class="nm"><code>/peti</code></span><span class="trk"><span class="fbar" style="background:var(--mint)"></span></span><span class="val"><span class="vt">0 perc</span><small>akárhány konfigra</small></span></div>
    </div>`;
  box.querySelector('.cnt').style.cssText = 'right:24px;top:42px;left:auto';
  const fill = [...box.querySelectorAll('.cfg .v i')], arc = box.querySelector('.arc'), clk = box.querySelector('.clock .lbl');
  const cmd = box.querySelector('.cmd'), pills = [...box.querySelectorAll('.stg')], rows = box.querySelector('.rows');
  const cnt = box.querySelector('.cnt .n'), el = box.querySelector('.cnt .t');
  const lanes = [...box.querySelectorAll('.race .lane')];
  let runId = 0;
  async function run() {
    const id = ++runId, alive = () => id === runId;
    fill.forEach(f => f.style.width = '0'); arc.style.strokeDashoffset = 1; clk.textContent = '00:00';
    cmd.textContent = ''; pills.forEach(p => p.className = 'stg'); rows.innerHTML = ''; cnt.textContent = '0'; el.textContent = 'eltelt idő 00:00';
    lanes.forEach(l => { l.querySelector('.fbar').style.width = '0'; l.querySelector('.vt').textContent = '0 perc'; });
    await wait(700); if (!alive()) return;

    // Before: one config, field by field, the clock runs to 15:00
    const T = 4200;
    tween(T, p => { arc.style.strokeDashoffset = 1 - p; clk.textContent = fmt(p * 15); });
    for (let i = 0; i < fill.length; i++) {
      await tween(T / fill.length - 40, p => fill[i].style.width = (p * 100) + '%');
      if (!alive()) return;
    }
    clk.textContent = '15:00';
    await wait(600); if (!alive()) return;

    // After: type the command, every row flows through the pipeline in parallel
    await typeInto(cmd, '/peti https://docs.google.com/spreadsheets/d/…', 24); if (!alive()) return;
    await wait(300);
    const chips = Array.from({ length: N }, (_, i) => {
      const c = document.createElement('div'); c.className = 'rowchip'; c.textContent = 'sor ' + (i + 1);
      c.style.left = '83px'; c.style.top = (262 + (i % 6) * 26) + 'px'; c.style.opacity = 0; rows.appendChild(c); return c;   // two columns of six
    });
    const simT0 = performance.now();
    const elTimer = setInterval(() => { if (!alive()) return clearInterval(elTimer); el.textContent = 'eltelt idő ' + fmt(Math.min(1, (performance.now() - simT0) / 5200)); }, 50);
    for (let s = 0; s < STAGES.length; s++) {
      pills.forEach((p, k) => p.className = 'stg' + (k === s ? ' on' : k < s ? ' done' : ''));
      chips.forEach((c, i) => {
        const x = 90 + s * 140 + (i < 6 ? -40 : 40), y = 240 + (i % 6) * 30;
        c.animate([{ left: c.style.left, top: c.style.top, opacity: c.style.opacity || 0 }, { left: x + 'px', top: y + 'px', opacity: 1 }],
          { duration: 600, delay: i * 25, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).finished.then(() => { c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.opacity = 1; });
      });
      await wait(860); if (!alive()) return clearInterval(elTimer);
    }
    pills.forEach(p => p.className = 'stg done');
    chips.forEach((c, i) => setTimeout(() => { c.classList.add('ok'); c.textContent = '✓ cfg ' + (i + 1); cnt.textContent = i + 1; }, i * 40));
    await wait(700); clearInterval(elTimer); el.textContent = 'eltelt idő ≈ 01:00 · PR megnyitva'; if (!alive()) return;
    await wait(900); if (!alive()) return;

    // Race: the same N configs, both ways, on the same clock
    const [hand, skill] = lanes, total = N * 15;
    tween(500, p => { skill.querySelector('.fbar').style.width = (p * (1 / total) * 100 + p * .6) + '%'; skill.querySelector('.vt').textContent = '≈ 1 perc'; });
    await tween(3600, p => { hand.querySelector('.fbar').style.width = (p * 100) + '%'; const m = p * total; hand.querySelector('.vt').textContent = m >= 60 ? (m / 60).toFixed(1).replace('.0', '') + ' óra' : Math.round(m) + ' perc'; }, easeOut);
    if (!alive()) return;
    hand.querySelector('.vt').textContent = '3 óra';
    await wait(4500); if (alive()) run();
  }
  return { start: run, stop() { runId++; } };
})();

/* =====================================================================
   2 · /campaign-config — a sheet + an assets folder become a branded app config
   ===================================================================== */
ANIMS.campaign = !document.getElementById('boxCampaign') ? null : (() => {
  const box = document.getElementById('boxCampaign');
  const B = { b1: '#3a2a5e', b2: '#c4507a', acc: '#ffc46b', name: 'Lumen & Oak', mono: 'L&O' };   // fictional brand
  const STEPS = ['Táblázat letöltése', 'Képek letöltése és tömörítése', 'Téma meghatározása', 'Konfigurációs bejegyzések', 'Commit és pull request'];
  box.innerHTML = `
    <div class="incard sheetc" style="left:0;top:0;width:330px"><div class="t">▦ Testreszabási táblázat</div>
      <div class="kv"><span>brand</span><b>${B.name}</b></div>
      <div class="kv"><span>headline</span><b>Taste the season</b></div>
      <div class="kv"><span>subtitle</span><b>Tell us what you think</b></div>
      <div class="kv"><span>primary</span><b><span class="sw" style="background:${B.b2}"></span>${B.b2}</b></div>
      <div class="kv"><span>accent</span><b><span class="sw" style="background:${B.acc}"></span>${B.acc}</b></div>
      <div class="kv"><span>button</span><b>Get started</b></div>
      <div class="kv"><span>survey</span><b>How would you rate it?</b></div></div>
    <div class="incard assets" style="left:0;top:340px;width:330px"><div class="t">📁 Képek mappája</div>
      <div class="imgs">${[['logo', `radial-gradient(circle at 35% 30%, ${B.acc}, ${B.b2})`], ['hero', `linear-gradient(135deg, ${B.b1}, ${B.b2} 60%, ${B.acc})`], ['bg', `linear-gradient(160deg, #1d1530, ${B.b1})`]]
        .map(([n, g]) => `<div class="img" data-i="${n}"><div class="th" style="background:${g}"></div><div class="sz">${n}.png · <span>2.4 MB</span></div></div>`).join('')}</div></div>
    <div class="term" style="left:400px;top:0;width:560px"><span class="pr">❯ </span><span class="cmd"></span><span class="cur"></span></div>
    <div class="steps" style="left:400px;top:92px;width:560px">${STEPS.map((s, i) => `<div class="step"><span class="n">${i + 1}</span>${s}</div>`).join('')}</div>
    <div class="badge" style="left:400px;top:430px">✓ app-konfig · téma · szövegek · kérdőív · PR megnyitva</div>
    <div class="cmp" style="left:400px;top:510px;width:620px">
      <div class="r"><span class="nm">Kézzel</span><span class="trk"><span class="fbar" style="background:linear-gradient(90deg,#6f5fe0,#9fbcff)"></span></span><span class="vt">≈ 1 nap</span></div>
      <div class="r"><span class="nm"><code>/campaign-config</code></span><span class="trk"><span class="fbar" style="background:var(--mint)"></span></span><span class="vt">≈ 5 perc</span></div>
    </div>
    <div class="phone" style="left:1100px;top:-14px"><div class="screen" style="--b1:${B.b1};--b2:${B.b2};--acc:${B.acc}">
      <div class="notch"></div>
      <div class="scr wf" style="top:76px;height:76px;width:76px;left:50%;translate:-50% 0;border-radius:50%"></div>
      <div class="scr wf" style="top:170px;height:130px"></div>
      <div class="scr wf" style="top:318px;height:26px;right:80px"></div>
      <div class="scr wf" style="top:356px;height:14px;right:120px"></div>
      <div class="scr wf" style="top:398px;height:66px"></div>
      <div class="logo" style="background:radial-gradient(circle at 35% 30%, ${B.acc}, ${B.b2})">${B.mono}</div>
      <div class="hero" style="background:linear-gradient(135deg, ${B.b1}, ${B.b2} 60%, ${B.acc})"></div>
      <div class="ttl"></div><div class="sub2"></div>
      <div class="q">How would you rate it?<div class="stars">★★★★★</div></div>
      <div class="cta">Get started</div>
    </div></div>`;
  const cmd = box.querySelector('.cmd'), steps = [...box.querySelectorAll('.step')], badge = box.querySelector('.badge');
  const cmp = box.querySelector('.cmp'), cmpBars = [...cmp.querySelectorAll('.fbar')];
  const screen = box.querySelector('.screen'), logo = box.querySelector('.logo'), hero = box.querySelector('.hero'), ttl = box.querySelector('.ttl'), sub = box.querySelector('.sub2'), q = box.querySelector('.q');
  const sheet = box.querySelector('.sheetc'), assets = box.querySelector('.assets');
  const center = el => { const r = el.getBoundingClientRect(), b = box.getBoundingClientRect(), k = b.width / box.offsetWidth; return { x: (r.left + r.width / 2 - b.left) / k, y: (r.top + r.height / 2 - b.top) / k }; };
  let runId = 0;
  async function flyEl(html, from, to, ms = 900) {
    const f = document.createElement('div'); f.className = 'fly'; f.innerHTML = html; box.appendChild(f);
    await f.animate([{ left: from.x + 'px', top: from.y + 'px', opacity: 0, transform: 'scale(.8)' }, { opacity: 1, offset: .2 }, { left: to.x + 'px', top: to.y + 'px', opacity: 1, transform: 'scale(1)' }],
      { duration: ms, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).finished;
    f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }).finished.then(() => f.remove());
  }
  const setStep = i => steps.forEach((s, k) => s.className = 'step' + (k === i ? ' on' : k < i ? ' done' : ''));
  async function run() {
    const id = ++runId, alive = () => id === runId;
    box.querySelectorAll('.fly').forEach(f => f.remove());
    cmd.textContent = ''; setStep(-1); badge.style.opacity = 0; screen.classList.remove('themed');
    badge.getAnimations().forEach(x => x.cancel());
    cmp.style.opacity = 0; cmpBars.forEach(b => b.style.width = '0');
    [logo, hero, q].forEach(e => { e.getAnimations().forEach(a => a.cancel()); e.style.opacity = 0; }); ttl.textContent = ''; sub.textContent = '';
    box.querySelectorAll('.img .sz span').forEach(s => s.textContent = '2.4 MB');
    await wait(700); if (!alive()) return;
    await typeInto(cmd, `/campaign-config <sheet> <assets> "${B.name}"`, 26); if (!alive()) return;
    await wait(300);

    setStep(0);
    sheet.animate([{ boxShadow: '0 0 0 0 rgba(31,200,245,0)' }, { boxShadow: '0 0 0 6px rgba(31,200,245,.25)' }, { boxShadow: '0 0 0 0 rgba(31,200,245,0)' }], { duration: 900 });
    await wait(1000); if (!alive()) return;

    setStep(1);
    for (const sp of box.querySelectorAll('.img .sz span')) { await tween(380, p => sp.textContent = (2.4 - p * 2).toFixed(1) + ' MB'); if (!alive()) return; }
    await wait(300); if (!alive()) return;

    setStep(2);
    const ph = center(screen);
    await flyEl(`<span class="sw" style="width:40px;height:40px;border-radius:10px;background:${B.b2};display:block"></span>`, center(sheet), ph, 800); if (!alive()) return;
    screen.classList.add('themed');
    await wait(700); if (!alive()) return;

    setStep(3);
    const imgs = [...box.querySelectorAll('.img .th')];
    await flyEl(`<div style="width:56px;height:56px;border-radius:50%;background:${imgs[0].style.background}"></div>`, center(imgs[0]), center(logo), 700); if (!alive()) return;
    logo.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 500, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'forwards' });
    await flyEl(`<div style="width:90px;height:60px;border-radius:10px;background:${imgs[1].style.background}"></div>`, center(imgs[1]), center(hero), 700); if (!alive()) return;
    hero.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' });
    await typeInto(ttl, 'Taste the season', 35); await typeInto(sub, 'Tell us what you think', 22); if (!alive()) return;
    q.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 500, fill: 'forwards' });
    await wait(700); if (!alive()) return;

    setStep(4);
    await wait(900); if (!alive()) return;
    setStep(5);
    badge.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 500, fill: 'forwards' });
    // ~1 working day by hand vs ~5 minutes with the skill (bar lengths to scale: 5 min of 8 h)
    await wait(700); if (!alive()) return;
    cmp.style.opacity = 1;
    tween(400, p => cmpBars[1].style.width = (p * 5 / 480 * 100 + p * .8) + '%');
    await tween(2200, p => cmpBars[0].style.width = (p * 100) + '%', easeOut); if (!alive()) return;
    await wait(5000); if (alive()) run();
  }
  return { start: run, stop() { runId++; } };
})();

/* =====================================================================
   3 · Bidding — invitations in, proposals out; New York skyline behind
   ===================================================================== */
ANIMS.bidding = !document.getElementById('boxBidding') ? null : (() => {
  const box = document.getElementById('boxBidding');
  const W = 1472;
  const ST = [['📨', 'Ajánlatkérések'], ['🔎', 'Olvasás, kivonatolás'], ['⚖️', 'Go / no-go'], ['📐', 'Pályázat vázlata'], ['👤', 'Emberi átnézés'], ['🏁', 'Beadva']];
  const X = ST.map((_, i) => 110 + i * (W - 220) / (ST.length - 1)), Y = 70;
  // a simple skyline silhouette (illustrative), drawn as one outline path
  const bld = [[0, 60], [40, 90], [70, 70], [110, 130], [150, 95], [175, 160], [215, 110], [250, 120], [290, 200], [300, 228], [310, 200], [345, 140], [385, 100], [420, 150],
    [460, 115], [500, 175], [540, 125], [560, 210], [572, 222], [584, 210], [620, 150], [660, 110], [700, 135], [740, 90], [780, 160], [820, 120], [860, 180], [880, 196], [900, 180],
    [940, 130], [980, 100], [1020, 145], [1060, 110], [1100, 170], [1140, 125], [1180, 150], [1220, 95], [1260, 120], [1300, 80], [1340, 110], [1380, 70], [1420, 90], [1472, 60]];
  let d = 'M0,230'; bld.forEach(([x, h], i) => { const px = i ? bld[i - 1][0] : 0; d += ` L${px},${230 - h} L${x},${230 - h}`; }); d += ' L1472,230';
  const wins = []; bld.forEach(([x, h], i) => { if (!i) return; const x0 = bld[i - 1][0]; for (let wy = 230 - h + 14; wy < 222; wy += 16) for (let wx = x0 + 8; wx < x - 8; wx += 12) if (Math.random() < .35) wins.push([wx, wy]); });
  box.innerHTML = `
    ${X.slice(0, -1).map((x, i) => `<div class="link" style="left:${x + 46}px;top:${Y}px;width:${X[i + 1] - x - 92}px"></div>`).join('')}
    ${ST.map(([ic, lb], i) => `<div class="node" data-n="${i}" style="left:${X[i]}px;top:${Y}px"><div class="ci">${ic}</div><div class="lb">${lb}</div></div>`).join('')}
    <svg class="sky" viewBox="0 0 1472 230" preserveAspectRatio="none"><path class="outline" d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
      ${wins.map(([x, y]) => `<rect class="win" x="${x}" y="${y}" width="5" height="7" rx="1"/>`).join('')}</svg>
    <div class="cnt" style="top:auto;bottom:250px;right:10px"><div class="v big">0</div><div class="l">beadott pályázat</div></div>`;
  const nodes = [...box.querySelectorAll('.node')], outline = box.querySelector('.outline'), winEls = [...box.querySelectorAll('.win')], cntV = box.querySelector('.cnt .v');
  const BIDS = [   // illustrative
    { k: 'RFP', n: 'Library renovation · Brooklyn', go: true },
    { k: 'ITB', n: 'Parking structure · Staten Island', go: false },
    { k: 'RFQ', n: 'School addition · The Bronx', go: true },
    { k: 'RFP', n: 'Mixed-use tower · Queens', go: true },
  ];
  let runId = 0, winTimer = 0;
  const on = i => { nodes[i].classList.add('on'); setTimeout(() => nodes[i].classList.remove('on'), 700); };
  async function moveTo(el, x, ms = 800) {
    await el.animate([{ left: el.style.left }, { left: x + 'px' }], { duration: ms, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).finished;
    el.style.left = x + 'px'; el.getAnimations().forEach(a => a.cancel());
  }
  async function process(b, slot, alive) {
    const y = 200 + slot * 0;
    const el = document.createElement('div'); el.className = 'bid';
    el.innerHTML = `<div class="k">${b.k}</div><div class="n">${b.n}</div><span class="tag"></span>`;
    el.style.left = (X[0] - 40) + 'px'; el.style.top = y + 'px'; box.appendChild(el);
    el.animate([{ opacity: 0, transform: 'translateY(-20px)' }, { opacity: 1, transform: 'none' }], { duration: 400 });
    on(0); await wait(500); if (!alive()) return;
    await moveTo(el, X[1]); if (!alive()) return; on(1);
    const f = document.createElement('div'); f.className = 'facts';
    f.innerHTML = `<div><span>Határidő</span><b>12 nap múlva</b></div><div><span>Scope</span><b>${b.n.split(' · ')[0]}</b></div><div><span>Követelmények</span><b>✓ ✓ ✓ ✓</b></div><div><span>Illeszkedés</span><b>${b.go ? 'erős' : 'gyenge'}</b></div>`;
    f.style.left = X[1] + 'px'; f.style.top = (y + 52) + 'px'; box.appendChild(f);
    f.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 400, fill: 'forwards' });
    await wait(1300); if (!alive()) return;
    f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => f.remove());
    await moveTo(el, X[2]); if (!alive()) return; on(2);
    const tag = el.querySelector('.tag');
    tag.textContent = b.go ? 'GO' : 'NO-GO';
    tag.style.cssText = b.go ? 'opacity:1;background:rgba(47,179,122,.2);color:#18804f' : 'opacity:1;background:rgba(229,83,75,.2);color:#b13a33';
    await wait(800); if (!alive()) return;
    if (!b.go) { await el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(60px) rotate(-8deg)' }], { duration: 700, fill: 'forwards' }).finished; el.remove(); return; }
    await moveTo(el, X[3]); if (!alive()) return; on(3);
    const bl = document.createElement('div'); bl.className = 'blocks'; bl.style.left = X[3] + 'px'; bl.style.top = (y + 56) + 'px';
    bl.innerHTML = [['Referenciák', '#7cf3d0'], ['Csapat', '#9fbcff'], ['Megközelítés', '#ffc46b'], ['Díj', '#7fb8ff']].map(([t, c]) => `<div class="blk" style="background:${c}">${t}</div>`).join('');
    box.appendChild(bl);
    for (const [i, k] of [...bl.children].entries()) k.animate([{ opacity: 0, transform: 'translateX(-30px)' }, { opacity: 1, transform: 'none' }], { duration: 350, delay: i * 180, fill: 'forwards' });
    await wait(1400); if (!alive()) return;
    bl.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-30px) scale(.6)' }], { duration: 400, fill: 'forwards' }).finished.then(() => bl.remove());
    el.querySelector('.k').textContent = 'PÁLYÁZAT';
    await moveTo(el, X[4]); if (!alive()) return; on(4);
    tag.textContent = 'JÓVÁHAGYVA'; tag.style.cssText = 'opacity:1;background:rgba(47,179,122,.2);color:#18804f';
    await wait(900); if (!alive()) return;
    await moveTo(el, X[5]); if (!alive()) return; on(5);
    cntV.textContent = Number(cntV.textContent) + 1;
    await el.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.6)' }], { duration: 500, delay: 300, fill: 'forwards' }).finished; el.remove();
  }
  async function run() {
    const id = ++runId, alive = () => id === runId;
    box.querySelectorAll('.bid,.facts,.blocks').forEach(e => e.remove()); cntV.textContent = '0';
    outline.getAnimations().forEach(a => a.cancel()); winEls.forEach(w => w.style.opacity = 0);
    outline.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 3500, easing: 'ease-in-out', fill: 'forwards' });
    clearInterval(winTimer);
    winTimer = setInterval(() => { if (!alive()) return clearInterval(winTimer); const w = winEls[Math.floor(Math.random() * winEls.length)]; if (w) w.style.opacity = w.style.opacity > 0 ? 0 : (.4 + Math.random() * .5); }, 120);
    await wait(900); if (!alive()) return;
    // bids follow one another, overlapping: the pipeline is never idle
    const jobs = BIDS.map((b, i) => wait(i * 3300).then(() => alive() && process(b, i, alive)));
    await Promise.all(jobs); if (!alive()) return;
    await wait(3000); if (alive()) run();
  }
  return { start: run, stop() { runId++; clearInterval(winTimer); } };
})();

document.querySelectorAll('.slide[data-anim]').forEach(s => {
  const a = ANIMS[s.dataset.anim];
  if (!a) return;
  s.addEventListener('slideenter', () => a.start());
  s.addEventListener('slideleave', () => a.stop());
});


  /* ---------- Felpörgő számok ---------- */
  const rafs = new WeakMap();
  function countUp(el, dur, delay) {
    const target = Number(el.dataset.count), suf = el.dataset.suffix || '';
    cancelAnimationFrame(rafs.get(el));
    if (reduced) { el.textContent = target + suf; return; }
    const t0 = performance.now() + delay;
    const tick = now => {
      const p = Math.max(0, Math.min(1, (now - t0) / dur));
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) rafs.set(el, requestAnimationFrame(tick));
    };
    el.textContent = '0' + suf; rafs.set(el, requestAnimationFrame(tick));
  }
  function runCounts(slide, n, silent) {
    slide.querySelectorAll('[data-count]').forEach(el => {
      const back = el.closest('.back'), frag = el.closest('.f1, .f2, .f3, .f4, .f5');
      const at = back ? 1 : frag ? Number([...frag.classList].find(c => /^f\d$/.test(c)).slice(1)) : 0;
      if (at === n && !silent) countUp(el, 1100, back ? 700 : 0);
      else { cancelAnimationFrame(rafs.get(el)); el.textContent = el.dataset.count + (el.dataset.suffix || ''); }
    });
  }

  /* ---------- Lapozás ---------- */
  let cur = -1, step = 0;
  const stepsOf = s => Number(s.dataset.steps) || 0;
  function refresh() {
    const s = slides[cur], max = stepsOf(s);
    countEl.textContent = `${cur + 1} / ${slides.length}`;
    bar.style.width = ((cur + (max ? step / (max + 1) : 0) + 1) / slides.length * 100) + '%';
    renderPresenter();
  }
  function setStep(n, silent) {
    const s = slides[cur], max = stepsOf(s);
    step = n;
    for (let k = 1; k <= max; k++) s.classList.toggle('step-' + k, k <= n);
    runCounts(s, n, silent);
    s.dispatchEvent(new CustomEvent('slidestep', { detail: { step: n, silent: !!silent } }));
    refresh();
  }
  function go(i, fromEnd) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur) return;
    const prevS = slides[cur];
    slides.forEach((s, k) => {
      const on = k === i; s.classList.toggle('active', on);
      s.querySelectorAll('video').forEach(v => { if (on) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); });
    });
    if (prevS) prevS.dispatchEvent(new CustomEvent('slideleave'));
    cur = i;
    try { history.replaceState(null, '', '#' + (i + 1)); } catch (e) {}
    if (i > 0) startTimer();
    setStep(fromEnd ? stepsOf(slides[i]) : 0, true);
    slides[i].dispatchEvent(new CustomEvent('slideenter'));
  }
  function next() { if (step < stepsOf(slides[cur])) setStep(step + 1); else go(cur + 1); }
  function prev() { if (step > 0) setStep(step - 1); else go(cur - 1, true); }

  /* Teljes képernyő. Ha a főoldal keretben nyitotta meg (teljes képernyős módban), a főoldal kezeli,
     így a témák közti váltáskor sem lép ki belőle a böngésző. */
  function toggleFs() {
    if (EMBED) { parent.postMessage({ khdeck: 'fs' }, '*'); return; }
    const d = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const r = (d.requestFullscreen || d.webkitRequestFullscreen).call(d); if (r && r.catch) r.catch(() => {}); }
  }
  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (reading) return;
    if (ovOpen) return ovKey(e);
    if (k === 'Escape' || k === 'o' || k === 'O') { e.preventDefault(); openOv(); return; }
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(slides.length - 1);
    else if (k === 'n' || k === 'N') openPresenter();
    else if (k === 't' || k === 'T') resetTimer();
    else if (k === 'f' || k === 'F') { e.preventDefault(); toggleFs(); }
  }
  document.addEventListener('keydown', onKey);
  document.addEventListener('click', e => {
    if (ovOpen || reading || e.target.closest('a, button, [data-noclick]')) return;
    if (e.clientX < innerWidth * (TOUCH ? 0.3 : 0.12)) prev(); else next();
  });
  document.getElementById('bprev').onclick = prev;
  document.getElementById('bnext').onclick = next;
  document.getElementById('bov').onclick = () => openOv();
  const bfs = document.getElementById('bfs');
  if (EMBED || document.fullscreenEnabled || document.webkitFullscreenEnabled) bfs.onclick = toggleFs;
  else bfs.remove(); // iPhone-on nincs teljes képernyős mód
  // Húzás: csak a vízszintes, és csak ha nincs ránagyítva a dia
  let tx = null, ty = 0;
  addEventListener('touchstart', e => { tx = e.touches.length === 1 ? e.touches[0].clientX : null; ty = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
    if (ovOpen || reading || (window.visualViewport && visualViewport.scale > 1.05)) return;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : prev)();
  });

  const vp = document.querySelector('.viewport');
  function fit() { stage.style.transform = `scale(${Math.min(vp.clientWidth / 1600, vp.clientHeight / 900)})`; }
  addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250)); fit();
  let idleT;
  function wake() { document.body.classList.remove('idle'); clearTimeout(idleT); if (TOUCH) return; idleT = setTimeout(() => document.body.classList.add('idle'), 2500); }
  addEventListener('mousemove', wake); wake();

  /* ---------- Áttekintés (Esc) és PDF: minden dia a végállapotában ---------- */
  const ov = document.getElementById('ov'), ovGrid = document.getElementById('ovgrid'), printHost = document.getElementById('print');
  let ovOpen = false, ovSel = 0;
  // Egy dia másolata a végállapotában: minden lépés lefutott, a kártya a megoldás oldalán áll, a számlálók a végértéken.
  function staticClone(i) {
    const src = slides[i], c = src.cloneNode(true), max = stepsOf(src);
    c.classList.add('active', 'static');
    for (let k = 1; k <= max; k++) c.classList.add('step-' + k);
    c.querySelectorAll('.notes').forEach(n => n.remove());
    c.querySelectorAll('[data-count]').forEach(el => { el.textContent = el.dataset.count + (el.dataset.suffix || ''); });
    c.querySelectorAll('[id]').forEach(el => { if (!el.closest('svg')) el.removeAttribute('id'); });
    return c;
  }
  window.__staticClone = staticClone; // a mobil előnézeti képek generálásához
  function sizeOv() { const f = ovGrid.querySelector('.tframe'); if (f) ov.style.setProperty('--ts', f.clientWidth / 1600); }
  function markOv() { [...ovGrid.children].forEach((t, i) => t.classList.toggle('sel', i === ovSel)); }
  function openOv() {
    if (!ovGrid.children.length) slides.forEach((sl, i) => {
      const b = document.createElement('button');
      b.className = 'thumb'; b.type = 'button';
      b.innerHTML = `<div class="tframe"><div class="tscale pagebg"></div></div><span class="cap"><b>${i + 1}</b>${sl.dataset.title}</span>`;
      b.querySelector('.tscale').appendChild(staticClone(i));
      b.onclick = () => { closeOv(); go(i); };
      ovGrid.appendChild(b);
    });
    ovOpen = true; ovSel = cur; ov.classList.add('open'); document.body.classList.remove('idle');
    sizeOv(); markOv();
    ovGrid.children[ovSel].scrollIntoView({ block: 'nearest' });
  }
  function closeOv() { ovOpen = false; ov.classList.remove('open'); }
  function ovKey(e) {
    const k = e.key, n = slides.length, move = d => { ovSel = Math.max(0, Math.min(n - 1, ovSel + d)); markOv(); ovGrid.children[ovSel].scrollIntoView({ block: 'nearest' }); };
    if (k === 'Escape' || k === 'o' || k === 'O') closeOv();
    else if (k === 'Enter' || k === ' ') { closeOv(); go(ovSel); }
    else if (k === 'ArrowRight') move(1); else if (k === 'ArrowLeft') move(-1);
    else if (k === 'ArrowDown') move(4); else if (k === 'ArrowUp') move(-4);
    else return;
    e.preventDefault();
  }
  addEventListener('resize', () => { if (ovOpen) sizeOv(); });
  document.getElementById('ovclose').onclick = closeOv;
  function buildPrint() {
    printHost.innerHTML = '';
    slides.forEach((sl, i) => { if (sl.hasAttribute('data-nopdf')) return; /* személyes diák: a PDF-ből kimaradnak */ const pg = document.createElement('div'); pg.className = 'pdf-page pagebg'; pg.appendChild(staticClone(i)); printHost.appendChild(pg); });
  }
  async function exportPDF() {
    buildPrint();
    const title = document.title;
    document.title = 'KH-AI-workshop_Tamas-Peter'; // a böngésző ezt ajánlja fájlnévnek
    try { await document.fonts.ready; } catch (e) {}
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const done = () => { printHost.innerHTML = ''; document.title = title; removeEventListener('afterprint', done); };
    addEventListener('afterprint', done);
    window.print();
  }
  document.getElementById('pdfbtn').onclick = exportPDF;

  /* ---------- Mobil olvasó nézet: álló, keskeny képernyőn a diák egymás alatt, végállapotban ---------- */
  var reading = false;
  const reader = document.createElement('div');
  reader.className = 'reader';
  reader.innerHTML = `<div class="rd-head"><a class="rd-back" href="../">← Témák</a><div class="rd-t"><h3></h3><p>${slides.length} dia · görgess lefelé</p></div></div><div class="rd-list"></div><p class="rd-tip">Fordítsd el a telefont az animált, lapozható nézethez.</p>`;
  reader.querySelector('h3').textContent = document.title.split(' – ')[0];
  document.body.appendChild(reader);
  const rdList = reader.querySelector('.rd-list');
  const portraitMQ = matchMedia('(orientation: portrait) and (max-width: 820px)');
  let lastRead = 0;
  function sizeReader() { const f = rdList.querySelector('.tframe'); if (f) reader.style.setProperty('--ts', f.clientWidth / 1600); }
  function syncReader() {
    const want = portraitMQ.matches;
    if (want === reading) { if (reading) sizeReader(); return; }
    if (want) {
      if (!rdList.children.length) slides.forEach((sl, i) => {
        const d = document.createElement('div');
        d.className = 'rd-item';
        // Előre lerenderelt képek (mobil/N.jpg): a telefonnak nem kell a teljes dia-DOM-ot kirajzolnia
        d.innerHTML = `<div class="tframe rd-img"><img src="mobil/${i + 1}.jpg" alt="" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async" width="1600" height="900"></div><span class="cap"><b>${i + 1}</b>${sl.dataset.title}</span>`;
        rdList.appendChild(d);
      });
      if (ovOpen) closeOv();
      reading = true; lastRead = Math.max(cur, 0); document.body.classList.add('reading');
      sizeReader();
      if (cur > 0) rdList.children[cur].scrollIntoView({ block: 'center' });
    } else {
      reading = false; document.body.classList.remove('reading');
      go(lastRead); fit();
    }
  }
  reader.addEventListener('scroll', () => {
    const mid = innerHeight / 2; let bd = Infinity;
    [...rdList.children].forEach((el, i) => { const r = el.getBoundingClientRect(); const dd = Math.abs((r.top + r.bottom) / 2 - mid); if (dd < bd) { bd = dd; lastRead = i; } });
  }, { passive: true });
  portraitMQ.addEventListener ? portraitMQ.addEventListener('change', syncReader) : portraitMQ.addListener(syncReader);
  addEventListener('resize', () => { if (reading) sizeReader(); });
  setTimeout(syncReader, 0);

  /* ---------- Előadói nézet (külön ablak, a közönség nem látja) ---------- */
  const durs = slides.map(s => Number(s.dataset.dur) || 0);
  const starts = durs.map((_, i) => durs.slice(0, i).reduce((a, b) => a + b, 0));
  const total = durs.reduce((a, b) => a + b, 0);
  const mmss = t => { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  let pw = null, t0 = null;
  function startTimer() { if (t0 === null) t0 = Date.now(); }
  function resetTimer() { t0 = null; renderClock(); }
  const PRESENTER = `<!DOCTYPE html><html lang="hu"><head><meta charset="UTF-8"><title>Előadói nézet – AI workshop</title><style>
    *{box-sizing:border-box} body{margin:0;background:#0d1120;color:#eef0f6;font-family:"Avenir Next","Segoe UI",system-ui,sans-serif;display:flex;flex-direction:column;height:100vh}
    header{display:flex;justify-content:space-between;align-items:center;gap:24px;padding:18px 28px;border-bottom:1px solid rgba(255,255,255,.12)}
    #pos{font-size:15px;letter-spacing:.14em;text-transform:uppercase;color:#9aa3b8} #title{font-size:30px;font-weight:700;margin-top:4px}
    #clock{font-size:54px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1;text-align:right} #clock.late{color:#ff8f7a}
    #plan{font-size:15px;color:#9aa3b8;text-align:right;margin-top:6px}
    main{flex:1;overflow:auto;padding:22px 28px}
    main ul{margin:0;padding-left:1.1em} main li{font-size:27px;line-height:1.35;margin:0 0 14px} main em{color:#cbc4ff;font-style:normal;font-size:.85em}
    footer{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:14px 28px;border-top:1px solid rgba(255,255,255,.12);font-size:17px;color:#9aa3b8}
    footer b{color:#eef0f6} button{font:inherit;color:#eef0f6;background:rgba(255,255,255,.1);border:0;border-radius:8px;padding:9px 16px;cursor:pointer} button:hover{background:rgba(255,255,255,.2)}
    #stepinfo{color:#ff8a3d;font-weight:600}
  </style></head><body>
    <header><div><div id="pos"></div><div id="title"></div></div><div><div id="clock">0:00</div><div id="plan"></div></div></header>
    <main id="notes"></main>
    <footer><div><span id="stepinfo"></span> <span id="next"></span></div><div><button id="reset">Óra nullázása</button> <button id="prev">←</button> <button id="nxt">→</button></div></footer>
  </body></html>`;
  function openPresenter() {
    if (pw && !pw.closed) { pw.focus(); return; }
    pw = window.open('', 'kh-ws-presenter', 'width=980,height=720');
    if (!pw) { alert('A böngésző letiltotta az előadói ablakot – engedélyezd a felugró ablakokat ehhez az oldalhoz.'); return; }
    pw.document.open(); pw.document.write(PRESENTER); pw.document.close();
    pw.document.addEventListener('keydown', onKey);
    pw.document.getElementById('prev').onclick = prev;
    pw.document.getElementById('nxt').onclick = next;
    pw.document.getElementById('reset').onclick = resetTimer;
    renderPresenter();
  }
  function renderClock() {
    if (!pw || pw.closed) return;
    const el = pw.document.getElementById('clock'); if (!el) return;
    const t = t0 === null ? 0 : (Date.now() - t0) / 1000;
    el.textContent = mmss(t);
    el.classList.toggle('late', t > starts[cur] + durs[cur] + 20);
  }
  function renderPresenter() {
    if (!pw || pw.closed || cur < 0) return;
    const d = pw.document, s = slides[cur], max = stepsOf(s);
    if (!d.getElementById('notes')) return;
    d.getElementById('pos').textContent = `${cur + 1} / ${slides.length}`;
    d.getElementById('title').textContent = s.dataset.title;
    d.getElementById('plan').textContent = `terv: ${mmss(starts[cur])}–${mmss(starts[cur] + durs[cur])} · összesen ${mmss(total)}`;
    const n = s.querySelector('.notes');
    d.getElementById('notes').innerHTML = n ? n.innerHTML : '';
    d.getElementById('stepinfo').textContent = max && step < max ? `Még ${max - step} kattintás ezen a slide-on ·` : '';
    const nx = slides[cur + 1];
    d.getElementById('next').innerHTML = nx ? `Következik: <b>${nx.dataset.title}</b>` : '<b>Vége</b>';
    renderClock();
  }
  setInterval(renderClock, 500);
  addEventListener('beforeunload', () => { if (pw && !pw.closed) pw.close(); });

  // #7 → 7. slide; #7.1 → 7. slide, 1. lépés (pl. megfordított kártya)
  const [h1, h2] = location.hash.slice(1).split('.').map(n => parseInt(n, 10));
  go((h1 || 1) - 1);
  if (h2) setStep(Math.min(h2, stepsOf(slides[cur])), true);
  window.deck = { go, next, prev, setStep, openOv, closeOv, buildPrint };
})();
