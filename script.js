/**
 * RAWKILLER GAMING — Interactive Social Links Hub
 * Lightweight vanilla ES6+ interactions:
 * 1. Ambient particle field with subtle pointer repulsion
 * 2. Desktop mouse spotlight & custom glowing cursor
 * 3. Restrained magnetic tilt on social cards (desktop only)
 * 4. Web Share API / Clipboard fallback + toast notification system
 */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(hover: none), (pointer: coarse)').matches;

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
  let activeToastTimeout = null;

  function showToast(message) {
    if (!toastContainer) return;

    // Clear existing toast for clean replacement
    toastContainer.innerHTML = '';
    if (activeToastTimeout) {
      clearTimeout(activeToastTimeout);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';

    const dot = document.createElement('span');
    dot.className = 'toast-indicator';
    dot.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.textContent = message;

    toast.appendChild(dot);
    toast.appendChild(text);
    toastContainer.appendChild(toast);

    // Trigger entrance animation on next frame
    requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    activeToastTimeout = setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => {
        if (toast.parentNode === toastContainer) {
          toastContainer.removeChild(toast);
        }
      }, 320);
    }, 3000);
  }

  /* ========================================================================
     3. SHARE HUB BUTTON (WEB SHARE API + CLIPBOARD FALLBACK)
     ======================================================================== */
  const shareBtn = document.getElementById('shareHubBtn');

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    // Fallback for non-HTTPS local file testing
    const tempInput = document.createElement('input');
    tempInput.value = text;
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const shareData = {
        title: 'RAWKILLER GAMING',
        text: 'Check out RAWKILLER GAMING — Gaming • Entertainment • Community',
        url: window.location.href
      };

      if (navigator.share && isCoarsePointer) {
        try {
          await navigator.share(shareData);
          showToast('HUB LINK SHARED!');
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      try {
        await copyToClipboard(window.location.href);
        showToast('LINK COPIED SUCCESSFULLY!');
      } catch {
        showToast('UNABLE TO COPY LINK');
      }
    });
  }

  /* ========================================================================
     4. DESKTOP SPOTLIGHT, CUSTOM CURSOR & MAGNETIC CARDS
     ======================================================================== */
  const pointerState = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.3,
    active: false
  };

  if (!isCoarsePointer && !prefersReducedMotion) {
    const spotlight = document.getElementById('mouseSpotlight');
    const cursorDot = document.getElementById('cursorDot');
    const cursorRing = document.getElementById('cursorRing');

    let ringX = pointerState.x;
    let ringY = pointerState.y;

    document.addEventListener(
      'mousemove',
      (e) => {
        pointerState.x = e.clientX;
        pointerState.y = e.clientY;
        pointerState.active = true;

        if (!document.body.classList.contains('has-custom-cursor')) {
          document.body.classList.add('has-custom-cursor');
        }

        if (spotlight) {
          spotlight.style.setProperty('--mouse-x', `${e.clientX}px`);
          spotlight.style.setProperty('--mouse-y', `${e.clientY}px`);
        }

        if (cursorDot) {
          cursorDot.style.transform = `translate3d(${e.clientX - 3}px, ${e.clientY - 3}px, 0)`;
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      pointerState.active = false;
      document.body.classList.remove('has-custom-cursor');
    });

    // Smooth trailing outer cursor ring
    function animateCursorRing() {
      ringX += (pointerState.x - ringX) * 0.18;
      ringY += (pointerState.y - ringY) * 0.18;

      if (cursorRing) {
        const offset = document.body.classList.contains('cursor-hover') ? 24 : 16;
        cursorRing.style.transform = `translate3d(${ringX - offset}px, ${ringY - offset}px, 0)`;
      }

      requestAnimationFrame(animateCursorRing);
    }
    requestAnimationFrame(animateCursorRing);

    // Enlarge cursor ring over interactive elements
    const interactiveEls = document.querySelectorAll('a, button');
    interactiveEls.forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    // Subtle magnetic pull on social cards
    const magneticCards = document.querySelectorAll('.magnetic-card');
    magneticCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        const moveX = (relX / rect.width) * 7;
        const moveY = (relY / rect.height) * 5;
        card.style.transform = `translate3d(${moveX.toFixed(2)}px, ${(moveY - 4).toFixed(2)}px, 0)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ========================================================================
     5. LIGHTWEIGHT AMBIENT PARTICLE FIELD
     ======================================================================== */
  const canvas = document.getElementById('particleCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    let animationFrameId = null;

    const PARTICLE_COLORS = [
      'rgba(168, 85, 247, 0.55)', // Purple
      'rgba(0, 212, 255, 0.50)',  // Electric Cyan
      'rgba(255, 255, 255, 0.28)' // Starlight White
    ];

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    }

    function initParticles() {
      const density = isCoarsePointer ? 22 : 42;
      const count = Math.min(density, Math.floor((width * height) / 24000));
      particles = Array.from({ length: Math.max(14, count) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.6 + 0.6,
        vx: (Math.random() - 0.5) * 0.24,
        vy: -Math.random() * 0.22 - 0.06,
        color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)]
      }));
    }

    function renderParticles() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Gentle mouse repulsion on desktop
        if (pointerState.active && !isCoarsePointer) {
          const dx = p.x - pointerState.x;
          const dy = p.y - pointerState.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110 && dist > 0) {
            const force = (110 - dist) / 110;
            p.x += (dx / dist) * force * 0.65;
            p.y += (dy / dist) * force * 0.65;
          }
        }

        p.x += p.vx;
        p.y += p.vy;

        // Wrap smoothly around viewport edges
        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(renderParticles);
    }

    // Pause canvas loop when tab is hidden to save battery/CPU
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      } else if (!document.hidden && !animationFrameId) {
        animationFrameId = requestAnimationFrame(renderParticles);
      }
    });

    window.addEventListener('resize', resizeCanvas, { passive: true });
    resizeCanvas();
    renderParticles();
  }
})();
