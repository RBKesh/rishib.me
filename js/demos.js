/* =========================================================
   RISHI-OS :: live project demos
   Each demo returns a DOM element and registers a stop() so
   only one demo animates at a time.
   ========================================================= */
(function () {
  const h = (tag, attrs = {}, html = '') => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (html) el.innerHTML = html;
    return el;
  };
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  let active = null; // { el, stop }
  function claim(el, stop) {
    if (active) { active.stop(); active.el.classList.add('frozen'); }
    active = { el, stop };
  }

  function shell(title, sub) {
    const el = h('div', { class: 'block demo' });
    el.innerHTML = `<div class="demo-head"><h3>${title}</h3><span class="badge live">live simulation</span></div><div class="meta">${sub}</div>`;
    return el;
  }

  function fitCanvas(c) {
    const r = c.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.max(300, r.width) * dpr;
    c.height = r.height * dpr;
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: c.width / dpr, h: c.height / dpr };
  }

  /* ---------------- PID: pelletizer extruder ---------------- */
  function pid() {
    const el = shell('pelletizer :: extruder PID loop',
      'Tune the gains and watch the barrel heat to its setpoint. Hit "feed cold plastic" to inject a thermal disturbance, the same problem the real firmware handles.');
    el.insertAdjacentHTML('beforeend', `
      <canvas></canvas>
      <div class="controls">
        <label>Kp <input type="range" min="0" max="12" step="0.1" value="4.2" data-k="kp"><output>4.2</output></label>
        <label>Ki <input type="range" min="0" max="1" step="0.01" value="0.18" data-k="ki"><output>0.18</output></label>
        <label>Kd <input type="range" min="0" max="30" step="0.5" value="9" data-k="kd"><output>9</output></label>
        <label>setpoint <input type="range" min="160" max="260" step="5" value="220" data-k="sp"><output>220</output>°C</label>
        <button class="dbtn" data-a="cold" type="button">feed cold plastic</button>
        <button class="dbtn" data-a="reset" type="button">reset</button>
      </div>
      <div class="stats"><span>temp <b data-s="t">–</b></span><span>heater <b data-s="u">–</b></span><span>error <b data-s="e">–</b></span><span>fault cutoff <b data-s="f">armed</b></span></div>`);
    const canvas = el.querySelector('canvas');
    const g = { kp: 4.2, ki: 0.18, kd: 9, sp: 220 };
    let T, integ, prevErr, hist, raf, delayBuf;
    const reset = () => { T = 22; integ = 0; prevErr = 0; hist = []; delayBuf = new Array(12).fill(0); };
    reset();
    el.querySelectorAll('input[type=range]').forEach(r => r.addEventListener('input', () => {
      g[r.dataset.k] = parseFloat(r.value); r.nextElementSibling.textContent = r.value;
    }));
    el.querySelector('[data-a=cold]').onclick = () => { T -= 28; };
    el.querySelector('[data-a=reset]').onclick = reset;
    const S = (k) => el.querySelector(`[data-s=${k}]`);

    let size = null, lastT = performance.now();
    function step(now = performance.now()) {
      // plant: first-order thermal mass with transport delay and ambient loss
      const n = Math.max(1, Math.min(12, Math.round((now - lastT) / 16 * 3))); lastT = now;
      for (let i = 0; i < n; i++) {
        const err = g.sp - T;
        integ = Math.max(-400, Math.min(400, integ + err * 0.1));
        const der = (err - prevErr) / 0.1; prevErr = err;
        let u = g.kp * err + g.ki * integ + g.kd * der * 0.1;
        u = Math.max(0, Math.min(100, u));
        if (T > g.sp + 45) u = 0; // fault cutoff
        delayBuf.push(u); const uD = delayBuf.shift();
        T += (uD * 0.055 - (T - 22) * 0.012) * 0.6;
        hist.push({ T, u, sp: g.sp });
      }
      if (hist.length > 600) hist.splice(0, hist.length - 600);
      draw();
      const last = hist[hist.length - 1];
      S('t').textContent = last.T.toFixed(1) + '°C';
      S('u').textContent = last.u.toFixed(0) + '%';
      S('e').textContent = (g.sp - last.T).toFixed(1);
      S('f').textContent = last.T > g.sp + 45 ? 'TRIPPED' : 'armed';
      raf = requestAnimationFrame(step);
    }
    function draw() {
      if (!size || canvas.width === 0) size = fitCanvas(canvas);
      const { ctx, w, h: H } = size;
      ctx.clearRect(0, 0, w, H);
      const acc = css('--acc'), acc2 = css('--acc2'), dim = css('--dim'), warn = css('--warn');
      const y = (t) => H - 14 - (t / 300) * (H - 28);
      ctx.strokeStyle = dim; ctx.globalAlpha = 0.25; ctx.lineWidth = 1;
      for (let t = 0; t <= 300; t += 50) { ctx.beginPath(); ctx.moveTo(0, y(t)); ctx.lineTo(w, y(t)); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.fillStyle = dim; ctx.font = '10px JetBrains Mono, monospace';
      for (let t = 0; t <= 300; t += 100) ctx.fillText(t + '°', 4, y(t) - 3);
      const n = hist.length, dx = w / 600;
      // heater output (area)
      ctx.beginPath(); ctx.moveTo(0, H);
      hist.forEach((p, i) => ctx.lineTo(i * dx, H - (p.u / 100) * 40));
      ctx.lineTo((n - 1) * dx, H); ctx.closePath();
      ctx.fillStyle = acc2; ctx.globalAlpha = 0.18; ctx.fill(); ctx.globalAlpha = 1;
      // setpoint
      ctx.setLineDash([5, 5]); ctx.strokeStyle = warn; ctx.beginPath();
      hist.forEach((p, i) => i ? ctx.lineTo(i * dx, y(p.sp)) : ctx.moveTo(0, y(p.sp))); ctx.stroke(); ctx.setLineDash([]);
      // temp
      ctx.strokeStyle = acc; ctx.lineWidth = 2; ctx.shadowColor = acc; ctx.shadowBlur = 8; ctx.beginPath();
      hist.forEach((p, i) => i ? ctx.lineTo(i * dx, y(p.T)) : ctx.moveTo(0, y(p.T))); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = dim; ctx.fillText('— temp   - - setpoint   ▒ heater duty', w - 230, 14);
    }
    const onResize = () => { size = null; };
    window.addEventListener('resize', onResize);
    requestAnimationFrame(step);
    claim(el, () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); });
    return el;
  }

  /* ---------------- Task queue: Celery + Redis ---------------- */
  function queue() {
    const el = shell('celery-cluster :: distributed task queue',
      'Jobs enter a Redis-backed queue, workers pull them concurrently, failures retry with exponential backoff, and anything that fails 3x lands in the dead-letter queue.');
    el.insertAdjacentHTML('beforeend', `
      <div class="q-wrap">
        <div class="q-col"><h4>redis :: queue <span data-s="ql"></span></h4><div class="q-list" data-z="queue"></div></div>
        <div class="q-col"><h4>workers</h4><div class="workers" data-z="workers"></div></div>
        <div class="q-col"><h4>dead-letter queue</h4><div class="q-list" data-z="dlq"></div></div>
      </div>
      <div class="controls">
        <button class="dbtn" data-a="burst" type="button">POST /jobs ×25</button>
        <button class="dbtn" data-a="add" type="button">scale up</button>
        <button class="dbtn" data-a="rm" type="button">scale down</button>
        <label>failure rate <input type="range" min="0" max="0.6" step="0.05" value="0.15" data-k="fail"><output>15%</output></label>
        <label><input type="checkbox" data-k="auto" checked> steady traffic</label>
      </div>
      <div class="stats"><span>done <b data-s="done">0</b></span><span>retries <b data-s="retry">0</b></span><span>dead-lettered <b data-s="dead">0</b></span><span>throughput <b data-s="tp">0</b>/s</span><span>workers <b data-s="wn">0</b></span></div>`);
    const Z = (k) => el.querySelector(`[data-z=${k}]`), S = (k) => el.querySelector(`[data-s=${k}]`);
    let id = 1, failRate = 0.15, auto = true, done = 0, retries = 0, dead = 0;
    const q = [], dlq = [], workers = [], doneTimes = [];
    const addWorker = () => { if (workers.length < 12) workers.push({ id: workers.length + 1, job: null, t: 0, dur: 0 }); };
    for (let i = 0; i < 4; i++) addWorker();
    const enqueue = (n) => { for (let i = 0; i < n; i++) q.push({ id: id++, tries: 0, readyAt: 0 }); };
    enqueue(8);
    el.querySelector('[data-a=burst]').onclick = () => enqueue(25);
    el.querySelector('[data-a=add]').onclick = addWorker;
    el.querySelector('[data-a=rm]').onclick = () => { const i = workers.findIndex(w => !w.job); if (workers.length > 1) workers.splice(i >= 0 ? i : workers.length - 1, 1); };
    const fr = el.querySelector('[data-k=fail]');
    fr.oninput = () => { failRate = +fr.value; fr.nextElementSibling.textContent = Math.round(failRate * 100) + '%'; };
    el.querySelector('[data-k=auto]').onchange = (e) => { auto = e.target.checked; };

    let last = performance.now(), acc = 0, raf;
    function tick(now) {
      const dt = Math.min(250, now - last); last = now; acc += dt;
      if (auto && Math.random() < dt / 380) enqueue(1);
      workers.forEach(w => {
        if (!w.job) {
          const idx = q.findIndex(j => j.readyAt <= now);
          if (idx >= 0) { w.job = q.splice(idx, 1)[0]; w.t = 0; w.dur = 500 + Math.random() * 1300; }
        } else {
          w.t += dt;
          if (w.t >= w.dur) {
            const j = w.job; w.job = null;
            if (Math.random() < failRate) {
              j.tries++;
              if (j.tries >= 3) { dlq.push(j); dead++; if (dlq.length > 40) dlq.shift(); }
              else { retries++; j.readyAt = now + 400 * 2 ** j.tries; q.push(j); }
            } else { done++; doneTimes.push(now); }
          }
        }
      });
      while (doneTimes.length && now - doneTimes[0] > 3000) doneTimes.shift();
      if (acc > 60) { acc = 0; render(now); }
      raf = requestAnimationFrame(tick);
    }
    function render(now) {
      Z('queue').innerHTML = q.slice(0, 60).map(j => `<span class="job ${j.tries ? 'retry' : ''}">#${j.id}${j.tries ? ' r' + j.tries : ''}</span>`).join('') + (q.length > 60 ? `<span class="dim">+${q.length - 60}</span>` : '');
      Z('workers').innerHTML = workers.map(w => `<div class="worker ${w.job ? 'busy' : ''}">w${w.id} ${w.job ? '<span class="ok">#' + w.job.id + '</span>' : '<span class="dim">idle</span>'}<div class="bar"><i style="width:${w.job ? (w.t / w.dur * 100) : 0}%"></i></div></div>`).join('');
      Z('dlq').innerHTML = dlq.map(j => `<span class="job dead">#${j.id}</span>`).join('') || '<span class="dim">empty</span>';
      S('ql').textContent = `(${q.length})`; S('done').textContent = done; S('retry').textContent = retries; S('dead').textContent = dead;
      S('tp').textContent = (doneTimes.length / 3).toFixed(1); S('wn').textContent = workers.length;
    }
    raf = requestAnimationFrame(tick);
    claim(el, () => cancelAnimationFrame(raf));
    return el;
  }

  /* ---------------- ScamShield: explainable risk scoring ---------------- */
  function scamshield() {
    const el = shell('scamshield :: deterministic risk scorer',
      'An illustrative version of the design: the score comes from plain, testable rules (not the LLM), so every decision can be explained. Toggle signals or load a scenario. Weights here are for demo only.');
    const SIG = [
      ['new_payee', 'First payment to this payee', 18],
      ['urgency', 'Caller is pressuring for urgency', 16],
      ['gov_impersonation', 'Claims to be CRA / police / bank', 20],
      ['gift_crypto', 'Asked to pay by gift card or crypto', 22],
      ['amount_spike', 'Amount is 5x above usual spend', 12],
      ['remote_access', 'Remote-access app active on device', 15],
      ['secrecy', 'Told not to tell family or the bank', 14],
      ['romance', 'Payee met online, never in person', 10],
      ['verified', 'Payee verified through known channel', -25]
    ];
    const SCN = {
      'CRA call': ['new_payee', 'urgency', 'gov_impersonation', 'gift_crypto', 'secrecy'],
      'Online romance': ['new_payee', 'romance', 'amount_spike', 'secrecy'],
      'Rent to landlord': ['verified'],
      '"Tech support"': ['remote_access', 'urgency', 'new_payee']
    };
    el.insertAdjacentHTML('beforeend', `
      <div class="controls" style="margin:0 0 10px">${Object.keys(SCN).map(k => `<button class="dbtn" data-scn="${k}" type="button">${k}</button>`).join('')}</div>
      <div class="ss-grid">
        <div class="ss-signals">${SIG.map(([k, l, w]) => `<label><input type="checkbox" data-sig="${k}"> ${l}<span class="w">${w > 0 ? '+' : ''}${w}</span></label>`).join('')}</div>
        <div>
          <div class="dim" style="font-size:11px">RISK SCORE (0–100)</div>
          <div style="display:flex;align-items:baseline;gap:14px"><span class="ss-score" data-s="score">0</span><span class="ss-verdict" data-s="verdict">PROCEED</span></div>
          <div class="gauge"><i data-s="needle" style="left:0%"></i></div>
          <div class="dim" style="display:flex;justify-content:space-between;font-size:10px"><span>proceed</span><span>caution 40</span><span>hold 70</span></div>
          <div class="ss-log" data-s="log"></div>
        </div>
      </div>`);
    const S = (k) => el.querySelector(`[data-s=${k}]`);
    const boxes = [...el.querySelectorAll('[data-sig]')];
    let logTimer;
    function score() {
      const on = boxes.filter(b => b.checked).map(b => b.dataset.sig);
      const raw = SIG.filter(s => on.includes(s[0])).reduce((a, s) => a + s[2], 0);
      const sc = Math.max(0, Math.min(100, raw));
      const verdict = sc >= 70 ? 'HOLD' : sc >= 40 ? 'CAUTION' : 'PROCEED';
      const col = sc >= 70 ? 'err' : sc >= 40 ? 'warn' : 'ok';
      S('score').textContent = sc; S('score').className = 'ss-score ' + col;
      S('verdict').textContent = verdict; S('verdict').className = 'ss-verdict ' + col;
      S('needle').style.left = `calc(${sc}% - 2px)`;
      const lines = [`<span class="dim">[risk_tool]</span> score=${sc} signals=[${on.join(', ') || 'none'}]`];
      if (verdict === 'HOLD') lines.push('<span class="dim">[orchestrator]</span> <span class="err">payment held</span>', '<span class="dim">[interview_agent]</span> "Before we send this, who asked you to make the payment?"', '<span class="dim">[contact_agent]</span> alerting pre-consented trusted contact…', '<span class="dim">[case_agent]</span> fraud case filed (pseudonymised)');
      else if (verdict === 'CAUTION') lines.push('<span class="dim">[orchestrator]</span> <span class="warn">step-up check</span>', '<span class="dim">[interview_agent]</span> "Have you verified this payee through a number you already know?"');
      else lines.push('<span class="dim">[orchestrator]</span> <span class="ok">payment released</span>');
      const log = S('log'); log.innerHTML = ''; clearTimeout(logTimer);
      let i = 0; (function next() { if (i < lines.length) { log.insertAdjacentHTML('beforeend', `<div>${lines[i++]}</div>`); logTimer = setTimeout(next, 280); } })();
    }
    boxes.forEach(b => b.addEventListener('change', score));
    el.querySelectorAll('[data-scn]').forEach(btn => btn.onclick = () => {
      el.querySelectorAll('[data-scn]').forEach(x => x.classList.toggle('sel', x === btn));
      boxes.forEach(b => b.checked = SCN[btn.dataset.scn].includes(b.dataset.sig)); score();
    });
    score();
    claim(el, () => clearTimeout(logTimer));
    return el;
  }

  /* ---------------- CI pipeline over WebSockets ---------------- */
  function pipeline() {
    const el = shell('ci-cd-monitor :: main',
      'A simulated version of the dashboard: GitHub Actions jobs stream status and logs over a WebSocket as they run. Trigger a push and watch it go through.');
    const stages = ['lint', 'test', 'build', 'deploy'];
    el.insertAdjacentHTML('beforeend', `
      <div class="pl-stages">${stages.map(s => `<div class="stage pending" data-st="${s}"><div class="st">PENDING</div><div>${s}</div><div class="dim" data-t>–</div></div>`).join('')}</div>
      <div class="pl-log" data-s="log"></div>
      <div class="controls">
        <button class="dbtn" data-a="push" type="button">git push origin main</button>
        <label><input type="checkbox" data-k="flaky"> make a test fail</label>
      </div>
      <div class="stats"><span>ws latency <b data-s="lat">–</b></span><span>runner cpu <b data-s="cpu">–</b></span><span>mem <b data-s="mem">–</b></span><span>runs <b data-s="runs">0</b></span></div>`);
    const S = (k) => el.querySelector(`[data-s=${k}]`);
    const LOGS = {
      lint: ['ruff check .', 'eslint src --max-warnings 0', '✓ no issues'],
      test: ['pytest -q', 'collected 48 items', '........................................', '48 passed in 6.1s'],
      build: ['docker build -t monitor-api .', 'Step 7/9 : RUN pip install -r requirements.txt', 'Successfully tagged monitor-api:latest'],
      deploy: ['docker compose up -d', 'Container api  Started', 'Container web  Started', 'health check: 200 OK']
    };
    let timers = [], runs = 0, metric;
    const log = (t, cls = '') => { const l = S('log'); l.insertAdjacentHTML('beforeend', `<div class="${cls}">${t}</div>`); while (l.children.length > 9) l.firstChild.remove(); };
    function run() {
      timers.forEach(clearTimeout); timers = [];
      runs++; S('runs').textContent = runs;
      const sha = Math.random().toString(16).slice(2, 9);
      el.querySelectorAll('.stage').forEach(s => { s.className = 'stage pending'; s.querySelector('.st').textContent = 'PENDING'; s.querySelector('[data-t]').textContent = '–'; });
      log(`<span class="acc2">ws ←</span> {"event":"push","sha":"${sha}","branch":"main"}`);
      const flaky = el.querySelector('[data-k=flaky]').checked;
      let t = 300;
      for (const s of stages) {
        const node = el.querySelector(`[data-st=${s}]`);
        timers.push(setTimeout(() => { node.className = 'stage running'; node.querySelector('.st').textContent = 'RUNNING'; log(`<span class="acc2">ws ←</span> {"job":"${s}","status":"in_progress"}`); }, t));
        LOGS[s].forEach((line, i) => timers.push(setTimeout(() => log('  ' + line), t + 250 + i * 320)));
        t += 250 + LOGS[s].length * 320;
        const fail = flaky && s === 'test';
        const dur = ((t % 900) / 100 + 3).toFixed(1);
        timers.push(setTimeout(() => {
          node.className = 'stage ' + (fail ? 'fail' : 'pass'); node.querySelector('.st').textContent = fail ? 'FAILED' : 'PASSED';
          node.querySelector('[data-t]').textContent = dur + 's';
          log(fail ? '<span class="err">  1 failed: test_ws_reconnect — AssertionError</span>' : `<span class="acc2">ws ←</span> {"job":"${s}","status":"success"}`);
        }, t));
        t += 200;
        if (fail) { timers.push(setTimeout(() => log('<span class="err">pipeline failed · downstream jobs skipped</span>'), t)); break; }
      }
    }
    el.querySelector('[data-a=push]').onclick = run;
    metric = setInterval(() => {
      S('lat').textContent = (8 + Math.random() * 9).toFixed(0) + 'ms';
      S('cpu').textContent = (10 + Math.random() * 50).toFixed(0) + '%';
      S('mem').textContent = (34 + Math.random() * 8).toFixed(0) + '%';
    }, 900);
    setTimeout(run, 300);
    claim(el, () => { timers.forEach(clearTimeout); clearInterval(metric); });
    return el;
  }

  /* ---------------- Matrix rain (easter egg) ---------------- */
  function matrix(done) {
    const c = h('canvas', { style: 'position:fixed;inset:0;z-index:45;pointer-events:none' });
    document.body.appendChild(c);
    const { ctx, w, h: H } = fitCanvas(Object.assign(c, { style: c.getAttribute('style') + ';width:100%;height:100%' }));
    const cols = Math.floor(w / 14), drops = Array(cols).fill(0).map(() => Math.random() * -50);
    const chars = 'アイウエオカキクケコサシスセソ01RISHIBHASKARA<>/{}'.split('');
    const acc = css('--acc'); let frames = 0, raf;
    (function loop() {
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(0, 0, w, H);
      ctx.fillStyle = acc; ctx.font = '14px JetBrains Mono, monospace';
      drops.forEach((y, i) => { ctx.fillText(chars[(Math.random() * chars.length) | 0], i * 14, y * 14); drops[i] = y * 14 > H && Math.random() > 0.97 ? 0 : y + 1; });
      if (++frames < 260) raf = requestAnimationFrame(loop);
      else { c.style.transition = 'opacity .8s'; c.style.opacity = 0; setTimeout(() => { c.remove(); done && done(); }, 800); }
    })();
  }

  function stop() { if (active) { active.stop(); active = null; } }
  window.DEMOS = { pid, queue, scamshield, pipeline, matrix, stop };
})();
