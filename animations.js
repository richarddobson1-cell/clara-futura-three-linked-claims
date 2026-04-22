// ============================================================
// Three Linked Claims — hover / focus / tap interactivity
// Pauses signal + auras and shows the claim's tooltip above its disc.
// ============================================================
(function () {
  'use strict';

  const diagram = document.getElementById('tlcDiagram');
  if (!diagram) return;

  const nodes = diagram.querySelectorAll('.tlc-node');
  const tooltips = {
    1: diagram.querySelector('.tlc-tooltip-1'),
    2: diagram.querySelector('.tlc-tooltip-2'),
    3: diagram.querySelector('.tlc-tooltip-3'),
  };

  function positionTooltip(idx) {
    const tooltip = tooltips[idx];
    const node = diagram.querySelector('.tlc-node-' + idx);
    if (!tooltip || !node) return;
    // Anchor to the main disc (the 3rd circle in the group, but we want the r=80 disc)
    const disc = node.querySelector('.tlc-disc');
    if (!disc) return;
    const rect = disc.getBoundingClientRect();
    const dRect = diagram.getBoundingClientRect();
    const cx = rect.left + rect.width / 2 - dRect.left;
    const topEdge = rect.top - dRect.top;
    tooltip.style.left = cx + 'px';
    tooltip.style.top = 'auto';
    tooltip.style.bottom = (dRect.height - (topEdge - 14)) + 'px';
  }

  function positionAll() { [1,2,3].forEach(positionTooltip); }
  positionAll();
  window.addEventListener('resize', positionAll);
  // Recompute after layout settles
  setTimeout(positionAll, 400);
  setTimeout(positionAll, 1200);

  function activate(idx) {
    diagram.classList.add('is-paused');
    Object.values(tooltips).forEach(t => t && t.classList.remove('is-visible'));
    const tt = tooltips[idx];
    if (tt) {
      positionTooltip(idx);
      tt.classList.add('is-visible');
    }
  }
  function deactivate() {
    diagram.classList.remove('is-paused');
    Object.values(tooltips).forEach(t => t && t.classList.remove('is-visible'));
  }

  nodes.forEach((node, i) => {
    const idx = i + 1;
    node.addEventListener('mouseenter', () => activate(idx));
    node.addEventListener('mouseleave', deactivate);
    node.addEventListener('focus', () => activate(idx));
    node.addEventListener('blur', deactivate);
    node.addEventListener('click', (e) => {
      e.preventDefault();
      const tt = tooltips[idx];
      if (tt && tt.classList.contains('is-visible')) deactivate();
      else activate(idx);
    });
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate(idx);
      } else if (e.key === 'Escape') {
        deactivate();
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!diagram.contains(e.target)) deactivate();
  });

  // Let the page (WordPress iframe container) know our height
  function reportHeight() {
    try {
      const h = document.body.scrollHeight;
      window.parent.postMessage({ type: 'tlc-height', height: h }, '*');
    } catch (e) { /* noop */ }
  }
  window.addEventListener('load', reportHeight);
  window.addEventListener('resize', reportHeight);
  setTimeout(reportHeight, 500);
})();
