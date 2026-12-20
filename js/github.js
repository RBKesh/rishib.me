/* =========================================================
   rishib.me :: live GitHub section
   Public API, no token. Cached for 10 min in sessionStorage so
   reloads don't eat the 60 req/hour anonymous limit.
   ========================================================= */
(function () {
  const USER = 'RBKesh', API = 'https://api.github.com';
  // orange for the top language, then fading neutrals: keeps the palette to one accent
  const SHADES = ['var(--acc)', 'var(--fg)', 'color-mix(in srgb, var(--fg) 55%, transparent)', 'color-mix(in srgb, var(--fg) 32%, transparent)', 'color-mix(in srgb, var(--fg) 18%, transparent)', 'var(--line)'];
  const rank = {};
  const col = (l) => SHADES[rank[l] ?? 5];
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ago = (d) => {
    const s = (Date.now() - new Date(d)) / 1000;
    for (const [n, u] of [[31536000, 'y'], [2592000, 'mo'], [604800, 'w'], [86400, 'd'], [3600, 'h'], [60, 'm']]) if (s >= n) return Math.floor(s / n) + u + ' ago';
    return 'just now';
  };
  async function get(path) {
    const key = 'gh:' + path, hit = sessionStorage.getItem(key);
    if (hit) { const { t, v } = JSON.parse(hit); if (Date.now() - t < 600000) return v; }
    const r = await fetch(API + path, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error(r.status);
    const v = await r.json(); try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), v })); } catch (e) {}
    return v;
  }

  const reposEl = document.getElementById('gh-repos'), feedEl = document.getElementById('gh-feed');
  const barEl = document.getElementById('lang-bar'), legEl = document.getElementById('lang-legend');
  if (!reposEl) return;
  reposEl.innerHTML = '<div class="skel"></div>'.repeat(4);

  function renderRepos(list) {
    reposEl.innerHTML = list.map(r => `
      <a class="repo" href="${esc(r.html_url)}" target="_blank" rel="noopener">
        <div class="name">${esc(r.name)}<span>↗</span></div>
        <p>${esc(r.description || 'No description yet.')}</p>
        <div class="meta">${r.language ? `<span><i class="ldot" style="background:${col(r.language)}"></i>${esc(r.language)}</span>` : ''}${r.stargazers_count ? `<span>★ ${r.stargazers_count}</span>` : ''}<span>${r.pushed_at ? 'updated ' + ago(r.pushed_at) : ''}</span></div>
      </a>`).join('');
  }
  function renderLangs(repos) {
    const count = {}; repos.forEach(r => { if (r.language) count[r.language] = (count[r.language] || 0) + 1; });
    const tot = Object.values(count).reduce((a, b) => a + b, 0) || 1;
    const rows = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 6);
    rows.forEach(([l], i) => { rank[l] = i; });
    barEl.innerHTML = rows.map(([l, n]) => `<i style="flex-grow:${n};background:${col(l)}" title="${esc(l)}"></i>`).join('');
    legEl.innerHTML = rows.map(([l, n]) => `<span><i class="ldot" style="background:${col(l)}"></i>${esc(l)} <span class="dim">${Math.round(n / tot * 100)}%</span></span>`).join('');
  }
  function fallback() {
    const D = window.RISHI;
    renderRepos(D.archive.slice(0, 6).map(a => ({ name: a.name, description: a.desc, html_url: a.url })));
    barEl.innerHTML = ''; legEl.innerHTML = '<span class="dim">GitHub is rate-limiting right now. Showing a saved list.</span>';
    feedEl.innerHTML = `<li class="dim">Couldn't reach GitHub. <a href="${D.links.github}" target="_blank" rel="noopener">See activity on GitHub ↗</a></li>`;
  }

  async function load() {
    let repos;
    try {
      repos = (await get(`/users/${USER}/repos?sort=pushed&per_page=100`)).filter(r => !r.fork && r.name.toLowerCase() !== USER.toLowerCase());
      renderLangs(repos); renderRepos(repos.slice(0, 6));
    } catch (e) { fallback(); return; }
    try {
      // latest commits from the 3 most recently pushed repos (4 API calls total, cached)
      const recent = repos.filter(r => r.size > 0).slice(0, 3);
      const lists = await Promise.all(recent.map(r => get(`/repos/${USER}/${r.name}/commits?per_page=4`).catch(() => [])));
      const items = lists.flatMap((cs, i) => cs.map(c => ({ msg: c.commit.message.split('\n')[0], repo: recent[i].name, t: c.commit.author?.date || c.commit.committer?.date, url: c.html_url })))
        .sort((a, b) => new Date(b.t) - new Date(a.t));
      feedEl.innerHTML = items.length
        ? items.slice(0, 8).map(i => `<li><a class="msg" href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.msg)}</a><span class="when">${esc(i.repo)} · ${ago(i.t)}</span></li>`).join('')
        : `<li class="dim">No public activity in the last few weeks.</li>`;
    } catch (e) {
      feedEl.innerHTML = `<li class="dim"><a href="https://github.com/${USER}" target="_blank" rel="noopener">See activity on GitHub ↗</a></li>`;
    }
  }
  // load when the section gets close, not on first paint
  const sec = document.getElementById('github');
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '600px' }).observe(sec);
})();
