/* ELEMENT AVATARS · portada de Grafito: el catálogo (desde registry.js) y la escena de Grafito.
 * Igual que las demás portadas: funciona sin GSAP (cada paso cambia el estado al cruzar el centro de la pantalla)
 * y grafito-motion.js le pone el movimiento encima escuchando «av:step». */
(() => {
  'use strict';
  const R = window.EUI || { components: [] };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pad = n => String(n).padStart(2, '0');
  const kb = n => (n / 1024).toFixed(1).replace('.0', '') + ' kB';
  const html = document.documentElement;

  const list = $('#av-list');
  if (list) list.innerHTML = R.components.map((c, i) => `
    <li class="row"><a href="docs/${c.id}.html">
      <span class="row-n">${pad(i + 1)}</span><span class="row-s">${esc(c.symbol)}</span>
      <span class="row-name">${esc(c.name)}</span><span class="row-desc">${esc(c.description)}</span>
      <span class="row-tags">${(c.categories || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</span>
      <span class="row-kb">${c.size ? kb(c.size.gzip) : ''}</span><span class="row-arrow" aria-hidden="true">→</span>
    </a></li>`).join('');

  const scene = $('#escena'), el = $('#av-orb'), G = window.ElementUI?.Grafito;
  if (!scene || !el || !G) return;
  const avatar = G.get(el) || G.mount(el)[0];
  const word = $('#av-word'), steps = $$('.av-step', scene), railLinks = $$('.av-rail a', scene);
  const AV = window.AV = { avatar, step: null, state: avatar.getState(), grafito: true };
  const mark = (btns, test) => btns.forEach(b => b.setAttribute('aria-pressed', String(test(b))));
  const WORDS = { listening: 'Escucha', thinking: 'Piensa', speaking: 'Habla', error: 'Error', working: 'Trabaja', reviewing: 'Revisa', waiting: 'Espera', delivering: 'Entrega', success: 'Listo' };
  const setWord = text => { if (!window.EUImotion && word) word.textContent = text; };
  const say = text => { setWord(text); document.dispatchEvent(new CustomEvent('av:word', { detail: { word: text } })); };

  /* ---------- Reposo ---------- */
  $('#gr-redraw')?.addEventListener('click', () => avatar.redraw());

  /* ---------- Rostro ---------- */
  const eyesBtn = $('#gr-eyes'), exprCode = $('#gr-expr-code'), chips = $$('#gr-face [data-expr]');
  eyesBtn?.addEventListener('click', () => {
    const on = !avatar.options.eyes; avatar.update({ eyes: on }); mini?.update({ eyes: on });
    eyesBtn.setAttribute('aria-pressed', String(on)); eyesBtn.lastElementChild.textContent = on ? 'Quitarle los ojos' : 'Ponerle ojos';
  });
  /* Color y opacidad de los ojos (como en los demás avatares); también en la isla */
  const ojoAuto = $('#gr-eyes-auto'), ojoColor = $('#gr-eyes-color'), ojoOp = $('#gr-eyes-op'), ojoCode = $('#gr-eyes-code');
  const ojos = o => {
    if (!avatar.options.eyes && eyesBtn) eyesBtn.click();
    avatar.update(o); mini?.update(o);
    const op = avatar.options, auto = op.eyesAuto || !op.eyesColor;
    ojoAuto?.setAttribute('aria-pressed', String(auto));
    $('#gr-ojos')?.classList.toggle('is-auto', auto);
    if (ojoCode) ojoCode.innerHTML = (auto ? 'data-grafito-eyes-auto="<b>true</b>"' : 'data-grafito-eyes-color="<b>' + op.eyesColor + '</b>"') + ' data-grafito-eyes-opacity="<b>' + op.eyesOpacity + '</b>"';
  };
  ojoAuto?.addEventListener('click', () => ojos(avatar.options.eyesAuto ? { eyesColor: ojoColor.value, eyesAuto: false } : { eyesAuto: true }));
  ojoColor?.addEventListener('input', () => ojos({ eyesColor: ojoColor.value, eyesAuto: false }));
  ojoOp?.addEventListener('input', () => { $('#gr-eyes-op-out').textContent = Math.round(ojoOp.value * 100) + '%'; ojos({ eyesOpacity: +ojoOp.value }); });
  let exprTimer = 0;
  chips.forEach(c => c.addEventListener('click', () => {
    if (!avatar.options.eyes) eyesBtn?.click();
    avatar.express(c.dataset.expr, 1800); if (exprCode) exprCode.textContent = c.dataset.expr;
    chips.forEach(x => x.setAttribute('aria-pressed', String(x === c)));
    clearTimeout(exprTimer); exprTimer = setTimeout(() => chips.forEach(x => x.removeAttribute('aria-pressed')), 1800);
  }));

  /* ---------- Estados generales ---------- */
  const stBtns = $$('#gr-states [data-st]'), stCode = $('#gr-state-code');
  let picked = 'listening';
  const showState = s => { mark(stBtns, b => b.dataset.st === s); if (stCode) stCode.textContent = s; };
  stBtns.forEach(b => b.addEventListener('click', () => { picked = b.dataset.st; avatar.setState(picked); showState(picked); }));
  const micBtn = $('#gr-mic'), micNote = $('#gr-mic-note');
  micBtn?.addEventListener('click', async () => {
    if (avatar.microphoneOn) { avatar.stopMicrophone(); micBtn.setAttribute('aria-pressed', 'false'); if (micNote) micNote.textContent = ''; return; }
    try {
      await avatar.useMicrophone(); micBtn.setAttribute('aria-pressed', 'true');
      picked = 'listening'; avatar.setState('listening'); showState('listening');
      if (micNote) micNote.textContent = 'Habla: el círculo tiembla con tu voz.';
    } catch (e) { if (micNote) micNote.textContent = 'El navegador no dejó usar el micrófono.'; }
  });

  /* ---------- Lo que hace el lápiz ---------- */
  const ownBtns = $$('#gr-own [data-st]'), ownCode = $('#gr-own-code');
  let own = 'working';
  const showOwn = s => { own = s; mark(ownBtns, b => b.dataset.st === s); if (ownCode) ownCode.innerHTML = s === 'success' ? 'avatar.<b>succeed</b>()' : `avatar.setState('<b>${s}</b>')`; };
  ownBtns.forEach(b => b.addEventListener('click', () => {
    const s = b.dataset.st;
    if (s === 'success') { avatar.succeed(2400, 'working'); setTimeout(() => { if (AV.step?.dataset.step === 'lapiz' && own === 'success') showOwn('working'); }, 2450); }
    else avatar.setState(s);
    showOwn(s);
  }));

  /* ---------- Música: el ecualizador dibujado ---------- */
  const wsBtns = $$('#gr-style [data-ws]'), wavesIn = $('#gr-waves'), mirrorBtn = $('#gr-mirror'), auCode = $('#gr-au-code');
  const eqCode = () => { if (auCode) auCode.innerHTML = `data-grafito-waves="<b>${avatar.options.waves}</b>" data-grafito-wave-style="<b>${avatar.options.waveStyle}</b>"${avatar.options.mirror ? ' data-grafito-mirror="<b>true</b>"' : ''}`; };
  wsBtns.forEach(b => b.addEventListener('click', () => { avatar.update({ waveStyle: b.dataset.ws }); mark(wsBtns, x => x === b); avatar.setState('music'); eqCode(); }));
  wavesIn?.addEventListener('input', () => { avatar.update({ waves: +wavesIn.value }); $('#gr-waves-out').textContent = wavesIn.value; eqCode(); });
  mirrorBtn?.addEventListener('click', () => { const on = !avatar.options.mirror; avatar.update({ mirror: on }); mirrorBtn.setAttribute('aria-pressed', String(on)); eqCode(); });
  const auBtns = $$('[data-au]'), auNote = $('#gr-au-note');
  let auSrc = null, demoUrl = null, auName = '';
  const auMsg = t => { if (auNote) auNote.textContent = t || ''; };
  const auPaint = () => mark(auBtns, b => b.dataset.au === auSrc);
  const auStop = () => { avatar.disconnect(); auSrc = null; auPaint(); };
  const canShareAudio = !!navigator.mediaDevices?.getDisplayMedia && !matchMedia('(pointer: coarse)').matches;
  if (!canShareAudio) $('[data-au="share"]')?.setAttribute('hidden', '');
  async function auStart(src, file) {
    if (auSrc === src && !file) { auStop(); auMsg(''); return; }
    auStop(); auMsg('');
    try {
      if (src === 'demo') {
        demoUrl ||= window.crearPistaDemo ? crearPistaDemo() : null;
        if (!demoUrl) throw new Error('No se pudo generar la pista.');
        avatar.playAudio(demoUrl, { loop: true }); auName = 'Pista de prueba';
      } else if (src === 'share') {
        auMsg('Elige una pestaña (con «Compartir audio de la pestaña») o la pantalla entera con el audio del sistema.');
        await avatar.shareAudio(); auName = 'Audio de tu computadora'; auMsg('Siguiendo lo que suena en tu computadora.');
      } else { avatar.playAudio(file); auName = file.name.replace(/\.[^.]+$/, ''); auMsg(`Sonando: ${file.name}`); }
      auSrc = src; auPaint(); avatar.setState('music');
    } catch (e) { auSrc = null; auPaint(); auMsg(e?.name === 'NotAllowedError' ? 'No se compartió nada. Vuelve a tocar y elige qué compartir.' : e.message); }
  }
  auBtns.forEach(b => b.addEventListener('click', () => b.dataset.au === 'file' && auSrc !== 'file' ? $('#gr-file').click() : auStart(b.dataset.au)));
  $('#gr-file')?.addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) auStart('file', f); });
  avatar.on('audio-end', () => { if (auSrc && !avatar.audio) { auSrc = null; auPaint(); } });
  const sensBtns = $$('#gr-sens [data-sens]');
  sensBtns.forEach(b => b.addEventListener('click', () => { avatar.update({ sensitivity: b.dataset.sens }); mark(sensBtns, x => x === b); }));

  /* ---------- Trazo ---------- */
  const texBtns = $$('#gr-tex [data-tex]'), thickIn = $('#gr-thick'), speedIn = $('#gr-speed');
  texBtns.forEach(b => b.addEventListener('click', () => {
    avatar.update({ texture: b.dataset.tex }); mark(texBtns, x => x === b); $('#gr-tex-code').textContent = b.dataset.tex;
    if (AV.step?.dataset.step === 'trazo') say(b.dataset.tex === 'tinta' ? 'Tinta' : 'Crayón');
  }));
  thickIn?.addEventListener('input', () => { avatar.update({ thickness: +thickIn.value }); $('#gr-thick-out').textContent = thickIn.value; $('#gr-thick-code').textContent = thickIn.value; });
  speedIn?.addEventListener('input', () => { avatar.update({ speed: +speedIn.value }); $('#gr-speed-out').textContent = (+speedIn.value).toFixed(2).replace(/\.?0+$/, '') + '×'; });

  /* ---------- Rol y color ---------- */
  const roleBtns = $$('#gr-roles [data-role]'), colBtns = $$('#gr-colors [data-color]'), pick = $('#gr-pick');
  let roleWord = 'Ejecutor';
  roleBtns.forEach(b => b.addEventListener('click', () => {
    avatar.update({ role: b.dataset.role }); mark(roleBtns, x => x === b); roleWord = b.dataset.word;
    $('#gr-role-code').textContent = b.dataset.role; if (AV.step?.dataset.step === 'rol') say(roleWord);
  }));
  const setColor = (c, btn) => {
    avatar.update({ color: c });
    colBtns.forEach(b => { const on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', String(on)); });
    pick?.parentElement.classList.toggle('is-on', !btn);
    $('#gr-color-code').textContent = c || '—';
  };
  colBtns.forEach(b => b.addEventListener('click', () => setColor(b.dataset.color, b)));
  pick?.addEventListener('input', () => setColor(pick.value, null));

  /* ---------- Tamaño ---------- */
  const sizeBtns = $$('#gr-sizes [data-size]'), sizeCode = $('#gr-size-code');
  const setSize = f => {
    el.style.setProperty('--gr-inset', ((1 - f) / 2 * 100).toFixed(2) + '%');
    mark(sizeBtns, b => +b.dataset.size === f);
    if (sizeCode) sizeCode.textContent = Math.round(($('#av-orb-wrap')?.offsetWidth || 640) * f) + 'px';
  };
  sizeBtns.forEach(b => b.addEventListener('click', () => setSize(+b.dataset.size)));

  /* ---------- Pasos: el que cruza el centro de la pantalla manda ---------- */
  const themeWord = () => html.dataset.theme === 'dark' ? 'Oscuro' : 'Claro';
  const wordOf = s => {
    const id = s.dataset.step;
    if (id === 'tema') return themeWord();
    if (id === 'estados') return WORDS[picked];
    if (id === 'lapiz') return WORDS[own];
    if (id === 'trazo') return avatar.options.texture === 'tinta' ? 'Tinta' : 'Crayón';
    if (id === 'rol') return roleWord;
    return s.dataset.word;
  };
  const leave = id => {
    if (id === 'estados' && avatar.microphoneOn) { avatar.stopMicrophone(); micBtn?.setAttribute('aria-pressed', 'false'); }
    if (id === 'tamano') setSize(1);
    if (id === 'trazo') { avatar.update({ speed: 1 }); if (speedIn) { speedIn.value = 1; $('#gr-speed-out').textContent = '1×'; } }
  };
  const go = s => {
    if (AV.step === s) return;
    const prev = AV.step?.dataset.step;
    if (prev) leave(prev);
    AV.step = s;
    const id = s ? s.dataset.step : null;
    let state = s ? s.dataset.state : 'idle';
    if (id === 'estados') state = picked;
    if (id === 'lapiz') state = own === 'success' ? 'working' : own;
    // la música sigue sonando al bajar; mientras suena, en los pasos tranquilos dibuja el ecualizador
    if (avatar.audio && !avatar.microphoneOn && (state === 'idle' || state === 'speaking')) state = 'music';
    railLinks.forEach(a => a.dataset.step === id ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
    scene.classList.toggle('is-story', !!s);
    steps.forEach(x => x.classList.toggle('is-active', x === s));
    AV.state = state; avatar.setState(state);
    const text = s ? wordOf(s) : 'Grafito';
    setWord(text);
    document.dispatchEvent(new CustomEvent('av:step', { detail: { id, state, word: text } }));
  };
  avatar.on('state', ({ state }) => {
    const id = AV.step?.dataset.step;
    if (!(id === 'estados' || id === 'lapiz') || !WORDS[state]) return;
    say(WORDS[state]);
  });
  const hero = $('.av-hero', scene);
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) go(e.target === hero ? null : e.target); }, { rootMargin: '-50% 0px -50% 0px' });
  [hero, ...steps].forEach(s => io.observe(s));

  /* ---------- La isla: al dejar la escena, Grafito sube arriba al centro ---------- */
  const isl = $('#av-island');
  var mini = null;
  if (isl) {
    const enBarra = () => matchMedia('(max-width:900px)').matches;
    mini = G.get($('#gr-isl-av')) || G.mount($('#gr-isl-av'))[0];
    if (mini) { const o = avatar.options; mini.update({ eyes: o.eyes, eyesAuto: o.eyesAuto, eyesColor: o.eyesColor, eyesOpacity: o.eyesOpacity }); }
    const sync = () => mini.update({ sensitivity: avatar.options.sensitivity, role: avatar.options.role, color: avatar.options.color, texture: avatar.options.texture,
      waves: Math.min(2, avatar.options.waves), waveStyle: avatar.options.waveStyle, mirror: avatar.options.mirror, eyes: avatar.options.eyes });
    avatar.on('update', sync); sync();
    avatar.on('state', ({ state }) => mini.setState(state));
    const live = () => !!avatar.audio && !avatar.microphoneOn;
    const pp = $('#av-isl-pp');
    const follow = () => { try { live() && avatar.audio.node ? mini.connect(avatar.audio.node) : mini.disconnect(); } catch (e) {} };
    const hook = () => { const a = avatar.audio?.element; if (a && !a.__isl) { a.__isl = 1; a.addEventListener('play', () => shown && paint()); a.addEventListener('pause', () => shown && paint()); } };
    avatar.on('audio', () => { follow(); hook(); if (shown) paint(); });
    avatar.on('audio-end', () => { if (!avatar.audio) mini.disconnect(); if (shown) paint(); });
    pp?.addEventListener('click', () => { const a = avatar.audio?.element; if (!a) return; a.paused ? a.play() : a.pause(); });
    const t = $('#av-isl-title'), sub = $('#av-isl-sub');
    let shown = false, dismissed = false;
    const hdr = document.querySelector('header.top');
    const alinear = () => { if (!hdr) return; const r = hdr.getBoundingClientRect(), top0 = enBarra() ? 10 : 14; isl.style.setProperty('--isl-top', Math.round((r.top < 0 ? top0 : r.top) + r.height - (enBarra() ? 1 : 0)) + 'px'); };
    addEventListener('resize', alinear);
    const paint = () => {
      const music = live(), a = music ? avatar.audio.element : null, playing = music && (!a || !a.paused);
      t.textContent = music ? (auName || 'Música') : 'Grafito';
      sub.textContent = music ? (playing ? 'Siguiendo la música' : 'En pausa') : 'Te acompaño mientras lees';
      isl.classList.toggle('is-music', music); isl.classList.toggle('is-paused', music && !playing);
      if (pp) { pp.hidden = !a; pp.setAttribute('aria-label', playing ? 'Pausar' : 'Reanudar'); pp.innerHTML = playing ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'; }
    };
    const show = on => {
      on = on && !dismissed;
      if (on === shown) return;
      shown = on; alinear(); isl.classList.toggle('is-on', on); isl.setAttribute('aria-hidden', String(!on));
      document.body.classList.toggle('av-isl-on', on);
      if (on) { paint(); mini.redraw(); }
      scene.classList.toggle('is-docked', on);
      document.dispatchEvent(new CustomEvent('av:island', { detail: { on } }));
    };
    const zone = $('.av-dock-zone');
    new IntersectionObserver(([e]) => {
      const past = !e.isIntersecting && e.boundingClientRect.top < 0;
      const passing = e.isIntersecting && e.boundingClientRect.top < innerHeight * .3;
      if (!past && !passing) dismissed = false;
      scene.classList.toggle('is-docked', past || passing);
      show(past || passing);
    }, { threshold: [0, .25, .5, .75, 1] }).observe(zone);
    addEventListener('scroll', () => { if (shown || zone.getBoundingClientRect().top < innerHeight * .3) show(zone.getBoundingClientRect().top < innerHeight * .3); }, { passive: true });
    $('#av-isl-stop').addEventListener('click', () => { if (live()) { auStop(); auMsg(''); avatar.setState('idle'); paint(); } else { dismissed = true; show(false); } });
    $('#av-isl-back').addEventListener('click', () => $(live() ? '#musica' : '#reposo').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  /* ---------- Claro y oscuro: el botón del sitio, con un círculo que se abre desde el interruptor ---------- */
  const sw = $('#av-theme');
  const label = () => {
    const dark = html.dataset.theme === 'dark';
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = dark ? '#0e0e22' : '#f4f3f6';
    if (sw) sw.querySelector('span').textContent = dark ? 'Ver en claro' : 'Ver en oscuro';
    if (AV.step?.dataset.step === 'tema') say(themeWord());
  };
  new MutationObserver(label).observe(html, { attributes: true, attributeFilter: ['data-theme'] });
  label();
  sw?.addEventListener('click', () => {
    const toggle = () => $('#theme')?.click();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) return toggle();
    const r = sw.getBoundingClientRect(), x = r.left + r.width - 30, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(toggle).ready.then(() => {
      html.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 900, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
  });
})();

/* ---------- Teléfono: indicador de avance del recorrido (igual que en las otras portadas) ---------- */
(() => {
  const prog = document.getElementById('av-prog'); if (!prog) return;
  const steps = Array.from(document.querySelectorAll('#escena .av-step')), bar = document.getElementById('av-prog-bar');
  const iEl = document.getElementById('av-prog-i'), tEl = document.getElementById('av-prog-t');
  prog.querySelector('.av-prog-n span').textContent = '/' + String(steps.length).padStart(2, '0');
  steps.forEach(s => {
    const b = document.createElement('button'); b.type = 'button';
    b.setAttribute('aria-label', 'Ir a ' + (s.querySelector('h2')?.textContent || s.dataset.word));
    b.addEventListener('click', () => s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
    bar.appendChild(b);
  });
  const segs = Array.from(bar.children);
  let raf = 0;
  const paint = () => {
    raf = 0;
    const mid = innerHeight * .55; let cur = 0;
    steps.forEach((s, i) => {
      const r = s.getBoundingClientRect(), f = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      segs[i].style.setProperty('--f', f.toFixed(3));
      if (r.top <= mid) cur = i;
    });
    iEl.textContent = String(cur + 1).padStart(2, '0');
    const name = steps[cur].querySelector('h2')?.textContent || steps[cur].dataset.word;
    if (tEl.textContent !== name) tEl.textContent = name;
    segs.forEach((b, i) => b.toggleAttribute('aria-current', i === cur));
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  addEventListener('resize', paint); paint();
})();
