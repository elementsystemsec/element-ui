/* ELEMENT AVATARS · marquesina de las demos «concepto» (avatares imaginados dentro de productos reales).
 * Se pone arriba de la página y deja claro que es una demostración no oficial, de quién es la marca y que no hay
 * relación con esa empresa. Uso: <body data-concept-product="Claude Code" data-concept-owner="Anthropic">
 * y <script src="concepto.js"></script> al final del body. Deja la variable CSS --concept-h con su alto. */
(function () {
  'use strict';
  const b = document.body, product = b.dataset.conceptProduct, owner = b.dataset.conceptOwner;
  if (!product) return;
  const msg = `Concepto no oficial · ${product} es un producto y una marca de ${owner} · Esta demo solo imagina cómo se vería un avatar de Element Avatars en ese tipo de agente · Element Avatars no tiene relación, acuerdo ni respaldo de ${owner} · Las conversaciones, datos y páginas que aparecen son inventados`;
  const css = `.cpt{position:fixed;left:0;right:0;top:0;height:30px;z-index:9999;display:flex;align-items:center;gap:12px;padding:0 12px;
  background:#16181c;color:#f2f3f5;font:500 11.5px/1 "Hanken Grotesk",system-ui,sans-serif;letter-spacing:.01em;overflow:hidden}
:root[data-theme="dark"] .cpt{background:#f2f3f5;color:#16181c}
.cpt b{flex:none;font:600 10px/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;padding:5px 8px;border-radius:999px;background:#ed925f;color:#1b0f08}
.cpt-m{flex:1;min-width:0;overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent)}
.cpt-m span{display:inline-block;white-space:nowrap;padding-left:100%;animation:cpt 48s linear infinite}
.cpt:hover .cpt-m span{animation-play-state:paused}
@keyframes cpt{to{transform:translateX(-100%)}}
@media (prefers-reduced-motion:reduce){.cpt-m span{animation:none;padding-left:0;white-space:normal;line-height:1.2}.cpt{height:auto;min-height:30px;padding:6px 12px}}
.cpt a{flex:none;color:inherit;opacity:.75;text-decoration:none}.cpt a:hover{opacity:1}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const el = document.createElement('div'); el.className = 'cpt'; el.setAttribute('role', 'note');
  el.innerHTML = `<b>Concepto</b><div class="cpt-m"><span></span></div><a href="${b.dataset.conceptBack || '../'}" title="Volver a la portada del avatar">← Volver</a>`;
  el.querySelector('span').textContent = msg;
  el.setAttribute('aria-label', msg);
  b.prepend(el);
  const fit = () => document.documentElement.style.setProperty('--concept-h', el.offsetHeight + 'px');
  fit(); addEventListener('resize', fit);
})();
