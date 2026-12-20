document.addEventListener('DOMContentLoaded', () => {

    /* --- Custom Cursor Logic (Smooth rAF Lerp) --- */
    const cursorDot = document.querySelector('[data-cursor-dot]');
    const cursorOutline = document.querySelector('[data-cursor-outline]');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let outlineX = mouseX;
    let outlineY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    }, { passive: true });

    function animateCursor() {
        outlineX += (mouseX - outlineX) * 0.16;
        outlineY += (mouseY - outlineY) * 0.16;
        cursorOutline.style.left = `${outlineX}px`;
        cursorOutline.style.top = `${outlineY}px`;
        requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);

    // Hover effects for cursor
    const hoverTriggers = document.querySelectorAll('[data-hover-trigger], a, button');

    hoverTriggers.forEach(trigger => {
        trigger.addEventListener('mouseenter', () => {
            document.body.classList.add('hovering');
        });
        trigger.addEventListener('mouseleave', () => {
            document.body.classList.remove('hovering');
        });
    });

    /* --- Scroll Reveal Animation --- */
    const revealElements = document.querySelectorAll('.reveal-scroll');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target); // Trigger once
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px" // Trigger slightly before element enters view completely
    });

    revealElements.forEach(el => revealObserver.observe(el));


    /* --- Smooth Scroll for Navigation --- */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    /* --- Dynamic Background Color Shift --- */
    const sections = ['hero', 'about', 'projects', 'notes'];
    function updateSectionBackground() {
        const windowHeight = window.innerHeight;
        sections.forEach(sectionId => {
            const section = document.getElementById(sectionId);
            if (section) {
                const rect = section.getBoundingClientRect();
                if (rect.top <= windowHeight / 2 && rect.bottom >= windowHeight / 2) {
                    switch (sectionId) {
                        case 'hero':
                            document.documentElement.style.backgroundColor = 'var(--bg-hero)';
                            break;
                        case 'about':
                            document.documentElement.style.backgroundColor = 'var(--bg-about)';
                            break;
                        case 'projects':
                            document.documentElement.style.backgroundColor = 'var(--bg-projects)';
                            break;
                        case 'notes':
                            document.documentElement.style.backgroundColor = 'var(--bg-notes)';
                            break;
                    }
                }
            }
        });
    }
    window.addEventListener('scroll', updateSectionBackground, { passive: true });
    updateSectionBackground();

    /* --- Dynamic Scroll-Reactive Cosmic Flux Background --- */
    initDynamicBackground();

    /* --- Drag & Drop for Sticky Notes --- */
    const notes = document.querySelectorAll('.sticky-note');
    const board = document.querySelector('.notes-board-container');

    let isDragging = false;
    let currentNote = null;
    let initialX;
    let initialY;
    let xOffset = 0;
    let yOffset = 0;
    let maxZIndex = 10; // Start higher

    notes.forEach(note => {
        // Parse initial random skew/positions if needed, but we rely on CSS parsing

        note.addEventListener('mousedown', dragStart);

        // Touch events for mobile
        note.addEventListener('touchstart', dragStart, { passive: false });
    });

    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);

    document.addEventListener('touchmove', drag, { passive: false });
    document.addEventListener('touchend', dragEnd);

    function dragStart(e) {
        if (e.type === "touchstart") {
            initialX = e.touches[0].clientX - xOffset;
            initialY = e.touches[0].clientY - yOffset;
        } else {
            initialX = e.clientX - xOffset;
            initialY = e.clientY - yOffset;
        }

        if (e.target.closest('.sticky-note')) {
            currentNote = e.target.closest('.sticky-note');

            // Bring to front
            maxZIndex++;
            currentNote.style.zIndex = maxZIndex;

            // Get current transform values to maintain them
            // We need to calculate offset relative to current position
            const style = window.getComputedStyle(currentNote);
            const matrix = new WebKitCSSMatrix(style.transform);

            // Store the initial offset of the mouse relative to the element's current translated position
            // But wait, our CSS uses top/left. We should probably switch to transform translate for performance?
            // Actually, mixing top/left with drag translate is tricky.
            // Let's use simple logic: offset from the *current* mouse pos vs *current* element pos.

            const rect = currentNote.getBoundingClientRect();
            const parentRect = board.getBoundingClientRect();

            // Calculate offset of mouse inside the element
            let clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
            let clientY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;

            xOffset = clientX - rect.left;
            yOffset = clientY - rect.top;

            isDragging = true;
        }
    }

    function drag(e) {
        if (isDragging && currentNote) {
            e.preventDefault();

            let clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
            let clientY = e.type === 'touchmove' ? e.touches[0].clientY : e.clientY;

            const parentRect = board.getBoundingClientRect();

            // Calculate new position relative to board
            let newX = clientX - parentRect.left - xOffset;
            let newY = clientY - parentRect.top - yOffset;

            // Boundary constraints (optional, but good)
            newX = Math.max(0, Math.min(newX, parentRect.width - currentNote.offsetWidth));
            newY = Math.max(0, Math.min(newY, parentRect.height - currentNote.offsetHeight));

            // Apply (using left/top is easier for persistent layouts without reset)
            currentNote.style.left = `${newX}px`;
            currentNote.style.top = `${newY}px`;
            currentNote.style.transform = 'scale(1.05) rotate(0deg)'; // Temporarily straighten while dragging
        }
    }

    function dragEnd(e) {
        if (isDragging && currentNote) {
            // Restore rotation (or random one)
            const randomRot = Math.random() * 6 - 3; // -3 to 3 deg
            currentNote.style.transform = `rotate(${randomRot}deg)`;
        }
        initialX = 0;
        initialY = 0;
        isDragging = false;
        currentNote = null;
    }

    /* --- Modal Logic --- */
    const modal = document.getElementById('project-modal');
    const modalBody = document.getElementById('modal-body-content');
    const closeModalBtn = document.querySelector('.modal-close');

    // Data for projects
    const projectData = {
        'Smart Mirror': {
            title: 'Smart Mirror',
            image: 'images/smart-mirror.jpg',
            imgCoords: 'linear-gradient(45deg, #4f46e5, #ec4899)',
            tags: ['Raspberry Pi', 'Python', 'APIs'],
            desc: `
                <p>A custom-built Smart Mirror powered by a Raspberry Pi and a repurposed iPad display. 
                It seamlessly integrates into daily life by displaying real-time information while functioning as a standard mirror.</p>
                <br>
                <p><strong>Key Integrations:</strong></p>
                <ul>
                    <li>Local Time & Weather</li>
                    <li>News Headlines</li>
                    <li>Personal Calendar</li>
                </ul>
                <br>
                <p>Built with a modular architecture allowing for easy addition of new widgets and APIs.</p>
            `
        },
        'Open Source Recycled Plastic Pelletizer': {
            title: 'Open Source Recycled Plastic Pelletizer',
            video: 'images/pelletizer.mp4',
            imgCoords: 'linear-gradient(45deg, #06b6d4, #3b82f6)',
            tags: ['C++', 'Arduino', 'PID Control', 'Embedded Systems'],
            desc: `
                <p>Open-source hardware &amp; firmware system converting plastic waste into 3D printing filament with real-time thermal and motor regulation.</p>
                <br>
                <p><strong>Technical Highlights:</strong></p>
                <ul>
                    <li>Developed <strong>C++ Arduino firmware</strong> to synchronize stepper motors and regulate plastic extrusion</li>
                    <li>Implemented <strong>closed-loop PID thermal control</strong> with interrupt-driven encoder feedback</li>
                    <li>Built automated fault cutoffs and open hardware schematics for community replication</li>
                </ul>
            `
        },
        'DevOps Pipeline Monitor': {
            title: 'DevOps Pipeline Monitor',
            imgCoords: 'linear-gradient(45deg, #8b5cf6, #d946ef)',
            tags: ['React', 'Python', 'FastAPI', 'WebSockets', 'Docker'],
            desc: `
                <p>Real-time CI/CD monitoring dashboard built with React and FastAPI to visualize GitHub Actions pipeline statuses and execution metrics.</p>
                <br>
                <p><strong>Technical Highlights:</strong></p>
                <ul>
                    <li>Implemented <strong>bidirectional WebSocket communication</strong> for sub-second live pipeline updates</li>
                    <li>Tracked live system &amp; runner metrics (CPU, memory, disk, job durations)</li>
                    <li>Containerized API and frontend services with <strong>Docker</strong> for reproducible deployment</li>
                </ul>
                <br>
                <p><a href="https://github.com/RBKesh/devops-pipeline-monitor" target="_blank" style="color: var(--accent-color);">View on GitHub →</a></p>
            `
        },
        'ScamShield: Agentic Scam-Payment Prevention': {
            title: 'ScamShield: Agentic Scam-Payment Prevention',
            imgCoords: 'linear-gradient(45deg, #06b6d4, #6366f1)',
            tags: ['Python', 'IBM watsonx Orchestrate', 'Multi-Agent', 'LLM Tool Calling'],
            desc: `
                <p>Built a five-agent system on IBM watsonx Orchestrate that intercepts risky payments, scores them 0–100 with explainable signals, and decides to proceed, caution, or hold.</p>
                <br>
                <p><strong>Technical Highlights:</strong></p>
                <ul>
                    <li>Kept risk scoring in <strong>unit-tested Python tools</strong> so the LLM only handles conversation and every decision is auditable</li>
                    <li>Designed agents that interview customers before high-risk transfers, alert a pre-consented trusted contact, and file pseudonymised fraud cases</li>
                </ul>
            `
        },
        'Distributed Asynchronous Task Queue': {
            title: 'Distributed Asynchronous Task Queue',
            imgCoords: 'linear-gradient(45deg, #4f46e5, #a855f7)',
            tags: ['FastAPI', 'Celery', 'Redis', 'Docker Compose'],
            desc: `
                <p>Engineered a distributed background task processing system using FastAPI and Celery, decoupling long-running jobs from API requests through asynchronous worker execution.</p>
                <br>
                <p><strong>Technical Highlights:</strong></p>
                <ul>
                    <li>Integrated <strong>Redis</strong> for task queuing and result caching with retries, dead-letter queues, and concurrent workers</li>
                    <li>Containerized the API, broker, and workers with <strong>Docker Compose</strong>, scaling workers horizontally under load tests</li>
                </ul>
            `
        }
    };

    // Attach click events to "View Project" links
    // Note: In HTML, the links are currently generic. Let's find the parent card to know which project.
    document.querySelectorAll('.project-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const card = link.closest('.project-card');
            const title = card.querySelector('.project-title').innerText;

            const data = projectData[title];
            if (data) {
                openModal(data);
            }
        });
    });

    function openModal(data) {
        const mediaHeader = data.video
            ? `<video src="${data.video}" autoplay loop muted playsinline style="width: 100%; height: 250px; object-fit: cover; border-radius: 12px; margin-bottom: 20px;"></video>`
            : data.image
            ? `<img src="${data.image}" alt="${data.title}" style="width: 100%; height: 250px; object-fit: cover; border-radius: 12px; margin-bottom: 20px;">`
            : `<div style="width: 100%; height: 250px; background: ${data.imgCoords}; border-radius: 12px; margin-bottom: 20px;"></div>`;

        // Construct HTML
        const html = `
            ${mediaHeader}
            <h2 class="modal-title">${data.title}</h2>
            <div class="modal-tags">
                ${data.tags.map(tag => `<span class="modal-tag">${tag}</span>`).join('')}
            </div>
            <div class="modal-desc">
                ${data.desc}
            </div>
        `;

        modalBody.innerHTML = html;
        modal.classList.add('open');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    closeModalBtn.addEventListener('click', () => {
        modal.classList.remove('open');
        document.body.style.overflow = '';
    });

    // Close on clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('open');
            document.body.style.overflow = '';
        }
    });

    /* --- Interactive Resume Modal (Zero 404s) --- */
    const openResumeBtn = document.getElementById('open-resume-btn');
    if (openResumeBtn) {
        openResumeBtn.addEventListener('click', () => {
            openModal({
                title: 'Rishi Bhaskara — Resume',
                imgCoords: 'linear-gradient(135deg, #1e1b4b, #4f46e5)',
                tags: ['Western University CS (2025–2029)', 'London, ON', 'github.com/RBKesh'],
                desc: `
                    <p><strong>Technical Skills:</strong> Python, JavaScript, Java, SQL, C++, FastAPI, React, Node.js, Celery, Redis, Docker, Git, WebSockets, IBM watsonx Orchestrate</p>
                    <br>
                    <p><strong>Experience:</strong> Engineering Assistant @ <strong>BIK Hydraulics Ltd.</strong> (May–Sep 2026) — Maintained data integrity across 50+ equipment records in Fishbowl ERP &amp; Excel.</p>
                    <br>
                    <p><strong>Leadership:</strong> Director of Projects @ <strong>Western Quantum Club</strong>; Director of Workshops @ <strong>Western CS Undergraduate Society</strong>.</p>
                    <br>
                    <p><a href="mailto:rbkesh@hotmail.com" style="color: var(--accent-glow);">rbkesh@hotmail.com</a> &nbsp;|&nbsp; <a href="https://linkedin.com/in/rishi-bhaskara" target="_blank" style="color: var(--accent-glow);">LinkedIn →</a> &nbsp;|&nbsp; <a href="https://github.com/RBKesh" target="_blank" style="color: var(--accent-glow);">GitHub →</a></p>
                `
            });
        });
    }

    /* --- Interactive Terminal Mode (Separate Overlay) --- */
    initTerminalMode(openModal, projectData);

});

