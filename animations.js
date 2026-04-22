/* ============================================================
   Three Linked Claims — interaction & entrance animations
   ============================================================ */
(function () {
  'use strict';

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const claims   = Array.from(document.querySelectorAll('.tlc-claim'));
  const arrows   = Array.from(document.querySelectorAll('.tlc-arrow'));
  const synth    = document.getElementById('tlcSynthesis');
  const spineDot = document.getElementById('tlcSpineDot');

  // -----------------------------------------------------------------
  // 1. Spine-dot positioning
  // -----------------------------------------------------------------
  function moveSpineDotTo(claim) {
    if (!spineDot || !claim) return;
    const stage     = claim.parentElement;
    const stageRect = stage.getBoundingClientRect();
    const nodeRect  = claim.querySelector('.tlc-node').getBoundingClientRect();
    const relTop    = nodeRect.top + nodeRect.height / 2 - stageRect.top;
    const percent   = (relTop / stageRect.height) * 100;
    spineDot.style.top = `${Math.max(2, Math.min(98, percent))}%`;
  }

  // Default: point at claim 1
  window.addEventListener('load', () => {
    if (claims[0]) moveSpineDotTo(claims[0]);
  });
  window.addEventListener('resize', () => {
    const active = document.querySelector('.tlc-claim.is-active') || claims[0];
    if (active) moveSpineDotTo(active);
  });

  // -----------------------------------------------------------------
  // 2. Toggle expand / collapse (accordion — one open at a time)
  // -----------------------------------------------------------------
  function setActive(claim) {
    const isAlreadyActive = claim.classList.contains('is-active');

    claims.forEach((c) => {
      c.classList.remove('is-active');
      c.setAttribute('aria-expanded', 'false');
    });

    if (!isAlreadyActive) {
      claim.classList.add('is-active');
      claim.setAttribute('aria-expanded', 'true');
      moveSpineDotTo(claim);
    } else {
      // Collapsing returns dot to first claim
      if (claims[0]) moveSpineDotTo(claims[0]);
    }
  }

  claims.forEach((claim) => {
    // Click anywhere on the card toggles it — EXCEPT on the CTA link inside badges,
    // or on the toggle button (which bubbles and still triggers setActive).
    claim.addEventListener('click', (e) => {
      // Ignore clicks on links inside the body
      if (e.target.closest('a')) return;
      setActive(claim);
    });

    claim.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setActive(claim);
      }
    });
  });

  // -----------------------------------------------------------------
  // 3. Entrance animation (GSAP if available, CSS fallback otherwise)
  // -----------------------------------------------------------------
  function runEntrance() {
    if (prefersReduced) {
      // Just show everything immediately
      arrows.forEach((a) => a.classList.add('is-visible'));
      if (synth) synth.classList.add('is-visible');
      return;
    }

    const hasGSAP = typeof window.gsap !== 'undefined';

    if (hasGSAP) {
      const tl = window.gsap.timeline({ defaults: { ease: 'power2.out' } });

      // Cards stagger in
      tl.from(claims, {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.18,
      });

      // Arrows fade in between / after cards
      tl.add(() => {
        arrows.forEach((a, i) => {
          setTimeout(() => a.classList.add('is-visible'), i * 220);
        });
      }, '-=0.4');

      // Synthesis strip rises last
      tl.add(() => {
        if (synth) synth.classList.add('is-visible');
      }, '+=0.5');

      // Gentle idle pulse on the numerals to draw the eye
      window.gsap.to('.tlc-numeral', {
        textShadow: '0 0 32px rgba(255,233,189,0.55)',
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        stagger: { each: 0.4, from: 'start' },
      });
    } else {
      // Fallback: simple CSS reveal
      claims.forEach((c, i) => {
        c.style.opacity = '0';
        c.style.transform = 'translateY(20px)';
        c.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
        setTimeout(() => {
          c.style.opacity = '1';
          c.style.transform = 'translateY(0)';
        }, 100 + i * 180);
      });
      setTimeout(() => arrows.forEach((a) => a.classList.add('is-visible')), 700);
      setTimeout(() => { if (synth) synth.classList.add('is-visible'); }, 1400);
    }
  }

  // Kick off once DOM is ready and fonts likely settled
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      // Delay slightly to let GSAP load from CDN
      setTimeout(runEntrance, 80);
    });
  } else {
    setTimeout(runEntrance, 80);
  }

  // -----------------------------------------------------------------
  // 4. postMessage height emitter — lets parent page auto-resize iframe
  // -----------------------------------------------------------------
  function emitHeight() {
    if (window.parent === window) return;
    const h = Math.ceil(document.documentElement.getBoundingClientRect().height);
    try {
      window.parent.postMessage({ type: 'tlc:height', height: h }, '*');
    } catch (_) {}
  }

  // Emit on load, on resize, and after any animation/state change
  window.addEventListener('load', () => setTimeout(emitHeight, 200));
  window.addEventListener('resize', emitHeight);
  claims.forEach((c) => {
    c.addEventListener('click', () => setTimeout(emitHeight, 750));
    c.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') setTimeout(emitHeight, 750);
    });
  });
  // Also emit periodically for the first few seconds to catch font swaps
  let ticks = 0;
  const interval = setInterval(() => {
    emitHeight();
    if (++ticks > 10) clearInterval(interval);
  }, 400);
})();
