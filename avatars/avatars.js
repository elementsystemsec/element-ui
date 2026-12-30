/* ELEMENT AVATARS · portada: el catálogo (desde registry.js) y la escena de Bismuto.
 * La escena funciona sin GSAP: cada paso cambia el estado al cruzar el centro de la pantalla.
 * avatars-motion.js (con GSAP) le pone el movimiento encima y escucha el evento «av:step».
 * El sonido solo se enciende al tocar su botón; Pregúntale usa el modo enfoque del componente (avatar.focus). */
(() => {
  'use strict';
  const R = window.EUI || { components: [] };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pad = n => String(n).padStart(2, '0');
  const kb = n => (n / 1024).toFixed(1).replace('.0', '') + ' kB';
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

  const scene = $('#escena'), el = $('#av-orb'), B = window.ElementUI?.Bismuto;
  if (!scene || !el || !B) return;
  const avatar = B.get(el) || B.mount(el)[0];
  const word = $('#av-word'), steps = $$('.av-step', scene), railLinks = $$('.av-rail a', scene);
  const AV = window.AV = { avatar, step: null, state: avatar.getState(), audio: null };

  /* ---------- Música: pista de prueba, una canción tuya o compartir el audio (solo al tocar sus botones) ---------- */
  const srcBtns = $$('[data-src]', scene), fileIn = $('#av-file'), srcNote = $('#av-src-note');
  const canShare = !!navigator.mediaDevices?.getDisplayMedia && !matchMedia('(pointer: coarse)').matches;
  const shareBtn = srcBtns.find(b => b.dataset.src === 'share');
  if (shareBtn && !canShare) shareBtn.hidden = true;       // en el celular no se puede compartir audio
  let stream = null, demoUrl = null, songUrl = null;
  const mark = id => srcBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.src === id)));
  // La música sigue sonando aunque bajes: solo se apaga con su botón o con el de la isla
  const music = on => { document.dispatchEvent(new CustomEvent('av:music', { detail: { on, title: AV.track } })); refresh(); };
  const stopAudio = () => {
    const was = live();
    avatar.disconnect();
    AV.audio?.pause();
    stream?.getTracks().forEach(t => t.stop()); stream = null;
    mark(null); AV.track = null;
    if (was) music(false);
  };
  const playUrl = (url, id, title) => {
    AV.audio ||= Object.assign(new Audio(), { loop: true });
    if (AV.audio.src !== url) AV.audio.src = url;
    try { avatar.connect(AV.audio); } catch (e) {}
    AV.audio.currentTime = 0; AV.audio.play().catch(() => {});
    mark(id); AV.track = title; music(true);
  };
  srcBtns.forEach(b => b.addEventListener('click', async () => {
    const id = b.dataset.src, on = b.getAttribute('aria-pressed') === 'true';
    if (srcNote) srcNote.textContent = '';
    stopAudio();
    if (on) return;
    if (id === 'demo' && window.crearPistaDemo) playUrl(demoUrl ||= crearPistaDemo(), 'demo', 'Pista de prueba');
    else if (id === 'file') fileIn?.click();
    else if (id === 'share') {
      try {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, systemAudio: 'include', selfBrowserSurface: 'exclude' });
      } catch (e) { stream = null; if (srcNote) srcNote.textContent = e?.name === 'NotAllowedError' ? 'No se compartió nada.' : 'Este navegador no deja compartir el audio. Prueba en Chrome o Edge.'; return; }
      stream.getVideoTracks().forEach(t => { t.stop(); stream.removeTrack(t); });     // solo el audio
      if (!stream.getAudioTracks().length) { stream = null; if (srcNote) srcNote.textContent = 'No llegó audio: elige una pestaña con «Compartir audio de la pestaña» o «Toda la pantalla» con el audio del sistema.'; return; }
      avatar.connect(stream); mark('share'); AV.track = 'Audio compartido'; music(true);
      stream.getAudioTracks().forEach(t => { t.onended = () => { stopAudio(); }; });
    }
  }));
  fileIn?.addEventListener('change', () => {
    const f = fileIn.files[0]; fileIn.value = '';
    if (!f) return;
    if (songUrl) URL.revokeObjectURL(songUrl);
    songUrl = URL.createObjectURL(f);
    const name = f.name.replace(/\.[^.]+$/, '');
    playUrl(songUrl, 'file', name);
    if (srcNote) srcNote.textContent = 'Sonando: ' + name;
  });
  const live = () => srcBtns.some(b => b.getAttribute('aria-pressed') === 'true') || !!AV.dock?.on;
  // Música de la barra «Música para probar» (music-cover.js): conectada y si está sonando o en pausa
  document.addEventListener('av:dock', e => { AV.dock = e.detail; refresh(); });

  /* ---------- Pregúntale: el modo enfoque de la app (vidrio empañado) ---------- */
  const ANSWERS = [
    'Soy Bismuto, un avatar para asistentes de IA. Escucho, pienso, hablo y bailo con la música, en cualquier página.',
    'Con dos archivos y un atributo, data-element-bismuto. Después cambias mi estado desde tu JavaScript.',
    'Los que quieras. Baja un poco más y elige el mío con el selector de color.'
  ];
  const answer = $('#av-answer'), voice = $('#av-voice'), chips = $$('.av-chip[data-q]', scene);
  let asking = 0;
  const cancelAsk = () => { asking++; try { speechSynthesis.cancel(); } catch (e) {} chips.forEach(c => c.removeAttribute('aria-pressed')); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  chips.forEach(chip => chip.addEventListener('click', async () => {
    cancelAsk(); const id = asking;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    const text = ANSWERS[+chip.dataset.q], words = text.split(' ');
    answer.textContent = ''; answer.classList.add('is-on');
    avatar.setState('thinking');                       // piensa mientras «espera al modelo»
    await wait(1300); if (id !== asking) return;
    // Habla: con la voz del navegador si se puede; si no, el pulso de voz del avatar
    // (then: 'speaking': si la voz termina o falla antes, sigue hablando hasta que acabe el texto)
    avatar.setState('speaking');
    let spoken = null;
    if (voice?.checked && 'speechSynthesis' in window) spoken = avatar.say(text, { lang: 'es', then: 'speaking' }).catch(() => null);
    const per = 330;                                     // las palabras aparecen al ritmo de una voz
    for (let i = 0; i < words.length; i++) { if (id !== asking) return; answer.textContent = words.slice(0, i + 1).join(' '); await wait(per); }
    if (spoken) await Promise.race([spoken, wait(6000)]);
    if (id !== asking) return;
    avatar.setState(stateOf(AV.step) === 'equalizer' ? 'equalizer' : 'listening');   // con música, vuelve a seguir el ritmo (como en la app)
    chips.forEach(c => c.removeAttribute('aria-pressed'));
  }));

  /* ---------- Lo que eliges en la portada se guarda en este navegador (color, estilo, cristal y tamaño) ---------- */
  const SAVE_KEY = 'eui-bismuto-portada-2';
  const saved = (() => { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { return {}; } })();
  const save = (k, v) => { saved[k] = v; try { localStorage.setItem(SAVE_KEY, JSON.stringify(saved)); } catch (e) {} };

  /* ---------- Tu color: muestras y selector ---------- */
  const tintOut = $('#av-tint'), swatches = $$('.av-sw[data-tint]', scene), pick = $('#av-pick');
  const setTint = c => {
    avatar.update({ tint: c || null }); save('tint', c || null);
    if (tintOut) tintOut.textContent = c || 'none';
    swatches.forEach(b => b.setAttribute('aria-checked', String((b.dataset.tint || '') === (c || ''))));
    pick?.closest('.av-sw')?.classList.toggle('is-on', !!c && !swatches.some(b => b.dataset.tint === c));
    document.dispatchEvent(new CustomEvent('av:tint', { detail: { tint: c || null } }));
  };
  swatches.forEach(b => b.addEventListener('click', () => setTint(b.dataset.tint)));

  /* Estilo: teseracto con paneles, solo líneas o líneas de color (de la primera versión) */
  const tsBtns = $$('#av-tstyle [data-ts]', scene), styleCode = $('#av-style-code');
  const tlBox = $('#av-tlines', scene), tlBtns = $$('#av-tlines [data-tl]', scene);
  let tStyle = 'lines', tLines = 'front';
  const paintStyle = () => {
    tsBtns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.ts === tStyle)));
    tlBtns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.tl === tLines)));
    if (tlBox) tlBox.hidden = tStyle === 'panels';      // delante o detrás solo aplica a las líneas
    if (styleCode) styleCode.innerHTML = `data-bismuto-tesseract-style="<b>${tStyle}</b>"` + (tStyle !== 'panels' && tLines === 'behind' ? '<br>data-bismuto-tesseract-lines="<b>behind</b>"' : '');
  };
  const setStyle = t => { tStyle = t; avatar.update({ tesseractStyle: t }); save('tesseractStyle', t); paintStyle(); };
  const setLines = l => { tLines = l; avatar.update({ tesseractLines: l }); save('tesseractLines', l); paintStyle(); };
  tsBtns.forEach(b => b.addEventListener('click', () => setStyle(b.dataset.ts)));
  tlBtns.forEach(b => b.addEventListener('click', () => setLines(b.dataset.tl)));
  pick?.addEventListener('input', () => setTint(pick.value));
  if (saved.tint) { if (pick && !swatches.some(b => b.dataset.tint === saved.tint)) pick.value = saved.tint; setTint(saved.tint); }
  if (saved.tesseractLines === 'behind') setLines('behind');
  if (saved.tesseractStyle && saved.tesseractStyle !== 'lines') setStyle(saved.tesseractStyle);
  paintStyle();

  /* ---------- Música sin sonido: un ritmo de muestra a 112 bpm mientras no haya audio real ---------- */
  let t0 = 0, raf = 0;
  const groove = now => {
    raf = requestAnimationFrame(groove);
    if (live() || avatar.getState() !== 'equalizer') return;
    const t = (now - t0) / 1000, ph = (t * 112 / 60) % 1, bar = Math.floor(t * 112 / 60) % 4;
    const kick = Math.exp(-ph * 9), hat = Math.exp(-((ph + .5) % 1) * 22), snare = bar % 2 ? Math.exp(-((ph + .5) % 1) * 12) : 0;
    avatar.setSignal({
      levels: Array.from({ length: 24 }, (_, i) => Math.min(1, (i < 6 ? kick * .6 : i > 17 ? hat * .5 : .26 + snare * .35 + .16 * Math.sin(t * 2.2 + i)) + .04)),
      bass: kick * .85, beat: ph < .05 ? 1 : 0
    });
  };
  const grooveOn = on => { if (on && !raf) { t0 = performance.now(); raf = requestAnimationFrame(groove); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };

  /* ---------- Pasos: el que cruza el centro de la pantalla manda ---------- */
  const themeWord = () => html.dataset.theme === 'dark' ? 'Oscuro' : 'Claro';
  const wordOf = s => s.dataset.step === 'tema' ? themeWord() : s.dataset.word;
  const setWord = text => { if (!window.EUImotion && word) word.textContent = text; };
  const stateOf = s => { const id = s ? s.dataset.step : null, base = s ? s.dataset.state : 'speaking'; return live() && id !== 'pregunta' ? (AV.dock?.on && AV.dock.paused ? 'listening' : 'equalizer') : base; };
  function refresh() {
    const state = stateOf(AV.step);
    if (avatar.getState() !== 'thinking' && (AV.step?.dataset.step !== 'pregunta' || !live())) { AV.state = state; avatar.setState(state); }
    grooveOn(state === 'equalizer' && !live());
  }
  const go = s => {
    if (AV.step === s) return;
    AV.step = s;
    const id = s ? s.dataset.step : null, state = stateOf(s);
    railLinks.forEach(a => a.dataset.step === id ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
    scene.classList.toggle('is-story', !!s);
    steps.forEach(x => x.classList.toggle('is-active', x === s));   // en pantallas chicas solo se ve la nota del paso actual
    // El vidrio empañado solo vive en Pregúntale; la música sigue
    if (id === 'pregunta') { const w = el.getBoundingClientRect().width; avatar.focus(true, { radius: w * .22, speakingRadius: w * .34, feather: w * .12 }); }
    else { avatar.focus(false); cancelAsk(); answer?.classList.remove('is-on'); }
    AV.state = state; avatar.setState(state);
    grooveOn(state === 'equalizer' && !live());
    const text = s ? wordOf(s) : 'Bismuto';
    setWord(text);
    document.dispatchEvent(new CustomEvent('av:step', { detail: { id, state, word: text } }));
  };
  const hero = $('.av-hero', scene);
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) go(e.target === hero ? null : e.target);
  }, { rootMargin: '-50% 0px -50% 0px' });
  [hero, ...steps].forEach(s => io.observe(s));

  // Fuera de la escena el avatar descansa (no dibuja)
  // (la música no se apaga: el análisis del audio sigue y alimenta a la isla)
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { avatar.resume(); if (avatar.getState() === 'equalizer' && !live()) grooveOn(true); }
    else { avatar.pause(); grooveOn(false); avatar.focus(false); }
  }).observe(scene);

  /* ---------- La isla: cuando dejas atrás la escena, Bismuto sube arriba al centro (como una Dynamic Island) ---------- */
  const isl = $('#av-island');
  if (isl) {
    const enBarra = () => matchMedia('(max-width:900px)').matches;
    const mini = B.create($('#av-island .av-isl-av'), { state: 'listening', theme: 'auto', glass: { enabled: false }, pointer: false, scale: 1.2, preset: 'energico', visual: { intensity: 1.3 } });
    mini.pause();
    avatar.on('signal', p => mini.setSignal(p));                       // sigue el mismo audio que analiza Bismuto
    document.addEventListener('av:tint', e => mini.update({ tint: e.detail.tint }));
    document.addEventListener('av:size', e => mini.update(e.detail));
    const t = $('#av-isl-title'), sub = $('#av-isl-sub'), pp = $('#av-isl-pp');
    let shown = false, dismissed = false;
    const hdr = document.querySelector('header.top');
    const alinear = () => { if (!hdr) return; const r = hdr.getBoundingClientRect(), top0 = enBarra() ? 10 : 14; isl.style.setProperty('--isl-top', Math.round((r.top < 0 ? top0 : r.top) + r.height - (enBarra() ? 1 : 0)) + 'px'); };
    addEventListener('resize', alinear);
    const paint = () => {
      const on = live(), playing = on && (stream || (AV.audio && !AV.audio.paused));
      isl.classList.toggle('is-music', on);
      isl.classList.toggle('is-paused', on && !playing);
      t.textContent = on ? AV.track || 'Música' : 'Bismuto';
      sub.textContent = on ? (playing ? 'Sonando' : 'En pausa') : 'Te acompaño mientras lees';
      pp.hidden = !on || !!stream;
      pp.setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir');
      pp.innerHTML = playing ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
      mini.setState(playing ? 'equalizer' : 'listening');
    };
    const show = on => {
      on = on && !dismissed;
      if (on === shown) return;
      shown = on; alinear(); isl.classList.toggle('is-on', on); isl.setAttribute('aria-hidden', String(!on));
      document.body.classList.toggle('av-isl-on', on);
      on ? (paint(), mini.resume()) : mini.pause();
      scene.classList.toggle('is-docked', on);
      document.dispatchEvent(new CustomEvent('av:island', { detail: { on } }));
    };
    // Aparece cuando la zona final de la escena llega arriba; se va al volver
    const zone = $('.av-dock-zone');
    new IntersectionObserver(([e]) => {
      const past = !e.isIntersecting && e.boundingClientRect.top < 0;
      const passing = e.isIntersecting && e.boundingClientRect.top < innerHeight * .3;
      if (!past && !passing) dismissed = false;
      scene.classList.toggle('is-docked', past || passing);
      show(past || passing);
    }, { threshold: [0, .25, .5, .75, 1] }).observe(zone);
    addEventListener('scroll', () => { if (shown || zone.getBoundingClientRect().top < innerHeight * .3) show(zone.getBoundingClientRect().top < innerHeight * .3); }, { passive: true });
    document.addEventListener('av:music', paint);
    AV.audio?.addEventListener?.('play', paint);
    const hook = () => { if (AV.audio && !AV.audio.__isl) { AV.audio.__isl = 1; AV.audio.addEventListener('play', paint); AV.audio.addEventListener('pause', paint); } };
    document.addEventListener('av:music', hook);
    pp.addEventListener('click', () => { if (!AV.audio) return; AV.audio.paused ? AV.audio.play().catch(() => {}) : AV.audio.pause(); });
    $('#av-isl-stop').addEventListener('click', () => { if (live()) stopAudio(); else { dismissed = true; show(false); } paint(); });
    $('#av-isl-back').addEventListener('click', () => { const target = live() ? $('#musica') : $('#reposo'); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }

  /* ---------- Cristal: la máscara de vidrio y la viñeta se ajustan o se quitan en vivo ---------- */
  const gBox = $('#av-glass'), gCode = $('#av-glass-code');
  if (gBox) {
    // DEF: los valores por defecto del motor; APP: los del widget de la app (botón «Como en la app»)
    const DEF = { enabled: true, mask: true, radius: 24, blur: 44, alpha: 11, fade: true, mode: 'auto' }, APP = { ...DEF, radius: 55, blur: 14, alpha: 34 }, G = { ...DEF, ...(saved.glass || {}) };
    const paintGlass = () => {
      avatar.update({ glass: { ...G } }); save('glass', { ...G });
      gBox.querySelectorAll('[data-g]').forEach(i => { if (i.type === 'checkbox') i.checked = G[i.dataset.g]; else i.value = G[i.dataset.g]; });
      gBox.querySelectorAll('[data-o]').forEach(o => { o.textContent = G[o.dataset.o] + o.dataset.u; });
      gBox.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === G.mode)));
      gBox.classList.toggle('is-off', !G.enabled);
      // El código: los atributos que cambian respecto a la app
      const a = [];
      if (!G.enabled) a.push('data-bismuto-glass="<b>false</b>"');
      else {
        if (G.mode !== 'auto') a.push(`data-bismuto-glass="<b>${G.mode}</b>"`);
        if (G.radius !== DEF.radius) a.push(`data-bismuto-glass-radius="<b>${G.radius}</b>"`);
        if (G.blur !== DEF.blur) a.push(`data-bismuto-glass-blur="<b>${G.blur}</b>"`);
        if (G.alpha !== DEF.alpha) a.push(`data-bismuto-glass-alpha="<b>${G.alpha}</b>"`);
        if (!G.fade) a.push('data-bismuto-glass-fade="<b>false</b>"');
      }
      gCode.innerHTML = a.length ? a.join('<br>') : 'data-bismuto-glass="<b>auto</b>"  <span>(por defecto)</span>';
    };
    gBox.addEventListener('input', e => { const i = e.target.closest('[data-g]'); if (!i) return; G[i.dataset.g] = i.type === 'checkbox' ? i.checked : +i.value; paintGlass(); });
    gBox.addEventListener('click', e => {
      const m = e.target.closest('[data-mode]'), r = e.target.closest('[data-reset]'), pv = e.target.closest('[data-preview]');
      if (m) { G.mode = m.dataset.mode; paintGlass(); }
      if (r) { Object.assign(G, APP); paintGlass(); }
      // Ver cómo se abre el iris: Escucha (abierto a medias) o Habla (abierto del todo)
      if (pv) { gBox.querySelectorAll('[data-preview]').forEach(b => b.setAttribute('aria-pressed', String(b === pv))); avatar.setState(pv.dataset.preview); AV.state = pv.dataset.preview; }
    });
    // Al volver al paso, empieza escuchando
    document.addEventListener('av:step', e => { if (e.detail.id === 'cristal') gBox.querySelectorAll('[data-preview]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.preview === 'listening'))); });
    paintGlass();
  }

  /* ---------- Tamaño: núcleo y teseracto por separado ---------- */
  const sBox = $('#av-size'), sCode = $('#av-size-code');
  if (sBox) {
    // Sin rostro se ajusta size; con rostro, faceSize (el núcleo más grande y el teseracto más chico para los ojos)
    const SDEF = { core: 1.15, tesseract: 1 }, FDEF = { core: 1.75, tesseract: 0.75 }, S = { ...SDEF, ...(saved.size || {}) }, F = { ...FDEF, ...(saved.faceSize || {}) };
    let faceOn = false;
    const paintSize = () => {
      const C = faceOn ? F : S, D = faceOn ? FDEF : SDEF, pre = faceOn ? 'data-bismuto-face-' : 'data-bismuto-';
      avatar.update({ size: { ...S }, faceSize: { ...F } }); save('size', { ...S }); save('faceSize', { ...F });
      document.dispatchEvent(new CustomEvent('av:size', { detail: { size: { ...S }, faceSize: { ...F } } }));
      sBox.querySelectorAll('[data-s]').forEach(i => { i.value = C[i.dataset.s]; });
      sBox.querySelectorAll('[data-so]').forEach(o => { o.textContent = (+C[o.dataset.so].toFixed(2)) + '×'; });
      const a = [`${pre}core-size="<b>${+C.core.toFixed(2)}</b>"`];
      if (faceOn || C.tesseract !== D.tesseract) a.push(`${pre}tesseract-size="<b>${+C.tesseract.toFixed(2)}</b>"`);
      sCode.innerHTML = a.join('<br>');
    };
    sBox.addEventListener('input', e => { const i = e.target.closest('[data-s]'); if (!i) return; (faceOn ? F : S)[i.dataset.s] = +i.value; paintSize(); });
    sBox.querySelector('[data-size-reset]').addEventListener('click', () => { Object.assign(faceOn ? F : S, faceOn ? FDEF : SDEF); paintSize(); });
    document.addEventListener('av:face', e => { faceOn = !!e.detail.on; paintSize(); });
    paintSize();
  }

  /* ---------- Claro y oscuro: el mismo botón del sitio, con un círculo que se abre desde el interruptor ---------- */
  const sw = $('#av-theme');
  // En oscuro el avatar sube su intensidad para despegarse del fondo; en claro queda como la app
  const tone = () => {
    const dark = html.dataset.theme === 'dark';
    avatar.update({ visual: { intensity: dark ? 1.4 : 1, outer: dark ? 1.4 : 1 } });
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = dark ? '#0e0e22' : '#f4f3f6';
  };
  const label = () => {
    tone();
    const dark = html.dataset.theme === 'dark';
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


/* ---------- Teléfono: indicador de avance del recorrido ---------- */
(() => {
  const prog = document.getElementById('av-prog'); if (!prog) return;
  const steps = Array.from(document.querySelectorAll('#escena .av-step')), bar = document.getElementById('av-prog-bar');
  const iEl = document.getElementById('av-prog-i'), tEl = document.getElementById('av-prog-t');
  prog.querySelector('.av-prog-n span').textContent = '/' + String(steps.length).padStart(2, '0');
  steps.forEach((s, i) => {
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
    const name = steps[cur].querySelector('h2')?.firstChild?.textContent.trim() || steps[cur].dataset.word;
    if (tEl.textContent !== name) tEl.textContent = name;
    segs.forEach((b, i) => b.toggleAttribute('aria-current', i === cur));
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  addEventListener('resize', paint); paint();

})();
