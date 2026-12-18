/* Paso «Rostro» de las portadas: pone o quita los ojos del avatar (Bismuto, Xenón o Mercurio) y prueba sus expresiones.
 * Empiezan con ojos; la elección se recuerda por avatar. */
(() => {
  const box = document.getElementById('av-face'), el = document.getElementById('av-orb');
  if (!box || !el) return;
  const UI = window.ElementUI || {}, avatar = UI.Bismuto?.get(el) || UI.Xenon?.get(el) || UI.Mercurio?.get(el);
  if (!avatar) return;
  const btn = box.querySelector('[data-face]'), label = btn.lastElementChild, chips = box.querySelectorAll('[data-expr]');
  // Todos los avatares llevan el rostro por defecto; si alguien lo quita, se recuerda (una clave por avatar)
  const KEY = 'eui-face-' + (UI.Bismuto?.get(el) ? 'bismuto' : UI.Xenon?.get(el) ? 'xenon' : 'mercurio');
  let on = true, chosen = false;
  try { const v = localStorage.getItem(KEY); chosen = v === '1' || v === '0'; if (chosen) on = v === '1'; } catch (e) {}
  const set = (v, save = true) => {
    on = v; avatar.update({ face: v });
    // la isla (el avatar pequeño de arriba) también lleva los ojos
    const mini = UI.Bismuto?.get(document.querySelector('#av-island .av-isl-av')) || UI.Xenon?.get(document.getElementById('xe-isl-av')) || UI.Mercurio?.get(document.getElementById('hg-isl-av'));
    mini?.update({ face: v });
    document.dispatchEvent(new CustomEvent('av:face', { detail: { on: v } }));
    btn.setAttribute('aria-pressed', String(v)); label.textContent = v ? 'Quitarle los ojos' : 'Ponerle ojos';
    box.classList.toggle('is-off', !v);
    if (save) { chosen = true; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} }
  };
  // la isla de Bismuto se crea al cargar: se espera un momento para alcanzarla
  set(on, false); setTimeout(() => set(on, false), 0);
  btn.addEventListener('click', () => set(!on));
  let timer = 0;
  chips.forEach(c => c.addEventListener('click', () => {
    if (!on) set(true);
    avatar.express(c.dataset.expr, 1800);
    chips.forEach(x => x.setAttribute('aria-pressed', String(x === c)));
    clearTimeout(timer); timer = setTimeout(() => chips.forEach(x => x.removeAttribute('aria-pressed')), 1800);
  }));
  // La primera vez que llegas al paso, los ojos aparecen solos (si no los habías quitado antes)
  document.addEventListener('av:step', e => { if (e.detail.id === 'rostro' && !chosen && !on) set(true, false); });
})();
