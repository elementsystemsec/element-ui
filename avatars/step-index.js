/* ELEMENT AVATARS · índice del recorrido en móvil.
 * En pantallas angostas las portadas muestran abajo un indicador del paso actual (#av-prog). Tocar el nombre, el
 * número o la flecha abre la lista de pasos para saltar directo, más «Ejemplos» e «Instalación», sin desplazarse
 * por todo el recorrido. Sirve en todas las portadas que tengan #av-prog y #escena .av-step. */
(() => {
  'use strict';
  const prog = document.getElementById('av-prog'); if (!prog) return;
  const steps = Array.from(document.querySelectorAll('#escena .av-step')); if (!steps.length) return;
  const iEl = document.getElementById('av-prog-i'), tEl = document.getElementById('av-prog-t');
  const sheet = document.createElement('div'); sheet.className = 'av-steps'; sheet.id = 'av-steps'; sheet.hidden = true;
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Ir a un paso');
  const go = el => { close(); const rm = matchMedia('(prefers-reduced-motion: reduce)').matches; setTimeout(() => el.scrollIntoView({ behavior: rm ? 'auto' : 'smooth' }), 60); };
  const extra = [['#ejemplos', 'Ejemplos'], ['#uso', 'Instalación']].map(([h, t]) => [document.querySelector(h), t]).filter(([e]) => e);
  sheet.innerHTML = '<div class="av-steps-box"><b>Recorrido</b><ol>' + steps.map((st, i) => `<li><button type="button" data-i="${i}"><span>${String(i + 1).padStart(2, '0')}</span>${(st.querySelector('h2')?.firstChild?.textContent || st.dataset.word).trim()}</button></li>`).join('') + '</ol>' +
    (extra.length ? '<div class="av-steps-more">' + extra.map(([, t], i) => `<button type="button" data-x="${i}">${t}</button>`).join('') + '</div>' : '') + '</div>';
  document.body.appendChild(sheet);
  const open = () => { sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('on')); prog.setAttribute('aria-expanded', 'true'); sheet.querySelector('[aria-current]')?.focus({ preventScroll: true }); };
  const close = () => { sheet.classList.remove('on'); prog.setAttribute('aria-expanded', 'false'); setTimeout(() => { sheet.hidden = true; }, 250); };
  sheet.addEventListener('click', e => {
    const b = e.target.closest('[data-i]'), x = e.target.closest('[data-x]');
    if (b) go(steps[+b.dataset.i]); else if (x) go(extra[+x.dataset.x][0]); else if (e.target === sheet) close();
  });
  [tEl, prog.querySelector('.av-prog-sig'), prog.querySelector('.av-prog-n')].forEach(el => { if (!el) return; el.style.cursor = 'pointer'; el.addEventListener('click', open); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) close(); });
  const markSheet = () => { const cur = +iEl.textContent - 1; sheet.querySelectorAll('[data-i]').forEach((b, i) => b.toggleAttribute('aria-current', i === cur)); };
  prog.addEventListener('click', markSheet, true);
})();
