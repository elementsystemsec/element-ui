/*!
 * ELEMENT UI · AVATARS / Xenón
 * El avatar de un agente que crea agentes y subagentes: una esfera de cubos alrededor de un orbe de perla.
 * Los cubos sólidos son agentes; los subagentes son octaedros que salen a la página como prismas pequeños:
 * seleccionan, dan clic, arrastran y escriben sobre elementos reales y vuelven a rearmarse. Muestra su estado, sus créditos y lo que le pasa
 * (error, sin conexión, dormido, esperando aprobación).
 * Sin dependencias · MIT · ELEMENT SYSTEMS
 */
(() => {
  'use strict';
  if (window.ElementUI?.Xenon) return;

  /* =========================================================================
     Utilidades compartidas
     ========================================================================= */
  const add = (a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub = (a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul = (a,s)=>[a[0]*s,a[1]*s,a[2]*s];
  const dot = (a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm = a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];};
  const rotAxis = (v,k,t)=>{const c=Math.cos(t),s=Math.sin(t);return add(add(mul(v,c),mul(cross(k,v),s)),mul(k,dot(k,v)*(1-c)));};
  const clamp = (x,a,b)=>Math.max(a,Math.min(b,x));
  const mix = (a,b,t)=>a+(b-a)*t;
  const mixC = (a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
  const mix3 = mixC;
  const rgb = c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;
  const rgba = (c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${clamp(a,0,1).toFixed(3)})`;
  const easeOut = x => 1 - Math.pow(1-x, 3);
  const smoothstep = x => x*x*(3 - 2*x);
  const sleep = ms => new Promise(r=>setTimeout(r, ms));

  /* ---------- audio compartido: un solo AudioContext y cada <audio>/<video> conectado una vez ---------- */
  let sharedAC = null;
  const mediaNodes = new WeakMap();
  const audioCtx = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('ElementUI.Xenon: este navegador no tiene Web Audio.');
    if (!sharedAC || sharedAC.state === 'closed') sharedAC = new AC();
    if (sharedAC.state === 'suspended') sharedAC.resume().catch(() => {});
    return sharedAC;
  };
  const BANDS = 16;
  // 16 bandas logarítmicas de 45 Hz a 12 kHz: abajo de la esfera los graves, arriba los agudos
  const bandEdges = sr => { const e = []; for (let i=0;i<=BANDS;i++) e.push(45*Math.pow(12000/45, i/BANDS)); return e.map(f => f/(sr/2)); };
  const iri = (pal, x) => { x = ((x%1)+1)%1*pal.length; const i = Math.floor(x); return mixC(pal[i], pal[(i+1)%pal.length], x-i); };
  const heartbeat = t => { const p = t % 1.7; return Math.exp(-Math.pow((p-.08)/.05,2)) + .6*Math.exp(-Math.pow((p-.3)/.05,2)); };
  const parseColor = s => { const m = String(s).match(/\d+(\.\d+)?/g); return m && m.length >= 3 ? m.slice(0,3).map(Number) : null; };

  const THEMES = {
    // oscuro: perla; claro: negro metálico mate
    dark: {
      metal:[52,53,57], shadow:[7,7,8], edge:[150,152,158], fog:[11,10,18],
      core:[64,66,71], coreDark:[5,5,6], coreHi:[170,173,180], glow:[170,175,185], grain:.035,
      ink:{ silver:[226,222,230], orange:[242,154,107] },
      pearl:{ base:[232,228,222], shadow:[92,88,98], hi:[255,253,250],
        iri:[[246,206,220],[200,220,246],[208,240,224],[246,230,200]] },
    },
    light: {
      metal:[60,61,65], shadow:[8,8,9], edge:[140,142,148], fog:[226,222,226],
      core:[66,68,73], coreDark:[6,6,7], coreHi:[175,178,184], glow:[255,255,255], grain:.035,
      ink:{ silver:[26,27,30], orange:[221,99,48] },
    },
  };
  // Colores de agente en versión nácar: [base, brillo]
  const PEARL_TONES = {
    coral:    [[236,146,124],[255,214,206]],
    azul:     [[118,160,232],[206,224,255]],
    verde:    [[104,196,160],[208,244,226]],
    violeta:  [[160,136,230],[226,214,255]],
    ambar:    [[226,180,100],[255,236,196]],
    turquesa: [[ 92,190,204],[204,240,244]],
    rosa:     [[222,128,176],[255,212,232]],
  };
  const TONE_KEYS = Object.keys(PEARL_TONES);
  const AMBER = [255,172,86];
  const ERR = [238,98,98];
  const LABELS = { idle:'en reposo', listening:'escuchando', thinking:'pensando', speaking:'hablando', error:'error' };
  const TARGET = {
    idle:      { spin:.10, breathe:.012, coreGlow:.5,  coreScale:1,    contract:0,    wave:0, think:0, listen:0, idle:1 },
    listening: { spin:.05, breathe:.02,  coreGlow:.85, coreScale:1.1,  contract:.05,  wave:0, think:0, listen:1, idle:0 },
    thinking:  { spin:.32, breathe:.006, coreGlow:.35, coreScale:.86,  contract:-.02, wave:0, think:1, listen:0, idle:0 },
    speaking:  { spin:.10, breathe:.01,  coreGlow:.8,  coreScale:1,    contract:0,    wave:1, think:0, listen:0, idle:0 },
    error:     { spin:.04, breathe:.004, coreGlow:.6,  coreScale:.95,  contract:.02,  wave:0, think:0, listen:0, idle:0 },
  };
  // Nivel de detalle según el tamaño en pantalla
  const LODS = {
    large:  { tier:2, scale:1,    fill:.31, core:1,    minLw:1,   hidden:1,  back:1,   edge:1,  touch:1,  clear:0 },
    medium: { tier:2, scale:1.05, fill:.33, core:1.08, minLw:1.2, hidden:.4, back:.6,  edge:.8, touch:1,  clear:.25 },
    small:  { tier:1, scale:1.3,  fill:.36, core:1.25, minLw:1.5, hidden:0,  back:.15, edge:.5, touch:.6, clear:.75 },
    icon:   { tier:0, scale:2.1,  fill:.44, core:1.7,  minLw:1.6, hidden:0,  back:0,   edge:0,  touch:0,  clear:1 },
  };
  const LOD_KEYS = ['scale','fill','core','minLw','hidden','back','edge','touch','clear'];
  const pickLevel = px => px >= 480 ? 'large' : px >= 290 ? 'medium' : px >= 145 ? 'small' : 'icon';
  const FACES = [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];
  const FACE_N = [[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]];
  const LIGHT = norm([-.5,.75,.55]);
  const HALF = norm(add(LIGHT,[0,0,1]));
  const busyTargets = new WeakSet();          // elementos que algún subagente está editando (entre todos los orbes)
  const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const darkMQ = matchMedia('(prefers-color-scheme: dark)');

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

  /* =========================================================================
     Capa de pantalla compartida: punteros, selecciones y etiquetas de todos los orbes
     ========================================================================= */
  const Overlay = {
    engines: new Set(), canvas: null, ctx: null, raf: 0, last: 0, W: 0, H: 0, dpr: 1, dirty: false,
    add(e){
      this.engines.add(e);
      if (!this.canvas){
        const c = document.createElement('canvas');
        c.setAttribute('aria-hidden', 'true');
        c.dataset.euiXenonOverlay = '';
        c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000';
        document.body.appendChild(c);
        this.canvas = c; this.ctx = c.getContext('2d');
      }
      if (!this.raf){ this.last = performance.now(); this.raf = requestAnimationFrame(t => this.loop(t)); }
    },
    remove(e){
      this.engines.delete(e);
      if (!this.engines.size){ cancelAnimationFrame(this.raf); this.raf = 0; this.canvas?.remove(); this.canvas = null; }
    },
    loop(now){
      this.raf = requestAnimationFrame(t => this.loop(t));
      const dt = Math.min(.05, (now - this.last)/1000); this.last = now;
      const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(innerWidth*dpr), H = Math.round(innerHeight*dpr);
      if (W !== this.W || H !== this.H){ this.W = this.canvas.width = W; this.H = this.canvas.height = H; this.dpr = dpr; }
      const busy = [...this.engines].some(e => e.fxBusy());
      if (!busy && !this.dirty) return;
      this.ctx.clearRect(0, 0, W, H);
      this.dirty = busy;
      const placed = [];
      for (const e of this.engines){
        try { e.drawFx(this.ctx, dt, this.dpr, W, H, placed); } catch (err) { console.error('[ElementUI.Xenon]', err); }
      }
    },
  };

  /* =========================================================================
     Motor de un orbe
     ========================================================================= */
  function createEngine(host, cv, live){
    const ctx = cv.getContext('2d');
    const cfg = {
      count: 180, shellR: 1, coreR: .38, fill: .6, force: 1, reach: 1, camD: 4.2,
      style: 'solid', lineRatio: .45, corner: .3, ink: 'silver',
      interactive: true, lossMode: 'gaps', lowThreshold: .15, taskCost: 0,
    };
    let theme = THEMES.dark, themeMode = 'auto';
    let reduced = reducedMQ.matches;
    const listeners = {};
    const emit = (name, detail) => {
      const n = name;
      for (const fn of listeners[n] || []) { try { fn(detail); } catch (err) { console.error('[ElementUI.Xenon]', err); } }
      host.dispatchEvent(new CustomEvent('eui-xenon:' + n, { detail, bubbles: true }));
    };

    /* ---------- cubos ---------- */
    let cubes = [], cubeSize = .1, aliveCount = -1;
    const lod = Object.assign({ level:'large' }, LODS.large);
    const dSize = () => cubeSize * lod.scale;
    const isLines = c => cfg.style==='lines' || (cfg.style==='mixed' && c.seed < cfg.lineRatio);
    function build(){
      recallAll(true);
      aliveCount = -1;
      const keepCredit = credit;
      const M = Math.max(6, Math.round(Math.sqrt(cfg.count*Math.PI/4)));
      const step = Math.PI/M;
      cubeSize = step*cfg.shellR*cfg.fill;
      cubes = [];
      for (let i=0;i<M;i++){
        const th = (i+.5)*step;
        const n = Math.max(1, Math.round(2*M*Math.sin(th)));
        for (let j=0;j<n;j++){
          const tier = (i%2===0 && j%3===0) ? 0 : (j%2===0 ? 1 : 2);
          const ph = j/n*Math.PI*2;
          const nrm = [Math.sin(th)*Math.cos(ph), Math.cos(th), Math.sin(th)*Math.sin(ph)];
          const east = [-Math.sin(ph), 0, Math.cos(ph)];
          const k = cubes.length, sd = Math.sin(k*12.9898+M*78.233)*43758.5453, seed = sd-Math.floor(sd);
          const sd2 = Math.sin(k*93.9898+M*17.31)*24634.6345, rank = sd2-Math.floor(sd2);
          const sd3 = Math.sin(k*41.4141+M*3.77)*13579.2468, rank2 = sd3-Math.floor(sd3);
          const perm = [0,1,2,3,4,5,6,7].sort((a,b)=> Math.sin((k+1)*(a+3)*7.13) - Math.sin((k+1)*(b+3)*7.13));
          cubes.push({ n:nrm, n0:nrm, nT:nrm, idx:k, rank, rank2, perm, L:9, tier, lodV: tier <= lod.tier ? 1 : 0,
            cv:[1,1,1,1,1,1,1,1], cdir:[0,0,0,0,0,0,0,0],
            t:east, b:cross(nrm, east), lat:Math.cos(th), seed,
            off:[0,0,0], vel:[0,0,0], tilt:0, tiltV:0, charge:0,
            role:null, agent:null, tintCol:[255,255,255], tintSheen:[255,255,255], tint:0, out:0, outT:0, V:null,
            morph: isLines({seed}) ? 1 : 0, _new: keepCredit < .9995, sx:0, sy:0, camZ:0 });
        }
      }
    }

    /* ---------- lienzo ---------- */
    let W=0, H=0, dpr=1, focal=1, grain=null;
    function makeGrain(){
      const g = document.createElement('canvas'); g.width = g.height = 128;
      const gx = g.getContext('2d'), img = gx.createImageData(128,128);
      for (let i=0;i<img.data.length;i+=4){ const v = Math.random()*255; img.data[i]=img.data[i+1]=img.data[i+2]=v; img.data[i+3]=255; }
      gx.putImageData(img,0,0);
      grain = ctx.createPattern(g,'repeat');
    }
    function resize(){
      dpr = Math.min(2, devicePixelRatio||1);
      W = Math.round(cv.clientWidth*dpr); H = Math.round(cv.clientHeight*dpr);   // no le afecta el transform del contenedor
      if (!W || !H) return;
      cv.width = W; cv.height = H;
      focal = (Math.min(W,H)*lod.fill) * cfg.camD / cfg.shellR;
      if (!grain) makeGrain();
    }
    const project = p => { const s = focal/(cfg.camD - p[2]); return [W/2 + p[0]*s, H/2 - p[1]*s, s]; };
    let cvRect = cv.getBoundingClientRect(), cvScale = 1;
    const measure = () => { cvRect = cv.getBoundingClientRect(); cvScale = cvRect.width / (W/dpr || 1); };
    const toClient = P => [cvRect.left + P[0]/dpr*cvScale, cvRect.top + P[1]/dpr*cvScale];
    const vecClient = vs => vs.map(v=>[v[0]/dpr*cvScale, v[1]/dpr*cvScale]);
    function stepLod(dt){
      const lv = pickLevel(cvRect.width || 240), T = LODS[lv];
      lod.level = lv; lod.tier = T.tier;
      const r = 1-Math.exp(-dt*5);
      for (const key of LOD_KEYS) lod[key] = mix(lod[key], T[key], r);
      focal = (Math.min(W,H)*lod.fill) * cfg.camD / cfg.shellR;
    }

    /* ---------- cursor y toque ---------- */
    const mouse = { x:0, y:0, on:false, cx:-1e4, cy:-1e4 };
    let touchTimer = 0;
    function setPointer(e){
      const r = cv.getBoundingClientRect(), sc = r.width / (W/dpr || 1);
      mouse.x = (e.clientX-r.left)/sc*dpr; mouse.y = (e.clientY-r.top)/sc*dpr;
      mouse.cx = e.clientX; mouse.cy = e.clientY;
      return r;
    }
    const onMove = e => {
      const r = setPointer(e);
      if (e.pointerType === 'touch') return;          // con el dedo solo cuenta mientras toca el orbe (ver onDown)
      mouse.on = cfg.interactive && e.clientX>r.left-r.width*.15 && e.clientX<r.right+r.width*.15 && e.clientY>r.top-r.height*.15 && e.clientY<r.bottom+r.height*.15;
    };
    const onOut = e => { if (!e.relatedTarget) mouse.on = false; };
    const onBlur = () => { mouse.on = false; };
    const onDown = e => {
      if (!cfg.interactive || e.pointerType !== 'touch') return;
      setPointer(e); mouse.on = true; clearTimeout(touchTimer);
    };
    const onTouchMove = e => { if (e.pointerType === 'touch' && cfg.interactive){ setPointer(e); mouse.on = true; } };
    const onUp = e => { if (e.pointerType === 'touch'){ clearTimeout(touchTimer); touchTimer = setTimeout(()=>{ mouse.on = false; }, 380); } };
    const onClick = () => { if (cfg.interactive) burst = 1; };
    addEventListener('pointermove', onMove, { passive:true });
    addEventListener('pointerout', onOut);
    addEventListener('blur', onBlur);
    host.addEventListener('pointerdown', onDown);
    host.addEventListener('pointermove', onTouchMove, { passive:true });
    host.addEventListener('pointerup', onUp);
    host.addEventListener('pointercancel', onUp);
    host.addEventListener('click', onClick);

    /* ---------- estados ---------- */
    let state = 'idle';
    const S = { ...TARGET.idle };
    let burst = 0, voice = 0, hear = 0, lowA = 0, dimA = 0, tonePhase = 0, ringClock = 0;
    let externalLevel = null;
    let musA = 0, kick = 0;                        // música: cuánto la sigue la esfera y el último golpe                      // nivel de voz externo (0–1) o null para simular
    // estados de situación: aparición, dormido, sin conexión, error, esperando aprobación
    let introT = 0, sleeping = false, sleepA = 0, sleepAfter = 45, lastActive = performance.now();
    let offline = false, offA = 0, errA = 0, shock = 0, waitA = 0, waitCol = [255,255,255];
    const ripples = [];
    let yaw=0, pitch=-.3, tiltX=0, tiltY=0, last=performance.now(), time=0, visible=true, raf=0, destroyed=false;
    const orbInk = () => theme.pearl ? [236,232,242] : [36,38,44];
    const face = createFace(); let faceOn = true, faceAlpha = 1;      // rostro: ojos sobre el orbe, activado por defecto (data-xenon-face="false" lo quita)

    // cualquier actividad despierta al avatar y reinicia la cuenta para dormirse
    function poke(){
      lastActive = performance.now();
      if (sleeping){ sleeping = false; burst = Math.max(burst, .5); emit('wake', {}); updateAria(); }
    }
    function setState(s){
      if (!TARGET[s]) return;
      poke();
      if (s === 'error') shock = 1;
      if (s === state) return;
      state = s; host.setAttribute('data-xenon-state', s);
      if (faceOn) face.blink();
      emit('state', { state: s });
      announce(LABELS[s]); updateAria();
    }

    /* ---------- bucle ---------- */
    function frame(now){
      if (destroyed) return;
      raf = requestAnimationFrame(frame);
      try { tick(now); } catch (err) { console.error('[ElementUI.Xenon]', err); }
    }
    function tick(now){
      let dt = Math.min(.05,(now-last)/1000); last = now;
      if (!W || !H) return;
      stepCredit(dt);
      // fuera de la pantalla y sin subagentes fuera: no se dibuja
      if (!visible && !pointers.length) return;
      measure();
      stepLod(dt);
      if (reduced) dt *= .35;
      time += dt;
      const k = 1-Math.exp(-dt*3);
      const T = TARGET[state];
      for (const key in S) S[key] = mix(S[key], T[key], k);
      burst = Math.max(0, burst - dt*1.4);
      audio.read(dt, time);
      const lvl = externalLevel ?? audio.voiceLevel();
      musA = mix(musA, audio.range === 'musica' ? 1 : 0, 1-Math.exp(-dt*3)) * (1 - offA);
      kick = Math.max(0, kick - dt*2.6);
      if (audio.hit){ audio.hit = false; kick = Math.max(kick, audio.beat); if (musA > .5) ripples.push({ t:0, a:.45*audio.beat }); }
      if (musA > .05 && audio.level > .05) poke();
      const simVoice = clamp(.45+.35*Math.sin(time*9.1)*Math.sin(time*3.3+1)+.25*Math.sin(time*17.3),0,1);
      voice = mix(voice, state==='speaking' ? (lvl ?? simVoice) : 0, 1-Math.exp(-dt*12));
      const simHear = Math.max(0, Math.sin(time*.9)) * clamp(.4 + .4*Math.sin(time*11.3)*Math.sin(time*4.1+2) + .3*Math.sin(time*23.1), 0, 1);
      hear = mix(hear, state==='listening' ? (lvl ?? simHear) : 0, 1-Math.exp(-dt*14));
      stepOrbFx(dt);
      // situaciones
      introT = Math.min(1, introT + dt/1.7);
      shock = Math.max(0, shock - dt/1.2);
      const r5 = 1-Math.exp(-dt*2.5);
      errA = mix(errA, state === 'error' ? 1 : 0, r5);
      offA = mix(offA, offline ? 1 : 0, r5);
      sleepA = mix(sleepA, sleeping ? 1 : 0, 1-Math.exp(-dt*1.2));
      const waiter = agents.find(a => a.waiting);
      waitA = mix(waitA, waiter ? 1 : 0, r5);
      if (waiter) waitCol = waiter.color;
      if (mouse.on) poke();
      if (agents.length || pointers.length || creditAnim) lastActive = now;   // trabajando no cuenta como inactivo
      if (!sleeping && sleepAfter > 0 && state === 'idle' && !agents.length && !pointers.length && !offline && !restricted
          && now - lastActive > sleepAfter*1000){ sleeping = true; emit('sleep', {}); announce('En reposo profundo.'); updateAria(); }

      const mOn = mouse.on && !reduced;
      const tx = mOn ? clamp((mouse.y-H/2)/H,-.5,.5)*.2 : 0;
      const ty = mOn ? clamp((mouse.x-W/2)/W,-.5,.5)*.25 : 0;
      tiltX = mix(tiltX,tx,1-Math.exp(-dt*2)); tiltY = mix(tiltY,ty,1-Math.exp(-dt*2));
      yaw += dt*S.spin*(1 - .6*lowA - .8*dimA)*(1 - .85*sleepA)*(1 - offA);   // sin conexión: la capa se congela

      const cy=Math.cos(yaw+tiltY), sy=Math.sin(yaw+tiltY), cp=Math.cos(pitch+tiltX), sp=Math.sin(pitch+tiltX);
      const R = v3 => { const x = v3[0]*cy + v3[2]*sy, z = -v3[0]*sy + v3[2]*cy; return [x, v3[1]*cp - z*sp, v3[1]*sp + z*cp]; };
      const reachPx = cfg.shellR*focal/cfg.camD*.42*cfg.reach;
      const k60 = dt*60;
      const list = [];
      const pulse = burst>0 ? .12*Math.sin(Math.PI*(1-burst)) : 0;
      const openA = Math.max(S.listen, S.think, S.wave, errA*.8, waitA*.8, face.on*.62) * (1 - lod.clear) * (1 - dimA) * (1 - offA);
      const coreScr = cfg.coreR*lod.core*S.coreScale*focal/cfg.camD;
      // con rostro, la abertura sigue hacia donde mira (los ojos giran sobre el orbe)
      const fcx = W/2 + Math.sin(face.look.x*.62)*coreScr*.6*face.on, fcy = H/2 + Math.sin(face.look.y*.45)*coreScr*.6*face.on;

      for (const c of cubes){
        const breathe = Math.sin(time*1.4 + c.lat*2)*S.breathe*(1 - offA) + Math.sin(time*.55 + c.lat)*.03*sleepA;
        const wave = S.wave*voice*(.03 + .05*Math.max(0,Math.sin(time*6 - c.lat*5)));
        const think = S.think*.06*Math.pow(Math.max(0,Math.cos((c.lat - Math.sin(time*1.8))*3.2)),6);
        let music = 0;
        if (musA > .01){
          const u = clamp((c.lat + 1)/2, 0, 1)*(BANDS-1), i0 = Math.floor(u), f = u - i0;
          const bv = mix(audio.bands[i0], audio.bands[Math.min(BANDS-1, i0+1)], f);
          const lon = Math.atan2(c.n[2], c.n[0]);
          music = musA*(bv*(.1 + .04*Math.sin(lon*3 + time*1.7 + c.seed*2)) + kick*.05*(1 - Math.abs(c.lat)*.5));
        }
        updateLevel(c);
        const ct = creditTargets(c);
        for (let j=0;j<8;j++){
          const tgt = ct.corners[j], v = c.cv[j];
          if (Math.abs(tgt - v) > .002) c.cdir[j] = tgt > v ? 1 : -1;
          c.cv[j] = mix(v, tgt, 1-Math.exp(-dt*(tgt > v ? 2.2 : 3.5)));
        }
        if (c.n !== c.nT){
          const nn = norm(mix3(c.n, c.nT, 1-Math.exp(-dt*2.4)));
          c.n = dot(nn, c.nT) > .99999 ? c.nT : nn;
          frameFrom(c);
        }
        const mT = c.role==='agent' || c.role==='sub' ? 0 : (ct.lines ? 1 : 0);
        c.morph = mix(c.morph, mT, 1-Math.exp(-dt*4));
        c.octa = mix(c.octa || 0, c.role==='sub' ? 1 : 0, 1-Math.exp(-dt*5));       // subagente: el cubo se vuelve un octaedro
        c.tint = mix(c.tint, c.agent ? 1 : 0, 1-Math.exp(-dt*(c.role==='sub' ? 6 : 3)));
        c.out = mix(c.out, c.outT, 1-Math.exp(-dt*7));
        c.lodV = mix(c.lodV, (c.role || c.tier <= lod.tier) ? 1 : 0, 1-Math.exp(-dt*5));
        let lift = c.role==='agent' ? c.tint*(.07 + .015*Math.sin(time*3 + c.seed*9)) : 0;
        if (c.role==='agent' && c.agent?.waiting) lift += .08 + .035*Math.sin(time*3.2);     // pide aprobación: se eleva y late
        // aparición: cada cubo sale del orbe con su propio retraso (del ecuador hacia los polos)
        const delay = Math.abs(c.lat)*.45 + c.seed*.25;
        c.intro = easeOut(clamp((introT*1.7 - delay)/.9, 0, 1));
        const r = cfg.shellR*mix(cfg.coreR*.8, 1 + breathe - S.contract - .05*sleepA + wave + think + pulse + lift + music, c.intro);
        const N = R(c.n);
        let rest = mul(N, r);
        // error: la capa tiembla un momento; un cubo agrietado tiembla un poco más
        c.crack = Math.max(0, (c.crack || 0) - dt/3.5);
        const jit = .035*shock + .02*c.crack;
        if (jit > .001) rest = add(rest, mul([Math.sin(time*53 + c.seed*91), Math.sin(time*47 + c.seed*37), Math.sin(time*61 + c.seed*13)], jit));

        let target = [0,0,0], push = 0, tdir = [0,0,0];
        if (mOn){
          const P = project(rest);
          const dx = P[0]-mouse.x, dy = P[1]-mouse.y, d = Math.hypot(dx,dy)||1;
          push = Math.exp(-(d*d)/(reachPx*reachPx)) * clamp(N[2]*1.2, 0, 1) * cfg.force * lod.touch;
          tdir = norm([dx/d, -dy/d, 0]);
          target = add(mul(N, .2*push), mul(tdir, .06*push));
        }
        if (openA > .01 && N[2] > 0 && !c.role){
          const P = project(rest), dx = P[0]-fcx, dy = P[1]-fcy, d = Math.hypot(dx,dy) || 1;
          const f = openA * Math.exp(-Math.pow(d/(coreScr*1.25), 2)) * N[2];
          target = add(target, add(mul(norm([dx/d, -dy/d, 0]), .34*f), mul(N, .12*f)));
          push = Math.max(push, f*.6);
        }
        for (let a=0;a<3;a++){
          c.vel[a] += (target[a]-c.off[a]) * .06 * k60;
          c.vel[a] *= Math.pow(.72, k60);
          c.off[a] += c.vel[a] * k60;
        }
        c.tiltV += (push*.35 - c.tilt)*.06*k60; c.tiltV *= Math.pow(.72,k60); c.tilt += c.tiltV*k60;
        c.charge = mix(c.charge, push, 1-Math.exp(-dt*(push>c.charge?8:2.5)));

        const center = add(rest, c.off);
        let a1 = N, a2 = R(c.t), a3 = R(c.b);
        if (c.tilt > .002 && mOn){
          const ax = norm(cross(N, tdir));
          a1 = rotAxis(a1,ax,c.tilt); a2 = rotAxis(a2,ax,c.tilt); a3 = rotAxis(a3,ax,c.tilt);
        }
        const dz = cfg.camD-center[2];
        const sp2 = project(center); c.sx = sp2[0]; c.sy = sp2[1]; c.camZ = center[2];
        if (c.role === 'sub') subGeom(c, center, [a1,a2,a3]);
        list.push({ c, center, a:[a1,a2,a3], z:center[2], dist: center[0]*center[0]+center[1]*center[1]+dz*dz });
      }

      ctx.clearRect(0,0,W,H);
      const beat = heartbeat(time) * lowA;
      const coreS = cfg.coreR*lod.core*S.coreScale*(1 + voice*.12*S.wave + hear*.08*S.listen + beat*.05 + pulse*.5 + musA*(kick*.1 + audio.level*.04)) * focal/cfg.camD
                    * easeOut(clamp(introT*2.4, 0, 1));
      const glow = S.coreGlow*(1 + voice*.6*S.wave + hear*.5*S.listen + .12*Math.sin(time*1.2)*S.idle + beat*.5 + burst*.4 + musA*(audio.level*.45 + kick*.6))*(1 - .55*dimA)*(1 - .5*sleepA)*(1 - .45*offA);

      face.step(dt, faceOn, facePose(), reduced);
      updateLayout();
      list.sort((p,q)=>q.dist-p.dist);
      let coreDrawn = false;
      for (const it of list){
        if (!coreDrawn && it.z > 0){ drawCore(coreS, glow); drawFace(coreS); coreDrawn = true; }
        const c = it.c;
        const backA = c.role ? 1 : mix(clamp((it.z + .15)/.35, 0, 1), 1, lod.back);
        let vis = (1 - c.out) * c.lodV * backA * c.intro * (1 - .25*sleepA) * (1 - .35*offA);
        if (lod.clear > .01 && !c.role && it.z > 0){
          const d = Math.hypot(c.sx - W/2, c.sy - H/2);
          vis *= 1 - lod.clear*(1 - clamp((d - coreS*.85)/(coreS*.5), 0, 1));
        }
        if (vis < .01) continue;
        if (!c.role && c.morph > .99 && c.cv.every(v => v < .01)) continue;
        const o = c.octa || 0;
        if (o < .99){
          if (c.morph < .99) drawCube(it, glow, (1-c.morph)*vis*(1-o));
          if (c.morph > .01) drawCorners(it, glow, c.morph*vis*(1-o), mix(.5, cfg.corner, c.morph));
        }
        if (o > .01) drawOcta(it, glow, o*vis);
      }
      if (!coreDrawn){ drawCore(coreS, glow); drawFace(coreS); }
      drawRipples(W/2, H/2, coreS);
      if (offA > .02) drawOfflineRing(coreS);
      if (restricted) drawRechargeRing(coreS);
    }


    /* ---------- rostro: los ojos van sobre el orbe (no sobre la capa de cubos) ---------- */
    function facePose(){
      let p;
      switch (state){
        case 'listening': p = { open:1.08, size:1.03 + hear*.05, wander:.25, rate:8 }; break;
        case 'thinking':  p = { R:{ lid:.16, slant:.08 }, lx:Math.sin(time*1.8)*.7, ly:-.6, blink:.4, rate:5 }; break;   // al ritmo de la ola de los cubos
        case 'speaking':  p = { open:.95 + voice*.12, happy:.08 + voice*.22, dy:-voice*.1, wander:.55, rate:7 }; break;
        case 'error':     p = { slant:-.28, lid:.06, ly:.4, blink:.6 }; break;
        default:          p = { wander:.8, rate:6 };
      }
      // Mira lo que pasa: el subagente que trabaja en la página, el cursor o el agente que pide aprobación
      let gx = null, gy = null;
      const ptr = pointers[pointers.length-1], waiter = agents.find(a => a.waiting);
      if (ptr){ gx = (ptr.lead.x - cvRect.left)/cvScale*dpr; gy = (ptr.lead.y - cvRect.top)/cvScale*dpr; }
      else if (waiter && waiter._cube){ gx = waiter._cube.sx; gy = waiter._cube.sy; }
      else if (mouse.on && state !== 'thinking'){ gx = mouse.x; gy = mouse.y; }
      if (gx != null){
        const reach = Math.min(W,H)*.42;
        p.lx = clamp((gx - W/2)/reach, -1, 1)*.9; p.ly = clamp((gy - H/2)/reach, -1, 1)*.8; p.wander = .05; p.rate = 9;
      }
      let P = pose(p);
      if (musA > .05) P = poseMix(P, pose({ happy:.7, dy:-kick*.16 - audio.level*.06, size:1 + kick*.06, blink:.5 }, P), musA*(state === 'idle' || state === 'speaking' ? 1 : .5));
      if (lowA > .02) P = poseMix(P, pose({ open:.8, lid:.1, slant:-.12, ly:.2 }, P), lowA);
      if (waitA > .02) P = poseMix(P, pose({ open:1.15, size:1.06 }, P), waitA);
      if (offA > .02) P = poseMix(P, pose({ open:.38, lid:.1, ly:.35, wander:0, blink:.3, rate:3 }, P), offA);
      if (dimA > .02) P = poseMix(P, pose({ open:.22, ly:.3, wander:0, blink:.2 }, P), dimA);
      if (sleepA > .02) P = poseMix(P, pose({ open:0, lid:0, happy:0, ly:.3, wander:0, blink:0, rate:2 }, P), sleepA);
      if (shock > .01) for (const e of P.e) e.dx += Math.sin(time*53)*.12*shock;   // error: tiemblan con la capa
      return P;
    }
    function drawFace(r){
      if (face.on < .01 || r < dpr*4) return;
      const tone = c => { c = mixC(c, ERR, errA*.35); return mixC(c, [128,128,136], Math.max(dimA*.6, offA*.5)); };
      const pearl = !!theme.pearl;
      let glow = null;
      if (!pearl) glow = rgba(mixC(mixC([255,255,255], AMBER, lowA*.6), waitCol, waitA*.7), .45);
      else if (waitA > .05) glow = rgba(waitCol, .5*waitA);
      drawEyes(ctx, face, {
        x: W/2, y: H/2, R: r, unit: r*.26, aspect: .46, spread: .25, lift: .05, yaw: .62, pitch: .45, clip: true,
        // perla: ojos de obsidiana; metal: ojos de nácar con un brillo suave
        fill: pearl
          ? (x, y, a, b) => { const g = ctx.createLinearGradient(x, y-b, x, y+b); g.addColorStop(0, rgb(tone([46,42,56]))); g.addColorStop(1, rgb(tone([14,12,18]))); return g; }
          : (x, y, a, b) => { const g = ctx.createLinearGradient(x, y-b, x, y+b); g.addColorStop(0, rgb(tone([246,244,250]))); g.addColorStop(1, rgb(tone([206,210,224]))); return g; },
        glow, glowBlur: r*.08,
        alpha: faceAlpha*(1 - .35*offA)*easeOut(clamp(introT*2.4, 0, 1)),
      });

    }

    /* ---------- el orbe ---------- */
    function stepOrbFx(dt){
      lowA = mix(lowA, !restricted && credit < cfg.lowThreshold ? 1 : 0, 1-Math.exp(-dt*2.5));
      dimA = mix(dimA, restricted ? 1 : 0, 1-Math.exp(-dt*2));
      tonePhase += dt*(.25 + 2.4*S.think + .8*S.wave*voice + .5*S.listen*hear + musA*(.6*audio.level + 1.4*kick));
      ringClock += dt;
      if (S.listen > .5 && hear > .12 && ringClock > .55 - hear*.3){ ripples.push({ t:0, a:hear }); ringClock = 0; }
      for (let i=ripples.length-1;i>=0;i--){ ripples[i].t += dt; if (ripples[i].t > 1.3) ripples.splice(i,1); }
    }
    function drawRipples(x, y, r){
      if (!ripples.length) return;
      const ink = orbInk();
      ctx.save();
      for (const q of ripples){
        const k = q.t/1.3;
        ctx.strokeStyle = rgba(ink, .75*Math.max(.35, q.a)*(1-k)*(1-k)*Math.max(S.listen, musA));
        ctx.lineWidth = Math.max(lod.minLw, 1.8)*dpr*(1 - k*.5);
        ctx.beginPath(); ctx.arc(x, y, r*(1.06 + k*1.5), 0, Math.PI*2); ctx.stroke();
      }
      ctx.restore();
    }
    function drawCore(r, glow){
      if (r < dpr) return;                          // durante la aparición el orbe todavía no tiene tamaño
      const x=W/2, y=H/2;
      const wp = .6 + .4*Math.sin(time*3.2);
      let hc = mixC(theme.glow, AMBER, lowA*.85);
      hc = mixC(hc, ERR, errA*.9);
      hc = mixC(hc, waitCol, waitA*.85);
      const ha = (.16 + .14*S.wave*voice + .2*lowA*heartbeat(time) + .14*errA + .22*waitA*wp)*glow + .12*shock;
      const halo = ctx.createRadialGradient(x,y,r*.9,x,y,r*2.3);
      halo.addColorStop(0, rgba(hc, ha)); halo.addColorStop(1, rgba(hc,0));
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x,y,r*2.3,0,Math.PI*2); ctx.fill();
      if (theme.pearl) return drawPearlCore(x,y,r,glow);
      const b = ctx.createRadialGradient(x-r*.38,y-r*.42,r*.02,x,y,r*1.02);
      b.addColorStop(0, rgb(mixC(theme.core,theme.coreHi,.35+.3*glow)));
      b.addColorStop(.5, rgb(theme.core));
      b.addColorStop(1, rgb(theme.coreDark));
      ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.globalAlpha = theme.grain*.8; ctx.fillStyle = grain; ctx.fillRect(x-r,y-r,r*2,r*2);
      if (errA > .02 || waitA > .02){
        ctx.globalAlpha = 1;
        const tint = errA >= waitA ? ERR : waitCol, amt = Math.max(errA, waitA);
        const g = ctx.createRadialGradient(x,y+r*.3,0,x,y,r);
        g.addColorStop(0, rgba(tint, .35*amt)); g.addColorStop(1, rgba(tint,0));
        ctx.fillStyle = g; ctx.fillRect(x-r,y-r,r*2,r*2);
      }
      if (lowA > .02){
        ctx.globalAlpha = 1;
        const g = ctx.createRadialGradient(x+r*.2,y+r*.35,0,x,y,r);
        g.addColorStop(0, rgba(AMBER, .3*lowA)); g.addColorStop(1, rgba(AMBER,0));
        ctx.fillStyle = g; ctx.fillRect(x-r,y-r,r*2,r*2);
      }
      ctx.restore();
      ctx.strokeStyle = rgba(theme.edge,.18+.2*glow); ctx.lineWidth = dpr;
      ctx.beginPath(); ctx.arc(x,y,r-.5*dpr,Math.PI*.95,Math.PI*1.75); ctx.stroke();
    }
    // sin conexión: anillo punteado, quieto
    function drawOfflineRing(r){
      ctx.save();
      ctx.setLineDash([3*dpr, 6*dpr]); ctx.lineCap = 'round';
      ctx.strokeStyle = rgba(theme.ink[cfg.ink], .55*offA); ctx.lineWidth = Math.max(lod.minLw, 1.6)*dpr;
      const shellPx = cfg.shellR*focal/cfg.camD;
      ctx.beginPath(); ctx.arc(W/2, H/2, Math.max(r*1.38, shellPx*1.12), 0, Math.PI*2); ctx.stroke();
      ctx.restore();
    }
    function drawPearlCore(x,y,r,glow){
      const P = theme.pearl, grey = [150,150,158];
      const tone = c => mixC(mixC(c, ERR, errA*.3), grey, Math.max(dimA*.75, offA*.6));
      const b = ctx.createRadialGradient(x-r*.35,y-r*.4,r*.02,x,y,r*1.02);
      b.addColorStop(0, rgb(tone(P.hi)));
      b.addColorStop(.55, rgb(tone(P.base)));
      b.addColorStop(1, rgb(tone(mixC(P.base,P.shadow,.7 + .15*dimA))));
      ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
      ctx.save(); ctx.clip();
      [[P.iri[0], 0], [P.iri[1], 2.1], [P.iri[2], 4.2]].forEach(([col, off]) => {
        const ang = tonePhase + off, cx = x + Math.cos(ang)*r*.55, cy = y + Math.sin(ang)*r*.55;
        const g = ctx.createRadialGradient(cx,cy,0,cx,cy,r*.95);
        g.addColorStop(0, rgba(tone(col), .55*(1 - .6*dimA) + .3*S.think)); g.addColorStop(1, rgba(col,0));
        ctx.fillStyle = g; ctx.fillRect(x-r,y-r,r*2,r*2);
      });
      if (lowA > .02){
        const g = ctx.createRadialGradient(x+r*.2,y+r*.35,0,x,y,r);
        g.addColorStop(0, rgba(AMBER, .35*lowA)); g.addColorStop(1, rgba(AMBER,0));
        ctx.fillStyle = g; ctx.fillRect(x-r,y-r,r*2,r*2);
      }
      if (waitA > .02){
        const g = ctx.createRadialGradient(x,y+r*.3,0,x,y,r);
        g.addColorStop(0, rgba(waitCol, .45*waitA*(.6 + .4*Math.sin(time*3.2)))); g.addColorStop(1, rgba(waitCol,0));
        ctx.fillStyle = g; ctx.fillRect(x-r,y-r,r*2,r*2);
      }
      const rim = ctx.createRadialGradient(x,y,r*.7,x,y,r);
      rim.addColorStop(0, rgba(P.shadow,0)); rim.addColorStop(1, rgba(P.shadow,.45 + .15*dimA));
      ctx.fillStyle = rim; ctx.fillRect(x-r,y-r,r*2,r*2);
      const hi = ctx.createRadialGradient(x-r*.38,y-r*.45,0,x-r*.38,y-r*.45,r*.4);
      hi.addColorStop(0, rgba([255,255,255],.75*Math.min(1,.6+glow*.4)*(1 - .5*dimA))); hi.addColorStop(1, rgba([255,255,255],0));
      ctx.fillStyle = hi; ctx.fillRect(x-r,y-r,r*2,r*2);
      ctx.restore();
    }

    /* ---------- cubos: sólido y de esquinas ---------- */
    const verts = (center, a, h) => { const V = []; for (let i=0;i<8;i++) V.push(project(add(center, add(mul(a[0],(i&1?h:-h)), add(mul(a[1],(i&2?h:-h)), mul(a[2],(i&4?h:-h))))))); return V; };
    const faceNormal = (a, f) => { const fn = FACE_N[f]; return add(add(mul(a[0],fn[0]),mul(a[1],fn[1])),mul(a[2],fn[2])); };
    const fronts = (center, a, h) => FACE_N.map((_, f) => { const n = faceNormal(a, f); return dot(n, sub([0,0,cfg.camD], add(center, mul(n,h)))) > 0; });

    function drawCube(it, glow, alpha){
      const { c, center, a } = it;
      const h = dSize()/2, V = verts(center, a, h);
      const depth = clamp((center[2]+cfg.shellR*1.2)/(cfg.shellR*2.4),0,1);
      ctx.globalAlpha = alpha;
      if (c.tint > .02){
        const P0 = project(center), rr = P0[2]*dSize()*1.6;
        const g0 = ctx.createRadialGradient(P0[0],P0[1],0,P0[0],P0[1],rr);
        g0.addColorStop(0, rgba(c.tintCol,.35*c.tint*(.4+.6*depth))); g0.addColorStop(1, rgba(c.tintCol,0));
        ctx.fillStyle = g0; ctx.fillRect(P0[0]-rr,P0[1]-rr,rr*2,rr*2);
      }
      const vis = .3 + .7*depth, toCore = mul(norm(center),-1);
      for (let f=0; f<6; f++){
        const n = faceNormal(a, f), fc = add(center, mul(n,h));
        if (dot(n, sub([0,0,cfg.camD], fc)) <= 0) continue;
        const dif = Math.max(0,dot(n,LIGHT)), spec = Math.pow(Math.max(0,dot(n,HALF)),12)*.4;
        const inner = Math.max(0,dot(n,toCore))*.25*glow;
        const fres = 1 - Math.max(0, dot(n, norm(sub([0,0,cfg.camD], fc))));
        let col;
        if (theme.pearl){
          const P = theme.pearl;
          col = mixC(P.shadow, P.base, .3 + .7*dif);
          col = mixC(col, iri(P.iri, n[0]*.35 + n[1]*.55 + fres*.8 + time*.03), .28 + .45*fres);
          col = mixC(col, P.hi, spec*1.1 + inner*.3 + c.charge*.1);
        } else {
          col = mixC(theme.shadow, theme.metal, .25 + .75*dif);
          col = mixC(col, [200,203,210], spec*.8 + inner*.45 + c.charge*.08);
        }
        if (c.tint > .01){
          let lit = c.tintCol.map(x=>clamp(x*(.5 + .62*dif), 0, 255));
          lit = mixC(lit, c.tintSheen, .2 + .55*fres + .1*Math.sin(time*.8 + c.seed*6));
          lit = mixC(lit, [255,255,255], spec*.9);
          col = mixC(col, lit, c.tint*(theme.pearl ? .85 : .9));
        }
        if (c.crack > .01){
          // subagente que falló: su cubo parpadea en rojo un rato
          const lit = ERR.map(x=>clamp(x*(.55 + .6*dif), 0, 255));
          col = mixC(col, lit, c.crack*(.5 + .4*Math.sin(time*22 + c.seed*9)));
        }
        if (offA > .01){ const g = (col[0]+col[1]+col[2])/3; col = mixC(col, [g,g,g], .65*offA); }
        col = mixC(theme.fog, col, vis);
        const q = FACES[f];
        ctx.beginPath(); ctx.moveTo(V[q[0]][0],V[q[0]][1]);
        for (let j=1;j<4;j++) ctx.lineTo(V[q[j]][0],V[q[j]][1]);
        ctx.closePath();
        const p0 = V[q[0]], p2 = V[q[2]], g = ctx.createLinearGradient(p0[0],p0[1],p2[0],p2[1]);
        g.addColorStop(0, rgb(mixC(col,[255,255,255],.06))); g.addColorStop(1, rgb(mixC(col,[0,0,0],.08)));
        ctx.fillStyle = g; ctx.fill();
        if (!theme.pearl){ ctx.globalAlpha = theme.grain*vis*alpha; ctx.fillStyle = grain; ctx.fill(); ctx.globalAlpha = alpha; }
        if (lod.edge > .02 || c.tint > .01){
          ctx.strokeStyle = c.tint > .01 ? rgba(mixC(theme.edge, c.tintCol, c.tint), .15 + .4*depth*c.tint) : rgba(theme.edge, .1 + .22*depth);
          ctx.globalAlpha = alpha * Math.max(lod.edge, c.tint);
          ctx.lineWidth = .8*dpr; ctx.lineJoin = 'round'; ctx.stroke();
          ctx.globalAlpha = alpha;
        }
      }
      ctx.globalAlpha = 1;
    }
    // El subagente en la esfera: un octaedro de aristas desde los vértices, completas al salir y parciales al gastarse
    const OCTA_F = [[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,4,2],[1,3,4],[1,5,3],[1,2,5]];
    const OCTA_E = [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[2,5],[3,4],[3,5]];
    function drawOcta(it, glow, alpha){
      const { c, center, a } = it;
      const h = dSize()/2*1.32*(.6 + .4*(c.octa || 0));
      const D = [a[0], mul(a[0],-1), a[1], mul(a[1],-1), a[2], mul(a[2],-1)];
      const P3 = D.map(d => add(center, mul(d, h))), V = P3.map(project);
      const depth = clamp((center[2]+cfg.shellR*1.2)/(cfg.shellR*2.4),0,1);
      let ink = c.tint > .01 ? mixC(theme.ink[cfg.ink], c.tintCol, c.tint) : theme.ink[cfg.ink];
      if (c.crack > .01) ink = mixC(ink, ERR, c.crack*(.6 + .4*Math.sin(time*22 + c.seed*9)));
      if (offA > .01){ const g = (ink[0]+ink[1]+ink[2])/3; ink = mixC(ink, [g,g,g], .65*offA); }
      const base = (.3 + .7*depth) * (.85 + .15*glow) * alpha, cam = [0,0,cfg.camD];
      const front = OCTA_F.map(f => { const n = norm(add(add(D[f[0]], D[f[1]]), D[f[2]])); return dot(n, sub(cam, add(center, mul(n, h*.58)))) > 0; });
      // caras de frente, sólidas y teñidas con la luz de los cubos; al gastarse se vacían y quedan los bordes
      const fa = prismFill(c.sub) * alpha, vis = .3 + .7*depth;
      if (fa > .01) OCTA_F.forEach((f, k) => {
        if (!front[k]) return;
        const n = norm(add(add(D[f[0]], D[f[1]]), D[f[2]])), fc = add(center, mul(n, h*.58));
        const dif = Math.max(0, dot(n, LIGHT)), spec = Math.pow(Math.max(0, dot(n, HALF)), 12);
        const fres = 1 - Math.max(0, dot(n, norm(sub(cam, fc))));
        let col = c.tintCol.map(x => clamp(x*(.5 + .62*dif), 0, 255));
        col = mixC(col, c.tintSheen, .2 + .5*fres);
        col = mixC(col, [255,255,255], spec*.8);
        if (c.crack > .01) col = mixC(col, ERR, c.crack*(.5 + .4*Math.sin(time*22 + c.seed*9)));
        if (offA > .01){ const g = (col[0]+col[1]+col[2])/3; col = mixC(col, [g,g,g], .65*offA); }
        col = mixC(theme.fog, col, vis);
        ctx.globalAlpha = fa; ctx.fillStyle = rgb(col);
        ctx.beginPath(); ctx.moveTo(V[f[0]][0], V[f[0]][1]); ctx.lineTo(V[f[1]][0], V[f[1]][1]); ctx.lineTo(V[f[2]][0], V[f[2]][1]); ctx.closePath(); ctx.fill();
      });
      ctx.globalAlpha = base;
      if (fa > .01) ink = mixC(ink, [255,255,255], .3*fa/Math.max(alpha, .01));
      const len = edgeLen(c.sub), edgeFront = ([p, q]) => OCTA_F.some((f, k) => front[k] && f.includes(p) && f.includes(q));
      ctx.lineCap = 'butt'; ctx.lineWidth = Math.max(lod.minLw, 1.7*V[0][2]/focal*cfg.camD)*dpr;
      for (const pass of [false, true]){
        ctx.strokeStyle = rgba(ink, pass ? 1 : .18*Math.max(.3, lod.hidden)*(1 - prismFill(c.sub)));
        ctx.beginPath();
        for (const e of OCTA_E){
          if (edgeFront(e) !== pass) continue;
          const A = V[e[0]], B = V[e[1]];
          if (len >= .499){ ctx.moveTo(A[0],A[1]); ctx.lineTo(B[0],B[1]); }
          else { ctx.moveTo(A[0],A[1]); ctx.lineTo(A[0]+(B[0]-A[0])*len, A[1]+(B[1]-A[1])*len); ctx.moveTo(B[0],B[1]); ctx.lineTo(B[0]+(A[0]-B[0])*len, B[1]+(A[1]-B[1])*len); }
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    function subGeom(c, center, a){
      const h = dSize()/2, V = verts(center, a, h), front = fronts(center, a, h);
      c.V = V;
      // el octaedro tal como se dibuja en la esfera: el prisma de la página encaja en estos vértices al volver
      const ho = h*1.32*(.6 + .4*(c.octa || 0));
      c.OV = [a[0], mul(a[0],-1), a[1], mul(a[1],-1), a[2], mul(a[2],-1)].map(d => project(add(center, mul(d, ho))));
      c.vecs = V.map((P,i) => [0,1,2].map(d => { const Q = V[i ^ (1<<d)]; return [(Q[0]-P[0])*cfg.corner, (Q[1]-P[1])*cfg.corner]; }));
      c.vis = V.map((P,i) => [0,1,2].map(d => { const fs = [0,1,2].filter(x=>x!==d).map(x=> x*2 + ((i>>x)&1)); return front[fs[0]] || front[fs[1]] ? 1 : .12; }));
      c.lw = Math.max(lod.minLw, 1.7*V[0][2]/focal*cfg.camD);
    }
    function drawCorners(it, glow, alpha, cornerLen){
      const { c, center, a } = it;
      const h = dSize()/2, V = verts(center, a, h), front = fronts(center, a, h);
      const depth = clamp((center[2]+cfg.shellR*1.2)/(cfg.shellR*2.4),0,1);
      let ink = c.tint > .01 ? mixC(theme.ink[cfg.ink], c.tintCol, c.tint) : theme.ink[cfg.ink];
      if (c.crack > .01) ink = mixC(ink, ERR, c.crack*(.6 + .4*Math.sin(time*22 + c.seed*9)));
      if (offA > .01){ const g = (ink[0]+ink[1]+ink[2])/3; ink = mixC(ink, [g,g,g], .65*offA); }
      const base = (.25 + .75*depth) * (.85 + .15*glow) * (1 + c.charge*.4) * alpha;
      const Pc = project(center);
      ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
      ctx.lineWidth = Math.max(lod.minLw, 1.7*V[0][2]/focal*cfg.camD)*dpr;
      const full = c.cv.every(v => v > .995);
      for (const pass of [false, true]){
        if (!pass && lod.hidden < .03) continue;
        if (full){
          ctx.strokeStyle = rgba(ink, base*(pass ? 1 : .12*lod.hidden));
          ctx.beginPath(); for (let i=0;i<8;i++) cornerPath(V, i, front, pass, cornerLen, 0); ctx.stroke();
          continue;
        }
        for (let i=0;i<8;i++){
          const v = c.cv[i]; if (v < .01) continue;
          const rising = c.cdir[i] > 0;
          ctx.strokeStyle = rgba(ink, base*(rising ? 1 : v)*(pass ? 1 : .12*lod.hidden));
          ctx.beginPath(); cornerPath(V, i, front, pass, cornerLen*(rising ? easeOut(v) : 1), rising ? 0 : (1-v)*.9, Pc); ctx.stroke();
        }
      }
    }
    function cornerPath(V, i, front, pass, len, drift, Pc){
      const A = V[i];
      const ox = drift && Pc ? (A[0]-Pc[0])*drift : 0, oy = drift && Pc ? (A[1]-Pc[1])*drift : 0;
      for (let d=0; d<3; d++){
        const fs = [0,1,2].filter(x=>x!==d).map(x=> x*2 + ((i>>x)&1));
        if ((front[fs[0]] || front[fs[1]]) !== pass) continue;
        const B = V[i ^ (1<<d)];
        ctx.moveTo(A[0]+ox, A[1]+oy); ctx.lineTo(A[0]+ox+(B[0]-A[0])*len, A[1]+oy+(B[1]-A[1])*len);
      }
    }

    /* ---------- créditos ---------- */
    let credit = 1, creditAnim = null, restricted = false, segDir = 0, segStart = 1, lastPct = 100, wasLow = false;
    const maxLevel = c => isLines(c) ? 8 : 9;
    function drainLevel(c, x = credit){
      const u = 1 - x;
      if (isLines(c)) return 8*clamp(1 - (u - c.rank*.85)/.15, 0, 1);
      const uc = c.rank*.55, d0 = mix(uc + .03, .85, c.rank2*c.rank2);
      return 8*clamp(1 - (u - d0)/.15, 0, 1) + (u < uc ? 1 : 0);
    }
    function rechargeLevel(c, x = credit){
      const g = clamp(x/.5, 0, 1), k = 8*clamp((g - (1 - c.rank)*.86)/.14, 0, 1), fa = clamp((1 - x)/.5, 0, 1);
      return k + (!isLines(c) && c.rank >= fa && k >= 8 ? 1 : 0);
    }
    function updateLevel(c){
      const mx = maxLevel(c);
      if (c._new){ c.L = c.Ls = drainLevel(c); c._new = false; }
      if (credit >= .9995){ c.L = c.Ls = mx; }
      else if (segDir < 0 && segStart > 0) c.L = Math.min(c.Ls ?? c.L, drainLevel(c, credit/segStart));
      else if (segDir > 0 && segStart < 1) c.L = Math.max(c.Ls ?? c.L, rechargeLevel(c, (credit - segStart)/(1 - segStart)));
      c.L = Math.min(c.L, mx);
    }
    function creditTargets(c){
      if (c.role) return { lines: isLines(c), corners: [1,1,1,1,1,1,1,1] };
      const L = Math.min(c.L, maxLevel(c)), k = Math.min(L, 8), corners = [0,0,0,0,0,0,0,0];
      for (let q=0;q<8;q++) corners[c.perm[q]] = clamp(k - q, 0, 1);
      return { lines: L < 8.999, corners };
    }
    function frameFrom(c){
      const e = Math.hypot(c.n[0], c.n[2]) > 1e-4 ? norm([-c.n[2], 0, c.n[0]]) : [1,0,0];
      c.t = e; c.b = cross(c.n, e); c.lat = c.n[1];
    }
    const isAlive = c => !!c.role || creditTargets(c).corners.some(v => v > 0);
    function ringSlots(n){
      if (n <= 0) return [];
      const M = Math.max(2, Math.round(Math.sqrt(n*Math.PI/4)));
      const w = Array.from({length:M}, (_,i)=> Math.sin((i+.5)*Math.PI/M)), tot = w.reduce((a,b)=>a+b,0);
      const counts = w.map(x => Math.floor(x/tot*n));
      let left = n - counts.reduce((a,b)=>a+b,0);
      const rem = w.map((x,i)=>[x/tot*n - counts[i], i]).sort((a,b)=>b[0]-a[0]);
      for (let q=0; left>0; q=(q+1)%M, left--) counts[rem[q][1]]++;
      const out = [];
      counts.forEach((cnt,i)=>{ const th = (i+.5)*Math.PI/M, off = (i%2)*.5;
        for (let j=0;j<cnt;j++){ const ph = (j+off)/cnt*Math.PI*2; out.push([Math.sin(th)*Math.cos(ph), Math.cos(th), Math.sin(th)*Math.sin(ph)]); } });
      return out;
    }
    function updateLayout(force){
      const alive = cubes.filter(isAlive);
      if (!force && alive.length === aliveCount) return;
      aliveCount = alive.length;
      if (cfg.lossMode === 'gaps'){ for (const c of cubes) c.nT = c.n0; return; }
      const slots = ringSlots(alive.length);
      alive.sort((a,b)=>a.idx-b.idx).forEach((c,i)=>{ c.nT = slots[i]; });
    }
    function setCredit(v){
      const was = credit;
      credit = clamp(v, 0, 1);
      if (credit !== was){
        const dir = credit < was ? -1 : 1;
        if (dir !== segDir){ segDir = dir; segStart = was; for (const c of cubes) c.Ls = c.L; }
      }
      if (credit >= .9995) segDir = 0;
      if (credit <= .0005 && !restricted){
        restricted = true;
        recallAll(false); setState('idle'); burst = .6;
        emit('restricted', {}); announce('Sin créditos. Los agentes quedan en pausa.');
      }
      if (restricted && credit >= .9995){
        restricted = false; burst = 1;
        emit('restored', {}); announce('Créditos completos. Agentes disponibles.');
      }
      const pct = Math.round(credit*100), low = !restricted && credit < cfg.lowThreshold;
      if (pct !== lastPct || low !== wasLow){
        lastPct = pct;
        if (low && !wasLow) announce(`Saldo bajo: ${pct} %.`);
        wasLow = low;
        host.setAttribute('data-xenon-credits', pct);
        emit('credits', { credits: pct, low, restricted, filling: !!(creditAnim && creditAnim.to > credit) });
        updateAria();
      }
    }
    function stepCredit(dt){
      if (!creditAnim) return;
      const { to, speed, done } = creditAnim;
      const next = credit < to ? Math.min(to, credit + speed*dt) : Math.max(to, credit - speed*dt);
      setCredit(next);
      if (next === to){ creditAnim = null; done?.(); lastPct = -1; setCredit(credit); }
    }
    function animateCredits(to, seconds){
      return new Promise(done => {
        creditAnim?.done?.();
        const from = credit, t = clamp(to, 0, 1);
        creditAnim = { to: t, speed: Math.abs(t - from)/Math.max(.05, seconds || 1) || 1, done };
        lastPct = -1;
      });
    }
    function drawRechargeRing(r){
      const x = W/2, y = H/2, R0 = r*1.45, ink = theme.ink[cfg.ink];
      ctx.save(); ctx.lineCap = 'round';
      ctx.strokeStyle = rgba(ink, .14); ctx.lineWidth = Math.max(lod.minLw, 1.5)*dpr;
      ctx.beginPath(); ctx.arc(x, y, R0, 0, Math.PI*2); ctx.stroke();
      ctx.strokeStyle = rgba(ink, .85); ctx.lineWidth = Math.max(lod.minLw, 2.2)*dpr;
      ctx.beginPath(); ctx.arc(x, y, R0, -Math.PI/2, -Math.PI/2 + Math.PI*2*credit); ctx.stroke();
      ctx.restore();
    }

    /* ---------- agentes y subagentes ---------- */
    const agents = [];
    let agentSeq = 0;
    const freeCubes = () => cubes.filter(c => !c.role && c.cv.every(v => v >= .5));
    const handleOf = ag => ag;                       // el agente que recibe la app (con métodos)
    function emitAgents(){
      emit('agents', { agents: agents.map(a => ({ id:a.id, label:a.label, color:rgb(a.color), subagents:a.subs.length, waiting:!!a.waiting })) });
      updateAria();
    }
    function spawnAgent({ label = 'Agente '+(agentSeq+1), color } = {}){
      if (restricted || offline) return null;
      poke();
      let col, sheen;
      const parsed = Array.isArray(color) ? color : (typeof color === 'string' && !PEARL_TONES[color] ? parseColor(color) : null);
      if (parsed){ col = parsed; sheen = mixC(parsed, [255,255,255], .6); }
      else { const key = PEARL_TONES[color] ? color : TONE_KEYS[agentSeq % TONE_KEYS.length]; [col, sheen] = PEARL_TONES[key]; }
      const pool = freeCubes().filter(c => c.camZ > .25);
      const solid = pool.filter(c => !creditTargets(c).lines);
      const list = solid.length ? solid : pool.length ? pool : freeCubes();
      if (!list.length) return null;
      const c = list[Math.floor(Math.random()*list.length)];
      const ag = { id: ++agentSeq, label, color: col, sheen, subs: [] };
      Object.defineProperty(ag, '_cube', { value: c, enumerable: false });
      ag.spawnSubagent = opts => spawnSubagent(ag, opts);
      ag.release = () => releaseAgent(ag);
      ag.requestApproval = detail => requestApproval(ag, detail);
      ag.approve = () => resolveApproval(ag, true);
      ag.reject = () => resolveApproval(ag, false);
      ag.waiting = false;
      c.role = 'agent'; c.agent = ag; c.tintCol = col; c.tintSheen = sheen;
      agents.push(ag); emitAgents();
      return handleOf(ag);
    }
    // Aprobación: el agente se detiene, su cubo se eleva y late, y el orbe toma su color hasta que la app responde
    function requestApproval(ag, detail = {}){
      if (!agents.includes(ag)) return Promise.resolve(false);
      if (ag._approval) return ag._approval.promise;
      let res; const promise = new Promise(r => { res = r; });
      ag.waiting = true; ag._approval = { promise, res };
      poke();
      emit('approval', { agent: ag, ...detail });
      announce(`${ag.label} necesita tu aprobación.`); emitAgents();
      return promise;
    }
    function resolveApproval(ag, ok){
      if (!ag?._approval) return;
      const { res } = ag._approval;
      ag._approval = null; ag.waiting = false;
      emit('approval-end', { agent: ag, approved: ok });
      emitAgents(); res(ok);
    }
    function releaseAgent(ag){
      if (!ag || !agents.includes(ag)) return;
      if (ag._approval) resolveApproval(ag, false);
      for (const s of ag.subs.slice()) s.recall = true;
      ag._cube.role = null; ag._cube.agent = null;
      agents.splice(agents.indexOf(ag), 1);
      emitAgents(); maybeLeaveWork();
    }
    async function spawnSubagent(ag, opts = {}){
      if (!ag || !agents.includes(ag) || restricted || offline) return { completed: 0 };
      poke();
      const { label = 'subagente', targets = null, work = null, taskTime = null, next = null, action = 'auto', to = null, drop = null, text = null, click = false } = opts;
      const tasks = opts.tasks ?? (Array.isArray(targets) ? targets.length : 3);
      const cand = freeCubes().filter(c => c.camZ > 0);
      let c = null, best = -Infinity;
      for (const x of cand){ const d = dot(x.n, ag._cube.n); if (d > best){ best = d; c = x; } }
      if (!c) return { completed: 0 };
      c.role = 'sub'; c.agent = ag; c.tintCol = ag.color; c.tintSheen = ag.sheen;
      const s = { label, agent: ag, cube: c, tasks: next ? Infinity : tasks, targets, work, taskTime, next, action, to, drop, text, click, recall: false, completed: 0, index: 0 };
      c.sub = s; ag.subs.push(s); emitAgents();
      const cancel = () => { if (c.role === 'sub'){ c.role = null; c.agent = null; } const j = ag.subs.indexOf(s); if (j >= 0) ag.subs.splice(j,1); emitAgents(); maybeLeaveWork(); return { completed: 0 }; };
      await sleep(750);
      if (!agents.includes(ag) || c.role !== 'sub' || s.recall) return cancel();
      await enterWork();
      if (!agents.includes(ag) || c.role !== 'sub' || s.recall) return cancel();
      while (!c.V && !destroyed) await sleep(50);
      await new Promise(done => launch(s, done));
      c.role = null; c.agent = null;
      const i = ag.subs.indexOf(s); if (i >= 0) ag.subs.splice(i,1);
      emitAgents(); maybeLeaveWork();
      return { completed: s.completed, failed: !!s.failed };
    }
    function recallAll(instant){
      for (const ag of agents.slice()) releaseAgent(ag);
      if (instant){
        for (const p of pointers.splice(0)){ if (p.target instanceof Element) busyTargets.delete(p.target); endDrag(p, false); p.done(); }
        boxes.length = 0;
        for (const c of cubes){ c.role = null; c.agent = null; c.out = c.outT = 0; }
        if (working){ working = false; emit('work-end', {}); }
      }
    }

    /* ---------- construir: los subagentes levantan contenido real, bloque por bloque ----------
       build(contenedor)        → lo que ya está en el contenedor: queda como plano (sus cajas reales, sin
                                  contenido) y cada subagente lo arma: estructura, texto barrido, imágenes
                                  cuando de verdad cargaron y decodificaron.
       build(contenedor, html)  → HTML (texto, URL, promesa, Response o un stream de trozos): cada bloque
                                  se crea en el DOM nodo por nodo y su texto se escribe carácter a carácter.
       Lo real: espera la carga de cada imagen/video/iframe, trae data-xenon-src (HTML parcial) y llama a
       render(bloque) para tu propio trabajo (datos, gráficos…). Los subagentes piden el siguiente bloque al
       terminar, así un stream los mantiene trabajando mientras llegan trozos. */
    /* Seguridad: el HTML que llega a build() (texto, URL o stream) se limpia antes de entrar al DOM: fuera <script>,
       <object>, <embed>, <base>, <meta http-equiv>, los atributos on* y las URL javascript:/vbscript:/data:text/html.
       Pasa { sanitize: tuFuncion } para usar tu propio saneador (p. ej. DOMPurify) o { sanitize: false } si el HTML
       es tuyo y de confianza. La limpieza por defecto es una red mínima, no sustituye a un saneador completo. */
    function cleanHTML(frag, o = {}){
      if (o.sanitize === false) return frag;
      if (typeof o.sanitize === 'function'){ const r = o.sanitize(frag); return r || frag; }
      frag.querySelectorAll('script,object,embed,base,meta[http-equiv],link[rel="import"]').forEach(n => n.remove());
      const bad = /^\s*(javascript|vbscript|data:text\/html)/i;
      frag.querySelectorAll('*').forEach(el => {
        for (const a of [...el.attributes]){
          const n = a.name.toLowerCase();
          if (n.startsWith('on') || n === 'srcdoc' || (/^(href|src|action|formaction|xlink:href|poster|data)$/.test(n) && bad.test(a.value))) el.removeAttribute(a.name);
        }
      });
      return frag;
    }
    const LEAF = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,img,picture,svg,video,canvas,iframe,button,a,input,select,textarea,label,pre,blockquote,figcaption,td,th,hr,small,code';
    const MEDIA = 'img,video,iframe';
    function leavesOf(block){
      const out = [];
      (function walk(el){
        for (const ch of el.children){
          if (ch.matches(LEAF) || !ch.children.length) out.push(ch); else walk(ch);
        }
      })(block);
      return out.length ? out : [block];
    }
    function mediaReady(el, ms = 10000){
      const list = el.matches?.(MEDIA) ? [el] : [...el.querySelectorAll?.(MEDIA) || []];
      return Promise.all(list.map(m => new Promise(res => {
        const t = setTimeout(res, ms);
        const ok = () => { clearTimeout(t); res(); };
        if (m.tagName === 'IMG'){ if (m.complete && m.naturalWidth) (m.decode ? m.decode().catch(()=>{}) : Promise.resolve()).then(ok); else { m.addEventListener('load', () => (m.decode ? m.decode().catch(()=>{}) : Promise.resolve()).then(ok), { once:true }); m.addEventListener('error', ok, { once:true }); } }
        else if (m.tagName === 'VIDEO'){ if (m.readyState >= 2) ok(); else { m.addEventListener('loadeddata', ok, { once:true }); m.addEventListener('error', ok, { once:true }); } }
        else { m.addEventListener('load', ok, { once:true }); }
      })));
    }
    const frameP = () => new Promise(r => requestAnimationFrame(() => r()));
    // Barrido de pintura sobre una hoja: de izquierda a derecha, con la duración que pide su texto
    function paint(el, speed){
      const len = (el.textContent || '').trim().length;
      const isMedia = el.matches(MEDIA + ',svg,canvas,picture');
      const ms = reduced ? 0 : (isMedia ? 520 : clamp(160 + len*9, 180, 1100)) / speed;
      el.classList.remove('eui-build-ghost');
      if (!ms) return Promise.resolve();
      const anim = el.animate(isMedia
        ? [{ opacity:0, filter:'blur(8px)', transform:'scale(.985)' }, { opacity:1, filter:'blur(0)', transform:'none' }]
        : [{ clipPath:'inset(0 100% 0 0)', opacity:.3 }, { clipPath:'inset(0 0% 0 0)', opacity:1 }],
        { duration: ms, easing: isMedia ? 'cubic-bezier(.2,.7,.2,1)' : 'cubic-bezier(.45,0,.2,1)' });
      return anim.finished.catch(() => {});
    }
    // Escribe un nodo fuente dentro de dst: crea cada elemento y teclea cada texto
    async function construct(src, dst, speed, col){
      for (const n of [...src.childNodes]){
        if (n.nodeType === 3){
          const text = n.data;
          if (!text.trim() || reduced){ dst.appendChild(document.createTextNode(text)); continue; }
          const t = document.createTextNode(''); dst.appendChild(t);
          const step = Math.max(1, Math.round(3*speed));
          for (let i = 0; i < text.length; i += step){ t.data = text.slice(0, i + step); await frameP(); }
        } else if (n.nodeType === 1){
          if (n.tagName === 'SCRIPT') continue;
          const el = n.cloneNode(false); dst.appendChild(el);
          if (el.matches(MEDIA)){ el.classList.add('eui-build-ghost'); await mediaReady(el); await paint(el, speed); }
          else if (n.childNodes.length) await construct(n, el, speed, col);
          else if (!reduced) await paint(el, speed*1.5);
        }
      }
    }
    // Convierte cualquier fuente en trozos de texto
    async function* chunksOf(source){
      if (source == null) return;
      if (typeof source === 'function') source = source();
      source = await source;
      if (typeof source === 'string'){
        if (/^\s*</.test(source)) { yield source; return; }
        source = await fetch(source);
      }
      if (typeof Response !== 'undefined' && source instanceof Response){
        if (!source.ok) throw new Error(`ElementUI.Xenon.build: ${source.status} al traer el HTML.`);
        if (!source.body?.getReader){ yield await source.text(); return; }
        const rd = source.body.getReader(), dec = new TextDecoder();
        for (;;){ const { done, value } = await rd.read(); if (done) break; yield dec.decode(value, { stream:true }); }
        return;
      }
      if (source[Symbol.asyncIterator] || source[Symbol.iterator]){ for await (const c of source) yield String(c); return; }
      yield String(source);
    }
    async function buildContent(container, source, o = {}){
      if (source && typeof source === 'object' && !(source instanceof Response) && !source[Symbol.asyncIterator] && !source.then && typeof source !== 'function' && !Array.isArray(source)){ o = source; source = undefined; }
      const root = typeof container === 'string' ? document.querySelector(container) : container;
      if (!root) throw new Error('ElementUI.Xenon.build: no encontré el contenedor.');
      const speed = Math.max(.2, +o.speed || 1), workers = clamp(Math.round(o.workers ?? 3), 1, 8);
      const streaming = source !== undefined;
      const jobs = new WeakMap(), queue = [], waiting = [];
      let ended = false, total = 0, done = 0;
      const t0 = performance.now();
      const push = el => { queue.push(el); total++; waiting.splice(0).forEach(w => w()); };
      const take = async () => { while (!queue.length && !ended) await new Promise(r => waiting.push(r)); return queue.shift() || null; };
      root.setAttribute('aria-busy', 'true');
      emit('build-start', { container: root, streaming });

      // planos: lo que ya existe queda con sus cajas reales y sin contenido
      const prep = block => {
        const leaves = leavesOf(block).filter(l => l !== block || !streaming);
        block.classList.add('eui-build-plan');
        leaves.forEach(l => l.classList.add('eui-build-ghost'));
        jobs.set(block, { leaves });
      };
      const sel = o.blocks;
      const pickBlocks = () => sel ? [...root.querySelectorAll(sel)] : [...root.children].filter(el => !el.matches('script,style,template'));
      if (!streaming){ pickBlocks().forEach(b => { prep(b); push(b); }); ended = true; }

      // trabajo real de cada bloque
      const work = async ({ target: block, agent }) => {
        const job = jobs.get(block); if (!job) return;
        block.style.setProperty('--eui-build', rgb(agent.color));
        block.classList.remove('eui-build-plan', 'eui-build-shell'); block.classList.add('eui-build-active');
        // la línea de escaneo va en su propia capa: no toca los fondos ni el layout del bloque
        const scan = document.createElement('div'); scan.className = 'eui-build-scan'; scan.setAttribute('aria-hidden', 'true');
        scan.style.setProperty('--eui-build', rgb(agent.color)); document.body.appendChild(scan);
        let follow = true;
        (function track(){ if (!follow) return; const r = block.getBoundingClientRect();
          Object.assign(scan.style, { left: r.left+'px', top: r.top+'px', width: r.width+'px', height: r.height+'px' });
          scan.style.setProperty('--eui-build-h', (r.height + 48) + 'px'); requestAnimationFrame(track); })();
        job.stop = () => { follow = false; scan.remove(); };
        emit('build-block', { block, agent, phase:'start', done, total });
        try {
          const srcUrl = block.getAttribute('data-xenon-src');
          if (srcUrl){
            const html = await (await fetch(srcUrl)).text();
            const tpl = document.createElement('template'); tpl.innerHTML = html; cleanHTML(tpl.content, o);
            block.removeAttribute('data-xenon-src'); block.textContent = '';
            await construct(tpl.content, block, speed, agent.color);
          }
          if (o.render) await o.render(block, { agent });
          if (job.src) await construct(job.src, block, speed, agent.color);
          else for (const leaf of job.leaves){ if (leaf.matches(MEDIA) || leaf.querySelector?.(MEDIA)) await mediaReady(leaf); await paint(leaf, speed); }
        } finally {
          job.stop?.();
          block.classList.remove('eui-build-active'); block.classList.add('eui-build-done');
          setTimeout(() => {
            block.classList.remove('eui-build-done'); block.style.removeProperty('--eui-build');
            for (const el of [block, ...block.querySelectorAll('[class=""]')]) if (el.getAttribute('class') === '') el.removeAttribute('class');
            if (block.getAttribute('style') === '') block.removeAttribute('style');
          }, 900);
          done++;
          emit('build-block', { block, agent, phase:'end', done, total });
          o.onBlock?.(block, { done, total });
        }
      };

      // equipo: un agente (o el tuyo) y sus subagentes, que piden bloques hasta que no quedan
      // con movimiento reducido no salen subagentes: los bloques se arman en su sitio, uno tras otro
      const own = !o.agent && !reduced;
      const ag = o.agent || (reduced ? null : spawnAgent({ label: o.label || 'Construcción', color: o.color }));
      const runners = [];
      if (reduced){
        const quiet = ag || { color: [128,128,140] };
        runners.push((async () => { for (let el; (el = await take());) await work({ target: el, agent: quiet }); })());
      } else if (ag){
        for (let i = 0; i < workers; i++){
          runners.push((async () => { await sleep(i*260); return spawnSubagent(ag, { label: o.subagentLabel || 'construye', next: take, work }); })());
        }
      }

      // HTML: cada bloque de primer nivel se crea vacío en cuanto está completo y entra a la cola
      if (streaming){
        let buf = '', emitted = 0;
        const tpl = document.createElement('template');
        const flush = final => {
          tpl.innerHTML = buf; cleanHTML(tpl.content, o);
          const nodes = [...tpl.content.childNodes].filter(n => n.nodeType === 1 || n.data?.trim());
          const ready = final ? nodes.length : nodes.length - 1;      // el último puede seguir llegando
          for (; emitted < ready; emitted++){
            let n = nodes[emitted];
            if (n.nodeType === 3){ const p = document.createElement('p'); p.textContent = n.data.trim(); n = p; }
            const shell = n.cloneNode(false); shell.classList.add('eui-build-shell');
            root.appendChild(shell);
            jobs.set(shell, { src: n, leaves: [] });
            push(shell);
          }
        };
        try { for await (const c of chunksOf(source)){ buf += c; flush(false); } flush(true); }
        catch (err){ emit('build-error', { error: err }); }
      }
      ended = true; waiting.splice(0).forEach(w => w());
      await Promise.all(runners);

      // sin créditos, sin conexión o sin cubos libres: lo que faltó se termina al instante (nunca queda oculto)
      const rest = queue.splice(0);
      for (const b of rest){
        const job = jobs.get(b);
        b.classList.remove('eui-build-plan', 'eui-build-shell');
        if (job.src) b.replaceChildren(...[...job.src.childNodes].map(n => n.cloneNode(true)));
        job.leaves.forEach(l => l.classList.remove('eui-build-ghost'));
      }
      if (own && ag) releaseAgent(ag);
      const result = { blocks: total, built: done, skipped: rest.length, ms: Math.round(performance.now() - t0) };
      root.removeAttribute('aria-busy');
      emit('build-end', result);
      return result;
    }

    /* ---------- escanear: los subagentes recorren contenido real y marcan lo que encuentran ----------
       scan(objetivo)  → texto en pantalla: busca correos, teléfonos, montos, fechas, enlaces, documentos y
                         tarjetas (o tus patrones) en los nodos de texto y marca cada coincidencia donde está.
                         Una imagen, un canvas o un video (la foto de un documento, la cámara): encuentra
                         las líneas de texto analizando sus píxeles; con detect() usas tu OCR o tu modelo de
                         visión, y si el navegador tiene TextDetector, lee el texto.
       Cada subagente toma un bloque, una línea de escaneo lo recorre y las marcas aparecen cuando la línea
       pasa por ellas. Devuelve lo encontrado con su texto, su elemento y su Range. */
    function scanContent(target, o = {}){
      if (target && !(target instanceof Element) && typeof target === 'object' && !Array.isArray(target) && !(target instanceof NodeList) && !o.find && !o.detect && Object.keys(o).length === 0){ o = target; target = o.target; }
      const roots = typeof target === 'string' ? [...document.querySelectorAll(target)] : target instanceof Element ? [target] : [...(target || [])];
      if (!roots.length) return Promise.reject(new Error('ElementUI.Xenon.scan: no encontré qué escanear.'));
      return runScan(roots, o);
    }
    const SCAN_MEDIA = 'img,canvas,video';
    const MONTHS = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic';
    const luhn = t => { const d = t.replace(/\D/g, ''); if (d.length < 13 || d.length > 19) return false; let s = 0; for (let i = 0; i < d.length; i++){ let n = +d[d.length-1-i]; if (i % 2){ n *= 2; if (n > 9) n -= 9; } s += n; } return s % 10 === 0; };
    const DETECTORS = {
      tarjeta:   { label:'Tarjeta',   re:/\b(?:\d[ -]?){12,18}\d\b/g, test: luhn },
      correo:    { label:'Correo',    re:/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g },
      enlace:    { label:'Enlace',    re:/\bhttps?:\/\/[^\s<>"')]+|\bwww\.[^\s<>"')]+/g },
      documento: { label:'Documento', re:/\b(?:NIT|C\.?C\.?|RUT|RUC|DNI|CUIT|RFC|ID|Pasaporte)\.?\s*(?:n[.ºo°]*\s*)?:?\s*[A-Z0-9][\d.\-]{5,}\d\b/gi },
      fecha:     { label:'Fecha',     re:new RegExp(`\\b\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}\\b|\\b\\d{4}-\\d{2}-\\d{2}\\b|\\b\\d{1,2}\\s+(?:de\\s+)?(?:${MONTHS})\\.?(?:\\s+(?:de\\s+)?\\d{4})?\\b`, 'gi') },
      monto:     { label:'Monto',     re:/(?:[$€£]|\b(?:COP|USD|EUR|MXN)\s?)\s?\d{1,3}(?:[.,\s]\d{3})*(?:[.,]\d{1,2})?\b|\b\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})?\s?(?:COP|USD|EUR|MXN|€)/g },
      telefono:  { label:'Teléfono',  re:/(?:\+\d{1,3}[\s.-]?)?(?:\(\d{1,4}\)[\s.-]?\d{3}[\s.-]?\d{3,4}|\b\d{3}[\s.-]?\d{3,4}[\s.-]?\d{3,4})\b/g },
    };
    function detectorsOf(find){
      const list = find == null ? Object.keys(DETECTORS) : Array.isArray(find) ? find : [find];
      return list.map(f => {
        if (typeof f === 'string'){ const d = DETECTORS[f]; if (!d) throw new Error(`ElementUI.Xenon.scan: no conozco «${f}». Usa: ${Object.keys(DETECTORS).join(', ')}`); return { type:f, ...d }; }
        if (f instanceof RegExp) return { type:'patron', label:'Coincidencia', re: new RegExp(f.source, f.flags.includes('g') ? f.flags : f.flags + 'g') };
        if (typeof f === 'function') return { type:'propio', label:'Coincidencia', fn:f };
        const re = f.pattern || f.re;
        return { type: f.type || f.name || 'propio', label: f.label || f.name || 'Coincidencia', fn: f.fn, test: f.test,
          re: re ? new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g') : null };
      });
    }
    function matchText(text, dets){
      const out = [];
      dets.forEach((d, pri) => {
        if (d.fn){ for (const m of d.fn(text) || []) out.push({ start:m.index, end:m.index + (m.length ?? m.text.length), type:m.type || d.type, label:m.label || d.label, pri }); return; }
        d.re.lastIndex = 0;
        for (let m; (m = d.re.exec(text));){
          if (!m[0].trim()){ d.re.lastIndex++; continue; }
          if (d.test && !d.test(m[0])) continue;
          const lead = m[0].length - m[0].trimStart().length, tail = m[0].length - m[0].trimEnd().length;
          out.push({ start:m.index + lead, end:m.index + m[0].length - tail, type:d.type, label:d.label, pri });
        }
      });
      // si dos coincidencias se pisan, gana la del detector que va primero (y luego la más larga)
      out.sort((a, b) => a.start - b.start || a.pri - b.pri || (b.end - b.start) - (a.end - a.start));
      const kept = [];
      for (const m of out){
        const clash = kept.findIndex(k => m.start < k.end && k.start < m.end);
        if (clash < 0) kept.push(m);
        else if (m.pri < kept[clash].pri) kept[clash] = m;
      }
      return kept;
    }
    function textItems(block, dets){
      const items = [];
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, { acceptNode: n => {
        const p = n.parentElement;
        if (!p || !n.data.trim() || p.closest('script,style,noscript,template,.eui-scan-layer')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      } });
      // une los nodos de texto de un mismo bloque: «$ 1.200» partido en dos <span> también se encuentra
      // entre bloques distintos o tras un <br> va un separador (no es letra ni espacio): «456-7» y «Factura»
      // en dos celdas no se leen como una sola palabra
      const nodes = []; let text = '', prevBlock = null, prev = null;
      const blockOf = n => { for (let e = n.parentElement; e && e !== block; e = e.parentElement){ const d = getComputedStyle(e).display; if (d !== 'inline' && d !== 'contents') return e; } return block; };
      const brBetween = (a, b) => { const r = document.createRange(); r.setStartAfter(a); r.setEndBefore(b); const f = r.cloneContents(); return !!f.querySelector?.('br'); };
      for (let n; (n = walker.nextNode());){
        const bk = blockOf(n);
        if (prev && (bk !== prevBlock || brBetween(prev, n))) text += '\u0001';
        nodes.push({ n, at: text.length }); text += n.data; prev = n; prevBlock = bk;
      }
      const locate = pos => { let lo = 0; for (let i = 0; i < nodes.length; i++) if (nodes[i].at <= pos) lo = i; return [nodes[lo].n, pos - nodes[lo].at]; };
      for (const m of matchText(text, dets)){
        const range = document.createRange();
        const [sn, so] = locate(m.start), [en, eo] = locate(m.end - 1);
        try { range.setStart(sn, so); range.setEnd(en, eo + 1); } catch (e){ continue; }
        const el = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
        if (el && !el.getClientRects().length) continue;      // oculto
        items.push({ type:m.type, label:m.label, text:text.slice(m.start, m.end), range, element: el });
      }
      return items;
    }
    // Líneas de texto de una imagen, leyendo sus píxeles: umbral de Otsu, perfil por filas y por columnas
    function imageLines(src){
      const nw = src.naturalWidth || src.videoWidth || src.width, nh = src.naturalHeight || src.videoHeight || src.height;
      if (!nw || !nh) return null;
      const k = Math.min(1, 1000/nw), w = Math.max(1, Math.round(nw*k)), h = Math.max(1, Math.round(nh*k));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently:true }); g.drawImage(src, 0, 0, w, h);
      let px; try { px = g.getImageData(0, 0, w, h).data; } catch (e){ return null; }   // imagen de otro dominio sin CORS
      const L = new Uint8Array(w*h), hist = new Array(256).fill(0);
      for (let i = 0, j = 0; i < L.length; i++, j += 4){ const v = (px[j]*.3 + px[j+1]*.59 + px[j+2]*.11) | 0; L[i] = v; hist[v]++; }
      let sum = 0; for (let i = 0; i < 256; i++) sum += i*hist[i];
      let sB = 0, wB = 0, best = 0, th = 128;
      for (let t = 0; t < 256; t++){ wB += hist[t]; if (!wB) continue; const wF = L.length - wB; if (!wF) break; sB += t*hist[t];
        const mB = sB/wB, mF = (sum - sB)/wF, v = wB*wF*(mB - mF)**2; if (v > best){ best = v; th = t; } }
      let darkCount = 0; for (const v of L) if (v < th) darkCount++;
      const invert = darkCount > L.length*.5;                       // texto claro sobre fondo oscuro
      const ink = i => invert ? L[i] > th : L[i] < th;
      const rows = new Uint16Array(h);
      for (let y = 0; y < h; y++){ let n = 0; for (let x = 0; x < w; x++) if (ink(y*w + x)) n++; rows[y] = n; }
      const minRow = Math.max(2, w*.004), maxRow = w*.92, bands = [];
      for (let y = 0, start = -1, gap = 0; y <= h; y++){
        const on = y < h && rows[y] > minRow && rows[y] < maxRow;
        if (on){ if (start < 0) start = y; gap = 0; }
        else if (start >= 0 && ++gap > 2){ bands.push([start, y - gap + 1]); start = -1; gap = 0; }
      }
      const out = [];
      for (const [y0, y1] of bands){
        const bh = y1 - y0; if (bh < 4 || bh > h*.25) continue;
        const cols = new Uint8Array(w);
        for (let x = 0; x < w; x++){ for (let y = y0; y < y1; y++) if (ink(y*w + x)){ cols[x] = 1; break; } }
        const join = Math.max(6, bh*1.1);
        for (let x = 0, s0 = -1, gap = 0; x <= w; x++){
          if (x < w && cols[x]){ if (s0 < 0) s0 = x; gap = 0; }
          else if (s0 >= 0 && (++gap > join || x === w)){ const x1 = x - gap + 1; if (x1 - s0 > bh*.8) out.push({ x:s0/k, y:y0/k, w:(x1 - s0)/k, h:bh/k }); s0 = -1; gap = 0; }
        }
        if (out.length > 160) break;
      }
      // las que comparten fila se numeran como una línea
      let line = 0, lastY = -1e9;
      out.sort((a, b) => a.y - b.y || a.x - b.x).forEach(r => { if (r.y - lastY > r.h*.6){ line++; lastY = r.y; } r.label = `Línea ${line}`; r.type = 'linea'; });
      return { regions: out, size:[nw, nh] };
    }
    async function mediaItems(el, o, agent, dets){
      if (el.tagName === 'IMG') await mediaReady(el);
      const nw = el.naturalWidth || el.videoWidth || el.width, nh = el.naturalHeight || el.videoHeight || el.height;
      let regions = null, how = 'lineas';
      if (o.detect){ regions = await o.detect(el, { agent }); how = 'propio'; }
      else if (o.ocr !== false && typeof window.TextDetector === 'function'){
        try { const found = await new window.TextDetector().detect(el);
          regions = found.map(f => ({ x:f.boundingBox.x, y:f.boundingBox.y, w:f.boundingBox.width, h:f.boundingBox.height, text:f.rawValue, label:'Texto', type:'texto' })); how = 'ocr'; } catch (e){ regions = null; }
      }
      if (!regions){ const r = imageLines(el); regions = r ? r.regions : [{ x:0, y:0, w:nw, h:nh, label:'Documento', type:'documento' }]; how = r ? 'lineas' : 'sin-pixeles'; }
      return regions.map(r => {
        // si la región trae texto, los detectores dicen qué es (un monto, una fecha…)
        const m = r.text ? matchText(r.text, dets)[0] : null;
        return { type: m ? m.type : (r.type || 'region'), label: m ? m.label : (r.label || 'Región'), text: r.text || '', element: el, box: { x:r.x, y:r.y, w:r.w, h:r.h }, size:[nw, nh], source: how };
      });
    }

    // capa fija para las marcas: siguen el scroll de la página y de los paneles, y se recortan a su panel
    let scanLayer = null, scanMarks = [], scanRaf = 0;
    const scrollParent = el => { for (let p = el?.parentElement; p && p !== document.body; p = p.parentElement){ const cs = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(cs.overflow + cs.overflowY + cs.overflowX)) return p; } return null; };
    function itemRects(it){
      if (it.range) return [...it.range.getClientRects()].filter(r => r.width > 1);
      const r = it.element.getBoundingClientRect();
      if (!it.box) return [r];
      const sx = r.width/it.size[0], sy = r.height/it.size[1];
      return [{ left:r.left + it.box.x*sx, top:r.top + it.box.y*sy, width:it.box.w*sx, height:it.box.h*sy }];
    }
    function placeMarks(){
      scanRaf = 0;
      for (const mk of scanMarks){
        const rs = itemRects(mk.item), clip = mk.clipEl?.getBoundingClientRect();
        mk.els.forEach((el, i) => {
          const r = rs[i]; if (!r){ el.style.display = 'none'; return; }
          let x0 = r.left - 2, y0 = r.top - 1, x1 = r.left + r.width + 2, y1 = r.top + r.height + 1;
          if (clip){ x0 = Math.max(x0, clip.left); y0 = Math.max(y0, clip.top); x1 = Math.min(x1, clip.right); y1 = Math.min(y1, clip.bottom); }
          if (x1 <= x0 || y1 <= y0){ el.style.display = 'none'; return; }
          el.style.display = ''; el.style.transform = `translate(${x0}px,${y0}px)`; el.style.width = (x1 - x0) + 'px'; el.style.height = (y1 - y0) + 'px';
        });
      }
    }
    const schedulePlace = () => { if (!scanRaf) scanRaf = requestAnimationFrame(placeMarks); };
    function ensureLayer(){
      if (scanLayer?.isConnected) return scanLayer;
      scanLayer = document.createElement('div'); scanLayer.className = 'eui-scan-layer'; scanLayer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(scanLayer);
      addEventListener('scroll', schedulePlace, true); addEventListener('resize', schedulePlace);
      return scanLayer;
    }
    function addMark(item, color, tag){
      ensureLayer();
      const rects = itemRects(item);
      const els = rects.map((_, i) => {
        const el = document.createElement('div'); el.className = 'eui-scan-mark' + (item.box ? ' is-region' : '');
        el.style.setProperty('--eui-scan', typeof color === 'string' ? color : rgb(color));
        if (i === 0 && tag !== false){
          const t = document.createElement('span'); t.className = 'eui-scan-tag'; t.textContent = item.label; el.appendChild(t);
          // por defecto la etiqueta anuncia el hallazgo y se va: en un documento denso no tapa el texto vecino
          if (tag !== true) setTimeout(() => t.classList.add('is-gone'), 2400);
        }
        scanLayer.appendChild(el); return el;
      });
      const mk = { item, els, clipEl: scrollParent(item.element) };
      scanMarks.push(mk); schedulePlace();
      return mk;
    }
    function clearScan(){
      for (const mk of scanMarks) mk.els.forEach(e => e.remove());
      scanMarks = [];
    }

    async function runScan(roots, o){
      const dets = detectorsOf(o.find);
      const speed = Math.max(.2, +o.speed || 1), workers = clamp(Math.round(o.workers ?? 3), 1, 8);
      if (o.clear !== false) clearScan();
      const blocks = [];
      for (const r of roots){
        if (r.matches(SCAN_MEDIA)) blocks.push(r);
        else if (o.blocks) blocks.push(...r.querySelectorAll(o.blocks));
        else { const kids = [...r.children].filter(k => !k.matches('script,style,template') && k.getClientRects().length); blocks.push(...(kids.length > 1 ? kids : [r])); }
      }
      const queue = blocks.slice(), all = [], t0 = performance.now();
      const take = async () => queue.shift() || null;
      emit('scan-start', { blocks: blocks.length });
      roots.forEach(r => r.setAttribute('aria-busy', 'true'));
      let done = 0;

      const work = async ({ target: block, agent }) => {
        const col = agent.color, isMedia = block.matches(SCAN_MEDIA);
        const items = isMedia ? await mediaItems(block, o, agent, dets) : textItems(block, dets);
        if (!isMedia && o.images !== false) block.querySelectorAll('img').forEach(img => { if (img.getClientRects().length) items.push({ type:'imagen', label:'Imagen', text: img.alt || '', element: img }); });
        // la línea recorre el bloque de arriba abajo; cada marca aparece cuando la línea pasa por ella
        const sweep = document.createElement('div'); sweep.className = 'eui-scan-sweep'; sweep.style.setProperty('--eui-scan', rgb(col));
        sweep.innerHTML = '<i></i><b></b>'; ensureLayer().appendChild(sweep);
        const clipEl = scrollParent(block);
        const dur = reduced ? 0 : clamp(block.getBoundingClientRect().height*5, 900, 2800)/speed;
        const pending = items.map(it => ({ it, y: (() => { const r = itemRects(it)[0]; return r ? r.top + r.height/2 : 0; })() }));
        const start = performance.now();
        await new Promise(res => {
          (function step(){
            const r = block.getBoundingClientRect(), cr = clipEl?.getBoundingClientRect();
            const p = dur ? clamp((performance.now() - start)/dur, 0, 1) : 1, lineY = r.top + r.height*p;
            let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
            if (cr){ x0 = Math.max(x0, cr.left); y0 = Math.max(y0, cr.top); x1 = Math.min(x1, cr.right); y1 = Math.min(y1, cr.bottom); }
            Object.assign(sweep.style, { transform:`translate(${x0}px,${y0}px)`, width: Math.max(0, x1 - x0)+'px', height: Math.max(0, y1 - y0)+'px' });
            sweep.style.setProperty('--y', (lineY - y0) + 'px');
            for (let i = pending.length - 1; i >= 0; i--){
              const q = pending[i], rr = itemRects(q.it)[0];
              const y = rr ? rr.top + rr.height/2 : r.top;
              if (y <= lineY){ pending.splice(i, 1); addMark(q.it, o.colors?.[q.it.type] || col, o.tags); q.it.agent = agent.label; all.push(q.it); emit('scan-item', { ...q.it, agent }); o.onItem?.(q.it); }
            }
            if (p >= 1 && !pending.length) return res();
            requestAnimationFrame(step);
          })();
        });
        sweep.classList.add('is-done'); setTimeout(() => sweep.remove(), 500);
        done++;
        emit('scan-block', { block, agent, items: items.length, done, total: blocks.length });
      };

      const own = !o.agent && !reduced;
      const ag = o.agent || (reduced ? null : spawnAgent({ label: o.label || 'Escáner', color: o.color || 'turquesa' }));
      const runners = [];
      if (reduced){ const quiet = ag || { color:[128,128,140], label:'Escáner' }; runners.push((async () => { for (let b; (b = await take());) await work({ target:b, agent:quiet }); })()); }
      else if (ag) for (let i = 0; i < Math.min(workers, blocks.length); i++) runners.push((async () => { await sleep(i*240); return spawnSubagent(ag, { label: o.subagentLabel || 'escanea', next: take, work }); })());
      await Promise.all(runners);
      const skipped = queue.length; queue.length = 0;
      if (own && ag) releaseAgent(ag);
      roots.forEach(r => r.removeAttribute('aria-busy'));
      const counts = {}; all.forEach(it => counts[it.type] = (counts[it.type] || 0) + 1);
      const result = { items: all, counts, blocks: blocks.length, scanned: done, skipped, ms: Math.round(performance.now() - t0), clear: clearScan };
      emit('scan-end', { items: all.length, counts, blocks: blocks.length, scanned: done, skipped, ms: result.ms });
      announce(all.length ? `Escaneo terminado: ${all.length} hallazgo${all.length > 1 ? 's' : ''}.` : 'Escaneo terminado: nada encontrado.');
      return result;
    }

    /* ---------- modo trabajo (la app decide qué hacer: acoplar el avatar, mostrar un lienzo…) ---------- */
    let working = false, leaveTimer = 0, entering = null;
    function enterWork(){
      clearTimeout(leaveTimer);
      if (working) return entering || Promise.resolve();
      working = true;
      const waits = [];
      emit('work-start', { waitUntil: p => waits.push(Promise.resolve(p)) });
      entering = Promise.race([Promise.all(waits), sleep(4000)]).then(() => { entering = null; });
      return entering;
    }
    function maybeLeaveWork(){
      clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => {
        if (!working || pointers.length || agents.some(a => a.subs.length)) return;
        working = false; emit('work-end', {});
      }, 1400);
    }

    /* ---------- punteros (se dibujan en la capa compartida) ---------- */
    const pointers = [], boxes = [];
    let api = null;                                  // se asigna al final: para leer api.targets
    /* ---------- subagentes en la página: prismas que seleccionan, dan clic, arrastran y escriben ----------
       Cada subagente sale de la esfera como un prisma pequeño de su color y cambia de forma según lo que va a hacer:
       octaedro (seleccionar), tetraedro (dar clic), caja (arrastrar) y cuña (escribir). Sale sólido, con caras de su color;
       a medida que gasta su presupuesto las caras se vacían hasta quedar los bordes, y luego los bordes se acortan hacia
       los vértices, como los cubos con los créditos. Caras planas y trazos en la capa compartida: sin sombras ni desenfoques. */
    function launch(s, done){
      const c = s.cube;
      if (destroyed || !c || !c.V) { done(); return; }   // destruido o el cubo ya no está: no hay a quién lanzar
      measure();
      const [cx, cy] = toClient([c.sx, c.sy]);
      let x0 = Infinity, x1 = -Infinity; for (const q of c.V){ const [qx] = toClient(q); x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); }
      const sphereR = Math.max(4, (x1 - x0)/2), oc = [cx - (cvRect.left + cvRect.width/2), cy - (cvRect.top + cvRect.height/2)], ol = Math.hypot(oc[0], oc[1]) || 1;
      const pr = { x: cx, y: cy, vx: oc[0]/ol*260, vy: oc[1]/ol*260, rx: .5, ry: .6, rz: 0, R: sphereR, Rt: PRISM_R, shape: 'octa', next: 'octa', morph: 1, press: 0 };
      c.out = c.outT = 1;
      pointers.push({ sub: s, pr, lead: pr, home: sphereR, undock: 1, dock: 0, fade: 1, side: Math.random() < .5 ? -1 : 1, phase:'burst', t:0, tx:0, ty:0, wait:0, left: s.tasks, done, box:null, label:0, labelT:0, trail:[], target:null, rect:null, action:'select' });
    }
    // tamaño de los prismas (radio en px; data-xenon-prism-size): para planos grandes o videos
    const PRISM_R = Math.max(6, Math.min(60, parseFloat(host.getAttribute('data-xenon-prism-size')) || 12)), LK = Math.pow(PRISM_R/12, .6);
    const SHAPES = (() => {
      const box = []; for (let i=0;i<8;i++) box.push([(i&1?1:-1)*.9, (i&2?1:-1)*.9, (i&4?1:-1)*.9]);
      const boxE = []; for (let i=0;i<8;i++) for (const b of [1,2,4]) if (!(i & b)) boxE.push([i, i|b]);
      const t3 = [90, 210, 330].map(g => [Math.cos(g*Math.PI/180)*1.15, -.55, Math.sin(g*Math.PI/180)*1.15]);
      return {
        // seleccionar: el «rombo en 3D»
        octa:  { V: [[1.3,0,0],[-1.3,0,0],[0,1.3,0],[0,-1.3,0],[0,0,1.3],[0,0,-1.3]],
                 E: [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[2,5],[3,4],[3,5]],
                 F: [[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,4,2],[1,3,4],[1,5,3],[1,2,5]] },
        // dar clic: una pirámide con la punta hacia abajo
        tetra: { V: [[0,1.35,0], ...t3], E: [[0,1],[0,2],[0,3],[1,2],[2,3],[3,1]], F: [[0,1,2],[0,2,3],[0,3,1],[1,3,2]] },
        // arrastrar: una caja que carga lo que mueve
        box:   { V: box, E: boxE, F: FACES },
        // escribir: una cuña alargada que avanza por las líneas
        wedge: { V: [[-1.3,-.75,0],[-1.3,.55,.75],[-1.3,.55,-.75],[1.3,-.75,0],[1.3,.55,.75],[1.3,.55,-.75]],
                 E: [[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5]], F: [[0,1,2],[3,5,4],[0,3,4,1],[1,4,5,2],[2,5,3,0]] },
      };
    })();
    const SHAPE_OF = { select:'octa', click:'tetra', drag:'box', type:'wedge' };
    const ACTIONS = ['select', 'click', 'drag', 'type'];
    // Desgaste del subagente (0-1): lo que lleva hecho de sus tareas, y más con poco saldo.
    // Primera mitad: sus caras pierden el color hasta quedar solo los bordes. Segunda mitad: los bordes se acortan hacia los vértices.
    const wear = s => { const spent = s && isFinite(s.tasks) && s.tasks > 0 ? clamp(s.completed/s.tasks, 0, 1) : 0; return clamp(spent*.92 + (1 - credit)*.5, 0, 1); };
    const prismFill = s => clamp(1 - wear(s)/.5, 0, 1);
    const edgeLen = s => { const w = wear(s); return w < .5 ? .5 : mix(.5, .15, (w - .5)/.5); };
    const PRISM_L = norm([-.45, -.7, .55]), PRISM_H = norm(add(PRISM_L, [0,0,1]));
    const rectOf = t => {
      if (t instanceof Element) return t.getBoundingClientRect();
      const r = { left: t.left ?? t.x, top: t.top ?? t.y, width: t.width ?? 0, height: t.height ?? 0 };
      return { ...r, right: r.left + r.width, bottom: r.top + r.height };
    };
    function resolveTarget(p){
      const s = p.sub;
      if (s.forced){ const f = s.forced; s.forced = null; return f; }
      let t = s.targets ?? api.targets;
      if (!t) return null;
      if (typeof t === 'function'){
        // la función puede devolver un destino concreto o una lista/selector para elegir entre ellos
        t = t(s.agent, s.index);
        if (!t) return null;
        if (t instanceof Element || (!Array.isArray(t) && typeof t !== 'string' && !(t instanceof NodeList))) return t;
      }
      const list = typeof t === 'string' ? [...document.querySelectorAll(t)] : t instanceof Element ? [t] : [...t];
      if (Array.isArray(s.targets)) return list[s.index] || null;          // lista propia: en orden
      const shown = list.filter(x => !(x instanceof Element) || (x.isConnected && x.getBoundingClientRect().width > 0));
      const free = shown.filter(x => !(x instanceof Element) || !busyTargets.has(x));
      const pool = free.length ? free : shown;
      return pool.length ? pool[Math.floor(Math.random()*pool.length)] : null;
    }
    // Qué hace con el destino: la acción pedida, una lista que se recorre, o «auto» según lo que es el elemento
    function actionFor(s, t, i){
      let a = s.action;
      if (Array.isArray(a)) a = a[i % a.length];
      if (typeof a === 'function') a = a(t, i);
      if (ACTIONS.includes(a)) return a === 'drag' && !(t instanceof Element) ? 'select' : a;
      if (t instanceof Element){
        if (t.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),textarea,[contenteditable=""],[contenteditable="true"]')) return 'type';
        if (t.matches('button,a,[role=button],input[type=checkbox],input[type=radio],input[type=button],input[type=submit],summary,select')) return 'click';
      }
      return ['select', 'type', 'click'][i % 3];
    }
    const setShape = (p, shape) => { if (p.pr.next !== shape){ p.pr.next = shape; p.pr.morph = 0; } };
    function nextTarget(p){
      const t = resolveTarget(p), s = p.sub, i = s.index;
      s.index++;
      p.phase = 'go';
      if (t){
        p.target = t; p.rect = null;
        if (t instanceof Element) busyTargets.add(t);
      } else {
        p.target = null;                                  // sin destinos: un hueco libre de la pantalla, fuera de la esfera
        measure();
        const m = 40, cx = cvRect.left + cvRect.width/2, cy = cvRect.top + cvRect.height/2;
        const R0 = cfg.shellR*focal/cfg.camD/dpr*cvScale*1.08 + 16;
        const gap = (x, y) => { const nx = clamp(cx, x, x+240), ny = clamp(cy, y, y+110); return Math.hypot(nx-cx, ny-cy) - R0; };
        const maxX = Math.max(m, innerWidth - m - 260), maxY = Math.max(m, innerHeight - m - 150);
        const cands = [[m,m],[maxX,m],[m,maxY],[maxX,maxY]];
        for (let k=0;k<30;k++) cands.push([m + Math.random()*(maxX-m), m + Math.random()*(maxY-m)]);
        const free = cands.filter(q => gap(q[0], q[1]) > 0);
        const best = free.length ? free[Math.floor(Math.random()*free.length)] : cands.reduce((a,q) => gap(q[0],q[1]) > gap(a[0],a[1]) ? q : a);
        p.rect = { left: best[0], top: best[1], width: 110 + Math.random()*130, height: 50 + Math.random()*60 };
      }
      p.action = actionFor(s, t, i);
      setShape(p, SHAPE_OF[p.action]);
      aimAt(p);
    }
    const liveRect = p => p.target instanceof Element && p.target.isConnected ? p.target.getBoundingClientRect() : rectOf(p.rect || p.target || { left: p.pr.x, top: p.pr.y });
    // A dónde va antes de empezar: la esquina (seleccionar), el centro (clic, arrastrar) o el inicio de la línea (escribir)
    function aimAt(p){
      const r = liveRect(p);
      if (p.action === 'select'){ p.tx = r.left; p.ty = r.top; }
      else if (p.action === 'type'){ p.tx = r.left + 8; p.ty = r.top + Math.min(r.height, 22)/2; }
      else if (p.action === 'click'){ p.tx = r.left + r.width/2; p.ty = r.top + r.height/2 - 12; }
      else { p.tx = r.left + r.width/2; p.ty = r.top + r.height/2; }
    }
    // Pide el siguiente destino: mientras espera, el subagente se queda donde está; null lo manda a casa
    function pull(p){
      p.phase = 'wait'; p.tx = p.pr.x; p.ty = p.pr.y;
      Promise.resolve().then(() => p.sub.next(handleOf(p.sub.agent), p.sub.index)).catch(() => null).then(t => {
        if (p.phase !== 'wait') return;
        if (t && !restricted && !offline && !p.sub.recall){ p.sub.forced = t; nextTarget(p); }
        else goHome(p);
      });
    }
    function freeTarget(p){ if (p.target instanceof Element) busyTargets.delete(p.target); }
    function spring(o, tx, ty, k, z, dt){
      const c = 2*Math.sqrt(k)*z;
      o.vx += ((tx-o.x)*k - o.vx*c)*dt; o.vy += ((ty-o.y)*k - o.vy*c)*dt;
      o.x += o.vx*dt; o.y += o.vy*dt;
      return Math.hypot(tx-o.x, ty-o.y);
    }
    const closeBox = p => { if (p.box){ p.box.done = true; p.box.doneAt = p.box.life; p.box = null; } };
    const taskInfo = p => ({ agent: handleOf(p.sub.agent), subagent: p.sub.label, target: p.target, index: p.sub.index - 1, action: p.action });
    const goHome = p => { freeTarget(p); closeBox(p); endDrag(p, false); p.phase = 'home'; p.t = 0; setShape(p, 'octa'); };

    /* ---------- arrastrar: el elemento real se levanta, sigue al prisma y se suelta ----------
       Sin `to`, lo intercambia con su vecino; con `to` (un elemento, un punto o una función) lo lleva allí.
       drop: 'insert' (por defecto con un elemento: lo mueve en el DOM, con una transición FLIP) o 'return' (vuelve). */
    const STYLE_KEYS = ['transform', 'transition', 'zIndex', 'position', 'outline', 'outlineOffset', 'willChange'];
    const saveStyle = el => { const o = {}; for (const k of STYLE_KEYS) o[k] = el.style[k]; return o; };
    const loadStyle = (el, o) => { for (const k of STYLE_KEYS) el.style[k] = o[k]; };
    function dragDest(p){
      const s = p.sub, t = p.target;
      let to = typeof s.to === 'function' ? s.to(t, p.sub.index - 1) : s.to;
      if (!to && t.parentElement){
        const sibs = [...t.parentElement.children].filter(x => x !== t && x.getBoundingClientRect().height > 0 && getComputedStyle(x).position !== 'absolute');
        const i = [...t.parentElement.children].indexOf(t);
        to = sibs.find(x => [...t.parentElement.children].indexOf(x) > i) || sibs[sibs.length - 1] || null;
      }
      const drop = s.drop || (to instanceof Element ? 'insert' : 'return');
      return { to, drop };
    }
    function startDrag(p){
      const t = p.target, r = t.getBoundingClientRect(), { to, drop } = dragDest(p);
      p.drag = { el: t, style: saveStyle(t), x0: p.pr.x, y0: p.pr.y, to, drop, ox: r.left + r.width/2 - p.pr.x, oy: r.top + r.height/2 - p.pr.y };
      if (getComputedStyle(t).position === 'static') t.style.position = 'relative';
      t.style.transition = 'none'; t.style.zIndex = '5'; t.style.willChange = 'transform';
      t.style.outline = `1.5px solid ${rgb(p.sub.agent.color)}`; t.style.outlineOffset = '3px';
      const d = to instanceof Element ? to.getBoundingClientRect() : to ? rectOf(to) : { left: r.left + 40, top: r.top, width: r.width, height: r.height };
      p.tx = d.left + d.width/2 - p.drag.ox; p.ty = d.top + d.height/2 - p.drag.oy;
    }
    function moveDrag(p){ const D = p.drag; if (D) D.el.style.transform = `translate(${(p.pr.x - D.x0).toFixed(1)}px,${(p.pr.y - D.y0).toFixed(1)}px) scale(1.02)`; }
    function endDrag(p, dropIt){
      const D = p.drag; if (!D) return; p.drag = null;
      const el = D.el, parent = el.parentElement;
      if (dropIt && D.drop === 'insert' && D.to instanceof Element && parent && D.to.parentElement === parent && el.isConnected){
        // FLIP: se mide todo antes, se mueve en el DOM y cada hermano viaja de donde estaba a donde quedó
        const sibs = [...parent.children], before = new Map(sibs.map(e => [e, e.getBoundingClientRect()]));
        const saved = new Map(sibs.filter(e => e !== el).map(e => [e, saveStyle(e)]));
        const i = sibs.indexOf(el), j = sibs.indexOf(D.to);
        j > i ? D.to.after(el) : D.to.before(el);
        el.style.transform = '';
        for (const e of sibs){
          const a = before.get(e), b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
          if (Math.abs(dx) + Math.abs(dy) < .5) continue;
          e.style.transition = 'none'; e.style.transform = `translate(${dx}px,${dy}px)`;
        }
        requestAnimationFrame(() => requestAnimationFrame(() => { for (const e of sibs){ e.style.transition = 'transform .45s cubic-bezier(.2,.7,.2,1)'; e.style.transform = ''; } }));
        setTimeout(() => { loadStyle(el, D.style); for (const [e, st] of saved) loadStyle(e, st); }, 520);
        emit('drop', { ...taskInfo(p), to: D.to, moved: true });
      } else {
        el.style.transition = 'transform .4s cubic-bezier(.2,.7,.2,1)'; el.style.transform = '';
        setTimeout(() => loadStyle(el, D.style), 420);
        if (dropIt) emit('drop', { ...taskInfo(p), to: D.to, moved: false });
      }
    }

    // escribir: si el destino es un campo y hay texto, lo escribe de verdad, letra por letra
    const typeText = p => { const s = p.sub, t = s.text; return typeof t === 'function' ? t(p.target, p.sub.index - 1) : t; };
    const isField = t => t instanceof Element && (t.matches('input,textarea') || t.isContentEditable);
    function setField(t, v){
      if (t.isContentEditable) t.textContent = v; else t.value = v;
      t.dispatchEvent(new Event('input', { bubbles: true }));
    }

    const clicks = [];
    function drawFx(fctx, dt, S2, FW, FH, placed){
      if (reduced) dt *= .6;
      measure();
      for (let i=boxes.length-1;i>=0;i--){
        const b = boxes[i];
        b.life += dt;
        const fade = b.done ? clamp(1 - (b.life - b.doneAt)/.9, 0, 1) : 1;
        if (fade <= 0){ boxes.splice(i,1); continue; }
        const x0 = Math.min(b.x0,b.x1)*S2, y0 = Math.min(b.y0,b.y1)*S2, w = Math.abs(b.x1-b.x0)*S2, h = Math.abs(b.y1-b.y0)*S2;
        const flash = b.done ? Math.max(0, 1 - (b.life - b.doneAt)*3) : 0;
        if (b.typing){
          // lo escrito: una franja por renglón que avanza con la cuña
          const rows = b.rows, rh = h/rows;
          fctx.fillStyle = rgba(b.color, (.13 + .14*flash)*fade);
          for (let k=0;k<rows;k++){ const f = clamp(b.prog*rows - k, 0, 1); if (f > 0) fctx.fillRect(x0, y0 + k*rh + rh*.18, w*f, rh*.64); }
          fctx.strokeStyle = rgba(b.color, .2*fade); fctx.lineWidth = S2; fctx.strokeRect(x0,y0,w,h);
          continue;
        }
        fctx.fillStyle = rgba(b.color, (.07 + .16*flash)*fade); fctx.fillRect(x0,y0,w,h);
        fctx.strokeStyle = rgba(b.color, .3*fade); fctx.lineWidth = S2; fctx.strokeRect(x0,y0,w,h);
        if (!b.real){
          fctx.fillStyle = rgba(b.color, .4*fade);
          const rows = Math.max(1, Math.floor((h-12*S2)/(14*S2)));
          for (let k=0;k<rows;k++){
            const lw = (w - 20*S2) * (k===rows-1 ? .55 : .85 - (k%2)*.2) * clamp((b.life - .6 - k*.18)/.5, 0, 1);
            if (lw > 0) fctx.fillRect(x0+10*S2, y0+10*S2+k*14*S2, lw, 4*S2);
          }
        }
      }
      // el clic: un anillo que se abre desde donde tocó
      for (let i=clicks.length-1;i>=0;i--){
        const k = clicks[i]; k.life += dt;
        const f = k.life/.55; if (f >= 1){ clicks.splice(i,1); continue; }
        fctx.strokeStyle = rgba(k.color, .55*(1-f)); fctx.lineWidth = 1.5*S2;
        fctx.beginPath(); fctx.arc(k.x*S2, k.y*S2, (6 + 26*easeOut(f))*S2, 0, Math.PI*2); fctx.stroke();
      }
      for (let i=pointers.length-1;i>=0;i--){
        const p = pointers[i], col = p.sub.agent.color, c = p.sub.cube, P = p.pr;
        p.t += dt;
        if (p.sub.recall && p.phase !== 'home') goHome(p);
        P.morph = Math.min(1, P.morph + dt/.32);
        if (P.morph >= .5) P.shape = P.next;
        P.press = Math.max(0, P.press - dt*4);
        p.undock = Math.max(0, p.undock - dt/.35);
        if (p.phase === 'burst'){
          P.vx *= Math.pow(.02, dt); P.vy *= Math.pow(.02, dt); P.x += P.vx*dt; P.y += P.vy*dt;
          if (p.t > .5){ if (p.sub.next) pull(p); else nextTarget(p); }
        } else if (p.phase === 'home'){
          // vuelve en un arco suave que se cierra al llegar; frena cerca y encaja sus vértices en los del octaedro
          const [hx, hy] = toClient([c.sx, c.sy]);
          const ex = hx - P.x, ey = hy - P.y, d0 = Math.hypot(ex, ey) || 1;
          const bend = Math.min(d0, 180)*.32*p.side*clamp((d0 - 30)/120, 0, 1);
          const d = spring(P, hx - ey/d0*bend, hy + ex/d0*bend, d0 < 90 ? 26 : 34, 1, dt);
          P.Rt = mix(p.home, PRISM_R, clamp(d0/140, 0, 1));
          p.dock = Math.max(p.dock, smoothstep(clamp(1 - d0/150, 0, 1)));
          p.labelT = 0;
          if (!p.handoff && ((p.dock > .97 && Math.hypot(P.vx, P.vy) < 60) || p.t > 3)){
            // relevo: el octaedro de la esfera aparece mientras el prisma se desvanece en el mismo lugar
            p.handoff = true; c.outT = 0;
            if (p.failed) c.crack = 1;
          }
          if (p.handoff){
            p.fade = c.out;
            if (c.out < .04){ c.out = 0; pointers.splice(i,1); setTimeout(p.done, 450); continue; }
          }
        } else if (p.phase === 'go' || p.phase === 'wait'){
          if (p.phase === 'go') aimAt(p);
          P.Rt = PRISM_R;
          const d = spring(P, p.tx, p.ty, 34, 1, dt), slow = Math.hypot(P.vx, P.vy) < 40;
          p.labelT = 1;
          if (p.phase === 'go' && d < 3 && slow) startAct(p);
        } else if (p.phase === 'act'){
          p.labelT = 1; actStep(p, dt);
        } else if (p.phase === 'work'){
          p.labelT = 1;
          if (p.drag) moveDrag(p);
          spring(P, p.tx, p.ty, 30, 1, dt);
          p.wait -= dt;
          if (p.wait <= 0 && p.workDone) finishTask(p);
        }
        // giro lento; se inclina hacia donde va
        P.ry += dt*(1.1 + Math.min(3, Math.hypot(P.vx, P.vy)/220));
        P.rx = mix(P.rx, .45 + clamp(P.vy/600, -.5, .5), 1-Math.exp(-dt*4));
        P.rz = mix(P.rz, clamp(-P.vx/900, -.4, .4), 1-Math.exp(-dt*4));
        P.R = mix(P.R, P.Rt, 1-Math.exp(-dt*7));
        p.trail.push([P.x, P.y]); if (p.trail.length > 12) p.trail.shift();
        fctx.lineCap = 'round';
        for (let k=1;k<p.trail.length;k++){
          fctx.strokeStyle = rgba(col, .2*k/p.trail.length*(1 - Math.max(p.dock, p.undock))); fctx.lineWidth = 1.4*S2*k/p.trail.length;
          fctx.beginPath(); fctx.moveTo(p.trail[k-1][0]*S2,p.trail[k-1][1]*S2); fctx.lineTo(p.trail[k][0]*S2,p.trail[k][1]*S2); fctx.stroke();
        }
        p.errA = mix(p.errA || 0, p.failed ? 1 : 0, 1-Math.exp(-dt*6));
        const dock = Math.max(p.undock*p.undock*(3 - 2*p.undock), p.dock);
        const dockV = dock > .001 && c.OV && P.shape === 'octa' ? c.OV.map(q => toClient(q)) : null;
        // las aristas de la estela no deben verse mientras está encajado
        drawPrism(fctx, S2, P, mixC(col, ERR, p.errA), mixC(p.sub.agent.sheen, ERR, p.errA), edgeLen(p.sub), prismFill(p.sub), dockV, dock, p.fade);
      }
      drawLabels(fctx, dt, S2, FW, FH, placed);
    }
    // Empieza la acción al llegar
    function startAct(p){
      const r = liveRect(p);
      p.phase = 'act'; p.actT = 0;
      emit('task-start', taskInfo(p));
      if (p.action === 'select'){
        p.box = { x0:r.left, y0:r.top, x1:r.left, y1:r.top, color:p.sub.agent.color, life:0, done:false, real: !!p.target };
        boxes.push(p.box);
      } else if (p.action === 'type'){
        const rows = clamp(Math.round(r.height/22), 1, 4);
        p.box = { x0:r.left, y0:r.top, x1:r.right ?? r.left + r.width, y1:r.bottom ?? r.top + r.height, color:p.sub.agent.color, life:0, done:false, real:true, typing:true, rows, prog:0 };
        boxes.push(p.box);
        p.typeDur = clamp(.5*rows + r.width/900, .6, 2.6);
        p.text = isField(p.target) ? typeText(p) : null;
        if (p.text != null) p.typeFrom = p.target.isContentEditable ? p.target.textContent : p.target.value;
      } else if (p.action === 'drag'){
        startDrag(p);
      }
    }
    function actStep(p, dt){
      const P = p.pr, r = liveRect(p);
      p.actT += dt;
      if (p.action === 'select'){
        const right = r.left + r.width, bottom = r.top + r.height;
        const d = spring(P, right, bottom, 16, 1, dt);
        p.box.x0 = r.left; p.box.y0 = r.top; p.box.x1 = P.x; p.box.y1 = P.y;
        if (d < 2 && Math.hypot(P.vx, P.vy) < 40) beginWork(p);
      } else if (p.action === 'click'){
        // baja, toca (anillo y el elemento se hunde un instante) y sube
        const cx = r.left + r.width/2, cy = r.top + r.height/2;
        const dip = Math.sin(Math.PI*clamp(p.actT/.42, 0, 1));
        spring(P, cx, cy - 12 + dip*12, 60, 1, dt);
        if (!p.clicked && p.actT > .2){
          p.clicked = true; P.press = 1;
          clicks.push({ x: cx, y: cy, life: 0, color: p.sub.agent.color });
          if (p.target instanceof Element){
            p.target.classList.add('eui-xenon-press'); const t = p.target; setTimeout(() => t.classList.remove('eui-xenon-press'), 220);
            if (p.sub.click === true) try { t.click(); } catch (e) {}
          }
          emit('click', taskInfo(p));
        }
        if (p.actT > .5){ p.clicked = false; beginWork(p, .25); }
      } else if (p.action === 'drag'){
        const d = spring(P, p.tx, p.ty, 18, 1, dt);
        moveDrag(p);
        if (d < 2.5 && Math.hypot(P.vx, P.vy) < 40){ endDrag(p, true); p.tx = P.x; p.ty = P.y; beginWork(p, .3); }
      } else if (p.action === 'type'){
        const b = p.box, rows = b.rows, f = clamp(p.actT/p.typeDur, 0, 1), w = (r.width || (b.x1 - b.x0)) - 16;
        b.x0 = r.left; b.y0 = r.top; b.x1 = r.left + r.width; b.y1 = r.top + r.height; b.prog = f;
        const row = Math.min(rows - 1, Math.floor(f*rows)), rf = f*rows - row, rh = r.height/rows;
        spring(P, r.left + 8 + w*rf, r.top + rh*(row + .5), 90, 1, dt);
        if (p.text != null){ const n = Math.round(String(p.text).length*f); const v = String(p.text).slice(0, n); if (v !== p.typed){ p.typed = v; setField(p.target, v); } }
        if (f >= 1) beginWork(p, .25);
      }
    }
    function beginWork(p, minWait){
      p.phase = 'work'; p.tx = p.pr.x; p.ty = p.pr.y;
      p.wait = p.sub.taskTime != null ? p.sub.taskTime/1000 : (p.sub.work ? .3 : (minWait ?? (.9 + Math.random()*1.1)));
      p.workDone = !p.sub.work; p.workError = null;
      if (p.sub.work) Promise.resolve().then(() => p.sub.work(taskInfo(p))).catch(err => { p.workError = err || new Error('tarea fallida'); }).finally(() => { p.workDone = true; });
    }
    function finishTask(p){
      if (p.workError){
        // la tarea falló: el subagente se pone rojo y vuelve; su cubo queda agrietado un rato
        emit('task-error', { ...taskInfo(p), error: p.workError });
        p.failed = p.sub.failed = true;
        if (p.box) p.box.color = ERR;
        if (p.text != null && p.typeFrom != null) setField(p.target, p.typeFrom);
        goHome(p); return;
      }
      p.sub.completed++;
      emit('task', taskInfo(p));
      if (cfg.taskCost) spend(cfg.taskCost);
      freeTarget(p); closeBox(p); p.text = p.typed = null;
      if (p.sub.next && !restricted && !offline && !p.sub.recall) pull(p);
      else if (--p.left > 0 && !restricted && !offline) nextTarget(p); else goHome(p);
    }
    // Un prisma sólido: caras de su color con luz (como los cubos de la esfera) y aristas. Al gastarse, las caras se
    // vuelven transparentes y quedan los bordes; después los bordes se acortan hacia los vértices.
    function drawPrism(fctx, S2, P, col, sheen, len, fa, dockV, dock, alpha = 1){
      const m = P.morph, R = P.R*S2*(1 - .55*Math.sin(Math.PI*m))*(1 - .12*P.press), sh = SHAPES[P.shape] || SHAPES.octa;
      const cx = Math.cos(P.rx), sx = Math.sin(P.rx), cy = Math.cos(P.ry), sy = Math.sin(P.ry), cz = Math.cos(P.rz), sz = Math.sin(P.rz);
      const Q = sh.V.map(([x, y, z]) => {
        let X = x*cy + z*sy, Z = -x*sy + z*cy, Y = y*cx - Z*sx; Z = y*sx + Z*cx;      // giro en y, luego en x
        return [X*cz - Y*sz, X*sz + Y*cz, Z];                                           // y una inclinación
      });
      const V = Q.map(([x, y, z]) => [P.x*S2 + x*R, P.y*S2 + y*R*(1 - .18*P.press), z]);
      // acople: cada vértice se acerca a su par del octaedro de la esfera (misma posición, tamaño y giro)
      if (dockV && dock > .001 && V.length === 6) for (let k=0;k<6;k++){ V[k][0] = mix(V[k][0], dockV[k][0]*S2, dock); V[k][1] = mix(V[k][1], dockV[k][1]*S2, dock); }
      fctx.globalAlpha = alpha;
      if (!sh.EF) sh.EF = sh.E.map(([a, b]) => sh.F.map((f, i) => f.includes(a) && f.includes(b) ? i : -1).filter(i => i >= 0));
      const front = sh.F.map(f => { let z = 0; for (const v of f) z += Q[v][2]; return z/f.length > 0; });
      fctx.lineJoin = 'round'; fctx.lineCap = 'round';
      if (fa > .01){
        // caras de frente, sólidas, con la luz de arriba a la izquierda: difusa, el brillo de su color y un destello
        sh.F.forEach((f, i) => {
          if (!front[i]) return;
          let nx = 0, ny = 0, nz = 0; for (const v of f){ nx += Q[v][0]; ny += Q[v][1]; nz += Q[v][2]; }
          const n = norm([nx, ny, nz]), dif = Math.max(0, dot(n, PRISM_L)), spec = Math.pow(Math.max(0, dot(n, PRISM_H)), 14);
          let c = col.map(x => clamp(x*(.42 + .7*dif), 0, 255));
          c = mixC(c, sheen, .18 + .3*(1 - n[2]));
          c = mixC(c, [255,255,255], spec*.55);
          fctx.fillStyle = rgba(c, fa);
          fctx.beginPath(); fctx.moveTo(V[f[0]][0], V[f[0]][1]); for (let k=1;k<f.length;k++) fctx.lineTo(V[f[k]][0], V[f[k]][1]); fctx.closePath(); fctx.fill();
        });
      }
      // aristas: claras sobre las caras; las de atrás aparecen cuando las caras se vacían
      fctx.lineWidth = (1.1 + .5*(1 - fa))*S2;
      const edgeCol = mixC(col, [255,255,255], .4*fa);
      sh.E.forEach(([a, b], i) => {
        const isFront = sh.EF[i].some(j => front[j]);
        const al = isFront ? 1 : .3*(1 - fa);
        if (al < .02) return;
        const A = V[a], B = V[b];
        fctx.strokeStyle = rgba(edgeCol, al);
        fctx.beginPath();
        if (len >= .499){ fctx.moveTo(A[0], A[1]); fctx.lineTo(B[0], B[1]); }
        else {
          fctx.moveTo(A[0], A[1]); fctx.lineTo(A[0] + (B[0]-A[0])*len, A[1] + (B[1]-A[1])*len);
          fctx.moveTo(B[0], B[1]); fctx.lineTo(B[0] + (A[0]-B[0])*len, B[1] + (A[1]-B[1])*len);
        }
        fctx.stroke();
      });
    fctx.globalAlpha = 1;
    }
    // Con más de 4 subagentes solo se etiqueta el que edita (o el que tiene el cursor cerca), con texto corto
    function drawLabels(fctx, dt, S2, FW, FH, placed){
      const many = pointers.length > 4;
      const rank = p => p.phase==='work' ? 3 : p.phase==='act' ? 2 : p.phase==='go' ? 1 : 0;
      for (const p of pointers.slice().sort((a,b) => rank(b) - rank(a))){
        const L = p.lead, hover = Math.hypot(mouse.cx - L.x, mouse.cy - L.y) < 40;
        const want = p.labelT && (!many || p.phase==='work' || p.phase==='act' || hover) ? 1 : 0;
        p.label = mix(p.label, want, 1-Math.exp(-dt*(want ? 8 : 6)));
        if (p.label < .02) continue;
        let text = many && !hover ? p.sub.label : p.sub.agent.label + ' · ' + p.sub.label;
        if (p.failed){ text += ' · falló'; p.labelT = 1; }
        placed.push(drawLabel(fctx, S2, FW, FH, L.x*S2, L.y*S2, p.failed ? ERR : p.sub.agent.color, p.failed ? Math.max(p.label, .9) : p.label, text, placed));
      }
    }
    function drawLabel(fctx, S2, FW, FH, x, y, col, a, text, placed){
      fctx.save(); S2 *= LK;
      fctx.font = `500 ${11*S2}px ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif`;
      const tw = fctx.measureText(text).width, hh = 20*S2, bw = tw + 16*S2, m = 8*S2, gap = 4*S2;
      const spots = [[x+16*S2, y+20*S2], [x-8*S2-bw, y+20*S2], [x+16*S2, y-8*S2-hh], [x-8*S2-bw, y-8*S2-hh], [x+16*S2, y+20*S2+hh+gap], [x-8*S2-bw, y+20*S2+hh+gap]];
      const fits = ([px,py]) => px > m && py > m && px+bw < FW-m && py+hh < FH-m;
      const free = ([px,py]) => !placed.some(r => px < r[0]+r[2]+gap && px+bw+gap > r[0] && py < r[1]+r[3]+gap && py+hh+gap > r[1]);
      const [px, py] = spots.find(q => fits(q) && free(q)) || spots.find(fits) || spots[0];
      fctx.globalAlpha = a;
      fctx.fillStyle = rgba(col, .92);
      fctx.beginPath();
      if (fctx.roundRect) fctx.roundRect(px, py, bw, hh, hh/2);
      else { const r = hh/2; fctx.moveTo(px+r,py); fctx.arcTo(px+bw,py,px+bw,py+hh,r); fctx.arcTo(px+bw,py+hh,px,py+hh,r); fctx.arcTo(px,py+hh,px,py,r); fctx.arcTo(px,py,px+bw,py,r); fctx.closePath(); }
      fctx.fill();
      fctx.fillStyle = 'rgb(14,14,20)';
      fctx.fillText(text, px + 8*S2, py + 14*S2);
      fctx.restore();
      return [px, py, bw, hh];
    }
    const fxBusy = () => pointers.length > 0 || boxes.length > 0 || clicks.length > 0;
    function setOffline(v){
      v = !!v;
      if (v === offline) return;
      offline = v;
      if (v){ recallAll(false); emit('offline', {}); announce('Sin conexión. Los agentes vuelven.'); }
      else { poke(); burst = 1; emit('online', {}); announce('Conexión recuperada.'); }
      if (v) host.setAttribute('data-xenon-offline', 'true'); else host.removeAttribute('data-xenon-offline');
      updateAria();
    }
    function spend(pct){ if (!restricted) setCredit(credit - pct/100); }

    /* ---------- entrada de audio: micrófono, archivo, audio compartido o cualquier nodo ---------- */
    // range «voz»: el nivel mueve escuchar/hablar como la voz. range «musica»: cada banda levanta su franja de
    // la esfera (graves abajo, agudos arriba) y cada golpe de graves empuja la capa y enciende el orbe.
    const audio = {
      on:false, kind:null, range:null, ctx:null, an:null, node:null, el:null, stream:null, out:false,
      fbuf:null, tbuf:null, edges:null, bands:new Float32Array(BANDS), peaks:new Float32Array(BANDS).fill(.08),
      level:0, beat:0, ea:0, lastBeat:0, onEnd:null,
      attach(source, { range, kind, output } = {}){
        this.detach(true);
        const ctx = audioCtx();
        let node, isMedia = typeof HTMLMediaElement !== 'undefined' && source instanceof HTMLMediaElement;
        if (isMedia){
          node = mediaNodes.get(source) || ctx.createMediaElementSource(source); mediaNodes.set(source, node);
          this.out = output !== false;
          if (this.out){ try { node.connect(ctx.destination); } catch(e){} }
        } else if (typeof MediaStream !== 'undefined' && source instanceof MediaStream){ node = ctx.createMediaStreamSource(source); this.stream = source; this.out = false; }
        else if (source && typeof source.connect === 'function'){ node = source; this.out = false; }
        else throw new Error('ElementUI.Xenon.connect: pasa un <audio>, <video>, MediaStream o AudioNode.');
        const an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = .55;
        node.connect(an);
        Object.assign(this, { on:true, ctx, an, node, el: isMedia ? source : null, range: range || (isMedia ? 'musica' : 'voz'), kind: kind || (isMedia ? 'archivo' : 'nodo'),
          fbuf:new Uint8Array(an.frequencyBinCount), tbuf:new Float32Array(an.fftSize), edges:bandEdges(ctx.sampleRate), level:0, beat:0, ea:0 });
        this.peaks.fill(.08); this.bands.fill(0);
        host.setAttribute('data-xenon-audio', this.kind);
        poke(); emit('audio', { kind:this.kind, range:this.range });
        announce(this.kind === 'micro' ? 'Micrófono activo.' : this.range === 'musica' ? 'Siguiendo el audio.' : 'Escuchando el audio.');
      },
      detach(silent){
        if (!this.on) return;
        const kind = this.kind;
        try { this.node.disconnect(this.an); } catch(e){}
        if (this.stream) this.stream.getTracks().forEach(t => t.stop());
        if (this.el && this.onEnd){ this.el.removeEventListener('ended', this.onEnd); }
        if (this.el && this.own){ this.el.pause(); }          // el <audio> lo creó Xenón: deja de sonar con él
        Object.assign(this, { own:false, on:false, kind:null, range:null, an:null, node:null, el:null, stream:null, onEnd:null, level:0 });
        host.removeAttribute('data-xenon-audio');
        if (!silent) emit('audio-end', { kind });
      },
      read(dt, t){
        if (!this.on) { this.level = mix(this.level, 0, 1-Math.exp(-dt*8)); this.beat = Math.max(0, this.beat - dt*3); this.bands.forEach((v,i) => this.bands[i] = v*Math.exp(-dt*6)); return; }
        const paused = this.el && (this.el.paused || this.el.ended);
        this.an.getFloatTimeDomainData(this.tbuf);
        let s2 = 0; for (const v of this.tbuf) s2 += v*v;
        const rms = paused ? 0 : Math.sqrt(s2/this.tbuf.length);
        this.an.getByteFrequencyData(this.fbuf);
        const N = this.fbuf.length; let sum = 0, top = 0;
        const raw = this._raw || (this._raw = new Float32Array(BANDS));
        for (let i=0;i<BANDS;i++){
          const i0 = Math.max(1, Math.floor(this.edges[i]*N)), i1 = Math.max(i0+1, Math.ceil(this.edges[i+1]*N));
          let m = 0, c = 0; for (let k=i0;k<i1 && k<N;k++){ m += this.fbuf[k]; c++; }
          raw[i] = paused ? 0 : (m/(c||1))/255;
          top = Math.max(top, raw[i]);
        }
        // ganancia automática común (no por banda): se conserva la forma del espectro y el silencio queda quieto
        this.gain = Math.max(top, (this.gain || .3)*Math.exp(-dt*.25), .12);
        for (let i=0;i<BANDS;i++){
          const v = clamp(Math.pow(raw[i]/this.gain, 2.2)*(1 + i/BANDS*.8), 0, 1);   // los agudos suenan menos: se compensan
          this.bands[i] = mix(this.bands[i], v, 1-Math.exp(-dt*(v > this.bands[i] ? 28 : 8)));
          sum += this.bands[i];
        }
        const lvl = this.range === 'voz' ? clamp(rms*7, 0, 1) : clamp(sum/BANDS*1.6, 0, 1);
        this.level = mix(this.level, lvl, 1-Math.exp(-dt*14));
        // golpe: la energía cruda de graves sube de golpe sobre su promedio reciente
        const low = (raw[0] + raw[1] + raw[2])/3, flux = low - (this.prevLow || 0);
        this.prevLow = low;
        this.ea = mix(this.ea, low, 1-Math.exp(-dt*3));
        this.beat = Math.max(0, this.beat - dt*3.2);
        if (this.range === 'musica' && flux > .025 && low > this.ea*1.08 && low > .12 && t - this.lastBeat > .22){
          this.beat = clamp(.5 + flux*6, .5, 1); this.lastBeat = t; this.hit = true; emit('beat', { strength:+this.beat.toFixed(2) });
        }
      },
      voiceLevel(){ return this.on && this.range === 'voz' ? this.level : null; },
    };
    async function useMicrophone(){
      if (audio.kind === 'micro') return;
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('ElementUI.Xenon: este navegador no deja usar el micrófono.');
      const stream = await navigator.mediaDevices.getUserMedia({ audio:true, video:false });
      audio.attach(stream, { range:'voz', kind:'micro' });
    }
    function toMediaEl(src){
      if (typeof HTMLMediaElement !== 'undefined' && src instanceof HTMLMediaElement) return src;
      const el = new Audio(); el.crossOrigin = 'anonymous'; el.preload = 'auto';
      el.src = (typeof Blob !== 'undefined' && src instanceof Blob) ? URL.createObjectURL(src) : String(src);
      return el;
    }
    // Reproduce un archivo, un Blob, una URL o tu propio <audio> y lo sigue
    function playAudio(src, { range = 'musica', loop = false } = {}){
      const el = toMediaEl(src), own = el !== src; el.loop = loop;
      audio.attach(el, { range, kind:'archivo' }); audio.own = own;
      audio.onEnd = () => { if (!el.loop) audio.detach(); };
      el.addEventListener('ended', audio.onEnd);
      const p = el.play(); if (p && p.catch) p.catch(err => { audio.detach(); emit('audio-error', { message: err.message }); });
      return el;
    }
    // Habla con un audio (la respuesta de un servicio de voz): «hablando» con la voz real y vuelve al estado anterior
    function speakAudio(src, { then } = {}){
      const before = state;
      return new Promise((resolve, reject) => {
        const el = toMediaEl(src);
        audio.attach(el, { range:'voz', kind:'voz' }); audio.own = el !== src;
        const done = err => { el.removeEventListener('error', onErr); audio.onEnd = null; audio.detach(); setState(then || (before === 'speaking' ? 'idle' : before)); err ? reject(err) : resolve(); };
        const onErr = () => done(new Error('No se pudo reproducir el audio.'));
        audio.onEnd = () => done(); el.addEventListener('ended', audio.onEnd); el.addEventListener('error', onErr);
        setState('speaking');
        const p = el.play(); if (p && p.catch) p.catch(done);
      });
    }
    // Lo que suena en otra pestaña o en la computadora (Chrome y Edge de escritorio)
    async function shareAudio({ range = 'musica' } = {}){
      if (!navigator.mediaDevices?.getDisplayMedia) throw new Error('Este navegador no deja compartir audio. Prueba en Chrome o Edge de escritorio.');
      const stream = await navigator.mediaDevices.getDisplayMedia({ video:true, audio:{ echoCancellation:false, noiseSuppression:false, autoGainControl:false },
        systemAudio:'include', selfBrowserSurface:'exclude', surfaceSwitching:'include' });
      stream.getVideoTracks().forEach(t => { t.stop(); stream.removeTrack(t); });
      if (!stream.getAudioTracks().length) throw new Error('No llegó audio: elige una pestaña con «Compartir audio de la pestaña» activado.');
      audio.attach(stream, { range, kind:'compartido' });
      stream.getAudioTracks()[0].addEventListener('ended', () => { if (audio.stream === stream) audio.detach(); });
      return stream;
    }

    /* ---------- accesibilidad ---------- */
    let announceTimer = 0;
    function announce(text){
      clearTimeout(announceTimer);
      announceTimer = setTimeout(() => { live.textContent = ''; setTimeout(() => { live.textContent = text; }, 40); }, 250);
    }
    function updateAria(){
      const name = host.getAttribute('data-xenon-label') || 'Xenón';
      const waiter = agents.find(a => a.waiting);
      const st = offline ? 'sin conexión' : sleeping ? 'en reposo profundo' : waiter ? `esperando tu aprobación para ${waiter.label}` : LABELS[state];
      const parts = [`${name}: ${st}`];
      if (agents.length) parts.push(`${agents.length} agente${agents.length>1?'s':''} activo${agents.length>1?'s':''}`);
      parts.push(restricted ? 'sin créditos, restringido' : `créditos ${Math.round(credit*100)} %`);
      cv.setAttribute('aria-label', parts.join(' · '));
    }

    /* ---------- tema ---------- */
    function applyTheme(){
      const page = host.closest('[data-theme]')?.dataset.theme;
      const mode = themeMode !== 'auto' ? themeMode : (page === 'dark' || page === 'light') ? page : (darkMQ.matches ? 'dark' : 'light');
      theme = THEMES[mode] || THEMES.dark;
    }
    const onScheme = () => applyTheme();
    const onReduced = () => { reduced = reducedMQ.matches; };
    darkMQ.addEventListener?.('change', onScheme);
    reducedMQ.addEventListener?.('change', onReduced);

    /* ---------- arranque ---------- */
    const ro = new ResizeObserver(resize); ro.observe(cv);
    const themeMO = new MutationObserver(applyTheme);
    themeMO.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); }, { rootMargin:'120px' }) : null;
    io?.observe(host);
    applyTheme(); build(); resize(); updateAria();
    if (reduced) introT = .6;                      // con movimiento reducido la aparición es casi inmediata
    raf = requestAnimationFrame(frame);
    const engine = { drawFx, fxBusy };
    Overlay.add(engine);

    api = {
      targets: null,
      on(n, fn){ (listeners[n] = listeners[n] || []).push(fn); return () => api.off(n, fn); },
      off(n, fn){ listeners[n] = (listeners[n] || []).filter(f => f !== fn); },
      get state(){ return state; }, setState,
      get credits(){ return Math.round(credit*100); },
      setCredits(v){ creditAnim?.done?.(); creditAnim = null; setCredit(clamp(+v, 0, 100)/100); },
      animateCredits: (to, seconds) => animateCredits(clamp(+to,0,100)/100, seconds),
      spend,
      get restricted(){ return restricted; },
      get agents(){ return agents.slice(); },
      get activity(){ return pointers.map(p => ({ agent: p.sub.agent.label, subagent: p.sub.label, phase: p.phase, left: p.left })); },
      spawnAgent, releaseAgent, spawnSubagent, recall: () => recallAll(false), build: buildContent, scan: scanContent, clearScan,
      pulse(){ burst = 1; poke(); },
      express(name, ms){ poke(); return face.express(name, ms); },
      blink(){ face.blink(); },
      get face(){ return faceOn; },
      appear(){ introT = 0; poke(); },
      sleep(){ if (!sleeping){ sleeping = true; emit('sleep', {}); updateAria(); } },
      wake: poke,
      fail(){ setState('error'); shock = 1; },
      get sleeping(){ return sleeping; },
      get offline(){ return offline; }, setOffline,
      set voiceLevel(v){ externalLevel = v == null ? null : clamp(+v, 0, 1); }, get voiceLevel(){ return externalLevel; },
      useMicrophone,
      stopMicrophone(){ if (audio.kind === 'micro') audio.detach(); },
      get micOn(){ return audio.kind === 'micro'; },
      connect(source, o){ audio.attach(source, o); return api; },
      playAudio, speakAudio, shareAudio,
      disconnect(){ audio.detach(); },
      setAudioRange(r){ if (audio.on && (r === 'voz' || r === 'musica')){ audio.range = r; emit('audio', { kind:audio.kind, range:r }); } },
      get audio(){ return audio.on ? { kind:audio.kind, range:audio.range, level:+audio.level.toFixed(3), beat:+audio.beat.toFixed(3), bands:Array.from(audio.bands, v => +v.toFixed(3)), element:audio.el, node:audio.node } : null; },
      configure(o){
        if ('cubes' in o && +o.cubes !== cfg.count){ cfg.count = clamp(+o.cubes || 180, 40, 600); build(); }
        if ('loss' in o){ cfg.lossMode = o.loss === 'reflow' ? 'reflow' : 'gaps'; updateLayout(true); }
        if ('ink' in o) cfg.ink = o.ink === 'orange' ? 'orange' : 'silver';
        if ('interactive' in o){ cfg.interactive = o.interactive; if (!o.interactive) mouse.on = false; }
        if ('force' in o) cfg.force = clamp(+o.force, 0, 3);
        if ('reach' in o) cfg.reach = clamp(+o.reach, .2, 3);
        if ('lowThreshold' in o) cfg.lowThreshold = clamp(+o.lowThreshold/100, 0, 1);
        if ('taskCost' in o) cfg.taskCost = Math.max(0, +o.taskCost || 0);
        if ('theme' in o){ themeMode = ['dark','light'].includes(o.theme) ? o.theme : 'auto'; applyTheme(); }
        if ('style' in o) cfg.style = ['mixed','lines'].includes(o.style) ? o.style : 'solid';
        if ('sleepAfter' in o) sleepAfter = Math.max(0, +o.sleepAfter || 0);
        if ('intro' in o && !o.intro) introT = 1;
        if ('offline' in o) setOffline(o.offline);
        if ('face' in o){ const on = !!o.face; if (on && !faceOn) face.blink(); faceOn = on; }
        if ('faceOpacity' in o) faceAlpha = o.faceOpacity;
      },
      updateAria,
      destroy(){
        destroyed = true; cancelAnimationFrame(raf);
        recallAll(true); Overlay.remove(engine);
        removeEventListener('pointermove', onMove); removeEventListener('pointerout', onOut); removeEventListener('blur', onBlur);
        host.removeEventListener('pointerdown', onDown); host.removeEventListener('pointermove', onTouchMove);
        host.removeEventListener('pointerup', onUp); host.removeEventListener('pointercancel', onUp); host.removeEventListener('click', onClick);
        darkMQ.removeEventListener?.('change', onScheme); reducedMQ.removeEventListener?.('change', onReduced);
        ro.disconnect(); io?.disconnect(); themeMO.disconnect(); audio.detach(true); clearScan();
      },
    };
    return api;
  }

  /* =========================================================================
     ElementUI.Xenon: data-element-xenon + data-xenon-*
     ========================================================================= */
  const STATES = Object.keys(TARGET);
  const ATTRS = ['state','credits','theme','cubes','loss','ink','pointer','force','reach','low','task-cost','label','offline','sleep','intro','face','face-opacity'];
  const camel = a => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  // data-xenon-* → opciones
  function readAttrs(root, only){
    const d = root.dataset, o = {};
    for (const a of only || ATTRS){
      const v = d['xenon' + camel('-' + a).replace(/^./, c => c.toUpperCase())];
      if (v == null) continue;
      o[a] = v;
    }
    return o;
  }

  class Xenon {
    constructor(root, options){
      if (root.__euiXenon){ if (options) root.__euiXenon.update(options); return root.__euiXenon; }
      this.root = root; root.__euiXenon = this;
      root.classList.add('eui-xenon');
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'eui-xenon-canvas'; this.canvas.setAttribute('role', 'img');
      this.live = document.createElement('div');
      this.live.className = 'eui-xenon-live'; this.live.setAttribute('aria-live', 'polite');
      root.append(this.canvas, this.live);
      this._e = createEngine(root, this.canvas, this.live);
      this.update(Object.assign(readAttrs(root), options || {}));
      // Los atributos se pueden cambiar en vivo (también los que el componente refleja: no se pisa a sí mismo)
      this._mo = new MutationObserver(ms => {
        const names = [...new Set(ms.map(m => m.attributeName.replace('data-xenon-', '')))];
        this.update(readAttrs(root, names));
      });
      this._mo.observe(root, { attributes: true, attributeFilter: ATTRS.map(a => 'data-xenon-' + a) });
    }
    update(o = {}){
      const e = this._e, cfg = {};
      for (const [k, v] of Object.entries(o)){
        switch (k){
          case 'state': if (v && v !== e.state) e.setState(v); break;
          case 'credits': if (v != null && Math.round(+v) !== e.credits) e.setCredits(+v); break;
          case 'offline': { const b = v === true || v === 'true' || v === ''; if (b !== e.offline) e.setOffline(b); break; }
          case 'targets': this.targets = v; break;
          case 'theme': cfg.theme = v; break;
          case 'cubes': cfg.cubes = v; break;
          case 'loss': cfg.loss = v; break;
          case 'ink': cfg.ink = v; break;
          case 'pointer': cfg.interactive = !(v === false || v === 'false'); break;
          case 'force': cfg.force = v; break;
          case 'reach': cfg.reach = v; break;
          case 'low': cfg.lowThreshold = v; break;
          case 'task-cost': case 'taskCost': cfg.taskCost = v; break;
          case 'sleep': cfg.sleepAfter = v; break;
          case 'intro': if (v === false || v === 'false') cfg.intro = false; break;
          case 'face': cfg.face = !(v === false || /^(false|none|off|no)$/i.test(String(v))); break;
          case 'face-opacity': case 'faceOpacity': { const n = parseFloat(v); if (isFinite(n)) cfg.faceOpacity = clamp(n, 0, 1); break; }
          case 'label': e.updateAria(); break;
          case 'voice': e.voiceLevel = v; break;
        }
      }
      if (Object.keys(cfg).length) e.configure(cfg);
      return this;
    }
    // estado
    setState(s){
      if (!STATES.includes(s)) throw new Error(`ElementUI.Xenon: estado desconocido «${s}». Usa: ${STATES.join(', ')}`);
      this._e.setState(s); return this;
    }
    getState(){ return this._e.state; }
    setVoice(level){ this._e.voiceLevel = level; return this; }
    useMicrophone(){ return this._e.useMicrophone(); }
    stopMicrophone(){ this._e.stopMicrophone(); return this; }
    get microphoneOn(){ return this._e.micOn; }
    // audio: archivo, audio compartido, tu <audio>/<video>, un MediaStream o un AudioNode
    connect(source, options){ this._e.connect(source, options); return this; }
    playAudio(src, options){ return this._e.playAudio(src, options); }
    speakAudio(src, options){ return this._e.speakAudio(src, options); }
    shareAudio(options){ return this._e.shareAudio(options); }
    disconnect(){ this._e.disconnect(); return this; }
    setAudioRange(range){ this._e.setAudioRange(range); return this; }
    get audio(){ return this._e.audio; }
    // créditos
    setCredits(n){ this._e.setCredits(n); return this; }
    getCredits(){ return this._e.credits; }
    animateCredits(n, seconds = 1){ return this._e.animateCredits(n, seconds); }
    spend(n){ this._e.spend(n); return this; }
    get restricted(){ return this._e.restricted; }
    // agentes
    spawnAgent(o){ return this._e.spawnAgent(o); }
    spawnSubagent(agent, o){ return this._e.spawnSubagent(agent, o); }
    releaseAgent(agent){ this._e.releaseAgent(agent); return this; }
    recall(){ this._e.recall(); return this; }
    build(container, source, options){ return this._e.build(container, source, options); }
    scan(target, options){ return this._e.scan(target, options); }
    clearScan(){ this._e.clearScan(); return this; }
    get agents(){ return this._e.agents; }
    get activity(){ return this._e.activity; }
    get targets(){ return this._e.targets; }
    set targets(v){ this._e.targets = v; }
    // situaciones
    appear(){ this._e.appear(); return this; }
    sleep(){ this._e.sleep(); return this; }
    wake(){ this._e.wake(); return this; }
    fail(){ this._e.fail(); return this; }
    setOffline(v){ this._e.setOffline(v); return this; }
    get offline(){ return this._e.offline; }
    get sleeping(){ return this._e.sleeping; }
    pulse(){ this._e.pulse(); return this; }
    // rostro (data-xenon-face): una expresión por un momento y un parpadeo
    express(name, ms = 1600){
      if (!this._e.express(name, ms)) console.warn(`ElementUI.Xenon: no existe la expresión «${name}». Usa: ${Object.keys(EXPRESSIONS).join(', ')}`);
      return this;
    }
    blink(){ this._e.blink(); return this; }
    // eventos
    on(name, fn){ return this._e.on(name, fn); }
    off(name, fn){ this._e.off(name, fn); return this; }
    destroy(){
      this._mo.disconnect(); this._e.destroy();
      this.canvas.remove(); this.live.remove();
      delete this.root.__euiXenon;
    }
  }

  const mount = (scope = document, options) =>
    (scope.matches && scope.matches('[data-element-xenon]') ? [scope] : Array.from(scope.querySelectorAll('[data-element-xenon]'))).map(el => new Xenon(el, options));
  const get = el => el && el.__euiXenon;
  const create = (el, options) => { if (typeof el === 'string') el = document.querySelector(el); el.setAttribute('data-element-xenon', ''); return new Xenon(el, options); };
  window.ElementUI = window.ElementUI || {};
  window.ElementUI.Xenon = { mount, get, create, states: STATES, expressions: Object.keys(EXPRESSIONS), palette: TONE_KEYS.slice(), Xenon };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mount());
  else mount();
})();
