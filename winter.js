/* ============================================================
   winter.js — снег на canvas (слой поверх фона)
   ============================================================ */
(function () {
  'use strict';

  const canvas = document.getElementById('snow');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = function () { return mqReduce.matches; };

  let W = 0, H = 0, DPR = 1;
  let flakes = [];
  let rafId = 0;
  let lastTime = 0;
  let paused = false;

  /* ---------- размеры ---------- */
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.max(1, Math.round(W * DPR));
    canvas.height = Math.max(1, Math.round(H * DPR));
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
    if (reduced()) paintStatic();
  }

  /* ---------- количество снежинок от площади ---------- */
  function countFor() {
    const byArea = Math.round((W * H) / 24000);
    return Math.max(24, Math.min(72, byArea));
  }

  function build() {
    const n = countFor();
    flakes = [];
    for (let i = 0; i < n; i++) {
      const star = (i % 9 === 0); // каждая 9-я — крупная «звёздочка»
      flakes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: star ? (1.9 + Math.random() * 1.3) : (0.6 + Math.random() * 1.1),
        star: star,
        vy: (star ? 14 : 22) + Math.random() * (star ? 16 : 30), // px/сек
        amp: 6 + Math.random() * 16,        // амплитуда синусоиды
        freq: 0.5 + Math.random() * 0.9,    // частота колебания
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.9,  // вращение звёздочек
        rot: Math.random() * Math.PI
      });
    }
  }

  /* ---------- зона карточки (там снег полупрозрачнее) ---------- */
  function cardRect() {
    const el = document.querySelector('.card') || document.querySelector('.player');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return null;
    const pad = 28;
    return { l: r.left - pad, t: r.top - pad, r: r.right + pad, b: r.bottom + pad };
  }

  /* ---------- рисование одной снежинки ---------- */
  function dot(f, alpha) {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }

  function star(f, alpha) {
    ctx.globalAlpha = alpha;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.strokeStyle = 'rgba(255,255,255,1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const R = f.r * 2.4;
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
    }
    ctx.stroke();
    // маленькие «веточки» на лучах
    ctx.beginPath();
    const b = R * 0.55;
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const cx = Math.cos(a) * b, cy = Math.sin(a) * b;
      const s = R * 0.26;
      ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a + 1.1) * s, cy + Math.sin(a + 1.1) * s);
      ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a - 1.1) * s, cy + Math.sin(a - 1.1) * s);
    }
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function alphaFor(f, box) {
    let a = f.star ? 0.85 : 0.55;
    if (box && f.x > box.l && f.x < box.r && f.y > box.t && f.y < box.b) a *= 0.34;
    return a;
  }

  /* ---------- кадр ---------- */
  function frame(now) {
    rafId = window.requestAnimationFrame(frame);
    if (paused) return;

    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,1)';
    const box = cardRect();
    const t = now / 1000;

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.vy * dt;
      if (f.y - 12 > H) { f.y = -12; f.x = Math.random() * W; }
      if (f.spin) f.rot += f.spin * dt;

      const sx = f.x + Math.sin(t * f.freq + f.phase) * f.amp;
      const a = alphaFor(f, box);

      const draw = f.star ? star : dot;
      if (f.star) {
        const origX = f.x;
        f.x = sx;
        draw(f, a);
        f.x = origX;
      } else {
        const ox = f.x;
        f.x = sx;
        draw(f, a);
        f.x = ox;
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- статичный кадр для reduced-motion ---------- */
  function paintStatic() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,1)';
    const box = cardRect();
    flakes.forEach(function (f) {
      const a = alphaFor(f, box);
      if (f.star) star(f, a); else dot(f, a);
    });
    ctx.globalAlpha = 1;
  }

  /* ---------- управление ---------- */
  function start() {
    if (rafId) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(frame);
  }
  function stop() {
    if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
  }

  function applyMotionPref() {
    stop();
    paused = false;
    if (reduced()) { paintStatic(); }         // без движения — только статичный кадр
    else { start(); }
  }

  /* ---------- события ---------- */
  let resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 180);
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { paused = true; stop(); }
    else { applyMotionPref(); }
  });

  // window.matchMedia
  if (mqReduce.addEventListener) mqReduce.addEventListener('change', applyMotionPref);
  else if (mqReduce.addListener) mqReduce.addListener(applyMotionPref);

  resize();
  applyMotionPref();
})();
