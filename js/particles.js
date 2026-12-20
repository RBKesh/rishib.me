/* =========================================================
   rishib.me :: particle universe
   Every <section data-shape="…"> is an anchor. As you scroll
   between anchors the particles flow from one shape to the next.
   ========================================================= */
(function () {
  const cv = document.getElementById('particles');
  const ctx = cv.getContext('2d');
  const mobile = matchMedia('(max-width: 700px)').matches;
  const N = mobile ? 2600 : 6500;
  let W, H, R, calm = false;
  let anchors = [];

  /* ---------- shape builders, unit space roughly -1..1 ---------- */
  function sampleDraw(draw, w, h, thick) {
    const oc = document.createElement('canvas'); oc.width = w; oc.height = h;
    const o = oc.getContext('2d'); o.fillStyle = '#fff'; o.strokeStyle = '#fff'; draw(o, w, h);
    const d = o.getImageData(0, 0, w, h).data, pts = [];
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 128) pts.push(x, y);
    const s = 2 / Math.max(w, h), out = new Float32Array(N * 3), n = pts.length / 2;
    for (let i = 0; i < N; i++) {
      const k = ((Math.random() * n) | 0) * 2;
      out[i * 3] = (pts[k] - w / 2) * s; out[i * 3 + 1] = (pts[k + 1] - h / 2) * s; out[i * 3 + 2] = (Math.random() - .5) * thick;
    }
    return out;
  }
  const nameShape = () => sampleDraw((o, w, h) => {
    o.textAlign = 'center'; o.textBaseline = 'middle';
    o.font = '700 168px "Space Grotesk", Inter, Arial, sans-serif'; o.fillText('RISHI', w / 2, h * 0.29);
    o.font = '700 116px "Space Grotesk", Inter, Arial, sans-serif'; o.fillText('BHASKARA', w / 2, h * 0.73);
  }, 800, 400, 0.05);
  const gen = (fn) => { const out = new Float32Array(N * 3); for (let i = 0; i < N; i++) fn(i, out, i * 3); return out; };
  const S = {
    name: nameShape(),
    shield: sampleDraw((o, w) => {
      const c = w / 2;
      o.beginPath(); o.moveTo(c, 20); o.lineTo(c + 150, 72); o.quadraticCurveTo(c + 150, 262, c, 342); o.quadraticCurveTo(c - 150, 262, c - 150, 72); o.closePath();
      o.lineWidth = 24; o.stroke(); o.lineWidth = 30; o.lineCap = 'round'; o.lineJoin = 'round';
      o.beginPath(); o.moveTo(c - 60, 182); o.lineTo(c - 12, 232); o.lineTo(c + 72, 130); o.stroke();
    }, 700, 360, 0.25),
    streams: gen((i, o, k) => { const lane = i % 5; o[k] = Math.random() * 1.3 - .65; o[k + 1] = (lane - 2) * .15 + (Math.random() - .5) * .03; o[k + 2] = (Math.random() - .5) * .15; }),
    pipeline: gen((i, o, k) => {
      const cx = [-.5, -.17, .17, .5], s = .1;
      if (i % 6 === 0) { o[k] = Math.random() - .5; o[k + 1] = (Math.random() - .5) * .012; o[k + 2] = 0; return; }
      const c = cx[i % 4], f = (Math.random() * 6) | 0, a = (Math.random() * 2 - 1) * s, b = (Math.random() * 2 - 1) * s, e = f % 2 ? s : -s;
      const p = f < 2 ? [e, a, b] : f < 4 ? [a, e, b] : [a, b, e];
      o[k] = c + p[0]; o[k + 1] = p[1]; o[k + 2] = p[2];
    }),
    gear: sampleDraw((o, w, h) => {
      const cx = w / 2, cy = h / 2, teeth = 12; o.beginPath();
      for (let i = 0; i < teeth * 2; i++) o.arc(cx, cy, i % 2 ? 130 : 162, i / (teeth * 2) * Math.PI * 2, (i + 1) / (teeth * 2) * Math.PI * 2);
      o.closePath(); o.fill(); o.globalCompositeOperation = 'destination-out'; o.beginPath(); o.arc(cx, cy, 70, 0, 7); o.fill();
    }, 400, 400, 0.22),
    sphere: gen((i, o, k) => {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = Math.PI * (3 - Math.sqrt(5)) * i;
      o[k] = Math.cos(t) * r * .5; o[k + 1] = y * .5; o[k + 2] = Math.sin(t) * r * .5;
    }),
    field: gen((i, o, k) => { o[k] = (Math.random() - .5) * 4.4; o[k + 1] = (Math.random() - .5) * 2.6; o[k + 2] = (Math.random() - .5) * 2; })
  };
  S.hide = S.field;
  const ALPHA = { field: 0.38, hide: 0, name: 1, shield: 1, streams: 1, pipeline: 1, gear: 1, sphere: 0.9 };
  const SIDE = { shield: 1, streams: 1, pipeline: 1, gear: 1 };     // shape sits to the right of the card
  const LIFT = { name: -0.18, sphere: -0.3 };                       // vertical placement

  /* ---------- particle state ---------- */
  const P = new Float32Array(N * 3), V = new Float32Array(N * 3), delay = new Float32Array(N), hue = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    P[i * 3] = (Math.random() - .5) * 5; P[i * 3 + 1] = (Math.random() - .5) * 3; P[i * 3 + 2] = (Math.random() - .5) * 3;
    delay[i] = Math.random(); const r = Math.random(); hue[i] = r < .38 ? 0 : r < .62 ? 1 : r < .84 ? 2 : r < .95 ? 3 : 4;
  }
  const COLORS = ['#a78bfa', '#c4b5fd', '#f0abfc', '#7dd3fc', '#ffffff'];

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = mobile ? W * 0.46 : Math.min(W * 0.4, H * 0.6);
    measure();
  }
  function measure() {
    anchors = [...document.querySelectorAll('[data-shape]')].map(el => ({ shape: el.dataset.shape, c: el.offsetTop + (SIDE[el.dataset.shape] && W < 1000 ? H * .5 : el.offsetHeight / 2), el }));
  }

  const mouse = { x: -1e4, y: -1e4, nx: 0, ny: 0 };
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.nx = e.clientX / W - .5; mouse.ny = e.clientY / H - .5; }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });
  let burst = null;
  addEventListener('pointerdown', e => { if (!calm && !e.target.closest('a,button,input,canvas#sky-canvas,.glass,.modal,.palette')) burst = { x: e.clientX, y: e.clientY, t: 1 }; });

  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function state() {
    if (!anchors.length) return { a: 'name', b: 'name', f: 0 };
    const v = scrollY + H / 2;
    if (v <= anchors[0].c) return { a: anchors[0].shape, b: anchors[0].shape, f: 0 };
    for (let i = 0; i < anchors.length - 1; i++) {
      if (v < anchors[i + 1].c) {
        const raw = (v - anchors[i].c) / (anchors[i + 1].c - anchors[i].c);
        return { a: anchors[i].shape, b: anchors[i + 1].shape, f: Math.min(1, Math.max(0, (raw - .28) / .44)) };
      }
    }
    const l = anchors[anchors.length - 1].shape; return { a: l, b: l, f: 0 };
  }

  // where each shape sits on screen: pixel offset from centre + scale
  function layout(shape) {
    if (SIDE[shape]) {
      if (W >= 1000) {
        const pad = Math.min(96, Math.max(20, W * .06)), right = pad + 520, free = W - right;
        return { ox: right + free / 2 - W / 2, oy: 0, s: Math.min(1, free * .36 / R) };
      }
      return { ox: 0, oy: -H * .25, s: Math.min(1, H * .3 / R, W * .6 / R) };
    }
    if (shape === 'name' && W < 700) return { ox: 0, oy: -H * .2, s: 1 };
    return { ox: 0, oy: (LIFT[shape] || 0) * R, s: 1 };
  }
  let spin = 0, rot = 0, tilt = 0, alpha = 1;
  function frame(now) {
    const t = now / 1000, { a, b, f } = state(), A = S[a], B = S[b];
    const LA = layout(a), LB = layout(b);
    const cur = f < .5 ? a : b;
    rot += calm ? 0 : .004;
    spin += ((cur === 'sphere' || cur === 'field' || cur === 'hide' ? rot : Math.sin(t * .4) * .28) - spin) * .03;
    tilt += ((calm ? 0 : mouse.ny * .45) - tilt) * .05;
    alpha += ((ALPHA[a] + (ALPHA[b] - ALPHA[a]) * f) - alpha) * .08;
    const ry = spin + (calm ? 0 : mouse.nx * .6), cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(tilt), sx = Math.sin(tilt);

    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    if (alpha < .01) { requestAnimationFrame(frame); return; }
    ctx.globalCompositeOperation = 'lighter';

    const buckets = [[], [], [], [], []];
    const flowA = a === 'streams', flowB = b === 'streams', gearA = a === 'gear', gearB = b === 'gear';
    for (let i = 0; i < N; i++) {
      const k = i * 3;
      const tt = ease(Math.min(1, Math.max(0, f * 1.6 - delay[i] * .6)));
      const ox = LA.ox + (LB.ox - LA.ox) * tt, oy = LA.oy + (LB.oy - LA.oy) * tt, sc = R * (LA.s + (LB.s - LA.s) * tt);
      let tx = A[k] + (B[k] - A[k]) * tt, ty = A[k + 1] + (B[k + 1] - A[k + 1]) * tt, tz = A[k + 2] + (B[k + 2] - A[k + 2]) * tt;
      const fw = (flowA ? 1 - tt : 0) + (flowB ? tt : 0);
      if (fw > 0 && !calm) { const base = S.streams[k]; tx += fw * ((((base + t * (.1 + (i % 5) * .035) + .65) % 1.3 + 1.3) % 1.3) - .65 - base); }
      const gw = (gearA ? 1 - tt : 0) + (gearB ? tt : 0);
      if (gw > 0 && !calm) { const ga = t * .5 * gw, c = Math.cos(ga), s = Math.sin(ga), nx = tx * c - ty * s; ty = tx * s + ty * c; tx = nx; }
      if (!calm) { tx += Math.sin(t * .8 + i) * .004; ty += Math.cos(t * .7 + i * 1.3) * .004; }

      V[k] += (tx - P[k]) * .06; V[k + 1] += (ty - P[k + 1]) * .06; V[k + 2] += (tz - P[k + 2]) * .06;
      V[k] *= .82; V[k + 1] *= .82; V[k + 2] *= .82;
      P[k] += V[k]; P[k + 1] += V[k + 1]; P[k + 2] += V[k + 2];

      const x0 = P[k], y0 = P[k + 1], z0 = P[k + 2];
      let x = x0 * cy - z0 * sy, z = x0 * sy + z0 * cy;
      const y = y0 * cx - z * sx; z = y0 * sx + z * cx;
      const persp = 2.6 / (2.6 + z);
      if (persp <= 0) continue;
      const px = W / 2 + ox + x * sc * persp, py = H / 2 + oy + y * sc * persp;
      if (!calm) {
        const dx = px - mouse.x, dy = py - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 16000) { const fp = (1 - d2 / 16000) * .07; V[k] += dx / R * fp; V[k + 1] += dy / R * fp; }
        if (burst) { const bx = px - burst.x, by = py - burst.y, bd = Math.sqrt(bx * bx + by * by) + 1; if (bd < 420) { const fb = burst.t * (1 - bd / 420) * .09; V[k] += bx / bd * fb; V[k + 1] += by / bd * fb; } }
      }
      if (px < -10 || px > W + 10 || py < -10 || py > H + 10) continue;
      buckets[hue[i]].push(px, py, Math.max(.6, 1.5 * persp));
    }
    if (burst) { burst.t *= .6; if (burst.t < .02) burst = null; }
    for (let c = 0; c < 5; c++) {
      const arr = buckets[c]; ctx.fillStyle = COLORS[c]; ctx.globalAlpha = (c === 4 ? .6 : .42) * alpha;
      for (let j = 0; j < arr.length; j += 3) ctx.fillRect(arr[j], arr[j + 1], arr[j + 2], arr[j + 2]);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  window.Particles = {
    start() { resize(); addEventListener('resize', resize); new ResizeObserver(measure).observe(document.body); requestAnimationFrame(frame); document.fonts?.ready.then(() => { S.name = nameShape(); }); },
    setCalm(v) { calm = v; },
    measure
  };
})();
