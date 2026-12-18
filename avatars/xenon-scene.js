/* ELEMENT AVATARS · portada de Xenón: el catálogo (desde registry.js) y la escena de Xenón.
 * Igual que la de Bismuto: funciona sin GSAP (cada paso cambia el estado al cruzar el centro de la pantalla)
 * e xenon-motion.js le pone el movimiento encima escuchando «av:step».
 * Los subagentes trabajan sobre la página de prueba del paso «Subagentes» y, desde la isla, sobre esta misma página. */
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

  const scene = $('#escena'), el = $('#av-orb'), I = window.ElementUI?.Xenon;
  if (!scene || !el || !I) return;
  const avatar = I.get(el) || I.mount(el)[0];
  const word = $('#av-word'), steps = $$('.av-step', scene), railLinks = $$('.av-rail a', scene);
  const AV = window.AV = { avatar, step: null, state: avatar.getState(), xenon: true };
  const NAMES = { coral: 'Coral', azul: 'Azul', verde: 'Verde', violeta: 'Violeta', ambar: 'Ámbar', turquesa: 'Turquesa', rosa: 'Rosa' };
  const rgbOf = c => `rgb(${(c || [200, 200, 200]).map(Math.round).join(',')})`;
  const mark = (btns, test) => btns.forEach(b => b.setAttribute('aria-pressed', String(test(b))));

  /* ---------- Lo que los subagentes cambian en la página ---------- */
  avatar.targets = '#xe-page .xe-blk';
  avatar.on('task-start', ({ target }) => target?.classList?.add('is-busy'));
  avatar.on('task', ({ target, agent }) => {
    if (!(target instanceof Element)) return;
    target.classList.remove('is-busy', 'is-failed');
    target.style.setProperty('--ed', rgbOf(agent.color));
    if (target.classList.contains('xe-blk')) {
      target.classList.add('is-edited');
      target.querySelectorAll('i:not(.big)').forEach(i => { i.style.width = (35 + Math.round(Math.random() * 60)) + '%'; });
    } else {
      // Fuera de la escena (desde la isla): un subrayado de su color que se desvanece
      target.classList.add('xe-touched'); setTimeout(() => target.classList.remove('xe-touched'), 2600);
    }
  });
  avatar.on('task-error', ({ target }) => {
    if (!(target instanceof Element)) return;
    target.classList.remove('is-busy'); target.classList.add('is-failed');
    setTimeout(() => target.classList.remove('is-failed'), 2800);
  });

  /* ---------- Estados: el orbe dice qué hace ---------- */
  const stBtns = $$('#xe-states [data-st]'), stCode = $('#xe-state-code');
  let picked = 'listening';
  const showState = s => { mark(stBtns, b => b.dataset.st === s); if (stCode) stCode.textContent = s; };
  stBtns.forEach(b => b.addEventListener('click', () => { picked = b.dataset.st; avatar.setState(picked); AV.state = picked; showState(picked); }));
  const micBtn = $('#xe-mic'), micNote = $('#xe-mic-note');
  micBtn?.addEventListener('click', async () => {
    if (avatar.microphoneOn) { avatar.stopMicrophone(); micBtn.setAttribute('aria-pressed', 'false'); return; }
    try {
      await avatar.useMicrophone(); micBtn.setAttribute('aria-pressed', 'true');
      picked = 'listening'; avatar.setState('listening'); showState('listening');
      if (micNote) micNote.textContent = 'Habla: las ondas siguen tu voz.';
    } catch (e) { if (micNote) micNote.textContent = 'El navegador no dejó usar el micrófono.'; }
  });

  /* ---------- Audio: una pista, tu archivo o lo que suena en otra pestaña ---------- */
  const auBtns = $$('[data-au]'), rangeBtns = $$('#xe-range [data-range]'), auNote = $('#xe-au-note'), auCode = $('#xe-au-code');
  let auSrc = null, range = 'musica', demoUrl = null, auName = '';
  const auMsg = t => { if (auNote) auNote.textContent = t || ''; };
  const auPaint = () => { mark(auBtns, b => b.dataset.au === auSrc); mark(rangeBtns, b => b.dataset.range === range); };
  const auStop = () => { const a = avatar.audio; if (a?.element) a.element.pause(); avatar.disconnect(); auSrc = null; auPaint(); if (avatar.getState() === 'listening') avatar.setState('idle'); };
  const canShareAudio = !!navigator.mediaDevices?.getDisplayMedia && !matchMedia('(pointer: coarse)').matches;
  if (!canShareAudio) $('[data-au="share"]')?.setAttribute('hidden', '');
  async function auStart(src, file){
    if (auSrc === src && !file){ auStop(); auMsg(''); return; }
    auStop(); auMsg('');
    try {
      if (src === 'demo'){
        demoUrl ||= window.crearPistaDemo ? crearPistaDemo() : null;
        if (!demoUrl) throw new Error('No se pudo generar la pista.');
        avatar.playAudio(demoUrl, { range, loop: true }); auName = 'Pista de prueba';
        if (auCode) auCode.innerHTML = `avatar.<b>playAudio</b>(url${range === 'voz' ? ", { range: 'voz' }" : ''})`;
      } else if (src === 'file'){
        avatar.playAudio(file, { range }); auName = file.name.replace(/\.[^.]+$/, '');
        auMsg(`Sonando: ${file.name}`);
        if (auCode) auCode.innerHTML = `avatar.<b>playAudio</b>(archivo${range === 'voz' ? ", { range: 'voz' }" : ''})`;
      } else if (src === 'share'){
        auMsg('Elige una pestaña y deja activado «Compartir audio de la pestaña».');
        await avatar.shareAudio({ range }); auName = 'Audio de otra pestaña';
        auMsg('Siguiendo lo que suena en la otra pestaña.');
        if (auCode) auCode.innerHTML = `await avatar.<b>shareAudio</b>({ range: '${range}' })`;
      }
      auSrc = src; auPaint();
      if (range === 'voz') avatar.setState('listening');
    } catch (e) {
      auSrc = null; auPaint();
      auMsg(e?.name === 'NotAllowedError' ? 'No se compartió nada. Vuelve a tocar y elige qué compartir.' : e.message);
    }
  }
  auBtns.forEach(b => b.addEventListener('click', () => b.dataset.au === 'file' && auSrc !== 'file' ? $('#xe-file').click() : auStart(b.dataset.au)));
  $('#xe-file')?.addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) auStart('file', f); });
  rangeBtns.forEach(b => b.addEventListener('click', () => {
    range = b.dataset.range; auPaint();
    if (!avatar.audio) return;
    avatar.setAudioRange(range);
    avatar.setState(range === 'voz' ? 'listening' : 'idle');
    if (auCode) auCode.innerHTML = `avatar.<b>setAudioRange</b>('${range}')`;
  }));
  avatar.on('audio-end', () => { if (auSrc){ auSrc = null; auPaint(); if (avatar.getState() === 'listening') avatar.setState('idle'); } });

  /* ---------- Construir: contenido real que levantan los subagentes ---------- */
  const buildBox = $('#xe-build'), buildNote = $('#xe-build-note'), buildCode = $('#xe-build-code'), buildBtns = $$('[data-build]');
  // la imagen lleva una marca de tiempo: así de verdad se descarga y los subagentes esperan su carga
  const CARD = () => `<div class="irb-head"><b>Aldea</b><span>Plan nocturno</span></div>
    <img src="examples/thumbs/orquestador.webp?v=${Date.now()}" alt="Vista del orquestador de Aldea">
    <div class="irb-card"><h3>Trabaja de noche</h3><p>Hasta las 2 a. m., con café de origen y salas libres.</p></div>
    <div class="irb-card"><h3>Seguro y cerca</h3><p>Recepción toda la noche y descuento en taxis.</p></div>
    <div class="irb-row"><span class="irb-price">$320.000 / mes</span><button type="button">Reservar</button></div>`;
  if (buildBox) buildBox.innerHTML = CARD();
  let building = false;
  async function* htmlStream(html){       // un stream de prueba: con tu modelo pasas su respuesta tal cual
    for (let i = 0; i < html.length; i += 24){ await new Promise(r => setTimeout(r, 45)); yield html.slice(i, i + 24); }
  }
  buildBtns.forEach(b => b.addEventListener('click', async () => {
    if (building || !buildBox) return;
    if (avatar.restricted){ buildNote.textContent = 'Sin créditos: recarga para construir.'; return; }
    building = true; mark(buildBtns, x => x === b); buildNote.textContent = '';
    const t0 = performance.now();
    let r;
    if (b.dataset.build === 'plan'){
      buildBox.innerHTML = CARD();
      buildCode.innerHTML = `await avatar.<b>build</b>('#tarjeta')`;
      r = await avatar.build(buildBox, { workers: 3, color: 'turquesa' });
    } else {
      buildBox.innerHTML = '';
      buildCode.innerHTML = `await avatar.<b>build</b>('#tarjeta', respuestaDelModelo)`;
      r = await avatar.build(buildBox, htmlStream(CARD()), { workers: 3, color: 'violeta' });
    }
    buildNote.textContent = `${r.built} bloques en ${(r.ms / 1000).toFixed(1)} s${r.skipped ? ` · ${r.skipped} al instante` : ''}.`;
    mark(buildBtns, () => false); building = false;
  }));

  /* ---------- Escanear: texto real en pantalla y las líneas de una foto ---------- */
  const scanImg = $('#xe-scan-img'), scanNote = $('#xe-scan-note'), scanCode = $('#xe-scan-code'), scanBtns = $$('[data-scan]');
  if (scanImg){   // un recibo dibujado en un canvas: una imagen de verdad, con píxeles que leer
    const c = document.createElement('canvas'); c.width = 380; c.height = 470; const g = c.getContext('2d');
    g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, 380, 470); g.fillStyle = '#26241f'; g.font = 'bold 20px Georgia'; g.fillText('ALDEA', 28, 50);
    g.font = '13px "Courier New", monospace';
    ['RECIBO 0041   12/11/2026', '', 'Plan nocturno    $320.000', 'Cafe x4           $24.000', 'Sala x2           $60.000', '', 'IVA 19%           $76.760', 'TOTAL            $480.760', '', 'Tarjeta ****1111'].forEach((t, i) => g.fillText(t, 28, 92 + i * 34));
    scanImg.src = c.toDataURL('image/png');
  }
  let scanning = false;
  scanBtns.forEach(b => b.addEventListener('click', async () => {
    if (scanning) return;
    if (avatar.restricted){ scanNote.textContent = 'Sin créditos: recarga para escanear.'; return; }
    scanning = true; mark(scanBtns, x => x === b); scanNote.textContent = '';
    const priv = b.dataset.scan === 'privado';
    scanCode.innerHTML = priv ? `await avatar.<b>scan</b>('#documento', { find: ['correo', 'telefono', 'tarjeta'] })` : `await avatar.<b>scan</b>('#documento')`;
    const targets = priv ? [$('#xe-scan .irs-doc')] : [$('#xe-scan .irs-doc'), scanImg];
    const r = await avatar.scan(targets, { workers: 3, color: priv ? 'coral' : 'turquesa', find: priv ? ['tarjeta', 'correo', 'telefono', 'documento'] : undefined, images: false });
    const parts = Object.entries(r.counts).map(([k, n]) => `${n} ${k}`).join(' · ');
    scanNote.textContent = r.items.length ? `${parts} · ${(r.ms / 1000).toFixed(1)} s` : 'Nada encontrado.';
    mark(scanBtns, () => false); scanning = false;
  }));

  /* ---------- Agentes: un cubo de color por tarea ---------- */
  const agentList = $('#xe-agents'), colorCode = $('#xe-color-code');
  $$('#xe-swatches [data-c]').forEach(b => b.addEventListener('click', () => {
    const c = b.dataset.c;
    const mine = avatar.agents;
    if (mine.length >= 4) mine[0].release();               // como mucho cuatro a la vez en la portada
    avatar.spawnAgent({ label: NAMES[c], color: c });
    if (colorCode) colorCode.textContent = c;
  }));
  const paintAgents = agents => {
    if (!agentList) return;
    agentList.replaceChildren(...agents.map(a => {
      const li = document.createElement('li');
      li.innerHTML = `<b style="background:${a.color}"></b><span></span><button type="button" aria-label="Liberar a ${esc(a.label)}">×</button>`;
      li.querySelector('span').textContent = a.label + (a.waiting ? ' · espera' : a.subagents ? ` · ${a.subagents} fuera` : '');
      li.querySelector('button').addEventListener('click', () => avatar.agents.find(x => x.id === a.id)?.release());
      return li;
    }));
  };
  avatar.on('agents', ({ agents }) => paintAgents(agents));

  /* ---------- Subagentes: trabajan sobre la página de prueba ---------- */
  const workBtns = $$('[data-work]'), ask = $('#xe-ask'), askText = $('#xe-ask-text'), workCode = $('#xe-work-code');
  const xeIn = $('#xe-in'), xeBtn = $('#xe-btn');
  xeBtn?.addEventListener('click', () => { xeBtn.textContent = 'Publicado ✓'; xeBtn.classList.add('is-done'); setTimeout(() => { xeBtn.textContent = 'Publicar'; xeBtn.classList.remove('is-done'); }, 2600); });
  let working = false, pending = null;
  const busy = on => { working = on; workBtns.forEach(b => { b.disabled = on; }); };
  const resetPage = () => $$('#xe-page .xe-blk').forEach(b => { b.classList.remove('is-edited', 'is-failed', 'is-busy'); b.style.removeProperty('--ed'); });
  const code = t => { if (workCode) workCode.innerHTML = t; };
  const anAgent = (label, color) => avatar.agents.find(a => !a.waiting) || avatar.spawnAgent({ label, color });
  workBtns.forEach(b => b.addEventListener('click', async () => {
    if (working) return;
    busy(true); resetPage();
    const kind = b.dataset.work;
    try {
      if (kind === 'go') {
        // acción «auto»: según el destino, seleccionan, escriben o dan clic (cambian de prisma en cada tarea)
        code("agente.spawnSubagent({ targets: '<b>.bloque</b>' })   <span>// action: 'auto'</span>");
        const owned = !avatar.agents.length, ag = anAgent('Edición', 'azul');
        if (!ag) return;
        await wait(owned ? 700 : 100);
        await Promise.all([0, 1].map(async k => { await wait(k * 650); await ag.spawnSubagent({ label: k ? 'textos' : 'títulos', tasks: 3, targets: '#xe-page .xe-blk' }); }));
        if (owned) ag.release();
      } else if (kind === 'drag') {
        // arrastran bloques reales: cada uno se intercambia con su vecino
        code("agente.spawnSubagent({ action: '<b>drag</b>', targets: '.bloque' })");
        const ag = avatar.spawnAgent({ label: 'Orden', color: 'verde' });
        if (!ag) return;
        await wait(700);
        await ag.spawnSubagent({ label: 'reordenar', action: 'drag', tasks: 2, targets: () => $$('#xe-page > .xe-blk') });
        await wait(300); ag.release();
      } else if (kind === 'type') {
        // escriben en el campo y dan clic en el botón, de verdad
        code("agente.spawnSubagent({ action: ['<b>type</b>', '<b>click</b>'], text, click: true })");
        if (xeIn) xeIn.value = '';
        const ag = avatar.spawnAgent({ label: 'Publicación', color: 'turquesa' });
        if (!ag) return;
        await wait(700);
        await ag.spawnSubagent({ label: 'formulario', targets: [xeIn, xeBtn], action: ['type', 'click'], text: 'Trabaja de noche en Aldea', click: true });
        await wait(300); ag.release();
      } else if (kind === 'approve') {
        const ag = avatar.spawnAgent({ label: 'Publicación', color: 'violeta' });
        if (!ag) return;
        await wait(700);
        const ok = await ag.requestApproval({ title: 'Publicación quiere cambiar esta página' });
        if (ok) await ag.spawnSubagent({ label: 'publicar', tasks: 3, targets: '#xe-page .xe-blk' });
        await wait(300); ag.release();
      } else if (kind === 'fail') {
        const ag = avatar.spawnAgent({ label: 'Datos', color: 'ambar' });
        if (!ag) return;
        await wait(700);
        await ag.spawnSubagent({ label: 'importar', tasks: 3, targets: '#xe-page .xe-blk', work: async ({ index }) => {
          await wait(800);
          if (index === 1) throw new Error('El archivo no tiene el formato esperado');
        } });
        await wait(300); ag.release();
      }
    } finally { busy(false); }
  }));
  avatar.on('approval', ({ agent, title }) => { pending = agent; if (askText) askText.textContent = title; if (ask) ask.hidden = false; });
  avatar.on('approval-end', () => { pending = null; if (ask) ask.hidden = true; });
  ask?.addEventListener('click', e => { const b = e.target.closest('[data-ask]'); if (b && pending) b.dataset.ask === 'yes' ? pending.approve() : pending.reject(); });

  /* ---------- Créditos: la capa es el saldo ---------- */
  const crIn = $('#xe-credit'), crOut = $('#xe-credit-out'), crCode = $('#xe-credit-code'), status = $('#xe-status');
  const lossBtns = $$('#xe-credits [data-loss]');
  crIn?.addEventListener('input', () => avatar.setCredits(+crIn.value));
  $$('#xe-credits [data-cr]').forEach(b => b.addEventListener('click', () => {
    const now = avatar.getCredits();
    if (b.dataset.cr === 'drain') avatar.animateCredits(0, Math.max(.6, 10 * now / 100));
    else avatar.animateCredits(100, Math.max(.6, 9 * (100 - now) / 100));
  }));
  lossBtns.forEach(b => b.addEventListener('click', () => { avatar.update({ loss: b.dataset.loss }); mark(lossBtns, x => x === b); }));
  avatar.on('credits', ({ credits, low, restricted, filling }) => {
    if (crOut) crOut.textContent = credits + ' %';
    if (crCode) crCode.textContent = credits;
    if (crIn && document.activeElement !== crIn) crIn.value = credits;
    if (status) status.textContent = restricted
      ? (filling ? `Recargando… ${credits} %. Vuelve a estar disponible al llegar al 100 %.` : 'Sin créditos: los agentes quedan en pausa hasta que el saldo se complete.')
      : low ? 'Saldo bajo: el orbe toma un tono ámbar y late dos veces.' : '';
  });

  /* ---------- Situaciones ---------- */
  const siCode = $('#xe-si-code'), offBtn = $('#xe-situations [data-si="offline"]');
  $$('#xe-situations [data-si]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.si;
    if (k === 'appear') { avatar.appear(); if (siCode) siCode.textContent = 'appear'; }
    if (k === 'sleep') { avatar.sleep(); if (siCode) siCode.textContent = 'sleep'; }
    if (k === 'error') { avatar.fail(); if (siCode) siCode.textContent = 'fail'; }
    if (k === 'offline') { avatar.setOffline(!avatar.offline); if (siCode) siCode.textContent = 'setOffline'; }
  }));
  avatar.on('offline', () => offBtn?.setAttribute('aria-pressed', 'true'));
  avatar.on('online', () => offBtn?.setAttribute('aria-pressed', 'false'));

  /* ---------- Tamaño: el mismo avatar a otros tamaños de verdad (cambia su nivel de detalle) ---------- */
  const sizeBtns = $$('#xe-sizes [data-size]'), sizeCode = $('#xe-size-code');
  const setSize = f => {
    el.style.setProperty('--xe-inset', ((1 - f) / 2 * 100).toFixed(2) + '%');
    mark(sizeBtns, b => +b.dataset.size === f);
    const w = Math.round(($('#av-orb-wrap')?.offsetWidth || 640) * f);
    if (sizeCode) sizeCode.textContent = w + 'px';
  };
  sizeBtns.forEach(b => b.addEventListener('click', () => setSize(+b.dataset.size)));

  /* ---------- Pasos: el que cruza el centro de la pantalla manda ---------- */
  const themeWord = () => html.dataset.theme === 'dark' ? 'Perla' : 'Metal';
  const wordOf = s => s.dataset.step === 'tema' ? themeWord() : s.dataset.step === 'estados' ? ({ listening: 'Escucha', thinking: 'Piensa', speaking: 'Habla', error: 'Error' })[picked] : s.dataset.word;
  const setWord = text => { if (!window.EUImotion && word) word.textContent = text; };
  // Al salir de un paso, lo que se probó en él vuelve a su sitio
  const leave = id => {
    // la música sigue al bajar (como en Bismuto); la voz es solo de este paso
    if (id === 'audio' && avatar.audio && !avatar.microphoneOn && avatar.audio.range !== 'musica') auStop();
    if (id === 'estados' && avatar.microphoneOn) { avatar.stopMicrophone(); micBtn?.setAttribute('aria-pressed', 'false'); }
    if ((id === 'subagentes' || id === 'construir' || id === 'escanear') && avatar.activity.length) avatar.recall();
    if (id === 'escanear') avatar.clearScan();      // las marcas son de este paso     // si sigues bajando, vuelven a casa
    if (id === 'creditos' && avatar.getCredits() < 100) avatar.animateCredits(100, 1.2);
    if (id === 'situaciones') { if (avatar.offline) avatar.setOffline(false); avatar.wake(); }
    if (id === 'tamano') setSize(1);
  };
  const go = s => {
    if (AV.step === s) return;
    const prev = AV.step?.dataset.step;
    if (prev) leave(prev);
    AV.step = s;
    const id = s ? s.dataset.step : null;
    const state = id === 'estados' ? picked : s ? s.dataset.state : 'idle';
    railLinks.forEach(a => a.dataset.step === id ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
    scene.classList.toggle('is-story', !!s);
    steps.forEach(x => x.classList.toggle('is-active', x === s));
    // Créditos y situaciones se ven mejor sin agentes en la capa
    if ((id === 'creditos' || id === 'situaciones') && avatar.agents.length && !working) avatar.recall();
    AV.state = state; avatar.setState(state);
    const text = s ? wordOf(s) : 'Xenón';
    setWord(text);
    document.dispatchEvent(new CustomEvent('av:step', { detail: { id, state, word: text } }));
  };
  // En «Estados» la palabra de detrás sigue al estado elegido
  avatar.on('state', ({ state }) => {
    if (AV.step?.dataset.step !== 'estados' || !['listening', 'thinking', 'speaking', 'error'].includes(state)) return;
    const w = ({ listening: 'Escucha', thinking: 'Piensa', speaking: 'Habla', error: 'Error' })[state];
    setWord(w); document.dispatchEvent(new CustomEvent('av:word', { detail: { word: w } }));
  });
  const hero = $('.av-hero', scene);
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) go(e.target === hero ? null : e.target);
  }, { rootMargin: '-50% 0px -50% 0px' });
  [hero, ...steps].forEach(s => io.observe(s));

  /* ---------- La isla: al dejar la escena, Xenón sube arriba al centro con lo que hacen sus agentes ---------- */
  const isl = $('#av-island');
  if (isl) {
    const enBarra = () => matchMedia('(max-width:900px)').matches;
    const mini = I.get($('#xe-isl-av')) || I.mount($('#xe-isl-av'))[0];
    avatar.on('state', ({ state }) => mini.setState(state));
    avatar.on('credits', ({ credits }) => mini.setCredits(credits));
    avatar.on('offline', () => mini.setOffline(true));
    // Con música, la isla la muestra (pausa y cierre) y el Xenón pequeño sigue el mismo sonido
    const live = () => !!avatar.audio && avatar.audio.range === 'musica' && avatar.audio.kind !== 'micro';
    const pp = $('#av-isl-pp');
    const follow = () => { try { live() && avatar.audio.node ? mini.connect(avatar.audio.node, { range: 'musica', kind: 'nodo' }) : mini.disconnect(); } catch (e) {} };
    avatar.on('audio', () => { follow(); if (shown) paint(); hook(); });
    avatar.on('audio-end', () => { mini.disconnect(); if (shown) paint(); });
    const hook = () => { const el = avatar.audio?.element; if (el && !el.__isl) { el.__isl = 1; el.addEventListener('play', () => shown && paint()); el.addEventListener('pause', () => shown && paint()); } };
    pp?.addEventListener('click', () => { const el = avatar.audio?.element; if (!el) return; el.paused ? el.play() : el.pause(); });
    avatar.on('online', () => mini.setOffline(false));
    const t = $('#av-isl-title'), sub = $('#av-isl-sub'), dots = $('#xe-isl-dots'), goBtn = $('#xe-isl-go');
    let shown = false, dismissed = false, islBusy = false;
    const hdr = document.querySelector('header.top');
    const alinear = () => { if (!hdr) return; const r = hdr.getBoundingClientRect(), top0 = enBarra() ? 10 : 14; isl.style.setProperty('--isl-top', Math.round((r.top < 0 ? top0 : r.top) + r.height - (enBarra() ? 1 : 0)) + 'px'); };
    addEventListener('resize', alinear);
    const paint = agents => {
      agents = agents || avatar.agents.map(a => ({ label: a.label, color: rgbOf(a.color), subagents: a.subs.length }));
      const out = agents.reduce((n, a) => n + (a.subagents || 0), 0), music = live(), el = music ? avatar.audio.element : null, playing = music && (!el || !el.paused);
      t.textContent = agents.length ? (agents.length === 1 ? agents[0].label : `${agents.length} agentes`) : music ? (auName || 'Música') : 'Xenón';
      sub.textContent = out ? `${out} subagente${out > 1 ? 's' : ''} trabajando en esta página` : agents.length ? 'Pensando' : music ? (playing ? 'Siguiendo la música' : 'En pausa') : 'Te acompaño mientras lees';
      isl.classList.toggle('is-music', music); isl.classList.toggle('is-paused', music && !playing);
      if (pp) { pp.hidden = !el; pp.setAttribute('aria-label', playing ? 'Pausar' : 'Reanudar'); pp.innerHTML = playing ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'; }
      dots.replaceChildren(...agents.map(a => { const i = document.createElement('i'); i.style.background = a.color; return i; }));
      goBtn.disabled = islBusy; goBtn.hidden = music && !islBusy;   // con música, su ▶ se confundiría con reproducir
    };
    avatar.on('agents', ({ agents }) => { if (shown) paint(agents); });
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
    // Desde la isla, sus subagentes trabajan sobre lo que estás leyendo
    const onScreen = () => $$('.av-after .sec-head h2, .av-after .sec-head p, .av-after .row, .av-after .fx, .av-after .step')
      .filter(x => { const r = x.getBoundingClientRect(); return r.top > 90 && r.bottom < innerHeight - 20 && r.width > 0; });
    goBtn.addEventListener('click', async () => {
      if (islBusy) return;
      islBusy = true; paint();
      const ag = avatar.spawnAgent({ label: 'Lectura', color: ['coral', 'verde', 'turquesa'][Math.floor(Math.random() * 3)] });
      if (ag) {
        await wait(600);
        await Promise.all([0, 1].map(async k => { await wait(k * 600); await ag.spawnSubagent({ label: k ? 'repaso' : 'resumen', tasks: 2, targets: onScreen }); }));
        ag.release();
      }
      islBusy = false; paint();
    });
    $('#av-isl-stop').addEventListener('click', () => { if (live()) { auStop(); auMsg(''); paint(); } else { dismissed = true; show(false); } });
    $('#av-isl-back').addEventListener('click', () => $(live() ? '#audio' : '#reposo').scrollIntoView({ behavior: 'smooth', block: 'start' }));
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


/* ---------- Teléfono: indicador de avance del recorrido (igual que en la portada de Bismuto) ---------- */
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
