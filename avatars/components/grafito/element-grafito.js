/*!
 * ELEMENT UI · AVATARS / Grafito
 * Un avatar dibujado sobre papel: una línea gruesa de crayón (grano animado) o de tinta ferrosa (partículas y reflejo
 * metálico), y dos ojos de píldora. Al cambiar de estado la mano borra y dibuja la forma nueva a su ritmo.
 * Con música, la línea se vuelve un ecualizador dibujado: una o varias ondas, o barras, que siguen el audio.
 * Sin dependencias · MIT · ELEMENT SYSTEMS
 */
(function (global) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const reducido = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let contador = 0;
  let temaGlobal = 'claro';
  const B = 24;   // bandas del ecualizador

  /* ---------- Geometría ---------- */
  function poligono(vertices, cerrada) {
    const v = cerrada ? vertices.concat([vertices[0]]) : vertices, out = [];
    for (let i = 0; i < v.length - 1; i++) {
      for (let k = 0; k < 24; k++) {
        const t = k / 24;
        out.push([v[i][0] + (v[i + 1][0] - v[i][0]) * t, v[i][1] + (v[i + 1][1] - v[i][1]) * t]);
      }
    }
    out.push(v[v.length - 1].slice());
    return out;
  }
  /* Látigo vivo: una onda que nace en la mano y viaja hasta la punta, más fuerte cuanto más lejos del mango.
     En reposo se mece; con chasquear() hace el gesto completo: echa atrás, lanza y la punta restalla. */
  const MANO = [36, 66], POMO = [16, 88];
  function curvaChasquido(tau) {
    if (tau <= 0 || tau >= 1.25) return 0;
    if (tau < 0.32) return -0.75 * Math.sin(Math.PI * tau / 0.32);                    // echa atrás
    const k = (tau - 0.32) / 0.93;                                                     // lanza y rebota
    return 1.25 * Math.sin(Math.PI * Math.min(1, k * 1.6)) * Math.exp(-k * 2.2) - 0.22 * Math.sin(k * 9) * Math.exp(-k * 3);
  }
  function rotar(x, y, c, a) { const co = Math.cos(a), si = Math.sin(a); return [c[0] + (x - c[0]) * co - (y - c[1]) * si, c[1] + (x - c[0]) * si + (y - c[1]) * co]; }
  function animaLatigo(s, x, y, t, chasquido) {
    const u = Math.max(0, (s - 0.22) / 0.78), dur = 0.6;
    const pc = chasquido == null ? -1 : (t - chasquido) / dur;
    const golpe = tau => (pc >= 0 && pc < 2.2 ? curvaChasquido(tau) : 0);
    const mece = 0.12 * Math.sin(t * 2.3 - u * 2.6) * Math.pow(u, 1.2) + 0.03 * Math.sin(t * 5.1 - u * 6);
    // El mango gira poco alrededor del pomo; la tralla sigue con retraso creciente.
    const angMango = golpe(pc) * 0.32 + 0.04 * Math.sin(t * 2.3);
    let p = rotar(x, y, POMO, angMango);
    if (u > 0) {
      const mano = rotar(MANO[0], MANO[1], POMO, angMango);
      const ang = mece * (pc >= 0 && pc < 2.2 ? 0.3 : 1) + golpe(pc - u * 0.5) * Math.pow(u, 1.8) * 1.25;
      const estira = 1 + 0.07 * Math.max(0, golpe(pc - u * 0.5)) * u;
      p = rotar(mano[0] + (p[0] - mano[0]) * estira, mano[1] + (p[1] - mano[1]) * estira, mano, ang);
    }
    return p;
  }

  function parametrica(fn, m) {
    const out = [], M = m || 480;
    for (let i = 0; i <= M; i++) out.push(fn(i / M));
    return out;
  }
  function radial(rFn) {
    return parametrica(t => { const a = t * TAU - Math.PI / 2, r = rFn(a); return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; });
  }
  const circ = (cx, cy, r, a0, m) => parametrica(t => { const a = a0 + t * TAU; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }, m || 240);
  function remuestrear(pts, n) {
    const acum = [0];
    for (let i = 1; i < pts.length; i++) acum.push(acum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = acum[acum.length - 1] || 1, out = [];
    let j = 1;
    for (let i = 0; i < n; i++) {
      const objetivo = total * i / (n - 1);
      while (j < pts.length - 1 && acum[j] < objetivo) j++;
      const seg = acum[j] - acum[j - 1] || 1, t = (objetivo - acum[j - 1]) / seg;
      out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t]);
    }
    return out;
  }

  /* ---------- Formas (lienzo 100 × 100). ojos: dónde van los ojos, si no es el centro. ---------- */
  const formas = {
    circulo: { cerrada: true, trazo: () => radial(() => 32) },
    estrella: { cerrada: true, escalaOjos: 0.72, ojos: [50, 50], trazo: () => poligono([0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * TAU / 8 - Math.PI / 2, r = i % 2 ? 19 : 40; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; }), true) },
    hexagono: { cerrada: true, ojos: [50, 50], trazo: () => poligono([0, 1, 2, 3, 4, 5].map(i => { const a = i * TAU / 6 - Math.PI / 2; return [50 + 35 * Math.cos(a), 50 + 35 * Math.sin(a)]; }), true) },
    escudo: { cerrada: true, escalaOjos: 0.92, ojos: [50, 44], trazo: () => poligono([[50, 13], [79, 23], [77, 52], [65, 72], [50, 86], [35, 72], [23, 52], [21, 23]], true) },
    antena: { cerrada: false, ojos: [50, 58], trazo: () => circ(50, 58, 26, -Math.PI / 2).concat(poligono([[50, 32], [50, 18]], false), circ(50, 13, 5, Math.PI / 2, 120)) },
    engranaje: { cerrada: true, escalaOjos: 0.92, ojos: [50, 50], trazo: () => radial(a => 29 + 6 * Math.tanh(3 * Math.sin(8 * a))) },
    flechaCircular: {
      cerrada: false, ojos: [50, 50],
      trazo: () => {
        const arco = parametrica(t => { const a = -Math.PI / 2 + 0.35 + t * (TAU - 1.1); return [50 + 30 * Math.cos(a), 50 + 30 * Math.sin(a)]; }, 300);
        const e = arco[arco.length - 1];
        return arco.concat(poligono([e, [e[0] + 11, e[1] - 2], e, [e[0] + 1, e[1] - 12]], false));
      }
    },
    espiral: { cerrada: false, escalaOjos: 0.7, ojos: [50, 55], trazo: () => parametrica(t => { const a = Math.PI / 2 + t * TAU * 1.6, r = 15 + 18 * t; return [50 + r * Math.cos(a), 55 + r * Math.sin(a)]; }) },
    linea: { cerrada: false, ojos: [50, 58], trazo: () => poligono([[12, 58], [88, 58]], false) },
    lupa: { cerrada: false, escalaOjos: 0.8, ojos: [44, 44], trazo: () => poligono([[80, 80], [58.5, 58.5]], false).concat(circ(44, 44, 20.5, Math.PI / 4, 300)) },
    bucles: { cerrada: false, ojos: [50, 57], trazo: () => parametrica(t => [18 + 64 * t - 8 * Math.sin(TAU * 3 * t), 66 - 9 * Math.cos(TAU * 3 * t)]) },
    octagono: { cerrada: true, ojos: [50, 50], trazo: () => poligono([0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * TAU / 8 - Math.PI / 8 - Math.PI / 2; return [50 + 35 * Math.cos(a), 50 + 35 * Math.sin(a)]; }), true) },
    flecha: { cerrada: false, ojos: [38, 60], trazo: () => poligono([[14, 60], [82, 60], [62, 41], [82, 60], [62, 79]], false) },
    /* Látigo: mango corto y una tralla que se curva y remata en un chasquido. */
    latigo: { cerrada: false, escalaOjos: 0.78, ojos: [62, 60], anima: animaLatigo, trazo: () => poligono([[16, 88], [36, 66]], false).concat(parametrica(t => { const x = 36 + 52 * t, y = 66 - 58 * Math.sin(t * Math.PI * 0.62) + 26 * t * t * t; return [x, y]; })) },
    check: { cerrada: false, escalaOjos: 0.82, ojos: [52, 50], trazo: () => poligono([[20, 58], [41, 78], [81, 36]], false) },
    /* Onda: la base del ecualizador; la línea se dibuja plana y el sonido la mueve. */
    onda: { cerrada: false, ojos: [50, 72], trazo: () => poligono([[12, 72], [88, 72]], false) }
  };

  /* Colores de lápiz de color, apagados, para leerse sobre papel. */
  const roles = {
    director: { forma: 'estrella', color: '#A9772A', colorOscuro: '#E3B565', nombre: 'Director' },
    ejecutor: { forma: 'hexagono', color: '#2E5A87', colorOscuro: '#86AEDB', nombre: 'Ejecutor' },
    verificador: { forma: 'escudo', color: '#3C7352', colorOscuro: '#82C69E', nombre: 'Verificador' },
    centinela: { forma: 'antena', color: '#A23F4E', colorOscuro: '#E88C9A', nombre: 'Centinela' },
    herramientas: { forma: 'engranaje', color: '#62508C', colorOscuro: '#AD9BDA', nombre: 'Herramientas' },
    operador: { forma: 'flechaCircular', color: '#A85A2C', colorOscuro: '#E69F70', nombre: 'Operador' }
  };

  /* hierve: rapidez del temblor de la línea (dibujos por segundo).
     guion: 'flujo' (línea punteada que avanza) o 'viaje' (la línea queda tenue y un tramo pleno la recorre por dentro). */
  const estados = {
    /* cara: párpado superior (ps), sonrisa del párpado inferior (pi), ceja (grados), asimetría del ojo derecho,
       cada cuánto parpadea (s) y gestos ocasionales que duran un momento. */
    reposo: { forma: null, respira: 0.012, hierve: 4, texto: 'en reposo', ojos: { pos: 'centro', alto: 24, mira: 'curioso' },
      cara: { ps: 0.16, parpadeo: [3, 6], lento: true, gestos: [{ pi: 0.32, ps: 0.1, dura: 1.6 }, { ps: 0.42, dura: 1.2 }, { mira: [-2.2, -1.4], dura: 1.4 }] } },
    pensando: { forma: 'espiral', hierve: 6, guion: 'viaje', texto: 'pensando', ojos: { pos: 'centro', alto: 17, mira: 'orbita' },
      cara: { ps: 0.08, asim: 0.78, ceja: -7, parpadeo: [3.5, 6], gestos: [{ asim: 1, ps: 0, mira: [1.8, -1.8], dura: 1.1 }, { ps: 0.34, ceja: 6, dura: 1 }] } },
    trabajando: { forma: 'linea', onda: 8, hierve: 8, punta: true, guion: 'flujo', texto: 'trabajando', ojos: { pos: 'arriba', alto: 16, mira: [2.2, 1.2] },
      cara: { ps: 0.2, ceja: 5, parpadeo: [4, 7], gestos: [{ mira: [0, -1.2], ps: 0.05, ceja: 0, dura: 0.7 }, { mira: [-2, 1], dura: 0.6 }] } },
    revisando: { forma: 'lupa', barrido: 5, hierve: 6, texto: 'revisando', ojos: { pos: 'centro', alto: 22, mira: 'barrido' },
      cara: { ps: 0.14, asim: 0.62, ceja: -9, parpadeo: [3.5, 6], gestos: [{ ps: 0.36, asim: 0.9, ceja: 9, dura: 1.1 }, { asim: 1, ps: 0, dura: 0.6 }] } },
    esperando: { forma: 'bucles', respira: 0.02, hierve: 3, lento: true, texto: 'esperando', ojos: { pos: 'arriba', alto: 13, mira: 'curioso' },
      cara: { ps: 0.05, parpadeo: [2, 4], doble: 0.35, gestos: [{ mira: [2.4, -0.8], dura: 1.2 }, { mira: [-2.4, -0.8], dura: 1.2 }] } },
    bloqueado: { forma: 'octagono', hierve: 12, alerta: true, texto: 'bloqueado', ojos: { pos: 'centro', alto: 16, mira: [0, 1.2], inclina: 12 },
      cara: { ps: 0.12, ceja: -10, parpadeo: [2, 3.5], doble: 0.4, gestos: [{ mira: [0, -1.4], ps: 0, dura: 0.9 }] } },
    entregando: { forma: 'flecha', deriva: 3, hierve: 8, guion: 'flujo', texto: 'entregando', ojos: { pos: 'arriba', alto: 17, mira: [2.4, 0] },
      cara: { pi: 0.26, parpadeo: [3, 5] } },
    listo: { forma: 'check', hierve: 4, texto: 'listo', ojos: { pos: 'centro', alto: 19, mira: [0, -0.6] },
      cara: { pi: 0.4, parpadeo: [3, 5], gestos: [{ pi: 0.2, mira: [1.6, 0], dura: 1 }] } },
    /* Escucha: un círculo atento que tiembla con la voz que entra. */
    escuchando: { forma: 'circulo', respira: 0.018, hierve: 3, oido: true, texto: 'escuchando', ojos: { pos: 'centro', alto: 26, mira: 'curioso' },
      cara: { ps: 0, parpadeo: [3, 6], gestos: [{ mira: [0, -1.2], dura: 1 }, { asim: 0.85, ceja: -5, dura: 1.2 }] } },
    /* Habla: una sola onda que sube y baja con la voz. */
    hablando: { forma: 'onda', musica: 'voz', onda: 12, hierve: 6, texto: 'hablando', ojos: { pos: 'arriba', alto: 18, mira: [0, 0.2] },
      cara: { pi: 0.16, parpadeo: [2.6, 5], gestos: [{ pi: 0.32, dura: 0.7 }, { mira: [1.4, -0.4], dura: 0.8 }] } },
    /* Música: el ecualizador dibujado (ondas o barras). */
    musica: { forma: 'onda', musica: 'musica', onda: 24, hierve: 7, texto: 'siguiendo la música', ojos: { pos: 'arriba', alto: 16, mira: 'curioso' },
      cara: { pi: 0.28, ps: 0.04, parpadeo: [2.4, 5], gestos: [{ pi: 0.5, dura: 0.9 }, { mira: [1.8, -0.6], dura: 1 }, { mira: [-1.8, -0.6], dura: 1 }, { ps: 0.4, pi: 0.3, dura: 1.2 }] } },
    /* Dormido: una línea que respira despacio y los ojos casi cerrados. */
    dormido: { forma: 'linea', respira: 0.03, hierve: 1.5, lento: true, texto: 'dormido', ojos: { pos: 'arriba', alto: 3.5, mira: [0, 0.6] },
      cara: { ps: 0, parpadeo: [40, 80] } }
  };

  const cache = {};
  function puntosDe(nombre, n) {
    const clave = nombre + ':' + n;
    if (!cache[clave]) cache[clave] = remuestrear(formas[nombre].trazo(), n);
    return cache[clave];
  }

  function curvas(p) {
    let d = '';
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += 'C' + (b[0] + (c[0] - a[0]) / 6).toFixed(2) + ' ' + (b[1] + (c[1] - a[1]) / 6).toFixed(2) + ' ' +
        (c[0] - (e[0] - b[0]) / 6).toFixed(2) + ' ' + (c[1] - (e[1] - b[1]) / 6).toFixed(2) + ' ' + c[0].toFixed(2) + ' ' + c[1].toFixed(2);
    }
    return d;
  }
  const ruta = p => 'M' + p[0][0].toFixed(2) + ' ' + p[0][1].toFixed(2) + curvas(p);
  const linea = p => 'M' + p.map(q => q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('L');   // tramos rectos (barras)

  /* Aleatorio con semilla, para que cada pasada tenga su propio pulso de mano. */
  function azar(semilla) { let s = (semilla * 16807 + 11) % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }
  /* Patrón de grafito: tramos largos con cortes muy finos, como el grano del papel. */
  function grano(semilla) {
    const r = azar(semilla), partes = [];
    let suma = 0;
    while (suma < 100) { const l = 1.5 + r() * 6.5, h = 0.15 + r() * 0.4; partes.push(l.toFixed(2), h.toFixed(2)); suma += l + h; }
    return partes.join(' ');
  }

  /* Textura de grano compartida: blanco = papel con pigmento, negro = hueco del papel. Vetas horizontales como en el crayón. */
  let granoURL = '';
  function texturaGrano() {
    if (granoURL) return granoURL;
    const N = 72, c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d'), img = x.createImageData(N, N), r = azar(4242);
    const vetas = []; for (let y = 0; y < N; y++) vetas.push(r());
    for (let y = 0; y < N; y++) for (let i = 0; i < N; i++) {
      const veta = 0.5 * vetas[y] + 0.5 * vetas[(y + 1) % N];
      const hueco = r() < 0.2 + 0.28 * veta * veta;
      const v = hueco ? 0 : 175 + Math.floor(r() * 80), k = (y * N + i) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = v; img.data[k + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    try { granoURL = c.toDataURL('image/png'); } catch (err) { granoURL = ''; }
    return granoURL;
  }

  /* Puntos sobre fondo negro, para máscaras: partículas de hierro (muchas) y destellos (pocos). */
  const puntosURL = {};
  function texturaPuntos(clave, cantidad, rMin, rMax, semilla) {
    if (puntosURL[clave] !== undefined) return puntosURL[clave];
    const N = 96, c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d'), r = azar(semilla);
    x.fillStyle = '#000'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < cantidad; i++) {
      const px = r() * N, py = r() * N, rad = rMin + r() * (rMax - rMin);
      x.fillStyle = 'rgba(255,255,255,' + (0.55 + r() * 0.45).toFixed(2) + ')';
      for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { x.beginPath(); x.arc(px + dx, py + dy, rad, 0, TAU); x.fill(); }
    }
    try { puntosURL[clave] = c.toDataURL('image/png'); } catch (err) { puntosURL[clave] = ''; }
    return puntosURL[clave];
  }
  function aclarar(hex, f) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex;
    const v = parseInt(m[1], 16), mez = (c, o) => Math.round(c * (1 - f) + o * f);
    const r = mez(v >> 16 & 255, 244), g = mez(v >> 8 & 255, 239), b = mez(v & 255, 228);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  function oscurecer(hex, f) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex;
    const v = parseInt(m[1], 16), mez = (c, o) => Math.round(c * (1 - f) + o * f);
    const r = mez(v >> 16 & 255, 22), g = mez(v >> 8 & 255, 24), b = mez(v & 255, 32);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  /* Plan de trazo: cuánto tarda la mano en cada tramo. Arranca despacio, acelera en las rectas,
     frena en las curvas y hace una pausa breve en cada esquina. Devuelve tiempos acumulados. */
  function planDeTrazo(pts) {
    const n = pts.length, T = [0];
    const dir = i => Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
    for (let i = 1; i < n; i++) {
      const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      let giro = 0;
      if (i > 1) { giro = Math.abs(dir(i) - dir(i - 1)); if (giro > Math.PI) giro = TAU - giro; }
      let c = seg / 240;
      c *= 1 + 1.8 * Math.min(1, giro / 0.5);
      if (giro > 0.8) c += 0.06;
      if (i < 8) c *= 1 + (8 - i) * 0.18;
      if (i > n - 6) c *= 1 + (i - (n - 6)) * 0.15;
      T.push(T[i - 1] + c);
    }
    const total = T[n - 1], objetivo = Math.max(0.55, Math.min(1.5, total));
    return T.map(x => x * objetivo / total);
  }

  /* ---------- Un solo reloj para todos los avatares ---------- */
  const activos = new Set();
  let reloj = 0, ultimo = 0;
  function tic(ahora) {
    const dt = Math.min(0.05, (ahora - (ultimo || ahora)) / 1000);
    ultimo = ahora;
    activos.forEach(a => { if (a.visible && !a.pausado) a._cuadro(ahora / 1000, dt); });
    reloj = activos.size ? requestAnimationFrame(tic) : 0;
  }
  function arrancar() { if (!reloj) { ultimo = 0; reloj = requestAnimationFrame(tic); } }
  const vigia = 'IntersectionObserver' in global
    ? new IntersectionObserver(es => es.forEach(e => { const a = e.target.__grafito; if (a) a.visible = e.isIntersecting; }))
    : null;

  function crear(el, op) {
    op = op || {};
    const rol = roles[op.rol] ? op.rol : 'ejecutor', n = op.puntos || 110, id = 'grafito-' + (++contador);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('role', 'img');
    svg.style.cssText = 'width:100%;height:100%;display:block;overflow:visible';
    const mk = (padre, tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); padre.appendChild(e); return e; };
    const trazoAttrs = { fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    const defs = mk(svg, 'defs', {});
    /* Grano del papel (crayón): máscara de ruido que abre huecos en el trazo. */
    const patron = mk(defs, 'pattern', { id: id + '-p', patternUnits: 'userSpaceOnUse', width: '36', height: '36' });
    mk(patron, 'image', { href: texturaGrano(), width: '36', height: '36', preserveAspectRatio: 'none' });
    const mGrano = mk(defs, 'mask', { id: id + '-g', maskUnits: 'userSpaceOnUse', x: '-30', y: '-30', width: '160', height: '160' });
    mk(mGrano, 'rect', { x: '-30', y: '-30', width: '160', height: '160', fill: 'url(#' + id + '-p)' });
    /* Tinta ferrosa: partículas de hierro, destellos y un reflejo metálico que recorre la línea. */
    const mascaraDePuntos = (suf, url, tam) => {
      const pt = mk(defs, 'pattern', { id: id + suf + 'p', patternUnits: 'userSpaceOnUse', width: tam, height: tam });
      mk(pt, 'image', { href: url, width: tam, height: tam, preserveAspectRatio: 'none' });
      const m = mk(defs, 'mask', { id: id + suf, maskUnits: 'userSpaceOnUse', x: '-30', y: '-30', width: '160', height: '160' });
      mk(m, 'rect', { x: '-30', y: '-30', width: '160', height: '160', fill: 'url(#' + id + suf + 'p)' });
      return pt;
    };
    const patronHierro = mascaraDePuntos('-h', texturaPuntos('hierro', 230, 0.6, 1.9, 77), '26');
    const patronLima = mascaraDePuntos('-l', texturaPuntos('limaduras', 120, 0.5, 1.4, 133), '22');
    const patronDestello = mascaraDePuntos('-d', texturaPuntos('destello', 14, 0.6, 1.2, 91), '30');
    const grad = mk(defs, 'linearGradient', { id: id + '-s', gradientUnits: 'userSpaceOnUse', x1: '0', y1: '0', x2: '30', y2: '12' });
    [['0', '0'], ['0.5', '0.9'], ['1', '0']].forEach(([o2, op2]) => mk(grad, 'stop', { offset: o2, 'stop-color': '#fff8ea', 'stop-opacity': op2 }));

    /* Máscara de dibujo: revela la forma nueva a lo largo de su recorrido, al ritmo de una mano. */
    const mRev = mk(defs, 'mask', { id: id + '-r', maskUnits: 'userSpaceOnUse', x: '-30', y: '-30', width: '160', height: '160' });
    const guia = mk(mRev, 'path', { fill: 'none', stroke: '#fff', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: '100' });
    const viejoG = mk(svg, 'g', {});
    const viejoTex = mk(viejoG, 'g', {});
    const viejo = mk(viejoTex, 'path', trazoAttrs);
    const nuevoG = mk(svg, 'g', {});
    const granoG = mk(nuevoG, 'g', { mask: 'url(#' + id + '-g)' });
    const pasadas = [mk(granoG, 'path', trazoAttrs)];
    /* Ondas de más del ecualizador (hasta 7), con la misma textura que la línea principal. */
    const extrasG = mk(nuevoG, 'g', { mask: 'url(#' + id + '-g)' });
    const extras = Array.from({ length: 7 }, () => mk(extrasG, 'path', Object.assign({ opacity: '0' }, trazoAttrs)));
    const hierro = mk(nuevoG, 'path', Object.assign({}, trazoAttrs, { mask: 'url(#' + id + '-h)', stroke: '#0e0f12' }));
    const limaduras = mk(nuevoG, 'path', Object.assign({}, trazoAttrs, { mask: 'url(#' + id + '-l)', stroke: '#c3c8d0' }));
    const destellos = mk(nuevoG, 'path', Object.assign({}, trazoAttrs, { mask: 'url(#' + id + '-d)', stroke: '#fffaf0' }));
    /* El reflejo solo se ve en las limaduras: la luz pasa y hace brillar las partículas, no la línea entera. */
    const reflejo = mk(nuevoG, 'path', Object.assign({}, trazoAttrs, { stroke: 'url(#' + id + '-s)', mask: 'url(#' + id + '-l)' }));
    /* Tinta húmeda: el tramo recién trazado, más oscuro, que se seca enseguida. */
    const humedo = mk(svg, 'path', Object.assign({ pathLength: '100', opacity: '0' }, trazoAttrs));
    const repaso = mk(svg, 'path', Object.assign({ pathLength: '100', opacity: '0' }, trazoAttrs));
    const punta = mk(svg, 'circle', { fill: 'currentColor', r: '0', cx: '50', cy: '50' });
    const ojosG = mk(svg, 'g', {});
    const ojoI = mk(ojosG, 'path', {}), ojoD = mk(ojosG, 'path', {});

    el.textContent = '';
    el.appendChild(svg);

    const yo = {
      visible: true, _rol: rol, _colorManual: op.color || null, _alertaManual: op.alerta || null, _tema: op.tema === 'oscuro' || op.tema === 'claro' ? op.tema : null,
      _grosor: op.grosor || 8, _ultimoCuadro: -1, _vel: op.velocidad || 1, _etiqueta: op.etiqueta || roles[rol].nombre,
      _textura: op.textura === 'tinta' ? 'tinta' : 'crayon', _conOjos: op.ojos !== false,
      _estado: estados[op.estado] ? op.estado : 'reposo', _formaManual: null, _forma: null,
      _t: 0, _t0: -10, _viejo: null, _ultimos: null, _viaje: 0, _centro: [50, 50],
      _sonido: null, _vozManual: null, _miraExterna: null, _ondas: 1, _estiloOnda: 'onda', _espejo: false, pausado: false,
      _ojo: { alto: 24, mx: 0, my: 0, parpadeo: 1 + Math.random() * 3, inicioParpadeo: -9, mirada: [0, 0], cambioMirada: 0, ps: 0, pi: 0, ceja: 0, asim: 1, gesto: null, finGesto: 0, proxGesto: 3 + Math.random() * 5, sacada: [0, 0], proxSacada: 0 }
    };
    const semillaBase = Math.floor(Math.random() * 1e6);

    function nombreForma() { return yo._formaManual || estados[yo._estado].forma || roles[yo._rol].forma; }
    /* Cambiar de forma: lo dibujado se borra y el lápiz traza la nueva. */
    function irA(nombre) {
      if (nombre === yo._forma) return;
      if (yo._ultimos) yo._viejo = { d: ruta(yo._ultimos), t0: yo._t };
      yo._forma = nombre;
      yo._t0 = yo._t;
      yo._plan = planDeTrazo(puntosDe(nombre, n));
      yo._ojosAbiertos = false;
    }
    /* Con barras la mano afila el lápiz: el contorno de cada barra necesita un trazo más fino para que se vea el hueco. */
    const grosorEf = () => yo._grosor * (estados[yo._estado].musica === 'musica' && yo._estiloOnda === 'barras' ? 0.5 : 1);
    function pintarEstilo() {
      const e = estados[yo._estado];
      const g = grosorEf(), tinta = yo._textura !== 'crayon';
      const crayon = !tinta;
      const oscuro = (yo._tema || temaGlobal) === 'oscuro';
      const base = yo._colorManual || (oscuro ? roles[yo._rol].colorOscuro || roles[yo._rol].color : roles[yo._rol].color);
      const alerta = yo._alertaManual || (oscuro ? '#F07B6B' : '#B33A2E');
      const color = e.alerta ? alerta : base, colorTinta = oscuro ? aclarar(color, 0.22) : oscurecer(color, 0.3);
      svg.style.color = color;
      pasadas[0].setAttribute('stroke', tinta ? colorTinta : 'currentColor');
      viejo.setAttribute('stroke', tinta ? colorTinta : 'currentColor');
      pasadas[0].setAttribute('opacity', crayon ? '0.92' : '0.97');
      granoG.setAttribute('mask', crayon ? 'url(#' + id + '-g)' : 'none');
      extrasG.setAttribute('mask', crayon ? 'url(#' + id + '-g)' : 'none');
      extras.forEach(p => p.setAttribute('stroke', tinta ? colorTinta : 'currentColor'));
      viejoTex.setAttribute('mask', crayon ? 'url(#' + id + '-g)' : 'none');
      ojosG.setAttribute('mask', crayon ? 'url(#' + id + '-g)' : 'none');
      ojoI.dataset.color = ojoD.dataset.color = tinta ? colorTinta : '';
      hierro.setAttribute('stroke', oscuro ? '#2a2c31' : '#0e0f12'); limaduras.setAttribute('stroke', oscuro ? '#f2f4f8' : '#c3c8d0');
      hierro.style.display = limaduras.style.display = destellos.style.display = reflejo.style.display = tinta ? '' : 'none';
      limaduras.setAttribute('stroke-width', (g * 0.82).toFixed(2)); limaduras.setAttribute('opacity', '0.32');
      hierro.setAttribute('stroke-width', (g * 0.82).toFixed(2)); hierro.setAttribute('opacity', '0.9');
      destellos.setAttribute('stroke-width', (g * 0.82).toFixed(2));
      reflejo.setAttribute('stroke-width', (g * 0.82).toFixed(2));
      viejo.setAttribute('stroke-width', (g * (crayon ? 0.95 : 0.82)).toFixed(2));
      repaso.setAttribute('stroke-width', (g * (crayon ? 0.95 : 0.82)).toFixed(2));
      repaso.setAttribute('stroke', tinta ? colorTinta : 'currentColor');
      repaso.setAttribute('mask', crayon ? 'url(#' + id + '-g)' : 'none');
      guia.setAttribute('stroke-width', Math.max(14, g * 2.6).toFixed(1));
      humedo.setAttribute('stroke-width', (g * 0.9).toFixed(2));
      humedo.setAttribute('stroke', oscuro ? aclarar(color, 0.55) : oscurecer(color, 0.6));
      yo._ultimoCuadro = -1;
      ojosG.style.display = yo._conOjos && !yo._ojosExternos ? '' : 'none';
      svg.setAttribute('aria-label', yo._etiqueta + ': ' + e.texto);
    }

    /* Ojos: dos píldoras verticales. Los párpados recortan la píldora: el superior concentra o adormece,
       el inferior, curvo, sonríe; la ceja inclina el corte. lado: -1 izquierdo, 1 derecho. */
    function pildora(path, x, y, s, alto, giro, lado, ps, pi, ceja) {
      const w = Math.max(8.5, yo._grosor * 1.35) * s, h = Math.max(w * 0.35, alto * s), r = Math.min(w, h) / 2;
      const arriba = y - h / 2, abajo = y + h / 2, pend = Math.tan((ceja || 0) * Math.PI / 180) * -lado, pts = [];
      const N = 14;
      for (let i = 0; i <= N; i++) { const a = Math.PI + Math.PI * i / N; pts.push([x + r * Math.cos(a), arriba + r + r * Math.sin(a)]); }
      for (let i = 0; i <= N; i++) { const a = Math.PI * i / N; pts.push([x + r * Math.cos(a), abajo - r + r * Math.sin(a)]); }
      let d = '';
      pts.forEach(([px, py], i) => {
        const u = (px - x) / (w / 2 || 1);
        const yT = arriba + ps * h + pend * (px - x);
        const yB = abajo - pi * h * (0.35 + 0.65 * (1 - u * u));
        let q = Math.max(py, yT); q = Math.min(q, yB);
        if (yT > yB) q = (yT + yB) / 2;
        d += (i ? 'L' : 'M') + px.toFixed(2) + ' ' + q.toFixed(2);
      });
      path.setAttribute('d', d + 'Z');
      path.setAttribute('transform', giro ? `rotate(${giro.toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})` : '');
      path.setAttribute('fill', path.dataset.color || 'currentColor'); path.setAttribute('opacity', '0.95');
    }

    /* ---------- Ecualizador dibujado ----------
       El sonido llega en yo._sonido (lo llena el componente): bandas (24, de graves a agudos, 0–1), nivel, golpe y forma
       (64 muestras de la onda, −1 a 1). Sin audio se inventa un ritmo de prueba, y la voz sigue un pulso de sílabas. */
    const simulado = { bandas: new Float32Array(B), nivel: 0, golpe: 0, forma: new Float32Array(64) };
    function sonidoDe(t, modo) {
      if (modo === 'voz') {
        if (yo._vozManual != null) { simulado.nivel = yo._vozManual; return simulado; }
        if (yo._sonido) return yo._sonido;
        const s = Math.abs(Math.sin(t * 7.3)) * (0.55 + 0.45 * Math.sin(t * 2.1 + 1.3)) * (Math.sin(t * 0.7) > -0.6 ? 1 : 0.15);
        simulado.nivel += (Math.max(0, s) - simulado.nivel) * 0.3; return simulado;
      }
      if (yo._sonido) return yo._sonido;
      const pulso = (t * 116 / 60) % 1, bombo = Math.exp(-pulso * 7), plato = Math.exp(-((t * 232 / 60) % 1) * 12);
      for (let b = 0; b < B; b++) {
        const u = b / (B - 1);
        const graves = bombo * Math.exp(-u * 6) * 1.1;
        const medios = (0.35 + 0.3 * Math.sin(t * 1.7 + b * 0.9) * Math.sin(t * 0.6 + b * 0.37)) * Math.exp(-Math.pow((u - 0.45) / 0.3, 2));
        const agudos = plato * 0.55 * Math.exp(-Math.pow((u - 0.85) / 0.15, 2));
        const meta = Math.min(1, graves + medios + agudos + 0.06);
        simulado.bandas[b] += (meta - simulado.bandas[b]) * (meta > simulado.bandas[b] ? 0.5 : 0.12);
      }
      simulado.golpe = bombo; simulado.nivel = 0.45 + 0.4 * bombo;
      for (let i = 0; i < 64; i++) simulado.forma[i] = (0.65 * Math.sin(i * 0.36 + t * 7) * (0.45 + bombo) + 0.25 * Math.sin(i * 0.83 - t * 5)) * 0.9;
      return simulado;
    }
    const banda = (S, u) => {   // interpolación suave entre bandas
      const x = Math.max(0, Math.min(1, u)) * (B - 1), i = Math.floor(x), f = x - i, a = S.bandas[i], b = S.bandas[Math.min(B - 1, i + 1)];
      return a + (b - a) * (f * f * (3 - 2 * f));
    };
    /* Lo que se dibuja sale del audio de este momento, nada corre solo. Cada banda se mide con contraste (lo que
       sobresale de su nivel normal) y se suaviza como un vúmetro: sube de golpe y cae rápido, así cada golpe se ve.
       El volumen escala todo: en un golpe las formas crecen, entre golpes bajan. Grupos: graves, medios graves,
       medios y agudos. */
    function suavizar(S, dt) {
      dt = Math.max(0.001, Math.min(0.05, dt || 0.016));
      const sube = 1 - Math.exp(-dt * 35), cae = 1 - Math.exp(-dt * 9);
      const bs = yo._bs || (yo._bs = new Float32Array(B));
      const real = !!yo._sonido;   // el ritmo de prueba ya trae su contraste
      for (let b = 0; b < B; b++) { const c = real ? Math.max(0, Math.min(1, (S.bandas[b] - 0.3) / 0.7)) : S.bandas[b]; bs[b] += (c - bs[b]) * (c > bs[b] ? sube : cae); }
      const G = yo._grupos || (yo._grupos = [0, 0, 0, 0]), lim = [0, 5, 11, 17, 24];
      for (let gi = 0; gi < 4; gi++) { let m = 0; for (let b = lim[gi]; b < lim[gi + 1]; b++) m += bs[b]; G[gi] = m / (lim[gi + 1] - lim[gi]); }
      yo._nv = (yo._nv || 0) + ((S.nivel || 0) - (yo._nv || 0)) * ((S.nivel || 0) > (yo._nv || 0) ? sube : 1 - Math.exp(-dt * 6));
      return { bandas: bs, grupos: G, nivel: yo._nv, golpe: S.golpe };
    }
    const X0 = 12, X1 = 88, Y0 = 72;
    const clamp01 = x => Math.max(4, Math.min(16, x));
    function onda(k, t, S, modo) {
      const pts = new Array(n), v = yo._vel, voz = modo === 'voz', sgn = yo._espejo && k % 2 ? -1 : 1, kk = yo._espejo ? k >> 1 : k;
      const caida = Math.pow(0.78, kk);
      const estilo = voz ? 'onda' : yo._estiloOnda;
      if (estilo === 'barras') {
        /* Barras: el contorno de las barras en una sola línea continua, de graves (izquierda) a agudos (derecha), sin
           línea de base. El ancho y el hueco salen del grosor del trazo (siempre se ve el interior). Nunca pasan de 28
           (los ojos van encima). Con espejo, la copia cuelga debajo. */
        const sw = grosorEf() * 0.95, gap = Math.max(1.6, sw * 1.3), ancho = Math.max(4, sw * 2.6);
        const nb = Math.max(3, Math.min(12, Math.floor((X1 - X0 + gap) / (ancho + gap))));
        const w = (X1 - X0 + gap) / nb - gap, hmax = (yo._espejo ? 14 : 28) * caida, out = [];
        const y0 = Y0 - (yo._espejo ? sgn * gap * 0.5 : 0);   // con espejo, un hueco entre la barra y su reflejo
        // Un solo trazo, sin base: sube, cruza el techo, baja y pasa a la siguiente barra por el hueco.
        const v = [];
        for (let b = 0; b < nb; b++) {
          const xa = X0 + b * (w + gap), xb = xa + w, u = (b + 0.5) / nb;
          const h = Math.max(sw + 1, hmax * (0.1 + 0.9 * Math.pow(banda(S, u), 0.75))), yt = y0 - sgn * h;
          v.push([xa, y0], [xa, yt], [xb, yt], [xb, y0]);
        }
        const L = []; let tot = 0;
        for (let i = 1; i < v.length; i++) { L.push(Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1])); tot += L[i - 1]; }
        const libres = n - v.length, ex = L.map(l => Math.floor(libres * l / tot));
        let falta = libres - ex.reduce((a, c) => a + c, 0);
        for (let i = 0; falta > 0; i = (i + 1) % ex.length, falta--) ex[i]++;
        out.push(v[0]);
        for (let i = 1; i < v.length; i++) {
          for (let q = 1; q <= ex[i - 1]; q++) out.push([v[i - 1][0] + (v[i][0] - v[i - 1][0]) * q / (ex[i - 1] + 1), v[i - 1][1] + (v[i][1] - v[i - 1][1]) * q / (ex[i - 1] + 1)]);
          out.push(v[i]);
        }
        return out;
      }
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), x = X0 + (X1 - X0) * u, env = Math.pow(Math.sin(Math.PI * u), 0.7);
        let y;
        if (voz) {
          y = 13 * env * (0.12 + 0.88 * S.nivel) * Math.sin(TAU * 1.5 * u - t * 6 * v) * (0.75 + 0.25 * Math.sin(TAU * 3.2 * u + t * 3));
        } else {
          /* Ondas: una onda quieta cuyas crestas mide el espectro: en cada punto, la cresta sube lo que suena esa
             frecuencia (graves a la izquierda, agudos a la derecha), y el volumen la agranda en cada golpe. No avanza
             sola: si no suena nada, queda plana. Las de más tienen otra cantidad de crestas. */
          const bsu = (banda(S, u - .04) + 2 * banda(S, u) + banda(S, u + .04)) / 4;
          const borde = Math.min(1, Math.min(u, 1 - u) / 0.1);
          y = 24 * caida * borde * (0.3 + 0.7 * (S.nivel || 0)) * bsu * Math.sin(TAU * (4.5 + kk * 1.75) * u + kk * 1.3);
        }
        y = Math.max(-22, Math.min(22, y));   // nunca toca los ojos
        pts[i] = [x, Y0 - sgn * y];
      }
      return pts;
    }

    yo._cuadro = function (t, dt) {
      yo._t = t;
      const e = estados[yo._estado], quieto = reducido.matches, v = yo._vel * (e.lento ? 0.6 : 1), g = grosorEf();
      const limpio = e.musica === 'musica' && !reducido.matches, trazar = limpio && yo._estiloOnda === 'barras' ? linea : ruta;
      const base = puntosDe(yo._forma, n), abierta = !formas[yo._forma].cerrada;

      /* Movimiento propio del estado (suave: es papel, no pantalla). */
      const esc = 1 + (quieto ? 0 : (e.respira || 0) * Math.sin(t * 1.8 * v));
      let dx = 0;
      if (!quieto) { if (e.barrido) dx += e.barrido * Math.sin(t * 1.4 * v); if (e.deriva) dx += e.deriva * Math.sin(t * 2.2 * v); }
      const transf = (x, y) => [50 + (x - 50) * esc + dx, 50 + (y - 50) * esc];
      const centro = new Array(n);
      for (let i = 0; i < n; i++) {
        let x = base[i][0], y = base[i][1];
        const fa = formas[yo._forma].anima;
        if (fa && !quieto) [x, y] = fa(i / (n - 1), x, y, t, yo._chasquido);
        if (e.onda && !e.musica && !quieto) {
          const env = Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 12) / 76)));
          y += e.onda * env * Math.sin(x * 0.16 - t * 4 * v);
        }
        if (e.oido && !quieto) {
          const S = yo._sonido, nv = yo._vozManual != null ? yo._vozManual : S ? S.nivel : 0, ang = Math.atan2(y - 50, x - 50);
          const k = 1 + nv * 0.1 * Math.sin(ang * 7 + t * 9) + nv * 0.06;
          x = 50 + (x - 50) * k; y = 50 + (y - 50) * k;
        }
        centro[i] = transf(x, y);
      }
      let S = null;
      if (e.musica && !quieto) {
        S = sonidoDe(t, e.musica);
        if (e.musica === 'musica') S = suavizar(S, dt);
        const w = onda(0, t, S, e.musica);
        for (let i = 0; i < n; i++) centro[i] = transf(w[i][0], w[i][1]);
      }

      /* La línea "hierve": cada pasada se redibuja unas veces por segundo con un pulso de mano distinto. */
      const cuadroMano = quieto ? 0 : Math.floor(t * (e.hierve || 4) * Math.min(1.6, v));
      const normales = new Array(n);
      for (let i = 0; i < n; i++) {
        const a = centro[Math.max(0, i - 1)], b = centro[Math.min(n - 1, i + 1)];
        let nx = -(b[1] - a[1]), ny = b[0] - a[0];
        const l = Math.hypot(nx, ny) || 1; normales[i] = [nx / l, ny / l];
      }
      const crayon = yo._textura === 'crayon', npas = 1;
      let principal = null;
      for (let p = 0; p < npas; p++) {
        const r = azar(semillaBase + p * 7919 + cuadroMano * 131);
        const f1 = 0.05 + r() * 0.08, f2 = 0.15 + r() * 0.12, ph1 = r() * TAU, ph2 = r() * TAU;
        const amp = limpio ? 0 : 0.45, desv = 0;
        const pts = new Array(n);
        for (let i = 0; i < n; i++) {
          const o = desv + amp * (0.7 * Math.sin(i * f1 + ph1) + 0.3 * Math.sin(i * f2 + ph2));
          pts[i] = [centro[i][0] + normales[i][0] * o, centro[i][1] + normales[i][1] * o];
        }
        if (abierta && p > 0) {
          /* Las pasadas sueltas se pasan un poco de los extremos, como al bocetar. */
          const ext = (q, w) => [q[0] + (q[0] - w[0]) * 1.4, q[1] + (q[1] - w[1]) * 1.4];
          pts.unshift(ext(pts[0], pts[2])); pts.push(ext(pts[pts.length - 1], pts[pts.length - 3]));
        }
        const d = trazar(pts);
        pasadas[p].setAttribute('d', d);
        if (p === 0) principal = pts;
      }
      yo._ultimos = principal;
      /* Ondas de más: aparecen cuando la mano termina de dibujar la base. */
      const cuantas = e.musica === 'musica' && !quieto ? (yo._estiloOnda === 'barras' ? (yo._espejo ? 1 : 0) : Math.min(7, (yo._ondas * (yo._espejo ? 2 : 1)) - 1)) : 0;   // las barras son un solo contorno (más su reflejo)
      const listas = (t - yo._t0) * Math.max(0.3, yo._vel) - (yo._plan ? yo._plan[n - 1] : 1);
      for (let k = 0; k < extras.length; k++) {
        const p = extras[k];
        if (k >= cuantas || listas < 0) { p.setAttribute('opacity', '0'); continue; }
        const w = onda(k + 1, t, S, e.musica), r = azar(semillaBase + (k + 3) * 977 + cuadroMano * 131);
        const ph = r() * TAU, pts = w.map((q, i) => { const c = transf(q[0], q[1]), o = limpio ? 0 : 0.35 * Math.sin(i * 0.11 + ph); return [c[0], c[1] + o]; });
        p.setAttribute('d', trazar(pts));
        const kk = yo._espejo ? (k + 1) >> 1 : k + 1;
        p.setAttribute('stroke-width', (g * (crayon ? 0.95 : 0.82) * Math.pow(0.8, kk)).toFixed(2));
        p.setAttribute('opacity', (Math.min(1, listas / 0.4) * (yo._espejo && (k + 1) % 2 && kk === 0 ? 0.6 : Math.max(0.35, 0.8 - kk * 0.14))).toFixed(2));
      }
      /* Textura animada: en cada cuadro de mano el grano del papel salta a otra posición y la presión varía. */
      if (cuadroMano !== yo._ultimoCuadro) {
        yo._ultimoCuadro = cuadroMano;
        const rr = azar(semillaBase + cuadroMano * 53);
        if (crayon) patron.setAttribute('patternTransform', `translate(${(rr() * 36).toFixed(1)} ${(rr() * 36).toFixed(1)})`);
        pasadas[0].setAttribute('stroke-width', (g * (crayon ? 0.95 : 0.82) * (limpio ? 1 : 1 + (rr() - 0.5) * (crayon ? 0.12 : 0.05))).toFixed(2));
        if (!crayon) { patronDestello.setAttribute('patternTransform', `translate(${(rr() * 30).toFixed(1)} ${(rr() * 30).toFixed(1)})`); destellos.setAttribute('opacity', (0.15 + rr() * 0.3).toFixed(2)); }
      }

      /* Tinta ferrosa: las partículas derivan despacio y el reflejo metálico cruza la línea. */
      if (!crayon) {
        const d0 = trazar(principal);
        hierro.setAttribute('d', d0); limaduras.setAttribute('d', d0); destellos.setAttribute('d', d0); reflejo.setAttribute('d', d0);
        if (!quieto) {
          patronHierro.setAttribute('patternTransform', `translate(${(t * 1.8 * v % 26).toFixed(2)} ${(t * 0.8 * v % 26).toFixed(2)})`);
          patronLima.setAttribute('patternTransform', `translate(${(-t * 1.2 * v % 22).toFixed(2)} ${(t * 1.1 * v % 22).toFixed(2)})`);
        }
        const fase = quieto ? 0.5 : ((t * 0.22 * v) % 1.9) - 0.45, px = fase * 130 - 20;
        grad.setAttribute('x1', px.toFixed(1)); grad.setAttribute('y1', (px * 0.4).toFixed(1));
        grad.setAttribute('x2', (px + 42).toFixed(1)); grad.setAttribute('y2', (px * 0.4 + 16).toFixed(1));
      }

      /* Cambio de estado como en una mesa de luz: la forma anterior queda como un fantasma tenue debajo
         y la mano dibuja la nueva a su ritmo; al terminar, el fantasma desaparece y se abren los ojos. */
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const q of centro) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
      yo._centro = [(x0 + x1) / 2, (y0 + y1) / 2];
      const plan = yo._plan || planDeTrazo(base), totalT = plan[n - 1];
      const tau = quieto ? totalT : (t - yo._t0) * Math.max(0.3, yo._vel);
      let frac = 1;
      if (tau < totalT) {
        let i = 1; while (i < n - 1 && plan[i] < tau) i++;
        const tramo = plan[i] - plan[i - 1] || 1;
        frac = Math.max(0, (i - 1 + (tau - plan[i - 1]) / tramo) / (n - 1));
        nuevoG.setAttribute('mask', 'url(#' + id + '-r)');
        guia.setAttribute('d', trazar(centro));
        guia.setAttribute('stroke-dasharray', (frac * 100).toFixed(2) + ' 100');
        guia.removeAttribute('stroke-dashoffset');
        guia.setAttribute('stroke-linecap', 'round');
        guia.setAttribute('stroke-width', Math.max(14, g * 2.6).toFixed(1));
      } else if (e.guion === 'flujo' && !quieto) {
        /* Línea punteada que avanza. */
        yo._flujo = (yo._flujo || 0) + dt * 16 * v;
        nuevoG.setAttribute('mask', 'url(#' + id + '-r)');
        guia.setAttribute('d', trazar(centro));
        /* Guiones redondeados: se calculan en unidades reales para que el hueco se vea con cualquier grosor. */
        let largoL = 0;
        for (let i = 1; i < n; i++) largoL += Math.hypot(centro[i][0] - centro[i - 1][0], centro[i][1] - centro[i - 1][1]);
        const u = largoL / 100, ancho = g * 1.15, tapa = ancho / 2;
        guia.setAttribute('stroke-linecap', 'round');
        guia.setAttribute('stroke-width', ancho.toFixed(2));
        guia.setAttribute('stroke-dasharray', (Math.max(0.2, (g * 2.1 - 2 * tapa) / u)).toFixed(2) + ' ' + ((g * 1.05 + 2 * tapa) / u).toFixed(2));
        guia.setAttribute('stroke-dashoffset', (-yo._flujo).toFixed(2));
      } else nuevoG.removeAttribute('mask');
      const kn = frac;
      if (yo._viejo && tau < totalT) {
        viejoG.style.display = '';
        viejo.setAttribute('d', yo._viejo.d);
        viejoG.removeAttribute('mask');
        const fantasma = tau < 0.12 ? 1 - (tau / 0.12) * 0.82 : 0.18 * (1 - tau / totalT);
        viejoG.setAttribute('opacity', Math.max(0, fantasma).toFixed(3));
      } else { yo._viejo = null; viejoG.style.display = 'none'; }
      /* Tinta húmeda detrás de la punta. */
      if (!crayon && !quieto) {
        const seco = tau - totalT;
        if (tau < totalT || seco < 0.5) {
          const largo = 16, fin = frac * 100;
          humedo.setAttribute('d', trazar(principal));
          humedo.setAttribute('stroke-dasharray', Math.min(largo, fin).toFixed(2) + ' 200');
          humedo.setAttribute('stroke-dashoffset', (-(Math.max(0, fin - largo))).toFixed(2));
          humedo.setAttribute('opacity', (tau < totalT ? 0.55 : 0.55 * (1 - seco / 0.5)).toFixed(2));
        } else humedo.setAttribute('opacity', '0');
      } else humedo.setAttribute('opacity', '0');
      const dibujando = tau < totalT;
      let cabeza = -1;
      const dib = kn;

      /* Viaje: la línea queda tenue y un tramo pleno la recorre por dentro, pintándola. */
      if (e.guion === 'viaje' && !quieto && !dibujando) {
        yo._viaje += dt * 24 * v;
        nuevoG.setAttribute('opacity', '0.28');
        repaso.setAttribute('d', trazar(principal)); repaso.setAttribute('opacity', '1');
        repaso.setAttribute('stroke-dasharray', '30 70'); repaso.setAttribute('stroke-dashoffset', (-yo._viaje).toFixed(2));
      } else { repaso.setAttribute('opacity', '0'); nuevoG.removeAttribute('opacity'); }

      if (e.punta && dib >= 1) cabeza = n - 1;
      if (cabeza >= 0) {
        punta.setAttribute('cx', centro[cabeza][0].toFixed(2)); punta.setAttribute('cy', centro[cabeza][1].toFixed(2));
        punta.setAttribute('r', (g * 0.55).toFixed(2));
      } else punta.setAttribute('r', '0');

      /* Ojos. Con ojos externos (los del componente) solo se calcula dónde van. */
      if (!yo._conOjos && !yo._ojosExternos) return;
      const o = yo._ojo, cfg = e.ojos, suave = 1 - Math.exp(-dt * 8);
      x0 = 1e9; y0 = 1e9; x1 = -1e9; y1 = -1e9;
      for (const b0 of base) { const q = transf(b0[0], b0[1]); if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
      let ox, oy, os;
      if (cfg.pos === 'arriba') {
        os = Math.max(0.85, Math.min(1.05, (x1 - x0) / 70));
        const anc = formas[yo._forma].ojos;
        const pa = anc ? transf(anc[0], anc[1]) : [(x0 + x1) / 2, y0];
        ox = pa[0];
        oy = pa[1] - (e.onda || 0) - g * 0.5 - cfg.alto * os / 2 - 5;
      }
      else {
        const anc = formas[yo._forma].ojos;
        os = Math.max(0.8, Math.min(1.05, Math.max(x1 - x0, y1 - y0) / 66));
        if (anc) { const q = transf(anc[0], anc[1]); ox = q[0]; oy = q[1]; } else { ox = (x0 + x1) / 2; oy = (y0 + y1) / 2; }
      }
      os *= formas[yo._forma].escalaOjos || 1;
      if (yo._ojosExternos) { ojosG.style.display = 'none'; yo._anclaOjos = { x: ox, y: oy, s: os, alto: cfg.alto, dibujando: tau < totalT, sonido: S }; return; }
      const cara = e.cara || {};
      /* Gestos ocasionales: una mirada, un entrecerrar, una media sonrisa. */
      if (o.manual && t > o.finManual) o.manual = null;
      if (!quieto && cara.gestos && cara.gestos.length) {
        if (o.gesto && t > o.finGesto) o.gesto = null;
        if (!o.gesto && t > o.proxGesto) { o.gesto = cara.gestos[Math.floor(Math.random() * cara.gestos.length)]; o.finGesto = t + o.gesto.dura; o.proxGesto = o.finGesto + 4 + Math.random() * 7; }
      } else o.gesto = null;
      const ges = o.manual || o.gesto || {};
      let mx = 0, my = 0;
      if (!quieto) {
        if (ges.mira) { mx = ges.mira[0]; my = ges.mira[1]; }
        else if (cfg.mira === 'orbita') { mx = 2.4 * Math.cos(t * 1.4 * v); my = -1.2 + 1.2 * Math.sin(t * 1.4 * v); }
        else if (cfg.mira === 'barrido') mx = 2 * Math.cos(t * 1.4 * v);
        else if (cfg.mira === 'curioso') {
          if (t > o.cambioMirada) { o.mirada = Math.random() < 0.45 ? [0, 0] : [(Math.random() * 2 - 1) * 2.2, (Math.random() * 2 - 1) * 1.2]; o.cambioMirada = t + 1.4 + Math.random() * 3; }
          mx = o.mirada[0]; my = o.mirada[1];
        } else { mx = cfg.mira[0]; my = cfg.mira[1]; }
        /* El cursor manda sobre la mirada curiosa (salvo un gesto). */
        if (yo._miraExterna && cfg.mira === 'curioso' && !ges.mira) { mx = yo._miraExterna[0] * 2.4; my = yo._miraExterna[1] * 1.5; }
        /* Con la música, los ojos saltan con el golpe. */
        if (S && e.musica === 'musica') my -= S.golpe * 1.6;
        /* Microsacadas: la mirada nunca está del todo quieta. */
        if (t > o.proxSacada) { o.sacada = [(Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.6]; o.proxSacada = t + 0.5 + Math.random() * 1.4; }
        mx += o.sacada[0]; my += o.sacada[1];
      }
      const rapido = 1 - Math.exp(-dt * 14);
      o.mx += (mx - o.mx) * rapido; o.my += (my - o.my) * rapido;
      const meta = k => (ges[k] !== undefined ? ges[k] : (cara[k] !== undefined ? cara[k] : (k === 'asim' ? 1 : 0)));
      const sv2 = quieto ? 1 : 1 - Math.exp(-dt * 7);
      o.ps += (meta('ps') - o.ps) * sv2; o.pi += (meta('pi') - o.pi) * sv2; o.ceja += (meta('ceja') - o.ceja) * sv2; o.asim += (meta('asim') - o.asim) * sv2;
      o.alto += (cfg.alto * (ges.escala || 1) - o.alto) * (quieto ? 1 : 1 - Math.exp(-dt * 10));
      /* Parpadeo: cierre rápido, un instante cerrado y apertura algo más lenta; a veces doble. */
      const [pMin, pMax] = cara.parpadeo || [2.4, 6], durP = cara.lento ? 0.3 : 0.2;
      if (!quieto && t > o.parpadeo) {
        o.inicioParpadeo = t;
        o.parpadeo = Math.random() < (cara.doble || 0.15) ? t + durP + 0.12 : t + pMin + Math.random() * (pMax - pMin);
      }
      let cierre = 0; const tp = (t - o.inicioParpadeo) / durP;
      if (tp >= 0 && tp < 1) cierre = tp < 0.3 ? tp / 0.3 : tp < 0.45 ? 1 : 1 - (tp - 0.45) / 0.55;
      cierre = cierre * cierre * (3 - 2 * cierre);
      o.giro = (o.giro || 0) + ((cfg.inclina || 0) - (o.giro || 0)) * suave;
      /* Los ojos aparecen cuando el lápiz termina de dibujar la forma. */
      if (dibujando && !quieto) { ojosG.setAttribute('opacity', '0'); o.x = ox; o.y = oy; o.s = os; return; }
      if (!yo._ojosAbiertos) { yo._ojosAbiertos = true; o.inicioParpadeo = t - durP * 0.45; ojosG.setAttribute('opacity', '1'); }
      if (o.x === undefined || quieto) { o.x = ox; o.y = oy; o.s = os; }
      else { const sv = 1 - Math.exp(-dt * 11); o.x += (ox - o.x) * sv; o.y += (oy - o.y) * sv; o.s += (os - o.s) * sv; }
      const sep = (Math.max(8.5, g * 1.35) * 0.82 + 2.6) * o.s, ex = o.x + o.mx * o.s, ey = o.y + o.my * o.s;
      const altoAbierto = o.alto, altoV = a => Math.max(1.2, a * (1 - cierre) + 1.2 * cierre);
      const psV = o.ps * (1 - cierre), piV = o.pi * (1 - cierre);
      pildora(ojoI, ex - sep, ey, o.s, altoV(altoAbierto), o.giro, -1, psV, piV, o.ceja);
      pildora(ojoD, ex + sep, ey + altoAbierto * (1 - o.asim) * o.s * 0.25, o.s, altoV(altoAbierto * o.asim), -o.giro, 1, psV, piV, o.ceja);
    };

    yo.estado = function (nombre) {
      if (nombre === undefined) return yo._estado;
      if (!estados[nombre] || nombre === yo._estado) return yo;
      yo._estado = nombre; yo._formaManual = null; yo._ojo.gesto = null; yo._ojo.proxGesto = yo._t + 2 + Math.random() * 4; yo._ojo.parpadeo = yo._t + 0.05;
      irA(nombreForma()); pintarEstilo(); return yo;
    };
    yo.forma = function (nombre) {
      if (nombre === undefined) return nombreForma();
      if (nombre === null) { if (yo._formaManual) { yo._formaManual = null; irA(nombreForma()); } return yo; }
      if (!formas[nombre]) return yo;
      yo._formaManual = nombre; irA(nombre); return yo;
    };
    yo.rol = function (nombre) {
      if (nombre === undefined) return yo._rol;
      if (!roles[nombre]) return yo;
      yo._rol = nombre; yo._colorManual = null; yo._etiqueta = roles[nombre].nombre;
      irA(nombreForma()); pintarEstilo(); return yo;
    };
    yo.color = function (c) {
      if (c === undefined) { const osc = (yo._tema || temaGlobal) === 'oscuro'; return yo._colorManual || (osc ? roles[yo._rol].colorOscuro || roles[yo._rol].color : roles[yo._rol].color); }
      yo._colorManual = c || null; pintarEstilo(); return yo;
    };
    yo.tema = function (x) { if (x === undefined) return yo._tema || temaGlobal; yo._tema = x === 'oscuro' || x === 'claro' ? x : null; pintarEstilo(); return yo; };
    yo.grosor = function (x) { if (x === undefined) return yo._grosor; yo._grosor = +x; pintarEstilo(); return yo; };
    yo.velocidad = function (x) { if (x === undefined) return yo._vel; yo._vel = Math.max(0.1, +x); return yo; };
    yo.textura = function (x) { if (x === undefined) return yo._textura; yo._textura = x === 'tinta' ? 'tinta' : 'crayon'; pintarEstilo(); return yo; };
    yo.ojos = function (x) { if (x === undefined) return yo._conOjos; yo._conOjos = !!x; pintarEstilo(); return yo; };
    yo.etiqueta = function (s) { if (s === undefined) return yo._etiqueta; yo._etiqueta = String(s); pintarEstilo(); return yo; };
    yo.chasquear = function () { yo._chasquido = yo._t; return yo; };
    /** Un gesto por un momento: { ps, pi, ceja, asim, mira: [x, y], escala }, durante `seg` segundos. */
    yo.expresar = function (def, seg) { yo._ojo.manual = def; yo._ojo.finManual = yo._t + (seg || 1.6); return yo; };
    yo.parpadear = function () { yo._ojo.parpadeo = yo._t; return yo; };
    /** Cuántas ondas (1–4), con qué estilo ('onda' | 'barras') y si se reflejan. */
    yo.ecualizador = function (o) { if (o.ondas != null) yo._ondas = Math.max(1, Math.min(4, Math.round(+o.ondas) || 1)); if (o.estilo) yo._estiloOnda = o.estilo === 'barras' ? 'barras' : 'onda'; if (o.espejo != null) yo._espejo = !!o.espejo; pintarEstilo(); return yo; };
    yo.redibujar = function () { yo._t0 = yo._t; yo._viejo = null; yo._plan = planDeTrazo(puntosDe(yo._forma, n)); yo._ojosAbiertos = false; return yo; };
    yo.destruir = function () { activos.delete(yo); if (vigia) vigia.unobserve(el); el.textContent = ''; delete el.__grafito; };

    const ahora = performance.now() / 1000;
    yo._t = ahora;
    yo._forma = nombreForma();
    yo._t0 = op.dibujarAlInicio === false ? ahora - 5 : ahora;
    yo._plan = planDeTrazo(puntosDe(yo._forma, n));
   
    const c0 = estados[yo._estado].ojos;
    yo._ojo.alto = c0.alto;
    pintarEstilo();
    el.__grafito = yo; yo._repintar = pintarEstilo; yo._svg = svg; yo._tinta = () => yo._textura === 'tinta' ? ojoI.dataset.color || svg.style.color : svg.style.color;
    if (vigia) vigia.observe(el);
    activos.add(yo); arrancar();
    yo._cuadro(ahora, 0.016);
    return yo;
  }

  const Motor = {
    crear, formas, roles, estados,
    tema(x) { if (x === undefined) return temaGlobal; temaGlobal = x === 'oscuro' ? 'oscuro' : 'claro'; activos.forEach(a => a._repintar()); return temaGlobal; },
    registrarForma(nombre, def) { formas[nombre] = { cerrada: !!def.cerrada, ojos: def.ojos, escalaOjos: def.escalaOjos, anima: def.anima, trazo: def.trazo }; Object.keys(cache).forEach(k => { if (k.indexOf(nombre + ':') === 0) delete cache[k]; }); },
    registrarEstado(nombre, def) { estados[nombre] = Object.assign({ texto: nombre, hierve: 4, ojos: { pos: 'centro', alto: 24, mira: [0, 0] } }, def); },
    registrarRol(nombre, def) { roles[nombre] = def; },
    ayudas: { poligono, parametrica, radial }
  };
  global.ElementUI = global.ElementUI || {};
  global.ElementUI.__grafitoMotor = Motor;
  if (!global.Grafito) global.Grafito = Motor;   // la API original (Grafito.crear) sigue funcionando
})(window);

