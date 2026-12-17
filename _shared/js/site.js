/* Bone Crusher — анимации лендинга. GSAP + ScrollTrigger + SplitText, Lenis. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => matchMedia('(max-width: 860px)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  document.documentElement.classList.add('js');

  const ready = (fn) => (document.readyState === 'loading' ? addEventListener('DOMContentLoaded', fn) : fn());

  ready(() => {
    const G = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
    if (G && ST) G.registerPlugin(ST); if (G && Split) G.registerPlugin(Split);

    initCookie();
    initLogo();
    if (!$('[data-hero]')) return; // страница документа

    /* ---------- плавный скролл ---------- */
    let lenis = null;
    if (!reduce && window.Lenis && !isMobile()) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      if (G && ST) { lenis.on('scroll', ST.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
      else { const r = (t) => { lenis.raf(t); requestAnimationFrame(r); }; requestAnimationFrame(r); }
    }
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href'); if (id.length < 2) return; const el = $(id); if (!el) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(el, { offset: id === '#top' ? 0 : -70, duration: 1.4 });
      else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - (id === '#top' ? 0 : 60), behavior: reduce ? 'auto' : 'smooth' });
    }));

    /* ---------- шапка ---------- */
    const hdr = $('[data-hdr]'); let lastY = 0;
    const onScroll = () => {
      const y = scrollY;
      hdr.classList.toggle('is-solid', y > 40);
      if (y > 600 && y > lastY + 4) hdr.classList.add('is-hidden');
      if (y < lastY - 4 || y < 600) hdr.classList.remove('is-hidden');
      lastY = y;
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();

    /* ---------- плашка «Купить» на мобилке ---------- */
    const sbar = $('[data-sbar]'), hero = $('[data-hero]'), buy = $('#buy');
    if (sbar) {
      let heroOut = false, buyIn = false;
      const upd = () => sbar.classList.toggle('is-on', heroOut && !buyIn);
      new IntersectionObserver(([e]) => { heroOut = !e.isIntersecting; upd(); }, { threshold: 0.05 }).observe(hero);
      if (buy) new IntersectionObserver(([e]) => { buyIn = e.isIntersecting; upd(); }, { threshold: 0.15 }).observe(buy);
    }

    fitWordmark();
    const vortex = initVortex();
    initRoll();
    initMarquee(G, ST);
    initTech();
    initReviews();
    initVideo(() => lenis);

    /* ---------- характеристики: на десктопе все группы раскрыты ---------- */
    const specs = $$('[data-spec]');
    const syncSpecs = () => specs.forEach((d, i) => { if (!isMobile()) d.open = true; else if (!d.dataset.touched) d.open = i === 0; });
    specs.forEach((d) => d.querySelector('summary').addEventListener('click', (e) => { if (!isMobile()) e.preventDefault(); else d.dataset.touched = 1; }));
    syncSpecs(); addEventListener('resize', syncSpecs);

    if (!G || !ST || reduce) {
      $$('[data-reveal]').forEach((e) => { e.style.opacity = 1; e.style.transform = 'none'; });
      initCrush(null);
      return;
    }

    /* ---------- интро ---------- */
    const tl = G.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero__wm span', { yPercent: 105, opacity: 0, duration: 1.4, stagger: 0.12 })
      .from('.hero__product', { y: 140, opacity: 0, duration: 1.6 }, 0.15)
      .from('.hero__floor', { scaleX: 0.3, opacity: 0, duration: 1.4 }, 0.2)
      .from('.hero__content > *:not(h1)', { y: 30, opacity: 0, duration: 1, stagger: 0.07 }, 0.45)
      .from('.hero [data-float], .stamp--hero', { scale: 0.6, opacity: 0, duration: 1, stagger: 0.1, ease: 'back.out(1.8)' }, 0.9);
    tl.eventCallback('onComplete', () => vortex && vortex.resize());
    $$('[data-float]').forEach((el, i) => G.to(el, { y: i % 2 ? 10 : -12, duration: 3 + i * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));

    // hero на скролле: смерч ускоряется, слово расходится
    const heroST = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
    ST.create({ ...heroST, onUpdate: (s) => vortex && vortex.setBoost(s.progress) });
    G.to('.hero__product', { yPercent: 10, ease: 'none', scrollTrigger: heroST });

    /* ---------- заголовки: строки выезжают из-под маски ---------- */
    if (Split) document.fonts.ready.then(() => {
      $$('[data-split]').forEach((h) => {
        const s = new SplitText(h, { type: 'lines', mask: 'lines' });
        if (h.closest('.hero')) G.from(s.lines, { yPercent: 110, duration: 1.2, stagger: 0.1, ease: 'expo.out', delay: 0.4 });
        else G.from(s.lines, { yPercent: 110, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
      });
      fitWordmark(); ST.refresh();
    });

    /* ---------- появление ---------- */
    ST.batch('[data-reveal]', { start: 'top 88%', onEnter: (els) => G.to(els, { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }) });
    $$('[data-parallax]').forEach((el) => G.fromTo(el, { yPercent: 0 }, { yPercent: +el.dataset.parallax, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('[data-clip]').forEach((el) => G.from(el, { clipPath: 'inset(100% 0 0 0 round 28px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 80%' } }));
    $$('[data-pop]').forEach((el) => G.from(el, { scale: 0, rotation: -60, duration: 1.2, ease: 'back.out(2)', scrollTrigger: { trigger: el, start: 'top 85%' } }));

    /* ---------- технологии ---------- */
    G.from('.tech__prod', { y: 80, scale: 0.85, opacity: 0, duration: 1.4, ease: 'expo.out', onComplete: () => window.__techDraw && window.__techDraw(), scrollTrigger: { trigger: '.tech__grid', start: 'top 75%' } });
    G.from('.hot', { scale: 0, duration: 0.6, stagger: 0.12, ease: 'back.out(3)', scrollTrigger: { trigger: '.tech__grid', start: 'top 55%' } });
    G.from('.tech__lines', { opacity: 0, duration: 1.2, scrollTrigger: { trigger: '.tech__grid', start: 'top 50%' } });
    G.from('.tech__float', { y: 40, rotation: 8, opacity: 0, duration: 1, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.tech__grid', start: 'top 55%' } });
    $$('[data-count]').forEach((el) => {
      const end = parseFloat(el.textContent); const o = { v: 0 }; el.textContent = '0';
      G.to(o, { v: end, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => { el.textContent = Math.round(o.v); } });
    });

    /* ---------- где купить ---------- */
    G.from('.shop', { y: 100, opacity: 0, duration: 1.3, stagger: 0.15, ease: 'expo.out', scrollTrigger: { trigger: '.shops', start: 'top 85%' } });
    G.from('.stamp--buy', { scale: 1.8, opacity: 0, duration: 0.6, ease: 'power4.in', scrollTrigger: { trigger: '.shops', start: 'top 65%' } });
    G.to('.buy__rings', { scale: 1.06, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });

    initCrush({ G, ST });
    headStamp();
  });

  function headStamp() {
    const st = $('.stamp--buy'), h = $('#buy h2'); if (!st || !h) return;
    const box = h.parentElement; const home = st.parentElement;
    const place = () => {
      if (!isMobile()) { if (st.parentElement !== home) home.appendChild(st); st.style.left = st.style.top = ''; return; }
      if (st.parentElement !== box) box.appendChild(st);
      const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let n, hit = null;
      while ((n = w.nextNode())) { const mm = /\d{3}/.exec(n.nodeValue); const i = mm ? mm.index : -1; if (i >= 0) { hit = [n, i]; break; } }
      if (!hit) return;
      const r = document.createRange(); r.setStart(hit[0], hit[1] + 2); r.setEnd(hit[0], hit[1] + 3);
      const q = r.getBoundingClientRect(), b = box.getBoundingClientRect();
      st.style.left = Math.round(q.left - b.left + q.width * 0.8) + 'px';
      st.style.top = Math.round(q.top - b.top - st.offsetHeight * 0.78) + 'px';
    };
    document.fonts.ready.then(() => setTimeout(place, 400)); addEventListener('resize', place); setTimeout(place, 1500);
  }

  /* =================================================================
     Слово BONE CRUSHER точно по ширине контейнера
  ================================================================= */
  function fitWordmark() {
    const wm = $('[data-fit]'); if (!wm) return;
    const run = () => {
      wm.style.fontSize = '';
      const avail = wm.clientWidth; const fs = parseFloat(getComputedStyle(wm).fontSize);
      const lines = isMobile() ? $$('span', wm) : [wm];
      const w = Math.max(...lines.map((el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; }));
      if (w > 0) wm.style.fontSize = (fs * avail / w) * 0.995 + 'px';
    };
    run(); if (!wm._fit) { wm._fit = 1; addEventListener('resize', run); }
  }

  /* =================================================================
     Смерч: отходы и крошки закручиваются воронкой сверху
     и засасываются в горловину измельчителя
  ================================================================= */
  function initVortex() {
    const stage = $('[data-vortex]'); if (!stage) return null;
    const items = $$('.vx-item', stage);
    const cBack = $('.vx-canvas--back', stage), cFront = $('.vx-canvas--front', stage);
    const xb = cBack.getContext('2d'), xf = cFront.getContext('2d');
    const prod = $('.hero__product', stage);
    let W = 0, H = 0, geo = null, boost = 0, mx = 0, my = 0, visible = true, spin = 0;

    const size = () => {
      const r = stage.getBoundingClientRect(); W = r.width; H = r.height; const dpr = Math.min(2, devicePixelRatio || 1);
      [cBack, cFront].forEach((c) => { c.width = W * dpr; c.height = H * dpr; });
      xb.setTransform(dpr, 0, 0, dpr, 0, 0); xf.setTransform(dpr, 0, 0, dpr, 0, 0);
      const p = prod.getBoundingClientRect();
      const g = window.gsap; const dy = g ? (+g.getProperty(prod, 'y') || 0) + (+g.getProperty(prod, 'yPercent') || 0) * p.height / 100 : 0;
      const cx = p.left - r.left + p.width / 2, ay = p.top - dy - r.top + p.height * 0.018;
      geo = { cx, ay, y0: H * (isMobile() ? 0.02 : 0.1), R0: Math.min(W * 0.55, p.width * 2.0), r1: p.width * 0.2, k: 0.13 };
    };
    size(); addEventListener('resize', size); new ResizeObserver(size).observe(stage);
    if (document.fonts) document.fonts.ready.then(size);

    const mk = () => ({ t: Math.random(), a: rnd(0, Math.PI * 2), sp: rnd(0.6, 1), s: rnd(1, 3.2), al: rnd(0.25, 0.75), c: Math.random() < 0.18 ? '232,48,46' : Math.random() < 0.55 ? '236,233,227' : '196,170,130' });
    const big = items.map((el, i) => Object.assign(mk(), { el, t: i / items.length, a: i * 2.4, rot: rnd(-1, 1), rs: rnd(-1.6, 1.6), sp: rnd(0.75, 1) }));
    const dust = Array.from({ length: isMobile() ? 120 : 260 }, mk);

    stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5; });
    stage.addEventListener('pointerleave', () => { mx = my = 0; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(stage);

    const pos = (t, a) => {
      const r = lerp(geo.R0, geo.r1, Math.pow(t, 0.75));
      const yc = lerp(geo.y0, geo.ay, Math.pow(t, 1.25));
      const pull = 1 - t;
      return { x: geo.cx + Math.cos(a) * r, y: yc + Math.sin(a) * r * geo.k, front: Math.sin(a) > 0 };
    };
    // контур воронки: тонкие вращающиеся витки
    const funnel = () => {
      for (let i = 1; i <= 9; i++) {
        const t = i / 10; const r = lerp(geo.R0, geo.r1, Math.pow(t, 0.75)); const yc = lerp(geo.y0, geo.ay, Math.pow(t, 1.25));
        const al = 0.05 + t * 0.07; const off = spin * (1 + t * 2) + i;
        [[xb, Math.PI, 2 * Math.PI], [xf, 0, Math.PI]].forEach(([ctx, s, e]) => {
          ctx.strokeStyle = `rgba(255,255,255,${al})`; ctx.lineWidth = 1;
          ctx.setLineDash([r * 0.5, r * 0.22]); ctx.lineDashOffset = -off * r * 0.4;
          ctx.beginPath(); ctx.ellipse(geo.cx, yc, r, r * geo.k, 0, s, e); ctx.stroke(); ctx.setLineDash([]);
        });
      }
      // водоворот в горловине
      xf.save(); xf.translate(geo.cx, geo.ay); xf.scale(1, geo.k * 1.4);
      for (let k = 0; k < 4; k++) {
        xf.strokeStyle = `rgba(232,48,46,${0.35 - k * 0.06})`; xf.lineWidth = 1.5; xf.beginPath();
        for (let j = 0; j <= 30; j++) { const f = j / 30; const ang = spin * 6 + k * Math.PI / 2 + f * 4; const rr = geo.r1 * 1.25 * (1 - f); xf.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
        xf.stroke();
      }
      xf.restore();
    };

    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      requestAnimationFrame(loop);
      if (!visible || !geo) return;
      const speed = reduce ? 0 : 1 + boost * 3.5; spin += dt * speed;
      xb.clearRect(0, 0, W, H); xf.clearRect(0, 0, W, H);
      funnel();
      for (const p of dust) {
        p.t += dt * 0.11 * p.sp * speed; p.a += dt * (1 + p.t * p.t * 6) * speed;
        if (p.t >= 1) { p.t = 0; p.a = rnd(0, Math.PI * 2); }
        const q = pos(p.t, p.a); const ctx = q.front ? xf : xb;
        const fade = p.t < 0.08 ? p.t / 0.08 : p.t > 0.9 ? (1 - p.t) / 0.1 : 1;
        const sc = lerp(1, 0.3, p.t);
        // изогнутый хвост по витку
        ctx.strokeStyle = `rgba(${p.c},${p.al * fade * 0.55})`; ctx.lineWidth = p.s * sc * 0.8; ctx.lineCap = 'round';
        ctx.beginPath(); for (let j = 0; j < 5; j++) { const qq = pos(p.t - j * 0.004, p.a - j * 0.07); j ? ctx.lineTo(qq.x, qq.y) : ctx.moveTo(qq.x, qq.y); } ctx.stroke();
        ctx.fillStyle = `rgba(${p.c},${p.al * fade})`; ctx.beginPath(); ctx.arc(q.x, q.y, p.s * sc, 0, Math.PI * 2); ctx.fill();
      }
      for (const p of big) {
        p.t += dt * 0.075 * p.sp * speed; p.a += dt * (0.7 + p.t * p.t * 5) * speed; p.rot += dt * p.rs * speed;
        if (p.t >= 1) { p.t = 0; p.a = rnd(0, Math.PI * 2); }
        const q = pos(p.t, p.a);
        const sc = lerp(1, 0.22, Math.pow(p.t, 1.3));
        const op = p.t < 0.07 ? p.t / 0.07 : p.t > 0.93 ? Math.max(0, (1 - p.t) / 0.07) : 1;
        p.el.style.zIndex = q.front || p.t > 0.88 ? 6 : 4;
        p.el.style.opacity = op;
        p.el.style.transform = `translate(${q.x}px, ${q.y}px) translate(-50%,-50%) scale(${sc}) rotate(${p.rot}rad)`;
      }
    };
    requestAnimationFrame(loop);
    return { setBoost: (v) => { boost = v; }, resize: size };
  }

  /* =================================================================
     Цифры прокручиваются по разрядам, как счётчик
  ================================================================= */
  function initRoll() {
    const els = $$('[data-roll]'); if (reduce || !els.length) return;
    els.forEach((el) => {
      const txt = el.textContent; let n = 0;
      el.setAttribute('aria-label', txt);
      el.innerHTML = [...txt].map((ch) => {
        if (!/\d/.test(ch)) return `<span aria-hidden="true">${ch === ' ' ? '&nbsp;' : ch}</span>`;
        const col = Array.from({ length: 20 }, (_, i) => `<span>${i % 10}</span>`).join('');
        return `<span class="rd" aria-hidden="true"><span data-d="${ch}" style="transition-delay:${(n++) * 90}ms">${col}</span></span>`;
      }).join('');
    });
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      $$('[data-d]', e.target).forEach((s) => { s.style.transform = `translateY(-${(10 + +s.dataset.d) * 1.12}em)`; });
    }), { threshold: 0.6 });
    els.forEach((el) => io.observe(el));
  }

  /* =================================================================
     Бегущие строки: скорость зависит от скорости скролла
  ================================================================= */
  function initMarquee() {
    const rows = $$('[data-mq]'); if (!rows.length) return;
    let vel = 0, lastY = scrollY, dir = 1;
    addEventListener('scroll', () => { const y = scrollY; vel = y - lastY; if (Math.abs(vel) > 1) dir = vel > 0 ? 1 : -1; lastY = y; }, { passive: true });
    const st = rows.map((r, i) => ({ el: $('.mq__t', r), x: 0, base: i % 2 ? -1 : 1, vis: true, row: r }));
    st.forEach((s) => new IntersectionObserver(([e]) => { s.vis = e.isIntersecting; }).observe(s.row));
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; requestAnimationFrame(loop);
      vel *= 0.9;
      for (const s of st) {
        if (!s.vis) continue;
        const w = s.el.scrollWidth / 4; const sp = reduce ? 0 : (60 + Math.min(900, Math.abs(vel) * 40)) * s.base * dir;
        s.x -= sp * dt; if (s.x <= -w) s.x += w; if (s.x > 0) s.x -= w;
        s.el.style.transform = `translate3d(${s.x}px,0,0) skewX(${clamp(-vel * 0.25, -8, 8)}deg)`;
      }
    };
    requestAnimationFrame(loop);
  }

  /* =================================================================
     Технологии: выноски от точек к карточкам, скан-луч подсвечивает
  ================================================================= */
  function initTech() {
    const grid = $('[data-tech]'); if (!grid) return;
    const svg = $('.tech__lines', grid), scan = $('.tech__scan', grid);
    const hots = $$('[data-hot]', grid), cards = $$('[data-card]', grid);
    const NS = 'http://www.w3.org/2000/svg';
    const draw = () => {
      svg.innerHTML = ''; if (isMobile() || innerWidth <= 1100) return;
      const g = grid.getBoundingClientRect();
      const pr0 = $('.tech__prod', grid).getBoundingClientRect(); const mid = pr0.left + pr0.width / 2;
      const side = (list, fn, left) => list.filter((e) => (fn(e) < mid) === left).sort((u, v) => u.getBoundingClientRect().top - v.getBoundingClientRect().top);
      const pairs = [];
      [true, false].forEach((L) => {
        const hs = side(hots, (e) => { const r = e.getBoundingClientRect(); return r.left + r.width / 2; }, L);
        const cs = side(cards, (e) => { const r = e.getBoundingClientRect(); return r.left + r.width / 2; }, L);
        hs.forEach((h, k) => { if (cs[k]) pairs.push([h, cs[k]]); });
      });
      pairs.forEach(([h, c]) => {
        h._card = c;
        const hr = h.getBoundingClientRect(), cr = c.getBoundingClientRect();
        const x1 = hr.left + hr.width / 2 - g.left, y1 = hr.top + hr.height / 2 - g.top;
        const left = cr.left + cr.width / 2 < hr.left;
        const x2 = (left ? cr.right : cr.left) - g.left, y2 = cr.top + cr.height / 2 - g.top;
        const pr = $('.tech__prod', grid).getBoundingClientRect(); const px = left ? pr.left - g.left + 14 : pr.right - g.left - 14;
        const p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M${x1},${y1} L${px},${y2} L${x2},${y2}`); svg.appendChild(p);
        const dot = document.createElementNS(NS, 'circle'); dot.setAttribute('cx', x2); dot.setAttribute('cy', y2); dot.setAttribute('r', 4); svg.appendChild(dot);
      });
    };
    window.__techDraw = draw; draw(); addEventListener('resize', draw); new ResizeObserver(draw).observe(grid);
    $$('img', grid).forEach((im) => im.addEventListener('load', draw));
    // карточка подсвечивается, когда скан проходит её точку
    let vis = false; new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(grid);
    const loop = () => {
      requestAnimationFrame(loop); if (!vis || reduce) return;
      const sy = scan.getBoundingClientRect().top;
      hots.forEach((h) => {
        const r = h.getBoundingClientRect(); const on = Math.abs(r.top + 7 - sy) < 36;
        h.classList.toggle('is-on', on);
        if (h._card) h._card.classList.toggle('is-hot', on);
      });
    };
    requestAnimationFrame(loop);
  }

  /* =================================================================
     Отзывы: перетаскивание, стрелки, полоса прогресса
  ================================================================= */
  function initReviews() {
    const el = $('[data-drag]'); if (!el) return;
    const bar = $('[data-rvbar]');
    const upd = () => { const max = el.scrollWidth - el.clientWidth; const vis = el.clientWidth / el.scrollWidth; bar.style.width = vis * 100 + '%'; bar.style.left = (max > 0 ? (el.scrollLeft / max) * (1 - vis) * 100 : 0) + '%'; };
    el.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
    // мобилка: высота ленты подстраивается под отзыв, который сейчас перед глазами
    const fit = () => {
      if (!isMobile()) { el.style.height = ''; return; }
      const cards = $$('.rv__card', el); if (!cards.length) return;
      const x = el.scrollLeft + parseFloat(getComputedStyle(el).paddingLeft || 0) + 20; let cur = cards[0];
      cards.forEach((c) => { if (c.offsetLeft <= x) cur = c; });
      el.style.height = cur.offsetHeight + 'px';
    };
    el.addEventListener('scroll', fit, { passive: true }); addEventListener('resize', fit); fit(); setTimeout(fit, 800);
    if (document.fonts) document.fonts.ready.then(fit);
    let down = false, sx = 0, sl = 0, moved = false;
    el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; el.classList.add('is-drag'); });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 3) moved = true; el.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; el.classList.remove('is-drag'); });
    el.addEventListener('click', (e) => { if (moved) e.preventDefault(); }, true);
    $$('[data-rv]').forEach((b) => b.addEventListener('click', () => { const card = $('.rv__card:nth-child(2)', el) || $('.rv__card', el); el.scrollBy({ left: +b.dataset.rv * (card.offsetWidth + 20), behavior: 'smooth' }); }));
  }

  /* =================================================================
     Видео в модалке
  ================================================================= */
  function initVideo(getLenis) {
    const m = $('[data-modal]'); if (!m) return;
    const frame = $('.modal__frame', m);
    const open = (src, doc) => {
      const lbl = doc ? 'Политика конфиденциальности' : 'Видео';
      frame.innerHTML = `<iframe src="${src}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock" allowfullscreen title="${lbl}"></iframe>`;
      m.classList.toggle('modal--doc', !!doc); m.setAttribute('aria-label', lbl);
      m.hidden = false; document.documentElement.classList.add('is-locked'); const l = getLenis(); if (l) l.stop();
      $('.modal__x', m).focus();
    };
    const close = () => { m.hidden = true; frame.innerHTML = ''; document.documentElement.classList.remove('is-locked'); const l = getLenis(); if (l) l.start(); };
    $$('[data-video]').forEach((b) => b.addEventListener('click', () => open(b.dataset.video)));
    $$('[data-policy]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); open(a.getAttribute('href'), true); }));
    $$('[data-modal-close]', m).forEach((b) => b.addEventListener('click', close));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) close(); });
  }

  /* =================================================================
     Уведомление о cookie
  ================================================================= */
  function initCookie() {
    const c = $('[data-cookie]'); if (!c) return;
    const KEY = 'bc_cookie_ok';
    let ok = false; try { ok = localStorage.getItem(KEY) === '1'; } catch (e) {}
    if (!ok) setTimeout(() => { c.hidden = false; }, 1200);
    $('[data-cookie-ok]', c).addEventListener('click', () => { try { localStorage.setItem(KEY, '1'); } catch (e) {} c.hidden = true; });
    $$('[data-cookie-open]').forEach((b) => b.addEventListener('click', () => { c.hidden = false; }));
  }

  /* =================================================================
     Логотип в подвале: собирается из крошки, держится,
     сам измельчается и уходит вниз — по кругу. Курсор раскидывает крошку.
  ================================================================= */
  function initLogo() {
    const w = $('[data-logo]'); if (!w || reduce) return;
    const imgEl = $('.flogo__img', w), cv = $('.flogo__cv', w), ctx = cv.getContext('2d');
    const src = new Image(); src.src = w.dataset.logo;
    let W = 0, H = 0, EXTRA = 60, parts = [], off = null, visible = false, phase = 'wait', pt = 0, mx = -1e4, my = -1e4, disturbed = 0;

    const build = () => {
      const r = imgEl.getBoundingClientRect(); if (!r.width) return;
      W = r.width; H = r.height; const dpr = Math.min(2, devicePixelRatio || 1);
      cv.style.height = H + EXTRA + 'px'; cv.width = W * dpr; cv.height = (H + EXTRA) * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      off = document.createElement('canvas'); off.width = Math.round(W * dpr); off.height = Math.round(H * dpr);
      const o = off.getContext('2d'); o.drawImage(src, 0, 0, off.width, off.height);
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const step = Math.max(2, Math.round(W / 420)); const sd = step * dpr; parts = [];
      for (let y = 0; y < off.height; y += sd) for (let x = 0; x < off.width; x += sd) {
        if (data[(Math.floor(y) * off.width + Math.floor(x)) * 4 + 3] < 100) continue;
        const hx = x / dpr, hy = y / dpr;
        parts.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, s: step, red: Math.random() < 0.12, d: hx / W, sx: W / 2 + rnd(-W * 0.15, W * 0.15), sy: H + EXTRA + rnd(0, 30), sw: rnd(0, 6.28) });
      }
      w.classList.add('is-live');
    };
    src.onload = () => { build(); if (visible && phase === 'wait') { phase = 'build'; pt = 0; } };
    addEventListener('resize', () => { if (src.complete) build(); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && phase === 'wait' && parts.length) { phase = 'build'; pt = 0; } }, { threshold: 0.3 }).observe(w);
    w.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    w.addEventListener('pointerleave', () => { mx = my = -1e4; });

    const T_BUILD = 2.2, T_HOLD = 6, T_CRUSH = 2.6;
    const shine = (now) => {
      const x = (((now / 1000) * 0.09) % 1.5 - 0.25) * W;
      const g = ctx.createLinearGradient(x - W * 0.22, 0, x + W * 0.22, 0);
      g.addColorStop(0, 'rgba(232,48,46,0)'); g.addColorStop(0.5, 'rgba(255,110,96,.75)'); g.addColorStop(1, 'rgba(232,48,46,0)');
      ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    };
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; requestAnimationFrame(loop);
      if (!visible || !parts.length || phase === 'wait') return;
      pt += dt; ctx.clearRect(0, 0, W, H + EXTRA);
      if (phase === 'build') {
        for (const p of parts) {
          const k = easeExpo(clamp((pt - p.d * 0.9) / 1.1, 0, 1));
          p.x = lerp(p.sx, p.hx, k) + Math.sin(p.sw + k * 6) * 24 * (1 - k); p.y = lerp(p.sy, p.hy, k); p.vx = p.vy = 0;
          ctx.fillStyle = p.red && k < 1 ? '#E8302E' : '#fff'; ctx.globalAlpha = 0.2 + k * 0.8; ctx.fillRect(p.x, p.y, p.s, p.s);
        }
        ctx.globalAlpha = 1;
        if (pt > T_BUILD) { phase = 'hold'; pt = 0; }
      } else if (phase === 'hold') {
        const R = Math.max(50, W * 0.06), R2 = R * R; let moving = false;
        for (const p of parts) {
          const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (d2 < R2) { const d = Math.sqrt(d2) || 1; const f = (1 - d / R) * 3.2; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
          p.vx += (p.hx - p.x) * 0.08; p.vy += (p.hy - p.y) * 0.08; p.vx *= 0.8; p.vy *= 0.8; p.x += p.vx; p.y += p.vy;
          if (Math.abs(p.x - p.hx) > 0.4 || Math.abs(p.y - p.hy) > 0.4) moving = true;
        }
        if (moving) { disturbed = 0.4; ctx.fillStyle = '#fff'; for (const p of parts) ctx.fillRect(p.x, p.y, p.s, p.s); }
        else { disturbed -= dt; ctx.globalAlpha = 0.92; ctx.drawImage(off, 0, 0, W, H); ctx.globalAlpha = 1; }
        shine(now);
        if (pt > T_HOLD && mx < -1e3) { phase = 'crush'; pt = 0; parts.forEach((p) => { p.vx = rnd(-1.2, 1.2); p.vy = rnd(-2.5, 0); }); }
      } else if (phase === 'crush') {
        // нож идёт справа налево, буквы рассыпаются в крошку и падают в «слив»
        const knife = W * (1 - pt / (T_CRUSH * 0.7));
        if (knife > 1) { const k = off.width / W; ctx.globalAlpha = 0.92; ctx.drawImage(off, 0, 0, knife * k, off.height, 0, 0, knife, H); ctx.globalAlpha = 1; }
        for (const p of parts) {
          if (p.hx < knife) continue;
          p.vy += 0.35; p.vx += (W / 2 - p.x) * 0.0009; p.x += p.vx; p.y += p.vy;
          const a = clamp(1 - (p.y - p.hy) / (H + EXTRA), 0, 1); if (a <= 0) continue;
          ctx.globalAlpha = a; ctx.fillStyle = p.red ? '#E8302E' : '#fff'; ctx.fillRect(p.x, p.y, p.s * 0.8, p.s * 0.8);
        }
        ctx.globalAlpha = 1;
        if (knife > 0) { ctx.fillStyle = '#E8302E'; ctx.shadowColor = '#E8302E'; ctx.shadowBlur = 18; ctx.fillRect(knife, 0, 2, H); ctx.shadowBlur = 0; }
        if (pt > T_CRUSH) { phase = 'build'; pt = 0; parts.forEach((p) => { p.sx = W / 2 + rnd(-W * 0.2, W * 0.2); p.sy = H + EXTRA + rnd(0, 30); }); }
      }
    };
    requestAnimationFrame(loop);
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
    const capN = $('[data-cap-n]', sec), capT = $('[data-cap-t]', sec), capP = $('[data-cap-p]', sec); let capI = -1;
    let W = 0, H = 0, parts = [], ready = false, prog = 0;

    const size = () => {
      const r = cv.getBoundingClientRect(); const dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (img.complete && img.naturalWidth) build(); draw();
    };
    const build = () => {
      const bh = H * 0.8, bw = bh * (img.naturalWidth / img.naturalHeight);
      const off = document.createElement('canvas'); off.width = Math.max(1, bw | 0); off.height = Math.max(1, bh | 0);
      const o = off.getContext('2d'); o.drawImage(img, 0, 0, off.width, off.height);
      const data = o.getImageData(0, 0, off.width, off.height).data; parts = [];
      const step = Math.max(2, Math.round(bh / 110));
      for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) {
        const i = (y * off.width + x) * 4; if (data[i + 3] < 120) continue;
        parts.push({ x, y, c: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`, piece: y < off.height * 0.36 ? 0 : y < off.height * 0.68 ? 1 : 2, d: Math.random() * 0.45 + (y / off.height) * 0.1, sw: Math.random() * Math.PI * 2, r: step * (0.6 + Math.random() * 0.6) });
      }
      cv._bw = bw; cv._bh = bh; cv._off = off; ready = true;
    };
    img.onload = () => { build(); draw(); };

    const draw = () => {
      if (!W) return; ctx.clearRect(0, 0, W, H);
      if (!ready) return;
      const p = prog, bw = cv._bw, bh = cv._bh;
      const ox = W / 2 - bw / 2, oy = H * 0.06;
      const drainX = W * 0.45, drainY = H * 1.05;
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.6); ctx.translate(-W / 2, -H / 2);
      if (p < 0.22) {
        const sh = (p / 0.22) * 4; ctx.drawImage(cv._off, ox + (Math.random() - 0.5) * sh, oy + (Math.random() - 0.5) * sh, bw, bh);
        if (p > 0.12) { ctx.strokeStyle = 'rgba(20,8,4,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); const k = (p - 0.12) / 0.1; [0.36, 0.68].forEach((f) => { const y = oy + bh * f; ctx.moveTo(ox, y); for (let i = 1; i <= 6; i++) ctx.lineTo(ox + (bw * i / 6) * k, y + (i % 2 ? 4 : -4)); }); ctx.stroke(); }
      } else if (p < 0.45) {
        const k = easeOut((p - 0.22) / 0.23);
        [[0, 0.36, -1], [0.36, 0.68, 0.4], [0.68, 1, 1]].forEach(([a, b, dir], i) => {
          ctx.save(); const cy = oy + bh * (a + b) / 2;
          ctx.translate(W / 2 + dir * k * bw * 0.6, cy + (i - 1) * k * 26); ctx.rotate(dir * k * 0.5);
          ctx.drawImage(cv._off, 0, cv._off.height * a, cv._off.width, cv._off.height * (b - a), -bw / 2, -(bh * (b - a)) / 2, bw, bh * (b - a));
          ctx.restore();
        });
      } else {
        const q = (p - 0.45) / 0.55;
        for (const pt of parts) {
          const local = clamp((q - pt.d * 0.6) / 0.7, 0, 1); if (local >= 1) continue;
          const e = easeOut(local); const o = [[-1, -0.5], [0.4, 0], [1, 0.5]][pt.piece];
          const sx = W / 2 + (pt.x - bw / 2) + o[0] * bw * 0.6, sy = oy + pt.y + o[1] * 26;
          const sw = Math.sin(pt.sw + local * 9) * 40 * (1 - e);
          ctx.globalAlpha = 1 - e; ctx.fillStyle = pt.c;
          const r = pt.r * (1 - e * 0.7); ctx.fillRect(lerp(sx, drainX, e) + sw, lerp(sy, drainY, e * e), r, r);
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
      if (capT) { const i = Math.min(lis.length - 1, Math.floor(prog * lis.length)); if (i !== capI) { capI = i; capN.textContent = '0' + (i + 1); capT.textContent = $('b', lis[i]).textContent; capP.textContent = $('span', lis[i]).textContent; } }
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
      // без закрепления: когда циферблат в середине экрана, запускается своя анимация, листать можно сразу
      const o = { v: 0 };
      const tw = G.to(o, { v: 1, duration: 7, ease: 'none', paused: true, onUpdate: () => set(o.v) });
      ST.create({ trigger: '.crush__dial', start: 'center 58%', onEnter: () => tw.play(), onLeaveBack: () => { tw.pause(0); set(0); }, onRefresh: size });
      return () => tw.kill();
    });
  }
})();
