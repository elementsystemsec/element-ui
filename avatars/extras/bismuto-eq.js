/* ELEMENT AVATARS · ajustes del ecualizador de Bismuto (extra opcional; no cambia el motor).
 *
 * Con música, Bismuto estira seis brazos desde el núcleo, uno por banda. Los ajustes de fábrica son los de la app y
 * con canciones muy cargadas de graves estiran tanto que deforman el avatar. Estos ajustes combinan la sensibilidad
 * con los límites de la animación (animation.coreScale = largo máximo de los brazos, expand = cuánto crece el
 * teseracto, nodeRange = cuánto vibran sus vértices), y se aplican con avatar.update(). La sensibilidad del núcleo se
 * mantiene alta para que los brazos sigan respondiendo a cada banda; lo que se limita es su largo máximo.
 *
 *   BismutoEQ.apply(avatar, 'equilibrado', { stretch: 1 })   // stretch: 0.4 – 1.2, multiplica el largo de los brazos
 *   BismutoEQ.mount(contenedor, avatar)                       // botones de ajuste + control «Estiramiento»
 *   BismutoEQ.forSong('graves')                               // ajuste sugerido para la sensibilidad de una canción
 */
(function () {
  'use strict';
  const P = {
    sutil:       { name: 'Sutil',       hint: 'Movimiento contenido, ideal de fondo',
                   sensitivity: { voiceGain: 1, tesseract: 0.42, nodes: 0.2, core: 0.65, beats: 0.5, colorTesseract: 0.34, colorCore: 0.32 },
                   animation: { coreScale: 0.62, expand: 0.2, nodeRange: 0.09 } },
    equilibrado: { name: 'Equilibrado', hint: 'Sigue la música sin deformarse',
                   sensitivity: { voiceGain: 1.1, tesseract: 0.6, nodes: 0.35, core: 0.8, beats: 0.9, colorTesseract: 0.6, colorCore: 0.5 },
                   animation: { coreScale: 0.8, expand: 0.28, nodeRange: 0.13 } },
    ritmo:       { name: 'Ritmo',       hint: 'Marca cada golpe de bajo',
                   sensitivity: { voiceGain: 1.1, tesseract: 0.62, nodes: 0.4, core: 0.85, beats: 1.15, colorTesseract: 0.6, colorCore: 0.65 },
                   animation: { coreScale: 0.82, expand: 0.3, nodeRange: 0.14 } },
    voz:         { name: 'Voz',         hint: 'Para podcasts y canciones vocales',
                   sensitivity: { voiceGain: 1.3, tesseract: 0.5, nodes: 0.28, core: 0.82, beats: 0.65, colorTesseract: 0.42, colorCore: 0.42 },
                   animation: { coreScale: 0.78, expand: 0.25, nodeRange: 0.11 } },
    intenso:     { name: 'Intenso',     hint: 'Mucha energía, todavía con límite',
                   sensitivity: { voiceGain: 1.2, tesseract: 0.9, nodes: 0.6, core: 0.95, beats: 1.15, colorTesseract: 0.8, colorCore: 0.7 },
                   animation: { coreScale: 0.95, expand: 0.34, nodeRange: 0.16 } },
    fabrica:     { name: 'De fábrica',  hint: 'Los valores originales de la app',
                   sensitivity: { voiceGain: 1, tesseract: 0.5, nodes: 0.3, core: 0.5, beats: 0.5, colorTesseract: 0.3, colorCore: 0.3 },
                   animation: { coreScale: 1, expand: 0.3, nodeRange: 0.15 } }
  };
  const SONG = { graves: 'ritmo', musica: 'equilibrado', voz: 'voz', suave: 'sutil', fuerte: 'intenso', auto: 'equilibrado' };
  const KEY = 'eui-bismuto-eq-2';   // -2: los ajustes guardados con la escala anterior no se reutilizan
  let saved = { id: 'equilibrado', stretch: 1 };
  try { Object.assign(saved, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}

  function apply(avatar, id, { stretch = saved.stretch } = {}) {
    const p = P[id] || P.equilibrado;
    const an = Object.assign({}, p.animation, { coreScale: +(p.animation.coreScale * stretch).toFixed(3), expand: +(p.animation.expand * Math.min(1, stretch)).toFixed(3) });
    avatar.update({ sensitivity: Object.assign({ voiceMatch: true }, p.sensitivity), animation: an });
    saved = { id: P[id] ? id : 'equilibrado', stretch };
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
    document.querySelectorAll('[data-beq]').forEach(n => n._beqPaint && n._beqPaint());
    return avatar;
  }

  const CSS = `.beq{display:grid;gap:10px;font:400 12.5px/1.4 "Hanken Grotesk",system-ui,sans-serif;color:var(--ink,inherit)}
.beq-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px}.beq-h b{font-weight:500;font-size:13px}.beq-h small{color:var(--muted,var(--graphite,#8b919c));font-size:11.5px}
.beq-row{display:flex;flex-wrap:wrap;gap:6px}
.beq-row button{all:unset;cursor:pointer;box-sizing:border-box;padding:6px 12px;border-radius:999px;border:1px solid var(--line-2,rgba(127,127,127,.25));font-size:12px;font-weight:500}
.beq-row button:hover{border-color:currentColor}
.beq-row button[aria-pressed="true"]{background:#16181c;color:#fff;border-color:transparent}
:root[data-theme="dark"] .beq-row button[aria-pressed="true"]{background:#f2f3f5;color:#111}
.beq-row button:focus-visible{outline:2px solid #ed925f;outline-offset:2px}
.beq-s{display:grid;grid-template-columns:auto minmax(0,1fr) 44px;gap:10px;align-items:center;color:var(--muted,var(--graphite,#8b919c));font-size:12px}
.beq-s input{width:100%;accent-color:#ed925f}.beq-s output{font:500 11px "JetBrains Mono",monospace;text-align:right}`;

  function mount(root, avatar, { title = 'Ecualizador' } = {}) {
    if (!document.getElementById('beq-css')) { const s = document.createElement('style'); s.id = 'beq-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.classList.add('beq'); root.setAttribute('data-beq', '');
    root.innerHTML = `<div class="beq-h"><b>${title}</b><small data-hint></small></div>
      <div class="beq-row" role="group" aria-label="Ajustes del ecualizador">${Object.entries(P).map(([k, p]) => `<button type="button" data-k="${k}" title="${p.hint}">${p.name}</button>`).join('')}</div>
      <label class="beq-s">Estiramiento <input type="range" min="0.4" max="1.2" step="0.05" aria-label="Largo máximo de los brazos"><output></output></label>`;
    const range = root.querySelector('input');
    root._beqPaint = () => {
      root.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === saved.id)));
      root.querySelector('[data-hint]').textContent = P[saved.id].hint;
      range.value = saved.stretch; root.querySelector('output').textContent = Math.round(saved.stretch * 100) + ' %';
    };
    root.querySelector('.beq-row').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) apply(avatar, b.dataset.k); });
    range.addEventListener('input', () => apply(avatar, saved.id, { stretch: +range.value }));
    apply(avatar, saved.id);
    return { set: id => apply(avatar, id) };
  }
  window.BismutoEQ = { presets: P, apply, mount, forSong: k => SONG[k] || 'equilibrado', get current() { return Object.assign({}, saved); } };
})();
