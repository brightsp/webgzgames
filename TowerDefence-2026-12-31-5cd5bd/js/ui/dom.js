/* Tiny DOM helpers shared by the UI classes. */
(function (BD) {
  const ui = BD.ui = {};
  ui.el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  ui.icon = (n, cls = '') => `<img class="ic ${cls}" src="${BD.asset(`assets/ui/${n}.webp`)}" alt="" draggable="false">`;
  ui.unit = { pea: 'unit_pea', sunflower: 'unit_sun', ice: 'unit_ice', chomper: 'unit_chomp' };
  ui.text = (node, v) => { if (node.textContent !== String(v)) node.textContent = v; };
  ui.replay = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };
  BD.reducedMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
})(globalThis.BD);
