/* ELEMENT UI · playground de las páginas de docs.
 * Lee <script type="application/json" id="pg">, pinta los controles, monta el componente en vivo
 * y genera el código listo para copiar. */
(() => {
  'use strict';
  const cfgEl = document.getElementById('pg'); if (!cfgEl) return;
  const cfg = JSON.parse(cfgEl.textContent);
  const R = window.EUI || {};
  const { hlHTML, hlJS, esc } = window.EUIcode;
  const $ = (s, el = document) => el.querySelector(s);
  const raw = id => (document.getElementById(id)?.textContent || '').replace(/^\n+|\s+$/g, '');
  const api = () => window.ElementUI?.[cfg.api];
  const stage = $('#stage'), controls = $('#controls');
  const state = {};
  cfg.controls.forEach(c => { state[c.key || c.attr || c.style] = c.value; });

  /* ---------- Controles ---------- */
  controls.innerHTML = '<h3>Ajustes</h3>' + cfg.controls.map((c, i) => {
    const id = 'ctl' + i, k = c.key || c.attr || c.style;
    if (c.type === 'range') return `<div class="ctl"><div class="ctl-top"><label for="${id}">${esc(c.label)}</label><output id="${id}o">${c.value}${c.unit || ''}</output></div>
      <input id="${id}" data-k="${k}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"></div>`;
    if (c.type === 'select' || c.type === 'variant') return `<div class="ctl"><div class="ctl-top"><span>${esc(c.label)}</span></div>
      <div class="seg" role="group" aria-label="${esc(c.label)}">${c.options.map(([v, l]) => `<button type="button" data-k="${k}" data-v="${esc(v)}" aria-pressed="${v === c.value}">${esc(l)}</button>`).join('')}</div></div>`;
    if (c.type === 'toggle') return `<label class="switch ctl">${esc(c.label)}<input type="checkbox" data-k="${k}" ${c.value ? 'checked' : ''}></label>`;
    if (c.type === 'color') return `<div class="ctl"><div class="ctl-top"><label for="${id}">${esc(c.label)}</label></div>
      <div class="colorrow"><input id="${id}" data-k="${k}" type="color" value="${c.value}"><code id="${id}o">${c.value}</code></div></div>`;
    return '';
  }).join('');

  let t = 0;
  const later = () => { clearTimeout(t); t = setTimeout(render, 120); };
  controls.addEventListener('input', e => {
    const el = e.target, k = el.dataset.k; if (!k) return;
    const c = cfg.controls.find(x => (x.key || x.attr || x.style) === k);
    state[k] = el.type === 'checkbox' ? el.checked : el.value;
    const o = document.getElementById(el.id + 'o'); if (o) o.textContent = el.value + (c.unit || '');
    later();
  });
  controls.addEventListener('click', e => {
    const b = e.target.closest('.seg button'); if (!b) return;
    b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    state[b.dataset.k] = b.dataset.v; render();
  });

  /* ---------- Marcado ---------- */
  function build(forDisplay) {
    const attrs = [], styles = [];
    let variant = '';
    for (const c of cfg.controls) {
      const k = c.key || c.attr || c.style, v = state[k];
      if (c.type === 'variant') { variant = raw(v); continue; }
      const isDefault = c.def !== undefined && String(v) === String(c.def);
      if (forDisplay && isDefault) continue;
      if (c.attr) attrs.push(c.type === 'toggle' ? (v ? `${c.attr}="true"` : (c.def === true ? `${c.attr}="false"` : '')) : `${c.attr}="${v}"`);
      if (c.style) styles.push(`${c.style}:${v}`);
    }
    if (styles.length) attrs.push(`style="${styles.join(';')}"`);
    const list = attrs.filter(Boolean);
    const sep = forDisplay ? '\n' + ' '.repeat(cfg.indent ?? 5) : ' ';
    return raw('pg-markup')
      .replace('{{attrs}}', list.length ? (forDisplay ? sep : ' ') + list.join(sep) : '')
      .replace('{{variant}}', variant)
      .replaceAll('{{asset}}', forDisplay ? (cfg.displayAssets || 'img/') : (cfg.liveAssets || '../assets/'));
  }

  function snippet(where) {
    const files = cfg.files.map(f => where === 'cdn' ? `${R.cdn}/components/${cfg.id}/${f}` : f);
    return `<link rel="stylesheet" href="${files[0]}">\n\n${build(true)}\n\n<script defer src="${files[1]}"></script>`;
  }

  /* ---------- Render en vivo ---------- */
  function render() {
    const prev = stage.querySelector(cfg.selector);
    if (prev && api()) api().get(prev)?.destroy();
    stage.innerHTML = build(false);
    if (cfg.stageBg) stage.style.background = state[cfg.stageBg];
    const el = stage.querySelector(cfg.selector);
    if (el && api()) api().mount(el);
    showCode();
  }

  /* ---------- Código ---------- */
  let tab = 'html';
  const pre = $('#pg-code'), tabs = document.querySelectorAll('.play-code .code-tab');
  function showCode() {
    const text = tab === 'js' ? raw('pg-js') : snippet(tab);
    pre.textContent = text;
    pre.innerHTML = tab === 'js' ? hlJS(text) : hlHTML(text);
  }
  tabs.forEach(b => b.addEventListener('click', () => {
    tab = b.dataset.tab; tabs.forEach(x => x.setAttribute('aria-selected', String(x === b))); showCode();
  }));

  $('#pg-reset')?.addEventListener('click', () => location.reload());
  $('#pg-full')?.addEventListener('click', () => stage.requestFullscreen?.());
  $('#pg-next')?.addEventListener('click', () => { const el = stage.querySelector(cfg.selector); api()?.get(el)?.next?.(); });

  render();
})();
