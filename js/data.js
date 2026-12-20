/* =========================================================
   RISHI-OS :: portfolio data (single source of truth)
   Edit this file to update the site's content.
   ========================================================= */
window.RISHI = {
  name: 'Rishi Bhaskara',
  handle: 'rishi',
  host: 'rishib.me',
  tagline: 'CS student with an engineering mindset. I build backends, agents and the occasional machine that melts plastic.',
  location: 'London, ON / Greater Toronto Area',
  seeking: 'Software, backend, data and AI/ML engineering internships',
  languages: 'English, Telugu (native) · French (professional working)',

  links: {
    email: 'rbkesh@hotmail.com',
    github: 'https://github.com/RBKesh',
    linkedin: 'https://linkedin.com/in/rishi-bhaskara',
    instagram: 'https://www.instagram.com/rishibhask/',
    site: 'https://rishib.me'
  },

  about: [
    "I'm a Computer Science student at Western University who came in through engineering, so I approach software from first principles: understand the system, then build the smallest thing that works, then refine it obsessively.",
    "I've built multi-agent AI systems, distributed task queues, real-time dashboards and closed-loop embedded firmware. I like work where software meets something real: money, hardware, or people who need it to not break.",
    "Outside of code I run workshops on Claude agents, ML and GitHub for the CS Undergraduate Society, help grow student quantum computing projects, and have spent time modelling suspension parts for Baja racing."
  ],

  education: {
    school: 'Western University',
    degree: 'Bachelor of Science, Major in Computer Science',
    dates: 'Sep 2025 – Apr 2029',
    location: 'London, ON',
    extra: 'Previously: International Baccalaureate, Turner Fenton Secondary School (2021–2025)'
  },

  skills: [
    { label: 'Languages', items: ['Python', 'JavaScript', 'Java', 'SQL', 'C++', 'HTML/CSS', 'Bash'] },
    { label: 'Frameworks & Libraries', items: ['FastAPI', 'React', 'Node.js', 'Express', 'Celery', 'Redis', 'SQLite', 'Streamlit'] },
    { label: 'AI & Agents', items: ['Multi-agent systems', 'LLM tool calling', 'IBM watsonx Orchestrate', 'IBM Bob', 'Claude'] },
    { label: 'DevOps & Tools', items: ['Docker', 'Git', 'Linux/Unix', 'WebSockets', 'GitHub Actions', 'Postman'] },
    { label: 'Hardware', items: ['Arduino', 'Raspberry Pi', 'PID control', 'SolidWorks'] },
    { label: 'Certifications', items: ['Google Data Analytics Professional Certificate', 'IBM Enterprise Design Thinking Practitioner', 'Data Analysis with R'] }
  ],

  experience: [
    {
      org: 'BIK Hydraulics Ltd.',
      title: 'Engineering Assistant',
      dates: 'May 2026 – Sep 2026',
      location: 'Etobicoke, ON',
      bullets: [
        'Maintained data integrity across 50+ equipment and inventory records in Fishbowl ERP and Excel.',
        'Reconciled physical vehicle and equipment data with digital records, resolving discrepancies in inventory tracking.',
        'Standardized internal data verification workflows to support cross-department asset tracking and parts procurement.'
      ]
    }
  ],

  leadership: [
    {
      org: 'Western Computer Science Undergraduate Society',
      title: 'Director of Workshops',
      dates: 'Oct 2026 – Present',
      bullets: [
        'Design and deliver technical workshops on Claude Agents, Machine Learning Fundamentals and GitHub.',
        'Build hands-on demos and learning materials that strengthen students’ programming and AI literacy.'
      ]
    },
    {
      org: 'Western Quantum Club',
      title: 'Director of Projects',
      dates: 'Oct 2026 – Present',
      bullets: [
        'Lead outreach to faculty, researchers and industry professionals to grow student-led quantum computing projects.',
        'Engage prospective research advisors and partners for technical mentorship, collaboration and sponsorship.'
      ]
    },
    {
      org: 'Western Baja Racing Team',
      title: 'Rear Suspension & Brakes Subsystem Member',
      dates: 'Oct 2025 – Apr 2026',
      bullets: [
        'Modelled frame-mounted structural components in SolidWorks, iterating on tolerances for chassis assemblies.',
        'Analyzed suspension fluid viscosity curves and thermal data to tune shock damping.'
      ]
    }
  ],

  projects: [
    {
      id: 'scamshield',
      name: 'ScamShield',
      subtitle: 'Agentic scam-payment prevention',
      dates: 'Nov 2026',
      tech: ['Python', 'IBM watsonx Orchestrate', 'IBM Bob', 'Multi-agent', 'LLM tool calling'],
      summary: 'A five-agent system that intercepts risky payments before the money leaves, scores them 0–100 with explainable signals, and decides to proceed, caution or hold.',
      bullets: [
        'Built a five-agent system on IBM watsonx Orchestrate that intercepts risky payments and scores them 0–100 with explainable signals.',
        'Kept risk scoring in unit-tested Python tools so the LLM only handles conversation and every decision is auditable.',
        'Designed agents that interview customers before high-risk transfers, alert a pre-consented trusted contact, and file pseudonymised fraud cases.'
      ],
      repo: 'https://github.com/RBKesh/ScamShield',
      demo: 'scamshield',
      featured: true
    },
    {
      id: 'taskqueue',
      name: 'Distributed Task Queue',
      subtitle: 'Async background jobs at scale',
      dates: 'Jul – Aug 2026',
      tech: ['Python', 'FastAPI', 'Celery', 'Redis', 'Docker Compose'],
      summary: 'Decoupled long-running jobs from API requests with FastAPI + Celery workers, Redis queuing, retries, dead-letter queues and horizontal scaling.',
      bullets: [
        'Engineered a distributed background task processing system using FastAPI and Celery, decoupling long-running jobs from API requests.',
        'Integrated Redis for task queuing and result caching with retries, dead-letter queues and concurrent workers.',
        'Containerized the API, broker and workers with Docker Compose, scaling workers horizontally under load tests.'
      ],
      repo: 'https://github.com/RBKesh/distributed-task-queue',
      demo: 'queue',
      featured: true
    },
    {
      id: 'devops',
      name: 'DevOps Pipeline Monitor',
      subtitle: 'Real-time CI/CD dashboard',
      dates: 'Aug 2026',
      tech: ['React', 'Python', 'FastAPI', 'WebSockets', 'Docker'],
      summary: 'A live dashboard for GitHub Actions pipelines: statuses, job durations and runner metrics pushed over bidirectional WebSockets.',
      bullets: [
        'Built a real-time CI/CD monitoring dashboard with React and FastAPI to visualize GitHub Actions pipeline statuses and execution metrics.',
        'Implemented bidirectional WebSocket communication for live pipeline updates.',
        'Containerized API and frontend services with Docker for reproducible deployment.'
      ],
      repo: 'https://github.com/RBKesh/devops-pipeline-monitor',
      demo: 'pipeline',
      featured: true
    },
    {
      id: 'pelletizer',
      name: 'Recycled Plastic Pelletizer',
      subtitle: 'Open-source embedded hardware',
      dates: 'Jan – Apr 2026',
      tech: ['C++', 'Arduino', 'PID control', 'Embedded systems'],
      summary: 'Firmware for an open-source machine that turns plastic waste into pellets for 3D-printing filament, with closed-loop thermal control.',
      bullets: [
        'Developed C++ Arduino firmware to synchronize stepper motors and regulate plastic extrusion.',
        'Implemented closed-loop PID thermal control with interrupt-driven encoder feedback.',
        'Built automated fault cutoffs and open hardware schematics for community replication.'
      ],
      repo: 'https://github.com/RBKesh/Arduino-Pelletizer-Code',
      media: { type: 'video', src: 'images/pelletizer.mp4', poster: 'images/pelletizer.jpg' },
      demo: 'pid',
      featured: true
    },
    {
      id: 'hopescroll',
      name: 'Hopescroll',
      subtitle: 'Financial future simulator',
      dates: 'Nov 2026',
      tech: ['JavaScript', 'HTML/CSS', 'Monte Carlo'],
      summary: 'A browser game for the Canada Life Future Me Challenge: live through financial shocks year by year and compare your choices against an autopilot baseline.',
      bullets: [
        'Users live through simulated financial shocks year by year and compare their choices to an autopilot baseline.',
        'Implemented a seeded Monte Carlo simulation of 1,000 possible futures with a fan chart, so every scenario is reproducible.'
      ],
      repo: 'https://github.com/RBKesh/hopescroll'
    },
    {
      id: 'mirror',
      name: 'Smart Mirror',
      subtitle: 'Raspberry Pi IoT build',
      dates: '',
      tech: ['Raspberry Pi', 'Python', 'APIs'],
      summary: 'A working mirror that also shows time, weather, news and calendar, built from a Raspberry Pi and a repurposed iPad display.',
      bullets: [
        'Integrated local time, weather, news headlines and a personal calendar through public APIs.',
        'Modular widget architecture so new data sources drop in without touching the core loop.'
      ],
      media: { type: 'image', src: 'images/smart-mirror.jpg' }
    }
  ],

  archive: [
    { name: 'url-shortener-analytics', desc: 'Full-stack URL shortener with click analytics and browser breakdown charts', url: 'https://github.com/RBKesh/url-shortener-analytics' },
    { name: 'stock-portfolio-tracker', desc: 'Streamlit dashboard with live prices and P&L charts', url: 'https://github.com/RBKesh/stock-portfolio-tracker' },
    { name: 'ai-flashcard-app', desc: 'Paste notes, get AI flashcards with spaced repetition', url: 'https://github.com/RBKesh/ai-flashcard-app' },
    { name: 'weather-dashboard', desc: 'React + Open-Meteo, 7-day forecast and hourly charts', url: 'https://github.com/RBKesh/weather-dashboard' },
    { name: 'markdown-previewer', desc: 'React live markdown editor with syntax highlighting', url: 'https://github.com/RBKesh/markdown-previewer' },
    { name: 'password-generator', desc: 'Python CLI for passwords/passphrases with strength analysis', url: 'https://github.com/RBKesh/password-generator' }
  ],

  notes: [
    { when: 'today', title: 'Quantum state', body: 'My GPA is in a superposition. It is both good and bad until I check the portal.' },
    { when: '3 AM', title: 'AGI thoughts', body: 'If AI takes our jobs, can it at least take my DSA midterm first? Asking for a friend.' },
    { when: 'idea', title: 'Smart toaster?', body: 'An AI toaster that refuses to toast if it detects you’re sad. "You need a salad, Dave."' },
    { when: 'lore', title: 'The mascot incident', body: 'That time we "borrowed" the UBC engineering mascot at a conference. Totally legal.' }
  ]
};
