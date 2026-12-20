/* =========================================================
   rishib.me :: skills constellation (embedded section)
   ========================================================= */
(function () {
  const D = window.RISHI;
  const box = document.getElementById('sky'), cv = document.getElementById('sky-canvas');
  if (!box || !cv) return;
  const ctx = cv.getContext('2d');
  let W, H, running = false, calm = false;

  /* ---------- graph ---------- */
  const norm = { 'IBM watsonx Orchestrate': 'watsonx', 'Docker Compose': 'Docker', 'Embedded systems': 'Embedded', 'LLM tool calling': 'LLM tools', 'Multi-agent': 'Multi-agent AI', 'PID control': 'PID control' };
  const nodes = [], links = [], byId = {};
  const add = (n) => { const a = Math.random() * 6.28, r = 80 + Math.random() * 260; Object.assign(n, { x: Math.cos(a) * r, y: Math.sin(a) * r, vx: 0, vy: 0, deg: 0 }); nodes.push(n); byId[n.id] = n; return n; };
  const link = (a, b) => { links.push({ a: byId[a], b: byId[b] }); byId[a].deg++; byId[b].deg++; };
  const skill = (s) => { s = norm[s] || s; const id = 'sk:' + s; if (!byId[id]) add({ id, type: 'skill', label: s, r: 5 }); return id; };
  add({ id: 'me', type: 'me', label: 'Rishi', r: 20, x: 0, y: 0 }); byId.me.x = byId.me.y = 0;
  D.projects.forEach(p => { add({ id: 'p:' + p.id, type: 'project', label: p.name, r: 12, data: p }); link('me', 'p:' + p.id); p.tech.forEach(t => link('p:' + p.id, skill(t))); });
  const roleSkills = [['Fishbowl ERP', 'Excel'], ['Claude', 'GitHub', 'Machine learning'], ['Quantum computing'], ['SolidWorks']];
  [{ org: D.experience[0].org, title: D.experience[0].title, dates: D.experience[0].dates, bullets: D.experience[0].bullets, short: 'BIK Hydraulics' },
   ...D.leadership.map(l => ({ ...l, short: l.org.replace('Western ', '').replace('Computer Science Undergraduate Society', 'CS Society') }))]
    .forEach((r, i) => { const id = 'r:' + i; add({ id, type: 'role', label: r.short, r: 9, data: r }); link('me', id); (roleSkills[i] || []).forEach(s => link(id, skill(s))); });
  nodes.forEach(n => { if (n.type === 'skill') n.r = 4 + Math.min(6, n.deg * 1.3); });
  const nb = new Map(nodes.map(n => [n, new Set([n])]));
  links.forEach(l => { nb.get(l.a).add(l.b); nb.get(l.b).add(l.a); });
  const COL = { me: ['#ffffff', '#f0abfc'], project: ['#f5d0fe', '#c084fc'], skill: ['#d6f1fe', '#7dd3fc'], role: ['#fef3c7', '#fbbf24'] };
  const stars = Array.from({ length: 260 }, () => ({ x: Math.random() * 3000 - 1500, y: Math.random() * 3000 - 1500, z: [.15, .35, .6][(Math.random() * 3) | 0], r: Math.random() * 1.1 + .2, ph: Math.random() * 6 }));

  let cam = { x: 0, y: 0, k: 1 }, camT = { x: 0, y: 0, k: 1 }, hover = null, selected = null, filter = 'all', drag = null, last = null, moved = 0;
  const fitK = () => Math.max(.3, Math.min(1, Math.min(W, H) / (W < 700 ? 1000 : 820)));
  function resize() {
    const r = box.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!selected) camT.k = cam.k = fitK();
  }
  const toS = (n) => [(n.x - cam.x) * cam.k + W / 2, (n.y - cam.y) * cam.k + H / 2];
  const toW = (sx, sy) => [(sx - W / 2) / cam.k + cam.x, (sy - H / 2) / cam.k + cam.y];

  function physics(t) {
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j]; let dx = b.x - a.x, dy = b.y - a.y; const d2 = dx * dx + dy * dy + .01, d = Math.sqrt(d2), f = 9000 / d2;
        dx /= d; dy /= d; a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
      }
    }
    links.forEach(({ a, b }) => {
      const rest = a.type === 'me' ? 270 : 125, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - rest) * .012;
      a.vx += dx / d * f; a.vy += dy / d * f; b.vx -= dx / d * f; b.vy -= dy / d * f;
    });
    nodes.forEach((n, i) => {
      if (n === drag?.node) return;
      if (n.type === 'me') { n.vx -= n.x * .05; n.vy -= n.y * .05; }
      n.vx += -n.x * .0009 + (calm ? 0 : Math.sin(t * .3 + i) * .02); n.vy += -n.y * .0009 + (calm ? 0 : Math.cos(t * .27 + i * 2) * .02);
      n.vx *= .86; n.vy *= .86; n.x += n.vx; n.y += n.vy;
    });
  }
  for (let i = 0; i < 400; i++) physics(0);

  const visible = (n) => filter === 'all' || n.type === filter || n.type === 'me' || (selected && nb.get(selected).has(n));
  const lit = (n) => { const f = hover || selected; return !f || nb.get(f).has(n); };

  function draw(now) {
    if (!running) return;
    const time = now;
    physics(now / 1000);
    cam.x += (camT.x - cam.x) * .08; cam.y += (camT.y - cam.y) * .08; cam.k += (camT.k - cam.k) * .08;
    ctx.clearRect(0, 0, W, H);
    stars.forEach(s => {
      const x = ((s.x - cam.x * s.z) % W + W * 1.5) % W, y = ((s.y - cam.y * s.z) % H + H * 1.5) % H;
      ctx.globalAlpha = (.35 + .45 * Math.sin(time / 900 + s.ph)) * s.z * 1.6; ctx.fillStyle = '#e9e3ff';
      ctx.beginPath(); ctx.arc(x, y, s.r, 0, 6.283); ctx.fill();
    });
    const focus = hover || selected;
    links.forEach(({ a, b }, i) => {
      if (!visible(a) || !visible(b)) return;
      const on = focus && (a === focus || b === focus);
      const [x1, y1] = toS(a), [x2, y2] = toS(b), mx = (x1 + x2) / 2 + (y2 - y1) * .12, my = (y1 + y2) / 2 - (x2 - x1) * .12;
      ctx.globalAlpha = on ? .9 : focus ? .05 : .22;
      const g = ctx.createLinearGradient(x1, y1, x2, y2); g.addColorStop(0, COL[a.type][1]); g.addColorStop(1, COL[b.type][1]);
      ctx.strokeStyle = g; ctx.lineWidth = on ? 1.8 : 1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
      if (on && !calm) {
        const t = ((time / 1100) + i * .13) % 1, u = 1 - t, px = u * u * x1 + 2 * u * t * mx + t * t * x2, py = u * u * y1 + 2 * u * t * my + t * t * y2;
        ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.shadowColor = '#f0abfc'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(px, py, 2.4, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
      }
    });
    nodes.forEach(n => {
      if (!visible(n)) return;
      const [x, y] = toS(n), r = n.r * Math.sqrt(cam.k) * (n === hover ? 1.35 : 1), on = lit(n), pulse = calm ? 1 : 1 + .12 * Math.sin(time / 600 + n.x);
      ctx.globalAlpha = on ? 1 : .15;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4 * pulse); g.addColorStop(0, COL[n.type][1] + 'aa'); g.addColorStop(1, COL[n.type][1] + '00');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4 * pulse, 0, 6.283); ctx.fill();
      ctx.fillStyle = COL[n.type][0]; ctx.beginPath(); ctx.arc(x, y, r * .55, 0, 6.283); ctx.fill();
      if (n.type === 'project' || n.type === 'me') { ctx.strokeStyle = COL[n.type][1]; ctx.lineWidth = 1; ctx.globalAlpha *= .5; ctx.beginPath(); ctx.arc(x, y, r * 1.2 + 3 * Math.sin(time / 500 + n.y), 0, 6.283); ctx.stroke(); }
      const show = n.type !== 'skill' || cam.k > 1.05 || (focus && nb.get(focus).has(n)) || filter === 'skill';
      if (show) {
        ctx.font = n.type === 'me' ? '700 17px "Space Grotesk", sans-serif' : n.type === 'skill' ? '500 11px "JetBrains Mono", monospace' : '600 13px Inter, sans-serif';
        ctx.textAlign = 'center'; ctx.fillStyle = n.type === 'skill' ? '#cdeefd' : '#f3eeff';
        ctx.globalAlpha = on ? (n.type === 'skill' ? .9 : 1) : .12;
        ctx.fillText(n.label, x, y + r * 1.2 + (n.type === 'me' ? 24 : 16));
      }
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  /* ---------- interaction ---------- */
  const pick = (sx, sy) => { let best = null, bd = 1e9; nodes.forEach(n => { if (!visible(n)) return; const [x, y] = toS(n), d = Math.hypot(x - sx, y - sy); if (d < Math.max(16, n.r * 1.7) && d < bd) { bd = d; best = n; } }); return best; };
  const local = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { const [x, y] = local(e); drag = { node: pick(x, y), id: e.pointerId }; last = [x, y]; moved = 0; cv.setPointerCapture(e.pointerId); cv.classList.add('grabbing'); });
  cv.addEventListener('pointermove', e => {
    const [x, y] = local(e);
    if (drag) {
      const dx = x - last[0], dy = y - last[1]; moved += Math.abs(dx) + Math.abs(dy); last = [x, y];
      if (drag.node) { const [wx, wy] = toW(x, y); drag.node.x = wx; drag.node.y = wy; drag.node.vx = drag.node.vy = 0; }
      else { camT.x -= dx / cam.k; camT.y -= dy / cam.k; cam.x = camT.x; cam.y = camT.y; }
      return;
    }
    hover = pick(x, y); cv.classList.toggle('hovering', !!hover);
  });
  const end = () => { cv.classList.remove('grabbing'); const n = drag?.node; const wasDrag = moved >= 6; drag = null; if (!wasDrag) { if (n) open(n); else close(); } };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', () => { drag = null; cv.classList.remove('grabbing'); });
  cv.addEventListener('pointerleave', () => { hover = null; });
  cv.addEventListener('wheel', e => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); camT.k = Math.max(.4, Math.min(2.6, camT.k * (e.deltaY < 0 ? 1.12 : .89))); }, { passive: false });
  box.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { camT.k = Math.max(.4, Math.min(2.6, camT.k * +b.dataset.z)); });

  const panel = document.getElementById('sky-panel'), body = document.getElementById('sky-body');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function open(n) {
    selected = n;
    const wide = W > 700;
    camT.k = Math.max(camT.k, 1.15); camT.x = n.x + (wide ? 170 / camT.k : 0); camT.y = n.y + (wide ? 0 : 110 / camT.k);
    const rel = [...nb.get(n)].filter(m => m !== n && m.type !== 'me');
    let h;
    if (n.type === 'me') h = `<p class="kicker">Hello</p><h3>${D.name}</h3><p>${esc(D.tagline)}</p>`;
    else if (n.type === 'project') { const p = n.data; h = `<p class="kicker">${esc(p.subtitle)}</p><h3>${esc(p.name)}</h3><p>${esc(p.summary)}</p>`; }
    else if (n.type === 'role') { const r = n.data; h = `<p class="kicker">${esc(r.dates)}</p><h3>${esc(r.title)}</h3><p style="color:var(--acc2)">${esc(r.org)}</p><ul>${r.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`; }
    else h = `<p class="kicker">Skill</p><h3>${esc(n.label)}</h3><p>Used in ${rel.length} ${rel.length === 1 ? 'place' : 'places'}:</p>`;
    h += `<div class="tags">${rel.map(m => `<button type="button" data-id="${m.id}">${esc(m.label)}</button>`).join('')}</div>`;
    if (n.type === 'project') h += `<a class="go" href="#p-${n.data.id}">Jump to project ↓</a>`;
    body.innerHTML = h; panel.classList.add('open');
  }
  function close() { selected = null; panel.classList.remove('open'); camT.x = camT.y = 0; camT.k = fitK(); }
  panel.querySelector('.x').onclick = close;
  body.addEventListener('click', e => { const id = e.target.closest('[data-id]')?.dataset.id; if (id) open(byId[id]); });
  document.getElementById('sky-filters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; box.querySelectorAll('.sky-filters button').forEach(x => x.classList.toggle('on', x === b)); });

  resize(); addEventListener('resize', resize);
  new IntersectionObserver(([en]) => { const was = running; running = en.isIntersecting; if (running && !was) requestAnimationFrame(draw); }, { rootMargin: '100px' }).observe(box);

  window.Constellation = { setCalm(v) { calm = v; }, open: (id) => byId[id] && open(byId[id]) };
})();