/* ---------- El componente: data-element-grafito + data-grafito-* (como los demás avatares de Element) ---------- */
(() => {
  'use strict';
  if (window.ElementUI?.Grafito) return;
  const M = window.ElementUI.__grafitoMotor;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const darkMQ = matchMedia('(prefers-color-scheme: dark)');

  /* Estados generales (los de Bismuto, Xenón y Mercurio) y propios del lápiz. */
  const STATES = ['idle', 'listening', 'thinking', 'speaking', 'music', 'working', 'reviewing', 'waiting', 'delivering', 'success', 'error', 'off'];
  const MOTOR = { idle: 'reposo', listening: 'escuchando', thinking: 'pensando', speaking: 'hablando', music: 'musica', working: 'trabajando',
    reviewing: 'revisando', waiting: 'esperando', delivering: 'entregando', success: 'listo', error: 'bloqueado', off: 'dormido' };
  const DESDE_MOTOR = Object.fromEntries(Object.entries(MOTOR).map(([k, v]) => [v, k]));
  const LABELS = { idle: 'en reposo', listening: 'escuchando', thinking: 'pensando', speaking: 'hablando', music: 'siguiendo la música', working: 'trabajando',
    reviewing: 'revisando', waiting: 'esperando', delivering: 'entregando', success: 'listo', error: 'error', off: 'dormido' };
  const ROLES = Object.keys(M.roles);
  const TEXTURES = ['crayon', 'tinta'];
  const WAVE_STYLES = ['onda', 'barras'];

  /* ---------- Rostro: el de todos los avatares de Element (motor de Mercurio), con la forma de ojo de ASCII 2D ----------
   * Cada ojo es la pieza modular de ASCII (un rectángulo con las esquinas escalonadas) en un plano: no se tapa con
   * párpados, se recorta. Arriba con un corte recto (lid) o inclinado (slant: + enojo, − tristeza), abajo en arco al
   * sonreír (happy), y desde arriba y abajo a la vez al parpadear o cerrarse (open). */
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
        look.wt -= dt;
        if (look.wt <= 0) { look.wt = 0.7 + Math.random() * 2.6; look.wx = (Math.random() * 2 - 1) * 0.5; look.wy = (Math.random() * 2 - 1) * 0.3; }
        const wa = calm ? p.wander * 0.3 : p.wander;
        const tx = Math.max(-1, Math.min(1, p.lx + look.wx * wa)), ty = Math.max(-1, Math.min(1, p.ly + look.wy * wa));
        look.x = faceMix(look.x, tx, 1 - Math.exp(-dt * p.rate)); look.y = faceMix(look.y, ty, 1 - Math.exp(-dt * p.rate));
        if (p.blink > 0.01) { blinkNext -= dt * p.blink; if (blinkNext <= 0) { face.blink(); blinkNext = 1.8 + Math.random() * 4.2; } }
        if (blinkT < 1) blinkT = Math.min(1, blinkT + dt / blinkLen);
      },
      blinkAmt() {
        if (blinkT >= 1) return 0;
        const q = blinkLen > 0.3 ? (blinkT * 2) % 1 : blinkT;
        return Math.pow(Math.sin(Math.PI * Math.min(1, q * 1.15)), 0.6);
      },
    };
    return face;
  }
  // La pieza modular de ASCII (13.21 × 21.15, esquinas escalonadas), en coordenadas 0–1.
  const MOD = [[.257, 0], [.743, 0], [.743, .134], [1, .134], [1, .866], [.743, .866], [.743, 1], [.257, 1], [.257, .866], [0, .866], [0, .134], [.257, .134]];
  function eyeContour(a, b, e, inSign, band) {
    const h = b * band;
    const lid = u => -b + e.lid * b + e.slant * b * 0.5 * u * inSign + Math.abs(e.slant) * b * 0.5;
    const smile = u => b - e.happy * b * (0.5 + 0.06 * (1 - u * u));
    const pts = [];
    for (let i = 0; i < MOD.length; i++) {
      const A = MOD[i], B2 = MOD[(i + 1) % MOD.length];
      for (let k = 0; k < 4; k++) {
        const q = k / 4, x = ((A[0] * (1 - q) + B2[0] * q) - .5) * 2 * a;
        let y = ((A[1] * (1 - q) + B2[1] * q) - .5) * 2 * b;
        const u = x / Math.max(.001, a);
        y = Math.max(-h, Math.min(h, y));
        y = Math.max(lid(u), Math.min(smile(u), y));
        pts.push([x, y]);
      }
    }
    return pts;
  }

  /* Sensibilidad del ecualizador: los mismos ajustes que Mercurio y Bismuto. */
  const SENS_PRESETS = {
    auto:   { low: 1,   mid: 1,   high: 1,   beat: .12, smooth: 1 },
    musica: { low: 1,   mid: 1,   high: 1,   beat: .12, smooth: 1 },
    voz:    { low: .8,  mid: 1.2, high: .9,  beat: .1,  smooth: 1.1 },
    graves: { low: 1.2, mid: .9,  high: .85, beat: .14, smooth: .95 },
    suave:  { low: .95, mid: 1.1, high: 1.1, beat: .1,  smooth: 1.2 },
    fuerte: { low: 1,   mid: 1,   high: .9,  beat: .15, smooth: 1 },
  };
  const SENS_KEYS = Object.keys(SENS_PRESETS);
  const DEFAULTS = { state: 'idle', role: 'ejecutor', texture: 'crayon', color: '', theme: 'auto', thickness: 8, speed: 1, eyes: true, pointer: 'window',
    waves: 1, waveStyle: 'onda', mirror: false, sensitivity: 'auto', paused: false, intro: true, eyesOpacity: 1, eyesColor: '', eyesAuto: true };

  /* Colores: cualquier color de CSS → #rrggbb (el motor aclara y oscurece en hexadecimal). */
  let probe = null;
  const toHex = c => {
    probe = probe || document.createElement('canvas').getContext('2d');
    probe.fillStyle = '#000'; probe.fillStyle = c; const h = probe.fillStyle;
    if (h[0] === '#') return h;
    const m = h.match(/[\d.]+/g); if (!m) return null;
    return '#' + m.slice(0, 3).map(v => (+v | 0).toString(16).padStart(2, '0')).join('');
  };

  /* Audio: micrófono, un <audio>/<video>, un MediaStream o un AudioNode. */
  let sharedAC = null;
  const mediaNodes = new WeakMap();
  const audioCtx = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('ElementUI.Grafito: este navegador no tiene Web Audio.');
    if (!sharedAC || sharedAC.state === 'closed') sharedAC = new AC();
    if (sharedAC.state === 'suspended') sharedAC.resume().catch(() => {});
    return sharedAC;
  };

  class Grafito {
    constructor(root, options) {
      if (root.__euiGrafito) { if (options) root.__euiGrafito.update(options); return root.__euiGrafito; }
      this.root = root; root.__euiGrafito = this;
      root.classList.add('eui-grafito');
      this.host = document.createElement('div'); this.host.className = 'eui-grafito-svg';
      this.live = document.createElement('div'); this.live.className = 'eui-grafito-live'; this.live.setAttribute('aria-live', 'polite');
      root.append(this.host, this.live);
      this.options = Object.assign({}, DEFAULTS);
      this._listeners = {};
      this._state = 'idle';
      this._audio = null;
      this._ptr = { at: 0, x: 0, y: 0 };
      const o = Object.assign({}, DEFAULTS, readAttrs(root), options || {});
      this._m = M.crear(this.host, { rol: ROLES.includes(o.role) ? o.role : 'ejecutor', textura: o.texture, estado: MOTOR[o.state] || 'reposo',
        grosor: +o.thickness || 8, dibujarAlInicio: !(o.intro === false || o.intro === 'false') });
      this._sound = { bandas: new Float32Array(24), nivel: 0, golpe: 0, forma: new Float32Array(64) };
      this._m._ojosExternos = true;
      this._face = createFace(); this._music = { happy: false, next: 0, step: 0 }; this._lastT = performance.now();
      const NSV = 'http://www.w3.org/2000/svg';
      this._eyesG = document.createElementNS(NSV, 'g'); this._eyesG.setAttribute('class', 'eui-grafito-eyes');
      this._eyeP = [document.createElementNS(NSV, 'path'), document.createElementNS(NSV, 'path')];
      this._eyeP.forEach(e => { e.setAttribute('stroke-linejoin', 'round'); this._eyesG.appendChild(e); });
      this._m._svg.appendChild(this._eyesG);
      this._peak = .25; this._avgLow = 0; this._lastBeat = 0;
      this.update(o);
      this._bind();
      this._applyTheme();
      this._label();
      this._raf = requestAnimationFrame(t => this._loop(t));
    }

    _bind() {
      this._onMove = e => {
        const mode = this.options.pointer; if (!mode) return;
        const r = this.root.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (mode === 'element' && !inside) { this._ptr.at = 0; return; }
        const w = Math.max(r.width, 1), h = Math.max(r.height, 1);
        this._ptr.x = clamp((e.clientX - (r.left + w / 2)) / (w * (inside ? .5 : 1.4)), -1, 1);
        this._ptr.y = clamp((e.clientY - (r.top + h / 2)) / (h * (inside ? .5 : 1.4)), -1, 1);
        this._ptr.at = performance.now();
      };
      this._onClick = () => { this.express('sorpresa', 700); this._emit('tap', {}); };
      addEventListener('pointermove', this._onMove, { passive: true });
      this.root.addEventListener('click', this._onClick);
      this._themeMO = new MutationObserver(() => this._applyTheme());
      this._themeMO.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      this._onScheme = () => this._applyTheme(); darkMQ.addEventListener?.('change', this._onScheme);
      this._mo = new MutationObserver(ms => this.update(readAttrs(this.root, [...new Set(ms.map(m => m.attributeName.replace('data-grafito-', '')))])));
      this._mo.observe(this.root, { attributes: true, attributeFilter: ATTRS.map(a => 'data-grafito-' + a) });
    }

    _applyTheme() {
      const o = this.options;
      const page = this.root.closest('[data-theme]')?.dataset.theme;
      const mode = o.theme === 'dark' || o.theme === 'light' ? o.theme : (page === 'dark' || page === 'light') ? page : (darkMQ.matches ? 'dark' : 'light');
      this._mode = mode;
      this._m.tema(mode === 'dark' ? 'oscuro' : 'claro');
      const cssColor = getComputedStyle(this.root).getPropertyValue('--eui-grafito-color').trim();
      const c = o.color || (cssColor && cssColor !== 'auto' ? cssColor : '');
      this._m.color(c ? toHex(c) : null);
    }

    _label() {
      const name = this.root.getAttribute('data-grafito-label') || 'Grafito';
      this._m.etiqueta(name);
      if (this.root.hasAttribute('aria-label')) this.host.querySelector('svg')?.removeAttribute('aria-label');
      this.root.dataset.grafitoState = this._state;
    }
    _announce(text) { this.live.textContent = ''; setTimeout(() => { this.live.textContent = text; }, 40); }
    _emit(name, detail) {
      (this._listeners[name] || []).forEach(fn => { try { fn(detail); } catch (e) { console.error(e); } });
      this.root.dispatchEvent(new CustomEvent('eui-grafito:' + name, { detail }));
    }

    /* Cada cuadro: el cursor para la mirada y el audio para el ecualizador. El dibujo lo hace el reloj del motor. */
    _loop(now) {
      this._raf = requestAnimationFrame(t => this._loop(t));
      const m = this._m;
      m._miraExterna = this.options.pointer && now - this._ptr.at < 3500 ? [this._ptr.x, this._ptr.y] : null;
      if (this._audio) this._readAudio(); else m._sonido = null;
      const dt = Math.min(.05, (now - this._lastT) / 1000); this._lastT = now;
      if (!this.options.paused) this._drawFace(dt, now);
    }

    /* ---------- rostro ---------- */
    _facePose(now) {
      const st = this._state, t = now / 1000;
      // Los estados solo cambian adónde mira y cuánto parpadea; la forma del ojo la cambian las expresiones
      let p;
      switch (st) {
        case 'listening': p = { wander: .25, rate: 8 }; break;
        case 'thinking':  p = { lx: Math.sin(t * 1.25) * .6, ly: -.6, blink: .4, rate: 5 }; break;
        case 'speaking':  p = { wander: .5, rate: 7 }; break;
        case 'music':     p = { lx: Math.sin(t * 1.2) * .25, wander: .3, blink: .6, rate: 6 }; break;
        case 'working':   p = { lx: .45, ly: .45, wander: .15, blink: .6, rate: 8 }; break;
        case 'reviewing': p = { lx: Math.sin(t * 1.4) * .8, ly: .1, rate: 7 }; break;
        case 'waiting':   p = { wander: 1, ly: -.15, blink: 1.3, rate: 5 }; break;
        case 'delivering':p = { lx: .7, wander: .1, rate: 8 }; break;
        case 'success':   p = { happy: 1, ly: -.12, rate: 8 }; break;
        case 'error':     p = { ly: .4, blink: .6 }; break;
        case 'off':       p = { open: .15, ly: .3, wander: 0, blink: 0, rate: 3 }; break;
        default:          p = { wander: .8, rate: 6 };
      }
      const m = this._m;
      if (m._miraExterna && !['thinking', 'off', 'working', 'reviewing'].includes(st)) Object.assign(p, { lx: m._miraExterna[0] * .9, ly: m._miraExterna[1] * .8, wander: .05, rate: 9 });
      return pose(p);
    }
    _drawFace(dt, now) {
      const f = this._face, A = this._m._anclaOjos, on = !!this.options.eyes && A && !A.dibujando;
      f.step(dt, on, this._facePose(now), false);
      if (!A || f.on < .01) { this._eyesG.style.display = 'none'; return; }
      this._eyesG.style.display = '';
      const bl = f.blinkAmt(), L = f.look, unit = 7.6 * A.s, aspect = .5, spread = 8.8 * A.s;
      // Color de los ojos: automático (el de la línea, que cambia con el tema y el rol) o el que se elija
      const fill = this.options.eyesAuto || !this.options.eyesColor ? this._m._tinta() : this.options.eyesColor;
      for (let i = 0; i < 2; i++) {
        const e = f.eyes[i], side = i ? 1 : -1, inSign = -side;
        // Plano 2D: mirar corre el rostro y achica un poco el ojo del lado lejano (escorzo leve)
        // Plano 2D: los dos ojos se desplazan juntos hacia donde miran; no giran ni se achican
        const cx = A.x + side * spread + L.x * 3.2 * A.s, cy = A.y + L.y * 2.4 * A.s;
        const b = unit * e.size * Math.max(1, Math.min(1.3, e.open)), a = unit * e.size * aspect * e.w;
        const band = Math.max(.07, Math.min(1, e.open) * (1 - bl) * f.on);
        const pts = eyeContour(a, b, e, inSign, band);
        this._eyeP[i].setAttribute('d', 'M' + pts.map(q => (cx + q[0]).toFixed(2) + ' ' + (cy + q[1]).toFixed(2)).join('L') + 'Z');
        this._eyeP[i].setAttribute('fill', fill);
      }
      this._eyesG.setAttribute('opacity', (clamp(this.options.eyesOpacity, 0, 1) * Math.min(1, f.on * 1.5)).toFixed(3));
    }

    _readAudio() {
      const a = this._audio, s = this._sound, S = SENS_PRESETS[this.options.sensitivity] || SENS_PRESETS.auto;
      a.an.getByteFrequencyData(a.freq);
      a.an.getFloatTimeDomainData(a.buf);
      const ny = a.an.context.sampleRate / 2, bins = a.freq.length;
      let maxB = 0; const raw = new Float32Array(24);
      for (let b = 0; b < 24; b++) {
        // bandas logarítmicas de 40 Hz a 12 kHz
        const f0 = 40 * Math.pow(300, b / 24), f1 = 40 * Math.pow(300, (b + 1) / 24);
        const i0 = Math.max(1, Math.floor(f0 / ny * bins)), i1 = Math.max(i0 + 1, Math.ceil(f1 / ny * bins));
        let sum = 0; for (let i = i0; i < i1 && i < bins; i++) sum += a.freq[i];
        const u = b / 23, w = u < .33 ? S.low : u < .7 ? S.mid : S.high;
        raw[b] = sum / (i1 - i0) / 255 * w; if (raw[b] > maxB) maxB = raw[b];
      }
      // Cada banda contra su propio techo (los agudos también se mueven), sin inflar el ruido cuando hay silencio
      this._peak = Math.max(maxB, this._peak * .996, .06);
      const bp = this._bandPeak || (this._bandPeak = new Float32Array(24).fill(.05));
      const bf = this._bandFloor || (this._bandFloor = new Float32Array(24));
      const up = .6 / S.smooth, down = .16 / S.smooth;
      for (let b = 0; b < 24; b++) {
        // Altura = cuánto sube la banda sobre su propio piso (dinámica) mezclada con su peso en el espectro (forma)
        bp[b] = Math.max(raw[b], bp[b] * .99, .02);
        bf[b] = raw[b] < bf[b] ? raw[b] : bf[b] + (raw[b] - bf[b]) * .012;
        const dyn = (raw[b] - bf[b]) / Math.max(bp[b] - bf[b], .05);
        const v = clamp(.6 * dyn + .4 * raw[b] / this._peak, 0, 1);
        s.bandas[b] += (v - s.bandas[b]) * (v > s.bandas[b] ? up : down);
      }
      let rms = 0; for (let i = 0; i < a.buf.length; i++) rms += a.buf[i] * a.buf[i];
      rms = Math.sqrt(rms / a.buf.length);
      s.nivel += (clamp(rms * 4.5, 0, 1) - s.nivel) * .35;
      // Golpe: los graves por encima de su media reciente
      const low = (raw[0] + raw[1] + raw[2] + raw[3]) / 4;
      this._avgLow = this._avgLow * .96 + low * .04;
      const hit = low - this._avgLow > S.beat && performance.now() - this._lastBeat > 180;
      if (hit) { this._lastBeat = performance.now(); s.golpe = 1; this._emit('beat', { strength: +clamp((low - this._avgLow) / .3, 0, 1).toFixed(2) }); if (this._state === 'music' && Math.random() < .05 && performance.now() - (this._lastBlink || 0) > 2500) { this._lastBlink = performance.now(); this._face.blink(); } }
      else s.golpe *= .86;
      this._m._sonido = s;
    }

    /* ---------- API ---------- */
    update(o = {}) {
      const op = this.options, m = this._m;
      let theme = false, eq = false;
      const bool = v => !(v === false || /^(false|none|off|no|0)$/i.test(String(v)));
      for (const [k, v] of Object.entries(o)) {
        switch (k) {
          case 'state': if (v) this.setState(v); break;
          case 'role': if (ROLES.includes(v) && v !== op.role) { op.role = v; m.rol(v); theme = true; } break;
          case 'texture': op.texture = TEXTURES.includes(v) ? v : 'crayon'; m.textura(op.texture); break;
          case 'color': case 'tone': op.color = v == null ? '' : String(v).trim(); theme = true; break;
          case 'theme': op.theme = ['dark', 'light'].includes(v) ? v : 'auto'; theme = true; break;
          case 'thickness': { const n = parseFloat(v); if (isFinite(n)) { op.thickness = clamp(n, 3, 16); m.grosor(op.thickness); } break; }
          case 'speed': { const n = parseFloat(v); if (isFinite(n)) { op.speed = clamp(n, .1, 3); m.velocidad(op.speed); } break; }
          case 'face': case 'eyes': { const b = bool(v); if (b && !op.eyes) this._face?.blink(); op.eyes = b; break; }
          case 'eyes-color': case 'eyesColor': case 'face-color': case 'faceColor': {
            const c = String(v || '').trim();
            if (!c || c === 'auto') { op.eyesColor = ''; op.eyesAuto = true; }
            else { op.eyesColor = c; const d = this.root.dataset; if (!('eyes-auto' in o || 'eyesAuto' in o || 'face-auto' in o || 'faceAuto' in o || d.grafitoEyesAuto != null || d.grafitoFaceAuto != null)) op.eyesAuto = false; }   // elegir un color apaga el automático, salvo que se pida
            break;
          }
          case 'eyes-auto': case 'eyesAuto': case 'face-auto': case 'faceAuto': op.eyesAuto = bool(v); break;
          case 'face-opacity': case 'faceOpacity': case 'eyes-opacity': case 'eyesOpacity': { const n = parseFloat(v); if (isFinite(n)) op.eyesOpacity = clamp(n, 0, 1); break; }
          case 'pointer': op.pointer = v === false || /^(false|none|no)$/i.test(String(v)) ? false : v === 'element' ? 'element' : 'window'; break;
          case 'waves': { const n = Math.round(+v); op.waves = isFinite(n) ? clamp(n, 1, 4) : 1; eq = true; break; }
          case 'wave-style': case 'waveStyle': op.waveStyle = WAVE_STYLES.includes(v) ? v : 'onda'; eq = true; break;
          case 'mirror': op.mirror = bool(v); eq = true; break;
          case 'sensitivity': op.sensitivity = SENS_PRESETS[v] ? v : 'auto'; break;
          case 'voice': this.setVoice(v); break;
          case 'paused': op.paused = bool(v) && v !== undefined; m.pausado = op.paused; break;
          case 'intro': op.intro = bool(v); break;
          case 'label': this._label(); break;
        }
      }
      if (eq) m.ecualizador({ ondas: op.waves, estilo: op.waveStyle, espejo: op.mirror });
      if (theme && this._mo) this._applyTheme();
      this._emit('update', { options: Object.assign({}, op) });
      return this;
    }
    setState(state) {
      const s = STATES.includes(state) ? state : DESDE_MOTOR[state];
      if (!s) throw new Error(`ElementUI.Grafito: estado desconocido «${state}». Usa: ${STATES.join(', ')}`);
      if (s === this._state) return this;
      const previous = this._state;
      this._state = this.options.state = s;
      clearTimeout(this._then);
      this._m.estado(MOTOR[s]);
      this._face.blink();
      if (s === 'success') this.express('feliz', 1400);
      if (this.root.dataset.grafitoState !== s) this._label();
      this._announce(LABELS[s]);
      this._emit('state', { state: s, previous });
      return this;
    }
    getState() { return this._state; }
    /** Listo: dibuja el check y sonríe; después vuelve a `then` (por defecto, idle). */
    succeed(ms = 1800, then = 'idle') { this.setState('success'); this._then = setTimeout(() => { if (this._state === 'success') this.setState(then); }, ms); return this; }
    fail() { this.setState('error'); this.express('triste', 1200); return this; }
    /** Nivel de voz 0–1 cuando no hay audio que analizar (null: vuelve al audio o al pulso automático). */
    setVoice(level) { this._m._vozManual = level == null || level === '' || level === 'null' ? null : clamp(+level, 0, 1); return this; }
    /** La mano borra y vuelve a dibujar la forma actual. */
    redraw() { this._m.redibujar(); return this; }
    pulse() { return this.redraw(); }
    express(name, ms = 1600) {
      if (!this._face.express(name, ms)) console.warn(`ElementUI.Grafito: no existe la expresión «${name}». Usa: ${Object.keys(EXPRESSIONS).join(', ')}`);
      return this;
    }
    blink() { this._face.blink(); return this; }
    pause() { this.options.paused = true; this._m.pausado = true; return this; }
    resume() { this.options.paused = false; this._m.pausado = false; return this; }

    async useMicrophone() {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      this.connect(stream); this._audio.mic = stream;
      return this;
    }
    stopMicrophone() { if (this._audio?.mic) this.disconnect(); return this; }
    get microphoneOn() { return !!this._audio?.mic; }
    /** Un <audio>/<video>, un MediaStream o un AudioNode. */
    connect(source) {
      this.disconnect();
      const ac = audioCtx(); let node;
      const media = source instanceof HTMLMediaElement;
      if (media) {
        node = mediaNodes.get(source);
        if (!node) { node = ac.createMediaElementSource(source); node.connect(ac.destination); mediaNodes.set(source, node); }
      } else if (window.MediaStream && source instanceof MediaStream) node = ac.createMediaStreamSource(source);
      else if (window.AudioNode && source instanceof AudioNode) node = source;
      else throw new Error('ElementUI.Grafito: connect() acepta un <audio>/<video>, un MediaStream o un AudioNode.');
      const an = ac.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = .55;
      node.connect(an);
      this._audio = { node, an, buf: new Float32Array(an.fftSize), freq: new Uint8Array(an.frequencyBinCount), element: media ? source : null };
      if (media) { this._onEnded = () => this._emit('audio-end', {}); source.addEventListener('ended', this._onEnded); }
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
      stream.getVideoTracks().forEach(t => { t.stop(); stream.removeTrack(t); });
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
      this._audio = null; this._m._sonido = null; this._emit('audio-end', {});
      return this;
    }
    get audio() { const a = this._audio, s = this._sound; return a ? { level: +s.nivel.toFixed(3), beat: +s.golpe.toFixed(3), bands: Array.from(s.bandas, v => +v.toFixed(3)), microphone: !!a.mic, element: a.element, node: a.node } : null; }

    on(name, fn) { (this._listeners[name] = this._listeners[name] || []).push(fn); return () => this.off(name, fn); }
    off(name, fn) { this._listeners[name] = (this._listeners[name] || []).filter(f => f !== fn); return this; }
    destroy() {
      cancelAnimationFrame(this._raf); clearTimeout(this._then); this.disconnect();
      removeEventListener('pointermove', this._onMove); this.root.removeEventListener('click', this._onClick);
      darkMQ.removeEventListener?.('change', this._onScheme); this._themeMO.disconnect(); this._mo.disconnect();
      this._m.destruir(); this.host.remove(); this.live.remove(); this.root.classList.remove('eui-grafito');
      delete this.root.__euiGrafito;
    }
  }

  const ATTRS = ['state', 'role', 'texture', 'color', 'theme', 'thickness', 'speed', 'eyes', 'eyes-opacity', 'eyes-color', 'eyes-auto', 'face', 'face-opacity', 'face-color', 'face-auto', 'pointer', 'waves', 'wave-style', 'mirror', 'sensitivity', 'voice', 'label', 'paused', 'intro'];
  const camel = a => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  function readAttrs(root, only) {
    const d = root.dataset, o = {};
    for (const a of only || ATTRS) {
      if (!ATTRS.includes(a)) continue;
      const v = d['grafito' + camel('-' + a).replace(/^./, c => c.toUpperCase())];
      if (v != null) o[a] = v;
    }
    return o;
  }

  const mount = (scope = document, options) =>
    (scope.matches && scope.matches('[data-element-grafito]') ? [scope] : Array.from(scope.querySelectorAll('[data-element-grafito]'))).map(el => new Grafito(el, options));
  const get = el => el && el.__euiGrafito;
  const create = (el, options) => { if (typeof el === 'string') el = document.querySelector(el); el.setAttribute('data-element-grafito', ''); return new Grafito(el, options); };
  window.ElementUI.Grafito = { mount, get, create, states: STATES, labels: LABELS, roles: ROLES, textures: TEXTURES, waveStyles: WAVE_STYLES,
    expressions: Object.keys(EXPRESSIONS), sensitivities: SENS_KEYS, defaults: DEFAULTS, engine: M, Grafito };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mount());
  else mount();
})();
