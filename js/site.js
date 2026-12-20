/* =========================================================
   rishib.me :: page logic
   Content comes from js/data.js; this file renders it and
   wires up interactions.
   ========================================================= */
(function () {
  const D = window.RISHI;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let calm = localStorage.getItem('calm') === '1';

  /* ---------- static bits ---------- */
  $('#year').textContent = new Date().getFullYear();
  $('#kbd-hint').textContent = isMac ? '⌘K' : 'Ctrl K';
  $('#mail-link').href = 'mailto:' + D.links.email;
  $('#li-link').href = D.links.linkedin;
  $('#gh-link').href = D.links.github;
  $('#mega-email').textContent = D.links.email;
  const clock = $('#clock');
  const tick = () => { clock.textContent = 'London, ON · ' + new Date().toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Toronto' }) + ' ET'; };
  tick(); setInterval(tick, 15000);

  /* ---------- work list ---------- */
  const DEMO_LABEL = { scamshield: 'Try the risk scorer', queue: 'Run the task queue', pipeline: 'Run the pipeline', pid: 'Tune the PID loop' };
  const featured = D.projects.filter(p => p.featured);
  $('#work-count').textContent = String(featured.length).padStart(2, '0') + ' projects';
  $('#work-list').innerHTML = featured.map((p, i) => `
    <li class="w-item reveal" id="p-${p.id}" data-id="${p.id}">
      <button class="w-row" type="button" aria-expanded="false" aria-controls="b-${p.id}">
        <span class="w-num">0${i + 1}</span>
        <span class="w-name">${esc(p.name)}</span>
        <span class="w-sub dim">${esc(p.subtitle)}</span>
        <span class="w-year dim">${esc((p.dates.match(/\d{4}/) || [''])[0])}</span>
        <span class="w-arrow">+</span>
      </button>
      <div class="w-body" id="b-${p.id}"><div>
        <div class="w-inner">
          <span></span>
          <div><p class="lede">${esc(p.summary)}</p><ul>${p.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul></div>
          <div class="w-side">
            ${p.media?.type === 'video' ? `<div class="w-media"><video data-src="${p.media.src}" poster="${p.media.poster}" muted loop playsinline preload="none" aria-label="${esc(p.name)} running"></video></div>` : ''}
            <div class="tags">${p.tech.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
            <div class="w-actions">
              ${p.demo ? `<button class="btn solid sm" type="button" data-demo="${p.demo}" data-title="${esc(p.name)}">▶ ${DEMO_LABEL[p.demo]}</button>` : ''}
              ${p.repo ? `<a class="btn sm" href="${p.repo}" target="_blank" rel="noopener">Source ↗</a>` : ''}
            </div>
          </div>
        </div>
      </div></div>
    </li>`).join('');

  function toggle(item, force) {
    const open = force ?? !item.classList.contains('open');
    item.classList.toggle('open', open);
    $('.w-row', item).setAttribute('aria-expanded', open);
    const v = $('video', item);
    if (v) { if (open && !calm) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }
  }
  $('#work-list').addEventListener('click', e => { const row = e.target.closest('.w-row'); if (row) { toggle(row.parentElement); hidePreview(); } });
  // the first project starts open so a quick skim still shows real detail
  toggle($('#work-list .w-item'), true);

  // more builds
  const others = D.projects.filter(p => !p.featured);
  $('#more-grid').innerHTML = [...others.map(p => ({ name: p.name, desc: p.summary, url: p.repo })), ...D.archive.map(a => ({ name: a.name, desc: a.desc, url: a.url }))]
    .map((m, i) => `<${m.url ? `a href="${m.url}" target="_blank" rel="noopener"` : 'div'} class="mini reveal" style="--d:${(i % 4) * .05}s"><h3>${esc(m.name)}${m.url ? '<span>↗</span>' : ''}</h3><p>${esc(m.desc)}</p></${m.url ? 'a' : 'div'}>`).join('');

  /* ---------- floating preview on hover (desktop only) ---------- */
  const prev = document.createElement('div'); prev.className = 'preview'; prev.innerHTML = '<canvas></canvas>'; document.body.appendChild(prev);
  const pc = $('canvas', prev), pctx = pc.getContext('2d'); let pId = null, pRaf = 0, px = 0, py = 0, tx = 0, ty = 0;
  pc.width = 560; pc.height = 420;
  const ACC = () => getComputedStyle(document.documentElement).getPropertyValue('--acc').trim();
  const VIS = {
    scamshield(t, c, a) { // radar sweep over a shield
      c.translate(280, 210); c.strokeStyle = a; c.lineWidth = 3;
      c.beginPath(); c.moveTo(0, -120); c.lineTo(100, -80); c.quadraticCurveTo(100, 60, 0, 120); c.quadraticCurveTo(-100, 60, -100, -80); c.closePath(); c.stroke();
      c.save(); c.clip(); c.rotate(t * 1.6); const g = c.createLinearGradient(0, 0, 140, 0); g.addColorStop(0, a + '00'); g.addColorStop(1, a + 'aa'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 160, -.5, 0); c.fill(); c.restore();
      c.fillStyle = '#fff'; c.font = '600 44px Inter Tight, sans-serif'; c.textAlign = 'center'; c.fillText(String(Math.round(50 + 40 * Math.sin(t * .9))), 0, 16);
    },
    taskqueue(t, c, a) { // jobs flowing through lanes
      for (let l = 0; l < 5; l++) { const y = 90 + l * 60; c.strokeStyle = '#ffffff22'; c.beginPath(); c.moveTo(40, y); c.lineTo(520, y); c.stroke();
        for (let j = 0; j < 4; j++) { const x = 40 + ((t * (70 + l * 18) + j * 130 + l * 50) % 480); c.fillStyle = (j + l) % 5 ? '#fff' : a; c.fillRect(x, y - 9, 40, 18); } }
    },
    devops(t, c, a) { // pipeline stages lighting up in sequence
      const n = 4, s = (t * .9) % (n + 1);
      for (let i = 0; i < n; i++) { const x = 70 + i * 120; c.strokeStyle = '#ffffff55'; c.lineWidth = 2; if (i) { c.beginPath(); c.moveTo(x - 50, 210); c.lineTo(x, 210); c.stroke(); }
        c.fillStyle = s > i + 1 ? a : s > i ? a + '66' : '#ffffff14'; c.fillRect(x, 170, 80, 80); c.strokeRect(x, 170, 80, 80);
        c.fillStyle = '#fff'; c.font = '500 14px JetBrains Mono, monospace'; c.textAlign = 'center'; c.fillText(['lint', 'test', 'build', 'ship'][i], x + 40, 280); }
    },
    pelletizer(t, c, a) { // gear + temperature line settling to setpoint
      c.save(); c.translate(150, 210); c.rotate(t * .8); c.fillStyle = a; c.beginPath();
      for (let i = 0; i < 24; i++) c.arc(0, 0, i % 2 ? 60 : 78, i / 24 * 6.283, (i + 1) / 24 * 6.283); c.closePath(); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.arc(0, 0, 26, 0, 6.283); c.fill(); c.restore();
      c.strokeStyle = '#ffffff44'; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(270, 150); c.lineTo(520, 150); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath();
      for (let x = 0; x <= 250; x += 4) { const k = x / 250 * 6, y = 290 - 140 * (1 - Math.exp(-k * .9) * Math.cos(k * 2.2)) + Math.sin(x * .1 + t * 4) * 2; x ? c.lineTo(270 + x, y) : c.moveTo(270, y); } c.stroke();
    }
  };
  function drawPrev(now) {
    px += (tx - px) * .16; py += (ty - py) * .16; prev.style.left = px + 'px'; prev.style.top = py + 'px';
    pctx.setTransform(1, 0, 0, 1, 0, 0); pctx.fillStyle = '#111'; pctx.fillRect(0, 0, 560, 420);
    pctx.save(); VIS[pId]?.(now / 1000, pctx, ACC()); pctx.restore();
    pRaf = requestAnimationFrame(drawPrev);
  }
  function hidePreview() { prev.classList.remove('on'); cancelAnimationFrame(pRaf); pId = null; }
  if (fine) {
    $('#work-list').addEventListener('pointermove', e => {
      const item = e.target.closest('.w-item'), onRow = e.target.closest('.w-row');
      if (!item || !onRow || item.classList.contains('open') || calm) { hidePreview(); return; }
      tx = e.clientX + 170; ty = e.clientY;
      if (pId !== item.dataset.id) { if (!pId) { px = tx; py = ty; } pId = item.dataset.id; prev.classList.add('on'); cancelAnimationFrame(pRaf); pRaf = requestAnimationFrame(drawPrev); }
    });
    $('#work-list').addEventListener('pointerleave', hidePreview);
  }

  /* ---------- about ---------- */
  const facts = [
    [D.projects.length, 'projects featured'],
    [D.archive.length + '<i>+</i>', 'more builds on GitHub'],
    [D.leadership.length, 'leadership roles at Western'],
    ["'" + D.education.dates.slice(-2), 'BSc Computer Science']
  ];
  $('#facts').innerHTML = facts.map(([b, s], i) => `<div class="reveal" style="--d:${i * .06}s"><dt>${b}</dt><dd>${s}</dd></div>`).join('');
  const st = $('#statement'), HL = /^(first|principles:|multi-agent|AI,|distributed|backends|firmware|real|machines\.)$/i;
  st.innerHTML = st.textContent.trim().split(/\s+/).map(w => `<span class="w${HL.test(w) ? ' hl' : ''}">${esc(w)}</span>`).join(' ');
  const words = $$('.w', st);

  /* ---------- experience ---------- */
  const roles = [...D.experience.map(e => ({ ...e, kind: 'Work' })), ...D.leadership.map(l => ({ ...l, kind: 'Leadership' })),
    { org: D.education.school, title: D.education.degree, dates: D.education.dates, bullets: [D.education.extra], kind: 'Education' }];
  $('#timeline').innerHTML = roles.map((r, i) => `
    <article class="row reveal">
      <span class="mono dim">0${i + 1}</span>
      <div><h3>${esc(r.title)}</h3><div class="org">${esc(r.org)}</div></div>
      <ul>${r.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
      <div class="when mono dim">${esc(r.dates)}<br>${r.kind}</div>
    </article>`).join('');

  /* ---------- skills (plain list under the map, also good for scanning) ---------- */
  $('#skill-list').innerHTML = D.skills.map(s => `<div class="reveal"><h4>${esc(s.label)}</h4><p>${s.items.map(esc).join(' · ')}</p></div>`).join('');

  /* ---------- rotator ---------- */
  const rot = $('#rot'), phrases = ['backend systems', 'multi-agent AI', 'real-time dashboards', 'embedded firmware', 'distributed queues'];
  let pi = 0, rotating = false;
  async function rotate() {
    if (calm || rotating) return; rotating = true;
    const next = phrases[++pi % phrases.length];
    for (let s = rot.textContent; s.length; s = s.slice(0, -1)) { rot.textContent = s; await new Promise(r => setTimeout(r, 26)); }
    for (let i = 1; i <= next.length; i++) { rot.textContent = next.slice(0, i); await new Promise(r => setTimeout(r, 55)); }
    rotating = false; setTimeout(rotate, 2400);
  }
  setTimeout(rotate, 2800);

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -5% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- scroll ---------- */
  const nav = $('#nav'), links = $$('.nav-links a'), secs = links.map(a => $(a.getAttribute('href')));
  let lastY = 0, ticking = false;
  function onScroll() {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 20);
    nav.classList.toggle('hide', y > lastY && y > 400);
    lastY = y;
    let cur = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
    const r = st.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .3)));
    const n = calm ? words.length : Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < n));
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- custom cursor ---------- */
  if (fine) {
    const cur = $('#cursor'); let cx = -100, cy = -100, x = -100, y = -100;
    document.body.classList.add('has-cursor');
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; cur.classList.add('on'); cur.classList.toggle('big', !!e.target.closest('a,button,.w-row')); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    (function loop() { cx += (x - cx) * .3; cy += (y - cy) * .3; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); })();
  }

  /* ---------- toast + copy email ---------- */
  const toastEl = $('#toast'); let tt;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 2200); }
  async function copyEmail() { try { await navigator.clipboard.writeText(D.links.email); toast('Copied ' + D.links.email); } catch (e) { location.href = 'mailto:' + D.links.email; } }
  $$('[data-copy-email]').forEach(b => b.addEventListener('click', copyEmail));

  /* ---------- theme ---------- */
  function setTheme(t) {
    document.documentElement.dataset.theme = t; localStorage.setItem('theme', t);
    $('meta[name=theme-color]').content = t === 'dark' ? '#0d0d0c' : '#f5f3ee';
    window.Field?.refresh(); window.Constellation?.refresh?.();
  }
  $('#theme-btn').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

  /* ---------- demo modal ---------- */
  const modal = $('#modal'), mBody = $('#modal-body'); let lastFocus;
  function openDemo(key, title) {
    if (!window.DEMOS?.[key]) return;
    lastFocus = document.activeElement;
    $('#modal-title').textContent = title; mBody.innerHTML = ''; modal.hidden = false; document.body.style.overflow = 'hidden';
    mBody.appendChild(window.DEMOS[key]());
    $('#modal-x').focus();
  }
  function closeDemo() { window.DEMOS?.stop(); modal.hidden = true; mBody.innerHTML = ''; document.body.style.overflow = ''; lastFocus?.focus?.(); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-demo]'); if (b) openDemo(b.dataset.demo, b.dataset.title); });
  $('#modal-x').onclick = closeDemo;
  modal.addEventListener('click', e => { if (e.target === modal) closeDemo(); });

  /* ---------- command palette ---------- */
  const pal = $('#palette'), pIn = $('#palette-input'), pList = $('#palette-list');
  const go = (sel, then) => () => { $(sel)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); then?.(); };
  const CMDS = [
    ...featured.map(p => ({ ic: '→', label: p.name, hint: 'project', run: go('#p-' + p.id, () => toggle($('#p-' + p.id), true)) })),
    ...featured.filter(p => p.demo).map(p => ({ ic: '▶', label: DEMO_LABEL[p.demo], hint: 'live demo', run: () => openDemo(p.demo, p.name) })),
    { ic: '#', label: 'About', hint: 'section', run: go('#about') },
    { ic: '#', label: 'Experience', hint: 'section', run: go('#experience') },
    { ic: '#', label: 'Skills map', hint: 'section', run: go('#skills') },
    { ic: '#', label: 'Live GitHub activity', hint: 'section', run: go('#github') },
    { ic: '#', label: 'Contact', hint: 'section', run: go('#contact') },
    { ic: '↗', label: 'Open résumé', hint: 'pdf', run: () => open('Rishi-Bhaskara-Resume.pdf', '_blank') },
    { ic: '@', label: 'Copy email address', hint: 'action', run: copyEmail },
    { ic: '↗', label: 'GitHub profile', hint: 'link', run: () => open(D.links.github, '_blank') },
    { ic: '↗', label: 'LinkedIn', hint: 'link', run: () => open(D.links.linkedin, '_blank') },
    { ic: '◐', label: 'Toggle dark mode', hint: 'setting', run: () => $('#theme-btn').click() },
    { ic: '◌', label: 'Toggle reduced motion', hint: 'setting', run: () => setCalm(!calm) }
  ];
  let sel = 0, shown = CMDS;
  function renderPal() {
    const q = pIn.value.toLowerCase().trim();
    shown = CMDS.filter(c => !q || (c.label + ' ' + c.hint).toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    pList.innerHTML = shown.map((c, i) => `<li class="${i === sel ? 'on' : ''}" data-i="${i}"><span class="ic">${c.ic}</span>${esc(c.label)}<small>${c.hint}</small></li>`).join('') || '<li class="dim">No matches</li>';
  }
  function openPal() { pal.hidden = false; pIn.value = ''; sel = 0; renderPal(); setTimeout(() => pIn.focus(), 10); }
  function closePal() { pal.hidden = true; }
  function runSel(i) { const c = shown[i]; if (c) { closePal(); c.run(); } }
  $('#palette-btn').onclick = openPal;
  pIn.addEventListener('input', () => { sel = 0; renderPal(); });
  pList.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) runSel(+li.dataset.i); });
  pList.addEventListener('mousemove', e => { const li = e.target.closest('[data-i]'); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; renderPal(); } });
  pal.addEventListener('click', e => { if (e.target === pal) closePal(); });
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPal() : closePal(); return; }
    if (e.key === 'Escape') { if (!pal.hidden) closePal(); else if (!modal.hidden) closeDemo(); return; }
    if (!pal.hidden) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % shown.length; renderPal(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % shown.length; renderPal(); }
      else if (e.key === 'Enter') { e.preventDefault(); runSel(sel); }
    }
    if (pal.hidden && modal.hidden && e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openPal(); }
  });

  /* ---------- reduced motion ---------- */
  const mBtn = $('#motion-toggle');
  function setCalm(v) {
    calm = v; localStorage.setItem('calm', v ? '1' : '0'); document.body.classList.toggle('calm', v);
    mBtn.textContent = v ? 'Turn motion on' : 'Reduce motion';
    window.Field?.setCalm(v); window.Constellation?.setCalm(v);
    if (v) { $$('video').forEach(x => x.pause()); hidePreview(); } else setTimeout(rotate, 500);
    onScroll(); toast(v ? 'Motion reduced' : 'Motion on');
  }
  mBtn.onclick = () => setCalm(!calm);
  if (calm) { document.body.classList.add('calm'); mBtn.textContent = 'Turn motion on'; window.Field?.setCalm(true); window.Constellation?.setCalm(true); }

  setTimeout(() => document.body.classList.add('loaded'), 80);
})();
