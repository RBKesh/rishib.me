/* =========================================================
   rishib.me :: page logic
   Content comes from js/data.js; this file only renders it
   and wires up interactions.
   ========================================================= */
(function () {
  const D = window.RISHI;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  // OS 'reduce motion' only softens the site (see CSS); the footer toggle turns motion fully off.
  let calm = localStorage.getItem('calm') === '1';

  /* ---------- static content ---------- */
  $('#year').textContent = new Date().getFullYear();
  $('#kbd-hint').textContent = isMac ? '⌘ K' : 'Ctrl K';
  $('#mail-link').href = 'mailto:' + D.links.email;
  $('#li-link').href = D.links.linkedin;
  $('#gh-link').href = D.links.github;

  // facts strip: only things that are true and countable from data.js
  const facts = [
    [D.projects.length, 'projects featured here'],
    [D.archive.length + '+', 'more builds on GitHub'],
    [D.leadership.length, 'leadership roles at Western'],
    ["'" + D.education.dates.slice(-2), 'BSc Computer Science, Western']
  ];
  $('#facts').innerHTML = facts.map(([b, s], i) => `<div class="glass fact reveal" style="--d:${i * .08}s"><b class="grad">${b}</b><span>${s}</span></div>`).join('');

  // projects: the four featured ones each get a particle shape
  const SHAPE = { scamshield: 'shield', taskqueue: 'streams', devops: 'pipeline', pelletizer: 'gear' };
  const DEMO_LABEL = { scamshield: 'Try the risk scorer', queue: 'Run the task queue', pipeline: 'Run the pipeline', pid: 'Tune the PID loop' };
  const featured = D.projects.filter(p => SHAPE[p.id]);
  $('#projects-mount').innerHTML = featured.map((p, i) => `
    <section class="proj" id="p-${p.id}" data-shape="${SHAPE[p.id]}">
      <article class="glass proj-card reveal">
        <div class="proj-num"><span><b>0${i + 1}</b> / 0${featured.length}</span><span>${esc(p.dates)}</span></div>
        <h3>${esc(p.name)}</h3>
        <p class="lede">${esc(p.summary)}</p>
        <h4>What I built</h4>
        <ul>${p.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
        ${p.media?.type === 'video' ? `<div class="proj-media"><video src="${p.media.src}" poster="${p.media.poster}" muted loop playsinline preload="none" aria-label="${esc(p.name)} running"></video></div>` : ''}
        <div class="tags">${p.tech.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <div class="proj-actions">
          ${p.demo ? `<button class="btn btn-solid btn-sm" type="button" data-demo="${p.demo}" data-title="${esc(p.name)}">▶ ${DEMO_LABEL[p.demo]}</button>` : ''}
          ${p.repo ? `<a class="btn btn-ghost btn-sm" href="${p.repo}" target="_blank" rel="noopener">Source ↗</a>` : ''}
        </div>
      </article>
    </section>`).join('');

  // more builds
  const others = D.projects.filter(p => !SHAPE[p.id]);
  const thumb = { mirror: 'images/smart-mirror.jpg' };
  $('#more-grid').innerHTML = others.map((p, i) => `
    <article class="glass mcard reveal" style="--d:${i * .06}s">
      ${thumb[p.id] ? `<div class="thumb"><img src="${thumb[p.id]}" alt="${esc(p.name)}" loading="lazy"></div>` : ''}
      <h3>${esc(p.name)}</h3><p>${esc(p.summary)}</p>
      <div class="tags">${p.tech.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      ${p.repo ? `<a class="more-link" href="${p.repo}" target="_blank" rel="noopener">Source ↗</a>` : ''}
    </article>`).join('') + D.archive.map((a, i) => `
    <a class="glass mcard mini reveal" style="--d:${(i % 3) * .06}s" href="${a.url}" target="_blank" rel="noopener">
      <h3>${esc(a.name)} ↗</h3><p>${esc(a.desc)}</p>
    </a>`).join('');

  // timeline
  const roles = [...D.experience.map(e => ({ ...e, kind: 'Work' })), ...D.leadership.map(l => ({ ...l, kind: 'Leadership' })),
    { org: D.education.school, title: D.education.degree, dates: D.education.dates, bullets: [D.education.extra], kind: 'Education' }];
  $('#timeline').innerHTML = roles.map((r, i) => `
    <article class="glass tl reveal" style="--d:${i * .05}s">
      <div><div class="when">${esc(r.dates)}</div><span class="badge">${r.kind}</span></div>
      <div><h3>${esc(r.title)}</h3><div class="org">${esc(r.org)}${r.location ? ' · ' + esc(r.location) : ''}</div>
      <ul>${r.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul></div>
    </article>`).join('');

  /* ---------- statement: words light up as you scroll ---------- */
  const st = $('#statement'), HL = /^(first|principles|multi-agent|AI,|distributed|backends|firmware|real|machines\.)/i;
  st.innerHTML = st.textContent.split(/\s+/).map(w => `<span class="w${HL.test(w) ? ' hl' : ''}">${esc(w)}</span>`).join(' ');
  const words = $$('.w', st);

  /* ---------- rotator ---------- */
  const rot = $('#rot'), phrases = ['backend systems', 'multi-agent AI', 'real-time dashboards', 'embedded firmware', 'distributed queues'];
  let pi = 0;
  async function rotate() {
    if (calm) return;
    const next = phrases[++pi % phrases.length];
    for (let s = rot.textContent; s.length; s = s.slice(0, -1)) { rot.textContent = s; await new Promise(r => setTimeout(r, 28)); }
    for (let i = 1; i <= next.length; i++) { rot.textContent = next.slice(0, i); await new Promise(r => setTimeout(r, 55)); }
    setTimeout(rotate, 2200);
  }
  setTimeout(rotate, 2600);

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));
  // autoplay project videos only while visible
  const vio = new IntersectionObserver(es => es.forEach(e => { if (calm) return; e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: .4 });
  $$('video').forEach(v => vio.observe(v));

  /* ---------- scroll: progress, nav, active link, statement ---------- */
  const nav = $('#nav'), bar = $('#progress'), links = $$('.nav-links a');
  const secs = links.map(a => $(a.getAttribute('href')));
  let lastY = 0, ticking = false;
  function onScroll() {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (y / max * 100) + '%';
    nav.classList.toggle('hide', y > lastY && y > 300);
    lastY = y;
    let cur = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .45) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
    const r = st.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
    const n = calm ? words.length : Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < n));
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- magnetic buttons + card glow ---------- */
  if (matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', e => {
      const m = e.target.closest('.magnetic');
      $$('.magnetic').forEach(b => { if (b !== m) b.style.transform = ''; });
      if (m && !calm) { const r = m.getBoundingClientRect(); m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`; }
      const c = e.target.closest('.mcard');
      if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }
    }, { passive: true });
  }

  /* ---------- toast + copy email ---------- */
  const toastEl = $('#toast'); let tt;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 2200); }
  async function copyEmail() { try { await navigator.clipboard.writeText(D.links.email); toast('Email copied: ' + D.links.email); } catch (e) { location.href = 'mailto:' + D.links.email; } }
  $$('[data-copy-email]').forEach(b => b.addEventListener('click', copyEmail));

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
  const go = (sel) => () => $(sel)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  const CMDS = [
    ...featured.map(p => ({ ic: '◆', label: p.name, hint: 'project', run: go('#p-' + p.id) })),
    ...featured.filter(p => p.demo).map(p => ({ ic: '▶', label: DEMO_LABEL[p.demo], hint: 'live demo', run: () => openDemo(p.demo, p.name) })),
    { ic: '#', label: 'About', hint: 'section', run: go('#about') },
    { ic: '#', label: 'Experience & leadership', hint: 'section', run: go('#experience') },
    { ic: '✦', label: 'Skills map', hint: 'section', run: go('#skills') },
    { ic: '#', label: 'Live GitHub activity', hint: 'section', run: go('#github') },
    { ic: '#', label: 'Contact', hint: 'section', run: go('#contact') },
    { ic: '📄', label: 'Open résumé', hint: 'pdf-ready', run: () => open('resume.html', '_blank') },
    { ic: '@', label: 'Copy email address', hint: 'action', run: copyEmail },
    { ic: '↗', label: 'GitHub profile', hint: 'link', run: () => open(D.links.github, '_blank') },
    { ic: '↗', label: 'LinkedIn', hint: 'link', run: () => open(D.links.linkedin, '_blank') },
    { ic: '◐', label: 'Toggle reduced motion', hint: 'setting', run: () => setCalm(!calm) }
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
    window.Particles?.setCalm(v); window.Constellation?.setCalm(v);
    if (v) $$('video').forEach(x => x.pause()); else setTimeout(rotate, 500);
    onScroll(); toast(v ? 'Motion reduced' : 'Motion on');
  }
  mBtn.onclick = () => setCalm(!calm);
  if (calm) { document.body.classList.add('calm'); mBtn.textContent = 'Turn motion on'; }

  /* ---------- go ---------- */
  window.Particles.start();
  if (calm) window.Particles.setCalm(true), window.Constellation?.setCalm(true);
  // hero copy reveals immediately
  requestAnimationFrame(() => $$('.hero .reveal').forEach(el => el.classList.add('in')));
})();
