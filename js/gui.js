/* =========================================================
   RISHI-OS :: recruiter mode (clean, skimmable, printable)
   ========================================================= */
(function () {
  const D = window.RISHI;
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tags = (arr) => `<div class="tags">${arr.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;

  const CODE_THUMBS = {
    scamshield: `<span class="k">def</span> score(txn) -> <span class="k">int</span>:\n  s = 0\n  <span class="k">for</span> sig <span class="k">in</span> signals(txn):\n    s += WEIGHTS[sig]\n  <span class="k">return</span> clamp(s, 0, 100)\n\n<span class="s">verdict:</span> HOLD · 84`,
    taskqueue: `@app.post(<span class="s">"/jobs"</span>)\n<span class="k">async def</span> submit(job):\n  t = process.apply_async(\n    args=[job], retry=<span class="k">True</span>,\n    max_retries=3)\n  <span class="k">return</span> {<span class="s">"id"</span>: t.id}\n\n<span class="s">workers:</span> 4 · <span class="s">dlq:</span> on`,
    devops: `ws.on(<span class="s">"job"</span>, (e) => {\n  setJobs(j => upsert(j, e))\n})\n\n<span class="s">lint</span>   ✓  3.1s\n<span class="s">test</span>   ✓  6.1s\n<span class="s">build</span>  ✓ 18.0s\n<span class="s">deploy</span> ●  running`,
    hopescroll: `<span class="k">const</span> rng = seeded(<span class="s">42</span>)\n<span class="k">for</span> (i = 0; i < <span class="s">1000</span>; i++)\n  futures.push(simulate(rng))\n\nfanChart(futures, {\n  p10, p50, p90\n})`
  };

  function thumb(p) {
    if (p.media?.type === 'video') return `<video src="${p.media.src}" poster="${p.media.poster || ''}" muted loop playsinline preload="none" data-hoverplay></video>`;
    if (p.media?.type === 'image') return `<img src="${p.media.src}" alt="${esc(p.name)}" loading="lazy">`;
    return `<pre class="code-thumb">${CODE_THUMBS[p.id] || ''}</pre>`;
  }

  function render() {
    const L = D.links;
    return `
    <div class="gui-nav">
      <span class="brand">rishib.me</span>
      <nav><a href="#g-about">About</a><a href="#g-exp">Experience</a><a href="#g-proj">Projects</a><a href="#g-skills">Skills</a><a href="#g-contact">Contact</a></nav>
      <div class="gui-actions">
        <button class="btn btn-ghost" type="button" data-act="print">save résumé PDF</button>
        <button class="btn btn-solid" type="button" data-act="term">&gt;_ terminal</button>
      </div>
    </div>
    <div class="gui-inner">
      <header class="hero">
        <div class="eyebrow">$ whoami</div>
        <h1>${D.name.split(' ')[0]} <span class="grad">${D.name.split(' ').slice(1).join(' ')}</span></h1>
        <p class="lead">${esc(D.tagline)}</p>
        <div class="facts">
          <div class="fact"><small>Studying</small><span>BSc Computer Science, Western University · ${D.education.dates}</span></div>
          <div class="fact"><small>Looking for</small><span>${esc(D.seeking)}</span></div>
          <div class="fact"><small>Based in</small><span>${esc(D.location)}</span></div>
          <div class="fact"><small>Languages</small><span>${esc(D.languages)}</span></div>
        </div>
        <div class="hero-cta">
          <a class="btn btn-solid" href="mailto:${L.email}">email me</a>
          <a class="btn btn-ghost" href="${L.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
          <a class="btn btn-ghost" href="${L.github}" target="_blank" rel="noopener">GitHub</a>
        </div>
      </header>

      <section class="gsec" id="g-about"><h2>About</h2>${D.about.map(p => `<p>${esc(p)}</p>`).join('')}</section>

      <section class="gsec" id="g-exp"><h2>Experience</h2>
        ${D.experience.map(e => `<div class="tl-item"><div class="when">${e.dates}<br>${esc(e.location)}</div><div><h3>${esc(e.title)}</h3><div class="org">${esc(e.org)}</div><ul>${e.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul></div></div>`).join('')}
      </section>

      <section class="gsec" id="g-proj"><h2>Projects</h2>
        <div class="gcards">
          ${D.projects.map(p => `
            <article class="gcard">
              <div class="thumb">${thumb(p)}</div>
              <div class="body">
                <h3>${esc(p.name)}</h3>
                <div class="sub">${esc(p.subtitle)}${p.dates ? ' · ' + p.dates : ''}</div>
                ${tags(p.tech)}
                <ul>${p.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
                <div class="links">
                  ${p.repo ? `<a href="${p.repo}" target="_blank" rel="noopener">source →</a>` : ''}
                  ${p.demo ? `<a href="#" data-demo="${p.demo}">run live demo →</a>` : ''}
                </div>
              </div>
            </article>`).join('')}
        </div>
        <h3 class="dim" style="font-family:var(--mono);font-size:13px;margin:28px 0 10px">// more on GitHub</h3>
        <div class="archive">${D.archive.map(a => `<div><a href="${a.url}" target="_blank" rel="noopener">${a.name}</a><br>${esc(a.desc)}</div>`).join('')}</div>
      </section>

      <section class="gsec" id="g-lead"><h2>Leadership</h2>
        ${D.leadership.map(e => `<div class="tl-item"><div class="when">${e.dates}</div><div><h3>${esc(e.title)}</h3><div class="org">${esc(e.org)}</div><ul>${e.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul></div></div>`).join('')}
      </section>

      <section class="gsec" id="g-skills"><h2>Skills</h2>
        <div class="skills-g">${D.skills.map(s => `<div class="fact"><small>${esc(s.label)}</small><span>${s.items.map(i => `<span class="tag">${esc(i)}</span>`).join('')}</span></div>`).join('')}</div>
      </section>

      <section class="gsec" id="g-edu"><h2>Education</h2>
        <div class="tl-item"><div class="when">${D.education.dates}</div><div><h3>${esc(D.education.degree)}</h3><div class="org">${esc(D.education.school)} · ${esc(D.education.location)}</div><p class="dim" style="margin-top:6px">${esc(D.education.extra)}</p></div></div>
      </section>

      <section class="gsec" id="g-contact"><h2>Contact</h2>
        <div class="contact-box">
          <h3>Let's build something.</h3>
          <p>Open to internships and co-ops. The fastest way to reach me is email.</p>
          <div class="hero-cta" style="margin-top:0">
            <a class="btn btn-solid" href="mailto:${L.email}">${L.email}</a>
            <a class="btn btn-ghost" href="${L.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
            <a class="btn btn-ghost" href="${L.github}" target="_blank" rel="noopener">GitHub</a>
          </div>
        </div>
      </section>

      <footer class="gfoot">© ${new Date().getFullYear()} ${D.name} · prefer typing? <span class="clk" data-act="term">open the terminal</span></footer>
    </div>`;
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
          if (act === 'term') { e.preventDefault(); window.RISHIOS?.showTerminal(); }
          if (act === 'print') window.print();
          if (demo) { e.preventDefault(); window.RISHIOS?.showTerminal(`run ${demo}`); }
        });
        this.el.querySelectorAll('[data-hoverplay]').forEach(v => {
          const card = v.closest('.gcard');
          card.addEventListener('mouseenter', () => v.play().catch(() => {}));
          card.addEventListener('mouseleave', () => v.pause());
        });
      }
      this.el.hidden = false;
      this.el.scrollTop = 0;
      if (location.hash !== '#recruiter') history.replaceState(null, '', '#recruiter');
    },
    close() { if (this.el) this.el.hidden = true; if (location.hash) history.replaceState(null, '', location.pathname); }
  };
  window.GUI = GUI;
})();
