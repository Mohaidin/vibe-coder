/* ============================================================
   MOHAIDN PORTFOLIO — script.js
   ============================================================ */

/* ── CANVAS BACKGROUND ── */
(function () {
  const canvas = document.getElementById('bgCanvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles = [];
  const PARTICLE_COUNT = 80;

  function resize () {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function randomParticle () {
    return {
      x:  Math.random() * W,
      y:  Math.random() * H,
      r:  Math.random() * 1.4 + 0.3,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.6 + 0.2,
      hue:  Math.random() > 0.5 ? 195 : 270,   // blue or purple
    };
  }

  function init () {
    particles = Array.from({ length: PARTICLE_COUNT }, randomParticle);
  }

  function drawGrid () {
    const STEP = 48;
    ctx.strokeStyle = 'rgba(124, 58, 237, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += STEP) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += STEP) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  }

  function animate () {
    ctx.clearRect(0, 0, W, H);
    drawGrid();

    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 100%, 70%, ${p.alpha})`;
      ctx.shadowColor = `hsla(${p.hue}, 100%, 70%, 0.8)`;
      ctx.shadowBlur = 8;
      ctx.fill();
    });

    // Draw connections
    ctx.shadowBlur = 0;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          const alpha = (1 - dist / 140) * 0.12;
          ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', () => { resize(); init(); });
  resize();
  init();
  animate();
})();


/* ── TYPING ANIMATION ── */
(function () {
  const el = document.getElementById('typingText');
  const lines = [
    "Hi, I'm Don Gustavo...",
    "I build things to create solutions.",
    "Web apps. Python tools. Java systems.",
    "And hardware that thinks.",
    "Vibe Coder. Always building.",
  ];

  let lineIdx = 0, charIdx = 0, deleting = false, wait = 0;

  function tick () {
    const line = lines[lineIdx];

    if (deleting) {
      charIdx--;
      el.textContent = line.slice(0, charIdx);
      if (charIdx === 0) {
        deleting = false;
        lineIdx  = (lineIdx + 1) % lines.length;
        wait     = 500;
      }
    } else {
      charIdx++;
      el.textContent = line.slice(0, charIdx);
      if (charIdx === line.length) {
        deleting = true;
        wait     = 2000;
      }
    }

    const speed = deleting ? 35 : 70;
    setTimeout(tick, wait || speed);
    wait = 0;
  }

  tick();
})();


/* ── SCROLL REVEAL ── */
(function () {
  const revealTargets = [
    '.section-label', '.section-title', '.about-text p',
    '.about-stats',   '.terminal-card',
    '.skill-card',    '.project-card', '.contact-card',
    '.contact-sub',
  ];

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const delay = el.dataset.delay ? parseInt(el.dataset.delay) : 0;
        setTimeout(() => el.classList.add('visible'), delay);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  });
})();


/* ── MOBILE MENU ── */
(function () {
  const btn  = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  const links = document.querySelectorAll('.mobile-link');
  let open = false;

  function toggle () {
    open = !open;
    menu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    const spans = btn.querySelectorAll('span');
    if (open) {
      spans[0].style.transform = 'translateY(7px) rotate(45deg)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  }

  btn.addEventListener('click', toggle);
  links.forEach(l => l.addEventListener('click', () => { if (open) toggle(); }));
})();


/* ── SMOOTH ACTIVE NAV LINK ── */
(function () {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a');

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach(l => {
          l.style.color = l.getAttribute('href') === `#${id}`
            ? 'var(--blue)'
            : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => io.observe(s));
})();


/* ── DARK / LIGHT MODE TOGGLE ── */
(function () {
  const btn  = document.getElementById('themeToggle');
  const body = document.body;
  const KEY  = 'mohaidin-theme';

  // Apply saved preference on load (before paint)
  if (localStorage.getItem(KEY) === 'light') {
    body.classList.add('light-mode');
  }

  btn.addEventListener('click', () => {
    const isLight = body.classList.toggle('light-mode');
    localStorage.setItem(KEY, isLight ? 'light' : 'dark');

    // Update nav background immediately to match new mode
    const nav = document.getElementById('nav');
    if (isLight) {
      nav.style.background = window.scrollY > 60
        ? 'rgba(240, 240, 248, 0.98)'
        : 'rgba(240, 240, 248, 0.85)';
    } else {
      nav.style.background = window.scrollY > 60
        ? 'rgba(8, 8, 16, 0.95)'
        : 'rgba(8, 8, 16, 0.75)';
    }
  });

  // Also patch the scroll handler to respect current mode
  window.addEventListener('scroll', () => {
    const nav   = document.getElementById('nav');
    const light = body.classList.contains('light-mode');
    nav.style.background = window.scrollY > 60
      ? (light ? 'rgba(240, 240, 248, 0.98)' : 'rgba(8, 8, 16, 0.95)')
      : (light ? 'rgba(240, 240, 248, 0.85)' : 'rgba(8, 8, 16, 0.75)');
  }, { passive: true });
})();