function initTerminalMode(openModal, projectData) {
    const overlay = document.getElementById('terminal-overlay');
    const openBtn = document.getElementById('open-terminal-btn');
    const closeBtn = document.getElementById('close-terminal-btn');
    const closeDot = document.getElementById('close-terminal-dot');
    const output = document.getElementById('terminal-output');
    const form = document.getElementById('terminal-form');
    const input = document.getElementById('terminal-input');
    const promptEl = document.getElementById('terminal-prompt');
    const mainEl = document.getElementById('terminal-main');

    if (!overlay || !openBtn) return;

    let cwd = '~';

    function printLine(text, cls = '') {
        const div = document.createElement('div');
        div.className = `t-line ${cls}`;
        div.textContent = text;
        output.appendChild(div);
        mainEl.scrollTop = mainEl.scrollHeight;
    }

    function openTerminal() {
        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        if (output.children.length === 0) {
            printLine("Welcome to Rishi's Portfolio Shell v1.0", 't-accent');
            printLine("Type 'help' or click any command in the legend on the right.", 't-muted');
        }
        setTimeout(() => input.focus(), 50);
    }

    function closeTerminal() {
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    openBtn.addEventListener('click', openTerminal);
    closeBtn?.addEventListener('click', closeTerminal);
    closeDot?.addEventListener('click', closeTerminal);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeTerminal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === '`' && document.activeElement !== input) {
            e.preventDefault();
            overlay.classList.contains('open') ? closeTerminal() : openTerminal();
        } else if (e.key === 'Escape' && overlay.classList.contains('open')) {
            closeTerminal();
        }
    });

    function runCommand(raw) {
        const trimmed = raw.trim();
        if (!trimmed) return;
        printLine(`rishi@rishib.me:${cwd}$ ${trimmed}`, 't-cmd');

        const [cmd, ...args] = trimmed.toLowerCase().split(/\s+/);
        const arg = args.join(' ');

        switch (cmd) {
            case 'help':
                printLine('Available: ls, cd <dir>, open <project>, cat <file>, whoami, clear, exit', 't-muted');
                break;
            case 'ls':
                if (cwd === '~') {
                    printLine('projects/   about.txt   resume.txt   notes/', 't-success');
                } else {
                    printLine('devops   pelletizer   mirror', 't-success');
                }
                break;
            case 'cd':
                if (!arg || arg === '~') {
                    cwd = '~';
                } else if (arg === 'projects' || arg === 'projects/') {
                    cwd = '~/projects';
                } else if (arg === '..') {
                    cwd = '~';
                } else {
                    printLine(`cd: ${arg}: No such directory (try 'cd projects' or 'cd ..')`, 't-err');
                }
                promptEl.textContent = `rishi@rishib.me:${cwd}$`;
                break;
            case 'open': {
                const map = {
                    devops: 'DevOps Pipeline Monitor',
                    pelletizer: 'Open Source Recycled Plastic Pelletizer',
                    mirror: 'Smart Mirror'
                };
                const key = map[arg];
                if (key && projectData[key]) {
                    printLine(`Opening ${key}...`, 't-success');
                    closeTerminal();
                    openModal(projectData[key]);
                } else {
                    printLine('Usage: open devops | open pelletizer | open mirror', 't-err');
                }
                break;
            }
            case 'cat':
                if (arg === 'about.txt') {
                    printLine('Rishi Bhaskara — B.Sc. Computer Science @ Western University (2025–2029).');
                    printLine('Focus: Distributed systems, AI agents, DevOps, and embedded C++.', 't-muted');
                } else if (arg === 'resume.txt') {
                    printLine('Experience: Engineering Assistant @ BIK Hydraulics Ltd.');
                    printLine('Projects: ScamShield (watsonx Orchestrate), Distributed Task Queue (FastAPI/Celery/Redis), DevOps Monitor, Pelletizer.');
                    printLine('Leadership: Director of Projects @ Western Quantum Club; Director of Workshops @ Western CS Society.', 't-muted');
                } else {
                    printLine(`cat: ${arg || '<file>'}: Try 'cat about.txt' or 'cat resume.txt'`, 't-err');
                }
                break;
            case 'whoami':
                printLine('rishi — CS student with an engineering mindset. GitHub: github.com/RBKesh', 't-accent');
                break;
            case 'clear':
                output.innerHTML = '';
                break;
            case 'exit':
                closeTerminal();
                break;
            default:
                printLine(`Command not found: ${cmd}. Type 'help' or click a command in the legend.`, 't-err');
        }
    }

    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        runCommand(input.value);
        input.value = '';
    });

    document.querySelectorAll('.legend-item').forEach((item) => {
        item.addEventListener('click', () => {
            const cmd = item.getAttribute('data-cmd');
            if (cmd) runCommand(cmd);
            input.focus();
        });
    });
}

