/* Bone Crusher — анимации лендинга. GSAP + ScrollTrigger + SplitText, Lenis. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => matchMedia('(max-width: 860px)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  document.documentElement.classList.add('js');

  const ready = (fn) => (document.readyState === 'loading' ? addEventListener('DOMContentLoaded', fn) : fn());

  ready(() => {
    const G = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
    if (G && ST) G.registerPlugin(ST); if (G && Split) G.registerPlugin(Split);

    /* ---------- smooth scroll ---------- */
    let lenis = null;
    if (!reduce && window.Lenis && !isMobile()) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      if (G && ST) { lenis.on('scroll', ST.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
      else { const r = (t) => { lenis.raf(t); requestAnimationFrame(r); }; requestAnimationFrame(r); }
      $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
        const id = a.getAttribute('href'); if (id.length < 2) return; const el = $(id); if (!el) return;
        e.preventDefault(); lenis.scrollTo(el, { offset: id === '#top' ? 0 : -70, duration: 1.4 });
      }));
    }

    /* ---------- header ---------- */
    const hdr = $('[data-hdr]'); let lastY = 0;
    const onScroll = () => {
      const y = scrollY;
      hdr.classList.toggle('is-solid', y > 40);
      hdr.classList.toggle('is-hidden', y > 600 && y > lastY + 4);
      if (y < lastY - 4) hdr.classList.remove('is-hidden');
      lastY = y;
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();

    /* ---------- sticky buy bar (mobile) ---------- */
    const sbar = $('[data-sbar]'), hero = $('[data-hero]'), buy = $('#buy');
    if (sbar && hero) {
      let heroOut = false, buyIn = false;
      const upd = () => sbar.classList.toggle('is-on', heroOut && !buyIn);
      new IntersectionObserver(([e]) => { heroOut = !e.isIntersecting; upd(); }, { threshold: 0.05 }).observe(hero);
      if (buy) new IntersectionObserver(([e]) => { buyIn = e.isIntersecting; upd(); }, { threshold: 0.15 }).observe(buy);
    }

    /* ---------- HERO: смерч из отходов вокруг измельчителя ---------- */
    const vortex = initVortex();

    /* ---------- footer logo: scan reveal + glow за курсором ---------- */
    $$('[data-logo]').forEach((w) => {
      if (reduce) { w.classList.add('in'); return; }
      new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { w.classList.add('in'); o.disconnect(); } }), { threshold: 0.3 }).observe(w);
      const g = $('.flogo__glow', w);
      w.addEventListener('pointermove', (e) => { const r = g.getBoundingClientRect(); w.classList.add('hov'); g.style.setProperty('--mx', e.clientX - r.left + 'px'); g.style.setProperty('--my', e.clientY - r.top + 'px'); });
      w.addEventListener('pointerleave', () => { w.classList.remove('hov'); g.style.removeProperty('--mx'); g.style.removeProperty('--my'); });
    });

    /* ---------- reviews: drag + progress ---------- */
    $$('[data-drag]').forEach((el) => {
      const bar = $('[data-rvbar]');
      const upd = () => { if (!bar) return; const max = el.scrollWidth - el.clientWidth; const vis = el.clientWidth / el.scrollWidth; bar.style.width = vis * 100 + '%'; bar.style.left = (max > 0 ? (el.scrollLeft / max) * (1 - vis) * 100 : 0) + '%'; };
      el.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
      let down = false, sx = 0, sl = 0, moved = false;
      el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; el.classList.add('is-drag'); });
      addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 3) moved = true; el.scrollLeft = sl - dx; });
      addEventListener('pointerup', () => { if (!down) return; down = false; el.classList.remove('is-drag'); });
      el.addEventListener('click', (e) => { if (moved) e.preventDefault(); }, true);
    });

    /* ---------- specs: на десктопе все группы раскрыты ---------- */
    const specs = $$('[data-spec]');
    const syncSpecs = () => specs.forEach((d, i) => { if (!isMobile()) d.open = true; else if (!d.dataset.touched) d.open = i === 0; });
    specs.forEach((d) => d.querySelector('summary').addEventListener('click', (e) => { if (!isMobile()) e.preventDefault(); else d.dataset.touched = 1; }));
    syncSpecs(); addEventListener('resize', syncSpecs);

    /* ---------- magnetic & tilt ---------- */
    if (!reduce && matchMedia('(hover: hover)').matches) {
      $$('[data-magnetic]').forEach((el) => {
        el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; el.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`; });
        el.addEventListener('pointerleave', () => { el.style.transform = ''; });
      });
      $$('[data-tilt]').forEach((el) => {
        el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(0)`; });
        el.addEventListener('pointerleave', () => { el.style.transform = ''; });
      });
    }

    if (!G || !ST || reduce) {
      $$('[data-reveal]').forEach((e) => { e.style.opacity = 1; e.style.transform = 'none'; });
      initCrush(null);
      return;
    }

    /* ---------- intro ---------- */
    const tl = G.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero__wm span', { yPercent: 110, opacity: 0, duration: 1.4, stagger: 0.12 })
      .from('.hero__product', { y: 160, opacity: 0, duration: 1.6 }, 0.15)
      .from('.drain', { scale: 0.6, opacity: 0, duration: 1.4, transformOrigin: '50% 50%' }, 0.1)
      .from('.hero__content > *', { y: 30, opacity: 0, duration: 1, stagger: 0.07 }, 0.45)
      .from('[data-float], .hero .stamp', { scale: 0.6, opacity: 0, duration: 1, stagger: 0.1, ease: 'back.out(1.8)' }, 0.9);

    // плавающие карточки
    $$('[data-float]').forEach((el, i) => G.to(el, { y: i % 2 ? 10 : -12, duration: 3 + i * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    $$('[data-spin]').forEach((el) => G.to(el, { rotation: '+=360', duration: 24, ease: 'none', repeat: -1 }));

    // hero на скролле: смерч ускоряется, всё затягивается в слив, слово раскалывается
    ST.create({
      trigger: hero, start: 'top top', end: 'bottom top', scrub: true,
      onUpdate: (s) => vortex && vortex.setBoost(s.progress),
    });
    G.to('.hero__product', { yPercent: 18, scale: 0.9, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    G.to('.hero__wm span:first-child', { xPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    G.to('.hero__wm span:last-child', { xPercent: 14, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

    /* ---------- заголовки: строки выезжают из-под маски ---------- */
    if (Split) document.fonts.ready.then(() => {
      $$('[data-split]').forEach((h) => {
        if (h.closest('.hero')) {
          const s = new SplitText(h, { type: 'lines', mask: 'lines' });
          G.from(s.lines, { yPercent: 110, duration: 1.2, stagger: 0.1, ease: 'expo.out', delay: 0.5 });
          return;
        }
        const s = new SplitText(h, { type: 'lines', mask: 'lines' });
        G.from(s.lines, { yPercent: 110, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
      });
      ST.refresh();
    });

    /* ---------- reveal ---------- */
    ST.batch('[data-reveal]', { start: 'top 88%', onEnter: (els) => G.to(els, { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }) });

    /* ---------- параллакс ---------- */
    $$('[data-parallax]').forEach((el) => G.fromTo(el, { yPercent: 0 }, { yPercent: +el.dataset.parallax, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('[data-clip]').forEach((el) => G.from(el, { clipPath: 'inset(100% 0 0 0 round 28px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 80%' } }));
    $$('[data-pop]').forEach((el) => G.from(el, { scale: 0, rotation: -60, duration: 1.2, ease: 'back.out(2)', scrollTrigger: { trigger: el, start: 'top 85%' } }));

    /* ---------- tech: продукт «собирается», точки и карточки ---------- */
    G.from('.tech__prod', { y: 80, scale: 0.85, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.tech__grid', start: 'top 75%' } });
    G.from('.hot', { scale: 0, duration: 0.6, stagger: 0.12, ease: 'back.out(3)', scrollTrigger: { trigger: '.tech__grid', start: 'top 55%' } });
    G.from('.tech__float', { y: 40, rotation: 8, opacity: 0, duration: 1, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.tech__grid', start: 'top 55%' } });

    /* ---------- счётчики ---------- */
    $$('[data-count]').forEach((el) => {
      const raw = el.textContent.trim(); const m = raw.match(/^([\d]+)(?:,(\d+))?$/); if (!m) return;
      const dec = m[2] ? m[2].length : 0; const end = parseFloat(raw.replace(',', '.')); const o = { v: 0 };
      el.textContent = (0).toFixed(dec).replace('.', ',');
      G.to(o, { v: end, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => { el.textContent = o.v.toFixed(dec).replace('.', ','); } });
    });

    /* ---------- buy ---------- */
    G.from('.shop', { y: 120, rotationX: 18, opacity: 0, duration: 1.4, stagger: 0.15, ease: 'expo.out', transformOrigin: '50% 100%', scrollTrigger: { trigger: '.shops', start: 'top 85%' } });
    G.from('.stamp--buy', { scale: 1.8, opacity: 0, duration: 0.7, ease: 'power4.in', scrollTrigger: { trigger: '.shops', start: 'top 65%' }, onComplete: () => G.fromTo('.shops', { x: -3 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,0.3)' }) });
    G.to('.buy__rings', { scale: 1.06, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });

    /* ---------- 60 секунд ---------- */
    initCrush({ G, ST });
  });

  /* =================================================================
     Смерч: отходы летят по спирали-воронке вокруг измельчителя
     и исчезают в сливе; крошки рисуются на canvas (перед и за корпусом).
  ================================================================= */
  function initVortex() {
    const stage = $('[data-vortex]'); if (!stage) return null;
    const items = $$('.vx-item', stage);
    const cBack = $('.vx-canvas--back', stage), cFront = $('.vx-canvas--front', stage);
    const xb = cBack.getContext('2d'), xf = cFront.getContext('2d');
    const prod = $('.hero__product', stage), drain = $('.drain', stage);
    let W = 0, H = 0, dpr = 1, geo = null, boost = 0, mx = 0, my = 0, visible = true;

    const size = () => {
      const r = stage.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1);
      [cBack, cFront].forEach((c) => { c.width = W * dpr; c.height = H * dpr; });
      xb.setTransform(dpr, 0, 0, dpr, 0, 0); xf.setTransform(dpr, 0, 0, dpr, 0, 0);
      const d = drain.getBoundingClientRect(), p = prod.getBoundingClientRect();
      const cx = d.left - r.left + d.width / 2, cy = d.top - r.top + d.height * 0.5;
      geo = { cx, cy, top: Math.max(40, p.top - r.top - 20), rTop: Math.min(W * 0.48, p.width * 1.55), rBot: d.width * 0.2, k: 0.3 };
    };
    size(); addEventListener('resize', size);
    new ResizeObserver(size).observe(stage);

    // параметры частиц
    const rnd = (a, b) => a + Math.random() * (b - a);
    const mk = (big) => ({ t: Math.random(), a: rnd(0, Math.PI * 2), sp: rnd(0.55, 0.85), rot: rnd(-1, 1), rs: rnd(-2, 2), big, s: big ? 1 : rnd(1.2, 3.6), c: Math.random() < 0.25 ? '232,48,46' : Math.random() < 0.5 ? '236,233,227' : '170,150,120' });
    const big = items.map((el, i) => Object.assign(mk(true), { el, t: i / items.length, a: (i / items.length) * Math.PI * 2 * 1.7 }));
    const dust = Array.from({ length: isMobile() ? 70 : 140 }, () => mk(false));

    stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5; });
    stage.addEventListener('pointerleave', () => { mx = my = 0; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(stage);

    const pos = (p) => {
      const t = p.t, e = t * t; // ускорение к сливу
      const r = lerp(geo.rTop, geo.rBot, Math.pow(t, 0.8));
      const yc = lerp(geo.top, geo.cy, Math.pow(t, 1.3));
      const x = geo.cx + Math.cos(p.a) * r + mx * 60 * (1 - t);
      const y = yc + Math.sin(p.a) * r * geo.k + my * 40 * (1 - t);
      const sc = lerp(1, 0.18, e);
      const op = t < 0.08 ? t / 0.08 : t > 0.86 ? Math.max(0, (1 - t) / 0.14) : 1;
      return { x, y, sc, op, front: Math.sin(p.a) > 0 };
    };

    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      requestAnimationFrame(loop);
      if (!visible || !geo) return;
      const speed = reduce ? 0 : 1 + boost * 4;
      xb.clearRect(0, 0, W, H); xf.clearRect(0, 0, W, H);
      // крошки
      for (const p of dust) {
        p.t += dt * 0.12 * p.sp * speed; p.a += dt * (1.1 + p.t * 3.2) * speed;
        if (p.t >= 1) { p.t = 0; p.a = rnd(0, Math.PI * 2); }
        const q = pos(p); const ctx = q.front ? xf : xb;
        ctx.globalAlpha = q.op * 0.85; ctx.fillStyle = `rgb(${p.c})`;
        ctx.beginPath(); ctx.ellipse(q.x, q.y, p.s * q.sc * 2.2 + 0.4, p.s * q.sc + 0.3, p.a + Math.PI / 2, 0, Math.PI * 2); ctx.fill();
        // хвост
        ctx.globalAlpha = q.op * 0.18; ctx.strokeStyle = `rgb(${p.c})`; ctx.lineWidth = p.s * q.sc;
        const q2 = pos({ ...p, a: p.a - 0.18 }); ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q2.x, q2.y); ctx.stroke();
      }
      xb.globalAlpha = xf.globalAlpha = 1;
      // крупные отходы
      for (const p of big) {
        p.t += dt * 0.085 * p.sp * speed; p.a += dt * (0.8 + p.t * 2.6) * speed; p.rot += dt * p.rs * speed;
        if (p.t >= 1) { p.t = 0; p.a = rnd(0, Math.PI * 2); }
        const q = pos(p);
        p.el.style.zIndex = q.front ? 6 : 4;
        p.el.style.opacity = q.op;
        p.el.style.transform = `translate(${q.x}px, ${q.y}px) translate(-50%,-50%) scale(${q.sc}) rotate(${p.rot}rad)`;
      }
    };
    requestAnimationFrame(loop);
    return { setBoost: (v) => { boost = v; } };
  }

  /* =================================================================
     60 секунд: кость трескается, раскалывается, превращается в крошку
     и уходит вниз. Кольцо 0→60, этапы 01→04. Привязано к скроллу.
  ================================================================= */
  function initCrush(lib) {
    const sec = $('[data-crush]'); if (!sec) return;
    const cv = $('.bone-canvas', sec), num = $('[data-sixty]', sec), bar = $('.dial__bar', sec);
    const stages = $('.stages', sec), lis = $$('.stages li', sec);
    const ctx = cv.getContext('2d'); const img = new Image(); img.src = cv.dataset.bone;
    let W = 0, H = 0, parts = [], ready = false, prog = 0;

    const size = () => {
      const r = cv.getBoundingClientRect(); const dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (img.complete && img.naturalWidth) build(); draw();
    };
    const build = () => {
      // пиксели кости → частицы
      const bh = H * 0.8, bw = bh * (img.naturalWidth / img.naturalHeight);
      const off = document.createElement('canvas'); off.width = Math.max(1, bw | 0); off.height = Math.max(1, bh | 0);
      const o = off.getContext('2d'); o.drawImage(img, 0, 0, off.width, off.height);
      const data = o.getImageData(0, 0, off.width, off.height).data; parts = [];
      const step = Math.max(2, Math.round(bh / 110));
      for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) {
        const i = (y * off.width + x) * 4; if (data[i + 3] < 120) continue;
        parts.push({ x, y, c: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`, piece: y < off.height * 0.36 ? 0 : y < off.height * 0.68 ? 1 : 2, d: Math.random() * 0.45 + (y / off.height) * 0.1, sw: Math.random() * Math.PI * 2, r: step * (0.6 + Math.random() * 0.6) });
      }
      cv._bw = bw; cv._bh = bh; cv._off = off; cv._step = step; ready = true;
    };
    img.onload = () => { build(); draw(); };

    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const draw = () => {
      if (!W) return; ctx.clearRect(0, 0, W, H);
      if (!ready) return;
      const p = prog, bw = cv._bw, bh = cv._bh;
      const ox = W / 2 - bw / 2, oy = H * 0.06; const ang = -0.6;
      const drainX = W * 0.45, drainY = H * 1.05;
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(ang); ctx.translate(-W / 2, -H / 2);
      if (p < 0.22) {
        // целая кость, дрожит всё сильнее
        const sh = (p / 0.22) * 4; ctx.drawImage(cv._off, ox + (Math.random() - 0.5) * sh, oy + (Math.random() - 0.5) * sh, bw, bh);
        // трещины
        if (p > 0.12) { ctx.strokeStyle = 'rgba(20,8,4,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); const k = (p - 0.12) / 0.1; [0.36, 0.68].forEach((f) => { const y = oy + bh * f; ctx.moveTo(ox, y); for (let i = 1; i <= 6; i++) ctx.lineTo(ox + (bw * i / 6) * k, y + (i % 2 ? 4 : -4)); }); ctx.stroke(); }
      } else if (p < 0.45) {
        // три обломка разлетаются
        const k = ease((p - 0.22) / 0.23);
        [[0, 0.36, -1], [0.36, 0.68, 0.4], [0.68, 1, 1]].forEach(([a, b, dir], i) => {
          ctx.save(); const cy = oy + bh * (a + b) / 2;
          ctx.translate(W / 2 + dir * k * bw * 0.6, cy + (i - 1) * k * 26); ctx.rotate(dir * k * 0.5);
          ctx.drawImage(cv._off, 0, bh * a * (cv._off.height / bh), cv._off.width, cv._off.height * (b - a), -bw / 2, -(bh * (b - a)) / 2, bw, bh * (b - a));
          ctx.restore();
        });
      } else {
        // крошка → вихрь → в слив, кость пропадает полностью
        const q = (p - 0.45) / 0.55;
        for (const pt of parts) {
          const local = clamp((q - pt.d * 0.6) / 0.7, 0, 1); if (local >= 1) continue;
          const e = ease(local); const off = [[-1, -0.5], [0.4, 0], [1, 0.5]][pt.piece];
          const sx = W / 2 + (pt.x - bw / 2) + off[0] * bw * 0.6, sy = oy + pt.y + off[1] * 26;
          const sw = Math.sin(pt.sw + local * 9) * 40 * (1 - e);
          const x = lerp(sx, drainX, e) + sw, y = lerp(sy, drainY, e * e);
          ctx.globalAlpha = 1 - e; ctx.fillStyle = pt.c;
          const r = pt.r * (1 - e * 0.7); ctx.fillRect(x, y, r, r);
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    };
    const set = (p) => {
      prog = clamp(p, 0, 1);
      num.textContent = Math.round(prog * 60);
      bar.style.strokeDashoffset = 100 - prog * 100;
      if (stages) stages.style.setProperty('--p', clamp(prog * 1.05, 0, 1));
      lis.forEach((li, i) => li.classList.toggle('on', prog >= i / lis.length + 0.02 || (i === 0 && prog > 0.01)));
      draw();
    };
    size(); addEventListener('resize', size);

    if (!lib) { set(1); return; }
    const { G, ST } = lib;
    set(0);
    const mm = G.matchMedia();
    mm.add('(min-width: 861px)', () => {
      ST.create({ trigger: sec, start: 'top top', end: '+=160%', pin: '.crush__pin', scrub: 0.6, onUpdate: (s) => set(s.progress), onRefresh: size });
    });
    mm.add('(max-width: 860px)', () => {
      ST.create({ trigger: '.crush__dial', start: 'top 75%', end: () => '+=' + (stages.offsetTop + stages.offsetHeight - $('.crush__dial').offsetTop), scrub: 0.6, onUpdate: (s) => set(s.progress), onRefresh: size });
    });
  }
})();
