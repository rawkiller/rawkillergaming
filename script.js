(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* 1. Dynamic Copyright Year */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 2. Dark / Light Theme Toggle (Saved in localStorage) */
  const rootEl = document.documentElement;
  const themeBtn = document.getElementById('themeToggleBtn');

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    rootEl.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.classList.toggle('is-dark', isDark);
      themeBtn.setAttribute('aria-pressed', String(isDark));
    }
    try {
      localStorage.setItem('rawkiller_theme', theme);
    } catch {
      // Ignore storage errors
    }
  }

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem('rawkiller_theme') || 'dark';
  } catch {
    savedTheme = 'dark';
  }
  applyTheme(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  /* 3. Toast Notification */
  const toastContainer = document.getElementById('toastContainer');
  let toastTimer = null;

  function showToast(message) {
    if (!toastContainer) return;
    toastContainer.innerHTML = '';
    if (toastTimer) clearTimeout(toastTimer);

    const toast = document.createElement('div');
    toast.className = 'toast';

    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    dot.setAttribute('aria-hidden', 'true');

    const label = document.createElement('span');
    label.textContent = message;

    toast.append(dot, label);
    toastContainer.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('is-visible'));
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => {
        if (toast.parentNode === toastContainer) toastContainer.removeChild(toast);
      }, 260);
    }, 2600);
  }

  /* 4. Share Hub Action */
  const shareBtn = document.getElementById('shareHubBtn');

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const input = document.createElement('input');
    input.value = text;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    document.body.removeChild(input);
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const payload = {
        title: 'RAWKILLER GAMING',
        text: 'RAWKILLER GAMING — Gaming • Entertainment • Community',
        url: window.location.href
      };

      if (navigator.share && isTouchDevice) {
        try {
          await navigator.share(payload);
          showToast('HUB LINK SHARED');
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      try {
        await copyText(window.location.href);
        showToast('LINK COPIED SUCCESSFULLY');
      } catch {
        showToast('UNABLE TO COPY LINK');
      }
    });
  }

  /* 5. Desktop Cursor, Magnetic Buttons & 3D Tilt Cards */
  const pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.3, active: false };

  if (!isTouchDevice && !prefersReducedMotion) {
    const cursorDot = document.getElementById('cursorDot');
    const cursorRing = document.getElementById('cursorRing');
    let ringX = pointer.x;
    let ringY = pointer.y;

    document.addEventListener(
      'mousemove',
      (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
        document.body.classList.add('has-custom-cursor');
        if (cursorDot) {
          cursorDot.style.transform = `translate3d(${e.clientX - 3}px, ${e.clientY - 3}px, 0)`;
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      pointer.active = false;
      document.body.classList.remove('has-custom-cursor');
    });

    function animateCursor() {
      ringX += (pointer.x - ringX) * 0.18;
      ringY += (pointer.y - ringY) * 0.18;
      if (cursorRing) {
        const offset = document.body.classList.contains('cursor-hover') ? 21 : 14;
        cursorRing.style.transform = `translate3d(${ringX - offset}px, ${ringY - offset}px, 0)`;
      }
      requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);

    document.querySelectorAll('a, button, [data-interactive="true"]').forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(850px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* 6. Subtle Ambient Particle Field */
  const canvas = document.getElementById('particleCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;

    const COLORS = [
      'rgba(124, 92, 255, 0.4)',
      'rgba(0, 212, 255, 0.36)',
      'rgba(148, 163, 184, 0.25)'
    ];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = isTouchDevice
        ? 14
        : Math.max(12, Math.min(28, Math.floor((width * height) / 36000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.4 + 0.5,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -Math.random() * 0.15 - 0.04,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      }));
    }

    function render() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -8) p.y = height + 8;
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      rafId = requestAnimationFrame(render);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(render);
      }
    });

    window.addEventListener('resize', resize, { passive: true });
    resize();
    render();
  }
})();
