/* ELEMENT AVATARS · portada de Mercurio: el catálogo (desde registry.js) y la escena de Mercurio.
 * Igual que las de Bismuto y Xenón: funciona sin GSAP (cada paso cambia el estado al cruzar el centro de la pantalla)
 * y mercurio-motion.js le pone el movimiento encima escuchando «av:step». */
(() => {
  'use strict';
  const R = window.EUI || { components: [] };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pad = n => String(n).padStart(2, '0');
  const kb = n => (n / 1024).toFixed(1).replace('.0', '') + ' kB';
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const html = document.documentElement;

  // Catálogo con la misma fila del índice de Element UI
  const list = $('#av-list');
  if (list) list.innerHTML = R.components.map((c, i) => `
    <li class="row"><a href="docs/${c.id}.html">
      <span class="row-n">${pad(i + 1)}</span><span class="row-s">${esc(c.symbol)}</span>
      <span class="row-name">${esc(c.name)}</span><span class="row-desc">${esc(c.description)}</span>
      <span class="row-tags">${(c.categories || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</span>
      <span class="row-kb">${c.size ? kb(c.size.gzip) : ''}</span><span class="row-arrow" aria-hidden="true">→</span>
    </a></li>`).join('');

  const scene = $('#escena'), el = $('#av-orb'), M = window.ElementUI?.Mercurio;
  if (!scene || !el || !M) return;
  const avatar = M.get(el) || M.mount(el)[0];
  const word = $('#av-word'), steps = $$('.av-step', scene), railLinks = $$('.av-rail a', scene);
  const AV = window.AV = { avatar, step: null, state: avatar.getState(), mercurio: true };
  const mark = (btns, test) => btns.forEach(b => b.setAttribute('aria-pressed', String(test(b))));
  const WORDS = { listening: 'Escucha', thinking: 'Piensa', speaking: 'Habla', error: 'Error', writing: 'Escribe', searching: 'Busca', loading: 'Carga', success: 'Listo' };

  /* ---------- Estados generales ---------- */
  const stBtns = $$('#hg-states [data-st]'), stCode = $('#hg-state-code');
  let picked = 'listening';
  const showState = s => { mark(stBtns, b => b.dataset.st === s); if (stCode) stCode.textContent = s; };
  stBtns.forEach(b => b.addEventListener('click', () => { picked = b.dataset.st; avatar.setState(picked); showState(picked); }));
  const micBtn = $('#hg-mic'), micNote = $('#hg-mic-note');
  micBtn?.addEventListener('click', async () => {
    if (avatar.microphoneOn) { avatar.stopMicrophone(); micBtn.setAttribute('aria-pressed', 'false'); if (micNote) micNote.textContent = ''; return; }
    try {
      await avatar.useMicrophone(); micBtn.setAttribute('aria-pressed', 'true');
      picked = 'listening'; avatar.setState('listening'); showState('listening');
      if (micNote) micNote.textContent = 'Habla: el núcleo se hincha y las gotas se alejan con tu voz.';
    } catch (e) { if (micNote) micNote.textContent = 'El navegador no dejó usar el micrófono.'; }
  });

  /* ---------- Lo que hace el metal: escribe, busca, carga, listo ---------- */
  const ownBtns = $$('#hg-own [data-st]'), ownCode = $('#hg-own-code'), load = $('#hg-load');
  const progIn = $('#hg-prog'), progOut = $('#hg-prog-out'), unknownBtn = $('[data-load="unknown"]', load || document);
  let own = 'writing', run = 0;
  const showOwn = s => {
    own = s; mark(ownBtns, b => b.dataset.st === s);
    if (load) load.hidden = s !== 'loading';
    if (ownCode) ownCode.innerHTML = s === 'loading' ? `avatar.setState('<b>loading</b>').setProgress(<b>${avatar.options.progress == null ? 'null' : Math.round(avatar.options.progress)}</b>)`
      : s === 'success' ? 'avatar.<b>succeed</b>()' : `avatar.setState('<b>${s}</b>')`;
  };
  const pickOwn = s => {
    run++;
    if (s === 'success') { avatar.succeed(2200, 'writing'); setTimeout(() => { if (AV.step?.dataset.step === 'metal' && own === 'success') showOwn('writing'); }, 2250); }
    else { if (s === 'loading' && avatar.options.progress == null && !unknownBtn?.matches('[aria-pressed="true"]')) avatar.setProgress(+progIn.value); avatar.setState(s); }
    showOwn(s);
  };
  ownBtns.forEach(b => b.addEventListener('click', () => pickOwn(b.dataset.st)));
  progIn?.addEventListener('input', () => { run++; unknownBtn?.setAttribute('aria-pressed', 'false'); avatar.setProgress(+progIn.value); if (avatar.getState() !== 'loading') avatar.setState('loading'); showOwn('loading'); });
  avatar.on('progress', ({ progress }) => { if (progOut) progOut.textContent = progress == null ? '—' : Math.round(progress) + ' %'; if (progress != null && progIn && document.activeElement !== progIn) progIn.value = progress; if (own === 'loading') showOwn('loading'); });
  $('[data-load="run"]', load || document)?.addEventListener('click', async () => {
    const me = ++run; unknownBtn?.setAttribute('aria-pressed', 'false');
    avatar.setProgress(0); avatar.setState('loading'); showOwn('loading');
    for (let p = 0; p <= 100 && me === run; p += 2 + Math.random() * 5) { avatar.setProgress(Math.min(100, p)); await wait(90 + Math.random() * 120); }
    if (me === run) { avatar.setProgress(100); showOwn('success'); await wait(2000); if (me === run && AV.step?.dataset.step === 'metal') { avatar.setProgress(40); progIn.value = 40; pickOwn('loading'); } }
  });
  unknownBtn?.addEventListener('click', () => {
    run++; const on = unknownBtn.getAttribute('aria-pressed') !== 'true';
    unknownBtn.setAttribute('aria-pressed', String(on));
    avatar.setProgress(on ? null : +progIn.value); avatar.setState('loading'); showOwn('loading');
  });

  /* ---------- Música: una pista de prueba o tu audio ---------- */
  const auBtns = $$('[data-au]'), auNote = $('#hg-au-note'), auCode = $('#hg-au-code');
  let auSrc = null, demoUrl = null, auName = '';
  const auMsg = t => { if (auNote) auNote.textContent = t || ''; };
  const auPaint = () => mark(auBtns, b => b.dataset.au === auSrc);
  const auStop = () => { avatar.disconnect(); auSrc = null; auPaint(); };
  const canShareAudio = !!navigator.mediaDevices?.getDisplayMedia && !matchMedia('(pointer: coarse)').matches;
  if (!canShareAudio) $('[data-au="share"]')?.setAttribute('hidden', '');   // en el celular no se puede compartir audio
  async function auStart(src, file) {
    if (auSrc === src && !file) { auStop(); auMsg(''); if (auCode) auCode.innerHTML = "avatar.setState('<b>music</b>')"; return; }
    auStop(); auMsg('');
    try {
      if (src === 'demo') {
        demoUrl ||= window.crearPistaDemo ? crearPistaDemo() : null;
        if (!demoUrl) throw new Error('No se pudo generar la pista.');
        avatar.playAudio(demoUrl, { loop: true }); auName = 'Pista de prueba';
        if (auCode) auCode.innerHTML = 'avatar.<b>playAudio</b>(url, { loop: true })';
      } else if (src === 'share') {
        auMsg('Elige una pestaña (con «Compartir audio de la pestaña») o la pantalla entera con el audio del sistema.');
        await avatar.shareAudio(); auName = 'Audio de tu computadora';
        auMsg('Siguiendo lo que suena en tu computadora.');
        if (auCode) auCode.innerHTML = 'await avatar.<b>shareAudio</b>()';
      } else {
        avatar.playAudio(file); auName = file.name.replace(/\.[^.]+$/, '');
        auMsg(`Sonando: ${file.name}`);
        if (auCode) auCode.innerHTML = 'avatar.<b>playAudio</b>(archivo)';
      }
      auSrc = src; auPaint(); avatar.setState('music');
    } catch (e) { auSrc = null; auPaint(); auMsg(e?.name === 'NotAllowedError' ? 'No se compartió nada. Vuelve a tocar y elige qué compartir.' : e.message); }
  }
  auBtns.forEach(b => b.addEventListener('click', () => b.dataset.au === 'file' && auSrc !== 'file' ? $('#hg-file').click() : auStart(b.dataset.au)));
  $('#hg-file')?.addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) auStart('file', f); });
  avatar.on('audio-end', () => { if (auSrc && !avatar.audio) { auSrc = null; auPaint(); } });
  // sensibilidad del ecualizador según el audio (estado música)
  const sensBtns = $$('#hg-sens [data-sens]');
  sensBtns.forEach(b => b.addEventListener('click', () => {
    avatar.update({ sensitivity: b.dataset.sens }); mark(sensBtns, x => x === b);
    if (auCode) auCode.innerHTML = `avatar.update({ <b>sensitivity</b>: '${b.dataset.sens}' })`;
  }));

  /* ---------- La luz ---------- */
  const lightBtns = $$('#hg-light [data-light]'), angleRow = $('#hg-angle-row'), angleIn = $('#hg-angle'), angleOut = $('#hg-angle-out'), lightCode = $('#hg-light-code');
  const setLight = mode => {
    mark(lightBtns, b => b.dataset.light === mode);
    if (angleRow) angleRow.hidden = mode !== 'angle';
    const v = mode === 'angle' ? +angleIn.value : mode;
    avatar.update({ light: v }); if (lightCode) lightCode.textContent = v;
  };
  lightBtns.forEach(b => b.addEventListener('click', () => setLight(b.dataset.light)));
  angleIn?.addEventListener('input', () => { if (angleOut) angleOut.textContent = angleIn.value + '°'; setLight('angle'); });
  // fuerza de la luz y fundido de las capas
  const intIn = $('#hg-int'), blendIn = $('#hg-blend');
  intIn?.addEventListener('input', () => { const v = +intIn.value; avatar.update({ intensity: v }); $('#hg-int-out').textContent = v.toFixed(2).replace(/\.?0+$/, '') + '×'; $('#hg-int-code').textContent = v; });
  blendIn?.addEventListener('input', () => { const v = +blendIn.value; avatar.update({ blend: v }); $('#hg-blend-out').textContent = Math.round(v * 100) + ' %'; $('#hg-blend-code').textContent = v; });

  /* ---------- Tono y acabado ---------- */
  const toneBtns = $$('#hg-tones [data-tone]'), toneCode = $('#hg-tone-code'), pick = $('#hg-pick');
  const finBtns = $$('#hg-finish [data-finish]'), finCode = $('#hg-finish-code');
  let toneWord = 'Platino';
  const setTone = (tone, w, btn) => {
    avatar.update({ tone }); toneWord = w;
    toneBtns.forEach(b => { const on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', String(on)); });
    pick?.parentElement.classList.toggle('is-on', !btn);
    if (toneCode) toneCode.textContent = tone;
    if (AV.step?.dataset.step === 'tono') { setWord(w); document.dispatchEvent(new CustomEvent('av:word', { detail: { word: w } })); }
  };
  toneBtns.forEach(b => b.addEventListener('click', () => setTone(b.dataset.tone, b.dataset.word, b)));
  pick?.addEventListener('input', () => setTone(pick.value, 'Tu color', null));
  finBtns.forEach(b => b.addEventListener('click', () => { avatar.update({ finish: b.dataset.finish }); mark(finBtns, x => x === b); if (finCode) finCode.textContent = b.dataset.finish; }));

  /* ---------- Gotas ---------- */
  const dropsIn = $('#hg-drops'), dropsOut = $('#hg-drops-out'), dropsCode = $('#hg-drops-code'), speedIn = $('#hg-speed'), speedOut = $('#hg-speed-out');
  dropsIn?.addEventListener('input', () => { avatar.update({ drops: +dropsIn.value }); dropsOut.textContent = dropsIn.value; if (dropsCode) dropsCode.textContent = dropsIn.value; });
  speedIn?.addEventListener('input', () => { avatar.update({ speed: +speedIn.value }); speedOut.textContent = (+speedIn.value).toFixed(2).replace(/\.?0+$/, '') + '×'; });
  $('#hg-splash')?.addEventListener('click', () => { avatar.pulse(1.4); if (avatar.options.face) avatar.express('sorpresa', 800); });

  /* ---------- Situaciones ---------- */
  const siCode = $('#hg-si-code'), offBtn = $('#hg-situations [data-si="offline"]');
  $$('#hg-situations [data-si]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.si;
    if (k === 'offline') { avatar.setOffline(!avatar.offline); if (siCode) siCode.textContent = 'setOffline'; return; }
    if (avatar.offline) avatar.setOffline(false);
    if (k === 'appear') avatar.appear();
    if (k === 'sleep') avatar.sleep();
    if (k === 'fail') { avatar.fail(); setTimeout(() => { if (AV.step?.dataset.step === 'situaciones' && avatar.getState() === 'error') avatar.setState('idle'); }, 2600); }
    if (k === 'succeed') avatar.succeed();
    if (siCode) siCode.textContent = k;
  }));
  avatar.on('offline', () => offBtn?.setAttribute('aria-pressed', 'true'));
  avatar.on('online', () => offBtn?.setAttribute('aria-pressed', 'false'));

  /* ---------- Tamaño ---------- */
  const sizeBtns = $$('#hg-sizes [data-size]'), sizeCode = $('#hg-size-code');
  const setSize = f => {
    el.style.setProperty('--hg-inset', ((1 - f) / 2 * 100).toFixed(2) + '%');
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
    if (id === 'metal') return WORDS[own];
    if (id === 'tono') return toneWord;
    return s.dataset.word;
  };
  const setWord = text => { if (!window.EUImotion && word) word.textContent = text; };
  // Al salir de un paso, lo que se probó en él vuelve a su sitio
  const leave = id => {
    if (id === 'estados' && avatar.microphoneOn) { avatar.stopMicrophone(); micBtn?.setAttribute('aria-pressed', 'false'); }
    if (id === 'metal') { run++; }
    if (id === 'situaciones') { if (avatar.offline) avatar.setOffline(false); avatar.wake(); }
    if (id === 'tamano') setSize(1);
    if (id === 'gotas') { avatar.update({ speed: 1 }); if (speedIn) { speedIn.value = 1; speedOut.textContent = '1×'; } }
  };
  const go = s => {
    if (AV.step === s) return;
    const prev = AV.step?.dataset.step;
    if (prev) leave(prev);
    AV.step = s;
    const id = s ? s.dataset.step : null;
    let state = s ? s.dataset.state : 'idle';
    if (id === 'estados') state = picked;
    if (id === 'metal') state = own === 'success' ? 'writing' : own;
    // la música sigue sonando al bajar; mientras suena, en los pasos tranquilos baila
    if (avatar.audio && !avatar.microphoneOn && (state === 'idle' || state === 'speaking')) state = 'music';
    railLinks.forEach(a => a.dataset.step === id ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
    scene.classList.toggle('is-story', !!s);
    steps.forEach(x => x.classList.toggle('is-active', x === s));
    AV.state = state; avatar.setState(state);
    const text = s ? wordOf(s) : 'Mercurio';
    setWord(text);
    document.dispatchEvent(new CustomEvent('av:step', { detail: { id, state, word: text } }));
  };
  // En «Estados» y «Metal líquido» la palabra de detrás sigue al estado elegido
  avatar.on('state', ({ state }) => {
    const id = AV.step?.dataset.step;
    if (!(id === 'estados' || id === 'metal') || !WORDS[state]) return;
    setWord(WORDS[state]); document.dispatchEvent(new CustomEvent('av:word', { detail: { word: WORDS[state] } }));
  });
  const hero = $('.av-hero', scene);
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) go(e.target === hero ? null : e.target);
  }, { rootMargin: '-50% 0px -50% 0px' });
  [hero, ...steps].forEach(s => io.observe(s));

  /* ---------- La isla: al dejar la escena, Mercurio sube arriba al centro ---------- */
  const isl = $('#av-island');
  if (isl) {
    const enBarra = () => matchMedia('(max-width:900px)').matches;
    const mini = M.get($('#hg-isl-av')) || M.mount($('#hg-isl-av'))[0];
    const sync = () => mini.update({ sensitivity: avatar.options.sensitivity, tone: avatar.options.tone, finish: avatar.options.finish, intensity: avatar.options.intensity, blend: avatar.options.blend });
    avatar.on('update', sync); sync();
    avatar.on('state', ({ state }) => mini.setState(state));
    avatar.on('progress', ({ progress }) => mini.setProgress(progress));
    avatar.on('offline', () => mini.setOffline(true));
    avatar.on('online', () => mini.setOffline(false));
    // Con música, la isla la muestra (pausa y cierre) y el Mercurio pequeño sigue el mismo sonido
    const live = () => !!avatar.audio && !avatar.microphoneOn;
    const pp = $('#av-isl-pp');
    const follow = () => { try { live() && avatar.audio.node ? mini.connect(avatar.audio.node) : mini.disconnect(); } catch (e) {} };
    const hook = () => { const a = avatar.audio?.element; if (a && !a.__isl) { a.__isl = 1; a.addEventListener('play', () => shown && paint()); a.addEventListener('pause', () => shown && paint()); } };
    avatar.on('audio', () => { follow(); hook(); if (shown) paint(); });
    avatar.on('audio-end', () => { if (!avatar.audio) mini.disconnect(); if (shown) paint(); });
    pp?.addEventListener('click', () => { const a = avatar.audio?.element; if (!a) return; a.paused ? a.play() : a.pause(); });
    const t = $('#av-isl-title'), sub = $('#av-isl-sub'), goBtn = $('#hg-isl-go');
    let shown = false, dismissed = false, islBusy = false;
    const hdr = document.querySelector('header.top');
    const alinear = () => { if (!hdr) return; const r = hdr.getBoundingClientRect(), top0 = enBarra() ? 10 : 14; isl.style.setProperty('--isl-top', Math.round((r.top < 0 ? top0 : r.top) + r.height - (enBarra() ? 1 : 0)) + 'px'); };
    addEventListener('resize', alinear);
    const paint = () => {
      const music = live(), a = music ? avatar.audio.element : null, playing = music && (!a || !a.paused);
      const st = avatar.getState();
      t.textContent = islBusy ? 'Buscando' : music ? (auName || 'Música') : 'Mercurio';
      sub.textContent = islBusy ? (st === 'success' ? 'Listo' : 'Recorriendo lo que estás leyendo') : music ? (playing ? 'Siguiendo la música' : 'En pausa') : 'Te acompaño mientras lees';
      isl.classList.toggle('is-music', music); isl.classList.toggle('is-paused', music && !playing);
      if (pp) { pp.hidden = !a; pp.setAttribute('aria-label', playing ? 'Pausar' : 'Reanudar'); pp.innerHTML = playing ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'; }
      goBtn.disabled = islBusy; goBtn.hidden = music && !islBusy;
    };
    const show = on => {
      on = on && !dismissed;
      if (on === shown) return;
      shown = on; alinear(); isl.classList.toggle('is-on', on); isl.setAttribute('aria-hidden', String(!on));
      document.body.classList.toggle('av-isl-on', on);
      if (on) paint();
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
    // Desde la isla: busca en lo que estás leyendo (las gotas salen a explorar) y marca lo que encontró
    const onScreen = () => $$('.av-after .sec-head h2, .av-after .row, .av-after .step')
      .filter(x => { const r = x.getBoundingClientRect(); return r.top > 90 && r.bottom < innerHeight - 20 && r.width > 0; });
    goBtn.addEventListener('click', async () => {
      if (islBusy) return;
      islBusy = true; const back = avatar.getState();
      avatar.setState('searching'); paint();
      const found = onScreen();
      for (const x of found) { x.classList.add('hg-found'); await wait(260); }
      await wait(500);
      avatar.succeed(1400, back === 'music' && avatar.audio ? 'music' : 'idle'); paint();
      setTimeout(() => found.forEach(x => x.classList.remove('hg-found')), 1600);
      await wait(1500); islBusy = false; paint();
    });
    $('#av-isl-stop').addEventListener('click', () => { if (live()) { auStop(); auMsg(''); avatar.setState('idle'); paint(); } else { dismissed = true; show(false); } });
    $('#av-isl-back').addEventListener('click', () => $(live() ? '#musica' : '#reposo').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  /* ---------- Claro y oscuro: el botón del sitio, con un círculo que se abre desde el interruptor ---------- */
  const sw = $('#av-theme');
  const label = () => {
    const dark = html.dataset.theme === 'dark';
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = dark ? '#0e0e22' : '#f4f3f6';
    if (sw) sw.querySelector('span').textContent = dark ? 'Ver en claro' : 'Ver en oscuro';
    if (AV.step?.dataset.step === 'tema') { setWord(themeWord()); document.dispatchEvent(new CustomEvent('av:word', { detail: { word: themeWord() } })); }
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
