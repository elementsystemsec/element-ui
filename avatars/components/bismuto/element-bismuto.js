/*!
 * ELEMENT UI · AVATARS / Bismuto
 * El avatar 4D de Bismuto: un tesseracto con un core telescópico que escucha, piensa, habla y se mueve con
 * la música. Seis estados, lectura del audio en 24 bandas con graves y golpes, inclinación hacia el cursor y
 * viñeta de cristal. El motor es el mismo de la app Bismuto: misma geometría, misma paleta, mismos tiempos.
 * Sin dependencias · MIT · ELEMENT SYSTEMS
 */
(() => {
  'use strict';

  const STATES = ['off', 'listening', 'conversing', 'thinking', 'speaking', 'equalizer'];
  const REACTIVE = ['equalizer', 'listening', 'conversing', 'speaking'];
  const LABELS = { off: 'en reposo', listening: 'escuchando', conversing: 'conversando', thinking: 'pensando', speaking: 'hablando', equalizer: 'ecualizador' };
  const BRAND_HUE = 28.6;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const darkScheme = matchMedia('(prefers-color-scheme: dark)');
  const now = () => performance.now();

  /* ---------- Geometría (idéntica a la app) ---------- */
  const C = 0.38;
  const tessVertices = [];
  for (let i = 0; i < 16; i++) tessVertices.push([(i & 1) === 0 ? -1 : 1, (i & 2) === 0 ? -1 : 1, (i & 4) === 0 ? -1 : 1, (i & 8) === 0 ? -1 : 1]);
  const tessFacesIdx = [];
  for (let d1 = 0; d1 < 3; d1++) for (let d2 = d1 + 1; d2 < 4; d2++) {
    const fixed = [0, 1, 2, 3].filter(d => d !== d1 && d !== d2);
    for (let v0 = 0; v0 < 2; v0++) for (let v1 = 0; v1 < 2; v1++) {
      const b = (v0 << fixed[0]) | (v1 << fixed[1]);
      tessFacesIdx.push([b, b | (1 << d1), b | (1 << d1) | (1 << d2), b | (1 << d2)]);
    }
  }
  // Las 32 aristas del teseracto: la primera versión de Bismuto lo dibujaba solo con ellas (tesseractStyle: 'lines')
  const tessEdges = [];
  for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) { const x = i ^ j; if (x === 1 || x === 2 || x === 4 || x === 8) tessEdges.push([i, j]); }
  const box = (x1, x2, y1, y2, z1, z2) => { const p = [[x1,y1,z1,0], [x2,y1,z1,0], [x2,y2,z1,0], [x1,y2,z1,0], [x1,y1,z2,0], [x2,y1,z2,0], [x2,y2,z2,0], [x1,y2,z2,0]]; return [[p[0], p[1], p[2], p[3]], [p[5], p[4], p[7], p[6]], [p[4], p[0], p[3], p[7]], [p[1], p[5], p[6], p[2]], [p[4], p[5], p[1], p[0]], [p[3], p[2], p[6], p[7]]]; };
  const activationToLengths = (a, s) => { const l = []; for (let i = 0; i < 4; i++) { let x = (a - i * 0.18) / 0.4; x = Math.max(0, Math.min(1, x)); x = x * x * (3 - 2 * x); l.push(x * 0.28 * s); } return l; };
  function armSegments(axis, seg, s) {
    const faces = []; let start = s * C + 0.002;
    for (let i = 0; i < 4; i++) {
      const w = s * C * (0.94 - i * 0.15), end = start + Math.max(0.001, seg[i]), a = start, e = end;
      if (axis === 0) faces.push(...box(a, e, -w, w, -w, w));
      if (axis === 1) faces.push(...box(-e, -a, -w, w, -w, w));
      if (axis === 2) faces.push(...box(-w, w, a, e, -w, w));
      if (axis === 3) faces.push(...box(-w, w, -e, -a, -w, w));
      if (axis === 4) faces.push(...box(-w, w, -w, w, a, e));
      if (axis === 5) faces.push(...box(-w, w, -w, w, -e, -a));
      start = end;
    }
    return faces;
  }
  function rotate4D(pt, aXY, aXW, aYZ) {
    let [x, y, z, w] = pt;
    let nx = x * Math.cos(aXY) - y * Math.sin(aXY), ny = x * Math.sin(aXY) + y * Math.cos(aXY);
    let nz = z * Math.cos(aXY) - w * Math.sin(aXY), nw = z * Math.sin(aXY) + w * Math.cos(aXY);
    x = nx; y = ny; z = nz; w = nw;
    nx = x * Math.cos(aXW) - w * Math.sin(aXW); nw = x * Math.sin(aXW) + w * Math.cos(aXW); x = nx; w = nw;
    ny = y * Math.cos(aYZ) - z * Math.sin(aYZ); nz = y * Math.sin(aYZ) + z * Math.cos(aYZ);
    return [x, ny, nz, w];
  }
  const drawer = f => f < 0.3 ? (f/0.3)*(f/0.3)*(3-2*(f/0.3)) : f < 0.7 ? 1 : 1 - ((f-0.7)/0.3)*((f-0.7)/0.3)*(3-2*((f-0.7)/0.3));
  // Clima: el tono sigue la temperatura (°C), como el modo Clima de la app
  const tempHue = t => {
    if (t <= 17) { const f = Math.max(0, Math.min(1, (17 - t) / 27)); return [195 + f * 100, -f * 16]; }
    const f = Math.max(0, Math.min(1, (t - 17) / 18)); return [(((50 - f * 70) % 360) + 360) % 360, -f * 16];
  };
  const sixOf24 = l => [0, 1, 2, 3, 4, 5].map(i => (l[i*4] + l[i*4+1] + l[i*4+2] + l[i*4+3]) / 4);
  // Dónde está la energía de una voz en las 24 bandas: para «hablar» sin audio que analizar
  const VOICE = Array.from({ length: 24 }, (_, k) => { const x = k / 23; return Math.min(1, Math.exp(-Math.pow((x - 0.34) / 0.2, 2)) + 0.35 * Math.exp(-Math.pow((x - 0.68) / 0.12, 2))); });

  /* ---------- Analizador de pistas (el mismo de la app) ----------
   * De un espectro saca 24 niveles (graves → agudos), los graves y el golpe (un ataque: batería o sílaba).
   * Escala en dB con una referencia que se adapta por banda, nunca más de 18 dB por debajo de la banda más
   * fuerte, y compuerta de silencio. Los tiempos van en segundos. */
  const RANGES = { completo: [30, 12000], voz: [80, 4000] };
  const SILENCE = { completo: -70, voz: -58 };
  const BEAT_W = (() => { const w = Array.from({ length: 24 }, (_, b) => 1.6 - b / 23); const t = w.reduce((a, x) => a + x, 0); return w.map(x => x / t); })();

  class SignalAnalyzer {
    constructor(range = 'completo') {
      this.range = RANGES[range] ? range : 'completo';
      this._key = ''; this._ref = new Float32Array(24).fill(-50); this._refBass = -50;
      this._prev = new Float32Array(24); this._fMean = 0; this._fDev = 0.02; this._last = 0;
    }
    _prepare(sr, bins) {
      const key = sr + '/' + bins; if (key === this._key) return; this._key = key;
      const hz = sr / (bins * 2), [loHz, hiHz] = RANGES[this.range];
      const lo = Math.max(1, Math.round(loHz / hz)), hi = Math.min(bins - 1, Math.max(lo + 24, Math.round(hiHz / hz)));
      const b = []; let prev = lo;
      for (let k = 0; k <= 24; k++) { let v = Math.round(lo * Math.pow(hi / lo, k / 24)); if (k > 0 && v <= prev) v = prev + 1; b.push(v); prev = v; }
      this._edges = b; this._bass = [Math.max(1, Math.round(20 / hz)), Math.max(2, Math.round(150 / hz) + 1)];
    }
    /** dB: espectro en dB (getFloatFrequencyData). time: muestras (getFloatTimeDomainData). */
    process(dB, time, sampleRate, dtSec) {
      this._prepare(sampleRate, dB.length);
      const t = now(), dt = dtSec != null ? dtSec : (this._last ? Math.min(0.25, (t - this._last) / 1000) : 1 / 60);
      this._last = t;
      const coef = tau => 1 - Math.exp(-dt / tau);
      const band = (lo, hi) => { let s = 0, n = 0; for (let i = lo; i < hi && i < dB.length; i++) { const v = dB[i]; if (isFinite(v)) s += Math.pow(10, v / 10); n++; } return 10 * Math.log10(s / Math.max(1, n) + 1e-14); };
      const db = new Float32Array(24);
      for (let b = 0; b < 24; b++) db[b] = band(this._edges[b], this._edges[b + 1]);
      const dbBass = band(this._bass[0], this._bass[1]);
      let rms = 0; for (let i = 0; i < time.length; i++) rms += time[i] * time[i];
      const gate = Math.max(0, Math.min(1, (10 * Math.log10(rms / Math.max(1, time.length) + 1e-14) - SILENCE[this.range]) / 6));
      const up = coef(0.05), down = coef(12); let maxRef = -200;
      for (let b = 0; b < 24; b++) {
        if (gate > 0) this._ref[b] += (db[b] - this._ref[b]) * (db[b] > this._ref[b] ? up : down);
        this._ref[b] = Math.max(-50, this._ref[b]); maxRef = Math.max(maxRef, this._ref[b]);
      }
      if (gate > 0) this._refBass += (dbBass - this._refBass) * (dbBass > this._refBass ? up : down);
      this._refBass = Math.max(-50, this._refBass);
      const levels = new Array(24); let flux = 0, energy = 0;
      for (let b = 0; b < 24; b++) {
        const ref = Math.max(this._ref[b], maxRef - 18), rel = Math.max(0, Math.min(1.25, (db[b] - (ref - 30)) / 30)) * gate;
        levels[b] = Math.min(1, rel * 0.6); energy += levels[b] / 24;
        flux += Math.max(0, rel - this._prev[b]) * BEAT_W[b]; this._prev[b] = rel;
      }
      const bass = Math.min(1, Math.max(0, (dbBass - (this._refBass - 30)) / 30) * 0.75 * gate);
      let beat = 0;
      if (gate > 0) {
        beat = Math.max(0, Math.min(1, (flux - (this._fMean + 1.5 * this._fDev)) / (3 * this._fDev + 0.02)));
        const kf = coef(1.5);
        this._fMean += (flux - this._fMean) * kf;
        this._fDev = Math.max(0.01, this._fDev + (Math.abs(flux - this._fMean) - this._fDev) * kf);
      }
      return { levels, bass, beat, energy };
    }
    /** Lee un AnalyserNode. */
    read(an, sampleRate) {
      if (!an._euiDb || an._euiDb.length !== an.frequencyBinCount) { an._euiDb = new Float32Array(an.frequencyBinCount); an._euiT = new Float32Array(an.fftSize); }
      an.getFloatFrequencyData(an._euiDb); an.getFloatTimeDomainData(an._euiT);
      return this.process(an._euiDb, an._euiT, sampleRate || an.context.sampleRate);
    }
  }

  /* ---------- Rostro (opcional): dos ojos de píldora sobre una esfera ----------
   * Parpadean, miran, se achinan al sonreír y cambian con el estado. Cada ojo es una píldora sobre una esfera que nunca se
   * tapa con párpados: se recorta. Arriba con un corte recto (lid) o inclinado (slant: + enojo, − tristeza), abajo en
   * arco al sonreír (happy), y desde arriba y abajo a la vez al parpadear o cerrarse (open). Van fijos en el centro del avatar: no giran con él. */
  const EYE0 = { open: 1, happy: 0, lid: 0, slant: 0, size: 1, w: 1, dy: 0, dx: 0 };
  const EYE_KEYS = Object.keys(EYE0);
  const EXPRESSIONS = {
    feliz:    { happy: 1, ly: -0.12 },
    sorpresa: { open: 1.14, size: 1.05, ly: -0.15 },
    duda:     { R: { lid: 0.22, slant: 0.14 }, lx: 0.45, ly: -0.4 },
    guino:    { L: { happy: 0.5 }, R: { open: 0 }, lx: 0.1 },
    triste:   { slant: -0.28, lid: 0.06, ly: 0.5, size: 0.97 },
    enojo:    { slant: 0.34, lid: 0.1 },
    sueno:    { open: 0.12, ly: 0.25 },
  };
  const EXPR_ALIAS = { happy: 'feliz', surprised: 'sorpresa', surprise: 'sorpresa', doubt: 'duda', wink: 'guino', 'guiño': 'guino', sad: 'triste', angry: 'enojo', sleepy: 'sueno', 'sueño': 'sueno' };
  const faceMix = (a, b, t) => a + (b - a) * t;
  // Una pose: por ojo (L/R) o para los dos, más la mirada (lx, ly: −1 a 1), el vagar de la mirada y el ritmo de parpadeo
  const pose = (p = {}, base) => {
    const eye = side => { const o = {}; for (const k of EYE_KEYS) o[k] = p[side]?.[k] ?? p[k] ?? (base ? base.e[side === 'L' ? 0 : 1][k] : EYE0[k]); return o; };
    return { e: [eye('L'), eye('R')], lx: p.lx ?? (base ? base.lx : 0), ly: p.ly ?? (base ? base.ly : 0),
      wander: p.wander ?? (base ? base.wander : 0), blink: p.blink ?? (base ? base.blink : 1), rate: p.rate ?? (base ? base.rate : 12) };
  };
  const poseMix = (a, b, t) => {
    if (t <= 0.001) return a;
    const o = { e: [{}, {}] };
    for (let i = 0; i < 2; i++) for (const k of EYE_KEYS) o.e[i][k] = faceMix(a.e[i][k], b.e[i][k], t);
    for (const k of ['lx', 'ly', 'wander', 'blink', 'rate']) o[k] = faceMix(a[k], b[k], t);
    return o;
  };
  function createFace() {
    const eyes = [{ ...EYE0, open: 0 }, { ...EYE0, open: 0 }];
    const look = { x: 0, y: 0, wx: 0, wy: 0, wt: 1 };
    let on = 0, blinkT = 1, blinkLen = 0.2, blinkNext = 1.2 + Math.random() * 2, expr = null, exprPose = null, exprA = 0;
    const face = {
      eyes, look,
      get on() { return on; },
      blink(double) { if (blinkT >= 1) { blinkT = 0; blinkLen = double || Math.random() < 0.22 ? 0.44 : 0.2; } },
      express(name, ms = 1600) {
        const key = EXPR_ALIAS[name] || name, def = EXPRESSIONS[key];
        if (!def) return false;
        expr = { key, until: performance.now() + ms }; exprPose = def;
        if (key === 'sorpresa' || key === 'feliz') face.blink();
        return true;
      },
      get expression() { return expr ? expr.key : null; },
      /** dt en segundos; target: la pose del estado (ya combinada). */
      step(dt, enabled, target, calm) {
        on = faceMix(on, enabled ? 1 : 0, 1 - Math.exp(-dt * 4));
        if (expr && performance.now() > expr.until) expr = null;
        exprA = faceMix(exprA, expr ? 1 : 0, 1 - Math.exp(-dt * (expr ? 10 : 5)));
        const p = exprPose && exprA > 0.001 ? poseMix(target, pose(exprPose, target), exprA) : target;
        if (!expr && exprA < 0.002) exprPose = null;
        for (let i = 0; i < 2; i++) for (const k of EYE_KEYS) {
          const r = k === 'open' ? 16 : k === 'dy' || k === 'dx' ? 14 : 9;
          eyes[i][k] = faceMix(eyes[i][k], p.e[i][k], 1 - Math.exp(-dt * r));
        }
        // Mirada: pequeños saltos al azar (como un ojo de verdad) más el objetivo
        look.wt -= dt;
        if (look.wt <= 0) { look.wt = 0.7 + Math.random() * 2.6; look.wx = (Math.random() * 2 - 1) * 0.5; look.wy = (Math.random() * 2 - 1) * 0.3; }
        const wa = calm ? p.wander * 0.3 : p.wander;
        const tx = Math.max(-1, Math.min(1, p.lx + look.wx * wa)), ty = Math.max(-1, Math.min(1, p.ly + look.wy * wa));
        look.x = faceMix(look.x, tx, 1 - Math.exp(-dt * p.rate)); look.y = faceMix(look.y, ty, 1 - Math.exp(-dt * p.rate));
        // Parpadeo
        if (p.blink > 0.01) { blinkNext -= dt * p.blink; if (blinkNext <= 0) { face.blink(); blinkNext = 1.8 + Math.random() * 4.2; } }
        if (blinkT < 1) blinkT = Math.min(1, blinkT + dt / blinkLen);
      },
      // Cuánto está cerrado por el parpadeo (0-1)
      blinkAmt() {
        if (blinkT >= 1) return 0;
        const q = blinkLen > 0.3 ? (blinkT * 2) % 1 : blinkT;
        return Math.pow(Math.sin(Math.PI * Math.min(1, q * 1.15)), 0.6);
      },
    };
    return face;
  }
  // El contorno de un ojo (una píldora vertical: extremos del todo redondos) en el plano tangente: x a lo ancho, y hacia
  // abajo. Nada se dibuja encima: parpadear, entrecerrar o sonreír recortan la forma. band: cuánto queda abierto (0-1)
  // desde el centro; lid/slant la cortan por arriba (recta, inclinada) y happy por abajo (en arco). map lo lleva a la pantalla.
  function eyePath(g, a, b, e, inSign, band, map) {
    const r = Math.min(a, b), s = b - r, arc = Math.PI * r, len = 2 * arc + 4 * s, N = 64, h = b * band;
    const lid = u => -b + e.lid * b + e.slant * b * 0.5 * u * inSign + Math.abs(e.slant) * b * 0.5;
    const smile = u => b - e.happy * b * (0.5 + 0.06 * (1 - u * u));     // sonrisa: un corte casi plano desde abajo (achina)
    g.beginPath();
    for (let i = 0; i <= N; i++) {
      // recorrido por el contorno a paso constante: lado derecho, arco de abajo, lado izquierdo, arco de arriba
      let d = (i / N) * len, x, y;
      if (d < 2 * s) { x = r; y = -s + d; }
      else if ((d -= 2 * s) < arc) { const t = d / r; x = r * Math.cos(t); y = s + r * Math.sin(t); }
      else if ((d -= arc) < 2 * s) { x = -r; y = s - d; }
      else { d -= 2 * s; const t = Math.PI + d / r; x = r * Math.cos(t); y = -s + r * Math.sin(t); }
      const u = x / a;
      y = Math.max(-h, Math.min(h, y));                    // parpadeo: se corta desde arriba y desde abajo
      y = Math.max(lid(u), Math.min(smile(u), y));          // expresión: cortes rectos arriba, en arco abajo
      const [px, py] = map(x, y);
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath();
  }
  /** Dibuja los dos ojos sobre una esfera: cada ojo es una píldora en la superficie, y mirar gira el rostro sobre ella
   *  (los ojos se escorzan y se inclinan hacia el borde, como sobre una bola). o: { x, y, R (radio de la esfera, px),
   *  unit (medio alto del ojo, px), aspect, spread (rad del centro a cada ojo), lift (rad: altura de los ojos),
   *  yaw, pitch (rad máximos al mirar), clip (recortar al círculo), fill, glow, glowBlur, alpha } */
  function drawEyes(g, face, o) {
    const on = face.on; if (on < 0.01) return;
    const bl = face.blinkAmt(), L = face.look, R = o.R;
    const yaw = L.x * o.yaw, pitch = -L.y * o.pitch;
    g.save();
    if (o.clip) { g.beginPath(); g.arc(o.x, o.y, R, 0, Math.PI * 2); g.clip(); }
    g.lineJoin = 'round';
    for (let i = 0; i < 2; i++) {
      const e = face.eyes[i], side = i ? 1 : -1, inSign = -side;
      const lon = yaw + side * o.spread + e.dx * o.unit / R, lat = pitch + o.lift - e.dy * o.unit / R;
      const cl = Math.cos(lat), sl = Math.sin(lat), co = Math.cos(lon), so = Math.sin(lon);
      const P = [so * cl, sl, co * cl];                   // z hacia quien mira
      if (P[2] < 0.05) continue;
      const E = [co, 0, -so], Nn = [-so * sl, cl, -co * sl];   // este y norte en ese punto
      const cx = o.x + R * P[0], cy = o.y - R * P[1];
      const map = (x, y) => [cx + x * E[0] - y * Nn[0], cy - (x * E[1] - y * Nn[1])];
      // open > 1 agranda la píldora (sorpresa); open < 1, el parpadeo y la aparición la recortan
      const b = o.unit * e.size * Math.max(1, Math.min(1.3, e.open)), a = o.unit * e.size * o.aspect * e.w;
      const band = Math.max(0.07, Math.min(1, e.open) * (1 - bl) * on);
      g.globalAlpha = (o.alpha ?? 1) * Math.min(1, on * 1.5) * Math.min(1, (P[2] - 0.05) * 5);
      eyePath(g, a, b, e, inSign, band, map);
      if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = o.glowBlur; }
      g.fillStyle = typeof o.fill === 'function' ? o.fill(cx, cy, a, b) : o.fill;
      g.fill();
      g.shadowBlur = 0; g.shadowColor = 'transparent';
    }
    g.restore();
  }

  /* ---------- Ajustes ---------- */
  // Por defecto: ecualizador «Equilibrado» y rostro con ojos. Los valores de la app: preset 'fabrica'.
  const DEFAULTS = {
    state: 'off', theme: 'auto', colors: 'theme', speed: 1, scale: 1, hue: 0, temperature: null, tint: null,
    pointer: 'window', pixelRatio: 0, reducedMotion: 'auto',
    // Cómo se dibuja el teseracto exterior: 'panels' (paneles de color translúcidos), 'lines' (solo aristas finas,
    // sin color, como la primera versión) o 'color-lines' (solo aristas, con el color de los paneles)
    tesseractStyle: 'panels',
    // Con 'lines' o 'color-lines': 'front' (las aristas de adelante pasan por encima del núcleo) o 'behind' (todas
    // detrás del núcleo, como la primera versión)
    tesseractLines: 'front',

    // Rostro: dos ojos sobre todo el avatar (teseracto y núcleo), fijos aunque el avatar gire. Activado por defecto;
    // data-bismuto-face="false" o update({ face: false }) lo quita
    face: true,
    faceOpacity: 0.85,                       // opacidad de los ojos (0-1): algo transparentes dejan ver el avatar
    // Con rostro, el núcleo crece y el teseracto se achica para que los ojos tengan dónde estar (como size, pero solo con rostro)
    faceSize: { core: 1.75, tesseract: 0.75 },
    sensitivity: { voiceMatch: true, voiceGain: 1.1, tesseract: 0.6, nodes: 0.35, core: 0.8, beats: 0.9, colorTesseract: 0.6, colorCore: 0.5 },
    appearance: { tesseract: 1, core: 1 },
    // Tamaño del núcleo y del teseracto en todos los estados (multiplica al tamaño general). El núcleo va un poco
    // más grande que en la app para que se lea mejor en una página; size.core: 1 es el tamaño exacto de la app.
    size: { core: 1.15, tesseract: 1 },
    // Ajuste «Equilibrado» del ecualizador: sigue la música sin que los brazos deformen el avatar
    // (los de la app eran expand 0.3, nodeRange 0.15, coreScale 1: preset 'fabrica' + animation de abajo)
    animation: { expand: 0.28, contract: 0.15, nodeRange: 0.13, coreScale: 0.8, centerScale: 1, global: 1 },
    modes: { color: 'eq', pieces: 'eq', tesseract: 'eq' },
    visual: { intensity: 1, outer: 1 },
    // Cristal por defecto: empieza cerca del centro (24 %), desenfoque fuerte (44 px) y tinte muy suave (11 %).
    // Los valores del widget de la app eran radius 55, blur 14, alpha 34
    glass: { enabled: true, radius: 24, alpha: 11, fade: true, mode: 'auto', mask: true, blur: 44 }
  };
  const PRESETS = {
    equilibrado: { name: 'Equilibrado', sensitivity: { voiceMatch: true, voiceGain: 1.1, tesseract: 0.6, nodes: 0.35, core: 0.8, beats: 0.9, colorTesseract: 0.6, colorCore: 0.5 } },
    fabrica: { name: 'De fábrica', sensitivity: { voiceMatch: true, voiceGain: 1, tesseract: 0.5, nodes: 0.3, core: 0.5, beats: 0.5, colorTesseract: 0.3, colorCore: 0.3 } },
    suave: { name: 'Suave', sensitivity: { voiceMatch: true, voiceGain: 0.8, tesseract: 0.3, nodes: 0.16, core: 0.35, beats: 0.2, colorTesseract: 0.16, colorCore: 0.16 } },
    energico: { name: 'Enérgico', sensitivity: { voiceMatch: true, voiceGain: 1.2, tesseract: 0.8, nodes: 0.6, core: 0.8, beats: 0.9, colorTesseract: 0.6, colorCore: 0.5 } },
    fiesta: { name: 'Fiesta', sensitivity: { voiceMatch: true, voiceGain: 1.3, tesseract: 1.1, nodes: 1, core: 1, beats: 1.3, colorTesseract: 1, colorCore: 0.9 } },
    voz: { name: 'Voz clara', sensitivity: { voiceMatch: true, voiceGain: 1.4, tesseract: 0.4, nodes: 0.16, core: 0.7, beats: 0.7, colorTesseract: 0.2, colorCore: 0.24 } }
  };
  const clone = o => JSON.parse(JSON.stringify(o));
  const merge = (to, from) => {
    for (const [k, v] of Object.entries(from || {})) {
      if (v === undefined) continue;
      if (v && typeof v === 'object' && !Array.isArray(v) && to[k] && typeof to[k] === 'object') merge(to[k], v); else to[k] = v;
    }
    return to;
  };
  const num = (v, min, max) => { const n = parseFloat(v); return v == null || String(v).trim() === '' || !Number.isFinite(n) ? undefined : Math.min(max, Math.max(min, n)); };
  const rgba = (hex, a) => { let h = String(hex).replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); return `rgba(${parseInt(h.slice(0, 2), 16) || 0}, ${parseInt(h.slice(2, 4), 16) || 0}, ${parseInt(h.slice(4, 6), 16) || 0}, ${a})`; };
  // El primer fondo opaco hacia arriba: con él se tiñe el cristal para que se funda con la página
  const backgroundOf = el => {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const m = getComputedStyle(n).backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (m) { const p = m[1].split(',').map(parseFloat); if (p.length < 4 || p[3] > 0.5) return '#' + p.slice(0, 3).map(x => ('0' + Math.round(x).toString(16)).slice(-2)).join(''); }
    }
    return null;
  };
  function applyPreset(opts, preset) {
    const p = typeof preset === 'string' ? PRESETS[preset] : preset;
    if (!p) { console.warn(`ElementUI.Bismuto: no existe el ajuste «${preset}».`); return; }
    merge(opts.sensitivity, p.sensitivity || p);
  }
  // data-bismuto-* → opciones
  function readAttrs(root) {
    const d = root.dataset, o = {};
    if (d.bismutoState) o.state = d.bismutoState;
    if (d.bismutoTheme) o.theme = d.bismutoTheme;
    if (d.bismutoColors) o.colors = d.bismutoColors;
    if (d.bismutoSpeed) o.speed = num(d.bismutoSpeed, 0.1, 4);
    if (d.bismutoScale) o.scale = num(d.bismutoScale, 0.2, 3);
    const cs = num(d.bismutoCoreSize, 0.3, 3), ts = num(d.bismutoTesseractSize, 0.3, 3);
    if (cs != null || ts != null) o.size = Object.assign({}, cs != null ? { core: cs } : {}, ts != null ? { tesseract: ts } : {});
    if (d.bismutoHue) o.hue = num(d.bismutoHue, -360, 360);
    if (d.bismutoTemperature) o.temperature = num(d.bismutoTemperature, -40, 60);
    if (d.bismutoTint) o.tint = d.bismutoTint === 'none' ? null : d.bismutoTint;
    if (d.bismutoTesseractLines) o.tesseractLines = d.bismutoTesseractLines === 'behind' ? 'behind' : 'front';
    if (d.bismutoTesseractStyle) o.tesseractStyle = /^(lines|color-lines|panels)$/.test(d.bismutoTesseractStyle) ? d.bismutoTesseractStyle : 'panels';
    if (d.bismutoFace != null) o.face = !/^(false|none|off|no)$/i.test(d.bismutoFace);
    { const fo = num(d.bismutoFaceOpacity, 0, 1); if (fo != null) o.faceOpacity = fo; }
    { const fc = num(d.bismutoFaceCoreSize, 0.3, 3), ft = num(d.bismutoFaceTesseractSize, 0.3, 3);
      if (fc != null || ft != null) o.faceSize = Object.assign({}, fc != null ? { core: fc } : {}, ft != null ? { tesseract: ft } : {}); }
    if (d.bismutoPointer) o.pointer = d.bismutoPointer === 'false' ? false : d.bismutoPointer;
    if (d.bismutoGlass) o.glass = d.bismutoGlass === 'false' ? { enabled: false } : { enabled: true, ...(/^(css|canvas|auto)$/.test(d.bismutoGlass) ? { mode: d.bismutoGlass } : {}) };
    // El cristal también se ajusta desde el HTML: dónde empieza (radio, %), su opacidad (%) y si el borde se desvanece
    // y la máscara de vidrio: si va (mask) y cuánto desenfoca (blur, px)
    const gr = num(d.bismutoGlassRadius, 0, 100), ga = num(d.bismutoGlassAlpha, 0, 100), gb = num(d.bismutoGlassBlur, 0, 50);
    if (gr != null || ga != null || gb != null || d.bismutoGlassFade || d.bismutoGlassMask) {
      o.glass = Object.assign(o.glass || {}, gr != null ? { radius: gr } : {}, ga != null ? { alpha: ga } : {}, gb != null ? { blur: gb } : {},
        d.bismutoGlassFade ? { fade: d.bismutoGlassFade !== 'false' } : {}, d.bismutoGlassMask ? { mask: d.bismutoGlassMask !== 'false' } : {});
    }
    return o;
  }

  const mediaSources = new WeakMap();   // un <audio> solo se puede conectar una vez a Web Audio
  let sharedCtx = null;

  /* ---------- El avatar ---------- */
  class Bismuto {
    constructor(root, options) {
      if (root.__euiBismuto) { if (options) root.__euiBismuto.update(options); return root.__euiBismuto; }
      this.root = root; root.__euiBismuto = this;
      this.options = merge(clone(DEFAULTS), readAttrs(root));
      if (root.dataset.bismutoPreset) applyPreset(this.options, root.dataset.bismutoPreset);
      if (options) { if (options.preset) applyPreset(this.options, options.preset); merge(this.options, options); }
      this._state = STATES.includes(this.options.state) ? this.options.state : 'off';
      this._listeners = {};
      this._reset();
      this._mount();
      this.running = root.dataset.bismutoPaused !== 'true';
      this._frame = this._frame.bind(this);
      if (this.running) this.raf = requestAnimationFrame(this._frame);
    }

    _mount() {
      const root = this.root;
      root.classList.add('eui-bismuto');
      const make = cls => { const el = document.createElement(cls === 'eui-bismuto-canvas' ? 'canvas' : 'div'); el.className = cls; el.setAttribute('aria-hidden', 'true'); return el; };
      this.cv = make('eui-bismuto-canvas'); this.glass = make('eui-bismuto-glass'); this.edge = make('eui-bismuto-edge');
      // Máscara de vidrio (la del widget de la app, «Thermo Iris»): cuatro anillos que desenfocan cada vez más hacia afuera y un tinte
      this.mask = make('eui-bismuto-mask');
      this.mask.innerHTML = '<i class="k0"></i><i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="tint"></i>';
      root.prepend(this.cv, this.mask, this.glass, this.edge);
      this.g = this.cv.getContext('2d');
      this._face = createFace();
      if (!root.hasAttribute('role')) { root.setAttribute('role', 'img'); this._ownRole = true; }
      root.dataset.bismutoState = this._state;
      if (this._state === 'thinking') setTimeout(() => this._state === 'thinking' && this._thinkSweep(true));

      this.onResize = () => this._measure();
      this.ro = 'ResizeObserver' in window ? new ResizeObserver(this.onResize) : null;
      this.ro ? this.ro.observe(root) : addEventListener('resize', this.onResize);
      this.visible = true;
      this.io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { this.visible = es[0].isIntersecting; }, { rootMargin: '100px' }) : null;
      this.io?.observe(root);
      // Cambios de tema: data-theme/clase en <html> o en el componente, o el sistema
      this.onTheme = () => this._glass();
      this.mo = new MutationObserver(this.onTheme);
      this.mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      this.mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
      darkScheme.addEventListener?.('change', this.onTheme);
      this.onPointer = e => this._pointer(e);
      this.onLeaveDoc = () => { this._inside = false; };
      this.onLeaveEl = () => { if (this.options.pointer === 'element') this._inside = false; };
      addEventListener('pointermove', this.onPointer, { passive: true });
      addEventListener('touchmove', this.onPointer, { passive: true });
      addEventListener('touchstart', this.onPointer, { passive: true });
      document.documentElement.addEventListener('mouseleave', this.onLeaveDoc);
      root.addEventListener('pointerleave', this.onLeaveEl);
      this._measure(); this._glass(); this._label();
    }

    _measure() {
      // tamaño de maquetación (clientWidth): no le afecta un transform del contenedor (escala, giro 3D)
      const dpr = this.options.pixelRatio || Math.min(2, devicePixelRatio || 1);
      this.W = Math.max(1, this.root.clientWidth); this.H = Math.max(1, this.root.clientHeight); this.dpr = dpr;
      this.cv.width = Math.round(this.W * dpr); this.cv.height = Math.round(this.H * dpr);
      this.root.style.setProperty('--eui-bismuto-size', Math.round(Math.min(this.W, this.H)) + 'px');   // la máscara de vidrio es proporcional al avatar
    }

    // Claro u oscuro: la opción, o data-theme en el componente / en <html>, o el sistema
    _light() {
      const o = this.options;
      if (o.colors === 'light') return true;
      if (o.colors === 'dark') return false;
      if (o.theme === 'light') return true;
      if (o.theme === 'dark') return false;
      const t = this.root.closest('[data-theme]')?.dataset.theme;
      if (t === 'light' || t === 'dark') return t === 'light';
      return !darkScheme.matches;
    }

    // El cristal de la app, en dos partes que se ajustan juntas (como en Ajustes de la app):
    //  - la viñeta: una capa gradual y otra pegada al borde, con blur(190px), teñidas con --eui-bismuto-glass;
    //  - la máscara de vidrio (mask): la del widget flotante. Deja nítido un círculo («iris») que se abre según el estado
    //    y alrededor cuatro anillos que desenfocan cada vez más (2, 5, 9 y 14 px × blur/14) más un tinte.
    // radius mueve las dos (la viñeta en %, el iris en proporción a 55); alpha tiñe las dos; enabled: false quita todo.
    // mode 'css': backdrop-filter, idéntico a la app. mode 'canvas': lo mismo dibujado en el canvas, mucho más liviano.
    // mode 'auto' (por defecto): empieza en 'css' y pasa a 'canvas' si el equipo no llega a ~38 cuadros por segundo.
    _glass() {
      const g = this.options.glass || {}, on = g.enabled !== false, light = this._light(), root = this.root;
      root.classList.toggle('eui-bismuto-light', light);
      const lite = on && (g.mode === 'canvas' || (g.mode !== 'css' && this._lite));
      const maskOn = on && g.mask !== false;
      this.glass.hidden = this.edge.hidden = !on || lite;
      this.mask.hidden = !maskOn || lite;
      root.dataset.bismutoGlassMode = !on ? 'off' : lite ? 'canvas' : 'css';
      root.style.maskImage = root.style.webkitMaskImage = on && g.fade !== false ? 'radial-gradient(ellipse closest-side at center, #000 78%, transparent 100%)' : '';
      this._gl = null;
      if (!on) return;
      let color = getComputedStyle(root).getPropertyValue('--eui-bismuto-glass').trim();
      const bg = backgroundOf(root);
      if (!color || color === 'auto') color = bg || (light ? '#f4f5f7' : '#000000');
      const hex = /^#/.test(color);
      const alpha = Math.max(0, Math.min(100, g.alpha ?? 34)) / 100, layer = base => Math.min(1, alpha * base / 0.34);
      const radius = g.radius ?? 55, blur = Math.max(0, Math.min(50, g.blur ?? 14));
      // La máscara se dibuja con variables: radio, desenfoque y tinte (el del cristal, a la opacidad del tinte de la app)
      root.style.setProperty('--eui-bismuto-mask-radius', String(radius / 55));
      root.style.setProperty('--eui-bismuto-mask-blur', String(blur / 14));
      if (hex) root.style.setProperty('--eui-bismuto-mask-tint', rgba(color, layer(0.34))); else root.style.removeProperty('--eui-bismuto-mask-tint');
      if (lite) {
        this._gl = { color, base: bg || (hex ? color : (light ? '#f4f5f7' : '#000000')), a1: hex ? layer(0.8) : 1, a2: hex ? layer(0.9) : 1, radius,
          mask: maskOn, maskRadius: radius / 55, maskBlur: blur / 14, tint: hex ? layer(0.34) : 0.34 };
        this._glassKey = null;
        return;
      }
      // El desenfoque del cristal es caro de repintar: solo se escribe si algo cambió
      const key = [color, radius, g.alpha].join('|');
      if (key === this._glassKey && this.glass.style.backgroundColor) return;
      this._glassKey = key;
      const s1 = this.glass.style, s2 = this.edge.style;
      s1.maskImage = s1.webkitMaskImage = `radial-gradient(ellipse farthest-corner at center, transparent 0%, transparent ${radius}%, black calc(100% - 30px))`;
      s2.maskImage = s2.webkitMaskImage = 'radial-gradient(ellipse farthest-corner at center, transparent 0%, transparent calc(100% - 60px), black 100%)';
      s1.backdropFilter = s1.webkitBackdropFilter = s2.backdropFilter = s2.webkitBackdropFilter = 'blur(190px)';
      s1.backgroundColor = hex ? rgba(color, layer(0.8)) : color;
      s2.backgroundColor = hex ? rgba(color, layer(0.9)) : color;
    }

    // Máscara de vidrio en el canvas: los cuatro anillos con desenfoque creciente y el tinte.
    // Cada anillo reemplaza lo nítido por una copia desenfocada (reducida y ampliada), solo fuera de su radio.
    _liteMask(dt) {
      const gl = this._gl, W = this.cv.width, H = this.cv.height;
      if (!gl || !gl.mask || W < 4 || H < 4) return;
      const g = this.g, px = W / this.W, size = Math.min(W, H), st = this._vs();
      const f = st === 'listening' || st === 'thinking' ? 0.24 : (st === 'speaking' || st === 'conversing' || st === 'equalizer') ? 0.34 : 0.15;
      const target = size * f * gl.maskRadius;
      // El iris se abre y se cierra en ~1 s, como la transición de la app
      this._iris = this._iris == null ? target : this._iris + (target - this._iris) * (1 - Math.pow(1 - 0.06, Math.min(dt || 1, 4)));
      const paso = size * 0.07, cx = W / 2, cy = H / 2;
      const M = this._lm && this._lm.W === W && this._lm.H === H ? this._lm : (this._lm = (() => {
        const L = document.createElement('canvas'); L.width = W; L.height = H;
        const S = document.createElement('canvas');
        return { W, H, L, lx: L.getContext('2d'), S, sx: S.getContext('2d') };
      })());
      const ring = k => { const r = this._iris + k * paso, gr = g.createRadialGradient(cx, cy, Math.max(0, r), cx, cy, Math.max(0.1, r + paso * 1.4)); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); return gr; };
      g.setTransform(1, 0, 0, 1, 0, 0);
      for (const [k, b] of [[0, 2], [1, 5], [2, 9], [3, 14]]) {
        const blur = b * gl.maskBlur * px;
        if (blur < 0.6) continue;
        const factor = Math.max(1, blur * 1.5), sw = Math.max(2, Math.round(W / factor)), sh = Math.max(2, Math.round(H / factor));
        if (M.S.width !== sw || M.S.height !== sh) { M.S.width = sw; M.S.height = sh; M.sx.imageSmoothingQuality = 'high'; }
        M.sx.clearRect(0, 0, sw, sh); M.sx.drawImage(this.cv, 0, 0, sw, sh);
        const mask = ring(k), lx = M.lx;
        lx.globalCompositeOperation = 'copy'; lx.imageSmoothingQuality = 'high'; lx.drawImage(M.S, 0, 0, W, H);
        lx.globalCompositeOperation = 'destination-in'; lx.fillStyle = mask; lx.fillRect(0, 0, W, H);
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = mask; g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = 'source-over'; g.drawImage(M.L, 0, 0);
      }
      // El tinte, desde el segundo anillo
      g.globalAlpha = gl.tint; g.fillStyle = ring(1);
      const lx = M.lx;
      lx.globalCompositeOperation = 'copy'; lx.fillStyle = gl.color; lx.fillRect(0, 0, W, H);
      lx.globalCompositeOperation = 'destination-in'; lx.fillStyle = ring(1); lx.fillRect(0, 0, W, H);
      g.drawImage(M.L, 0, 0); g.globalAlpha = 1;
      lx.globalCompositeOperation = 'source-over';
    }

    // Cristal en el canvas: lienzos de apoyo y máscaras (se rehacen al cambiar el tamaño)
    _liteBuffers(W, H, radius) {
      const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return { c, x: c.getContext('2d'), w: c.width, h: c.height }; };
      const css = this.W, cw = W / css;                         // px del lienzo por px de CSS
      const tiny = Math.max(2, Math.round(css / 95));           // ≈ blur(190px): ~2 celdas por cada 190 px
      const bw = Math.max(2, Math.round(W / 2)), bh = Math.max(2, Math.round(H / 2)), k = bw / W;
      const L = { W, H, radius, s1: mk(Math.round(W / 6), Math.round(H / 6)), s2: mk(tiny, Math.max(2, Math.round(tiny * H / W))), bl: mk(bw, bh), lay: mk(bw, bh), m1: mk(bw, bh), m2: mk(bw, bh) };
      // Las mismas máscaras radiales de las capas CSS (elipse hasta la esquina)
      const mask = (m, stops) => {
        const rx = bw / 2 * Math.SQRT2, ry = bh / 2 * Math.SQRT2;
        m.x.setTransform(1, 0, 0, ry / rx, bw / 2, bh / 2);
        const gr = m.x.createRadialGradient(0, 0, 0, 0, 0, rx);
        for (const [o, a] of stops(rx)) gr.addColorStop(Math.max(0, Math.min(1, o)), `rgba(0,0,0,${a})`);
        m.x.fillStyle = gr; m.x.fillRect(-rx, -rx, rx * 2, rx * 2);
        m.x.setTransform(1, 0, 0, 1, 0, 0);
      };
      const px = v => v * cw * k;                               // px de CSS → px de la máscara
      mask(L.m1, rx => [[0, 0], [radius / 100, 0], [1 - px(30) / rx, 1], [1, 1]]);
      mask(L.m2, rx => [[0, 0], [1 - px(60) / rx, 0], [1, 1]]);
      for (const b of [L.s1, L.s2, L.bl]) { b.x.imageSmoothingEnabled = true; b.x.imageSmoothingQuality = 'high'; }
      return L;
    }
    _liteGlass() {
      const gl = this._gl, W = this.cv.width, H = this.cv.height;
      if (!gl || W < 4 || H < 4) return;
      if (!this._lg || this._lg.W !== W || this._lg.H !== H || this._lg.radius !== gl.radius) this._lg = this._liteBuffers(W, H, gl.radius);
      const { s1, s2, bl, lay, m1, m2 } = this._lg, g = this.g;
      // Desenfoque: se reduce en dos pasos y se amplía con interpolación
      s1.x.clearRect(0, 0, s1.w, s1.h); s1.x.drawImage(this.cv, 0, 0, s1.w, s1.h);
      s2.x.clearRect(0, 0, s2.w, s2.h); s2.x.drawImage(s1.c, 0, 0, s2.w, s2.h);
      bl.x.fillStyle = gl.base; bl.x.fillRect(0, 0, bl.w, bl.h); bl.x.drawImage(s2.c, 0, 0, bl.w, bl.h);
      g.setTransform(1, 0, 0, 1, 0, 0);
      for (const [m, a] of [[m1, gl.a1], [m2, gl.a2]]) {
        const x = lay.x;
        x.globalCompositeOperation = 'copy'; x.drawImage(bl.c, 0, 0);
        x.globalCompositeOperation = 'source-over'; x.globalAlpha = a; x.fillStyle = gl.color; x.fillRect(0, 0, lay.w, lay.h); x.globalAlpha = 1;
        x.globalCompositeOperation = 'destination-in'; x.drawImage(m.c, 0, 0);
        x.globalCompositeOperation = 'source-over';
        g.drawImage(lay.c, 0, 0, W, H);
      }
    }
    // mode 'auto': si los cuadros tardan de más dos ventanas seguidas, el cristal pasa al canvas
    _watch(dtMs) {
      const g = this.options.glass || {};
      if (this._lite || g.enabled === false || (g.mode && g.mode !== 'auto') || !(dtMs > 0) || dtMs > 250) return;
      const t = now(), w = this._perf || (this._perf = { t0: t, ts: 0, n: 0, sum: 0, slow: 0 });
      if (t - w.t0 < 1200) return;                      // el primer momento (carga de la página) no cuenta
      if (!w.ts) w.ts = t;
      w.n++; w.sum += dtMs;
      if (t - w.ts < 1000) return;                      // ventanas de un segundo
      const avg = w.sum / w.n; w.n = 0; w.sum = 0; w.ts = t;
      w.slow = avg > 26 ? w.slow + 1 : 0;
      if (w.slow >= 2) { this._lite = true; this._glass(); this._emit('glass', { mode: 'canvas' }); }
    }

    // El evento solo guarda la posición; se mide el componente una vez por cuadro (en _aim), no en cada movimiento
    _pointer(e) {
      if (!this.options.pointer) return;
      const p = e.touches ? e.touches[0] : e; if (!p) return;
      this._px = p.clientX; this._py = p.clientY; this._aimPending = true;
    }
    _aim() {
      this._aimPending = false;
      const r = this.root.getBoundingClientRect(), x = this._px, y = this._py;
      if (this.options.pointer === 'element' && (x < r.left || x > r.right || y < r.top || y > r.bottom)) return;
      this._inside = true; this._moved = now();
      this._tXW = (x - (r.left + r.width / 2)) * 0.0015;
      this._tYZ = (y - (r.top + r.height / 2)) * 0.0015;
      // Hacia dónde miran los ojos (−1 a 1)
      const reach = Math.max(80, Math.min(r.width, r.height) * 0.9);
      this._gx = Math.max(-1, Math.min(1, (x - (r.left + r.width / 2)) / reach)); this._gy = Math.max(-1, Math.min(1, (y - (r.top + r.height / 2)) / reach));
    }

    _reset() {
      const z4 = () => [[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]], z2 = v => [[v,v],[v,v],[v,v],[v,v],[v,v],[v,v]];
      Object.assign(this, {
        _aXW: 0, _aYZ: 0, _tXW: 0, _tYZ: 0, _autoXW: 0, _autoYZ: 0, _autoF: 1, _moved: -Infinity, _inside: false,
        _rOuterXY: 0, _rInnerXY: 0, _rAutoXW: 0, _rAutoYZ: 0, _vOuterXY: 0.0004, _vInnerXY: 0.0004, _vAutoXW: 0.00015, _vAutoYZ: 0.0001,
        _armScale: 1, _act: [0, 0, 0, 0, 0, 0], _slot: z2(-1), _phase: z2(0), _mag: z2(0), _wait: z2(0),
        _seg: z4(), _rest: z4(), _seg24: z4(), _wasThinking: false,
        _eCore: 0, _eTess: 0, _cTess: 0, _cCore: 0, _cPeak: 0.2, _hTess: 0, _hCore: 0, _pulse: 1, _baseT: 1, _bass: 0, _beat: 0,
        _wHue: 0, _wLight: 0, _wInit: false, _tH: 0, _tS: 0, _tL: 50, _tAmt: 0, _tInit: false, _t: 0, _lastTs: 0, _lastBeatEvt: 0,
        _in: { l6: null, l6t: 0, l24: null, l24t: 0, bass: 0, basst: 0, beat: 0, beatt: 0, speech: 0, speecht: 0 },
        _refEq: 0.3, _peakVoice: 0.18, _peakBand: new Array(24).fill(0.06)
      });
    }

    /* ---------- Entrada de audio: la voz se iguala al volumen típico del ecualizador ---------- */
    _input(dt) {
      const e = this._in, t = now(), s = this.options.sensitivity, state = this._vs();
      let l6 = e.l6, l24 = e.l24, bass = e.bass;
      let fresh = !!l6 && t - e.l6t < 500, fresh24 = !!l24 && t - e.l24t < 500, freshBass = t - e.basst < 500;
      const beat = t - e.beatt < 300 ? e.beat : 0;
      if (state === 'speaking' && !fresh) {
        const level = t - e.speecht < 500 ? e.speech : Math.pow((Math.sin(this._t * 0.025) + 1) / 2, 1.5), tt = this._t;
        l24 = VOICE.map((f, k) => Math.max(0, Math.min(1, level * f * (0.72 + 0.28 * Math.sin(tt * 0.11 + k * 1.7) * Math.sin(tt * 0.037 + k * 0.6)))));
        l6 = sixOf24(l24); bass = level * 0.45; fresh = fresh24 = freshBass = true;
      }
      if (!fresh) return { l6: [0, 0, 0, 0, 0, 0], l24: [], bass: 0, beat: 0, fresh: false, fresh24: false, freshBass: false };
      const mean = (l6[0] + l6[1] + l6[2] + l6[3] + l6[4] + l6[5]) / 6;
      const k = x => 1 - Math.pow(1 - x, Math.min(dt || 1, 4));
      let gain = 1;
      if (state === 'equalizer') {
        if (mean > 0.02) this._refEq += (mean - this._refEq) * k(mean > this._refEq ? 0.05 : 0.0015);
        this._refEq = Math.max(0.08, Math.min(0.8, this._refEq));
      } else {
        if (mean > this._peakVoice * 0.15 && mean > 0.015) this._peakVoice += (mean - this._peakVoice) * k(mean > this._peakVoice ? 0.3 : 0.02);
        this._peakVoice = Math.max(0.04, this._peakVoice);
        gain = (s.voiceMatch ? Math.max(0.6, Math.min(5, this._refEq / this._peakVoice)) : 1) * s.voiceGain;
        if (s.voiceMatch && l24 && l24.length === 24) {
          const voice = mean > this._peakVoice * 0.15 && mean > 0.015, pb = this._peakBand; let maxPeak = 0;
          for (let b = 0; b < 24; b++) { const x = l24[b] || 0; if (voice && x > 0.0015) pb[b] += (x - pb[b]) * k(x > pb[b] ? 0.25 : 0.015); maxPeak = Math.max(maxPeak, pb[b]); }
          const floor = Math.max(0.01, maxPeak * 0.16), target = this._refEq * 1.25 * s.voiceGain;
          l24 = l24.map((x, b) => Math.min(1, (x || 0) / Math.max(floor, pb[b]) * target));
          l6 = sixOf24(l24); bass = (l24[0] + l24[1] + l24[2]) / 3; gain = 1;
        }
      }
      if (gain !== 1) { const g = v => Math.min(1, (v || 0) * gain); l6 = l6.map(g); if (l24) l24 = l24.map(g); bass = g(bass); }
      return { l6, l24: l24 || [], bass: bass || 0, beat, fresh, fresh24, freshBass };
    }

    _palette(h, s, l, center) {
      const o = this.options;
      if (o.temperature != null && isFinite(o.temperature)) {
        const v = ((h - BRAND_HUE + 540) % 360) - 180;
        return [((this._wHue + v * 0.2) % 360 + 360) % 360, 78, Math.max(10, l + this._wLight)];
      }
      const vs = this._vs();
      if (vs === 'off') return [h, 0, Math.min(92, l + 20)];
      let out;
      if (vs === 'thinking') out = [h, Math.min(100, s * 1.05), l + Math.sin(this._t * 0.09) * 5];
      else if (REACTIVE.includes(vs)) {
        const e = center ? this._cCore : this._cTess;
        out = [((h + (o.hue || 0)) % 360 + 360) % 360, Math.min(100, 82 + e * 5), Math.min(90, l + e * 12)];
      } else out = [h, s, l];
      if (this._tAmt > 0) {
        // Con tinte: el tono del color elegido, con un margen pequeño para que las caras se distingan
        const v = ((h - BRAND_HUE + 540) % 360) - 180, e = center ? this._cCore : this._cTess;
        const mono = [((this._tH + v * 0.12) % 360 + 360) % 360, Math.min(100, this._tS * 0.92 + e * 6), Math.max(8, Math.min(92, out[2] + (this._tL - 50) * 0.35 + e * 8))];
        const a = this._tAmt, dh = ((mono[0] - out[0] + 540) % 360) - 180;
        out = [((out[0] + dh * a) % 360 + 360) % 360, out[1] + (mono[1] - out[1]) * a, out[2] + (mono[2] - out[2]) * a];
      }
      return out;
    }
    // El tinte como [tono, saturación, luz]: acepta cualquier color de CSS (se normaliza con el propio canvas)
    _tintHSL() {
      const c = this.options.tint;
      if (!c) return null;
      if (c === this._tintKey) return this._tintVal;
      const g = this.g, prev = g.fillStyle;
      g.fillStyle = '#000'; g.fillStyle = String(c); const norm = g.fillStyle; g.fillStyle = prev;
      let r = 0, gr = 0, b = 0;
      const m = norm.match(/^#([0-9a-f]{6})$/i), m2 = norm.match(/rgba?\(([^)]+)\)/);
      if (m) { r = parseInt(m[1].slice(0, 2), 16); gr = parseInt(m[1].slice(2, 4), 16); b = parseInt(m[1].slice(4, 6), 16); }
      else if (m2) [r, gr, b] = m2[1].split(',').map(parseFloat);
      r /= 255; gr /= 255; b /= 255;
      const mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), l = (mx + mn) / 2, d = mx - mn;
      let h = 0, sat = 0;
      if (d) {
        sat = d / (1 - Math.abs(2 * l - 1));
        h = mx === r ? ((gr - b) / d) % 6 : mx === gr ? (b - r) / d + 2 : (r - gr) / d + 4;
        h = (h * 60 + 360) % 360;
      }
      this._tintKey = c; this._tintVal = [h, sat * 100, l * 100];
      return this._tintVal;
    }

    /* ---------- Un cuadro ---------- */
    _frame(ts) {
      if (!this.running) return;
      this.raf = requestAnimationFrame(this._frame);
      if (this._focus) this._frostPlace();
      if (!this.visible || document.hidden) { this._lastTs = ts; return; }
      const o = this.options;
      if (!this._lastTs) this._lastTs = ts;
      this._watch(ts - this._lastTs);
      const calm = o.reducedMotion === true || (o.reducedMotion === 'auto' && reduced.matches);
      const dt = Math.min(6, (ts - this._lastTs) / 16.666) * (o.speed || 1) * (calm ? 0.5 : 1);
      this._lastTs = ts; this._t += dt;
      const state = this._vs(), reactive = REACTIVE.includes(state), thinking = state === 'thinking';
      const s = o.sensitivity, an = o.animation, ap = o.appearance, md = o.modes;
      if (this._aimPending) this._aim();
      const g = this.g, W = this.W, H = this.H;
      g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.clearRect(0, 0, W, H);

      this._aXW += ((thinking ? 0 : this._tXW) - this._aXW) * 0.08;
      this._aYZ += ((thinking ? 0 : this._tYZ) - this._aYZ) * 0.08;
      // Rotación 3D propia: frena mientras el cursor se mueve y vuelve con el cursor quieto
      const pointing = !!o.pointer && this._inside && now() - this._moved < 1500;
      this._autoF += ((pointing ? 0 : 1) - this._autoF) * Math.min(1, 0.03 * dt);
      if (!pointing) { const r = Math.min(1, 0.01 * dt); this._tXW -= this._tXW * r; this._tYZ -= this._tYZ * r; }
      if (thinking) {
        const turn = Math.PI * 2, kk = Math.min(1, 0.05 * dt);
        this._autoXW += (Math.round(this._autoXW / turn) * turn - this._autoXW) * kk;
        this._autoYZ += (Math.round(this._autoYZ / turn) * turn - this._autoYZ) * kk;
      } else {
        const push = this._autoF * (reactive ? 1 + this._eCore * 1.5 : 1) * dt;
        this._autoXW += 0.0030 * push; this._autoYZ += 0.0014 * push;
      }
      this._armScale += ((thinking ? 1.9 : reactive ? (ap.core + this._eCore * an.centerScale * an.global * 0.6) : 1.0) - this._armScale) * 0.05;

      const vOuter = state === 'off' ? 0.0004 : thinking ? 0.0058 : reactive ? 0.0022 : 0.004;
      let vIn;
      if (state === 'off') vIn = { xy: 0.0004, xw: 0.00015, yz: 0.0001 };
      else if (thinking) { const r = 0.004 / 0.0058 * 0.55; vIn = { xy: 0.004 * r, xw: 0.003 * r, yz: 0.002 * r }; }
      else if (reactive) { const b = 1 + this._eCore * 1.3; vIn = { xy: 0.004 * b, xw: 0.003 * b, yz: 0.002 * b }; }
      else vIn = { xy: 0.004, xw: 0.003, yz: 0.002 };
      this._vOuterXY += (vOuter - this._vOuterXY) * 0.05; this._rOuterXY += this._vOuterXY * dt;
      this._vInnerXY += (vIn.xy - this._vInnerXY) * 0.05; this._vAutoXW += (vIn.xw - this._vAutoXW) * 0.05; this._vAutoYZ += (vIn.yz - this._vAutoYZ) * 0.05;
      this._rInnerXY += this._vInnerXY * dt; this._rAutoXW += this._vAutoXW * dt; this._rAutoYZ += this._vAutoYZ * dt;

      // «Pensando»: cajones que salen y entran al azar
      const armScale = this._armScale, lim = armScale * 0.28 * 0.55;
      if (thinking && !this._wasThinking) for (let i = 0; i < 6; i++) for (let q = 0; q < 4; q++) this._rest[i][q] = Math.random() * lim * 0.7;
      this._wasThinking = thinking;
      for (let i = 0; i < 6; i++) {
        for (let q = 0; q < 4; q++) this._rest[i][q] = thinking ? this._rest[i][q] + (0 - this._rest[i][q]) * 0.012 : 0;
        for (let k = 0; k < 2; k++) {
          if (thinking) {
            if (this._slot[i][k] === -1) {
              if (this._t > this._wait[i][k]) {
                let c; do { c = Math.floor(Math.random() * 4); } while (this._slot[i].includes(c));
                this._slot[i][k] = c; this._phase[i][k] = 0; this._mag[i][k] = lim * (0.3 + Math.random() * 0.4);
              }
            } else {
              this._phase[i][k] += 0.008 * dt;
              if (this._phase[i][k] >= 1) { this._phase[i][k] = 1; this._slot[i][k] = -1; this._wait[i][k] = this._t + 30 + k * 40 + Math.random() * 70; }
            }
          } else { this._slot[i][k] = -1; this._phase[i][k] = 0; this._wait[i][k] = 0; }
        }
        for (let q = 0; q < 4; q++) {
          let target = thinking ? this._rest[i][q] : 0;
          for (let k = 0; k < 2; k++) if (this._slot[i][k] === q) { target += drawer(this._phase[i][k]) * this._mag[i][k]; break; }
          this._seg[i][q] += (Math.max(0, Math.min(lim * 0.92, target)) - this._seg[i][q]) * 0.4;
        }
      }

      const ease = (cur, to, up, down) => cur + (to - cur) * (1 - Math.pow(1 - (to > cur ? up : down), Math.min(dt, 4)));
      const inp = this._input(dt), fresh = inp.fresh;
      this._beat *= Math.exp(-(Math.min(dt, 4) / 60) / 0.15);
      if (reactive && fresh) this._beat = Math.max(this._beat, Math.min(1, (inp.beat || 0) * (calm ? 0 : s.beats)));
      const beat = this._beat;

      for (let i = 0; i < 6; i++) {
        let ta = 0;
        if (reactive && fresh) ta = Math.min(1, Math.pow((inp.l6[i] || 0) * s.core, 1.4) * 0.85 + beat * 0.3 * Math.min(1, (inp.l6[i] || 0) * 6));
        this._act[i] = ease(this._act[i], ta, 0.2, 0.07);
      }
      const act = this._act;
      this._eCore = (act[0] + act[1] + act[2] + act[3] + act[4] + act[5]) / 6;
      const rawLevel = reactive && fresh ? (inp.l6[0] + inp.l6[1] + inp.l6[2] + inp.l6[3] + inp.l6[4] + inp.l6[5]) / 6 : 0;
      this._eTess = ease(this._eTess, reactive ? Math.min(1, rawLevel * s.tesseract + beat * 0.5) : 0, 0.15, 0.06);
      if (reactive && md.color === 'eq' && fresh) { this._cPeak += (rawLevel - this._cPeak) * (rawLevel > this._cPeak ? 0.3 : 0.004); this._cPeak = Math.max(0.08, this._cPeak); }
      const colorLevel = reactive && md.color === 'eq' && fresh ? Math.min(1, rawLevel / this._cPeak + beat * 0.6) : 0;
      if (md.color !== 'static') {
        this._cTess += ((reactive && md.color === 'eq' ? Math.min(1, colorLevel * s.colorTesseract) : 0) - this._cTess) * 0.12;
        this._cCore += ((reactive && md.color === 'eq' ? Math.min(1, colorLevel * s.colorCore) : 0) - this._cCore) * 0.12;
      }
      if (o.temperature != null && isFinite(o.temperature)) {
        const [th, tl] = tempHue(o.temperature);
        if (!this._wInit) { this._wHue = th; this._wInit = true; }
        this._wHue = (this._wHue + ((((th - this._wHue + 540) % 360) - 180) * 0.02) + 360) % 360;
        this._wLight += (tl - this._wLight) * 0.02;
      }
      // Tinte (tint): el avatar toma un color y lo varía poco; la transición entre colores es suave
      const tint = this._tintHSL();
      if (tint) {
        if (!this._tInit) { this._tH = tint[0]; this._tS = tint[1]; this._tL = tint[2]; this._tInit = true; }
        const k = 1 - Math.pow(1 - 0.06, Math.min(dt, 4));
        this._tH = (this._tH + ((((tint[0] - this._tH + 540) % 360) - 180) * k) + 360) % 360;
        this._tS += (tint[1] - this._tS) * k; this._tL += (tint[2] - this._tL) * k;
      }
      this._tAmt += ((tint ? 1 : 0) - this._tAmt) * (1 - Math.pow(1 - 0.06, Math.min(dt, 4)));
      if (!tint && this._tAmt < 0.002) { this._tAmt = 0; this._tInit = false; }
      this._bass += ((reactive && inp.freshBass ? Math.min(1, inp.bass * s.nodes + beat * 0.5) : 0) - this._bass) * 0.3;

      const seg24 = this._seg24, seg = this._seg, byPieces = reactive && md.pieces !== 'default';
      const lengths = i => byPieces ? [0, 1, 2, 3].map(q => seg24[i][q] * armScale * 0.28 * an.coreScale * an.global)
        : [0, 1, 2, 3].map(q => seg[i][q] + activationToLengths(act[i], armScale)[q]);
      if (md.tesseract !== 'static') {
        this._baseT += ((reactive && md.tesseract === 'eq' ? ap.tesseract : 1.0) - this._baseT) * 0.08;
        const minT = this._baseT - an.contract * an.global, maxT = this._baseT + an.expand * an.global;
        let reach = 0; for (let i = 0; i < 6; i++) reach = Math.max(reach, lengths(i).reduce((a, b) => a + b, 0));
        const radius = Math.max(0.001, this._baseT * Math.sqrt(3));
        const contain = reactive ? Math.min(0.6, Math.max(0, (reach * 1.2 - radius) / radius)) : 0;
        this._pulse += ((reactive && md.tesseract === 'eq' ? minT + this._eTess * (maxT - minT) : 1.0) + contain - this._pulse) * 0.1;
      }
      const vT = thinking ? 1.3 : reactive && md.color === 'eq' ? 0.2 + this._cTess * 2.8 : 0.2;
      const vC = thinking ? 1.3 : reactive && md.color === 'eq' ? 0.2 + this._cCore * 2.8 : 0.2;
      if (!(reactive && md.color === 'static')) { this._hTess = (this._hTess + vT * dt) % 360; this._hCore = (this._hCore + vC * dt) % 360; }
      if (md.pieces !== 'static') for (let i = 0; i < 6; i++) for (let q = 0; q < 4; q++) {
        const to = reactive && md.pieces === 'eq' && inp.fresh24 ? Math.min(1, Math.pow((inp.l24[i * 4 + q] || 0) * s.core, 1.3) * (1 + beat * 0.5)) : 0;
        seg24[i][q] = ease(seg24[i][q], to, 0.25, 0.08);
      }

      /* ---------- Dibujo ---------- */
      const light = this._light(), faces = [], t3 = [];
      const proj = Math.min(W, H) * (210 / 312) * (o.scale || 1);   // 210 px en el widget de 312 px de la app
      const cx = W / 2, cy = H / 2;
      for (let i = 0; i < 16; i++) {
        const r = rotate4D(tessVertices[i], this._rOuterXY, this._aXW + this._autoXW, this._aYZ + this._autoYZ), wf = 1 / (3.5 - r[3]);
        const jit = reactive && md.tesseract === 'eq' ? 1.0 + this._bass * an.nodeRange * Math.sin(this._t * 0.05 + i * 0.7) : 1.0;
        t3.push([r[0] * wf * jit, r[1] * wf * jit, r[2] * wf * jit]);
      }
      // Con rostro, las medidas pasan suave a faceSize (y vuelven al quitarlo)
      const fOn = this._face ? this._face.on : 0, sz0 = o.size || {}, fz = o.faceSize || {};
      const sz = fOn > 0.001 ? { core: faceMix(sz0.core ?? 1, fz.core ?? sz0.core ?? 1, fOn), tesseract: faceMix(sz0.tesseract ?? 1, fz.tesseract ?? sz0.tesseract ?? 1, fOn) } : sz0;
      const sCore = proj * (sz.core ?? 1), sT = proj * this._pulse * (sz.tesseract ?? 1);
      const tStyle = o.tesseractStyle || 'panels';
      if (tStyle !== 'panels') {
        // Solo aristas: entran en el mismo orden de profundidad que las caras, así las de adelante pasan por encima
        // del núcleo (como los paneles) y las de atrás quedan detrás
        for (let i = 0; i < tessEdges.length; i++) {
          const [a, b] = tessEdges[i], pa = [t3[a][0] * sT + cx, t3[a][1] * sT + cy], pb = [t3[b][0] * sT + cx, t3[b][1] * sT + cy];
          const hue = tStyle === 'color-lines' ? this._palette(((this._hTess + (i / tessEdges.length) * 360) % 360 + 360) % 360, 90, 55, false) : null;
          faces.push({ edge: true, a: pa, b: pb, hue, z: o.tesseractLines === 'behind' ? 1e9 : (t3[a][2] + t3[b][2]) / 2 });
        }
      }
      for (let i = 0; tStyle === 'panels' && i < tessFacesIdx.length; i++) {
        const f = tessFacesIdx[i], q = [t3[f[0]], t3[f[1]], t3[f[2]], t3[f[3]]];
        const nz = (q[1][0]-q[0][0]) * (q[2][1]-q[0][1]) - (q[1][1]-q[0][1]) * (q[2][0]-q[0][0]);
        const [h, sat, l] = this._palette(((this._hTess + (i / tessFacesIdx.length) * 360) % 360 + 360) % 360, 90, 40 + Math.abs(nz) * 30, false);
        const p2 = q.map(p => [p[0] * sT + cx, p[1] * sT + cy, p[2]]);
        faces.push({ p: p2, h, s: sat, l, z: (p2[0][2]+p2[1][2]+p2[2][2]+p2[3][2]) / 4, out: true });
      }
      const inner = box(-armScale*C, armScale*C, -armScale*C, armScale*C, -armScale*C, armScale*C);
      for (let i = 0; i < 6; i++) inner.push(...armSegments(i, lengths(i), armScale));
      for (const face of inner) {
        const p3 = face.map(pt => { const r = rotate4D(pt, this._rInnerXY, this._rAutoXW, this._rAutoYZ), wf = 1 / (3.5 - r[3]); return [r[0]*wf, r[1]*wf, r[2]*wf]; });
        const u1 = [p3[1][0]-p3[0][0], p3[1][1]-p3[0][1], p3[1][2]-p3[0][2]], u2 = [p3[2][0]-p3[0][0], p3[2][1]-p3[0][1], p3[2][2]-p3[0][2]];
        let nx = u1[1]*u2[2] - u1[2]*u2[1], ny = u1[2]*u2[0] - u1[0]*u2[2], nz = u1[0]*u2[1] - u1[1]*u2[0];
        const len = Math.hypot(nx, ny, nz); if (len > 0) { nx /= len; ny /= len; nz /= len; }
        if (nz <= 0) continue;
        let hue = this._hCore + (((p3[0][0]+p3[1][0]+p3[2][0]+p3[3][0])/4 + (p3[0][1]+p3[1][1]+p3[2][1]+p3[3][1])/4) * 85) + 260;
        if (Math.abs(nx) > Math.abs(ny) && Math.abs(nx) > Math.abs(nz)) hue += 25; else if (Math.abs(ny) > Math.abs(nx) && Math.abs(ny) > Math.abs(nz)) hue -= 25;
        const dif = Math.max(0.15, nx * -0.5 + ny * -0.5 + nz * 0.7);
        const [h, sat, l] = this._palette(((hue % 360) + 360) % 360, 85 + nz * 15, 20 + dif * 45 + Math.pow(dif, 3) * 25, true);
        const pp = p3.map(p => [p[0] * sCore + cx, p[1] * sCore + cy, p[2]]);
        faces.push({ p: pp, h, s: sat, l, z: (pp[0][2]+pp[1][2]+pp[2][2]+pp[3][2]) / 4, out: false });
      }
      faces.sort((a, b) => b.z - a.z);
      g.lineWidth = 1.0; g.globalAlpha = 1;
      const intensity = Math.max(0.5, Math.min(2, o.visual?.intensity ?? 1)), outer = Math.max(0, Math.min(4, o.visual?.outer ?? 1));
      const kOut = Math.min(1, Math.max(0, Math.min(4, o.visual?.outer ?? 1)));
      for (const f of faces) {
        if (f.edge) {
          g.globalCompositeOperation = 'source-over'; g.lineWidth = 1;
          g.strokeStyle = f.hue ? `hsla(${f.hue[0]}, ${f.hue[1]}%, ${light ? f.hue[2] - 12 : f.hue[2] + 10}%, ${(light ? 0.6 : 0.5) * kOut})`
            : (light ? `rgba(0,0,0,${0.22 * kOut})` : `rgba(255,255,255,${0.18 * kOut})`);
          g.beginPath(); g.moveTo(f.a[0], f.a[1]); g.lineTo(f.b[0], f.b[1]); g.stroke(); g.lineWidth = 1.0;
          continue;
        }
        const sat = Math.min(100, f.s * intensity), lum = f.l + (50 - f.l) * Math.max(0, Math.min(0.6, (intensity - 1) * 0.6));
        g.fillStyle = f.out ? `hsla(${f.h}, ${sat}%, ${lum}%, ${Math.min(1, (light ? 0.04 : 0.11) * outer)})` : `hsl(${f.h}, ${sat}%, ${lum}%)`;
        // Bordes de los paneles: transparentes, como el filo de un vidrio (blanco translúcido), no pintados del color del panel
        g.strokeStyle = f.out ? (light ? `rgba(255,255,255,${Math.min(1, 0.5 * outer)})` : `rgba(255,255,255,${Math.min(1, 0.09 * outer)})`) : (light ? `hsl(${f.h}, ${sat}%, ${lum - 25}%)` : `hsl(${f.h}, ${sat}%, ${lum + 15}%)`);
        g.globalCompositeOperation = f.out && !light ? 'screen' : 'source-over';
        g.beginPath(); g.moveTo(f.p[0][0], f.p[0][1]); g.lineTo(f.p[1][0], f.p[1][1]); g.lineTo(f.p[2][0], f.p[2][1]); g.lineTo(f.p[3][0], f.p[3][1]); g.closePath(); g.fill(); g.stroke();
      }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      this._drawFace(dt / 60, { pointing, calm, light, proj, cx, cy });
      if (this._gl) { this._liteMask(dt); this._liteGlass(); }
    }

    /* ---------- Rostro ---------- */
    // La pose de los ojos según el estado; se combina con la mirada al cursor y con las expresiones de express()
    _facePose(st, pointing) {
      const lvl = Math.min(1, this._eCore * 1.6), beat = this._beat, t = this._t;
      let p;
      switch (st) {
        case 'off': p = { open: 0.42, lid: 0.12, ly: 0.45, wander: 0.4, blink: 0.45, rate: 3 }; break;
        case 'listening': p = { open: 1.08, size: 1.03 + lvl * 0.05, wander: 0.25, rate: 8 }; break;
        case 'conversing': p = { happy: 0.12 + lvl * 0.25, dy: -lvl * 0.06, wander: 0.7, rate: 7 }; break;
        case 'thinking': p = { R: { lid: 0.16, slant: 0.08 }, lx: Math.sin(t * 0.03) * 0.75, ly: -0.65, blink: 0.4, rate: 5 }; break;
        case 'speaking': p = { open: 0.95 + lvl * 0.12, happy: 0.08 + lvl * 0.22, dy: -lvl * 0.1, wander: 0.55, rate: 7 }; break;
        // en el ecualizador la mirada no oscila: salta al azar (saccades) y sube apenas con el volumen
        // y el ánimo va y viene: ojos de alegría o del todo abiertos (los de la expresión sorpresa), cada pocos segundos o con un golpe fuerte
        case 'equalizer': {
          const now = performance.now();
          if (!this._eqMoodT || now > this._eqMoodT || (beat > 0.9 && this._eqMoodGoal === 0 && Math.random() < 0.08)) {
            this._eqMoodGoal = this._eqMoodGoal ? 0 : 1; this._eqMoodT = now + 2200 + Math.random() * 3200;
          }
          const m = this._eqMood = (this._eqMood ?? 0) + ((this._eqMoodGoal || 0) - (this._eqMood ?? 0)) * 0.08;
          p = { happy: 0.7 * (1 - m), open: 1 + 0.14 * m, size: 1 + 0.05 * m + beat * 0.06, dy: -beat * 0.16 - lvl * 0.06, lx: 0, ly: -lvl * 0.12 - 0.15 * m, wander: 1.1, blink: 0.5, rate: 7 };
          break;
        }
        default: p = {};
      }
      if (pointing && st !== 'thinking') { p.lx = (p.lx || 0) * 0.3 + (this._gx || 0) * 0.85; p.ly = (p.ly || 0) * 0.3 + (this._gy || 0) * 0.75; p.wander = 0.05; p.rate = 9; }
      return pose(p);
    }
    _drawFace(dt, { pointing, calm, light, proj, cx, cy }) {
      const f = this._face, on = !!this.options.face;
      if (!on && f.on < 0.01) return;
      f.step(dt, on, this._facePose(this._vs(), pointing), calm);
      // Color: blancos en oscuro, tinta en claro; sin sombra y algo transparentes (faceOpacity)
      const R = proj * 0.36;
      drawEyes(this.g, f, {
        x: cx, y: cy, R, unit: R * 0.26, aspect: 0.46, spread: 0.25, lift: 0.05, yaw: 0.62, pitch: 0.45,
        fill: light ? '#15171d' : '#f3f5fa', alpha: Math.max(0, Math.min(1, this.options.faceOpacity ?? 0.85)),
      });

    }
    /** Rostro: una expresión por un momento. 'feliz' | 'sorpresa' | 'duda' | 'guino' | 'triste' | 'enojo' | 'sueno' */
    express(name, ms = 1600) {
      if (!this._face.express(name, ms)) console.warn(`ElementUI.Bismuto: no existe la expresión «${name}». Usa: ${Object.keys(EXPRESSIONS).join(', ')}`);
      return this;
    }
    blink() { this._face.blink(); return this; }

    /* ---------- API ---------- */
    /** 'off' | 'listening' | 'conversing' | 'thinking' | 'speaking' | 'equalizer' */
    setState(state) {
      if (!STATES.includes(state)) throw new Error(`ElementUI.Bismuto: estado desconocido «${state}». Usa: ${STATES.join(', ')}`);
      if (state === this._state) return this;
      const previous = this._state;
      this._state = this.options.state = state;
      this.root.dataset.bismutoState = state;
      this._thinkSweep(state === 'thinking');
      this._label();
      if (this.options.face) this._face.blink();
      this._emit('state', { state, previous });
      return this;
    }
    getState() { return this._state; }

    /** Cómo se dibuja cada estado: «pensando» se ve como en la app (escucha + onda que barre las bandas) */
    _vs() { return this._state === 'thinking' ? 'listening' : this._state; }

    /** Animación de espera de la app: una onda recorre las 24 bandas cada 2 s y parpadea cada 2,6 s */
    _thinkSweep(on) {
      if (this._sweepTimer) { clearInterval(this._sweepTimer); clearInterval(this._sweepBlink); this._sweepTimer = this._sweepBlink = null; }
      if (!on) return;
      const t0 = performance.now();
      this._sweepTimer = setInterval(() => {
        const t = (performance.now() - t0) / 1000, levels = [];
        for (let b = 0; b < 24; b++) {
          const ph = ((b / 24 - t * 0.5) % 1 + 1) % 1, d = Math.min(ph, 1 - ph) * 24;
          levels.push(0.32 * Math.exp(-d * d / 8));
        }
        this.setSignal({ levels, bass: 0, beat: 0 });
      }, 33);
      this._sweepBlink = setInterval(() => this.blink(), 2600);
    }

    /** Pistas ya calculadas: { levels: 24 números 0-1, bass?, beat? } */
    setSignal(p) {
      const l = p && (p.levels || p.l24); if (!l || l.length !== 24) return this;
      const e = this._in, t = now(), l24 = Array.from(l, x => Math.max(0, Math.min(1, +x || 0)));
      e.l24 = l24; e.l24t = t; e.l6 = sixOf24(l24); e.l6t = t;
      const bass = p.bass ?? p.bajo; e.bass = typeof bass === 'number' ? bass : (l24[0] + l24[1] + l24[2]) / 3; e.basst = t;
      const beat = p.beat ?? p.golpe;
      if (typeof beat === 'number') {
        e.beat = Math.max(0, Math.min(1, beat)); e.beatt = t;
        // «beat» con cada golpe que llega, sin importar la sensibilidad: para sincronizar tu interfaz
        if (e.beat > 0.4 && t - this._lastBeatEvt > 120) { this._lastBeatEvt = t; this._emit('beat', { strength: e.beat }); }
      }
      return this;
    }
    /** Solo 24 niveles (o 6). */
    setLevels(levels) {
      if (levels && levels.length === 6) levels = levels.flatMap(v => [v, v, v, v]);
      return this.setSignal({ levels });
    }
    /** Nivel de la voz que suena (0-1) cuando no hay audio que analizar. */
    setSpeech(level) { this._in.speech = Math.max(0, Math.min(1, +level || 0)); this._in.speecht = now(); return this; }

    /** Analiza un <audio>/<video>, un MediaStream o un AudioNode. range: 'completo' (música) | 'voz'. */
    connect(source, { range, output, context } = {}) {
      this.disconnect();
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error('Este navegador no tiene Web Audio.');
      const ctx = context || source?.context || (sharedCtx ||= new AC());
      let node, out = false, isMedia = source instanceof HTMLMediaElement;
      if (isMedia) {
        const saved = mediaSources.get(source);
        if (saved && saved.context !== ctx) throw new Error('Ese <audio> ya está conectado a otro AudioContext.');
        node = saved || ctx.createMediaElementSource(source); mediaSources.set(source, node);
        out = output !== false;
      } else if (source instanceof MediaStream) node = ctx.createMediaStreamSource(source);
      else if (source && typeof source.connect === 'function') node = source;
      else throw new Error('ElementUI.Bismuto.connect: pasa un <audio>, <video>, MediaStream o AudioNode.');
      const an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0.5;
      node.connect(an);
      if (out) { try { node.connect(ctx.destination); } catch (e) {} }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const analyzer = new SignalAnalyzer(range || (out ? 'completo' : 'voz'));
      const src = { ctx, node, an, on: true, stream: this._pendingStream };
      this._pendingStream = null;
      const step = () => {
        if (!src.on) return;
        if (ctx.state === 'running' && !(isMedia && source.paused)) {
          const p = analyzer.read(an, ctx.sampleRate);
          this.setSignal(p); this._emit('signal', p);
        }
        src.raf = requestAnimationFrame(step);
      };
      src.raf = requestAnimationFrame(step);
      this._src = src;
      return this;
    }
    /** Pide el micrófono y lo conecta (rango de voz). */
    async connectMicrophone({ deviceId, range = 'voz' } = {}) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: deviceId ? { deviceId: { exact: deviceId } } : true, video: false });
      this._pendingStream = stream;
      this.connect(stream, { range });
      return stream;
    }
    disconnect() {
      const s = this._src; if (!s) return this;
      s.on = false; cancelAnimationFrame(s.raf);
      try { s.node.disconnect(s.an); } catch (e) {}
      s.stream?.getTracks().forEach(t => t.stop());
      this._src = null;   // un <audio> sigue conectado a la salida: sigue sonando
      return this;
    }

    /** Lee un texto con la voz del sistema; al terminar vuelve al estado anterior (o a «then»). */
    say(text, { voice, lang, rate = 1, pitch = 1, then } = {}) {
      if (!('speechSynthesis' in window)) return Promise.reject(new Error('Este navegador no tiene speechSynthesis.'));
      const before = this._state;
      return new Promise((resolve, reject) => {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text); let pulse;
        if (voice) u.voice = voice; if (lang) u.lang = lang;
        u.rate = rate; u.pitch = pitch;
        const end = () => { clearInterval(pulse); this.setSpeech(0); this.setState(then || (before === 'speaking' ? 'off' : before)); };
        // speechSynthesis no deja analizar su audio: el mismo pulso de la app, más un golpe por palabra
        u.onstart = () => { this.setState('speaking'); pulse = setInterval(() => this.setSpeech(0.3 + Math.random() * 0.5), 80); };
        u.onboundary = e => { if (e.name === 'word') this.setSpeech(1); };
        u.onend = () => { end(); resolve(); };
        u.onerror = e => { end(); reject(new Error(e.error || 'speechSynthesis')); };
        speechSynthesis.speak(u);
      });
    }
    /** Habla con un audio (la respuesta de un servicio de voz): «hablando» con la voz real. */
    speakAudio(audio, { then } = {}) {
      const el = typeof audio === 'string' ? Object.assign(new Audio(audio), { crossOrigin: 'anonymous' }) : audio, before = this._state;
      return new Promise((resolve, reject) => {
        const finish = err => {
          el.removeEventListener('ended', onEnd); el.removeEventListener('error', onErr);
          this.disconnect(); this.setState(then || (before === 'speaking' ? 'off' : before));
          err ? reject(err) : resolve();
        };
        const onEnd = () => finish(), onErr = () => finish(new Error('No se pudo reproducir el audio.'));
        el.addEventListener('ended', onEnd); el.addEventListener('error', onErr);
        try { this.connect(el, { range: 'voz' }); } catch (e) { /* sin Web Audio: el pulso de voz */ }
        this.setState('speaking');
        el.play()?.catch(finish);
      });
    }

    /** Cambia ajustes en vivo (mismas claves que las opciones, o preset). */
    update(opts = {}) {
      if (opts.preset) applyPreset(this.options, opts.preset);
      const { preset, state, ...rest } = opts;
      merge(this.options, rest);
      if (state) this.setState(state);
      if ('pixelRatio' in opts) this._measure();
      // El cristal solo cambia con el tema, los colores o sus propios ajustes: así update() sirve para animar
      // la escala, el tono o la velocidad en cada cuadro sin leer estilos
      if ('glass' in rest || 'theme' in rest || 'colors' in rest) this._glass();
      this._emit('update', { options: this.getSettings() });
      return this;
    }
    applyPreset(id) { applyPreset(this.options, id); this._emit('update', { options: this.getSettings() }); return this; }
    /** Los ajustes actuales, para guardarlos y volver a pasarlos a update(). */
    getSettings() { const s = clone(this.options); delete s.state; return s; }
    pause() { this.running = false; cancelAnimationFrame(this.raf); return this; }
    resume() { if (!this.running) { this.running = true; this._lastTs = 0; this.raf = requestAnimationFrame(this._frame); } return this; }
    /** Modo enfoque de la app: un vidrio empañado cubre la página y deja nítido un círculo alrededor del avatar.
     *  El círculo se agranda mientras habla («speaking»). focus(false) lo retira.
     *  Opciones: blur (px, 18), radius y speakingRadius (px; por defecto, según el tamaño del avatar), feather (px). */
    focus(on = true, { blur = 18, radius, speakingRadius, feather } = {}) {
      if (!on) {
        this._focus = null;
        if (this._frost) { const f = this._frost; f.classList.remove('is-on'); setTimeout(() => { if (!this._focus && f.isConnected && !f.classList.contains('is-on')) f.hidden = true; }, 700); }
        this._emit('focus', { on: false });
        return this;
      }
      if (!this._frost) {
        const f = document.createElement('div');
        f.className = 'eui-bismuto-frost'; f.setAttribute('aria-hidden', 'true');
        document.body.appendChild(f); this._frost = f;
      }
      this._frost.hidden = false;
      this._focus = { blur, radius, speakingRadius, feather };
      this._frostPlace();
      requestAnimationFrame(() => requestAnimationFrame(() => this._focus && this._frost.classList.add('is-on')));
      this._emit('focus', { on: true });
      return this;
    }
    _frostPlace() {
      const f = this._frost, fo = this._focus; if (!f || !fo) return;
      const r = this.root.getBoundingClientRect(), size = Math.min(r.width, r.height), speaking = this._vs() === 'speaking';
      const st = f.style;
      st.setProperty('--eui-bismuto-frost-x', (r.left + r.width / 2).toFixed(1) + 'px');
      st.setProperty('--eui-bismuto-frost-y', (r.top + r.height / 2).toFixed(1) + 'px');
      const clear = Math.round(speaking ? (fo.speakingRadius ?? size * 0.42) : (fo.radius ?? size * 0.17));
      if (clear !== this._frostClear) { this._frostClear = clear; st.setProperty('--eui-bismuto-clear', clear + 'px'); }
      st.setProperty('--eui-bismuto-feather', Math.round(fo.feather ?? size * 0.16) + 'px');
      st.setProperty('--eui-bismuto-frost-blur', fo.blur + 'px');
      f.classList.toggle('eui-bismuto-light', this._light());
      // En equipos lentos (el cristal ya pasó al canvas) el vidrio solo tiñe, sin desenfoque
      f.classList.toggle('is-lite', !!this._lite || (this.options.glass || {}).mode === 'canvas');
    }

    destroy() {
      this._thinkSweep(false);
      this.focus(false); this._frost?.remove(); this._frost = null;
      this.pause(); this.disconnect();
      this.ro ? this.ro.disconnect() : removeEventListener('resize', this.onResize);
      this.io?.disconnect(); this.mo.disconnect();
      darkScheme.removeEventListener?.('change', this.onTheme);
      removeEventListener('pointermove', this.onPointer); removeEventListener('touchmove', this.onPointer); removeEventListener('touchstart', this.onPointer);
      document.documentElement.removeEventListener('mouseleave', this.onLeaveDoc);
      this.root.removeEventListener('pointerleave', this.onLeaveEl);
      this.cv.remove(); this.mask.remove(); this.glass.remove(); this.edge.remove();
      this.root.classList.remove('eui-bismuto', 'eui-bismuto-light');
      this.root.style.maskImage = this.root.style.webkitMaskImage = '';
      if (this._ownRole) { this.root.removeAttribute('role'); this.root.removeAttribute('aria-label'); }
      this._listeners = {};
      delete this.root.__euiBismuto;
    }
    /** 'state', 'beat', 'signal', 'update'. También como eventos del DOM: eui-bismuto:state… */
    on(name, fn) { (this._listeners[name] ||= []).push(fn); return this; }
    off(name, fn) { const l = this._listeners[name]; if (l) this._listeners[name] = fn ? l.filter(x => x !== fn) : []; return this; }
    _emit(name, detail) {
      (this._listeners[name] || []).forEach(fn => { try { fn(detail); } catch (e) { console.error(e); } });
      if (name !== 'signal') this.root.dispatchEvent(new CustomEvent('eui-bismuto:' + name, { detail }));
    }
    _label() {
      if (this._ownRole || this._ownLabel || !this.root.hasAttribute('aria-label')) {
        this.root.setAttribute('aria-label', `Avatar de Bismuto, ${LABELS[this._state]}`); this._ownLabel = true;
      }
    }
  }

  const mount = (scope = document, options) => (scope.matches && scope.matches('[data-element-bismuto]') ? [scope] : Array.from(scope.querySelectorAll('[data-element-bismuto]'))).map(el => new Bismuto(el, options));
  const get = el => el && el.__euiBismuto;
  const create = (el, options) => { if (typeof el === 'string') el = document.querySelector(el); el.setAttribute('data-element-bismuto', ''); return new Bismuto(el, options); };
  const registerPreset = (id, p) => (PRESETS[id] = { name: p.name || id, sensitivity: clone(p.sensitivity || p) });
  window.ElementUI = window.ElementUI || {};
  window.ElementUI.Bismuto = { mount, get, create, registerPreset, presets: PRESETS, defaults: DEFAULTS, states: STATES, expressions: Object.keys(EXPRESSIONS), SignalAnalyzer, Bismuto };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mount());
  else mount();
})();
