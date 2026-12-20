/* =========================================================
   RISHI-OS :: recruiter mode (clean, skimmable, printable)
   ========================================================= */
(function () {
  const D = window.RISHI;
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tags = (arr) => `<div class="tags">${arr.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;
  const ul = (arr) => `<ul>${arr.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`;
  const ROLES = ['backend systems.', 'multi-agent AI.', 'distributed task queues.', 'real-time dashboards.', 'embedded firmware.'];

  const CODE_THUMBS = {
    scamshield: `<span class="k">def</span> score(txn) -> <span class="k">int</span>:\n  s = 0\n  <span class="k">for</span> sig <span class="k">in</span> signals(txn):\n    s += WEIGHTS[sig]\n  <span class="k">return</span> clamp(s, 0, 100)\n\n<span class="s">verdict</span> → HOLD · 84`,
    taskqueue: `@app.post(<span class="s">"/jobs"</span>)\n<span class="k">async def</span> submit(job):\n  t = process.apply_async(\n    args=[job], max_retries=3)\n  <span class="k">return</span> {<span class="s">"id"</span>: t.id}\n\n<span class="s">workers</span> 4 · <span class="s">dlq</span> on`,
    devops: `ws.on(<span class="s">"job"</span>, (e) => {\n  setJobs(j => upsert(j, e))\n})\n\n<span class="s">lint</span>    ✓  3.1s\n<span class="s">test</span>    ✓  6.1s\n<span class="s">build</span>   ✓ 18.0s\n<span class="s">deploy</span>  ● running`,
    hopescroll: `<span class="k">const</span> rng = seeded(<span class="s">42</span>)\n<span class="k">for</span> (i = 0; i < <span class="s">1000</span>; i++)\n  futures.push(simulate(rng))\n\nfanChart(futures, {\n  p10, p50, p90\n})`
  };

  function thumb(p) {
    if (p.media?.type === 'video') return `<video src="${p.media.src}" poster="${p.media.poster || ''}" muted loop playsinline preload="none" data-hoverplay></video>`;
    if (p.media?.type === 'image') return `<img src="${p.media.src}" alt="${esc(p.name)}" loading="lazy">`;
    return `<pre class="code-thumb">${CODE_THUMBS[p.id] || ''}</pre>`;
  }
  const sec = (id, kicker, title, body) => `<section class="gsec" id="${id}"><h2 class="rv"><small>${kicker}</small>${title}</h2>${body}</section>`;
  const tl = (items, withLoc) => `<div class="timeline">${items.map((e, i) => `<div class="tl-item rv" style="--d:${i * 0.08}s"><div class="when">${e.dates}${withLoc && e.location ? ' · ' + esc(e.location) : ''}</div><h3>${esc(e.title)}</h3><div class="org">${esc(e.org)}</div>${ul(e.bullets)}</div>`).join('')}</div>`;

  function render() {
    const L = D.links;
    const allSkills = D.skills.flatMap(s => s.items.map(i => [s.label, i]));
    const half = Math.ceil(allSkills.length / 2);
    const row = (arr) => { const pills = arr.map(([l, i]) => `<span class="pill"><em>${esc(l.split(' ')[0])}</em>${esc(i)}</span>`).join(''); return `<div class="marquee-track">${pills}${pills}</div>`; };
    return `
    <div class="gui-nav glass">
      <span class="brand grad">rishib.me</span>
      <nav><a href="#g-about">About</a><a href="#g-exp">Experience</a><a href="#g-proj">Projects</a><a href="#g-skills">Skills</a><a href="#g-contact">Contact</a></nav>
      <div class="gui-actions">
        <button class="btn btn-ghost" type="button" data-act="print">Résumé PDF</button>
        <button class="btn btn-solid" type="button" data-act="term">&gt;_ Terminal</button>
      </div>
    </div>
    <div class="gui-inner">
      <header class="hero">
        <div class="eyebrow rv"><span class="pulse"></span>Open to internships · ${esc(D.location.split(' / ')[0])}</div>
        <h1 class="rv" style="--d:.08s"><span data-scramble>${D.name.split(' ')[0]}</span><br><span class="grad" data-scramble>${D.name.split(' ').slice(1).join(' ')}</span></h1>
        <div class="rotator rv" style="--d:.16s">I build <span class="typed" id="g-typed"></span><span class="caret"></span></div>
        <p class="lead rv" style="--d:.24s">${esc(D.tagline)}</p>
        <div class="hero-cta rv" style="--d:.32s">
          <a class="btn btn-solid" href="mailto:${L.email}">Email me</a>
          <a class="btn btn-ghost" href="${L.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
          <a class="btn btn-ghost" href="${L.github}" target="_blank" rel="noopener">GitHub</a>
        </div>
        <div class="scroll-cue rv" style="--d:.5s"><i></i>scroll</div>
      </header>

      <div class="facts">
        <div class="fact rv"><small>Studying</small><span>BSc Computer Science, Western University · ${D.education.dates}</span></div>
        <div class="fact rv" style="--d:.08s"><small>Looking for</small><span>${esc(D.seeking)}</span></div>
        <div class="fact rv" style="--d:.16s"><small>Based in</small><span>${esc(D.location)}</span></div>
        <div class="fact rv" style="--d:.24s"><small>Languages</small><span>${esc(D.languages)}</span></div>
      </div>

      ${sec('g-about', '01 · about', 'Engineer first, <span class="grad">then programmer.</span>', `<div class="about-text">${D.about.map((p, i) => `<p class="rv" style="--d:${i * 0.08}s">${esc(p)}</p>`).join('')}</div>`)}

      ${sec('g-exp', '02 · experience', 'Where I’ve worked.', tl(D.experience, true))}

      ${sec('g-proj', '03 · projects', 'Things I’ve <span class="grad">built.</span>', `
        <div class="gcards">
          ${D.projects.map((p, i) => `
            <article class="gcard rv" style="--d:${(i % 3) * 0.08}s">
              <div class="thumb">${thumb(p)}</div>
              <div class="body">
                <h3>${esc(p.name)}</h3>
                <div class="sub">${esc(p.subtitle)}${p.dates ? ' · ' + p.dates : ''}</div>
                ${tags(p.tech)}
                ${ul(p.bullets)}
                <div class="links">
                  ${p.repo ? `<a href="${p.repo}" target="_blank" rel="noopener">source ↗</a>` : ''}
                  ${p.demo ? `<a href="#" data-demo="${p.demo}">run live demo →</a>` : ''}
                </div>
              </div>
            </article>`).join('')}
        </div>
        <div class="archive">${D.archive.map((a, i) => `<div class="rv" style="--d:${(i % 3) * 0.06}s"><a href="${a.url}" target="_blank" rel="noopener">${a.name} ↗</a><br>${esc(a.desc)}</div>`).join('')}</div>`)}

      ${sec('g-lead', '04 · leadership', 'Off the keyboard.', tl(D.leadership, false))}

      ${sec('g-skills', '05 · skills', 'The toolbox.', `
        <div class="marquee rv">${row(allSkills.slice(0, half))}</div>
        <div class="marquee rev rv">${row(allSkills.slice(half))}</div>
        <div class="print-skills">${D.skills.map(s => `<p><b>${esc(s.label)}:</b> ${s.items.map(esc).join(', ')}</p>`).join('')}</div>`)}

      ${sec('g-edu', '06 · education', 'School.', `<div class="timeline"><div class="tl-item rv"><div class="when">${D.education.dates} · ${esc(D.education.location)}</div><h3>${esc(D.education.degree)}</h3><div class="org">${esc(D.education.school)}</div><p class="dim" style="margin-top:6px">${esc(D.education.extra)}</p></div></div>`)}

      <section class="gsec" id="g-contact">
        <div class="contact-box rv">
          <h3>Let’s build <span class="grad">something.</span></h3>
          <p>Open to internships and co-ops. Email is the fastest way to reach me.</p>
          <div class="hero-cta">
            <a class="btn btn-solid" href="mailto:${L.email}">${L.email}</a>
            <a class="btn btn-ghost" href="${L.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
            <a class="btn btn-ghost" href="${L.github}" target="_blank" rel="noopener">GitHub</a>
          </div>
        </div>
      </section>

      <footer class="gfoot">© ${new Date().getFullYear()} ${D.name} · prefer typing? <span class="clk" data-act="term">open the terminal</span></footer>
    </div>`;
  }

  let io, roleTimer;
  function startRoles() {
    const el = document.getElementById('g-typed');
    if (!el || roleTimer) return;
    let i = 0;
    const cycle = async () => {
      const word = ROLES[i++ % ROLES.length];
      for (let k = 1; k <= word.length; k++) { el.textContent = word.slice(0, k); await new Promise(r => setTimeout(r, 45)); }
      await new Promise(r => setTimeout(r, 1700));
      for (let k = word.length; k >= 0; k--) { el.textContent = word.slice(0, k); await new Promise(r => setTimeout(r, 22)); }
      roleTimer = setTimeout(cycle, 250);
    };
    cycle();
  }

  const GUI = {
    el: null,
    open() {
      if (!this.el) {
        this.el = document.getElementById('gui');
        this.el.innerHTML = render();
        this.el.addEventListener('click', (e) => {
          const act = e.target.closest('[data-act]')?.dataset.act;
          const demo = e.target.closest('[data-demo]')?.dataset.demo;
          const nav = e.target.closest('.gui-nav nav a');
          if (act === 'term') { e.preventDefault(); window.RISHIOS?.showTerminal(); }
          if (act === 'print') window.print();
          if (demo) { e.preventDefault(); window.RISHIOS?.showTerminal(`run ${demo}`); }
          if (nav) { e.preventDefault(); this.el.querySelector(nav.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' }); }
        });
        this.el.querySelectorAll('[data-hoverplay]').forEach(v => {
          const card = v.closest('.gcard');
          card.addEventListener('mouseenter', () => v.play().catch(() => {}));
          card.addEventListener('mouseleave', () => v.pause());
        });
        io = new IntersectionObserver((entries) => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { root: this.el, threshold: 0.12 });
        this.el.querySelectorAll('.rv').forEach(n => io.observe(n));
        const links = [...this.el.querySelectorAll('.gui-nav nav a')];
        const spy = new IntersectionObserver((entries) => entries.forEach(en => {
          if (en.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
        }), { root: this.el, rootMargin: '-45% 0px -50% 0px' });
        this.el.querySelectorAll('.gsec').forEach(s => spy.observe(s));
      }
      document.body.classList.add('gui-open');
      this.el.hidden = false;
      this.el.scrollTop = 0;
      this.el.querySelectorAll('[data-scramble]').forEach((n, i) => setTimeout(() => window.RISHIOS?.scramble(n, n.textContent, 900), 150 + i * 200));
      startRoles();
      if (location.hash !== '#recruiter') history.replaceState(null, '', '#recruiter');
    },
    close() {
      document.body.classList.remove('gui-open');
      if (this.el) this.el.hidden = true;
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    }
  };
  window.GUI = GUI;
})();
