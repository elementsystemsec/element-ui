/* ELEMENT'S · anuncio (9:16, 16:9, 1:1 y 4:5), en tema claro.
 * Abre con el logo armándose en 3D; sigue con tipografía cinética (frases cortas, palabra por palabra, con un avatar
 * que se abre paso entre las palabras); cada avatar entra desde abajo, girando, y se asienta como un producto; los
 * planos se montan con cortes y cada uno dura lo que tarda su animación en verse; los avatares se encadenan entrando a
 * los ojos de uno y saliendo de los del siguiente. Los encuadres se dan en fracciones del cuadro, así sirven a todo formato.
 * El audio llega como MediaStream (el compartido, o el de tu archivo con captureStream): así lo leen los tres a la vez.
 * «Exportar» graba la pestaña recortada al cuadro (Region Capture) con ese audio y descarga el video. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const stage = $('#stage'), world = $('#world'), TY = $('#type'), UI = window.ElementUI;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- formato: el lado corto mide 1080; K va de 0 (vertical) a 1 (horizontal) ---------- */
  const FMTS = { '9x16': [1080, 1920], '16x9': [1920, 1080], '1x1': [1080, 1080], '4x5': [1080, 1350] };
  const q = new URLSearchParams(location.search);
  let fmt = FMTS[q.get('format')] ? q.get('format') : '9x16', W = 1080, H = 1920, K = 0, u = 1, tl = null, playing = false;
  const MN = 1080, P = 1400;
  const L = (a, b) => a + (b - a) * K;
  function fit() { u = Math.min(innerHeight / H, innerWidth / W); document.documentElement.style.setProperty('--u', u + 'px'); }
  function setFormat(f) {
    fmt = f; [W, H] = FMTS[f]; K = clamp((W / H - .5625) / (1.7778 - .5625), 0, 1);
    const r = document.documentElement.style; r.setProperty('--W', W); r.setProperty('--H', H);
    $$('[data-fmt]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fmt === f)));
    fit();
  }
  setFormat(fmt);
  // la línea de tiempo sigue al reloj real aunque un cuadro tarde: los cortes no se atrasan ni se amontonan
  window.gsap && gsap.ticker.lagSmoothing(0);
  addEventListener('resize', () => { if (!playing) { fit(); if (tl) build(); } });

  /* ---------- audio ---------- */
  const A = { kind: null, el: null, stream: null, ctx: null, an: null, buf: null, lvl: 0, avg: 0, last: 0 };
  const msg = t => { $('#msg').textContent = t || ''; };
  const ready = () => { $('#go').disabled = false; $('#rec').disabled = false; };
  const pick = k => $$('[data-src]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.src === k)));
  function stopAudio() { A.el?.pause(); A.stream?.getTracks().forEach(t => t.stop()); A.el = A.stream = null; A.kind = null; try { A.ctx?.close(); } catch (e) {} A.ctx = A.an = null; }
  function chooseFile(f) { stopAudio(); A.kind = 'file'; A.el = new Audio(URL.createObjectURL(f)); pick('file'); msg(`Listo: ${f.name}`); ready(); }
  async function chooseShare() {
    stopAudio();
    try {
      const s = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      if (!s.getAudioTracks().length) { s.getTracks().forEach(t => t.stop()); msg('No llegó audio: vuelve a compartir y activa «Compartir audio».'); return; }
      A.kind = 'share'; A.stream = s; pick('share'); msg('Compartiendo audio. Pon a sonar tu música y reproduce.'); ready();
    } catch (e) { msg('No se compartió nada.'); }
  }
  function chooseDemo() {
    stopAudio(); const url = window.crearPistaDemo ? crearPistaDemo() : null;
    if (!url) { msg('No se pudo crear la pista de prueba.'); return; }
    A.kind = 'demo'; A.el = new Audio(url); A.el.loop = true; pick('demo'); msg('Pista de prueba lista (112 bpm).'); ready();
  }
  function chooseNone() { stopAudio(); A.kind = 'none'; pick('none'); msg('Sin audio: los avatares siguen su pulso propio.'); ready(); }
  $$('[data-src]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.src; k === 'file' ? $('#file').click() : k === 'share' ? chooseShare() : k === 'demo' ? chooseDemo() : chooseNone(); }));
  $$('[data-fmt]').forEach(b => b.addEventListener('click', () => setFormat(b.dataset.fmt)));
  $('#file').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) chooseFile(f); });
  async function startAudio() {
    if (A.el) {
      A.el.currentTime = 0; A.el.volume = 1; await A.el.play();
      if (!A.stream || !A.stream.getAudioTracks().length) {
        A.stream = (A.el.captureStream || A.el.mozCaptureStream).call(A.el);
        if (!A.stream.getAudioTracks().length) await new Promise(r => { A.stream.onaddtrack = r; setTimeout(r, 800); });
      }
    }
    if (A.stream && A.stream.getAudioTracks().length && !A.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      A.ctx = new AC(); const src = A.ctx.createMediaStreamSource(A.stream);
      A.an = A.ctx.createAnalyser(); A.an.fftSize = 1024; A.an.smoothingTimeConstant = .6; src.connect(A.an);
      A.buf = new Uint8Array(A.an.frequencyBinCount);
    }
  }
  const hasAudio = () => !!(A.stream && A.stream.getAudioTracks().length);
  function feed(kind, a) {
    if (!hasAudio()) return;
    try { kind === 'Bismuto' ? a.connect(A.stream, { range: 'completo' }) : kind === 'Xenon' ? a.connect(A.stream, { range: 'musica' }) : a.connect(A.stream); }
    catch (e) { console.warn('[anuncio] audio', kind, e); }
  }

  /* ---------- avatares: como producto, con peso y sombra de contacto ---------- */
  const live = new Set();
  let bgNow = '#f2f1ee';
  function host(x, y, z, size, parent = world) {
    const h = document.createElement('div'); h.className = 'host';
    h.style.width = h.style.height = size * u + 'px';
    parent.appendChild(h); gsap.set(h, { x: (x - size / 2) * u, y: (y - size / 2) * u, z: z * u });
    return h;
  }
  const FOOT = { Bismuto: .21, Xenon: .37, Mercurio: .29 };   // del centro al "suelo", en fracción del tamaño
  function mount(kind, h, attrs) {
    const el = document.createElement('div'); el.className = 'av';
    if (kind === 'Xenon' && h.clientWidth && h.clientWidth < 500) {
      // por debajo de ~500 px Xenón simplifica su dibujo: se monta grande y se escala, y se le ven créditos gastados
      const k = h.clientWidth / 560; Object.assign(el.style, { inset: 'auto', left: '50%', top: '50%', width: '560px', height: '560px', transform: `translate(-50%,-50%) scale(${k})` });
      attrs = { 'data-xenon-credits': '66', ...attrs };
    }
    el.setAttribute('data-element-' + kind.toLowerCase(), '');
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    h.appendChild(el);
    if (kind === 'Bismuto') el.style.setProperty('--eui-bismuto-glass', bgNow);
    return { el, a: UI[kind].mount(el)[0] };
  }
  function mk(kind, x, y, z, size, attrs = {}, { shadow = true } = {}) {
    const h = host(x, y, z, size), { el, a } = mount(kind, h, attrs), o = { kind, el, a, h, x, y, z, size, lift: 0 };
    if (shadow) {
      const sh = o.sh = document.createElement('div'); sh.className = 'sh';
      const w = size * .62, hh = size * .075; sh.style.width = w * u + 'px'; sh.style.height = hh * u + 'px';
      world.appendChild(sh); gsap.set(sh, { x: (x - w / 2) * u, y: (y + size * FOOT[kind] - hh / 2) * u, z: (z + 2) * u });
    }
    o.setLift = v => { o.lift = v; gsap.set(h, { y: (y - v - size / 2) * u });
      if (o.sh) { const k = Math.min(1, Math.max(0, v) / 1400); gsap.set(o.sh, { scale: 1 - .55 * k, opacity: v < 0 ? clamp(1 + v / 260, 0, 1) : 1 - .9 * k }); } };
    o.setTilt = r => gsap.set(h, { rotation: r });
    live.add(o); feed(kind, a); if (kind === 'Bismuto') { lockEq(a); eqDrive(a); }
    return o;
  }
  const kill = o => { if (!o || !live.has(o)) return; if (o.a) o.a._eqStop = true; try { o.a.destroy(); } catch (e) {} o.h.remove(); o.sh?.remove(); live.delete(o); };
  // entrada de producto: sube desde fuera del cuadro, girando, y se asienta (sin rebotes)
  function rise(t, at, get, { from = -1700, to = 0, dur = 1.8, rz = -14, ease = 'expo.out' } = {}) {
    const p = { v: from, r: rz };
    t.call(() => { p.v = from; p.r = rz; const o = get(); o?.setLift(from); o?.setTilt(rz); }, null, at - .02);
    t.to(p, { v: to, r: 0, duration: dur, ease, onUpdate: () => { const o = get(); o?.setLift(p.v); o?.setTilt(p.r); } }, at);
  }
  // flota: sube y baja apenas, sin parar
  function hover(t, at, dur, get, base, amp = 24) {
    const p = { k: 0 };
    t.to(p, { k: 1, duration: dur, ease: 'none', onUpdate: () => { const o = get(); o?.setLift(base + Math.sin(p.k * dur * 1.5) * amp); } }, at);
  }

  function lockEq(inst) {
    if (!inst || inst._eqLocked) return; inst._eqLocked = true;
    const real = inst.setState.bind(inst); inst._realSet = real; inst.setState = () => real('equalizer'); real('equalizer');
    const up = inst.update.bind(inst); inst.update = (o = {}) => { if (o && o.state && o.state !== 'equalizer') o = { ...o, state: 'equalizer' }; return up(o); };
    if (inst.pause) inst.pause = () => {};
    try { inst.resume?.(); } catch (e) {}
  }
  /* ---------- Bismuto siempre en ecualizador: si no hay audio, un ritmo de muestra (112 bpm) lo mueve ---------- */
  function eqDrive(inst, win = window, always = false) {
    if ((hasAudio() && !always) || !inst?.setSignal || inst._eqDriven) return;
    inst._eqDriven = true;
    const t0 = win.performance.now(); let avg = 0;
    (function drive() {
      if (inst._eqStop) return;
      let levels, bass, beat;
      if (A.an && A.buf) {
        // el audio real del anuncio: 24 bandas en escala logarítmica
        const n = A.buf.length; levels = [];
        for (let i = 0; i < 24; i++) { const a0 = Math.floor(Math.pow(n, i / 24)), a1 = Math.max(a0 + 1, Math.floor(Math.pow(n, (i + 1) / 24))); let sum = 0; for (let j = a0; j < a1 && j < n; j++) sum += A.buf[j]; levels.push(Math.min(1, sum / (a1 - a0) / 255 * 1.15)); }
        bass = (levels[0] + levels[1] + levels[2] + levels[3]) / 4; beat = bass - avg > .14 ? 1 : 0; avg += (bass - avg) * .08;
      } else {
        const t = (win.performance.now() - t0) / 1000, ph = (t * 112 / 60) % 1, kick = Math.exp(-ph * 9), hat = Math.exp(-((ph + .5) % 1) * 22);
        levels = Array.from({ length: 24 }, (_, i) => Math.min(1, (i < 6 ? kick * .55 : i > 17 ? hat * .45 : .28 + .18 * Math.sin(t * 2 + i)) + .05));
        bass = kick * .8; beat = ph < .05 ? 1 : 0;
      }
      try { inst.setSignal({ levels, bass, beat }); } catch (e) { return; }
      win.requestAnimationFrame(drive);
    })();
  }

  /* ---------- pantallas: los ejemplos de la librería, vivos, dentro de iframes (sin marcos de dispositivo) ---------- */
  const screens = new Set();
  // el documento del ejemplo: los componentes salen del código ya cargado (archivo único) o de sus archivos
  function appDoc(name) {
    const src = (window.EUI_APPS || {})[name] || '<p>Falta apps.js</p>';
    const fonts = '<style>' + ($('#eui-fonts')?.textContent || '') + '</style>';
    return src.replace('<!--EUI:fonts-->', fonts).replace(/<!--EUI:(js|css):([^>]+?)-->/g, (m, k, p) => {
      const el = document.querySelector(`[data-path="${p}"]`);
      if (el) return k === 'js' ? '<script>' + el.textContent + '<\/script>' : '<style>' + el.textContent + '</style>';
      return k === 'js' ? `<script src="../${p}"><\/script>` : `<link rel="stylesheet" href="../${p}">`;
    });
  }
  function screenApp(name, [x, y, z, ry], vw, vh, w) {
    const h = w * vh / vw, d = document.createElement('div'); d.className = 'scr is-flat';
    d.style.width = w * u + 'px'; d.style.height = h * u + 'px'; world.appendChild(d);
    gsap.set(d, { x: (x - w / 2) * u, y: (y - h / 2) * u, z: z * u, rotationY: ry });
    const f = document.createElement('iframe'); f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.setAttribute('scrolling', 'no');
    f.style.width = vw + 'px'; f.style.height = vh + 'px'; f.style.transform = `scale(${w * u / vw})`;
    const o = { name, d, f, x, y, z, w, h, ry, win: null, doc: null, timers: [] };
    f.addEventListener('load', () => { o.win = f.contentWindow; o.doc = f.contentDocument; try { setupApp(o); } catch (e) { console.warn('[anuncio] app', name, e); } });
    window.__EUI_HAS_AUDIO = hasAudio(); window.__EUI_DRIVE = true;
    f.srcdoc = appDoc(name); d.appendChild(f); screens.add(o);
    return o;
  }
  function setupApp(o) {
    const { win, doc, name } = o, UIw = win.ElementUI || {};
    doc.documentElement.dataset.theme = 'light';
    { const st = doc.createElement('style'); st.textContent = SMOOTH; doc.head.appendChild(st); }
    if (name.startsWith('bi-') && UIw.Bismuto) {
      doc.querySelectorAll('[data-element-bismuto], .bw-av').forEach(el => {
        const inst = UIw.Bismuto.get(el); if (!inst || inst._eqForced) return; inst._eqForced = true;
        try { inst.update({ face: true }); } catch (e) {}
        lockEq(inst);
        // la misma configuración que el Bismuto del anuncio: ajuste «fiesta», el mismo vidrio y la misma señal
        try { inst.update({ preset: 'fiesta', glass: inst.options?.glass?.enabled === false ? { enabled: false } : { enabled: true, mode: 'css', mask: true, radius: 34, blur: 44, alpha: 48, fade: false } }); } catch (e) {}
        let wired = false;
        // el audio entra como un MediaStream del propio iframe (Bismuto no acepta objetos de otra ventana)
        if (hasAudio()) { try { inst.connect(new win.MediaStream(A.stream.getAudioTracks()), { range: 'completo' }); wired = true; } catch (e) { console.warn('[anuncio] audio en la demo', e); } }
        if (!wired) eqDrive(inst, win, true);
      });
      if (name === 'bi-music' && hasAudio()) { const ti = doc.querySelector('#title'), su = doc.querySelector('#sub'); if (ti) ti.textContent = 'Tu música'; if (su) su.textContent = 'Sonando ahora'; doc.body.classList.add('is-dancing'); }
    }
    if (name === 'bi-site') o.timers.push(setInterval(() => doc.querySelectorAll('.bw-av').forEach(el => { const i = UIw.Bismuto?.get(el); if (i && !i._eqForced) { i._eqForced = true; try { i.update({ face: true }); } catch (e) {} lockEq(i); eqDrive(i, win, true); } }), 300));
    doc.querySelectorAll('[data-element-xenon]').forEach(el => el.setAttribute('data-xenon-face', 'eyes'));
    // si un plan pide aprobación, se aprueba solo (en el anuncio no hay quien la toque)
    o.timers.push(setInterval(() => { const y = doc.querySelector('.xe-approve.show [data-yes]'); if (y) y.click(); }, 400));
  }
  // de tu pantalla a producto: las esquinas se redondean y aparece el brillo del vidrio
  const toProduct = o => { if (!o) return; o.d.classList.remove('is-flat'); gsap.fromTo(o.d, { borderRadius: 0 }, { borderRadius: 30 * u, duration: .9, ease: 'power2.out' }); };
  function killScr(o) { if (!o || !screens.has(o)) return; o.timers.forEach(clearInterval); o.d.remove(); screens.delete(o); }
  // encuadre de una pantalla: (px, py) del cuadro sobre el punto (fx, fy) de la pantalla; su ancho (wf) o alto (hf) aparente
  const lookScr = (o, px, py, { wf, hf, fx = .5, fy = .5, ry = 0, rz = 0 } = {}) => {
    if (!o) return {};
    const r = o.ry * Math.PI / 180, tx = o.x + (fx - .5) * o.w * Math.cos(r), tz = o.z - (fx - .5) * o.w * Math.sin(r), ty = o.y + (fy - .5) * o.h;
    const s = hf ? hf * H / o.h : wf * W / o.w;
    return { x: tx - (px - .5) * W / s, y: ty - (py - .5) * H / s, z: P - P / s - tz, ry, rz };
  };

  // la pantalla llena el cuadro (con margen para inclinarla sin que se vean sus bordes); (fx, fy) = el punto de la pantalla al centro
  const cover = (o, { fx = .5, fy = .5, k = 1.2, zoom = 1, rx = 0, ry = 0, rz = 0 } = {}) => {
    if (!o) return {};
    const s0 = k * Math.max(W / o.w, H / o.h) * zoom, mx = Math.max(0, (1 - W / (s0 * o.w)) / 2), my = Math.max(0, (1 - H / (s0 * o.h)) / 2);
    fx = clamp(fx, .5 - mx, .5 + mx); fy = clamp(fy, .5 - my, .5 + my);
    return { ...lookScr(o, .5, .5, { wf: s0 * o.w / W, fx, fy, ry, rz }), rx };
  };
  // viewport del ejemplo con la proporción exacta del cuadro: en horizontal, escritorio; si no, celular (432 de ancho)
  const vp = () => K > .6 ? [1440, Math.round(1440 * H / W)] : [432, Math.round(432 * H / W)];

  /* ---------- usar los ejemplos como una persona: el dedo (o el cursor) va, toca, escribe y envía ---------- */
  const ARROW = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 3l14 8.2-6.3 1.3 3.7 7.1-2.6 1.3-3.7-7.2L5 18.2z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  function ptr(o) {
    const d = o?.doc; if (!d) return null;
    if (o.ptr?.isConnected) return o.ptr;
    const touch = K <= .6, e = d.createElement('div');
    e.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform;opacity:0;' +
      (touch ? 'width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(23,24,26,.14);border:2px solid rgba(255,255,255,.95);box-shadow:0 6px 18px rgba(0,0,0,.18)' : 'width:26px;height:26px;margin:-3px 0 0 -5px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))');
    if (!touch) e.innerHTML = ARROW;
    d.body.appendChild(e); o.ptr = e; o.touch = touch;
    const vw = d.documentElement.clientWidth, vh = d.documentElement.clientHeight;
    gsap.set(e, { x: vw * .62, y: vh * .78 });
    return e;
  }
  const centerOf = (o, sel) => { const el = typeof sel === 'string' ? o.doc.querySelector(sel) : sel; if (!el) return null; const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  function ptrTo(o, sel, dur = .7) {
    const e = ptr(o), c = o?.doc && centerOf(o, sel); if (!e || !c) return;
    gsap.to(e, { opacity: 1, duration: .25 }); gsap.to(e, { x: c.x, y: c.y, duration: dur, ease: 'power3.inOut' });
  }
  function ptrTap(o, sel, act = 'click') {
    const e = ptr(o), c = o?.doc && centerOf(o, sel); if (!e || !c) return;
    gsap.fromTo(e, { scale: 1 }, { scale: o.touch ? .78 : .86, duration: .1, yoyo: true, repeat: 1, ease: 'power2.out' });
    const d = o.doc, r = d.createElement('div');
    r.style.cssText = `position:fixed;left:${c.x}px;top:${c.y}px;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:2px solid rgba(23,24,26,.35);z-index:2147483646;pointer-events:none`;
    d.body.appendChild(r); gsap.to(r, { scale: 4.5, opacity: 0, duration: .55, ease: 'power2.out', onComplete: () => r.remove() });
    if (act === 'click') c.el.click(); else if (act === 'focus') c.el.focus({ preventScroll: true });
  }
  const ptrHide = o => o?.ptr && gsap.to(o.ptr, { opacity: 0, duration: .3 });
  // escribe letra por letra en el campo real del ejemplo (dispara input, como un teclado)
  function typeSlow(o, sel, text, dur = 1) {
    const d = o?.doc, el = d?.querySelector(sel); if (!el) return;
    const Ev = d.defaultView.Event, n = text.length; let i = 0; el.value = '';
    const iv = setInterval(() => { if (!el.isConnected) return clearInterval(iv); el.value = text.slice(0, ++i); el.dispatchEvent(new Ev('input', { bubbles: true })); if (i >= n) clearInterval(iv); }, dur * 1000 / n);
    o.timers.push(iv);
  }
  const submit = (o, sel) => o?.doc?.querySelector(sel)?.requestSubmit();
  const scrollTo = (o, sel) => o?.doc?.querySelector(sel)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  // los componentes de los ejemplos entran con suavidad (mensajes, tarjetas, agentes, registros)
  const SMOOTH = `@keyframes euiIn{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:none}}
    .msg,.bw-msg,.proposal,.bw-prop,.agent,.log li,.check,.plan li,#found>*,#tally>*,.bw-panel{animation:euiIn .55s cubic-bezier(.2,.8,.2,1) both}
    .bw-panel{transform-origin:100% 100%} html,body,.thread,.bw-body,.xe-work,.xe-pane-b{scroll-behavior:smooth}`;

  /* ---------- piezas que se despegan de la interfaz y flotan delante ---------- */
  const POPS = $('#pops');
  function popEl(cls, html, { x, y, w }) {
    const e = document.createElement('div'); e.className = 'pop ' + cls; e.innerHTML = html; POPS.appendChild(e);
    e.style.width = w * u + 'px'; gsap.set(e, { x: (x * W - w / 2) * u, y: y * H * u, opacity: 0 });
    return e;
  }
  const popIn = (e, { rx = 18, ry = -14, z = 0 } = {}) => gsap.fromTo(e, { opacity: 0, z: -420 * u, rotationX: rx + 22, rotationY: ry, filter: 'blur(10px)' },
    { opacity: 1, z: z * u, rotationX: rx, rotationY: ry * .5, filter: 'blur(0px)', duration: .8, ease: 'expo.out' });
  const popDrift = (e, d) => gsap.to(e, { rotationY: '+=6', rotationX: '-=4', y: '-=' + 20 * u, duration: d, ease: 'sine.inOut' });
  const popOut = e => e && gsap.to(e, { opacity: 0, z: -600 * u, filter: 'blur(8px)', duration: .45, ease: 'power3.in', onComplete: () => e.remove() });
  const clearPops = () => { gsap.killTweensOf(POPS.children); POPS.innerHTML = ''; };
  async function typePop(e, text, dur = .8) {
    const ta = e.querySelector('.ta'); ta.classList.add('typing'); ta.textContent = '';
    const n = text.length, step = dur * 1000 / n;
    for (let i = 1; i <= n; i++) { if (!e.isConnected) return; ta.textContent = text.slice(0, i); await new Promise(r => setTimeout(r, step)); }
    ta.classList.remove('typing');
  }
  const SEND = '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  const composer = pos => popEl('cmp', `<div class="row"><div class="ta"></div><span class="rb">${SEND}</span></div><small>Desarrollado por Element Systems</small>`, pos);
  const proposal = (label, pos) => popEl('prop', `<small>¿Te llevo a esta sección?</small><b>${label}</b><div class="bt"><span>Ir ahora</span><span>Ahora no</span></div>`, pos);

  /* ---------- la cámara: encuadres en fracciones del cuadro ---------- */
  const cam = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, blur: 0 }, shake = { amp: 0, base: 0, k: 0 };
  // pone el centro del avatar en (px, py) del cuadro, con un tamaño aparente de frac × 1080
  const look = (o, px, py, frac, extra = {}) => { const s = frac * MN / o.size;
    return { x: o.x - (px - .5) * W / s, y: (o.y - (o.lift || 0)) - (py - .5) * H / s, z: P - P / s, ...extra }; };
  function applyCam() {
    const t = performance.now() / 1000, s = shake.amp, b = shake.base;
    const hx = (Math.sin(t * .9) + Math.sin(t * 1.7 + 1)) * 6 * b, hy = (Math.sin(t * 1.1 + 2) + Math.sin(t * .6)) * 6 * b, hr = Math.sin(t * .7) * .5 * b;
    const sx = (Math.sin(t * 37) + Math.sin(t * 23.3)) * 9 * s, sy = (Math.sin(t * 31.7) + Math.cos(t * 19.1)) * 11 * s, sr = Math.sin(t * 29.3) * .9 * s;
    world.style.transform = `rotateZ(${cam.rz + sr + hr}deg) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) translate3d(${(-cam.x + sx + hx) * u}px,${(-cam.y + sy + hy) * u}px,${cam.z * u}px)`;
    world.style.filter = cam.blur > .2 ? `blur(${cam.blur * u}px)` : 'none';
    stage.style.setProperty('--sheen', (cam.ry || 0).toFixed(2));
    shake.amp *= .88;
  }

  /* ---------- fondos planos y claros ---------- */
  const setBg = c => { bgNow = c; stage.style.setProperty('--bg', c);
    for (const o of live) if (o.kind === 'Bismuto') { o.el.style.setProperty('--eui-bismuto-glass', c); o.a.update(o.glass ? { glass: o.glass } : {});
 } };

  /* ---------- textos chicos (posiciones en fracciones del cuadro) ---------- */
  const place = (el, { x, y, right }) => Object.assign(el.style, right ? { right: (1 - x) * W * u + 'px', left: 'auto', textAlign: 'right' } : { left: x * W * u + 'px', right: 'auto', textAlign: 'left' },
    { top: y * H * u + 'px' });
  function title(t, at, out, tag, name, pos) {
    t.call(() => { const a = $('#hud-a'); place(a, pos); $('#tag').textContent = tag; $('#name').textContent = name;
      gsap.fromTo(a, { opacity: 1, y: 22 * u, filter: 'blur(8px)' }, { y: 0, filter: 'blur(0px)', duration: .6, ease: 'expo.out' }); }, null, at);
    t.call(() => { gsap.killTweensOf('#hud-a'); gsap.set('#hud-a', { opacity: 0 }); }, null, out);
  }
  function note(t, at, out, html, pos) {
    t.call(() => { const b = $('#hud-b'); place(b, pos); $('#note').innerHTML = html;
      gsap.fromTo(b, { opacity: 1, y: 16 * u, filter: 'blur(8px)' }, { y: 0, filter: 'blur(0px)', duration: .5, ease: 'expo.out' }); }, null, at);
    t.call(() => { gsap.killTweensOf('#hud-b'); gsap.set('#hud-b', { opacity: 0 }); }, null, out);
  }
  const TL = () => ({ x: L(.074, .05), y: L(.075, .09) });            // arriba a la izquierda
  const BL = () => ({ x: L(.074, .05), y: L(.86, .84) });             // abajo a la izquierda
  const BR = () => ({ x: L(.926, .95), y: L(.86, .84), right: true }); // abajo a la derecha
  const TR = () => ({ x: L(.926, .95), y: L(.075, .09), right: true });

  /* ---------- tipografía cinética ---------- */
  const inline = [];
  function clearType() { TY.innerHTML = ''; gsap.killTweensOf(TY); inline.splice(0).forEach(o => { try { o.a.destroy(); } catch (e) {} live.delete(o); }); }
  // una frase: cada palabra entra desenfocada y sube; un avatar puede abrirse paso entre dos palabras
  function phrase(t, at, items, { color } = {}) {
    const els = [];
    t.call(() => {
      clearType(); TY.style.setProperty('--tc', color || 'var(--ink)');
      for (const it of items) {
        if (it.avatar) {
          const s = document.createElement('span'); s.className = 'slot'; TY.appendChild(s);
          const size = (it.size || 150) * 1, h = host(0, 0, 0, size, s);
          const { el, a } = mount(it.avatar, h, it.attrs || {}); const o = { kind: it.avatar, el, a, h }; inline.push(o); live.add(o); feed(it.avatar, a); if (it.avatar === 'Bismuto') { lockEq(a); eqDrive(a); }
          gsap.set(h, { scale: 0, opacity: 0 }); els.push({ s, h, w: (it.width || size * .9) * u });
        } else {
          const w = document.createElement('span'); w.className = 'w' + (it.cls ? ' ' + it.cls : ''); w.innerHTML = it.text; w.style.opacity = 0; TY.appendChild(w); els.push(w);
        }
      }
    }, null, at);
    items.forEach((it, i) => t.call(() => {
      const e = els[i]; if (!e) return;
      if (it.avatar) {
        gsap.to(e.s, { width: e.w, marginLeft: 14 * u, marginRight: 14 * u, duration: .75, ease: 'expo.inOut' });
        gsap.to(e.h, { scale: 1, opacity: 1, duration: .9, ease: 'expo.out', delay: .18 });
      } else gsap.fromTo(e, { opacity: 0, y: 40 * u, filter: 'blur(14px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .7, ease: 'expo.out' });
    }, null, it.at));
    return els;
  }
  // una palabra enorme que entra desenfocada y se encoge hasta el tamaño de la frase, que se completa a su lado
  function bigShrink(t, at, big, rest, { shrinkAt = .8 } = {}) {
    let b, r;
    t.call(() => { clearType(); TY.style.setProperty('--tc', 'var(--ink)');
      b = document.createElement('span'); b.className = 'w'; b.textContent = big; b.style.fontSize = 300 * u + 'px'; b.style.letterSpacing = '-.06em';
      r = document.createElement('span'); r.className = 'w hl'; r.innerHTML = rest; b.style.marginRight = '0'; r.style.marginLeft = '0'; r.style.opacity = 0; r.style.maxWidth = '0px'; r.style.overflow = 'visible';
      TY.append(b, r);
      gsap.fromTo(b, { opacity: 0, scale: 1.25, filter: 'blur(26px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: .8, ease: 'expo.out' }); }, null, at);
    t.call(() => { gsap.to(b, { fontSize: 78 * u, letterSpacing: '-.035em', duration: .7, ease: 'expo.inOut' });
      gsap.to(r, { maxWidth: 600 * u, duration: .7, ease: 'expo.inOut' });
      gsap.fromTo(r, { opacity: 0, filter: 'blur(14px)', y: 30 * u }, { opacity: 1, filter: 'blur(0px)', y: 0, duration: .7, ease: 'expo.out', delay: .35 }); }, null, at + shrinkAt);
  }

  /* ---------- el logo: cápsulas en 3D que se arman ---------- */
  // centros de las piezas del logo (unidades del SVG de la web) y la pieza de acento
  const LOGO = [[136.32, 87], [243.94, 87], [136.32, 110], [157.84, 110], [200.84, 110], [222.37, 110], [243.89, 110],
    [136.27, 133], [157.79, 133], [179.32, 133], [200.84, 133], [243.89, 133], [179.32, 161.7], [200.84, 161.7], [222.37, 161.7]];
  const LOGO_ACC = [222.42, 133.11];
  function logoModules(cx, cy, S) {
    const mods = [];
    const add = ([mx, my], acc) => {
      const w = 13.21 * S, h = 21.15 * S, el = document.createElement('div'); el.className = 'mod';
      el.style.width = w * u + 'px'; el.style.height = h * u + 'px';
      const cols = acc ? ['#ff7a01', '#d86400', '#b35200'] : ['#16161c', '#33333d', '#45454f'];
      for (let i = 2; i >= 0; i--) { const l = document.createElement('i'); l.style.setProperty('--c', cols[i]); l.style.transform = `translateZ(${-i * 5 * S / 3 * u}px)`; el.appendChild(l); }
      world.appendChild(el);
      const x = cx + (mx + 3.205 - 193.34) * S - w / 2, y = cy + (my + 10.575 - 135) * S - h / 2;
      mods.push({ el, x, y, acc }); return mods[mods.length - 1];
    };
    LOGO.forEach(p => add(p, false)); add(LOGO_ACC, true);
    return mods;
  }

  /* ---------- la cámara se sacude con los golpes del audio (solo donde se pide) ---------- */
  (function loop() {
    requestAnimationFrame(loop);
    if (A.an) A.an.getByteFrequencyData(A.buf);
    // nadie saca a Bismuto del ecualizador
    for (const o of live) if (o.kind === 'Bismuto' && o.a && o.a._state && o.a._state !== 'equalizer') o.a._realSet?.('equalizer');
    if (A.an && playing) {
      let lo = 0; for (let i = 0; i < 12; i++) lo += A.buf[i];
      const bass = lo / 12 / 255; A.avg += (bass - A.avg) * .08;
      if (shake.k && bass - A.avg > .12 && performance.now() - A.last > 220) { A.last = performance.now(); shake.amp = Math.max(shake.amp, Math.min(1, (bass - A.avg) * 4) * shake.k); }
    }
    if (tl) { const t = tl.time(); $('#b-t').textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`; }
  })();

  /* ---------- la línea de tiempo ---------- */
  const WX = { l: -3000, b: 0, x: 3000, m: 6000, f: 9000, pb: 14000, px: 26000, pm: 34000 };   // cada escena en su lugar del mundo; los cortes saltan entre ellas
  const T = { end: 55 };
  const BG = { dark: '#0d0b14', l: '#f2f1ee', b: '#f4ede6', x: '#ecebf3', m: '#e8eef4', f: '#f2f1ee', card: '#f2f1ee', acc: '#ff7a01' };
  let onEnd = null;

  function build() {
    tl?.kill(); clearType(); clearPops(); [...live].forEach(kill); [...screens].forEach(killScr); gsap.globalTimeline.clear(); gsap.ticker.remove(applyCam);
    world.innerHTML = ''; fit();
    Object.assign(cam, { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, blur: 0 }); shake.amp = shake.base = shake.k = 0;
    setBg(BG.l);
    gsap.set(['#hud-a', '#hud-b', '#fade', '#lock'], { opacity: 0 });
    gsap.ticker.add(applyCam);
    let t = gsap.timeline({ paused: true, onComplete: () => { playing = false; showBar(true); onEnd?.(); } });
    const audio = hasAudio();
    // un plano: en el corte la cámara salta a su encuadre, el fondo cambia y la tipografía se va; luego se mueve dentro del plano
    const shot = (at, set, bg, fn, { keepType = false } = {}) => t.call(() => {
      Object.assign(cam, { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, blur: 0 }, typeof set === 'function' ? set() : set);
      if (bg) setBg(bg); if (!keepType) clearType(); clearPops(); dof(false); fn?.(); }, null, at);
    const C = (at, vars, d, ease = 'sine.inOut') => t.to(cam, { ...vars, duration: d, ease }, at + .001);
    // movimiento hacia un encuadre calculado al momento (los avatares se crean durante la reproducción)
    const CL = (at, fn, d, ease = 'sine.inOut') => { const o = {}; let from, to;
      t.to(o, { duration: d, ease, onStart: () => { from = { ...cam }; to = fn(); }, onUpdate: function () { const k = this.ratio; for (const key in to) cam[key] = from[key] + (to[key] - from[key]) * k; } }, at + .001); };
    const dof = on => gsap.to('#dof', { opacity: on ? 1 : 0, duration: on ? .5 : 0 });
    const P0 = (at, fn) => t.call(fn, null, at);   // una acción en un instante
    const val = (at, from, to, d, ease, fn) => { const o = { v: from }; t.call(() => { o.v = from; }, null, at - .001); t.to(o, { v: to, duration: d, ease, onUpdate: () => fn(o.v) }, at); };
    const glass = { enabled: true, mode: 'css', mask: true, radius: 34, blur: 44, alpha: 48, fade: false };
    const BIS = (extra = {}) => ({ 'data-bismuto-state': 'equalizer', 'data-bismuto-preset': 'fiesta', 'data-bismuto-pointer': 'false', 'data-bismuto-face': 'eyes', 'data-bismuto-theme': 'light', ...extra });
    const XEN = (extra = {}) => ({ 'data-xenon-theme': 'light', 'data-xenon-sleep': '0', 'data-xenon-pointer': 'false', 'data-xenon-face': 'eyes', 'data-xenon-intro': 'false', ...extra });
    const MER = (extra = {}) => ({ 'data-mercurio-state': 'idle', 'data-mercurio-face': 'eyes', 'data-mercurio-pointer': 'false', 'data-mercurio-theme': 'light',
      'data-mercurio-intensity': '1.15', 'data-mercurio-blend': '.75', 'data-mercurio-drops': '9', 'data-mercurio-intro': 'false', 'data-mercurio-finish': 'pulido', ...extra });

    /* ===== LOGO · 0–3.8 s: las cápsulas vuelan desde la profundidad y se arman; la cámara se endereza ===== */
    const S = W / H < .9 ? 3.6 : 3.2, mods = logoModules(WX.l, 0, S);
    mods.forEach((m, i) => {
      const r = (a, b) => a + Math.random() * (b - a);
      const from = m.acc ? { x: (m.x + 260) * u, y: (m.y - 420) * u, z: 900 * u, rotationX: 70, rotationY: -90, rotationZ: 40 }
        : { x: (m.x + r(-900, 900)) * u, y: (m.y + r(-1100, 1100)) * u, z: r(-1800, 400) * u, rotationX: r(-140, 140), rotationY: r(-140, 140), rotationZ: r(-90, 90) };
      gsap.set(m.el, from);
      t.to(m.el, { x: m.x * u, y: m.y * u, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, duration: m.acc ? 1.3 : 1.9, ease: m.acc ? 'expo.out' : 'expo.inOut' }, m.acc ? 1.25 : .05 + i * .035);
    });
    Object.assign(cam, { x: WX.l, y: 0, z: 260, rx: 30, ry: -34, rz: 9 });
    C(0, { rx: 0, ry: 0, rz: 0, z: 0 }, 2.0, 'expo.inOut');
    // la firma: el logo se corre a un lado y aparece el nombre
    t.call(() => { const lk = $('#lock'); lk.querySelector('svg').style.display = 'none';
      Object.assign(lk.style, { left: (W / 2 - 91) * u + 'px', top: H / 2 * u + 'px', transform: 'translateY(-50%)', right: 'auto' });
      gsap.fromTo(lk, { opacity: 0, x: -30 * u, filter: 'blur(10px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: .8, ease: 'expo.out' }); }, null, 2.6);
    // el logo se achica hasta la altura del nombre (≈120 px de alto) y queda a su izquierda
    { const sL = 120 / (96 * S); C(2.0, { x: WX.l + 193 / sL, z: P - P / sL }, .9, 'expo.inOut'); }
    // la cámara entra por la pieza de acento
    C(3.25, { x: WX.l + (LOGO_ACC[0] + 3.2 - 193.34) * S, y: (LOGO_ACC[1] + 10.6 - 135) * S, z: 1330 }, .55, 'power3.in');
    t.to(cam, { blur: 8, duration: .2, ease: 'power2.in' }, 3.6);
    t.call(() => { gsap.killTweensOf('#lock'); gsap.to('#lock', { opacity: 0, duration: .2 }); }, null, 3.25);
    t.call(() => { gsap.killTweensOf('#lock'); gsap.set('#lock', { opacity: 0 }); }, null, 3.75);

    /* ===== EL GANCHO · 3.8–8.8 s: frases cortas, palabra por palabra ===== */
    shot(3.8, { x: WX.f + 5000 }, BG.acc, () => { mods.forEach(m => m.el.remove()); });
    phrase(t, 3.8, [{ text: 'Tu', at: 3.86 }, { text: 'agente', at: 4.0 }, { text: 'ya', at: 4.3 }, { text: 'piensa.', at: 4.45 }], { color: '#fff' });
    shot(5.25, { x: WX.f + 5000 }, BG.card);
    phrase(t, 5.25, [{ text: 'Dale', at: 5.3 }, { text: 'un', at: 5.45 }, { avatar: 'Bismuto', at: 5.95, size: 240, width: 190, attrs: BIS({ 'data-bismuto-glass': 'false' }) }, { text: 'rostro.', at: 5.6 }]);
    bigShrink(t, 7.25, 'Element', '’s', { shrinkAt: .75 });

    /* ===== BISMUTO · 8.8–26 s: sube como producto; el vidrio; el ecualizador; oscuro y claro; sus aplicaciones ===== */
    let bi = null;
    t.call(() => { bi = mk('Bismuto', WX.b, 0, 0, 1100, BIS({ 'data-bismuto-glass': 'css', 'data-bismuto-glass-fade': 'false' })); bi.a.update({ glass }); bi.glass = glass; bi.setLift(-1800); }, null, 7.4);
    // 1 · entra desde abajo, girando, y se asienta
    shot(8.8, () => look({ x: WX.b, y: 0, size: 1100 }, L(.5, .6), L(.58, .55), L(1.45, 1.15)), BG.b, () => { shake.base = .3; });
    rise(t, 8.8, () => bi, { from: -1900, dur: 1.9, rz: -18 });
    CL(8.8, () => look({ x: WX.b, y: 0, size: 1100 }, L(.5, .6), L(.55, .53), L(1.6, 1.05)), 2.6, 'sine.out');
    title(t, 9.7, 11.4, '01', 'Bismuto', TL());
    // 2 · macro del vidrio: el foco se abre y se cierra
    shot(11.4, () => look(bi, L(.81, .72), L(.58, .6), L(2.3, 2.0), { rz: -6 }), BG.b);
    CL(11.4, () => look(bi, L(.75, .68), L(.57, .58), L(2.3, 2.0), { rz: -2 }), 2);
    val(11.6, 34, 16, .9, 'power2.inOut', v => { if (bi) { bi.glass = { ...glass, radius: v }; bi.a.update({ glass: bi.glass }); } });
    val(12.5, 16, 34, .9, 'power2.inOut', v => { if (bi) { bi.glass = { ...glass, radius: v }; bi.a.update({ glass: bi.glass }); } });
    note(t, 11.7, 13.4, 'máscara de vidrio', BL());
    // 3 · el ecualizador, y en el mismo encuadre: claro → oscuro → claro (la cámara apenas se acerca, sin saltos de lado)
    const eqF = () => look(bi, .5, L(.5, .5), L(1.3, 1.05));
    shot(13.4, eqF, BG.b);
    CL(13.4, () => ({ ...eqF(), z: eqF().z + 60 }), 1.6, 'none');
    ['#ff7a01', '#ff3d7f', '#8a5cff'].forEach((c, i) => t.call(() => bi?.a.update({ tint: c }), null, 13.45 + i * .5));
    note(t, 13.6, 15.0, 'ecualizador', BR());
    shot(15.0, () => ({ ...eqF(), z: eqF().z + 60 }), BG.dark, () => bi?.a.update({ theme: 'dark', tint: null, glass: bi.glass }));
    CL(15.0, () => ({ ...eqF(), z: eqF().z + 200 }), 3.0, 'none');
    note(t, 15.25, 17.85, 'oscuro', BL());
    shot(18.0, () => ({ ...eqF(), z: eqF().z + 200 }), BG.b, () => bi?.a.update({ theme: 'light', glass: bi.glass }));
    CL(18.0, () => ({ ...eqF(), z: eqF().z + 250 }), 1.2, 'none');
    note(t, 18.1, 19.15, 'y claro', BL());
    // 4 · aplicaciones de Bismuto: primero como en tu pantalla (la app llena el cuadro y alguien la usa),
    //     luego la pantalla se despega y se mueve como un producto, sin dejar de funcionar
    const FLAT = o => cover(o, { k: 1.0005 });
    const PROD = (o, side = 1, fy = .52) => ({ ...lookScr(o, .5, fy, { wf: L(.66, .6), ry: 14 * side }), rx: 7 });
    const sb = {};
    const demo = o => { try { o?.win?.demo?.start(); } catch (e) { console.warn('[anuncio] demo', e); } };
    // cada pantalla se crea en un corte (así el trabajo de cargarla no se nota a mitad de un plano)
    t.call(() => { const [vw, vh] = vp(); sb.chat = screenApp('bi-assist', [WX.pb, 0, 0, 0], vw, vh, 1500); }, null, 15.0);
    t.call(() => { const [vw, vh] = vp(); sb.music = screenApp('bi-music', [WX.pb + 9000, 0, 0, 0], vw, vh, 1500); }, null, 18.0);
    // las demostraciones se ven como una app abierta en tu teléfono: de frente, a pantalla completa, y se usan solas
    shot(19.2, () => FLAT(sb.chat), BG.x, () => { kill(bi); shake.base = 0; demo(sb.chat); });
    shot(27.0, () => FLAT(sb.music), BG.x, () => { killScr(sb.chat); demo(sb.music); });

    /* lo que sigue va en su propia línea de tiempo, 7.4 s más tarde (las aplicaciones de Bismuto le dieron espacio) */
    const top = t, DX = 7.4;
    t = gsap.timeline();

    /* ===== XENÓN · 26–38.8 s: sale de sus ojos; los créditos; sus subagentes arman interfaces de verdad ===== */
    let xe = null;
    t.call(() => { xe = mk('Xenon', WX.x, 0, 0, 1100, XEN({ 'data-xenon-task-cost': '0' })); }, null, 24.6);
    shot(26.0, () => look(xe, .5, .5, 6.2), BG.x, () => { ['music', 'chat'].forEach(k => killScr(sb[k])); shake.base = .3; });
    CL(26.0, () => look(xe, .5, L(.56, .54), L(1.05, .9)), 2.2, 'expo.out');
    title(t, 26.8, 28.2, '02', 'Xenón', TL());
    // cerca: gasta créditos y se recarga
    shot(28.2, () => look(xe, .44, .5, 1.55, { rz: -4 }), BG.x);
    CL(28.2, () => look(xe, .44, .5, 1.75), 2.2);
    t.call(() => xe?.a.animateCredits(6, 1.0), null, 28.4);
    t.call(() => xe?.a.animateCredits(100, 1.0), null, 29.5);
    note(t, 28.5, 30.4, '<em>créditos</em>', TL());
    // el estudio: pides una landing y los subagentes de Xenón la arman bloque por bloque; luego sale como producto
    const sx = {};
    t.call(() => { const [vw, vh] = vp(); sx.orq = screenApp('xe-build', [WX.px, 0, 0, 0], vw, vh, 1500); }, null, 26.0);
    P0(30.25, () => demo(sx.orq));
    shot(30.4, () => FLAT(sx.orq), BG.x, () => { kill(xe); shake.base = 0; });

    /* ===== MERCURIO · 38.8–51.8 s: el espejo, los acabados, la música líquida (sus tiempos, +5.4 s) ===== */
    const main = t, OM = 5.4, OF = 14.2;
    t = gsap.timeline();
    let hg = null;
    t.call(() => { hg = mk('Mercurio', WX.m, 0, 0, 1200, MER()); }, null, 32.0);
    shot(33.4, () => look(hg, .5, .5, 6.0), BG.m, () => { killScr(sx.orq); shake.base = .3; });
    CL(33.4, () => look(hg, L(.5, .6), L(.53, .55), L(1.2, 1.0)), 2.2, 'expo.out');
    title(t, 34.2, 35.6, '03', 'Mercurio', TL());
    shot(35.6, () => look(hg, L(-.1, .15), L(.66, .7), L(2.6, 2.2), { rz: -5 }), BG.m);
    CL(35.6, () => look(hg, L(-.02, .2), L(.64, .68), L(2.6, 2.2), { rz: -1 }), 2);
    note(t, 35.9, 37.6, 'metal <em>espejo</em>', BR());
    const looks = [['mate', 'oro', '#f3ecdc', 'mate', [.765, .38, 1.6, 4], [.7, .42, 1.35, 3]],
      ['granulado', 'cobalto', '#e3e7f2', 'granulado', [.1, .535, 2.0, -6], [.25, .55, 1.7, -4]],
      ['perforado', 'naranja', '#f6e7dc', 'perforado', [.5, .33, 1.4, 0], [.5, .38, 1.2, 0]],
      ['pulido', '#d04a8a', '#f5e5ee', 'tu color', [.7, .69, 2.2, 7], [.66, .66, 1.8, 5]]];
    looks.forEach(([finish, tone, bg, word, v, h], i) => { const at = 37.6 + i * 1.4, f = v.map((a, j) => L(a, h[j]));
      shot(at, () => look(hg, f[0], f[1], f[2], { rz: f[3] }), bg, () => hg?.a.update({ finish, tone }));
      CL(at, () => look(hg, f[0], f[1], f[2] * 1.08), 1.4, 'sine.out');
      note(t, at + .05, at + 1.38, word, BL()); });
    // la música: asoma como un planeta desde abajo y salpica gotas al ritmo
    shot(43.2, () => look(hg, .5, L(.96, 1.05), L(1.9, 1.5)), BG.m, () => { hg?.a.update({ finish: 'pulido', tone: 'mercurio', state: audio ? 'music' : 'speaking' }); shake.k = .35; });
    CL(43.2, () => look(hg, .5, L(.74, .78), L(1.8, 1.4)), 3.2, 'sine.out');
    note(t, 43.9, 46.2, 'metal <em>líquido</em>', TR());
    main.add(t, OM); t = main;

    /* ===== APLICACIONES DE MERCURIO · el asistente de un banco: le preguntas y responde con el gráfico ===== */
    const sm = {};
    t.call(() => { const [vw, vh] = vp(); sm.bank = screenApp('hg-bank', [WX.pm, 0, 0, 0], vw, vh, 1500); }, null, 48.6);
    shot(51.8, () => FLAT(sm.bank), BG.m, () => { kill(hg); shake.k = 0; shake.base = 0; demo(sm.bank); });

    /* ===== CIERRE · 57–65.6 s (sus tiempos, +10.6 s) ===== */
    t = gsap.timeline();
    /* ===== CIERRE · 46.4–55 s: «Tres avatares», y suben los tres juntos ===== */
    shot(46.4, { x: WX.f + 5000 }, BG.card, () => { killScr(sm.bank); shake.k = 0; });
    phrase(t, 46.4, [{ text: 'Tres', at: 46.45 }, { avatar: 'Bismuto', at: 46.95, size: 210, width: 160, attrs: BIS({ 'data-bismuto-glass': 'false' }) },
      { avatar: 'Xenon', at: 47.15, size: 170, width: 150, attrs: XEN() }, { avatar: 'Mercurio', at: 47.35, size: 200, width: 150, attrs: MER({ 'data-mercurio-drops': '5' }) },
      { text: 'avatares.', at: 46.6 }]);
    const fin = {};
    // composición del cierre por formato: b/x/m = [x, z, tamaño], bl = altura a la que flota Bismuto, fy = piso, cam, firma
    const FIN = {
      '9x16': { b: [10, -700, 1300], x: [330, -350, 820], m: [-220, 0, 1100], bl: 720, fy: 560, cam: [40, 320, 380], lock: 'tl' },
      '4x5': { b: [20, -700, 1150], x: [310, -330, 740], m: [-230, 0, 960], bl: 470, fy: 400, cam: [20, 260, 320], lock: 'tl' },
      '1x1': { b: [0, -800, 1100], x: [300, -300, 700], m: [-230, 0, 860], bl: 290, fy: 300, cam: [0, 200, 260], lock: 'tl' },
      '16x9': { b: [-60, -500, 1200], x: [300, -250, 820], m: [620, 0, 820], bl: 260, fy: 380, cam: [-40, 40, 110], lock: 'left' } }[fmt];
    t.call(() => {
      fin.b = mk('Bismuto', WX.f + FIN.b[0], FIN.fy - FIN.b[2] * FOOT.Bismuto, FIN.b[1], FIN.b[2], BIS({ 'data-bismuto-glass': 'css' }));
      fin.b.glass = { ...glass, radius: 38, blur: 34, fade: true }; fin.b.a.update({ glass: fin.b.glass });
      fin.x = mk('Xenon', WX.f + FIN.x[0], FIN.fy - FIN.x[2] * FOOT.Xenon, FIN.x[1], FIN.x[2], XEN());
      fin.m = mk('Mercurio', WX.f + FIN.m[0], FIN.fy - FIN.m[2] * FOOT.Mercurio, FIN.m[1], FIN.m[2], MER({ 'data-mercurio-state': audio ? 'music' : 'idle', 'data-mercurio-drops': '7' }));
      for (const o of Object.values(fin)) o.setLift(-2600);
    }, null, 45.6);
    shot(48.5, () => ({ x: WX.f, y: FIN.cam[0], z: FIN.cam[1] }), BG.f, () => { shake.base = .25; });
    rise(t, 48.55, () => fin.b, { from: -1600, to: FIN.bl, dur: 2.0, rz: 14 });
    hover(t, 50.55, 4.4, () => fin.b, FIN.bl, 24);
    rise(t, 48.85, () => fin.x, { from: -1900, dur: 1.9, rz: -12 });
    rise(t, 49.15, () => fin.m, { from: -2100, dur: 1.9, rz: 10 });
    C(49.6, { x: WX.f + 40, z: FIN.cam[2] }, 5.4);
    t.call(() => { const lk = $('#lock'), side = FIN.lock === 'left'; lk.querySelector('svg').style.display = ''; place(lk, side ? { x: .06, y: .5 } : TL()); lk.style.transform = side ? 'translateY(-50%)' : 'none';
      gsap.fromTo(lk, { opacity: 0, y: 24 * u, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .9, ease: 'expo.out' }); }, null, 50.2);
    t.to('#fade', { opacity: 1, duration: 1.1, ease: 'power2.inOut' }, T.end - 1.2);
    t.call(() => { if (A.el) gsap.to(A.el, { volume: 0, duration: 1.2 }); }, null, T.end - 1.4);
    t.call(() => { Object.values(fin).forEach(kill); }, null, T.end);
    main.add(t, OF); t = main;
    top.add(t, DX); t = top;

    tl = t; window.__tl = t;
    return t;
  }

  /* ---------- reproducir, pausar, reiniciar ---------- */
  async function play() {
    $('#ui').hidden = true;
    try { await startAudio(); } catch (e) { console.warn('[anuncio] audio', e); }
    await document.fonts?.ready;
    build(); playing = true; tl.play(0); document.body.classList.add('rec');
  }
  function togglePause() {
    if (!tl || recording) return;
    playing = !playing;
    playing ? (tl.resume(), A.el?.play()) : (tl.pause(), A.el?.pause());
    $('#b-pp').textContent = playing ? 'Pausa' : 'Seguir';
  }
  function restart() { if (recording) return; if (A.el) { A.el.currentTime = 0; A.el.volume = 1; A.el.play().catch(() => {}); } build(); playing = true; tl.play(0); $('#b-pp').textContent = 'Pausa'; }

  /* ---------- exportar: graba la pestaña recortada al cuadro, con el audio, y descarga ---------- */
  let recording = false;
  async function exportVideo() {
    if (!navigator.mediaDevices?.getDisplayMedia || !window.MediaRecorder) { msg('Este navegador no puede grabar la pestaña. Usa Chrome o Edge de escritorio.'); return; }
    let disp;
    try {
      disp = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'browser', frameRate: { ideal: 30 } }, audio: false,
        preferCurrentTab: true, selfBrowserSurface: 'include', surfaceSwitching: 'exclude' });
    } catch (e) { msg('No se compartió la pestaña: no hay nada que grabar.'); return; }
    const vt = disp.getVideoTracks()[0];
    $('#ui').hidden = true; document.body.classList.add('rec', 'recording'); recording = true; $('#bar').classList.remove('on');
    let cropped = false;
    if (window.CropTarget && vt.cropTo) { try { await vt.cropTo(await CropTarget.fromElement(stage)); cropped = true; } catch (e) { console.warn('[anuncio] recorte', e); } }
    try { await startAudio(); } catch (e) { console.warn('[anuncio] audio', e); }
    await document.fonts?.ready;
    const tracks = [vt]; if (hasAudio()) tracks.push(...A.stream.getAudioTracks());
    const types = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const mimeType = types.find(m => MediaRecorder.isTypeSupported(m)) || '';
    const rec = new MediaRecorder(new MediaStream(tracks), { mimeType, videoBitsPerSecond: 16e6, audioBitsPerSecond: 192e3 });
    const chunks = []; rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    const done = new Promise(r => { rec.onstop = r; });
    build();
    await new Promise(r => setTimeout(r, 500));   // que el recorte y el primer cuadro se asienten
    if (A.el) { A.el.currentTime = 0; A.el.volume = 1; await A.el.play().catch(() => {}); }
    rec.start(1000); playing = true; tl.play(0);
    onEnd = () => setTimeout(() => rec.state !== 'inactive' && rec.stop(), 400);
    await done; onEnd = null;
    disp.getTracks().forEach(t => t.stop()); recording = false; document.body.classList.remove('recording');
    const ext = /mp4/.test(rec.mimeType || mimeType) ? 'mp4' : 'webm', blob = new Blob(chunks, { type: rec.mimeType || mimeType || 'video/webm' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `elements-${fmt}.${ext}`; document.body.appendChild(a); a.click(); a.remove();
    $('#ui').hidden = false;
    msg(`Listo: elements-${fmt}.${ext}${cropped ? '' : ' (tu navegador no recortó al cuadro: se grabó la pestaña entera)'}.`);
  }

  $('#go').addEventListener('click', play);
  $('#rec').addEventListener('click', exportVideo);
  $('#b-pp').addEventListener('click', togglePause);
  $('#b-re').addEventListener('click', restart);
  $('#b-src').addEventListener('click', () => { if (playing) togglePause(); $('#ui').hidden = false; });
  $('#b-fs').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  let hideBar = false, barT = 0;
  function showBar(force) {
    if ((hideBar || recording) && !force) return;
    $('#bar').classList.add('on'); document.body.classList.remove('rec');
    clearTimeout(barT); barT = setTimeout(() => { if (playing) { $('#bar').classList.remove('on'); document.body.classList.add('rec'); } }, 1800);
  }
  addEventListener('mousemove', () => { if ($('#ui').hidden) showBar(); });
  addEventListener('keydown', e => {
    if (e.target.matches('input') || recording) return;
    if (e.code === 'Space') { e.preventDefault(); togglePause(); }
    else if (e.key === 'r' || e.key === 'R') restart();
    else if (e.key === 'h' || e.key === 'H') { hideBar = !hideBar; $('#bar').classList.toggle('on', !hideBar); }
    else if (e.key === 'f' || e.key === 'F') $('#b-fs').click();
  });
  // vista previa para revisar (sin panel): ?t=0&audio=demo arranca solo
  if (q.has('t')) { $('#ui').hidden = true; if (q.get('audio') === 'demo') chooseDemo(); else A.kind = 'none';
    (async () => { try { await startAudio(); } catch (e) {} await document.fonts?.ready; build(); playing = true; tl.play(0); })(); }
  window.__anuncio = { A, cam, setFormat };
})();
