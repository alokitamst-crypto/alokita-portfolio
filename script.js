(() => {
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- drippy text ---------- */
  document.querySelectorAll('.drip').forEach(el => {
    const text = el.dataset.text || el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    [...text].forEach(ch => {
      const s = document.createElement('span');
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch === ' ' ? '\u00A0' : ch;
      if (ch !== ' ' && Math.random() < 0.4) {
        s.className = 'd';
        s.style.setProperty('--h', (8 + Math.random() * 22).toFixed(0) + 'px');
        s.style.setProperty('--t', (-Math.random() * 4).toFixed(2) + 's');
      }
      el.appendChild(s);
    });
  });

  /* ---------- in utero style wings + ribs backdrop ---------- */
  const utero = document.getElementById('utero');
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const g = mk('g', { fill: '#e6dcc4', stroke: '#e6dcc4', 'stroke-opacity': '.45' });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const a = 8 + i * 11;                       // fan angle
      const len = 250 + Math.sin(i / 10 * Math.PI) * 170;
      const f = mk('path', {
        d: `M0 0 C ${len * .25} -26, ${len * .75} -30, ${len} 0 C ${len * .75} 30, ${len * .25} 26, 0 0Z`,
        transform: `translate(${500 + side * 20} 330) scale(${side} 1) rotate(${-a + 70})`,
        'fill-opacity': (.1 + i * .014).toFixed(3)
      });
      g.appendChild(f);
    }
  }
  for (let i = 0; i < 7; i++) {                   // ribcage
    g.appendChild(mk('path', { d: `M500 ${330 + i * 28} q-${60 - i * 4} -18 -${100 - i * 6} 14 M500 ${330 + i * 28} q${60 - i * 4} -18 ${100 - i * 6} 14`, fill: 'none', 'stroke-width': 3, 'stroke-opacity': '.22' }));
  }
  g.appendChild(mk('path', { d: 'M500 320V540', fill: 'none', 'stroke-width': 5, 'stroke-opacity': '.22' }));
  utero.appendChild(g);

  /* ---------- spirals ---------- */
  document.querySelectorAll('.spiral').forEach(svg => {
    for (const off of [0, Math.PI]) {             // double spiral
      let d = '';
      for (let a = 0; a < 7 * Math.PI * 2; a += 0.15) {
        const r = 2 + a * 2.1;
        d += (d ? 'L' : 'M') + (Math.cos(a + off) * r).toFixed(1) + ' ' + (Math.sin(a + off) * r).toFixed(1);
      }
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d); svg.appendChild(p);
    }
  });

  /* ---------- intro timeline ---------- */
  let phase = 0, timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const toScene = () => {
    timers.forEach(clearTimeout);
    body.classList.remove('is-intro', 't-tape', 't-text', 't-gone');
    body.classList.add('is-scene');
    startSign();
  };
  if (reduce) { toScene(); }
  else {
    at(900, () => body.classList.add('t-tape'));
    at(3300, () => body.classList.add('t-text'));
    at(7000, () => body.classList.add('t-gone'));
    at(7900, toScene);
  }
  document.getElementById('skip').addEventListener('click', toScene);

  /* ---------- open sign orbiting the glitch ---------- */
  const sign = document.getElementById('openSign');
  const frame = document.getElementById('frame');
  let raf, t0 = 0, running = false;
  function startSign() {
    if (running) return; running = true;
    const tick = ts => {
      if (!t0) t0 = ts;
      const t = (ts - t0) / 1000;
      const r = frame.getBoundingClientRect();
      const pad = 34, w = r.width + pad * 2, h = r.height + pad * 2;
      const per = 2 * (w + h);
      let d = ((t * 140) % per);                  // px per second
      let x, y;
      if (d < w) { x = d; y = 0; }
      else if ((d -= w) < h) { x = w; y = d; }
      else if ((d -= h) < w) { x = w - d; y = h; }
      else { d -= w; x = 0; y = h - d; }
      x += r.left - pad + Math.sin(t * 3) * 10;
      y += r.top - pad + Math.cos(t * 2.3) * 8;
      const sw = sign.offsetWidth, sh = sign.offsetHeight;
      sign.style.transform = `translate(${x - sw / 2}px,${y - sh / 2}px) rotate(${Math.sin(t * 2) * 7}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  sign.addEventListener('click', () => {
    cancelAnimationFrame(raf);
    body.classList.remove('is-scene');
    body.classList.add('is-site');
    setTimeout(() => { document.getElementById('scene').style.display = 'none'; }, 1200);
  });

  /* ---------- page turning ---------- */
  document.querySelectorAll('[data-go]').forEach(btn => {
    btn.addEventListener('click', () => {
      const to = document.getElementById('page' + btn.dataset.go);
      document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p === to));
      if (btn.dataset.go === '1') document.getElementById('page1').classList.add('active');
      to.scrollTop = 0;
    });
  });
})();
