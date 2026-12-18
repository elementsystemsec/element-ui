/* ELEMENT AVATARS · anuncio vertical (9:16), solo en claro.
 * Montado con cortes, como un comercial de producto: cada avatar se filma como un objeto esférico con peso (cae y
 * rebota sobre su sombra, asoma como un planeta, se ve en macro) y cada plano dura lo que tarda su animación en verse.
 * Los avatares se encadenan con cortes a juego: la cámara entra a los ojos de uno y sale de los del siguiente.
 * El audio llega como MediaStream (el compartido, o el de tu archivo con captureStream): así lo leen los tres a la vez. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const stage = $('#stage'), world = $('#world'), UI = window.ElementUI;
  let u = 1, tl = null, playing = false;
  const fit = () => { u = Math.min(innerHeight / 1920, innerWidth / 1080); document.documentElement.style.setProperty('--u', u + 'px'); };
  fit();
  addEventListener('resize', () => { if (!playing) { fit(); if (tl) build(); } });

  /* ---------- audio ---------- */
  const A = { kind: null, el: null, stream: null, ctx: null, an: null, buf: null, lvl: 0, avg: 0, last: 0 };
  const msg = t => { $('#msg').textContent = t || ''; };
  const pick = k => $$('[data-src]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.src === k)));
  function stopAudio() { A.el?.pause(); A.stream?.getTracks().forEach(t => t.stop()); A.el = A.stream = null; A.kind = null; try { A.ctx?.close(); } catch (e) {} A.ctx = A.an = null; }
  function chooseFile(f) { stopAudio(); A.kind = 'file'; A.el = new Audio(URL.createObjectURL(f)); pick('file'); msg(`Listo: ${f.name}`); $('#go').disabled = false; }
  async function chooseShare() {
    stopAudio();
    try {
      const s = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      if (!s.getAudioTracks().length) { s.getTracks().forEach(t => t.stop()); msg('No llegó audio: vuelve a compartir y activa «Compartir audio».'); return; }
      A.kind = 'share'; A.stream = s; pick('share'); msg('Compartiendo audio. Pon a sonar tu música y reproduce.'); $('#go').disabled = false;
    } catch (e) { msg('No se compartió nada.'); }
  }
  function chooseDemo() {
    stopAudio(); const url = window.crearPistaDemo ? crearPistaDemo() : null;
    if (!url) { msg('No se pudo crear la pista de prueba.'); return; }
    A.kind = 'demo'; A.el = new Audio(url); A.el.loop = true; pick('demo'); msg('Pista de prueba lista (112 bpm).'); $('#go').disabled = false;
  }
  function chooseNone() { stopAudio(); A.kind = 'none'; pick('none'); msg('Sin audio: los avatares siguen su pulso propio.'); $('#go').disabled = false; }
  $$('[data-src]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.src; k === 'file' ? $('#file').click() : k === 'share' ? chooseShare() : k === 'demo' ? chooseDemo() : chooseNone(); }));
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

  /* ---------- avatares en el mundo, como producto: con peso y sombra de contacto ---------- */
  const live = new Set();
  function host(x, y, z, size) {
    const h = document.createElement('div'); h.className = 'host';
    h.style.width = h.style.height = size * u + 'px';
    world.appendChild(h); gsap.set(h, { x: (x - size / 2) * u, y: (y - size / 2) * u, z: z * u });
    return h;
  }
  // desde el centro del avatar hasta donde "toca el suelo" (fracción del tamaño)
  const FOOT = { Bismuto: .21, Xenon: .37, Mercurio: .29 };
  function mk(kind, x, y, z, size, attrs = {}, { shadow = true } = {}) {
    const h = host(x, y, z, size), el = document.createElement('div'); el.className = 'av';
    el.setAttribute('data-element-' + kind.toLowerCase(), '');
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    h.appendChild(el);
    const a = UI[kind].mount(el)[0], o = { kind, el, a, h, x, y, z, size, lift: 0 };
    if (shadow) {
      const sh = o.sh = document.createElement('div'); sh.className = 'sh';
      const w = size * .62, hh = size * .075; sh.style.width = w * u + 'px'; sh.style.height = hh * u + 'px';
      world.appendChild(sh); gsap.set(sh, { x: (x - w / 2) * u, y: (y + size * FOOT[kind] - hh / 2) * u, z: (z + 2) * u });
    }
    o.setLift = v => { o.lift = v; gsap.set(h, { y: (y - v - size / 2) * u });
      if (o.sh) { const k = Math.min(1, v / 1400); gsap.set(o.sh, { scale: 1 - .55 * k, opacity: 1 - .9 * k }); } };
    if (kind === 'Bismuto') el.style.setProperty('--eui-bismuto-glass', bgNow);
    live.add(o); feed(kind, a);
    return o;
  }
  const kill = o => { if (!o || !live.has(o)) return; try { o.a.destroy(); } catch (e) {} o.h.remove(); o.sh?.remove(); live.delete(o); };
  // caída con rebote: el avatar baja desde fuera del cuadro, su sombra se aprieta al acercarse y el golpe sacude la cámara
  function drop(t, at, get, { from = 1700, to = 0, dur = 1.25, hit = .5, ease = 'bounce.out', hitAt = .36 } = {}) {
    const p = { v: from };
    t.call(() => { p.v = from; get()?.setLift(from); }, null, at - .02);
    t.to(p, { v: to, duration: dur, ease, onUpdate: () => get()?.setLift(p.v) }, at);
    if (hit) t.call(() => { shake.amp = Math.max(shake.amp, hit); }, null, at + dur * hitAt);
  }

  /* ---------- la cámara ---------- */
  const cam = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, blur: 0 }, shake = { amp: 0, base: 0, k: 0 };
  function applyCam() {
    const t = performance.now() / 1000, s = shake.amp, b = shake.base;
    // pulso de cámara al hombro (lento) + golpe (rápido)
    const hx = (Math.sin(t * .9) + Math.sin(t * 1.7 + 1)) * 6 * b, hy = (Math.sin(t * 1.1 + 2) + Math.sin(t * .6)) * 6 * b, hr = Math.sin(t * .7) * .5 * b;
    const sx = (Math.sin(t * 37) + Math.sin(t * 23.3)) * 9 * s, sy = (Math.sin(t * 31.7) + Math.cos(t * 19.1)) * 11 * s, sr = Math.sin(t * 29.3) * .9 * s;
    world.style.transform = `rotateZ(${cam.rz + sr + hr}deg) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) translate3d(${(-cam.x + sx + hx) * u}px,${(-cam.y + sy + hy) * u}px,${cam.z * u}px)`;
    world.style.filter = cam.blur > .2 ? `blur(${cam.blur * u}px)` : 'none';
    shake.amp *= .88;
  }

  /* ---------- fondos planos y claros ---------- */
  let bgNow = '#f4ede6';
  const setBg = c => { bgNow = c; stage.style.setProperty('--bg', c);
    for (const o of live) if (o.kind === 'Bismuto') { o.el.style.setProperty('--eui-bismuto-glass', c); o.a.update(o.glass ? { glass: o.glass } : {});
      o.h.style.visibility = 'hidden'; requestAnimationFrame(() => requestAnimationFrame(() => { o.h.style.visibility = ''; })); } };

  /* ---------- textos: entran con el corte, chicos ---------- */
  const place = (el, pos) => Object.assign(el.style, { left: pos.left != null ? pos.left * u + 'px' : 'auto', right: pos.right != null ? pos.right * u + 'px' : 'auto',
    top: pos.top != null ? pos.top * u + 'px' : 'auto', bottom: pos.bottom != null ? pos.bottom * u + 'px' : 'auto', textAlign: pos.right != null ? 'right' : 'left' });
  function title(t, at, out, tag, name, pos) {
    t.call(() => { const a = $('#hud-a'); place(a, pos); $('#tag').textContent = tag; $('#name').textContent = name;
      gsap.fromTo(a, { opacity: 1, y: 22 * u }, { y: 0, duration: .6, ease: 'expo.out' }); }, null, at);
    t.call(() => { gsap.killTweensOf('#hud-a'); gsap.set('#hud-a', { opacity: 0 }); }, null, out);
  }
  function note(t, at, out, html, pos) {
    t.call(() => { const b = $('#hud-b'); place(b, pos); $('#note').innerHTML = html;
      gsap.fromTo(b, { opacity: 1, y: 16 * u }, { y: 0, duration: .5, ease: 'expo.out' }); }, null, at);
    t.call(() => { gsap.killTweensOf('#hud-b'); gsap.set('#hud-b', { opacity: 0 }); }, null, out);
  }

  /* ---------- la cámara se sacude con los golpes del audio (solo donde se pide) ---------- */
  (function loop() {
    requestAnimationFrame(loop);
    if (A.an && playing) {
      A.an.getByteFrequencyData(A.buf);
      let lo = 0; for (let i = 0; i < 12; i++) lo += A.buf[i];
      const bass = lo / 12 / 255; A.avg += (bass - A.avg) * .08;
      if (shake.k && bass - A.avg > .12 && performance.now() - A.last > 220) { A.last = performance.now(); shake.amp = Math.max(shake.amp, Math.min(1, (bass - A.avg) * 4) * shake.k); }
    }
    if (tl) { const t = tl.time(); $('#b-t').textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`; }
  })();

  /* ---------- la línea de tiempo: planos con cortes ---------- */
  const W = { b: 0, x: 3000, m: 6000, f: 9000 };   // cada avatar en su lugar del mundo; los cortes saltan entre ellos
  const T = { end: 54 };
  const BG = { b: '#f4ede6', x: '#ecebf3', m: '#e8eef4', f: '#f2f1ee' };

  function build() {
    tl?.kill(); [...live].forEach(kill); gsap.globalTimeline.clear(); gsap.ticker.remove(applyCam);
    world.innerHTML = '';
    Object.assign(cam, { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, blur: 0 }); shake.amp = shake.base = shake.k = 0;
    stage.classList.add('light'); setBg(BG.b);
    gsap.set(['#hud-a', '#hud-b', '#fade'], { opacity: 0 });
    gsap.ticker.add(applyCam);
    const t = gsap.timeline({ paused: true, onComplete: () => { playing = false; showBar(true); } });
    const audio = hasAudio();
    // un plano: en el corte la cámara salta a su encuadre (y el fondo cambia); luego se mueve dentro del plano
    const shot = (at, set, bg, fn) => t.call(() => { Object.assign(cam, { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, blur: 0 }, set); if (bg) setBg(bg); fn?.(); }, null, at);
    const C = (at, vars, d, ease = 'sine.inOut') => t.to(cam, { ...vars, duration: d, ease }, at + .001);
    const val = (at, from, to, d, ease, fn) => { const o = { v: from }; t.call(() => { o.v = from; }, null, at - .001); t.to(o, { v: to, duration: d, ease, onUpdate: () => fn(o.v) }, at); };

    /* ===== BISMUTO · 0–15 s: el vidrio, la caída, los colores ===== */
    let bi = null;
    const glass = { enabled: true, mode: 'canvas', mask: true, radius: 34, blur: 44, alpha: 48, fade: false };
    const BY = 140, BS = 1100;   // centro y tamaño de Bismuto
    t.call(() => {
      bi = mk('Bismuto', W.b, BY, 0, BS, { 'data-bismuto-state': audio ? 'equalizer' : 'speaking', 'data-bismuto-preset': 'fiesta', 'data-bismuto-glass': 'canvas',
        'data-bismuto-glass-fade': 'false', 'data-bismuto-pointer': 'false', 'data-bismuto-face': 'eyes', 'data-bismuto-theme': 'light' });
      bi.a.update({ glass }); bi.glass = glass;
    }, null, 0);
    // 1 · macro: el borde del teseracto pasa por detrás del vidrio desenfocado
    shot(0, { x: W.b + 320, y: BY - 170, z: 860, rz: 5 }, BG.b);
    C(0, { x: W.b + 170, y: BY - 120, rz: 0, z: 940 }, 2.4, 'sine.out');
    // 2 · la caída: entra desde arriba, rebota sobre su sombra
    shot(2.4, { x: W.b, y: BY - 40, z: -120 }, BG.b, () => { shake.base = .35; });
    drop(t, 2.42, () => bi, { from: 1700, dur: 1.3, hit: .55 });
    C(2.4, { z: 40 }, 2.8, 'sine.inOut');
    title(t, 3.3, 5.2, '01', 'Bismuto', { left: 80, top: 150 });
    // 3 · héroe: grande, cortado por la derecha; el ecualizador y los colores fluyen
    shot(5.2, { x: W.b + 230, y: BY + 40, z: 420, rz: -3 }, BG.b);
    C(5.2, { z: 540, rz: 0, x: W.b + 200 }, 3.4);
    ['#ff7a01', '#ff3d7f', '#8a5cff', '#2fb8ff'].forEach((c, i) => t.call(() => bi?.a.update({ tint: c }), null, 5.25 + i * .85));
    // 4 · macro del vidrio: el foco se abre y se cierra
    shot(8.6, { x: W.b - 150, y: BY - 70, z: 780, rz: -6 }, BG.b, () => bi?.a.update({ tint: null }));
    C(8.6, { x: W.b - 90, rz: -2 }, 2.2);
    val(8.8, 34, 16, 1, 'power2.inOut', v => { if (bi) { bi.glass = { ...glass, radius: v }; bi.a.update({ glass: bi.glass }); } });
    val(9.8, 16, 34, 1, 'power2.inOut', v => { if (bi) { bi.glass = { ...glass, radius: v }; bi.a.update({ glass: bi.glass }); } });
    note(t, 9.0, 10.8, 'máscara de vidrio', { left: 80, bottom: 220 });
    // 5 · colores: cada corte, un color y su fondo, otro encuadre (como los colores de un teléfono)
    const ways = [['#ff6a1a', '#f7e6da', { x: W.b + 300, y: BY - 60, z: 600, rz: -8 }], ['#18b979', '#e1efe6', { x: W.b - 250, y: BY + 220, z: 380, rz: 5 }],
      ['#2f7bff', '#e1e8f6', { x: W.b, y: BY + 60, z: -260 }], ['#d63fd0', '#f2e3f2', { x: W.b + 140, y: BY - 260, z: 700, rz: 9 }]];
    ways.forEach(([tint, bg, fr], i) => { const at = 10.8 + i * .75; t.call(() => bi?.a.update({ tint }), null, at - .3); shot(at, fr, bg); C(at, { z: fr.z + 70 }, .75, 'none'); });
    // 6 · vuelve al centro y la cámara entra a su núcleo: corte a Xenón con los ojos en el mismo lugar
    shot(13.8, { x: W.b, y: BY, z: 0 }, BG.b, () => bi?.a.update({ tint: null }));
    C(14.2, { z: 1180 }, .8, 'power3.in');

    /* ===== XENÓN · 15–29 s: la esfera, sus subagentes trabajando, los créditos ===== */
    let xe = null; const ag = {};
    const XY = 330, XS = 1100;
    t.call(() => { xe = mk('Xenon', W.x, XY, 0, XS, { 'data-xenon-theme': 'light', 'data-xenon-sleep': '0', 'data-xenon-pointer': 'false', 'data-xenon-face': 'eyes',
      'data-xenon-task-cost': '0', 'data-xenon-intro': 'false', 'data-xenon-prism-size': String(Math.round(44 * u)) }); }, null, 13.0);
    // 7 · de los ojos de Bismuto a los de Xenón: la cámara sale del orbe
    shot(15.0, { x: W.x, y: XY, z: 1150 }, BG.x, () => { kill(bi); shake.base = .3; });
    C(15.0, { z: -40, y: XY - 300 }, 2.4, 'expo.out');
    title(t, 15.9, 17.4, '02', 'Xenón', { left: 80, top: 150 });
    // 8 · plano general: los subagentes salen como prismas de color, trabajan, se gastan y vuelven
    shot(17.4, { x: W.x - 40, y: XY - 330, z: -60 }, BG.x);
    C(17.4, { x: W.x + 30, rz: 1.5 }, 8);
    const spot = () => { const r = stage.getBoundingClientRect(), w = (170 + Math.random() * 130) * u, h = (70 + Math.random() * 70) * u;
      return { left: r.left + r.width * (.07 + Math.random() * .6), top: r.top + r.height * (.1 + Math.random() * .3), width: w, height: h }; };
    t.call(() => {
      [['Diseño', 'violeta', 'select'], ['Texto', 'verde', 'click'], ['Revisión', 'azul', 'select'], ['Orden', 'coral', 'click']].forEach(([label, color, action], i) => setTimeout(() => {
        if (!xe) return; const a = ag[color] = xe.a.spawnAgent({ label, color });
        setTimeout(() => a?.spawnSubagent({ label: action === 'click' ? 'clic' : 'seleccionar', targets: () => spot(), action, tasks: 3, taskTime: 650 }), 350);
      }, i * 300));
    }, null, 16.6);
    note(t, 18.6, 21.4, '<em>sub</em>agentes', { right: 80, bottom: 200 });
    // 9 · cerca: gasta créditos (los cubos se apagan) y se recarga
    shot(25.4, { x: W.x + 60, y: XY - 20, z: 560, rz: -4 }, BG.x, () => Object.values(ag).forEach(h => h?.release?.()));
    C(25.4, { z: 640, rz: 0 }, 3);
    t.call(() => xe?.a.animateCredits(6, 1.1), null, 25.6);
    t.call(() => xe?.a.animateCredits(100, 1.1), null, 27.0);
    note(t, 25.7, 28.3, '<em>créditos</em>', { left: 80, top: 150 });
    // 10 · entra al orbe: corte a Mercurio
    shot(28.3, { x: W.x, y: XY, z: 120 }, BG.x);
    C(28.4, { z: 1200 }, .8, 'power3.in');

    /* ===== MERCURIO · 29–44 s: el espejo, los acabados, la música líquida ===== */
    let hg = null;
    const MY = 220, MS = 1200;
    t.call(() => { hg = mk('Mercurio', W.m, MY, 0, MS, { 'data-mercurio-state': 'idle', 'data-mercurio-face': 'eyes', 'data-mercurio-pointer': 'false', 'data-mercurio-theme': 'light',
      'data-mercurio-intensity': '1.15', 'data-mercurio-blend': '.75', 'data-mercurio-drops': '9', 'data-mercurio-intro': 'false', 'data-mercurio-finish': 'pulido' }); }, null, 27.6);
    // 11 · sale de los ojos de Mercurio
    shot(29.2, { x: W.m, y: MY, z: 1150 }, BG.m, () => { kill(xe); shake.base = .3; });
    C(29.2, { z: 120, y: MY - 60 }, 2.6, 'expo.out');
    title(t, 30.1, 31.8, '03', 'Mercurio', { left: 80, top: 150 });
    // 12 · macro del espejo: las luces se desplazan sobre el metal
    shot(31.8, { x: W.m + 250, y: MY - 120, z: 860, rz: -5 }, BG.m);
    C(31.8, { x: W.m + 160, y: MY - 80, rz: -1 }, 2.4);
    note(t, 32.3, 34.2, 'metal <em>espejo</em>', { left: 80, bottom: 220 });
    // 13 · acabados: un corte por acabado, con su fondo y su encuadre
    const looks = [['mate', 'oro', '#f3ecdc', 'mate', { x: W.m - 200, y: MY + 160, z: 420, rz: 4 }],
      ['granulado', 'cobalto', '#e3e7f2', 'granulado', { x: W.m + 260, y: MY - 40, z: 560, rz: -6 }],
      ['perforado', 'naranja', '#f6e7dc', 'perforado', { x: W.m, y: MY + 260, z: 300 }],
      ['pulido', '#d04a8a', '#f5e5ee', 'tu color', { x: W.m - 120, y: MY - 200, z: 640, rz: 7 }]];
    looks.forEach(([finish, tone, bg, word, fr], i) => { const at = 34.2 + i * 1.4;
      shot(at, fr, bg, () => hg?.a.update({ finish, tone })); C(at, { z: fr.z + 90, rz: 0 }, 1.4, 'sine.out');
      note(t, at + .05, at + 1.38, word, { left: 80, bottom: 220 }); });
    // 14 · la música: asoma como un planeta desde abajo y salpica gotas al ritmo
    shot(39.8, { x: W.m, y: MY - 560, z: 520 }, BG.m, () => { hg?.a.update({ finish: 'pulido', tone: 'mercurio', state: audio ? 'music' : 'speaking' }); shake.k = .35; });
    C(39.8, { y: MY - 300, z: 470 }, 4.2, 'sine.out');
    note(t, 40.6, 43.6, 'metal <em>líquido</em>', { right: 80, top: 150 });

    /* ===== CIERRE · 44–54 s: caen los tres, uno por golpe, sobre el mismo piso ===== */
    let fin = {};
    const FY = 560;
    t.call(() => {
      fin.b = mk('Bismuto', W.f + 10, FY - 1300 * FOOT.Bismuto, -700, 1300, { 'data-bismuto-state': audio ? 'equalizer' : 'speaking', 'data-bismuto-preset': 'fiesta', 'data-bismuto-glass': 'canvas',
        'data-bismuto-glass-fade': 'false', 'data-bismuto-pointer': 'false', 'data-bismuto-face': 'eyes', 'data-bismuto-theme': 'light' });
      fin.b.glass = { ...glass, radius: 38, blur: 34 }; fin.b.a.update({ glass: fin.b.glass });
      fin.x = mk('Xenon', W.f + 330, FY - 820 * FOOT.Xenon, -350, 820, { 'data-xenon-theme': 'light', 'data-xenon-sleep': '0', 'data-xenon-pointer': 'false', 'data-xenon-face': 'eyes', 'data-xenon-intro': 'false' });
      fin.m = mk('Mercurio', W.f - 220, FY - 1100 * FOOT.Mercurio, 0, 1100, { 'data-mercurio-state': audio ? 'music' : 'idle', 'data-mercurio-face': 'eyes', 'data-mercurio-pointer': 'false', 'data-mercurio-theme': 'light',
        'data-mercurio-intensity': '1.15', 'data-mercurio-blend': '.75', 'data-mercurio-drops': '7', 'data-mercurio-intro': 'false', 'data-mercurio-finish': 'pulido' });
      for (const o of Object.values(fin)) o.setLift(3200);
    }, null, 43.2);
    shot(44.0, { x: W.f, y: 40, z: 320 }, BG.f, () => { kill(hg); shake.k = 0; shake.base = .25; });
    drop(t, 44.15, () => fin.b, { from: 3200, to: 720, dur: 1.4, ease: 'back.out(1.3)', hit: 0 });   // flota: baja y se queda en el aire
    t.to({}, { duration: 6, repeat: 0, onUpdate() { const o = fin.b; if (o) o.setLift(720 + Math.sin((this.time()) * 1.6) * 26); } }, 45.6);
    drop(t, 44.8, () => fin.x, { from: 3000, dur: 1.2, hit: .4 });
    drop(t, 45.4, () => fin.m, { from: 3200, dur: 1.3, hit: .65 });
    C(46.6, { x: W.f + 50, z: 380 }, 6.4);
    title(t, 46.8, 54, 'HTML · CSS · JS', 'Element Avatars', { left: 80, top: 150 });
    t.to('#fade', { opacity: 1, duration: 1.1, ease: 'power2.inOut' }, T.end - 1.2);
    t.call(() => { if (A.el) gsap.to(A.el, { volume: 0, duration: 1.2 }); }, null, T.end - 1.4);
    t.call(() => Object.values(fin).forEach(kill), null, T.end);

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
    if (!tl) return;
    playing = !playing;
    playing ? (tl.resume(), A.el?.play()) : (tl.pause(), A.el?.pause());
    $('#b-pp').textContent = playing ? 'Pausa' : 'Seguir';
  }
  function restart() { if (A.el) { A.el.currentTime = 0; A.el.volume = 1; A.el.play().catch(() => {}); } build(); playing = true; tl.play(0); $('#b-pp').textContent = 'Pausa'; }
  $('#go').addEventListener('click', play);
  $('#b-pp').addEventListener('click', togglePause);
  $('#b-re').addEventListener('click', restart);
  $('#b-src').addEventListener('click', () => { if (playing) togglePause(); $('#ui').hidden = false; });
  $('#b-fs').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  let hideBar = false, barT = 0;
  function showBar(force) {
    if (hideBar && !force) return;
    $('#bar').classList.add('on'); document.body.classList.remove('rec');
    clearTimeout(barT); barT = setTimeout(() => { if (playing) { $('#bar').classList.remove('on'); document.body.classList.add('rec'); } }, 1800);
  }
  addEventListener('mousemove', () => { if ($('#ui').hidden) showBar(); });
  addEventListener('keydown', e => {
    if (e.target.matches('input')) return;
    if (e.code === 'Space') { e.preventDefault(); togglePause(); }
    else if (e.key === 'r' || e.key === 'R') restart();
    else if (e.key === 'h' || e.key === 'H') { hideBar = !hideBar; $('#bar').classList.toggle('on', !hideBar); }
    else if (e.key === 'f' || e.key === 'F') $('#b-fs').click();
  });
  // vista previa para revisar (sin panel): ?t=0&audio=demo arranca solo
  const q = new URLSearchParams(location.search);
  if (q.has('t')) { $('#ui').hidden = true; if (q.get('audio') === 'demo') chooseDemo(); else A.kind = 'none';
    (async () => { try { await startAudio(); } catch (e) {} await document.fonts?.ready; build(); playing = true; tl.play(0); })(); }
  window.__anuncio = { A, cam };
})();
