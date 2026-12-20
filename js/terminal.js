/* =========================================================
   RISHI-OS :: terminal engine
   ========================================================= */
(function () {
  const D = window.RISHI;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('rishios:' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('rishios:' + k, JSON.stringify(v)); } catch { /* private mode */ } }
  };

  /* ---------------- state ---------------- */
  const MODULES = [
    ['about', 'who I am'], ['experience', 'work history'], ['projects', 'what I built'], ['skills', 'tech stack'],
    ['leadership', 'clubs & teams'], ['education', 'school'], ['notes', 'brain dump'], ['contact', 'reach me'],
    ['run scamshield', 'agent risk scorer'], ['run queue', 'task queue sim'], ['run pipeline', 'CI/CD stream'], ['run pid', 'PID controller']
  ];
  const SECRETS = ['sudo', 'matrix', 'coffee', 'dotfile'];
  const THEMES = ['phosphor', 'amber', 'ice', 'paper'];
  let unlocked = new Set(store.get('unlocked', []));
  let secrets = new Set(store.get('secrets', []));
  let history = store.get('history', []);
  let hIdx = history.length;
  let cwd = [];

  /* ---------------- virtual filesystem ---------------- */
  const FS = {
    'about.txt': 'about', 'education.txt': 'education', 'skills.json': 'skills', 'contact.txt': 'contact', 'resume.pdf': 'resume',
    '.secrets': 'dotfile',
    projects: Object.fromEntries([...D.projects.map(p => [p.id + '.md', 'project:' + p.id]), ['archive', Object.fromEntries(D.archive.map(a => [a.name + '.url', 'archive:' + a.name]))]]),
    experience: { 'bik-hydraulics.md': 'experience' },
    leadership: { 'cs-society.md': 'leadership', 'quantum-club.md': 'leadership', 'baja-racing.md': 'leadership' },
    demos: { 'scamshield.sh': 'run:scamshield', 'queue.sh': 'run:queue', 'pipeline.sh': 'run:pipeline', 'pid.sh': 'run:pid' },
    notes: { 'brain-dump.txt': 'notes' }
  };
  const nodeAt = (parts) => parts.reduce((n, p) => (n && typeof n === 'object' ? n[p] : undefined), FS);
  function resolve(path) {
    if (!path || path === '~') return [];
    const parts = path.startsWith('~') || path.startsWith('/') ? [] : [...cwd];
    for (const seg of path.replace(/^~\/?|^\//, '').split('/')) {
      if (!seg || seg === '.') continue;
      if (seg === '..') parts.pop(); else parts.push(seg);
    }
    return parts;
  }
  const cwdStr = () => '~' + (cwd.length ? '/' + cwd.join('/') : '');

  /* ---------------- DOM ---------------- */
  const out = $('#term-out'), input = $('#term-input'), scroller = $('#term-scroll'), ghost = $('#ghost');

  function promptHTML() { return `<span class="host">rishi@rishib.me</span>:<span class="path">${cwdStr()}</span>$`; }
  function refreshPrompt() { $('#prompt').innerHTML = promptHTML(); $('#term-cwd').textContent = cwdStr(); }

  function line(html = '', cls = '', delay = 0) {
    const d = document.createElement('div');
    d.className = 'line ' + cls; d.innerHTML = html;
    if (delay) d.style.animationDelay = delay + 'ms';
    out.appendChild(d); return d;
  }
  function lines(arr, cls = '') { arr.forEach((t, i) => line(t, cls, i * 22)); }
  function block(html, cls = '') { const d = document.createElement('div'); d.className = 'block ' + cls; d.innerHTML = html; out.appendChild(d); return d; }
  function node(el) { out.appendChild(el); return el; }
  const c = (cmd, label) => `<span class="clk" data-cmd="${esc(cmd)}">${esc(label || cmd)}</span>`;
  const tags = (arr) => `<div class="tags">${arr.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;
  const ul = (arr) => `<ul>${arr.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`;

  function toast(title, msg) {
    const t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = `<b>${title}</b>${msg}`; $('#toasts').appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }

  /* ---------------- progress ---------------- */
  function unlock(key) {
    if (unlocked.has(key)) return;
    unlocked.add(key); store.set('unlocked', [...unlocked]);
    toast('module unlocked', `${key} <span class="dim">(${unlocked.size}/${MODULES.length})</span>`);
    renderProgress();
    if (unlocked.size === MODULES.length) setTimeout(fullAccess, 700);
  }
  function findSecret(key, label) {
    if (secrets.has(key)) return;
    secrets.add(key); store.set('secrets', [...secrets]);
    toast('secret found', `${label} <span class="dim">(${secrets.size}/${SECRETS.length})</span>`);
    renderProgress();
  }
  function renderProgress() {
    const n = unlocked.size, N = MODULES.length;
    $('#meter-fill').style.width = (n / N * 100) + '%';
    $('#meter-text').textContent = `${n}/${N}`;
    $('#secret-count').textContent = `${secrets.size}/${SECRETS.length}`;
    renderLegend(); renderChips();
  }
  function fullAccess() {
    line('');
    lines([
      '<span class="glow">╔══════════════════════════════════════════════╗</span>',
      '<span class="glow">║      ROOT ACCESS GRANTED · 12/12 modules     ║</span>',
      '<span class="glow">╚══════════════════════════════════════════════╝</span>',
      'You have seen the whole system. Thanks for exploring.',
      `If you liked what you saw: ${c('contact')} · ${c('sudo hire rishi')} · ${c('recruiter', 'printable résumé')}`
    ]);
    scrollEnd();
  }

  /* ---------------- legend & chips ---------------- */
  function renderLegend() {
    const item = (cmd, desc, state = '') => `<button class="lg-item ${state}" type="button" data-cmd="${esc(cmd)}"><span class="st">${state === 'done' ? '✓' : state === 'locked' ? '·' : '›'}</span><code>${esc(cmd)}</code><span>${esc(desc)}</span></button>`;
    const projectsSeen = unlocked.has('projects');
    const mods = MODULES.filter(m => !m[0].startsWith('run'));
    const demos = MODULES.filter(m => m[0].startsWith('run'));
    $('#legend-body').innerHTML = `
      <div class="lg-group"><h3>start here</h3>
        ${item('help', 'all commands')}${item('whoami', 'one-line intro')}${item('neofetch', 'system info')}</div>
      <div class="lg-group"><h3>portfolio modules</h3>
        ${mods.map(([k, d]) => item(k, d, unlocked.has(k) ? 'done' : '')).join('')}</div>
      <div class="lg-group"><h3>live demos ${projectsSeen ? '' : '<span style="text-transform:none;letter-spacing:0">· open projects to reveal</span>'}</h3>
        ${demos.map(([k, d]) => projectsSeen || unlocked.has(k) ? item(k, d, unlocked.has(k) ? 'done' : '') : item('run ???', 'locked', 'locked')).join('')}</div>
      <div class="lg-group"><h3>system</h3>
        ${item('ls', 'list files')}${item('cd projects', 'enter a folder')}${item('tree', 'whole filesystem')}${item('resume', 'résumé + PDF')}${item('theme', 'change colours')}${item('recruiter', 'no-typing view')}${item('clear', 'clear screen')}</div>
      <div class="lg-group"><h3>secrets</h3>${item('hint', 'stuck? get a clue')}</div>`;
  }
  function renderChips() {
    const pending = MODULES.filter(m => !unlocked.has(m[0])).map(m => m[0]);
    const list = ['help', ...pending.slice(0, 6), 'recruiter', 'theme', 'clear'];
    $('#chips').innerHTML = list.map(k => `<button class="chip" type="button" data-cmd="${k}">${k}</button>`).join('');
  }

  /* ---------------- commands ---------------- */
  const CMDS = {};
  const def = (names, fn, help) => names.split(' ').forEach((n, i) => { CMDS[n] = { fn, help: i === 0 ? help : null, alias: i > 0 } });

  def('help', () => {
    const rows = Object.entries(CMDS).filter(([, v]) => v.help).map(([k, v]) => `  ${c(k).padEnd(0)}${' '.repeat(Math.max(1, 14 - k.length))}<span class="dim">${v.help}</span>`);
    lines(['<span class="b">Available commands</span> <span class="dim">(click any, or type it · tab autocompletes)</span>', ...rows,
      '', `<span class="dim">Tip: try</span> ${c('projects')} <span class="dim">then</span> ${c('run scamshield')}<span class="dim">. Not a terminal person?</span> ${c('recruiter')}`]);
  }, 'list commands');

  def('whoami', () => {
    lines([`<span class="b">${D.name}</span> <span class="dim">·</span> CS @ Western University <span class="dim">·</span> ${esc(D.location)}`, esc(D.tagline),
      `<span class="dim">→ seeking:</span> ${esc(D.seeking)}`, `<span class="dim">next:</span> ${c('about')} ${c('projects')} ${c('contact')}`]);
  }, 'quick intro');

  def('about', () => {
    unlock('about');
    block(`<h3>about.txt</h3><div class="meta">${D.name} · ${esc(D.location)}</div>${D.about.map(p => `<p style="margin:6px 0">${esc(p)}</p>`).join('')}
      <div class="row-actions">${c('experience')}${c('projects')}${c('skills')}</div>`);
  }, 'bio');

  def('experience exp work', () => {
    unlock('experience');
    D.experience.forEach(e => block(`<h3>${esc(e.title)} <span class="dim">@</span> ${esc(e.org)}</h3><div class="meta">${e.dates} · ${esc(e.location)}</div>${ul(e.bullets)}`));
    line(`<span class="dim">Also see</span> ${c('leadership')} <span class="dim">for clubs and teams I help run.</span>`);
  }, 'work history');

  def('projects proj', () => {
    unlock('projects');
    line('<span class="b">~/projects</span> <span class="dim">· click a card or type</span> <span class="ok">open &lt;name&gt;</span>');
    const g = document.createElement('div'); g.className = 'grid2';
    g.innerHTML = D.projects.map(p => `<div class="block card-proj" data-cmd="open ${p.id}"><h3>${esc(p.name)}</h3><div class="meta">${esc(p.subtitle)}${p.dates ? ' · ' + p.dates : ''}</div><div>${esc(p.summary)}</div>${tags(p.tech.slice(0, 4))}${p.demo ? `<div class="meta" style="margin:6px 0 0">▶ live demo: <span class="ok">run ${p.demo}</span></div>` : ''}</div>`).join('');
    node(g);
    line(`<span class="dim">Live demos are now listed in the legend. Smaller builds:</span> ${c('ls projects/archive')}`);
  }, 'what I built');

  function openProject(id) {
    const p = D.projects.find(x => x.id === id || x.name.toLowerCase().includes(id));
    if (!p) return false;
    unlock('projects');
    const media = p.media ? (p.media.type === 'video'
      ? `<video class="media" src="${p.media.src}" poster="${p.media.poster || ''}" autoplay muted loop playsinline></video>`
      : `<img class="media" src="${p.media.src}" alt="${esc(p.name)}">`) : '';
    block(`<h3>${esc(p.name)}</h3><div class="meta">${esc(p.subtitle)}${p.dates ? ' · ' + p.dates : ''}</div>${media}<div>${esc(p.summary)}</div>${ul(p.bullets)}${tags(p.tech)}
      <div class="row-actions">${p.demo ? c('run ' + p.demo, '▶ run live demo') : ''}${p.repo ? `<a href="${p.repo}" target="_blank" rel="noopener">source on GitHub →</a>` : ''}${c('projects', '← all projects')}</div>`);
    return true;
  }
  def('open', (args) => {
    const a = (args[0] || '').toLowerCase();
    if (!a) return line(`usage: open &lt;${D.projects.map(p => p.id).join('|')}|github|linkedin|email&gt;`, 'warn');
    if (a === 'github') return window.open(D.links.github, '_blank');
    if (a === 'linkedin') return window.open(D.links.linkedin, '_blank');
    if (a === 'email' || a === 'mail') return (location.href = 'mailto:' + D.links.email);
    if (a === 'resume' || a === 'resume.pdf') return CMDS.resume.fn([]);
    if (!openProject(a.replace(/\.md$/, '').replace(/^projects\//, ''))) line(`open: no project named '${esc(a)}'. Try ${c('projects')}`, 'err');
  }, 'open a project or link');

  def('skills stack', () => {
    unlock('skills');
    block(`<h3>skills.json</h3><div class="meta">no made-up proficiency bars, just what I've actually shipped with</div>
      <dl class="kv">${D.skills.map(s => `<dt>${esc(s.label)}</dt><dd>${s.items.map(esc).join(' · ')}</dd>`).join('')}</dl>`);
  }, 'tech stack');

  def('leadership clubs', () => {
    unlock('leadership');
    D.leadership.forEach(e => block(`<h3>${esc(e.title)}</h3><div class="meta">${esc(e.org)} · ${e.dates}</div>${ul(e.bullets)}`));
  }, 'clubs & teams');

  def('education edu school', () => {
    unlock('education');
    const e = D.education;
    block(`<h3>${esc(e.school)}</h3><div class="meta">${e.dates} · ${esc(e.location)}</div><div>${esc(e.degree)}</div><div class="dim" style="margin-top:6px">${esc(e.extra)}</div>`);
  }, 'school');

  def('notes', () => {
    unlock('notes');
    line('<span class="dim">cat ~/notes/brain-dump.txt</span>');
    const colors = ['#fff59d', '#b3e5fc', '#c8e6c9', '#f8bbd0'];
    const g = document.createElement('div'); g.className = 'notes';
    g.innerHTML = D.notes.map((n, i) => `<div class="note" style="background:${colors[i % 4]};--rot:${[-2, 1.5, -1, 2][i % 4]}deg"><small>${esc(n.when)}</small><h4>${esc(n.title)}</h4><p>${esc(n.body)}</p></div>`).join('');
    node(g);
  }, 'brain dump');

  def('contact socials', () => {
    unlock('contact');
    const L = D.links;
    block(`<h3>contact.txt</h3><div class="meta">open to internships and co-ops · I reply fast</div>
      <dl class="kv"><dt>email</dt><dd><a href="mailto:${L.email}">${L.email}</a></dd><dt>linkedin</dt><dd><a href="${L.linkedin}" target="_blank" rel="noopener">${L.linkedin.replace('https://', '')}</a></dd>
      <dt>github</dt><dd><a href="${L.github}" target="_blank" rel="noopener">${L.github.replace('https://', '')}</a></dd><dt>instagram</dt><dd><a href="${L.instagram}" target="_blank" rel="noopener">@rishibhask</a></dd></dl>
      <div class="row-actions">${c('open email', '✉ write an email')}${c('resume')}</div>`);
  }, 'how to reach me');

  def('resume cv', () => {
    block(`<h3>resume.pdf</h3><div class="meta">${D.name} · ${esc(D.education.degree)} · ${D.education.dates}</div>
      <div>Experience: ${D.experience.map(e => esc(e.title + ' @ ' + e.org)).join(', ')}</div>
      <div>Projects: ${D.projects.slice(0, 4).map(p => esc(p.name)).join(', ')}</div>
      <div>Leadership: ${D.leadership.slice(0, 2).map(l => esc(l.title + ', ' + l.org)).join('; ')}</div>
      <div class="row-actions">${c('recruiter', 'open full résumé view')}<span class="clk" data-print>save as PDF</span></div>`);
  }, 'résumé summary + PDF');

  def('run', (args) => {
    const n = (args[0] || '').replace(/\.sh$/, '').replace(/^demos\//, '');
    const map = { scamshield: 'scamshield', queue: 'queue', taskqueue: 'queue', pipeline: 'pipeline', devops: 'pipeline', pid: 'pid', pelletizer: 'pid' };
    const k = map[n];
    if (!k) return lines([`usage: run &lt;demo&gt;`, `  ${c('run scamshield')}  <span class="dim">agent risk scoring</span>`, `  ${c('run queue')}       <span class="dim">celery + redis workers</span>`, `  ${c('run pipeline')}    <span class="dim">CI/CD over websockets</span>`, `  ${c('run pid')}         <span class="dim">extruder temperature control</span>`]);
    unlock('run ' + k);
    line(`<span class="dim">[exec] demos/${k}.sh · only one demo runs at a time</span>`);
    node(window.DEMOS[k]());
  }, 'run a live project demo');
  def('demos', () => CMDS.run.fn([]), null);

  def('ls dir', (args) => {
    const all = args.includes('-a') || args.includes('-la');
    const target = resolve(args.find(a => !a.startsWith('-')) || '.');
    const n = nodeAt(target);
    if (n === undefined) return line(`ls: cannot access '${esc(args.join(' '))}': No such file or directory`, 'err');
    if (typeof n === 'string') return line(esc(target[target.length - 1]));
    const base = target.join('/');
    const items = Object.entries(n).filter(([k]) => all || !k.startsWith('.')).map(([k, v]) => {
      const p = (base ? base + '/' : '') + k;
      return typeof v === 'object' ? `<span class="clk acc2" data-cmd="cd ${p}" style="font-weight:700">${k}/</span>` : `<span class="clk" data-cmd="cat ${p}">${k}</span>`;
    });
    if (all) { items.unshift('<span class="dim">.</span>', '<span class="dim">..</span>'); }
    line(items.join('   '));
    if (all && !cwd.length) findSecret('dotfile', 'hidden file spotted');
  }, 'list files (-a for hidden)');

  def('cd', (args) => {
    const target = resolve(args[0] || '~');
    const n = nodeAt(target);
    if (n === undefined) return line(`cd: ${esc(args[0])}: No such file or directory`, 'err');
    if (typeof n !== 'object') return line(`cd: ${esc(args[0])}: Not a directory`, 'err');
    cwd = target; refreshPrompt();
    CMDS.ls.fn([]);
  }, 'change directory');

  def('pwd', () => line('/home/rishi' + (cwd.length ? '/' + cwd.join('/') : '')), null);

  def('cat less more', (args) => {
    if (!args[0]) return line('usage: cat &lt;file&gt;', 'warn');
    const target = resolve(args[0]); const n = nodeAt(target);
    if (n === undefined) return line(`cat: ${esc(args[0])}: No such file or directory`, 'err');
    if (typeof n === 'object') return line(`cat: ${esc(args[0])}: Is a directory`, 'err');
    const [kind, id] = n.split(':');
    if (kind === 'project') return openProject(id);
    if (kind === 'run') return CMDS.run.fn([id]);
    if (kind === 'archive') { const a = D.archive.find(x => x.name === id); return lines([esc(a.desc), `<a href="${a.url}" target="_blank" rel="noopener">${a.url}</a>`]); }
    if (kind === 'dotfile') {
      findSecret('dotfile', 'hidden file read');
      return lines(['<span class="dim"># .secrets: things not on my résumé</span>', '- I speak Telugu, English and French.', '- Before CS took over, I was on the Western Baja Racing team (rear suspension &amp; brakes).', '- This whole site is ~900 lines of vanilla JS. No frameworks were harmed.', `- There are ${SECRETS.length} secrets. Try ${c('hint')}.`]);
    }
    CMDS[kind].fn([]);
  }, 'read a file');

  def('tree', () => {
    const walk = (n, pre) => Object.entries(n).filter(([k]) => !k.startsWith('.')).flatMap(([k, v], i, arr) => {
      const last = i === arr.length - 1, br = pre + (last ? '└── ' : '├── ');
      return typeof v === 'object' ? [br + `<span class="acc2">${k}/</span>`, ...walk(v, pre + (last ? '    ' : '│   '))] : [br + k];
    });
    lines(['<span class="acc2">~</span>', ...walk(FS, '')]);
  }, 'show the filesystem');

  def('neofetch fetch', () => {
    const logo = ['    ____  ____ ', '   / __ \\/ __ )', '  / /_/ / __  |', ' / _, _/ /_/ / ', '/_/ |_/_____/  '].join('\n');
    const up = Math.floor((Date.now() - new Date('2025-09-01')) / 864e5);
    block(`<div class="neo"><pre class="ascii">${logo}</pre><div><div><span class="ok b">rishi</span>@<span class="ok b">rishib.me</span></div><div class="dim">-----------------</div>
      <dl class="kv"><dt>OS</dt><dd>RISHI-OS v2.6 (Western CS build)</dd><dt>Uptime</dt><dd>${up} days at Western</dd><dt>Shell</dt><dd>first-principles-sh</dd>
      <dt>Languages</dt><dd>Python · JS · Java · C++ · SQL</dd><dt>Focus</dt><dd>backend · agents · distributed systems</dd><dt>Status</dt><dd class="ok">open to internships</dd></dl>
      <div class="swatches">${['--acc', '--acc2', '--warn', '--err', '--fg', '--dim'].map(v => `<i style="background:var(${v})"></i>`).join('')}</div></div></div>`, 'neofetch');
  }, 'system info');

  def('theme', (args) => {
    const cur = document.documentElement.dataset.theme;
    const next = THEMES.includes(args[0]) ? args[0] : THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
    document.documentElement.dataset.theme = next; store.set('theme', next);
    line(`theme → <span class="ok">${next}</span> <span class="dim">(${THEMES.map(t => c('theme ' + t, t)).join(' ')})</span>`);
  }, 'phosphor | amber | ice | paper');

  def('crt', (args) => {
    const off = args[0] === 'off' || (args[0] !== 'on' && !document.body.classList.contains('no-crt'));
    document.body.classList.toggle('no-crt', off); store.set('nocrt', off);
    line(`crt scanlines ${off ? 'off' : 'on'}`);
  }, 'toggle scanlines');

  def('recruiter gui exit', () => { line('<span class="dim">launching recruiter mode…</span>'); setTimeout(() => window.GUI.open(), 200); }, 'clean no-typing view');
  def('clear cls', () => { out.innerHTML = ''; }, 'clear the screen');
  def('history', () => lines(history.slice(-20).map((h, i) => `<span class="dim">${String(i + 1).padStart(3)}</span>  ${c(h)}`)), null);
  def('echo', (args) => line(esc(args.join(' '))), null);
  def('date', () => line(new Date().toString()), null);
  def('github', () => CMDS.open.fn(['github']), null);
  def('linkedin', () => CMDS.open.fn(['linkedin']), null);
  def('email mail', () => CMDS.open.fn(['email']), null);
  def('banner', () => banner(), null);

  def('hint', () => {
    const left = SECRETS.filter(s => !secrets.has(s));
    const H = { sudo: 'Admins can do anything. Some people want to hire rishi.', matrix: 'Follow the white rabbit. Red pill or blue pill?', coffee: 'This build runs on caffeine. Ask for some.', dotfile: 'Not every file shows up in a plain ls.' };
    if (!left.length) return line('You found every secret. Respect.', 'ok');
    line('<span class="dim">hint:</span> ' + H[left[Math.floor(Math.random() * left.length)]]);
  }, 'clue for a secret');

  def('sudo', (args) => {
    const a = args.join(' ').toLowerCase();
    if (/hire\s+(rishi|me)/.test(a)) {
      findSecret('sudo', 'sudo hire rishi');
      lines(['[sudo] password for recruiter: ********', '<span class="ok">✓ permission granted.</span> Excellent decision.', `Next step: ${c('open email', 'email rishi')} or ${c('open linkedin', 'connect on LinkedIn')}.`]);
      return;
    }
    line(`recruiter is not in the sudoers file. This incident will be reported. <span class="dim">(try: sudo hire rishi)</span>`, 'err');
  }, null);

  def('matrix', () => { findSecret('matrix', 'wake up, neo'); line('Wake up, Neo…', 'ok'); window.DEMOS.matrix(); }, null);
  def('coffee brew', () => {
    findSecret('coffee', 'caffeine acquired');
    lines(['      ( (', '       ) )', '    ........', '    |      |]', '    \\      /', "     `----'", '<span class="ok">Coffee brewed.</span> Productivity +40%. Code quality: unchanged.']);
  }, null);
  def('rm', () => line('rm: nice try. This portfolio is load-bearing.', 'err'), null);
  def('vim vi nano emacs', () => line('Opening editor… just kidding. You\'d never get out. Try <span class="ok">:q</span> anyway?', 'warn'), null);
  def(':q :wq', () => line('See? You\'re free.', 'ok'), null);
  def('hello hi hey', () => line(`Hey! I'm Rishi. Type ${c('help')} or ${c('whoami')} to get started.`), null);

  /* ---------------- execution ---------------- */
  function lev(a, b) {
    const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }

  function exec(raw, { echo = true } = {}) {
    const text = raw.trim();
    let echoEl = null;
    if (echo) echoEl = line(`<span class="p">${promptHTML()}</span> ${esc(text)}`, 'cmd-echo');
    if (!text) return;
    if (history[history.length - 1] !== text) { history.push(text); history = history.slice(-100); store.set('history', history); }
    hIdx = history.length;
    const [name, ...args] = text.split(/\s+/);
    const key = name.toLowerCase();
    const before = out.scrollHeight;
    if (CMDS[key]) {
      try { CMDS[key].fn(args); } catch (e) { line('segfault (core dumped): ' + esc(e.message), 'err'); console.error(e); }
    } else {
      const best = Object.keys(CMDS).map(k => [k, lev(key, k)]).sort((a, b) => a[1] - b[1])[0];
      line(`command not found: ${esc(name)}${best && best[1] <= 2 ? ` · did you mean ${c(best[0])}?` : ''} · type ${c('help')}`, 'err');
      $('#term').classList.remove('shake'); void $('#term').offsetWidth; $('#term').classList.add('shake');
    }
    renderChips();
    requestAnimationFrame(() => {
      const added = out.scrollHeight - before;
      if (echoEl && added > scroller.clientHeight * 0.8) scroller.scrollTop = echoEl.offsetTop - 12;
      else scrollEnd();
    });
  }
  function scrollEnd() { scroller.scrollTop = scroller.scrollHeight; }

  /* ---------------- input: completion & history ---------------- */
  function candidates(text) {
    const parts = text.split(/\s+/);
    if (parts.length <= 1) return Object.keys(CMDS).filter(k => !CMDS[k].alias || k.length > 2).filter(k => k.startsWith(parts[0].toLowerCase()) && k !== parts[0]).map(k => k);
    const [cmd, ...rest] = parts; const arg = rest.join(' ');
    let pool = [];
    if (cmd === 'run') pool = ['scamshield', 'queue', 'pipeline', 'pid'];
    else if (cmd === 'open') pool = [...D.projects.map(p => p.id), 'github', 'linkedin', 'email', 'resume'];
    else if (cmd === 'theme') pool = THEMES;
    else if (cmd === 'crt') pool = ['on', 'off'];
    else if (cmd === 'sudo') pool = ['hire rishi'];
    else if (['cd', 'ls', 'cat', 'less'].includes(cmd)) {
      const slash = arg.lastIndexOf('/'); const dirPart = slash >= 0 ? arg.slice(0, slash + 1) : '';
      const n = nodeAt(resolve(dirPart || '.'));
      if (n && typeof n === 'object') pool = Object.entries(n).filter(([k, v]) => cmd !== 'cd' || typeof v === 'object').map(([k, v]) => dirPart + k + (typeof v === 'object' ? '/' : ''));
    }
    return pool.filter(p => p.startsWith(arg) && p !== arg).map(p => cmd + ' ' + p);
  }
  function updateGhost() {
    const v = input.value;
    const m = v ? candidates(v)[0] : null;
    ghost.textContent = m ? v + m.slice(v.length) : '';
    ghost.style.visibility = m && input.selectionStart === v.length ? 'visible' : 'hidden';
  }
  function complete() {
    const v = input.value; const list = candidates(v);
    if (!list.length) return;
    if (list.length === 1) { input.value = list[0] + (list[0].endsWith('/') ? '' : ' '); }
    else {
      let pre = list[0]; for (const s of list) while (!s.startsWith(pre)) pre = pre.slice(0, -1);
      if (pre.length > v.length) input.value = pre;
      else { line(`<span class="p">${promptHTML()}</span> ${esc(v)}`, 'cmd-echo'); line(list.map(s => c(s, s.split(' ').pop())).join('   ')); scrollEnd(); }
    }
    updateGhost();
  }

  function bindInput() {
    $('#term-form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; ghost.textContent = ''; exec(v); });
    input.addEventListener('input', updateGhost);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') { e.preventDefault(); complete(); }
      else if (e.key === 'ArrowRight' && ghost.textContent && input.selectionStart === input.value.length) { e.preventDefault(); input.value = ghost.textContent; updateGhost(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx > 0) { input.value = history[--hIdx]; updateGhost(); } }
      else if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ''; updateGhost(); }
      else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.innerHTML = ''; }
      else if (e.key === 'c' && e.ctrlKey && !window.getSelection().toString()) { line(`<span class="p">${promptHTML()}</span> ${esc(input.value)}^C`, 'cmd-echo'); input.value = ''; updateGhost(); }
    });
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-print]')) { window.GUI.open(); setTimeout(() => window.print(), 300); return; }
      const t = e.target.closest('[data-cmd]');
      if (t && !$('#desktop').hidden) { e.preventDefault(); exec(t.dataset.cmd); input.focus({ preventScroll: true }); return; }
      if (e.target.closest('.term') && !window.getSelection().toString() && !e.target.closest('a,button,input,label,video,canvas')) input.focus({ preventScroll: true });
    });
    document.addEventListener('keydown', (e) => {
      if ($('#desktop').hidden || !$('#gui').hidden) return;
      if (document.activeElement === input || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.matches('input,textarea,select')) return;
      if (e.key.length === 1) input.focus();
    });
    $('#theme-btn').onclick = () => exec('theme');
    $('#gui-btn').onclick = () => window.GUI.open();
  }

  /* ---------------- banner / boot ---------------- */
  const ART = [
    '██████╗ ██╗███████╗██╗  ██╗██╗',
    '██╔══██╗██║██╔════╝██║  ██║██║',
    '██████╔╝██║███████╗███████║██║',
    '██╔══██╗██║╚════██║██╔══██║██║',
    '██║  ██║██║███████║██║  ██║██║',
    '╚═╝  ╚═╝╚═╝╚══════╝╚═╝  ╚═╝╚═╝'
  ].join('\n');

  function banner() {
    const pre = document.createElement('pre'); pre.className = 'ascii'; pre.textContent = ART; out.appendChild(pre);
    const back = unlocked.size > 0;
    lines([
      `<span class="b">${D.name}</span> <span class="dim">·</span> Computer Science @ Western University <span class="dim">·</span> backend · AI agents · embedded`,
      back ? `<span class="dim">Welcome back. You've unlocked ${unlocked.size}/${MODULES.length} modules.</span>` : '<span class="dim">Welcome to RISHI-OS. This portfolio is a working shell: commands unlock modules (see the meter up top).</span>',
      '',
      `Start with ${c('whoami')}, ${c('projects')} or ${c('help')}. ${matchMedia('(max-width: 980px)').matches ? 'Tap the chips below' : 'Use the legend on the right'}, or just start typing.`,
      `<span class="dim">In a hurry?</span> ${c('recruiter')} <span class="dim">gives you the whole thing as a clean page with a printable résumé.</span>`
    ]);
  }

  let booted = false;
  function showTerminal(cmd) {
    $('#boot').hidden = true; window.GUI.close();
    $('#desktop').hidden = false;
    if (!booted) { booted = true; banner(); }
    if (cmd) exec(cmd);
    setTimeout(() => { scrollEnd(); if (matchMedia('(pointer:fine)').matches) input.focus(); }, 50);
  }
  function showGUI() { $('#boot').hidden = true; $('#desktop').hidden = false; if (!booted) { booted = true; banner(); } window.GUI.open(); }

  function boot() {
    const log = $('#boot-log');
    const fast = store.get('seen', false) || matchMedia('(prefers-reduced-motion: reduce)').matches;
    store.set('seen', true);
    const steps = [
      ['RISHI-OS BIOS v2.6 · (c) ' + new Date().getFullYear() + ' Rishi Bhaskara', 'hi'],
      ['CPU: first-principles engineer @ 3.0 GHz · caffeine-cooled'],
      ['Memory check: CS @ Western + engineering roots ........... <span class="ok">OK</span>'],
      ['Mounting /home/rishi/projects ............................ <span class="ok">OK</span>'],
      ['Starting agent orchestrator (5 agents) ................... <span class="ok">OK</span>'],
      ['Connecting redis broker · spawning 4 celery workers ...... <span class="ok">OK</span>'],
      ['Calibrating PID loop · setpoint 220°C .................... <span class="ok">OK</span>'],
      ['Opening websocket ws://rishib.me/live .................... <span class="ok">OK</span>'],
      [''],
      [ART, 'art'],
      [''],
      ['Boot complete. ' + MODULES.length + ' portfolio modules locked. Type commands to unlock them.', 'hi']
    ];
    let i = 0, timer, done = false;
    const finish = () => {
      if (done) return; done = true; clearTimeout(timer);
      log.innerHTML = steps.map(([t, k]) => `<span class="${k || ''}">${t}</span>`).join('\n');
      $('#boot-choice').hidden = false; $('#boot-skip').hidden = true;
      $('#boot-terminal').focus({ preventScroll: true });
    };
    (function next() {
      if (i >= steps.length) return finish();
      const [t, k] = steps[i++];
      log.insertAdjacentHTML('beforeend', `<span class="${k || ''}">${t}</span>\n`);
      timer = setTimeout(next, fast ? 25 : (k === 'art' ? 260 : 120 + Math.random() * 110));
    })();
    const onKey = (e) => {
      if ($('#boot').hidden) return document.removeEventListener('keydown', onKey);
      if (!done) { finish(); e.preventDefault(); return; }
      if (e.key === 'r' || e.key === 'R') { e.preventDefault(); showGUI(); }
    };
    document.addEventListener('keydown', onKey);
    $('#boot-skip').onclick = finish;
    $('#boot').addEventListener('click', (e) => { if (!done && !e.target.closest('button')) finish(); });
    $('#boot-terminal').onclick = () => showTerminal();
    $('#boot-gui').onclick = showGUI;
  }

  /* ---------------- background: drifting node graph ---------------- */
  function background() {
    const cv = $('#bg'), ctx = cv.getContext('2d');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let W, H, pts, mouse = { x: -999, y: -999 }, raf;
    const init = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = Array.from({ length: Math.min(90, Math.floor(W * H / 16000)) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }));
    };
    const draw = () => {
      const acc = getComputedStyle(document.documentElement).getPropertyValue('--acc').trim();
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = acc; ctx.strokeStyle = acc;
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 160) { p.x += (p.x - mouse.x) / dm * .6; p.y += (p.y - mouse.y) / dm * .6; }
        ctx.globalAlpha = .5; ctx.fillRect(p.x, p.y, 1.6, 1.6);
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 120) { ctx.globalAlpha = (1 - d / 120) * .18; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    init(); draw();
    addEventListener('resize', init);
    addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) draw(); });
  }

  /* ---------------- clock ---------------- */
  function clock() {
    const el = $('#clock');
    const tick = () => { el.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
    tick(); setInterval(tick, 15000);
  }

  /* ---------------- init ---------------- */
  document.documentElement.dataset.theme = store.get('theme', 'phosphor');
  if (store.get('nocrt', false)) document.body.classList.add('no-crt');
  refreshPrompt(); bindInput(); renderProgress(); clock(); background();
  window.addEventListener('beforeprint', () => { if ($('#gui').hidden) { window.GUI.open(); } });
  window.RISHIOS = { showTerminal, exec };

  if (location.hash === '#recruiter' || location.hash === '#resume') { showGUI(); }
  else boot();
})();