/**
 * Renders a smooth, scroll-reactive dark-purple cosmic orbital flux field
 * on #bg-canvas using additive blending for zero-lag neon glow.
 */
function initDynamicBackground() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (typeof renderFrame === 'function') {
            renderFrame(performance.now());
        }
    }
    window.addEventListener('resize', resize, { passive: true });

    let targetScroll = window.scrollY;
    let smoothScroll = targetScroll;
    let lastScroll = targetScroll;
    let scrollVelocity = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;

    window.addEventListener('mousemove', (e) => {
        pointerX = e.clientX / Math.max(width, 1);
        pointerY = e.clientY / Math.max(height, 1);
        ensureRunning();
    }, { passive: true });

    window.addEventListener('scroll', () => {
        targetScroll = window.scrollY;
        ensureRunning();
    }, { passive: true });

    const palette = [
        '56, 189, 248',   // Electric Cyan
        '99, 102, 241',   // Indigo
        '168, 85, 247',   // Violet
        '232, 121, 249',  // Neon Magenta
        '129, 140, 248'   // Periwinkle
    ];

    // Orbital flux rings arranged in intersecting 3D-tilted harmonic planes
    const rings = Array.from({ length: 18 }, (_, i) => {
        const group = i % 2 === 0 ? 1 : -1;
        return {
            radiusFactor: 0.14 + (i % 9) * 0.055 + (group > 0 ? 0 : 0.025),
            aspect: 0.28 + (i % 6) * 0.075,
            baseTilt: group * (0.36 + (i % 5) * 0.11),
            spinSpeed: group * (0.14 + (i % 6) * 0.035),
            phase: i * 0.72,
            color: palette[i % palette.length],
            alpha: 0.26 + (i % 4) * 0.10,
            lineWidth: 1.0 + (i % 3) * 0.55,
            arcSpan: Math.PI * (0.95 + (i % 4) * 0.35)
        };
    });

    // Edge-to-edge flowing cosmic ribbons that morph & travel on scroll
    const ribbons = Array.from({ length: 5 }, (_, i) => ({
        yBase: 0.18 + i * 0.16,
        amp: 45 + i * 18,
        freq: 0.0022 + i * 0.00045,
        scrollShift: 0.25 + i * 0.14,
        speed: (i % 2 === 0 ? 1 : -1) * (0.45 + i * 0.15),
        colorA: palette[i % palette.length],
        colorB: palette[(i + 2) % palette.length],
        alpha: 0.18 + (i % 3) * 0.06,
        width: 1.2 + (i % 2) * 0.7
    }));

    // Drifting stardust and energy sparks with multi-layer scroll parallax
    const particles = Array.from({ length: 120 }, (_, i) => ({
        x: Math.random(),
        y: Math.random(),
        size: 0.9 + Math.random() * 2.1,
        speedX: (Math.random() - 0.5) * 0.00024,
        speedY: (Math.random() - 0.5) * 0.00024,
        parallax: 0.35 + Math.random() * 0.85,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.9 + Math.random() * 2.0,
        color: palette[i % palette.length]
    }));

    let time = 0;
    let lastFrameTime = performance.now();
    let rafId = null;

    function ensureRunning() {
        if (!rafId && !document.hidden) {
            lastFrameTime = performance.now();
            rafId = requestAnimationFrame(tick);
        }
    }

    function renderFrame(now) {
        const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
        lastFrameTime = now;

        // Smooth scroll interpolation + kinetic velocity decay
        smoothScroll += (targetScroll - smoothScroll) * 0.10;
        const rawVel = targetScroll - lastScroll;
        lastScroll = targetScroll;
        scrollVelocity += (rawVel - scrollVelocity) * 0.16;

        const maxScroll = Math.max(document.documentElement.scrollHeight - height, 1);
        const scrollProgress = Math.min(Math.max(smoothScroll / maxScroll, 0), 1);
        const velBoost = Math.min(Math.abs(scrollVelocity) * 0.035, 3.0);

        time += dt * ((prefersReducedMotion ? 0.25 : 1) + velBoost);

        ctx.clearRect(0, 0, width, height);

        // Wide sweeping S-curve path across sections as you scroll down
        const p = scrollProgress;
        const swayX = Math.sin(p * Math.PI * 2.5) * 0.28 + (pointerX - 0.5) * 0.06;
        const swayY = Math.cos(p * Math.PI * 2.0) * 0.16 - 0.02 + (pointerY - 0.5) * 0.05;
        const cx = width * (0.5 + swayX);
        const cy = height * (0.5 + swayY);
        const scrollZoom = 0.88 + Math.sin(p * Math.PI * 1.5) * 0.34;
        const baseScale = Math.min(width, height) * scrollZoom;

        // 1. Shifting dark-purple & indigo nebula glow
        const nebulaGrad = ctx.createRadialGradient(cx, cy, baseScale * 0.02, cx, cy, baseScale * 0.9);
        nebulaGrad.addColorStop(0, `rgba(139, 92, 246, ${0.26 + Math.min(velBoost * 0.04, 0.12)})`);
        nebulaGrad.addColorStop(0.35, 'rgba(88, 28, 135, 0.22)');
        nebulaGrad.addColorStop(0.7, 'rgba(30, 27, 75, 0.10)');
        nebulaGrad.addColorStop(1, 'rgba(6, 4, 13, 0)');
        ctx.fillStyle = nebulaGrad;
        ctx.fillRect(0, 0, width, height);

        // Counter-sweeping magenta-cyan aura
        const secX = width * (0.5 - swayX * 0.9);
        const secY = height * (0.78 - p * 0.56);
        const secGrad = ctx.createRadialGradient(secX, secY, 0, secX, secY, Math.min(width, height) * 0.65);
        secGrad.addColorStop(0, 'rgba(192, 38, 211, 0.18)');
        secGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.08)');
        secGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = secGrad;
        ctx.fillRect(0, 0, width, height);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 2. Flowing edge-to-edge energy ribbons reacting directly to scroll position
        ribbons.forEach((rb, idx) => {
            const scrollOffset = (smoothScroll * rb.scrollShift * 0.35) % (height + 300);
            const centerY = ((rb.yBase * height - scrollOffset) % (height + 240) + (height + 240)) % (height + 240) - 120;
            const ribGrad = ctx.createLinearGradient(0, centerY, width, centerY);
            ribGrad.addColorStop(0, `rgba(${rb.colorA}, 0)`);
            ribGrad.addColorStop(0.25, `rgba(${rb.colorA}, ${rb.alpha})`);
            ribGrad.addColorStop(0.55, `rgba(${rb.colorB}, ${rb.alpha * 1.25})`);
            ribGrad.addColorStop(1, `rgba(${rb.colorB}, 0)`);

            ctx.beginPath();
            const step = 40;
            for (let x = -40; x <= width + 40; x += step) {
                const wave = Math.sin(x * rb.freq + time * rb.speed + p * 6.0 + idx) * (rb.amp + velBoost * 16);
                const tiltOffset = (x - width * 0.5) * (-0.18 + Math.sin(p * Math.PI * 2 + idx) * 0.24);
                const y = centerY + wave + tiltOffset;
                if (x === -40) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = ribGrad;
            ctx.lineWidth = rb.width * 3.5;
            ctx.globalAlpha = 0.35;
            ctx.stroke();

            ctx.lineWidth = rb.width;
            ctx.globalAlpha = 1;
            ctx.stroke();
        });

        // 3. Sweeping diagonal cyan-violet-magenta energy beam that rotates widely with scroll
        const beamAngle = -0.55 + p * 1.35 + Math.sin(time * 0.25) * 0.05;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(beamAngle);

        const beamLen = Math.max(width, height) * 1.1;
        const beamGrad = ctx.createLinearGradient(-beamLen, 0, beamLen, 0);
        beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        beamGrad.addColorStop(0.28, 'rgba(99, 102, 241, 0.20)');
        beamGrad.addColorStop(0.5, 'rgba(125, 211, 252, 0.62)');
        beamGrad.addColorStop(0.72, 'rgba(232, 121, 249, 0.26)');
        beamGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');

        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = 14 + velBoost * 3;
        ctx.beginPath();
        ctx.moveTo(-beamLen, 0);
        ctx.lineTo(beamLen, 0);
        ctx.stroke();

        ctx.lineWidth = 2.2;
        ctx.strokeStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(-beamLen * 0.85, 0);
        ctx.lineTo(beamLen * 0.85, 0);
        ctx.stroke();

        // Central luminous core flare
        const coreRadius = baseScale * (0.16 + velBoost * 0.02);
        const coreGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, coreRadius);
        coreGrad.addColorStop(0, 'rgba(224, 242, 254, 0.56)');
        coreGrad.addColorStop(0.22, 'rgba(56, 189, 248, 0.30)');
        coreGrad.addColorStop(0.55, 'rgba(168, 85, 247, 0.14)');
        coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(0, 0, coreRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 4. Dynamic 3D-tilted orbital energy rings morphing and spinning with scroll
        const scrollTwist = p * Math.PI * 2.2;
        rings.forEach((ring, idx) => {
            const rx = baseScale * ring.radiusFactor * (1 + Math.sin(p * Math.PI * 2 + idx) * 0.14);
            const ry = rx * (ring.aspect + Math.cos(p * Math.PI * 2.4 + idx * 0.4) * 0.14);
            const tilt = ring.baseTilt + beamAngle * 0.7 + Math.sin(time * 0.2 + ring.phase) * 0.08 + scrollTwist * (idx % 2 === 0 ? 0.25 : -0.25);
            const rotStart = time * ring.spinSpeed + ring.phase + p * 4.5 * (idx % 2 === 0 ? 1 : -1);

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(tilt);

            // Soft outer neon halo
            ctx.beginPath();
            ctx.ellipse(0, 0, rx, Math.abs(ry), 0, rotStart, rotStart + ring.arcSpan);
            ctx.strokeStyle = `rgba(${ring.color}, ${ring.alpha * 0.42})`;
            ctx.lineWidth = ring.lineWidth * 4.5;
            ctx.lineCap = 'round';
            ctx.stroke();

            // Crisp luminous ribbon core
            ctx.beginPath();
            ctx.ellipse(0, 0, rx, Math.abs(ry), 0, rotStart, rotStart + ring.arcSpan);
            ctx.strokeStyle = `rgba(${ring.color}, ${ring.alpha})`;
            ctx.lineWidth = ring.lineWidth;
            ctx.stroke();

            // Faint full-loop ghost trail
            ctx.beginPath();
            ctx.ellipse(0, 0, rx, Math.abs(ry), 0, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${ring.color}, ${ring.alpha * 0.22})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();

            ctx.restore();
        });

        // 5. Shimmering stardust particles with strong scroll parallax & warp streaks
        const streakLen = Math.min(Math.abs(scrollVelocity) * 0.65, 28);
        particles.forEach((part) => {
            part.x = (part.x + part.speedX + 1) % 1;
            part.y = (part.y + part.speedY + 1) % 1;

            const px = part.x * width + (pointerX - 0.5) * part.parallax * -28;
            const py = ((part.y * height - smoothScroll * part.parallax * 0.75) % height + height) % height;
            const twinkle = 0.45 + 0.55 * Math.sin(time * part.twinkleSpeed + part.twinklePhase);

            if (streakLen > 2) {
                const dir = scrollVelocity >= 0 ? -1 : 1;
                ctx.strokeStyle = `rgba(${part.color}, ${0.65 * twinkle})`;
                ctx.lineWidth = part.size;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(px, py + dir * streakLen * part.parallax);
                ctx.stroke();
            } else {
                ctx.fillStyle = `rgba(${part.color}, ${0.75 * twinkle})`;
                ctx.beginPath();
                ctx.arc(px, py, part.size, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        ctx.restore();
    }

    function tick(now) {
        renderFrame(now);
        const scrollSettling = Math.abs(targetScroll - smoothScroll) > 0.25 || Math.abs(scrollVelocity) > 0.05;
        if (!prefersReducedMotion || scrollSettling) {
            rafId = requestAnimationFrame(tick);
        } else {
            rafId = null;
        }
    }

    resize();
    ensureRunning();

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        } else if (!document.hidden) {
            ensureRunning();
        }
    });
}
