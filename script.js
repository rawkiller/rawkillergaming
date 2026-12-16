/**
 * RAWKILLER GAMING — Precision Interactive Social Hub
 * - Cursor-tracked specular border & surface spotlight on cards
 * - Restrained magnetic card response & custom desktop cursor
 * - Lightweight ambient starfield with gentle pointer repulsion
 * - Web Share API / Clipboard fallback + toast notifications
 */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ========================================================================
     1. DYNAMIC COPYRIGHT YEAR
     ======================================================================== */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ========================================================================
     2. TOAST NOTIFICATION SYSTEM
     ======================================================================== */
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

    toast.appendChild(dot);
    toast.appendChild(label);
    toastContainer.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => {
        if (toast.parentNode === toastContainer) {
          toastContainer.removeChild(toast);
        }
      }, 300);
    }, 2800);
  }

  /* ========================================================================
     3. SHARE HUB ACTION (WEB SHARE API + CLIPBOARD FALLBACK)
     ======================================================================== */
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
          showToast('HUB LINK SHARED!');
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      try {
        await copyText(window.location.href);
        showToast('LINK COPIED SUCCESSFULLY!');
      } catch {
        showToast('UNABLE TO COPY LINK');
      }
    });
  }

  /* ========================================================================
     4. DESKTOP CURSOR, SPOTLIGHT & CARD SPECULAR TRACKING
     ======================================================================== */
  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.3,
    active: false
  };

  if (!isTouchDevice && !prefersReducedMotion) {
    const spotlight = document.getElementById('cursorSpotlight');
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

        if (!document.body.classList.contains('has-custom-cursor')) {
          document.body.classList.add('has-custom-cursor');
        }

        if (spotlight) {
          spotlight.style.setProperty('--mouse-x', `${e.clientX}px`);
          spotlight.style.setProperty('--mouse-y', `${e.clientY}px`);
        }

        if (cursorDot) {
          cursorDot.style.transform = `translate3d(${e.clientX - 2.5}px, ${e.clientY - 2.5}px, 0)`;
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      pointer.active = false;
      document.body.classList.remove('has-custom-cursor');
    });

    function animateCursor() {
      ringX += (pointer.x - ringX) * 0.2;
      ringY += (pointer.y - ringY) * 0.2;

      if (cursorRing) {
        const offset = document.body.classList.contains('cursor-hover') ? 22 : 15;
        cursorRing.style.transform = `translate3d(${ringX - offset}px, ${ringY - offset}px, 0)`;
      }

      requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);

    // Enlarge ring on interactive controls
    document.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    // Cursor-tracked border light + restrained magnetic pull on cards
    document.querySelectorAll('.link-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const localX = e.clientX - rect.left;
        const localY = e.clientY - rect.top;

        card.style.setProperty('--card-x', `${localX}px`);
        card.style.setProperty('--card-y', `${localY}px`);

        const pullX = ((localX - rect.width / 2) / rect.width) * 5;
        const pullY = ((localY - rect.height / 2) / rect.height) * 4;
        card.style.transform = `translate3d(${pullX.toFixed(2)}px, ${(pullY - 3).toFixed(2)}px, 0)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ========================================================================
     5. MINIMAL AMBIENT PARTICLE FIELD
     ======================================================================== */
  const canvas = document.getElementById('particleCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;

    const COLORS = [
      'rgba(168, 85, 247, 0.45)',
      'rgba(0, 212, 255, 0.42)',
      'rgba(255, 255, 255, 0.24)'
    ];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const maxCount = isTouchDevice ? 18 : 34;
      const count = Math.max(12, Math.min(maxCount, Math.floor((width * height) / 30000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.4 + 0.5,
        vx: (Math.random() - 0.5) * 0.2,
        vy: -Math.random() * 0.18 - 0.05,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      }));
    }

    function render() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (pointer.active && !isTouchDevice) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 100 && dist > 0) {
            const push = ((100 - dist) / 100) * 0.55;
            p.x += (dx / dist) * push;
            p.y += (dy / dist) * push;
          }
        }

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
