/*!
 * ELEMENT UI · AVATARS / Mercurio
 * El avatar de metal líquido: un planeta de platino con gotas que lo orbitan, se alejan, se funden con él y
 * vuelven a separarse. Una gota sale hacia el cursor (o el dedo) y regresa al núcleo cuando lo pierde de vista.
 * Pintado plano, en tres tonos (sombra, cuerpo y brillo), sin degradados.
 * Estados generales (reposo, escucha, piensa, habla, música, error, dormido) y propios del metal líquido
 * (escribe, busca, carga con progreso, listo). Se enfría sin conexión, duerme como un charco y lleva rostro opcional.
 * Sin dependencias · MIT · ELEMENT SYSTEMS
 */
(() => {
  'use strict';
  if (window.ElementUI?.Mercurio) return;

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (dt, rate) => 1 - Math.exp(-dt * rate);
  const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const TAU = Math.PI * 2;
  const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const darkMQ = matchMedia('(prefers-color-scheme: dark)');

  /* ---------- Tonos: planos, tres capas y el color de los ojos ----------
   * body: el cuerpo · shade: la sombra del borde (abajo a la derecha) · light: el filo de brillo (arriba a la izquierda)
   * glint: el destello pequeño · eye: los ojos. Cada tono tiene su versión para fondo oscuro y para fondo claro. */
  const TONES = {
    mercurio: {   // platino con un reflejo celeste: el de fábrica
      dark:  { body: '#c6d6e4', shade: '#8399ae', light: '#eef4fa', glint: '#ffffff', eye: '#111a24' },
      light: { body: '#a9bfd2', shade: '#6d859c', light: '#dde8f2', glint: '#ffffff', eye: '#101822' },
    },
    plata: {      // la plata neutra de antes
      dark:  { body: '#c4c8d1', shade: '#878d9b', light: '#eef0f5', glint: '#ffffff', eye: '#17181e' },
      light: { body: '#a3a9b5', shade: '#6c7380', light: '#dde1e8', glint: '#ffffff', eye: '#15161b' },
    },
    naranja: {    // el del boceto: el naranja de la marca
      dark:  { body: '#ff7a01', shade: '#c95500', light: '#ffa448', glint: '#ffe0bf', eye: '#2a1404' },
      light: { body: '#ff7a01', shade: '#c95500', light: '#ffa448', glint: '#ffe0bf', eye: '#2a1404' },
    },
    oro: {
      dark:  { body: '#e6b54c', shade: '#ad8027', light: '#f6d98f', glint: '#fff7df', eye: '#271b07' },
      light: { body: '#dcaa3c', shade: '#a27620', light: '#f1d283', glint: '#fff5d8', eye: '#241905' },
    },
    cobalto: {
      dark:  { body: '#6383f2', shade: '#3c57c2', light: '#9bb1ff', glint: '#e9eeff', eye: '#0d1330' },
      light: { body: '#5677ea', shade: '#344fb6', light: '#92a9fb', glint: '#e6ecff', eye: '#0c122d' },
    },
  };
  const TONE_KEYS = Object.keys(TONES);
  const LAYER_KEYS = ['body', 'shade', 'light', 'glint', 'eye'];
  const ERR = [236, 92, 98], ASH = [128, 132, 140];

  // Colores: todo pasa a [r, g, b] para poder mezclar (error tiñe, sin conexión enfría a gris)
  let probe = null;
  const toRgb = c => {
    probe = probe || document.createElement('canvas').getContext('2d');
    probe.fillStyle = '#000'; probe.fillStyle = c; const h = probe.fillStyle;
    if (h[0] === '#') { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    const m = h.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [196, 200, 209];
  };
  const rgbHsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2; let h = 0, s = 0;
    if (M !== m) { const d = M - m; s = l > .5 ? d / (2 - M - m) : d / (M + m); h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
    return [h, s, l]; };
  const hslRgb = (h, s, l) => { s = clamp(s, 0, 1); l = clamp(l, 0, 1);
    const f = n => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
    return [f(0), f(8), f(4)]; };
  const mixRgb = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const css = c => `rgb(${clamp(c[0], 0, 255) | 0},${clamp(c[1], 0, 255) | 0},${clamp(c[2], 0, 255) | 0})`;
  // Un color cualquiera de CSS → un tono plano derivado (sombra más oscura, brillo más claro, ojos que contrasten)
  function deriveTone(color) {
    const [h, s, l] = rgbHsl(toRgb(color));
    const t = { body: hslRgb(h, s, l), shade: hslRgb(h, s * 1.05, l - .17), light: hslRgb(h, s * .95, l + .16 + (1 - l) * .05),
      glint: hslRgb(h, s * .5, Math.max(.94, l + .3)), eye: l > .5 ? hslRgb(h, s * .5, .1) : hslRgb(h, s * .2, .96) };
    return { dark: t, light: t };
  }
  const toneRgb = t => { const o = {}; for (const k of LAYER_KEYS) o[k] = Array.isArray(t[k]) ? t[k] : toRgb(t[k]); return o; };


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

  /* ---------- Metabolas: el campo de las gotas y su contorno ----------
   * Cada gota suma (1 − d²/R²)² dentro de su radio de influencia R = K·r; el contorno es donde el campo vale ISO
   * (que cae justo en r para una gota sola). Dos gotas se unen con un puente cuando se acercan, como el filtro «goo»
   * del boceto, pero de corto alcance y dibujado en el canvas, nítido a cualquier tamaño.
   * El acabado sale de capas: las mismas gotas corridas hacia una fuente de luz y más chicas. Cada capa tiene su propia
   * fuente, y cada gota la ve desde su lugar, así las luces y las sombras no se mueven juntas:
   *   key    la luz principal, puntual: cada gota la recibe desde un ángulo distinto
   *   fill   la luz de relleno, que se mueve por su cuenta (al pensar gira al revés que la principal)
   *   amb    el cielo: viene de arriba y se inclina un poco hacia la principal
   *   bounce el rebote: en cada gota viene del núcleo; en el núcleo, del relleno o de la gota que sigue al cursor */
  const K = 1.7, ISO = Math.pow(1 - 1 / (K * K), 2);
  // Cada capa: [fuente, corrimiento hacia ella (en radios; negativo: en contra), escala del radio]. La primera es el cuerpo.
  const FINISHES = {
    // mate: poco contraste; el cielo ilumina el cuerpo y la principal deja un brillo amplio y suave
    mate:        { layers: [['key', 0, 1], ['amb', .22, 1], ['key', .3, .8]] },
    // pulido (espejo): refleja su entorno como una bola cromada. De abajo hacia arriba: el suelo, que se aclara hacia el
    // borde; una franja oscura bajo el horizonte; el horizonte nítido y curvo; el cielo en tres escalones hacia la luz;
    // un destello fino. El borde que mira al núcleo (o a la gota del cursor) se aclara con su reflejo.
    pulido:      { layers: [['key', 0, 1], ['bounce', -.1, .99], ['amb', .14, .9], ['amb', -1.3, 1], ['amb', -.97, 1], ['key', .42, .64], ['key', .6, .36], ['key', .76, .1]] },
    // granulado: el mate con un grano fino (arenado): puntos claros del lado de la luz y oscuros del de la sombra
    granulado:   { layers: [['key', 0, 1], ['amb', .22, 1], ['key', .3, .8]] },
    // perforado: chapa satinada con una malla hexagonal de agujeros diminutos; el canto de cada agujero sigue a la luz
    perforado:   { layers: [['key', 0, 1], ['amb', .2, 1], ['key', .34, .72], ['bounce', -.08, .99]] },
  };
  const FINISH_KEYS = Object.keys(FINISHES);

  // Cada gota suma a todas las capas; las marcadas «flat» (las ondas del borde con música) solo deforman el contorno y las
  // capas grandes, no los brillos chicos: así la superficie ondula como una sola pieza, sin un reflejo en cada onda.
  function sampleFields(grid, balls, layers, dirOf) {
    const { nx, ny, cell } = grid, nl = layers.length, N = nx * ny;
    if (!grid.F || grid.F.length !== nl || grid.F[0].length !== N) grid.F = layers.map(() => new Float32Array(N));
    const F = grid.F, n = balls.length, ST = 6 + nl * 3, small = layers.map(([, , sc]) => sc < .9);
    const B = grid.B && grid.B.length >= n * ST ? grid.B : (grid.B = new Float32Array(n * ST));
    let m = 0;
    for (let k = 0; k < n; k++) {
      const b = balls[k]; if (!(b.r > .5)) continue;
      const o = m++ * ST, sx = b.sx || 1, sy = b.sy || 1, R2 = K * K * b.r * b.r;
      B[o] = b.x; B[o + 1] = b.y; B[o + 2] = 1 / (R2 * sx * sx); B[o + 3] = 1 / (R2 * sy * sy);
      B[o + 4] = K * b.r * Math.max(sx, sy) * 1.4;   // caja de influencia: lejos de ella la gota no cuenta
      B[o + 5] = b.flat ? 1 : 0;
      for (let l = 0; l < nl; l++) {
        // las ondas se desplazan con la luz del núcleo (no con la suya): así se sombrean como parte del mismo cuerpo
        const [src, sh, sc] = layers[l], q = o + 6 + l * 3, d = sh ? dirOf(b.flat ? 0 : k, src) : [0, 0], rr = b.r;
        B[q] = b.x + d[0] * rr * sh; B[q + 1] = b.y + d[1] * rr * sh; B[q + 2] = 1 / (sc * sc);
      }
    }
    for (let j = 0; j < ny; j++) {
      const y = j * cell, edgeY = j === 0 || j === ny - 1;
      for (let i = 0; i < nx; i++) {
        const idx = j * nx + i;
        for (let l = 0; l < nl; l++) F[l][idx] = 0;
        if (edgeY || i === 0 || i === nx - 1) continue;   // borde en cero: los contornos siempre cierran
        const x = i * cell;
        for (let k = 0; k < m; k++) {
          const o = k * ST, reach = B[o + 4];
          if (Math.abs(x - B[o]) > reach || Math.abs(y - B[o + 1]) > reach) continue;
          const ex = B[o + 2], ey = B[o + 3], flat = B[o + 5];
          for (let l = 0; l < nl; l++) {
            if (flat && small[l]) continue;
            const q0 = o + 6 + l * 3, dx = x - B[q0], dy = y - B[q0 + 1];
            let q = (dx * dx * ex + dy * dy * ey) * B[q0 + 2];
            if (q < 1) { q = 1 - q; F[l][idx] += q * q; }
          }
        }
      }
    }
  }

  /* ---------- Granulado y perforado: texturas como patrones de canvas (una baldosa que se repite) ----------
   * Se generan una vez (o cuando cambia el tamaño, el color o la luz) y se pintan con un solo fill: no cuestan por cuadro. */
  function grainTiles(dpr) {
    const n = Math.round(128 * dpr), mk = () => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
    let z = 12345; const rnd = () => (z = (z * 9301 + 49297) % 233280) / 233280;
    const out = [mk(), mk()];
    out.forEach((c, k) => {
      const g = c.getContext('2d');
      for (let i = 0; i < 1100; i++) {
        const r = (.45 + rnd() * .7) * dpr;
        g.fillStyle = k ? `rgba(255,255,255,${(.12 + rnd() * .3).toFixed(3)})` : `rgba(0,0,0,${(.1 + rnd() * .26).toFixed(3)})`;
        // cada punto se repite en los bordes para que la baldosa no tenga costuras
        const x = rnd() * n, y = rnd() * n;
        for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }
      }
    });
    return out;
  }
  function perfTile(pitch, ang, hole, edge) {
    const w = Math.max(4, Math.round(pitch)), h = Math.round(w * Math.sqrt(3)), c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d'), r = w * .24, lx = Math.cos(ang), ly = Math.sin(ang);
    for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h], [w / 2, h / 2]]) {
      // el canto: un círculo claro y, encima, el agujero corrido hacia la luz (queda una media luna del lado contrario)
      g.fillStyle = edge; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      g.fillStyle = hole; g.beginPath(); g.arc(x + lx * r * .32, y + ly * r * .32, r * .92, 0, TAU); g.fill();
    }
    return c;
  }

  // Cuadrados en marcha → lazos cerrados de puntos [x0, y0, x1, y1, ...]
  function contours(grid, F, iso) {
    const { nx, ny, cell } = grid, nE = nx * ny * 2;
    if (!grid.adj || grid.adj.length !== nE * 2) { grid.adj = new Int32Array(nE * 2); grid.pts = new Float32Array(nE * 2); grid.seen = new Uint8Array(nE); grid.dirty = null; }
    const adj = grid.adj, pts = grid.pts, seen = grid.seen;
    if (!grid.dirty) { adj.fill(-1); seen.fill(0); grid.dirty = []; }
    else { for (const e of grid.dirty) { adj[e * 2] = adj[e * 2 + 1] = -1; seen[e] = 0; } }
    const used = grid.dirty; used.length = 0;
    const H = (i, j) => 2 * (j * nx + i), V = (i, j) => 2 * (j * nx + i) + 1;
    const point = (e, i, j) => {
      if (seen[e]) return; seen[e] = 1; used.push(e);
      let a, b, x0, y0, x1, y1;
      if (e & 1) { a = F[j * nx + i]; b = F[(j + 1) * nx + i]; x0 = x1 = i * cell; y0 = j * cell; y1 = y0 + cell; }
      else { a = F[j * nx + i]; b = F[j * nx + i + 1]; y0 = y1 = j * cell; x0 = i * cell; x1 = x0 + cell; }
      const t = clamp((iso - a) / (b - a || 1e-6), 0, 1);
      pts[e * 2] = x0 + (x1 - x0) * t; pts[e * 2 + 1] = y0 + (y1 - y0) * t;
    };
    const link = (p, q) => { if (adj[p * 2] < 0) adj[p * 2] = q; else adj[p * 2 + 1] = q; if (adj[q * 2] < 0) adj[q * 2] = p; else adj[q * 2 + 1] = p; };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = F[j * nx + i], b = F[j * nx + i + 1], c = F[(j + 1) * nx + i + 1], d = F[(j + 1) * nx + i];
      const k = (a >= iso ? 8 : 0) | (b >= iso ? 4 : 0) | (c >= iso ? 2 : 0) | (d >= iso ? 1 : 0);
      if (k === 0 || k === 15) continue;
      const T = H(i, j), R = V(i + 1, j), Bo = H(i, j + 1), L = V(i, j);
      const P = (e, ii, jj) => { point(e, ii, jj); return e; };
      const t = () => P(T, i, j), r = () => P(R, i + 1, j), bo = () => P(Bo, i, j + 1), l = () => P(L, i, j);
      switch (k) {
        case 1: case 14: link(l(), bo()); break;
        case 2: case 13: link(bo(), r()); break;
        case 3: case 12: link(l(), r()); break;
        case 4: case 11: link(t(), r()); break;
        case 6: case 9:  link(t(), bo()); break;
        case 7: case 8:  link(l(), t()); break;
        case 5: case 10: {   // silla de montar: decide el centro
          const mid = (a + b + c + d) / 4 >= iso;
          if ((k === 5) === mid) { link(l(), t()); link(bo(), r()); } else { link(l(), bo()); link(t(), r()); }
          break;
        }
      }
    }
    // recorrer los lazos
    const loops = [];
    for (const s of used) {
      if (seen[s] !== 1) continue;
      const loop = []; let prev = -1, cur = s, guard = 0;
      while (cur >= 0 && seen[cur] === 1 && guard++ < 100000) {
        seen[cur] = 2; loop.push(pts[cur * 2], pts[cur * 2 + 1]);
        const n0 = adj[cur * 2], n1 = adj[cur * 2 + 1];
        const next = n0 !== prev && seen[n0] === 1 ? n0 : n1 !== prev && seen[n1] === 1 ? n1 : -1;
        prev = cur; cur = next;
      }
      if (loop.length >= 6) loops.push(loop);
    }
    return loops;
  }

  // Un lazo como curva suave: cuadráticas por los puntos medios
  function tracePaths(g, sets) { g.beginPath(); for (const loops of sets) addLoops(g, loops); }
  function tracePath(g, loops) { g.beginPath(); addLoops(g, loops); }
  function addLoops(g, loops, dx = 0, dy = 0) {
    for (const p of loops) {
      const n = p.length / 2;
      const mx = (p[0] + p[2]) / 2 + dx, my = (p[1] + p[3]) / 2 + dy;
      g.moveTo(mx, my);
      for (let k = 1; k <= n; k++) {
        const a = k % n, b = (k + 1) % n;
        g.quadraticCurveTo(p[a * 2] + dx, p[a * 2 + 1] + dy, (p[a * 2] + p[b * 2]) / 2 + dx, (p[a * 2 + 1] + p[b * 2 + 1]) / 2 + dy);
      }
      g.closePath();
    }
  }


  /* ---------- Audio: micrófono, un <audio>/<video>, un MediaStream o un AudioNode ---------- */
  let sharedAC = null;
  const mediaNodes = new WeakMap();
  const audioCtx = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('ElementUI.Mercurio: este navegador no tiene Web Audio.');
    if (!sharedAC || sharedAC.state === 'closed') sharedAC = new AC();
    if (sharedAC.state === 'suspended') sharedAC.resume().catch(() => {});
    return sharedAC;
  };

  /* ---------- Estados ----------
   * Generales (como Bismuto y Xenón): idle, listening, thinking, speaking, music, error, off.
   * Propios del metal líquido: writing (tres gotas bajo el núcleo, como «escribiendo…»), searching (gotas que salen a
   * explorar de una en una y vuelven), loading (cada parte del progreso es una gota que el núcleo absorbe) y success
   * (todo se junta, salpica y sonríe). */
  const STATES = ['idle', 'listening', 'thinking', 'speaking', 'music', 'writing', 'searching', 'loading', 'success', 'error', 'off'];
  const LABELS = { idle: 'en reposo', listening: 'escuchando', thinking: 'pensando', speaking: 'hablando', music: 'siguiendo la música',
    writing: 'escribiendo', searching: 'buscando', loading: 'cargando', success: 'listo', error: 'error', off: 'dormido' };
  // spin: velocidad de órbita · reach: qué tan lejos van · pulse: cuánto entran y salen · ring: anillo · core: tamaño del núcleo
  // squash: charco · gather: absorbe las gotas · write/search/music/load/err: peso de cada coreografía
  const P0 = { spin: 1, reach: 1, pulse: 1, ring: 0, core: 1, squash: 0, gather: 0, write: 0, search: 0, music: 0, load: 0, err: 0 };
  const TARGET = {
    idle:      {},
    listening: { spin: .55, reach: .9, pulse: .45, core: 1.04 },
    thinking:  { spin: 2.6, reach: .95, pulse: .25, ring: 1, core: .97 },
    speaking:  { spin: 1.1, reach: .92, pulse: .55, core: 1.02 },
    music:     { spin: .4, pulse: .2, music: 1 },
    writing:   { spin: .5, pulse: .3, write: 1 },
    searching: { spin: .3, pulse: .2, search: 1 },
    loading:   { spin: .3, pulse: .15, load: 1 },
    success:   { spin: .7, reach: .74, pulse: .3, core: 1.06 },
    error:     { spin: .45, reach: 1.04, pulse: .5, err: 1 },
    off:       { spin: .12, reach: .55, pulse: .12, core: .95, squash: 1, gather: 1 },
  };
  for (const k in TARGET) TARGET[k] = Object.assign({}, P0, TARGET[k]);

  /* Sensibilidad del ecualizador (estado music), según el audio. Son ajustes finos sobre la misma detección (que ya se
   * adapta sola al volumen): low/mid/high pesan graves, medios y agudos (0.8–1.2); beat: umbral del golpe fuerte;
   * smooth: suavidad (más: más fluido). Ninguno amplifica la entrada: así nunca queda pegado al máximo ni al mínimo. */
  const SENS_PRESETS = {
    auto:   { low: 1,   mid: 1,   high: 1,   beat: .12, smooth: 1 },
    musica: { low: 1,   mid: 1,   high: 1,   beat: .12, smooth: 1 },
    voz:    { low: .8,  mid: 1.2, high: .9,  beat: .1,  smooth: 1.1 },   // voces, podcasts, asistentes
    graves: { low: 1.2, mid: .9,  high: .85, beat: .14, smooth: .95 },  // electrónica, reguetón, hip-hop
    suave:  { low: .95, mid: 1.1, high: 1.1, beat: .1,  smooth: 1.2 },  // acústica, piano, lo-fi
    fuerte: { low: 1,   mid: 1,   high: .9,  beat: .15, smooth: 1 },    // rock, metal, mucho volumen
  };
  const SENS_KEYS = Object.keys(SENS_PRESETS);
  const DEFAULTS = { state: 'idle', theme: 'auto', tone: 'mercurio', drops: 8, pointer: 'window', speed: 1, face: true, faceOpacity: .9,
    paused: false, progress: null, sleep: 0, intro: true, light: 'auto', finish: 'pulido', intensity: 1, blend: .6, sensitivity: 'auto' };
  const BASE_LIGHT = Math.atan2(-.84, -.55);   // arriba a la izquierda (en radianes de pantalla)
  const angDiff = (a, b) => ((b - a) % TAU + TAU * 1.5) % TAU - Math.PI;

  class Mercurio {
    constructor(root, options) {
      if (root.__euiMercurio) { if (options) root.__euiMercurio.update(options); return root.__euiMercurio; }
      this.root = root; root.__euiMercurio = this;
      root.classList.add('eui-mercurio');
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'eui-mercurio-canvas'; this.canvas.setAttribute('role', 'img');
      this.live = document.createElement('div');
      this.live.className = 'eui-mercurio-live'; this.live.setAttribute('aria-live', 'polite');
      root.append(this.canvas, this.live);
      this.g = this.canvas.getContext('2d');
      this.options = Object.assign({}, DEFAULTS);
      this._listeners = {};
      this._state = 'idle';
      this._p = Object.assign({}, P0);
      this._t = 0; this._intro = 0; this._jig = { x: 0, v: 0 }; this._shock = 0;
      this._ptr = { on: false, x: 0, y: 0, down: false, inside: false };
      this._cur = { x: 0, y: 0, r: 0 };
      this._light = BASE_LIGHT; this._L = [Math.cos(BASE_LIGHT), Math.sin(BASE_LIGHT)];
      this._voice = null; this._level = 0; this._beat = 0; this._avg = 0; this._lastKick = 0;
      this._bands = new Float32Array(16); this._peak = .3;
      this._audio = null;
      this._sleeping = false; this._sleepA = 0; this._offline = false; this._freeze = 0; this._quiet = 0;
      this._face = createFace();
      this._grid = null;
      this._visible = true;
      this._reduced = reducedMQ.matches;
      this._buildDrops(this.options.drops);
      this.update(Object.assign(readAttrs(root), options || {}));
      this._bind();
      this._resize();
      this._applyTheme();
      this._label();
      this._last = performance.now();
      this._raf = requestAnimationFrame(t => this._loop(t));
    }

    /* ---------- gotas ---------- */
    _buildDrops(n) {
      // Valores del boceto, en unidades del radio del avatar (S): núcleo 0.43, gotas de 0.067 a 0.183, órbita 0.5–0.6 ± 0.22
      const old = this._drops || [];
      this._drops = Array.from({ length: n }, (_, i) => old[i] || {
        angle: Math.random() * TAU, orbit: .24 + Math.random() * .9, base: .5 + Math.random() * .1,
        pulseSpeed: .6 + Math.random() * .6, pulseOffset: Math.random() * TAU, size: .067 + Math.random() * .116,
        kick: 0, kv: 0, x: 0, y: 0, r: 0,
      });
    }

    /* ---------- eventos del puntero y del sistema ---------- */
    _bind() {
      const root = this.root;
      this._onMove = e => {
        const mode = this.options.pointer; if (!mode) return;
        const r = this.canvas.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (mode === 'element' && !inside && !this._ptr.down) { this._ptr.on = false; return; }
        this._ptr.on = true; this._ptr.fx = (e.clientX - r.left) / (r.width || 1); this._ptr.fy = (e.clientY - r.top) / (r.height || 1); this._ptr.inside = inside;
        if (inside) this._quiet = 0;
      };
      this._onOut = e => { if (!e.relatedTarget) this._ptr.on = false; };
      this._onLeave = () => { if (this.options.pointer === 'element') this._ptr.on = false; };
      this._onDown = e => { this._ptr.down = true; this._onMove(e); };
      this._onUp = e => { if (this._ptr.down && e.pointerType !== 'mouse') this._ptr.on = false; this._ptr.down = false; };
      this._onClick = () => {
        if (this._sleeping) { this.wake(); return; }
        this.pulse(); if (this.options.face) this._face.express('sorpresa', 700); this._emit('tap', {});
      };
      addEventListener('pointermove', this._onMove, { passive: true });
      addEventListener('pointerout', this._onOut);
      root.addEventListener('pointerleave', this._onLeave);
      root.addEventListener('pointerdown', this._onDown);
      addEventListener('pointerup', this._onUp);
      addEventListener('pointercancel', this._onUp);
      root.addEventListener('click', this._onClick);
      this._ro = new ResizeObserver(() => this._resize()); this._ro.observe(this.canvas);
      this._themeMO = new MutationObserver(() => this._applyTheme());
      this._themeMO.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      this._onScheme = () => this._applyTheme(); darkMQ.addEventListener?.('change', this._onScheme);
      this._onReduced = () => { this._reduced = reducedMQ.matches; }; reducedMQ.addEventListener?.('change', this._onReduced);
      this._io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { this._visible = es.some(e => e.isIntersecting); }, { rootMargin: '120px' }) : null;
      this._io?.observe(root);
      this._mo = new MutationObserver(ms => this.update(readAttrs(root, [...new Set(ms.map(m => m.attributeName.replace('data-mercurio-', '')))])));
      this._mo.observe(root, { attributes: true, attributeFilter: ATTRS.map(a => 'data-mercurio-' + a) });
    }

    _resize() {
      // tamaño de maquetación (clientWidth): no le afecta un transform del contenedor (escala, giro 3D)
      const dpr = Math.min(2, devicePixelRatio || 1);
      const W = Math.max(1, Math.round(this.canvas.clientWidth * dpr)), H = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
      if (W === this.W && H === this.H) return;
      this.W = this.canvas.width = W; this.H = this.canvas.height = H; this.dpr = dpr;
      // la rejilla del campo: celdas de unos 3.5 px (más finas en avatares pequeños; máximo 132 por lado)
      const S = Math.min(W, H);
      const cell = Math.max(S / 132, Math.min(3.5 * dpr, S / 48));
      const nx = Math.ceil(W / cell) + 1, ny = Math.ceil(H / cell) + 1, N = nx * ny;
      this._grid = { nx, ny, cell, F: null };
    }

    _applyTheme() {
      const o = this.options;
      const page = this.root.closest('[data-theme]')?.dataset.theme;
      const mode = o.theme === 'dark' || o.theme === 'light' ? o.theme : (page === 'dark' || page === 'light') ? page : (darkMQ.matches ? 'dark' : 'light');
      this._mode = mode;
      let tone = o.tone;
      const cssColor = getComputedStyle(this.root).getPropertyValue('--eui-mercurio-color').trim();
      if (!this._toneSet && cssColor && cssColor !== 'auto') tone = cssColor;
      const set = TONES[tone] || (tone ? deriveTone(tone) : TONES.mercurio);
      this._tone = toneRgb(set[mode] || set.dark);
    }

    _label() {
      const name = this.root.getAttribute('data-mercurio-label') || 'Mercurio';
      const st = this._offline ? 'sin conexión' : this._sleeping ? 'dormido' : LABELS[this._state] + (this._state === 'loading' && this.options.progress != null ? ` ${Math.round(this.options.progress)} %` : '');
      if (!this.root.hasAttribute('aria-label')) this.canvas.setAttribute('aria-label', `${name}: ${st}`);
      this.root.dataset.mercurioState = this._state;
    }
    _announce(text) { this.live.textContent = ''; setTimeout(() => { this.live.textContent = text; }, 40); }
    _emit(name, detail) {
      (this._listeners[name] || []).forEach(fn => { try { fn(detail); } catch (e) { console.error(e); } });
      this.root.dispatchEvent(new CustomEvent('eui-mercurio:' + name, { detail }));
    }

    /* ---------- audio ---------- */
    _readAudio(dt) {
      const a = this._audio, n = this._drops.length || 1, bands = this._bands;
      let lvl = 0;
      if (a) {
        a.an.getFloatTimeDomainData(a.buf);
        let s = 0; for (let i = 0; i < a.buf.length; i++) s += a.buf[i] * a.buf[i];
        lvl = clamp((20 * Math.log10(Math.sqrt(s / a.buf.length) + 1e-6) + 52) / 40, 0, 1);   // de −52 dB a −12 dB
        // bandas logarítmicas de 60 Hz a 9 kHz, una por gota (para «música»)
        a.an.getByteFrequencyData(a.freq);
        const hz = a.an.context.sampleRate / a.an.fftSize, nb = Math.min(16, n);
        let top = 0;
        for (let k = 0; k < nb; k++) {
          const lo = Math.max(1, Math.round(60 * Math.pow(150, k / nb) / hz)), hi = Math.max(lo + 1, Math.round(60 * Math.pow(150, (k + 1) / nb) / hz));
          let m = 0; for (let i = lo; i < hi && i < a.freq.length; i++) m = Math.max(m, a.freq[i]);
          const v = m / 255; top = Math.max(top, v);
          bands[k] = mix(bands[k], v, ease(dt, v > bands[k] ? 24 : 7));
        }
        this._peak = Math.max(.25, mix(this._peak, top, ease(dt, top > this._peak ? 8 : .6)));
      } else {
        const t = this._t;
        for (let k = 0; k < 16; k++) bands[k] = mix(bands[k], (.3 + .28 * Math.sin(t * (2.1 + k * .63) + k * 1.7) * Math.sin(t * .9 + k)) + this._beat * .35, ease(dt, 8));
        this._peak = .6;
      }
      if (this._voice != null) lvl = this._voice;
      else if (!a && (this._state === 'speaking' || this._state === 'music')) {
        // sin audio que analizar: un pulso de voz con sílabas (o un ritmo, en música)
        const t = this._t;
        lvl = this._state === 'music' ? clamp(.35 + .4 * Math.pow(Math.max(0, Math.sin(t * 7.3)), 6), 0, 1)
          : clamp(.42 + .3 * Math.sin(t * 9.3) * Math.sin(t * 3.1) + .18 * Math.sin(t * 17.2 + 1), 0, 1) * (.75 + .25 * Math.sin(t * .7));
      }
      this._level = mix(this._level, lvl, ease(dt, lvl > this._level ? 22 : 8));
      // golpe: la energía sube rápido sobre su media (una sílaba o un golpe de batería)
      this._avg = mix(this._avg, this._level, ease(dt, 2.2));
      this._beat = Math.max(0, this._beat - dt * 3.5);
      const beatTh = (SENS_PRESETS[this.options.sensitivity] || SENS_PRESETS.auto).beat;
      if (this._level - this._avg > beatTh && this._t - this._lastKick > .16) {
        this._lastKick = this._t; const k = clamp((this._level - this._avg) * 3, .25, 1); this._beat = Math.max(this._beat, k);
        if (this._state === 'music') this._splash(k);
        else if (this._state !== 'writing' && this._state !== 'loading') this._kickDrops(k * (this._state === 'speaking' ? .35 : .5));
        this._emit('beat', { strength: +k.toFixed(3) });
      }
    }
    // Música: un golpe lanza una o varias gotas desde la parte de arriba del núcleo; caen con gravedad y se funden de nuevo
    _splash(k) {
      const free = this._drops.filter(d => !d.jump), n = Math.min(free.length, k > .7 ? 1 + Math.round((k - .7) * 3) : 0);
      for (let i = 0; i < n; i++) {
        const d = free.splice(Math.floor(Math.random() * free.length), 1)[0];
        const a = -Math.PI / 2 + (Math.random() * 2 - 1) * 1.05;   // del lado de arriba, abriéndose hacia los costados
        d.jump = { a, t: 0, vx: Math.cos(a) * (.45 + Math.random() * .5), vy: -(1.05 + k * .9 + Math.random() * .35), x: 0, y: 0 };
      }
      this._jig.v += k * 1.6 * (this._reduced ? .4 : 1);   // el núcleo apenas se aplasta: el golpe se va en olas
    }
    _kickDrops(amount) {
      if (this._reduced) amount *= .4;
      for (const d of this._drops) d.kv += amount * (.5 + Math.random() * .8);
      this._jig.v += amount * 2.2;
    }

    /* ---------- un cuadro ---------- */
    _loop(now) {
      this._raf = requestAnimationFrame(t => this._loop(t));
      let dt = Math.min(.05, (now - this._last) / 1000); this._last = now;
      if (this.options.paused || !this._visible || !this._grid) return;
      // dormirse solo: sin nadie cerca, sin audio y en reposo
      const o = this.options;
      if (o.sleep > 0 && !this._sleeping && this._state === 'idle' && !this._audio) { this._quiet += dt; if (this._quiet > o.sleep) this.sleep(); }
      // sin conexión el metal se enfría y casi se detiene
      this._freeze = mix(this._freeze, this._offline ? 1 : 0, ease(dt, 2));
      dt *= (o.speed || 1) * (this._reduced ? .5 : 1) * (1 - .94 * this._freeze);
      this._t += dt;
      this._step(dt);
      this._draw(dt);
    }

    _step(dt) {
      const p = this._p;
      this._sleepA = mix(this._sleepA, this._sleeping ? 1 : 0, ease(dt, 2.5));
      const T = TARGET[this._state], Z = TARGET.off, sa = this._sleepA;
      for (const k in P0) p[k] = mix(p[k], mix(T[k], Z[k], sa), ease(dt, k === 'ring' || k === 'load' ? 2.4 : 3));
      this._intro = Math.min(1, this._intro + dt / 1.1);
      this._readAudio(dt);
      const J = this._jig; J.v += (-120 * J.x - 7 * J.v) * dt; J.x += J.v * dt;   // el núcleo tiembla como una gota
      this._shock = Math.max(0, this._shock - dt * 1.6);

      const W = this.W, H = this.H, S = Math.min(W, H) / 2 * .94, cx = W / 2, cy = H / 2, t = this._t;
      const lvl = this._level, introE = 1 - Math.pow(1 - this._intro, 3), rc = .43 * S;
      const n = this._drops.length, ringA = t * 1.25;
      const prog = this.options.progress == null ? null : clamp(this.options.progress / 100, 0, 1);
      let far = null, farD = 0;
      for (let i = 0; i < n; i++) {
        const d = this._drops[i];
        d.kv += (-30 * d.kick - 5.5 * d.kv) * dt; d.kick += d.kv * dt;   // muelle: un empujón la saca y vuelve
        d.angle += d.orbit * p.spin * dt;
        if (p.ring > .01) {   // pensando: se reparten en un anillo que gira junto
          d.angle += angDiff(d.angle, ringA + i * TAU / n) * ease(dt, 4 * p.ring);
        }
        // 1) la órbita del boceto
        const pulse = Math.sin(t * d.pulseSpeed + d.pulseOffset) * .217 * p.pulse;
        let rad = (mix(d.base, .62, p.ring) * p.reach + pulse) * S + lvl * (this._state === 'listening' ? .1 : .16) * S;
        let size = d.size * S * mix(1, .8, p.ring) * mix(1, .7, p.gather);
        let x = cx + Math.cos(d.angle) * rad, y = cy + Math.sin(d.angle) * rad * mix(1, .55, p.squash) + p.squash * S * .1 + p.err * S * .09;
        // 2) las coreografías de cada estado, mezcladas por su peso
        let wsum = 0, ax = 0, ay = 0, as = 0;
        const add = (w, px, py, ps) => { if (w < .002) return; wsum += w; ax += w * px; ay += w * py; as += w * ps; };
        if (p.write > .002) {   // escribiendo: tres gotas bajo el núcleo que suben por turnos y tocan el borde
          if (i < 3) { const b = Math.pow(Math.max(0, Math.sin(t * 6.5 - i * .95)), 1.5); add(p.write, cx + (i - 1) * rc * .58, cy + rc * 1.32 - rc * .3 * b, S * .072); }
          else add(p.write, cx, cy, S * .05);
        }
        if (p.search > .002) {  // buscando: de una en una salen hasta el borde y vuelven
          const a = t * .35 + i * TAU / n, f = (t * .55 + i / n) % 1, out = Math.pow(Math.sin(Math.PI * clamp(f / .4, 0, 1)), 2);
          const sz = d.size * S * .85, r2 = rc * .78 + out * (S * .97 - rc * .78 - sz);
          add(p.search, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, sz);
          if (out > farD) { farD = out; far = [Math.cos(a), Math.sin(a)]; }
        }
        if (p.music > .002) {   // música: las gotas saltan en arco con los golpes y vuelven a fundirse con el núcleo
          const J = d.jump;
          if (J) {
            J.t += dt; J.vy += 2.6 * dt; J.x += J.vx * dt; J.y += J.vy * dt;   // en radios del avatar por segundo; gravedad 2.6
            const sx = cx + (Math.cos(J.a) * rc * .7) + J.x * S, sy = cy + (Math.sin(J.a) * rc * .7) + J.y * S;
            const sz = d.size * S * .78;
            add(p.music, clamp(sx, sz, this.W - sz), Math.max(sz, sy), sz);
            if (J.t > .2 && J.vy > 0 && Math.hypot(sx - cx, sy - cy) < rc * .75) d.jump = null;   // volvió al núcleo
            else if (J.t > 3) d.jump = null;
          } else {
            add(p.music, cx, cy, S * .012);   // fundida dentro del núcleo: sin burbujas a la vista
          }
        } else if (d.jump) d.jump = null;
        if (p.load > .002) {    // cargando: el núcleo absorbe una gota por cada parte del progreso
          const a = i * TAU / n + t * .35, r2 = .64 * S, ox = cx + Math.cos(a) * r2, oy = cy + Math.sin(a) * r2;
          let inA;
          if (prog == null) { const f = (t * .45 + i / n) % 1; inA = Math.pow(Math.sin(Math.PI * clamp(f / .5, 0, 1)), 2); }
          else { const done = prog * n; inA = i < Math.floor(done) ? 1 : i === Math.floor(done) ? smooth(done - i) : 0; }
          const sz = S * .085;
          add(p.load, mix(ox, cx, inA), mix(oy, cy, inA), mix(sz, S * .05, inA));
        }
        if (wsum > 0) { const w = Math.min(1, wsum); x = mix(x, ax / wsum, w); y = mix(y, ay / wsum, w); size = mix(size, as / wsum, w); }
        // 3) el salpicón empuja hacia fuera desde el núcleo; la entrada sale del centro
        const dx = x - cx, dy = y - cy, dl = Math.hypot(dx, dy) || 1;
        x += dx / dl * d.kick * S; y += dy / dl * d.kick * S;
        d.x = mix(cx, x, introE); d.y = mix(cy, y, introE); d.r = size * mix(.4, 1, introE);
      }
      this._far = far;
      // la gota que sigue al cursor (o al dedo)
      const C = this._cur, dpr = this.dpr;
      let tx = cx, ty = cy; const tr = .167 * S;
      if (this._ptr.on && this._state !== 'off' && !this._sleeping && !this._offline) {
        // en proporción a la caja en pantalla: así coincide aunque el avatar esté escalado con CSS (transform)
        const px = this._ptr.fx * this.W, py = this._ptr.fy * this.H;
        const dx = px - cx, dy = py - cy, dist = Math.hypot(dx, dy) || 1, max = Math.min(this.W, this.H) / 2 - tr * .8;
        if (this._ptr.inside) {   // encima del avatar: justo bajo el cursor (solo no se sale de la caja)
          const e = tr * .8; tx = clamp(px, e, this.W - e); ty = clamp(py, e, this.H - e);
        } else {
          let m = Math.min(dist, max);
          if (this.options.pointer === 'window') m = max * clamp(1 - Math.max(0, dist - S) / (S * 3), 0, 1);   // lejos: vuelve al núcleo
          tx = cx + dx / dist * m; ty = cy + dy / dist * m;
        }
      }
      const follow = this._ptr.on && this._ptr.inside ? 26 : 9.5;   // encima del avatar va pegada al cursor
      C.x = C.x ? mix(C.x, tx, ease(dt, follow)) : cx; C.y = C.y ? mix(C.y, ty, ease(dt, follow)) : cy;
      C.r = mix(C.r || 0, tr * mix(.4, 1, introE), ease(dt, 6));
      this._S = S;
      this._stepLight(dt, cx, cy, rc);
    }

    /* ---------- Las luces se mueven, cada una a su manera ----------
     * No giran alrededor del núcleo como manecillas: son fuentes en el espacio que se desplazan.
     *   key  la principal: recorre un camino propio (de lado a lado, arriba y abajo) y se acerca y aleja de la pantalla.
     *        Cuando pasa por delante, el brillo de cada gota va hacia su centro; cuando se va al costado, hacia el borde.
     *        Si una gota sale a buscar el cursor, la luz viene desde allí, como una lámpara. Al pensar da vueltas con el
     *        anillo y al buscar sigue a la gota que explora; con música salta y con un error tiembla.
     *   fill el relleno: otro camino, más lento y del otro lado; al pensar gira al revés.
     *   amb  el cielo: se inclina, así que el horizonte de los reflejos sube y baja y se ladea.
     * Cada gota recibe cada luz desde su lugar (son puntuales): la dirección es 3D y solo su parte en pantalla corre la capa.
     * data-mercurio-light="fixed" las deja quietas. */
    _stepLight(dt, cx, cy, rc) {
      const o = this.options.light, t = this._t, st = this._state, S = this._S;
      const C = this._cur, cdx = C.x - cx, cdy = C.y - cy, far = Math.hypot(cdx, cdy);
      let K, F, A, rate = 2;
      if (o === 'fixed' || typeof o === 'number') {
        const ang = o === 'fixed' ? BASE_LIGHT : (a => Math.atan2(-Math.cos(a), Math.sin(a)))(o * Math.PI / 180);
        K = [cx + Math.cos(ang) * S * 1.5, cy + Math.sin(ang) * S * 1.5, S * .9];
        F = [cx - Math.cos(ang) * S * 1.3, cy - Math.sin(ang) * S * 1.1, S * .5];
        A = [0, -1, .25];
      } else {
        // caminos propios (curvas de Lissajous): se desplazan por el espacio, no solo cambian de ángulo
        K = [cx + S * (-.55 + .95 * Math.sin(t * .23) + .35 * Math.sin(t * .61 + 1)),
             cy + S * (-1.05 + .55 * Math.sin(t * .31 + 2) + .2 * Math.sin(t * .83)),
             S * (.75 + .6 * Math.sin(t * .19 + .5))];
        F = [cx + S * (.9 + .6 * Math.sin(t * .17 + 3) - .3 * Math.sin(t * .47)),
             cy + S * (.6 + .5 * Math.sin(t * .27 + 1)),
             S * (.35 + .35 * Math.sin(t * .13 + 2))];
        A = [.32 * Math.sin(t * .11 + 1), -1, .1 + .3 * Math.sin(t * .15)];
        if (st === 'thinking') {
          const a = BASE_LIGHT + t * 1.25, b = BASE_LIGHT + Math.PI - t * 1.6;
          K = [cx + Math.cos(a) * S * 1.4, cy + Math.sin(a) * S * 1.4, S * (.5 + .3 * Math.sin(t * 2.5))];
          F = [cx + Math.cos(b) * S * 1.1, cy + Math.sin(b) * S * 1.1, S * .4]; rate = 6;
        } else if (st === 'searching' && this._far) {
          K = [cx + this._far[0] * S * 1.3, cy + this._far[1] * S * 1.3, S * .5]; rate = 3;
        } else if (far > rc * .5) {
          // la lámpara: viene desde la gota que sigue al cursor
          const w = clamp((far - rc * .5) / rc, 0, 1) * .85;
          K = [mix(K[0], C.x + cdx / far * S * .3, w), mix(K[1], C.y + cdy / far * S * .3, w), mix(K[2], S * .45, w)]; rate = 4;
        }
        if (st === 'music') { const b = this._beat; K[0] += b * S * .4 * Math.sin(t * 3.1); F[1] -= b * S * .5; A[0] += b * .25 * Math.cos(t * 2.3); }
        if (st === 'error') { const e = Math.sin(t * 31) * (this._p.err + this._shock); K[0] += e * S * .12; F[0] -= e * S * .18; A[0] += e * .1; }
      }
      const lerp3 = (cur, tg, r) => cur ? cur.map((v, i) => mix(v, tg[i], ease(dt, r))) : tg.slice();
      this._kp = lerp3(this._kp, K, rate);
      this._fp = lerp3(this._fp, F, st === 'thinking' ? 6 : 1.4);
      this._A = lerp3(this._A, A, 1.1);
      // un ángulo de referencia para lo que necesita uno solo (el canto de los agujeros del perforado)
      this._light = Math.atan2(this._kp[1] - cy, this._kp[0] - cx);
      this._L = [Math.cos(this._light), Math.sin(this._light)];
    }
    // La dirección de cada fuente vista desde la gota k (0: núcleo, luego las gotas y al final la del cursor).
    // Es la parte en pantalla de una dirección 3D: más corta cuando la luz está delante (el reflejo va hacia el centro).
    _dirOf(balls) {
      const kp = this._kp, fp = this._fp, A = this._A, core = balls[0], C = this._cur;
      const dir3 = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l]; };
      const unit = (x, y, fx, fy) => { const l = Math.hypot(x, y); return l > 1e-3 ? [x / l, y / l] : [fx, fy]; };
      const al = Math.hypot(A[0], A[1], A[2]) || 1, amb = [A[0] / al, A[1] / al];
      return (k, src) => {
        const b = balls[k];
        if (src === 'key') return dir3(kp[0] - b.x, kp[1] - b.y, kp[2]);
        if (src === 'fill') return dir3(fp[0] - b.x, fp[1] - b.y, fp[2]);
        if (src === 'amb') {
          // el cielo, con un poco de la principal (vista desde esta gota): el horizonte se ladea distinto en cada una
          const kd = dir3(kp[0] - b.x, kp[1] - b.y, kp[2]);
          return [amb[0] * .78 + kd[0] * .22, amb[1] * .78 + kd[1] * .22];
        }
        // rebote: el núcleo ilumina a las gotas; al núcleo lo ilumina la gota del cursor (si salió) o el relleno
        if (k === 0) {
          const cx = C.x - core.x, cy = C.y - core.y;
          return Math.hypot(cx, cy) > core.r * .6 ? unit(cx, cy, 0, 1) : unit(fp[0] - core.x, fp[1] - core.y, 0, 1);
        }
        const dx = core.x - b.x, dy = core.y - b.y;
        return Math.hypot(dx, dy) > b.r * .3 ? unit(dx, dy, 0, 1) : unit(fp[0] - b.x, fp[1] - b.y, 0, 1);
      };
    }

    _balls() {
      const p = this._p, S = this._S, W = this.W, H = this.H, cx = W / 2, cy = H / 2, lvl = this._level, t = this._t;
      const introE = this._intro < 1 ? 1 + Math.sin(this._intro * Math.PI) * .12 - (1 - this._intro) * .4 : 1;
      const prog = p.load > .01 && this.options.progress != null ? clamp(this.options.progress / 100, 0, 1) : 0;
      const rCore = .43 * S * p.core * (1 + Math.sin(t * 1.6) * .012) * introE * (1 + (lvl * .07 + this._beat * .03) * (1 - p.music * .8) + prog * .08 * p.load);
      const jx = this._jig.x;
      const sx = (1 + p.squash * .12) * (1 + jx * .07), sy = (1 - p.squash * .16) * (1 - jx * .07);
      const shake = Math.sin(t * 47) * S * .014 * (p.err * .35 + this._shock);
      this._core = { x: cx + shake, y: cy + p.squash * S * .07 + p.err * S * .03, r: rCore, sx, sy };
      const balls = [Object.assign({}, this._core), ...this._drops, this._cur];
      if (p.music > .01) {
        // música: Pulso, un ecualizador líquido sobre una esfera inclinada que gira (cambia de sentido al azar, con suavidad).
        // Todo el borde sigue a la música en conjunto, y cada ataque de una banda (o un golpe) suelta ondas que se reparten
        // como en un líquido. Encima, una capa fina sigue los medios y agudos. El preset solo afina pesos y umbrales.
        const NR = 3, NP = 16, LAT = [-.62, 0, .62], SP = SENS_PRESETS[this.options.sensitivity] || SENS_PRESETS.auto, sm = SP.smooth;
        const mk2 = () => Array.from({ length: NR }, () => new Float32Array(NP));
        const Wv = this._wv || (this._wv = { h: mk2(), v: mk2(), b: mk2(), bv: mk2(), t, kick: 0, rot: 0, w: 0, dirT: 1, flipAt: t + 4 + Math.random() * 5,
          fl: new Float32Array(16).fill(.1), mx: new Float32Array(16).fill(.4), pv: new Float32Array(16), sn: new Float32Array(16) });
        let dt = clamp(t - Wv.t, 0, .05); Wv.t = t;
        // detección por banda: cada una con su propio piso y su propio techo (se adapta sola al volumen) y su ataque (flujo)
        const nrm = new Float32Array(16), flux = new Float32Array(16); let energy = 0, avg = 0, hiAvg = 0;
        for (let b2 = 0; b2 < 16; b2++) {
          const v2 = this._bands[b2] || 0, wgt = b2 < 5 ? SP.low : b2 < 11 ? SP.mid : SP.high;
          Wv.fl[b2] = v2 < Wv.fl[b2] ? mix(Wv.fl[b2], v2, ease(dt, 5)) : mix(Wv.fl[b2], v2, ease(dt, .25));
          Wv.mx[b2] = v2 > Wv.mx[b2] ? mix(Wv.mx[b2], v2, ease(dt, 20)) : Math.max(Wv.fl[b2] + .08, mix(Wv.mx[b2], v2, ease(dt, .4)));
          nrm[b2] = clamp((v2 - Wv.fl[b2]) / Math.max(.2, Wv.mx[b2] - Wv.fl[b2]), 0, 1);
          flux[b2] = Math.max(0, nrm[b2] - Wv.pv[b2]) * wgt; Wv.pv[b2] = nrm[b2];
          Wv.sn[b2] = mix(Wv.sn[b2], nrm[b2], ease(dt, (nrm[b2] > Wv.sn[b2] ? 16 : 6) / sm));   // sube rápido, baja suave
          energy += nrm[b2] / 16; avg += Wv.sn[b2] * wgt / 16; if (b2 >= 5) hiAvg += Wv.sn[b2] / 11;
        }
        const rz = this._reduced ? .4 : 1;
        for (let ri = 0; ri < NR; ri++) for (let k = 0; k < NP; k++) { const f = flux[(k + ri * 5) % 16]; if (f > .08) Wv.v[ri][k] += f * 17 * rz; }
        for (let ri = 0; ri < NR; ri++) for (let k = 0; k < NP; k++) { const f = flux[5 + ((k * 3 + ri * 5) % 11)]; if (f > .08) Wv.bv[ri][k] += f * 10 * rz; }
        if (Wv.kick !== this._lastKick) {                                   // golpe fuerte: ondas desde seis puntos
          Wv.kick = this._lastKick; const kk = this._beat * rz;
          for (const [ri, c] of [[0, 0], [1, 5], [2, 10], [0, 8], [1, 13], [2, 3]]) for (let j = -2; j <= 2; j++) Wv.v[ri][(c + j + NP) % NP] += kk * 6.5 * Math.cos(j / 2 * Math.PI / 2);
          if (kk > .55 && Math.random() < .35) { Wv.dirT *= -1; Wv.flipAt = t + 4 + Math.random() * 6; }
        }
        if (t > Wv.flipAt) { Wv.dirT *= -1; Wv.flipAt = t + 4 + Math.random() * 6; }   // cambia de sentido al azar…
        const wT = .18 * Wv.dirT * (.5 + energy * 1.4) * (this._reduced ? .3 : 1);
        Wv.w = mix(Wv.w, wT, ease(dt, .7));                                // …frenando y arrancando de nuevo, nunca de golpe
        Wv.rot += Wv.w * dt;
        const steps = Math.max(1, Math.ceil(dt / .012)), h = dt / steps;
        const liquid = (Hs, Vs, tg, stiff, ten, damp) => { for (let ri = 0; ri < NR; ri++) {
          const Hr = Hs[ri], Vr = Vs[ri];
          for (let k = 0; k < NP; k++) { const lap = Hr[(k + NP - 1) % NP] + Hr[(k + 1) % NP] - 2 * Hr[k]; Vr[k] += ((tg(ri, k) - Hr[k]) * stiff + lap * ten - Vr[k] * damp) * h; }
          for (let k = 0; k < NP; k++) Hr[k] = clamp(Hr[k] + Vr[k] * h, 0, 1.3);
        } };
        const tgA = Math.pow(clamp(avg, 0, 1), 1.3);
        for (let s2 = 0; s2 < steps; s2++) {
          liquid(Wv.h, Wv.v, () => tgA, 95 / sm, 165, 7 * sm);                                                       // el pulso (como antes)
          liquid(Wv.b, Wv.bv, (ri, k) => Math.pow(Wv.sn[5 + ((k * 3 + ri * 5) % 11)], 1.4) * .8, 110 / sm, 110, 8.5 * sm);   // la capa fina
        }
        // proyección: la esfera inclinada gira; delante empuja el cuerpo; en el costado deforma el borde; detrás se esconde
        const tilt = .38 + Math.sin(t * .23) * .12, ct = Math.cos(tilt), st = Math.sin(tilt), R0 = rCore * .86;
        for (let ri = 0; ri < NR; ri++) for (let k = 0; k < NP; k++) {
          const hh = (Wv.h[ri][k] + Wv.b[ri][k] * .4) * p.music, lon = k * TAU / NP + Wv.rot + ri * .4, lat = LAT[ri];
          const X = Math.cos(lat) * Math.cos(lon), Y = Math.sin(lat), Z = Math.cos(lat) * Math.sin(lon);
          const y2 = Y * ct - Z * st, z2 = Y * st + Z * ct;
          const out = 1 + hh * .312, rim = 1 - Math.abs(z2);
          if (z2 < -.25 && Math.hypot(X * out, y2 * out) < 1.05) continue;
          if (z2 > .3) {                                                      // de frente: empuja el cuerpo hacia fuera sin brillo propio
            if (hh < .1) continue;
            balls.push({ x: this._core.x + X * R0 * out * sx, y: this._core.y - y2 * R0 * out * sy, r: S * (.07 + .11 * clamp(hh, 0, 1)) * (.7 + .3 * z2), flat: true });
          } else {                                                            // en el costado: deforma el borde, siempre pegado al núcleo
            const r = Math.max(S * .05, R0 * out - rCore * .62) * (.65 + .35 * rim);
            balls.push({ x: this._core.x + X * (R0 * out - r * .6) * sx, y: this._core.y - y2 * (R0 * out - r * .6) * sy, r, flat: true });
          }
        }
      } else if (this._wv) this._wv = null;
      return balls;
    }

    // La paleta del acabado, a partir del tono (ya teñido por error, sin conexión o sueño)
    _colors() {
      const tn = this._tone, p = this._p, e = Math.max(p.err, this._shock * .6) * .3, a = Math.max(this._freeze * .7, this._sleepA * .12);
      const T = {};
      for (const k of LAYER_KEYS) { let c = tn[k]; if (k !== 'eye' && k !== 'glint') c = mixRgb(c, ERR, e); if (a > .001 && k !== 'eye') c = mixRgb(c, mixRgb(ASH, c, .35), a); T[k] = c; }
      const [h, s, l] = rgbHsl(T.body), [, ss, ls] = rgbHsl(T.shade), [, sl, ll] = rgbHsl(T.light);
      // fuerza de la luz: 1 es la de fábrica; más, brillos más claros y sombras más hondas; menos, todo se acerca al cuerpo
      const k = clamp(this.options.intensity ?? 1, 0, 2), lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, lb = lum(T.body);
      const adj = c => css(mixRgb(T.body, c, lum(c) < lb && k > 1 ? 1 + (k - 1) * .45 : k));
      const f = this.options.finish, o = { eye: css(T.eye), T, hsl: [h, s, l] };
      if (f === 'mate' || f === 'granulado') {
        o.ops = [{ all: adj(mixRgb(T.body, T.shade, .55)) }, { f: 1, c: adj(T.body), soft: 2 }, { f: 2, c: adj(mixRgb(T.body, T.light, .32)), soft: 1 }];
        if (f === 'granulado') o.ops.push({ grain: true });
      } else if (f === 'perforado') {
        o.ops = [{ all: adj(mixRgb(T.body, T.shade, .6)) }, { f: 1, c: adj(T.body), soft: 2 }, { f: 2, c: adj(mixRgb(T.body, T.light, .45)), a: .7, soft: 1 }, { perf: true }, { cut: 3, c: adj(mixRgb(T.body, T.light, .7)), a: .6 }];
        o.perf = [adj(hslRgb(h, ss * .8, clamp(ls - .3, .06, .4))), adj(mixRgb(T.body, T.light, .7))];
      } else if (f === 'pulido') {
        // espejo: contraste alto entre cielo y suelo, el cielo casi blanco hacia la luz, el suelo apagado y un borde claro
        const ground = hslRgb(h, s * .7, clamp(l - .18, .14, .75)), deep = hslRgb(h, ss * .85, clamp(ls - .17, .1, .45));
        const sky1 = mixRgb(T.body, T.light, .35), sky2 = mixRgb(T.body, T.light, .7), sky3 = mixRgb(T.light, T.glint, .55);
        o.ops = [{ all: adj(mixRgb(ground, T.light, .55)) }, { f: 1, c: adj(mixRgb(ground, T.body, .7)), soft: 1 }, { f: 2, c: adj(ground), soft: 2 }, { cut: 3, c: adj(deep), soft: 2 },
          { cut: 4, c: adj(sky1), soft: 1 }, { f: 5, c: adj(sky2), soft: 1 }, { f: 6, c: adj(sky3), soft: 1 }, { f: 7, c: adj(T.glint) }];
      }
      return o;
    }

    // El grano va pegado al planeta (gira con el núcleo): oscuro en todo el cuerpo, más en la sombra; claro donde da la luz
    _drawGrain(g, paths, core) {
      if (!this._grain || this._grain.dpr !== this.dpr) { const [d, l] = grainTiles(this.dpr); this._grain = { dpr: this.dpr, d: g.createPattern(d, 'repeat'), l: g.createPattern(l, 'repeat') }; }
      const G = this._grain, m = new DOMMatrix().translateSelf(core.x, core.y).rotateSelf(this._t * 1.7);
      G.d.setTransform(m); G.l.setTransform(m);
      const W = this.W, H = this.H;
      g.fillStyle = G.d; g.globalAlpha = .55; g.fillRect(0, 0, W, H);
      tracePaths(g, [paths[0], paths[1]]); g.globalAlpha = .6; g.fill('evenodd');   // la sombra, más granulada
      tracePath(g, paths[1]); g.fillStyle = G.l; g.globalAlpha = .55; g.fill('evenodd');
      tracePath(g, paths[2]); g.globalAlpha = .5; g.fill('evenodd');                 // y más brillo de grano donde pega la luz
      g.globalAlpha = 1;
    }
    // La malla de agujeros: fija respecto del núcleo; el canto claro de cada agujero queda del lado contrario a la luz
    _drawPerf(g, core, pal) {
      const pitch = Math.max(4.5 * this.dpr, this._S * .05), bucket = Math.round(((this._light % TAU) + TAU) % TAU / TAU * 24) % 24;
      const key = `${Math.round(pitch)}|${bucket}|${pal.perf.join()}`;
      if (!this._perf || this._perf.key !== key) this._perf = { key, pat: g.createPattern(perfTile(pitch, bucket / 24 * TAU, ...pal.perf), 'repeat') };
      this._perf.pat.setTransform(new DOMMatrix().translateSelf(core.x, core.y));
      g.fillStyle = this._perf.pat; g.globalAlpha = .92; g.fillRect(0, 0, this.W, this.H); g.globalAlpha = 1;
    }

    _draw(dt) {
      const g = this.g, W = this.W, H = this.H, grid = this._grid, pal = this._colors();
      const fin = FINISHES[this.options.finish] || FINISHES.pulido;
      g.clearRect(0, 0, W, H);
      const balls = this._balls(), dirOf = this._dirOf(balls);
      sampleFields(grid, balls, fin.layers, dirOf);
      const paths = grid.F.map(F => contours(grid, F, ISO));
      // fundido: antes de cada franja suave se traza su borde con un trazo ancho y tenue de su mismo color (y las de sombra,
      // otro más ancho y más tenue): la mitad que queda afuera es un paso intermedio, así el borde baja en dos o tres pasos.
      // data-mercurio-blend dice cuánto (0: bordes netos).
      const bl = clamp(this.options.blend ?? .6, 0, 1), S = this._S;
      const steps = [[S * .06 * bl, .5 * Math.min(1, bl * 1.6)], [S * .15 * bl, .26 * clamp((bl - .2) / .8, 0, 1)]];
      g.save();
      tracePath(g, paths[0]); g.clip('evenodd');
      g.lineJoin = 'round';
      for (const op of pal.ops) {
        const a = op.a ?? 1, edge = op.f ?? op.cut;
        if (op.soft && bl > .01 && edge != null) {
          tracePath(g, paths[edge]); g.strokeStyle = op.c;
          for (let k = op.soft > 1 ? 1 : 0; k >= 0; k--) { const [w, al] = steps[k]; if (al < .01 || w < .5) continue; g.lineWidth = w; g.globalAlpha = al * a; g.stroke(); }
        }
        g.globalAlpha = a;
        if (op.all) { g.fillStyle = op.all; g.fillRect(0, 0, W, H); }
        else if (op.grain) this._drawGrain(g, paths, balls[0]);
        else if (op.perf) this._drawPerf(g, balls[0], pal);
        else if (op.cut != null) { tracePaths(g, [paths[0], paths[op.cut]]); g.fillStyle = op.c; g.fill('evenodd'); }   // el cuerpo menos esa capa
        else { tracePath(g, paths[op.f]); g.fillStyle = op.c; g.fill('evenodd'); }
      }
      g.globalAlpha = 1;
      g.restore();
      this._drawFace(dt, pal.eye);
    }

    /* ---------- rostro ---------- */
    _facePose() {
      const st = this._state, v = this._level, t = this._t, c = this._core, S = this._S;
      const toward = (x, y) => ({ lx: clamp((x - c.x) / (S * .85), -1, 1) * .9, ly: clamp((y - c.y) / (S * .85), -1, 1) * .8 });
      let p;
      switch (st) {
        case 'listening': p = { open: 1.08, size: 1.03 + v * .05, wander: .25, rate: 8 }; break;
        case 'thinking':  p = { R: { lid: .16, slant: .08 }, lx: Math.sin(t * 1.25) * .7, ly: -.6, blink: .4, rate: 5 }; break;
        case 'speaking':  p = { open: .95 + v * .12, happy: .08 + v * .22, dy: -v * .1, wander: .55, rate: 7 }; break;
        case 'music':     p = { happy: .7, size: 1 + this._beat * .06, dy: -this._beat * .16 - v * .06, lx: Math.sin(t * 1.2) * .35, blink: .5, rate: 6 }; break;
        case 'writing':   p = { open: .9, lx: Math.sin(t * 6.5 - 1) * .35, ly: .65, blink: .6, rate: 9 }; break;   // mira las gotas que escriben
        case 'searching': p = Object.assign({ open: 1.06, wander: 0, rate: 7 }, this._far ? { lx: this._far[0] * .9, ly: this._far[1] * .8 } : {}); break;
        case 'loading':   p = { R: { lid: .08 }, ly: -.1, lx: Math.sin(t * .35) * .4, blink: .7, rate: 4 }; break;
        case 'success':   p = { happy: 1, ly: -.12, rate: 8 }; break;
        case 'error':     p = { slant: -.28, lid: .06, ly: .4, blink: .6 }; break;
        case 'off':       p = { open: .3, lid: .12, ly: .45, wander: .3, blink: .3, rate: 3 }; break;
        default:          p = { wander: .8, rate: 6 };
      }
      // mira a la gota del cursor cuando sale del núcleo
      const C = this._cur, far = Math.hypot(C.x - c.x, C.y - c.y);
      if (far > c.r * .5 && !['thinking', 'off', 'writing', 'searching'].includes(st)) Object.assign(p, toward(C.x, C.y), { wander: .05, rate: 9 });
      let P = pose(p);
      if (this._audio && st === 'idle' && v > .05) P = poseMix(P, pose({ happy: .6, dy: -this._beat * .16, size: 1 + this._beat * .05, blink: .5 }, P), clamp(v * 2, 0, 1));
      if (this._freeze > .02) P = poseMix(P, pose({ open: .38, lid: .1, ly: .35, wander: 0, blink: .2, rate: 3 }, P), this._freeze);
      if (this._sleepA > .02) P = poseMix(P, pose({ open: 0, lid: 0, happy: 0, ly: .3, wander: 0, blink: 0, rate: 2 }, P), this._sleepA);
      if (this._shock > .01) for (const e of P.e) e.dx += Math.sin(t * 53) * .12 * this._shock;
      return P;
    }
    _drawFace(dt, eye) {
      const f = this._face, on = !!this.options.face;
      if (!on && f.on < .01) return;
      f.step(dt, on, this._facePose(), this._reduced);
      const c = this._core, R = c.r * Math.min(c.sx, c.sy);
      drawEyes(this.g, f, {
        x: c.x, y: c.y, R, unit: R * .26, aspect: .46, spread: .25, lift: .05, yaw: .62, pitch: .45, clip: true,
        fill: eye, alpha: clamp(this.options.faceOpacity ?? .9, 0, 1) * mix(1, .65, this._freeze),
      });
    }

    /* ---------- API ---------- */
    update(o = {}) {
      const op = this.options;
      let theme = false;
      const bool = v => v === true || v === 'true' || v === '';
      for (const [k, v] of Object.entries(o)) {
        switch (k) {
          case 'state': if (v) this.setState(v); break;
          case 'theme': op.theme = ['dark', 'light'].includes(v) ? v : 'auto'; theme = true; break;
          case 'tone': case 'color': op.tone = v == null || v === '' ? DEFAULTS.tone : String(v).trim(); this._toneSet = v != null && v !== ''; theme = true; break;
          case 'drops': { const n = clamp(Math.round(+v), 0, 16); const m = isFinite(n) ? n : DEFAULTS.drops; if (m !== this._drops.length) this._buildDrops(m); op.drops = m; break; }
          case 'pointer': op.pointer = v === false || v === 'false' || v === 'none' ? false : v === 'element' ? 'element' : 'window'; if (!op.pointer) this._ptr.on = false; break;
          case 'speed': { const n = parseFloat(v); if (isFinite(n)) op.speed = clamp(n, .1, 3); break; }
          case 'face': { const b = !(v === false || /^(false|none|off|no)$/i.test(String(v))); if (b && !op.face) this._face.blink(); op.face = b; break; }
          case 'face-opacity': case 'faceOpacity': { const n = parseFloat(v); if (isFinite(n)) op.faceOpacity = clamp(n, 0, 1); break; }
          case 'paused': op.paused = bool(v); break;
          case 'voice': this.setVoice(v); break;
          case 'progress': this.setProgress(v); break;
          case 'sleep': op.sleep = Math.max(0, parseFloat(v) || 0); break;
          case 'intro': if (v === false || v === 'false') { op.intro = false; this._intro = 1; } break;
          case 'offline': this.setOffline(bool(v)); break;
          case 'light': { const n = parseFloat(v); op.light = v === 'fixed' ? 'fixed' : isFinite(n) ? n : 'auto'; break; }
          case 'intensity': { const n = parseFloat(v); if (isFinite(n)) op.intensity = clamp(n, 0, 2); break; }
          case 'blend': { const n = parseFloat(v); if (isFinite(n)) op.blend = clamp(n, 0, 1); break; }
          case 'sensitivity': op.sensitivity = SENS_PRESETS[v] ? v : DEFAULTS.sensitivity; break;
          case 'finish': { const a = { espejo: 'pulido', galvanizado: 'pulido', anodizado: 'pulido' }[v] || v; op.finish = FINISHES[a] ? a : DEFAULTS.finish; break; }
          case 'label': this._label(); break;
        }
      }
      if (theme && this.g) this._applyTheme();
      this._emit('update', { options: Object.assign({}, op) });
      return this;
    }
    setState(state) {
      if (!STATES.includes(state)) throw new Error(`ElementUI.Mercurio: estado desconocido «${state}». Usa: ${STATES.join(', ')}`);
      if (this._sleeping && state !== 'off') this.wake();
      this._quiet = 0;
      if (state === this._state) return this;
      const previous = this._state;
      this._state = this.options.state = state;
      clearTimeout(this._then);
      if (this.options.face) this._face.blink();
      if (previous === 'off') this._kickDrops(.25);
      if (state === 'success') { this._kickDrops(.55); if (this.options.face) this._face.express('feliz', 1400); }
      if (state === 'error') { this._shock = Math.max(this._shock, .6); this._kickDrops(.4); }
      this._label(); this._announce(LABELS[state]);
      this._emit('state', { state, previous });
      return this;
    }
    getState() { return this._state; }
    /** Progreso de «loading», de 0 a 100 (null: sin saber cuánto falta). Al llegar a 100 pasa a «success». */
    setProgress(n) {
      const v = n == null || n === '' || n === 'null' ? null : clamp(+n, 0, 100);
      this.options.progress = isFinite(v) ? v : null;
      this._label(); this._emit('progress', { progress: this.options.progress });
      if (this.options.progress >= 100 && this._state === 'loading') this.succeed();
      return this;
    }
    /** Listo: se junta, salpica y sonríe; después vuelve a `then` (por defecto, idle). */
    succeed(ms = 1800, then = 'idle') { this.setState('success'); this._then = setTimeout(() => { if (this._state === 'success') this.setState(then); }, ms); return this; }
    /** Algo falló: tiembla, se tiñe y sus gotas caen. Queda en «error» hasta que cambies de estado. */
    fail() { this.setState('error'); this._shock = 1; this._kickDrops(.7); return this; }
    /** Nivel de voz 0-1 cuando no hay audio que analizar (null: vuelve al audio o al pulso automático) */
    setVoice(level) { this._voice = level == null || level === '' ? null : clamp(+level, 0, 1); return this; }
    /** Un empujón: las gotas salen y vuelven, el núcleo tiembla */
    pulse(strength = 1) { if (this._sleeping) this.wake(); this._kickDrops(.5 * strength); this._quiet = 0; return this; }
    appear() { this._intro = 0; return this; }
    sleep() { if (!this._sleeping) { this._sleeping = true; this._label(); this._announce('dormido'); this._emit('sleep', {}); } return this; }
    wake() { this._quiet = 0; if (this._sleeping) { this._sleeping = false; this._kickDrops(.3); if (this.options.face) this._face.blink(); this._label(); this._emit('wake', {}); } return this; }
    get sleeping() { return this._sleeping; }
    setOffline(v) {
      v = !!v; if (v === this._offline) return this;
      this._offline = v; this._label(); this._announce(v ? 'sin conexión' : LABELS[this._state]);
      if (!v) this._kickDrops(.35);
      this._emit(v ? 'offline' : 'online', {});
      return this;
    }
    get offline() { return this._offline; }
    express(name, ms = 1600) {
      if (!this._face.express(name, ms)) console.warn(`ElementUI.Mercurio: no existe la expresión «${name}». Usa: ${Object.keys(EXPRESSIONS).join(', ')}`);
      return this;
    }
    blink() { this._face.blink(); return this; }
    pause() { this.options.paused = true; return this; }
    resume() { this.options.paused = false; this._last = performance.now(); return this; }

    async useMicrophone() {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      this.connect(stream); this._audio.mic = stream;
      return this;
    }
    stopMicrophone() { if (this._audio?.mic) this.disconnect(); return this; }
    get microphoneOn() { return !!this._audio?.mic; }
    /** Un <audio>/<video>, un MediaStream o un AudioNode */
    connect(source) {
      this.disconnect();
      const ac = audioCtx(); let node;
      const media = source instanceof HTMLMediaElement;
      if (media) {
        node = mediaNodes.get(source);
        if (!node) { node = ac.createMediaElementSource(source); node.connect(ac.destination); mediaNodes.set(source, node); }   // que se siga oyendo
      } else if (window.MediaStream && source instanceof MediaStream) node = ac.createMediaStreamSource(source);
      else if (window.AudioNode && source instanceof AudioNode) node = source;
      else throw new Error('ElementUI.Mercurio: connect() acepta un <audio>/<video>, un MediaStream o un AudioNode.');
      const an = ac.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = .5;
      node.connect(an);
      this._audio = { node, an, buf: new Float32Array(an.fftSize), freq: new Uint8Array(an.frequencyBinCount), element: media ? source : null };
      if (media) { this._onEnded = () => this._emit('audio-end', {}); source.addEventListener('ended', this._onEnded); }
      this._quiet = 0; if (this._sleeping) this.wake();
      this._emit('audio', { on: true });
      return this;
    }
    /** Reproduce una URL o un archivo y lo sigue. Devuelve el <audio>. */
    playAudio(src, { loop = false } = {}) {
      const el = new Audio(); el.crossOrigin = 'anonymous'; el.loop = loop;
      el.src = src instanceof Blob ? URL.createObjectURL(src) : src;
      this.connect(el); this._audio.own = true;
      el.play().catch(() => {});
      return el;
    }
    /** Lo que suena en otra pestaña o en la computadora (Chrome y Edge de escritorio). Devuelve el MediaStream. */
    async shareAudio() {
      if (!navigator.mediaDevices?.getDisplayMedia) throw new Error('Este navegador no deja compartir audio. Prueba en Chrome o Edge de escritorio.');
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        systemAudio: 'include', selfBrowserSurface: 'exclude', surfaceSwitching: 'include' });
      stream.getVideoTracks().forEach(t => { t.stop(); stream.removeTrack(t); });   // solo el audio
      if (!stream.getAudioTracks().length) throw new Error('No llegó audio: elige una pestaña con «Compartir audio de la pestaña» o la pantalla entera con el audio del sistema.');
      this.connect(stream); this._audio.shared = stream;
      stream.getAudioTracks()[0].addEventListener('ended', () => { if (this._audio?.shared === stream) this.disconnect(); });
      return stream;
    }
    disconnect() {
      const a = this._audio; if (!a) return this;
      try { a.node.disconnect(a.an); } catch (e) {}
      if (a.element) { a.element.removeEventListener('ended', this._onEnded); if (a.own) a.element.pause(); }
      a.mic?.getTracks().forEach(t => t.stop()); a.shared?.getTracks().forEach(t => t.stop());
      this._audio = null; this._emit('audio-end', {});
      return this;
    }
    get audio() { const a = this._audio; return a ? { level: +this._level.toFixed(3), beat: +this._beat.toFixed(3), bands: Array.from(this._bands.slice(0, Math.min(16, this._drops.length)), v => +v.toFixed(3)), microphone: !!a.mic, element: a.element, node: a.node } : null; }

    on(name, fn) { (this._listeners[name] = this._listeners[name] || []).push(fn); return () => this.off(name, fn); }
    off(name, fn) { this._listeners[name] = (this._listeners[name] || []).filter(f => f !== fn); return this; }
    destroy() {
      cancelAnimationFrame(this._raf); clearTimeout(this._then); this.disconnect();
      removeEventListener('pointermove', this._onMove); removeEventListener('pointerout', this._onOut);
      removeEventListener('pointerup', this._onUp); removeEventListener('pointercancel', this._onUp);
      this.root.removeEventListener('pointerleave', this._onLeave); this.root.removeEventListener('pointerdown', this._onDown); this.root.removeEventListener('click', this._onClick);
      darkMQ.removeEventListener?.('change', this._onScheme); reducedMQ.removeEventListener?.('change', this._onReduced);
      this._ro.disconnect(); this._io?.disconnect(); this._themeMO.disconnect(); this._mo.disconnect();
      this.canvas.remove(); this.live.remove(); this.root.classList.remove('eui-mercurio');
      delete this.root.__euiMercurio;
    }
  }

  /* ---------- data-element-mercurio + data-mercurio-* ---------- */
  const ATTRS = ['state', 'theme', 'tone', 'drops', 'pointer', 'speed', 'face', 'face-opacity', 'paused', 'voice', 'label', 'progress', 'sleep', 'intro', 'offline', 'light', 'finish', 'intensity', 'blend', 'sensitivity'];
  const camel = a => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  function readAttrs(root, only) {
    const d = root.dataset, o = {};
    for (const a of only || ATTRS) {
      if (!ATTRS.includes(a)) continue;
      const v = d['mercurio' + camel('-' + a).replace(/^./, c => c.toUpperCase())];
      if (v != null) o[a] = v;
    }
    return o;
  }

  const mount = (scope = document, options) =>
    (scope.matches && scope.matches('[data-element-mercurio]') ? [scope] : Array.from(scope.querySelectorAll('[data-element-mercurio]'))).map(el => new Mercurio(el, options));
  const get = el => el && el.__euiMercurio;
  const create = (el, options) => { if (typeof el === 'string') el = document.querySelector(el); el.setAttribute('data-element-mercurio', ''); return new Mercurio(el, options); };
  window.ElementUI = window.ElementUI || {};
  window.ElementUI.Mercurio = { mount, get, create, states: STATES, labels: LABELS, expressions: Object.keys(EXPRESSIONS), tones: TONE_KEYS.slice(), finishes: FINISH_KEYS.slice(), sensitivities: SENS_KEYS.slice(), defaults: DEFAULTS, Mercurio };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mount());
  else mount();
})();
