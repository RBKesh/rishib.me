/* =========================================================
   rishib.me :: hero dot field
   A quiet grid of dots. Near the cursor they swell, turn orange
   and lean away; clicks (and the odd idle pulse) send ripples.
   ========================================================= */
(function () {
  const cv = document.getElementById('field');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let W, H, dots = [], calm = false, visible = true, colors;
  const mouse = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, active: false };
  const ripples = [];
  let lastRipple = 0;

  const hex = (s) => { s = s.trim().replace('#', ''); if (s.length === 3) s = s.split('').map(c => c + c).join(''); const n = parseInt(s, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    colors = { dot: hex(cs.getPropertyValue('--dim')), acc: hex(cs.getPropertyValue('--acc')) };
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gap = W < 640 ? 22 : 28; dots = [];
    const ox = (W % gap) / 2 + gap / 2, oy = (H % gap) / 2 + gap / 2;
    for (let y = oy; y < H; y += gap) for (let x = ox; x < W; x += gap) dots.push({ x, y, ox: 0, oy: 0, s: 0 });
  }

  function frame(now) {
    if (!visible) return;
    const t = now / 1000;
    mouse.x += (mouse.tx - mouse.x) * .18; mouse.y += (mouse.ty - mouse.y) * .18;
    // an idle pulse every few seconds keeps the page alive when nobody is moving
    if (!calm && now - lastRipple > 5200) { ripples.push({ x: W * (.2 + Math.random() * .6), y: H * (.25 + Math.random() * .5), t: now, soft: true }); lastRipple = now; }
    for (let i = ripples.length - 1; i >= 0; i--) if (now - ripples[i].t > 2600) ripples.splice(i, 1);

    ctx.clearRect(0, 0, W, H);
    const R = W < 640 ? 110 : 170, [dr, dg, db] = colors.dot, [ar, ag, ab] = colors.acc;
    for (const d of dots) {
      let heat = 0, px = 0, py = 0;
      if (mouse.active) {
        const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy);
        if (dist < R) { const k = 1 - dist / R; heat = k * k; const push = heat * 14; px += dx / (dist || 1) * push; py += dy / (dist || 1) * push; }
      }
      for (const r of ripples) {
        const age = (now - r.t) / 1000, rad = age * (r.soft ? 260 : 520), dist = Math.hypot(d.x - r.x, d.y - r.y), band = Math.abs(dist - rad);
        if (band < 40) { const k = (1 - band / 40) * Math.max(0, 1 - age / 2.6) * (r.soft ? .55 : 1); heat = Math.max(heat, k); const a = Math.atan2(d.y - r.y, d.x - r.x); px += Math.cos(a) * k * 6; py += Math.sin(a) * k * 6; }
      }
      if (!calm) { const w = Math.sin(d.x * .012 + d.y * .008 - t * 1.1) * .5 + .5; d.s += ((heat + w * .12) - d.s) * .2; }
      else d.s += (heat - d.s) * .2;
      d.ox += (px - d.ox) * .2; d.oy += (py - d.oy) * .2;
      const r = 1 + d.s * 3.2, a = .28 + d.s * .72, h = Math.min(1, d.s * 1.6);
      ctx.fillStyle = `rgba(${dr + (ar - dr) * h | 0},${dg + (ag - dg) * h | 0},${db + (ab - db) * h | 0},${a})`;
      ctx.beginPath(); ctx.arc(d.x + d.ox, d.y + d.oy, r, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  const hero = cv.parentElement;
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top; if (!mouse.active) { mouse.x = mouse.tx; mouse.y = mouse.ty; } mouse.active = true; });
  hero.addEventListener('pointerleave', () => { mouse.active = false; });
  hero.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; const r = cv.getBoundingClientRect(); ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }); lastRipple = performance.now(); });

  readColors(); resize();
  addEventListener('resize', resize);
  new IntersectionObserver(([en]) => { const was = visible; visible = en.isIntersecting; if (visible && !was) requestAnimationFrame(frame); }).observe(cv);
  requestAnimationFrame(frame);
  window.Field = { setCalm(v) { calm = v; }, refresh: readColors };
})();
