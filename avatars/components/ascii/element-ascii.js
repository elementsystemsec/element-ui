/* ElementUI.ASCII — motor original ASCII modular, adaptado a instancias aisladas. */
(()=>{'use strict';
const instances=new WeakMap();
const style="\n.ascii-root{color-scheme:light;--bg:#f6f6f4;--surface:#fff;--fg:#202124;--muted:#6e7076;--line:#dededc;--hover:#eeefed;--stage:#e9ebef;--selected:#222326;--selectedtext:#fff} .ascii-root[data-theme=dark]{color-scheme:dark;--bg:#141517;--surface:#1b1c1f;--fg:#f1f1ef;--muted:#a5a6aa;--line:#333437;--hover:#292b2f;--stage:#101114;--selected:#e5e5e4;--selectedtext:#171719}*{box-sizing:border-box}.ascii-root{margin:0;background:var(--bg);color:var(--fg);font:14px/1.45 system-ui,-apple-system,\"Segoe UI\",sans-serif}button,select,input{font:inherit;color:inherit}button,select{border:1px solid var(--line);background:var(--surface);border-radius:7px;min-height:34px;padding:7px 12px}button{cursor:pointer}button:hover,select:hover{background:var(--hover)}button:disabled{opacity:.45;cursor:default}button[aria-pressed=true],button.primary{background:var(--selected);color:var(--selectedtext);border-color:var(--selected)}button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid #7b86ff;outline-offset:2px}header{height:62px;border-bottom:1px solid var(--line);padding:0 26px;display:flex;align-items:center;justify-content:space-between;background:var(--surface)}.brand{display:flex;align-items:center;gap:12px}.brand svg{width:14px;height:22px;fill:currentColor}.brand strong{font-weight:650}.brand span{color:var(--muted);margin-left:9px;font-size:12px}.layout{max-width:1440px;margin:auto;padding:25px;display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:25px;align-items:start}.preview{min-width:0}.titleline{display:flex;justify-content:space-between;align-items:end;gap:10px;margin:0 0 12px}.titleline h1{font-size:25px;font-weight:570;letter-spacing:-1px;margin:0}.small{font-size:12px;color:var(--muted)}.stage{position:relative;background:var(--stage);border:1px solid var(--line);border-radius:12px;overflow:hidden;height:clamp(440px,65vh,720px);min-height:360px;display:grid;place-items:center}.stage canvas{display:block;width:100%;height:100%;position:absolute;inset:0}.stage-top,.stage-bottom{position:absolute;left:18px;right:18px;display:flex;justify-content:space-between;align-items:center;pointer-events:none;font:11px/1.5 ui-monospace,monospace;color:var(--muted)}.stage-top{top:17px}.stage-bottom{bottom:17px}.controls{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:0 17px}.section{padding:17px 0;border-bottom:1px solid var(--line)}.section:last-child{border:0}.section h2{font-size:13px;font-weight:650;margin:0 0 11px;letter-spacing:.01em}.shapes{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.shape{display:grid;place-items:center;padding:5px 2px 7px;gap:3px;min-height:70px;background:transparent;font-size:11px}.shape canvas{width:48px;height:36px}.shape[aria-pressed=true]{background:var(--hover);border-color:var(--muted);color:var(--fg)}.row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.field{display:grid;gap:5px;margin:10px 0 0}.field>span{display:flex;justify-content:space-between;font-size:12px;color:var(--muted)}.field select{width:100%}.field input[type=range]{width:100%;accent-color:var(--fg)}.field input[type=color]{width:100%;height:34px;padding:2px;background:var(--surface);border:1px solid var(--line);border-radius:6px}.two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.check{display:flex;align-items:center;gap:8px;font-size:12px;margin-top:10px}.audio{margin-top:12px;padding:14px;border:1px solid var(--line);border-radius:10px;background:var(--surface)}.audio .row{justify-content:flex-start}.audio .small{margin-top:8px;min-height:18px;overflow-wrap:anywhere}.meter{height:28px;display:flex;gap:3px;align-items:end;margin:12px 0 7px}.meter i{flex:1;height:2px;background:var(--muted);border-radius:1px}.playrow{display:flex;align-items:center;gap:8px;margin-top:8px}.playrow input{flex:1;min-width:0;accent-color:var(--fg)}.note{padding:12px 1px;color:var(--muted);font-size:12px}.stategrid{display:flex;gap:5px;flex-wrap:wrap}.stategrid button{font-size:12px;padding:5px 9px;min-height:30px}.dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--muted);margin-right:6px}.dot.live{background:#22955d}.audio select{max-width:100%;flex:1;min-width:130px}.right{display:flex;gap:6px;align-items:center}.hidden,[hidden]{display:none!important}@media(max-width:850px){.layout{grid-template-columns:1fr;padding:14px;gap:14px}.stage{height:55vh;min-height:360px}.controls{padding:0 14px}.shapes{grid-template-columns:repeat(4,1fr)}header{padding:0 14px}.brand span{display:none}}\n .shape canvas{width:54px;height:43px}.shape{min-height:78px}.preview{position:sticky;top:12px}@media(max-width:850px){.preview{position:static}} \n:host{display:block;min-width:0}.ascii-root{min-width:0}.ascii-root .layout{max-width:none}.ascii-root[data-compact] header,.ascii-root[data-compact] .controls,.ascii-root[data-compact] .titleline,.ascii-root[data-compact] .audio,.ascii-root[data-compact] .note,.ascii-root[data-compact] .stage-top,.ascii-root[data-compact] .stage-bottom{display:none!important}.ascii-root[data-compact] .layout{display:block;padding:0}.ascii-root[data-compact] .preview{position:static}.ascii-root[data-compact] .stage{height:auto;min-height:0;aspect-ratio:1;border:0;border-radius:0;background:transparent}.ascii-root[data-compact]{background:transparent}.ascii-root[data-compact] .stage canvas{height:100%;width:100%}@media(max-width:850px){.ascii-root .layout{grid-template-columns:minmax(0,1fr)}}\n";
const markup="<header><div class=\"brand\"><svg viewBox=\"0 0 13.21 21.15\"><path d=\"M3.4 0H9.82V2.83H13.21V18.32H9.82V21.15H3.4V18.32H0V2.83H3.4Z\"/></svg><strong>ASCII / Avatar modular</strong><span>Sprites / espectro · 06</span></div><div class=\"right\"><button id=\"theme\" aria-label=\"Cambiar tema\">Tema oscuro</button><button id=\"reset\">Restablecer</button></div></header>\n<main class=\"layout\"><section class=\"preview\"><div class=\"titleline\"><div><div class=\"small\">ASCII / ESTUDIO DE MOVIMIENTO</div><h1 id=\"formTitle\">Matriz</h1></div><span class=\"small\" id=\"pieceLabel\"></span></div><div class=\"stage\" id=\"stage\"><canvas id=\"avatar\" role=\"img\" aria-label=\"Avatar ASCII modular simétrico con dos ojos\"></canvas><div class=\"stage-top\"><span>ES — MÓDULO 13.21 × 21.15</span><span id=\"stageState\">REPOSO</span></div><div class=\"stage-bottom\"><span id=\"materialLabel\">MATERIAL / IRIS</span><span id=\"constructionLabel\">MATRIZ / 2.5D</span></div></div><div class=\"audio\"><div class=\"row\"><button id=\"mic\" class=\"primary\">Micrófono</button><button id=\"share\">Compartir audio</button><button id=\"upload\">Cargar archivo</button><button id=\"stop\" disabled>Detener</button><button id=\"demoEq\">Probar espectro visual</button><input type=\"file\" id=\"file\" accept=\"audio/*,video/*,.wav,.mp3,.m4a,.ogg,.flac\" hidden></div><div class=\"row\" style=\"margin-top:8px\"><select id=\"device\" aria-label=\"Micrófono de entrada\"><option value=\"\">Micrófono predeterminado</option></select><button id=\"devices\">Actualizar entradas</button></div><div class=\"meter\" id=\"meter\" aria-hidden=\"true\"></div><div class=\"small\" role=\"status\"><span id=\"dot\" class=\"dot\"></span><span id=\"audioStatus\">Sin fuente de audio</span></div><div class=\"playrow\" id=\"player\" hidden><button id=\"play\">Pausar</button><input id=\"seek\" aria-label=\"Posición de reproducción\" type=\"range\" min=\"0\" max=\"1000\" value=\"0\"><span id=\"time\" class=\"small\">0:00</span></div><audio id=\"media\" preload=\"metadata\"></audio></div><p class=\"note\">El audio se procesa localmente. ASCII usa 24 bandas del analizador; el micrófono no se reproduce ni se transmite.</p></section>\n<aside class=\"controls\"><div class=\"section\"><h2>Construcción</h2><div class=\"row\"><button data-construction=\"plane\">Matriz 2.5D</button><button data-construction=\"volume\">Matriz 3D</button></div><label class=\"field\"><span>Alineación de filas</span><select id=\"alignment\"><option value=\"stagger\">Alternada (simétrica)</option><option value=\"grid\">Retícula recta</option></select></label><div class=\"small\" style=\"margin-top:7px\">Casilleros completos · profundidad real proyectada</div><label class=\"check\"><input type=\"checkbox\" id=\"hideEmpty\"> Ocultar piezas vacías completamente</label><p class=\"small\" style=\"margin:5px 0 0\">Sin relleno, contorno ni caras laterales. También oculta el fondo de las figuras celestes; las barras activas del ecualizador siguen visibles.</p><label class=\"field\"><span>Espesor de las piezas <output id=\"depthOut\"></output></span><input id=\"depth\" type=\"range\" min=\".2\" max=\"1.6\" step=\".05\" value=\".78\"></label><label class=\"check\"><input type=\"checkbox\" id=\"rotate\" checked> Perspectiva al mover el cursor</label><label class=\"check\"><input type=\"checkbox\" id=\"followBody\"> Desplazar avatar dentro de la matriz</label><div class=\"small\" style=\"margin-top:5px\">La silueta sigue al cursor hasta los bordes disponibles y regresa al centro al salir. Los límites se adaptan a cada figura; la matriz permanece fija.</div></div><div class=\"section\"><h2>Transformaciones del avatar</h2><div class=\"shapes\" id=\"shapes\"></div><h2 style=\"margin-top:17px\">Figuras celestes</h2><div class=\"shapes\" id=\"celestialShapes\"></div><p class=\"small\">Interpretaciones modulares de mapas estelares, independientes del acabado.</p><label class=\"check\"><input id=\"auto\" type=\"checkbox\"> Transformación automática cada 9 s</label><div class=\"field\"><span>Densidad <output id=\"densityOut\"></output></span><input id=\"density\" type=\"range\" min=\"17\" max=\"49\" step=\"2\" value=\"33\"></div><label class=\"field\"><span>Duración del ensamblaje <output id=\"durationOut\"></output></span><input id=\"duration\" type=\"range\" min=\"1\" max=\"3\" step=\".1\" value=\"1.8\"></label><div class=\"row\" style=\"margin-top:9px\"><button id=\"assemble\">Materializar</button><button id=\"disperse\">Desmaterializar</button></div></div>\n<div class=\"section\"><h2>Acabado</h2><div class=\"two\"><label class=\"field\"><span>Material</span><select id=\"material\"><option value=\"iris\">Iris</option><option value=\"solid\">Sólido</option><option value=\"holo\">Holográfico</option><option value=\"pixel\">Píxel digital</option><option value=\"wire\">Líneas</option><option value=\"pearl\">Nácar</option><option value=\"constellation\">Constelaciones</option></select></label><label class=\"field\"><span>Color base</span><input id=\"color\" type=\"color\" value=\"#6566d8\"></label></div><div id=\"pixelOptions\" hidden><label class=\"field\"><span>Contraste de Píxel digital</span><select id=\"pixelPalette\"><option value=\"classic\">Magenta original</option><option value=\"cyan\">Cian eléctrico</option><option value=\"amber\">Ámbar</option><option value=\"lime\">Lima</option><option value=\"red\">Coral intenso</option><option value=\"blue\">Azul eléctrico</option><option value=\"violet\">Violeta</option><option value=\"ice\">Blanco hielo</option><option value=\"custom\">Personalizado</option></select></label><label class=\"field\"><span>Color de contraste</span><input type=\"color\" id=\"pixelColor\" value=\"#ff69c4\"></label><div class=\"small\" style=\"margin-top:5px\">Conserva los saltos discretos del material original y su relieve.</div></div><div id=\"starOptions\" hidden><label class=\"field\"><span>Mapa estelar</span><select id=\"starPattern\"><option value=\"network\">Red adaptativa</option><option value=\"orion\">Orión · estilizado</option><option value=\"cassiopeia\">Casiopea · estilizada</option><option value=\"ursa\">Osa Mayor · estilizada</option></select></label><div class=\"two\"><label class=\"field\"><span>Color de estrellas</span><input id=\"starColor\" type=\"color\" value=\"#bcecff\"></label><label class=\"field\"><span>Visibilidad de líneas <output id=\"starLinksOut\"></output></span><input id=\"starLinks\" type=\"range\" min=\"0\" max=\"1\" step=\".05\" value=\".30\"></label></div><label class=\"field\"><span>Grosor de líneas <output id=\"starWidthOut\"></output></span><input id=\"starWidth\" type=\"range\" min=\".6\" max=\"2.5\" step=\".05\" value=\".95\"></label><label class=\"field\"><span>Piezas entre estrellas</span><select id=\"starBody\"><option value=\"sky\">Cielo nocturno</option><option value=\"outline\">Solo contorno</option><option value=\"glass\">Vidrio tenue</option><option value=\"minimal\">Contorno mínimo</option></select></label><label class=\"check\"><input id=\"starMorph\" type=\"checkbox\"> Animar apariciones en el cielo</label><label class=\"field\"><span>Intervalo entre apariciones <output id=\"starTurnOut\"></output></span><input id=\"starTurn\" type=\"range\" min=\"4\" max=\"16\" step=\"1\" value=\"8\"></label><p class=\"small\">Conexiones tenues con destellos que recorren las estrellas. El modo Cielo nocturno también tiñe las piezas del acabado y conserva la silueta; opcionalmente la constelación se apaga y reaparece en otra zona, con distinta escala e inclinación.</p></div><label class=\"field\"><span>Tamaño del módulo <output id=\"gapOut\"></output></span><input id=\"gap\" type=\"range\" min=\"0.65\" max=\"1.4\" step=\".05\" value=\"1\"></label><label class=\"field\"><span>Movimiento <output id=\"motionOut\"></output></span><input id=\"motion\" type=\"range\" min=\"0\" max=\"1.4\" step=\".05\" value=\".65\"></label></div>\n<div class=\"section\"><h2>Ecualizador de la matriz</h2><label class=\"field\"><span>Patrón</span><select id=\"eqStyle\"><option value=\"bars\">Barras verticales</option><option value=\"mirror\">Barras desde el centro</option><option value=\"tracks\">Pistas horizontales</option></select></label><label class=\"field\"><span>Color de las barras</span><input id=\"eqColor\" type=\"color\" value=\"#4de5c3\"></label><label class=\"field\"><span>Ubicación</span><select id=\"eqScope\"><option value=\"backdrop\">Detrás del avatar</option><option value=\"mix\">Mezcla sutil</option><option value=\"body\">Solo silueta</option></select></label><label class=\"field\"><span>Estilo de trazo</span><select id=\"eqRender\"><option value=\"fill\">Piezas rellenas</option><option value=\"line\">Piezas en líneas</option></select></label><label class=\"field\"><span>Acabado de las piezas activas</span><select id=\"eqFinish\"><option value=\"original\">Mezcla original</option><option value=\"solid\">Sólido luminoso</option><option value=\"pixel\">Píxel digital</option><option value=\"metal\">Metal pulido</option><option value=\"glass\">Cristal translúcido</option><option value=\"holo\">Holográfico</option><option value=\"pearl\">Nácar</option><option value=\"wire\">Contorno luminoso</option></select></label><label class=\"field\"><span>Relieve del ecualizador</span><select id=\"eqRelief\"><option value=\"off\">Sin relieve adicional</option><option value=\"raised\">Elevado</option><option value=\"pulse\">Pulsante con el espectro</option><option value=\"recess\">Hundido</option></select></label><label class=\"field\"><span>Intensidad del relieve <output id=\"eqDepthOut\"></output></span><input id=\"eqDepth\" type=\"range\" min=\"0\" max=\"2\" step=\".05\" value=\"1\"></label><p class=\"small\">El acabado y el relieve afectan únicamente a las piezas activas del ecualizador, incluidas las que pertenecen al avatar. En líneas se conserva el trazo original; Contorno luminoso afecta a todas las piezas activas.</p></div><div class=\"section\"><h2>Expresiones</h2><div class=\"stategrid\" id=\"expressions\"></div><label class=\"field\"><span>Color de ojos</span><input type=\"color\" id=\"eyeColor\" value=\"#ffffff\"></label><label class=\"check\"><input type=\"checkbox\" id=\"eyeAuto\" checked> Color automático según el material</label><label class=\"field\"><span>Opacidad de ojos <output id=\"eyeOpacityOut\"></output></span><input id=\"eyeOpacity\" type=\"range\" min=\"0\" max=\"1\" step=\".01\" value=\"1\"></label><div class=\"small\" style=\"margin-top:12px\">Proporción individual · <strong id=\"eyeFormName\"></strong></div><label class=\"field\" id=\"eyeDepthField\"><span>Profundidad / espesor de ojos (3D) <output id=\"eyeDepthOut\"></output></span><input id=\"eyeDepth\" type=\"range\" min=\".025\" max=\".20\" step=\".005\" value=\".165\"></label><p class=\"small\" style=\"margin:5px 0 0\">El espesor se aplica en Matriz 3D; se puede ajustar también en 2.5D.</p><label class=\"field\"><span>Orientación de ojos</span><select id=\"eyeOrientation\"><option value=\"auto\">Según figura</option><option value=\"vertical\">Vertical</option><option value=\"horizontal\">Horizontal</option></select></label><label class=\"field\"><span>Tamaño <output id=\"eyeSizeOut\"></output></span><input id=\"eyeSize\" type=\"range\" min=\".5\" max=\"1.65\" step=\".05\" value=\"1\"></label><label class=\"field\"><span>Separación <output id=\"eyeSpreadOut\"></output></span><input id=\"eyeSpread\" type=\"range\" min=\".5\" max=\"1.65\" step=\".05\" value=\"1\"></label><label class=\"field\"><span>Altura <output id=\"eyeHeightOut\"></output></span><input id=\"eyeHeight\" type=\"range\" min=\"-.35\" max=\".35\" step=\".01\" value=\"0\"></label><button id=\"eyeReset\" style=\"margin-top:8px\">Restaurar proporción de esta figura</button><label class=\"check\"><input type=\"checkbox\" id=\"blink\" checked> Parpadeo natural</label></div>\n<div class=\"section\"><h2>Estado del avatar</h2><div class=\"stategrid\" id=\"states\"></div><label class=\"field\"><span>Sensibilidad al audio <output id=\"senseOut\"></output></span><input id=\"sense\" type=\"range\" min=\".5\" max=\"2.5\" step=\".1\" value=\"1.2\"></label><label class=\"check\"><input type=\"checkbox\" id=\"react\" checked> Activar reacción al audio</label></div></aside></main>\n";
function create(host,options={}){
 const native=host.hasAttribute('data-ascii-native');
 const root=native?host:(host.shadowRoot||host.attachShadow({mode:'open'}));if(!native)root.replaceChildren();
 const sheet=document.createElement('style');sheet.textContent=style;
 const shell=native?host:document.createElement('div');if(!native)shell.className='ascii-root';shell.dataset.theme=document.documentElement.dataset.theme==='dark'?'dark':'light';
 if(!(options.studio??host.hasAttribute('data-ascii-studio')))shell.dataset.compact='';
 const persist=options.persist??host.hasAttribute('data-ascii-persist');
 if(!native){shell.innerHTML=markup;root.append(sheet,shell);}let destroyed=false,raf=0,externalSignal=null;
const MOD=[[.257,0],[.743,0],[.743,.134],[1,.134],[1,.866],[.743,.866],[.743,1],[.257,1],[.257,.866],[0,.866],[0,.134],[.257,.134]];const now=()=>performance.now();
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


const $=id=>native?root.querySelector('#'+(id==='theme'?'ascii-engine-theme':id)):root.getElementById(id),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=(dt,n)=>1-Math.exp(-dt*n),seed=i=>{let n=Math.sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n)},hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],rgb=a=>`rgb(${a.map(x=>Math.round(clamp(x,0,255))).join(',')})`,blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
// Keep the native pages and the embedded component in sync, including older HTML hosts.
if(!$('emptyMode')){
 const insert=document.createElement('div');insert.style.display='contents';
 const field=native?'ascii-field':'field',range=native?'av-range':'field';
 insert.innerHTML=`<label class="${field}"><span>Tratamiento de piezas vacías</span><select id="emptyMode"><option value="normal">Normal</option><option value="center">Gradual desde el centro</option><option value="canvasEdges">Gradual desde los bordes del lienzo</option><option value="avatarEdges">Gradual desde los bordes del avatar</option></select></label><label class="${range}" id="emptyStrengthField"><span>Visibilidad de vacías <output id="emptyStrengthOut"></output></span><input id="emptyStrength" type="range" min="0" max="1" step=".05" value=".58"></label>`;
 const anchor=$('hideEmpty').closest('label');const note=anchor.nextElementSibling;
 (note?.tagName==='P'?note:anchor).after(insert);
}
if(!$('cursorRange')){
 const field=document.createElement('label');field.className=native?'av-range':'field';
 field.innerHTML='<span>Radio de reacción de piezas <output id="cursorRangeOut"></output></span><input id="cursorRange" type="range" min="1" max="4" step=".05" value="2.4">';
 $('followBody').closest('label').after(field);
}
if(!$('cursorArea')){
 const field=document.createElement('label');field.className=native?'ascii-field':'field';
 field.innerHTML='<span>Área de seguimiento del cursor</span><select id="cursorArea"><option value="viewport">Toda la ventana</option><option value="extended">Lienzo y alrededores</option><option value="canvas">Solo el lienzo</option></select>';
 $('cursorRange').closest('label').before(field);
}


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
  // El contorno del ojo reutiliza la misma lógica geométrica de cada pieza del avatar.
  // Así mantiene vértices y carácter modular, pero sigue aceptando recortes de parpadeo y expresión.
  function eyeContour(a, b, e, inSign, band, rotation=0) {
    const h = b * band;
    const lid = u => -b + e.lid * b + e.slant * b * 0.5 * u * inSign + Math.abs(e.slant) * b * 0.5;
    const smile = u => b - e.happy * b * (0.5 + 0.06 * (1 - u * u));
    const pts = [];
    for (let i = 0; i < MOD.length; i++) {
      const A = MOD[i], B = MOD[(i + 1) % MOD.length];
      const segs = 4;
      for (let k = 0; k < segs; k++) {
        const q = k / segs;
        const nx=(A[0]*(1-q)+B[0]*q-.5)*2,ny=(A[1]*(1-q)+B[1]*q-.5)*2;
        const cs=Math.cos(rotation),sn=Math.sin(rotation),norm=Math.abs(cs)+Math.abs(sn);
        let x=(nx*cs-ny*sn)/norm*a, y=(nx*sn+ny*cs)/norm*b;
        const u = x / Math.max(.001, a);
        y = Math.max(-h, Math.min(h, y));
        y = Math.max(lid(u), Math.min(smile(u), y));
        pts.push([x,y]);
      }
    }
    return pts;
  }
  /** Dibuja los dos ojos sobre una esfera: cada ojo es una píldora en la superficie, y mirar gira el rostro sobre ella
   *  (los ojos se escorzan y se inclinan hacia el borde, como sobre una bola). o: { x, y, R (radio de la esfera, px),
   *  unit (medio alto del ojo, px), aspect, spread (rad del centro a cada ojo), lift (rad: altura de los ojos),
   *  yaw, pitch (rad máximos al mirar), clip (recortar al círculo), fill, glow, glowBlur, alpha } */
  function drawEyes(g, face, o) {
    const on = face.on; if (on < 0.01) return;
    const bl = face.blinkAmt(), L = face.look, R = o.R;
    // Horizontal eyes use a shared face plane in the same 3D space as the body.
    const horizontal = eyeOverride().orientation === 'horizontal';
    const yaw = horizontal ? 0 : L.x * o.yaw, pitch = horizontal ? 0 : -L.y * o.pitch;
    // Small gaze offset in world units; the body camera supplies the main rotation.
    const gazeX = horizontal ? L.x * R * .13 / scale : 0, gazeY = horizontal ? L.y * R * .11 / scale : 0;
    const faceYaw=horizontal&&!cfg.rotate?L.x*.16:0,facePitch=horizontal&&!cfg.rotate?-L.y*.12:0;
    const faceCX=o.anchorX||0,faceCY=o.anchorY;
    function facePoint(x,y,z){
      const dx=x-faceCX,dy=y-faceCY,dz=z-o.anchorZ;
      const cy=Math.cos(faceYaw),sy=Math.sin(faceYaw),cp=Math.cos(facePitch),sp=Math.sin(facePitch);
      const X=dx*cy+dz*sy,Z=dz*cy-dx*sy;
      return project(faceCX+X,faceCY+dy*cp-Z*sp,o.anchorZ+dy*sp+Z*cp);
    }
    g.save();
    if (o.clip) { g.beginPath(); g.arc(o.x, o.y, R, 0, Math.PI * 2); g.clip(); }
    g.lineJoin = 'miter';
    for (let i = 0; i < 2; i++) {
      const e = face.eyes[i], side = i ? 1 : -1, inSign = -side;
      const lon = yaw + side * o.spread + e.dx * o.unit / R, lat = pitch + o.lift - e.dy * o.unit / R;
      const cl = Math.cos(lat), sl = Math.sin(lat), co = Math.cos(lon), so = Math.sin(lon);
      const P = [so * cl, sl, co * cl];                   // z hacia quien mira
      if (P[2] < 0.05) continue;
      const upright=(o.volume||horizontal)?1:Math.max(o.stalk||0,clamp((o.upright-1.05)/.25)); const E = [mix(co,1,upright),0,-so*(1-upright)], Nn = [-so*sl*(1-upright),mix(cl,1,upright),-co*sl*(1-upright)];   // este y norte en ese punto
      const stalk=o.stalk||0, snailY=Math.round(cfg.density*.67)*(2.06/cfg.density)*1.54/2, stalkX=(.415+side*.255*clamp(o.spread/.25,.75,1.25))*1.03+L.x*.012,stalkY=(i?-.62:-.72)*snailY+L.y*.012-o.eyeOffset;
      const worldX=(o.anchorX||0)+mix(R*P[0]/scale,stalkX*(o.bodyScale||1),stalk),worldY=mix(-R*P[1]/scale,stalkY*(o.bodyScale||1)-(o.anchorY-(o.bodyY||0)),stalk);
      const S=project(worldX,o.anchorY+worldY,o.anchorZ+.01);
      const hx=worldX+gazeX,hy=mix(o.anchorY-R*P[1]/scale,(o.bodyY||0)+stalkY*(o.bodyScale||1),stalk)+gazeY;
      const center=horizontal?facePoint(hx,hy,o.anchorZ):null;
      const cx = horizontal?center[0]:mix(o.x+R*P[0],S[0],stalk), cy = horizontal?center[1]:mix(o.y-R*P[1],S[1],stalk);
      const map = (x, y) => [cx + x * E[0] - y * Nn[0], cy - (x * E[1] - y * Nn[1])];
      // open > 1 agranda la píldora (sorpresa); open < 1, el parpadeo y la aparición la recortan
      const b = o.unit * e.size * Math.max(1, Math.min(1.3, e.open)), a = o.unit * e.size * o.aspect * e.w;
      const band = Math.max(0.07, Math.min(1, e.open) * (1 - bl) * on);
      g.globalAlpha = (o.alpha ?? 1) * Math.min(1, on * 1.5) * Math.min(1, (P[2] - 0.05) * 5);
      const contour=eyeContour(a,b,e,inSign,band,horizontal?Math.PI/2:o.rotation);
      const fill=typeof o.fill==='function'?o.fill(cx,cy,a,b):o.fill;
      if(o.volume){
        // The face is in the avatar's world coordinates. Extrude its exact modular outline,
        // including the expression cut, then project both faces through the body camera.
        const depth=o.thickness, base=hex(fill), anchorX=worldX*scale,anchorY=worldY*scale;
        const surface=o.anchorZ, frontZ=surface+.004+depth*.38, backZ=frontZ-depth;
        const exposedZ=Math.max(surface,backZ);
        const local=contour.map(([x,y])=>[(anchorX+x*E[0]-y*Nn[0])/scale,o.anchorY+(anchorY-x*E[1]+y*Nn[1])/scale]);
        // Project the actual vertices, never a screen-space billboard. Both eyes
        // share the body's camera and face plane, including the same perspective.
        const back=horizontal?contour.map(([x,y])=>facePoint(hx+x/scale,hy+y/scale,exposedZ)):local.map(([x,y])=>project(x,y,exposedZ));
        const front=horizontal?contour.map(([x,y])=>facePoint(hx+x/scale,hy+y/scale,frontZ)):local.map(([x,y])=>project(x,y,frontZ));
        const sides=[];
        for(let j=0;j<local.length;j++){
          const k=(j+1)%local.length,q=[back[j],back[k],front[k],front[j]];
          if(signed(q)<=.0001)continue;
          const dx=local[k][0]-local[j][0],dy=local[k][1]-local[j][1];
          const light=dx>0?.62:dx<0?.36:dy>0?.52:.42;
          const luminance=.2126*base[0]+.7152*base[1]+.0722*base[2];
          const sideColor=luminance<50?blend(base,[120,130,145],light*.62):blend(base,[15,19,30],1-light);
          sides.push({q,c:rgb(sideColor),order:q.reduce((sum,p)=>sum+p[2],0)/4});
        }
        sides.sort((a,b)=>a.order-b.order);
        for(const side of sides)poly(side.q,side.c);
        poly(front,fill);
        eyeRenderInfo.push({mode:'3D',depth,sideFaces:sides.length,surfaceZ:surface,frontZ,backZ,protrusion:frontZ-surface,front:front.map(p=>p.slice(0,2))});
      }else{
        const points=horizontal?contour.map(([x,y])=>facePoint(hx+x/scale,hy+y/scale,o.anchorZ+.004).slice(0,2)):contour.map(([x,y])=>map(x,y));
        if(o.glow){g.shadowColor=o.glow;g.shadowBlur=o.glowBlur;}
        poly(points,fill);g.shadowBlur=0;g.shadowColor='transparent';
        eyeRenderInfo.push({mode:'2.5D',depth:0,sideFaces:0,front:points});
      }
    }
    g.restore();
  }
const sprite=(name,rows)=>({name,rows,test:(x,y)=>{const ix=Math.floor((x+1)/2*rows[0].length),iy=Math.floor((y+1)/2*rows.length);return +(rows[iy]?.[ix]||0);}});
const celestialMaps={
 orion:{name:'Orión',pts:[[-.55,-.75],[.48,-.72],[-.23,-.02],[0,.045],[.24,.11],[-.56,.72],[.54,.74],[.06,.43],[.02,-.84]],edges:[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[3,7],[0,8],[8,1]]},
 cassiopeia:{name:'Casiopea',pts:[[-.85,-.38],[-.44,.34],[-.04,-.60],[.39,.18],[.85,-.45]],edges:[[0,1],[1,2],[2,3],[3,4]]},
 ursa:{name:'Osa Mayor',pts:[[-.86,-.46],[-.60,-.25],[-.34,-.15],[-.04,.03],[.72,-.16],[.78,.48],[.07,.59]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]]},
 crux:{name:'Cruz del Sur',pts:[[.06,-.82],[-.58,-.10],[.57,.13],[-.08,.83]],edges:[[0,3],[1,2]]},
 cygnus:{name:'Cisne',pts:[[.02,-.84],[.03,-.06],[0,.38],[-.06,.82],[-.46,-.18],[-.86,-.43],[.46,-.18],[.86,-.43]],edges:[[0,1],[1,2],[2,3],[1,4],[4,5],[1,6],[6,7]]},
 scorpius:{name:'Escorpio',pts:[[-.86,-.65],[-.62,-.36],[-.86,-.06],[-.34,-.18],[-.04,.03],[.05,.39],[.27,.67],[.61,.74],[.82,.48],[.64,.23]],edges:[[0,1],[2,1],[1,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9]]},
 leo:{name:'Leo',pts:[[-.82,.46],[-.54,-.10],[-.44,-.55],[-.12,-.74],[.16,-.54],[.06,-.16],[.52,-.13],[.82,.46],[.26,.58]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,1],[5,6],[6,7],[7,8],[8,0]]}
};
function celestialMask(map,x,y,n=33){
 const radius=Math.max(.083,1.92/n),width=Math.max(.036,1.48/n);
 for(let i=0;i<map.pts.length;i++){const [a,b]=map.pts[i];if(Math.hypot(x-a,y-b)<radius*(i%3===0?1.32:1))return 5;}
 for(const [i,j] of map.edges){const [a,b]=map.pts[i],[c,d]=map.pts[j],dx=c-a,dy=d-b,t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy));if(Math.hypot(x-a-t*dx,y-b-t*dy)<width)return 1;}
 return 0;
}
const forms={
 matrix:{name:'Hexágono',test:(x,y)=>Math.abs(y)<=.87&&Math.abs(x)<=.98-Math.abs(y)*.50?1:0},
 flower:{name:'Roseta',test:(x,y)=>Math.hypot(x,y)<.73+.19*Math.cos(Math.atan2(y,x)*6)?1:0},
 split:{name:'Prisma',test:(x,y)=>Math.abs(x)<.96&&Math.abs(y)<.75-Math.abs(x)*.25?((Math.abs(x)>.48&&Math.abs(x)<.62)?0:Math.abs(x)>.62?2:1):0},
 brackets:{name:'Llaves { }',test:(x,y)=>{let a=Math.abs(x),b=Math.abs(y);return (b>.69&&b<.88&&a>.38&&a<.74)||(b<.77&&b>.13&&a>.53&&a<.74)||(b<.17&&a>.68&&a<.90)?1:0;}},
 invader:sprite('Invasor',[
 '001000000100','000100001000','001111111100','011111111110','111111111111','111111111111','101111111101','101111111101','100100001001','000110011000']),
 crab:sprite('Cangrejo',[
 '000011110000','001111111100','011111111110','111111111111','111111111111','110111111011','110111111011','010010010010','001100001100','000110011000']),
 ghost:sprite('Fantasma',[
 '000111111000','001111111100','011111111110','111111111111','111111111111','111111111111','111111111111','111111111111','111011110111','110001100011']),
 bot:sprite('Robot',[
 '000001100000','000001100000','001111111100','011111111110','111111111111','211111111112','211111111112','011111111110','001111111100','000222222000']),
 snail:{name:'Caracol',test:(x,y)=>{
   // Three-quarter silhouette: shell behind the head, two separate eye stalks.
   const shell=((x+.30)/.51)**2+((y-.035)/.55)**2<1;
   const foot=((x+.015)/.93)**2+((y-.66)/.18)**2<1;
   const belly=((x+.02)/.70)**2+((y-.48)/.23)**2<1;
   const neck=((x-.34)/.28)**2+((y-.28)/.39)**2<1;
   const head=((x-.39)/.30)**2+((y-.105)/.23)**2<1;
   const segment=(ax,ay,bx,by,w)=>{const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));return Math.hypot(x-ax-t*dx,y-ay-t*dy)<w;};
   const left=segment(.27,-.06,.16,-.72,.078),right=segment(.51,-.045,.67,-.62,.085);
   const tipLeft=((x-.16)/.12)**2+((y+.72)/.12)**2<1;
   const tipRight=((x-.67)/.13)**2+((y+.62)/.13)**2<1;
   if(left||right||tipLeft||tipRight||foot||belly||neck||head)return 1;
   if(!shell)return 0;
   const sx=x+.30,sy=y-.035,r=Math.hypot(sx,sy),theta=Math.atan2(sy,sx);
   for(let k=-1;k<=2;k++){const ang=theta+k*2*Math.PI;if(ang>=-.2&&ang<=Math.PI*3.15&&Math.abs(r-(.055+.044*ang))<.048)return 2;}
   return 1;
 }},
 owl:sprite('Búho',[
 '110000000011','111100001111','011111111110','111111111111','111111111111','111111111111','211111111112','022111111220','001222222100','000110011000']),
 skull:{name:'Calavera',test:(x,y)=>{
   const a=Math.abs(x);
   // Rounded cranial vault, pronounced cheekbones, narrow square jaw.
   if(y<-.91||y>.86)return 0;
   let w;
   if(y<-.25)w=.86*Math.sqrt(Math.max(0,1-((y+.25)/.66)**2));
   else if(y<.10)w=.86-.13*((y+.25)/.35);
   else if(y<.27)w=.73+.055*Math.sin((y-.10)/.17*Math.PI);
   else if(y<.45)w=.73-.32*((y-.27)/.18);
   else w=.41-.025*((y-.45)/.41);
   if(a>w)return 0;
   // Three broad teeth, visible even on coarse matrices. Empty cells remain present.
   if(y>.66&&Math.abs(a-.145)<.052)return 0;
   // Recesses behind the two expressive eyes, not additional eyes.
   if(((a-.255)/.215)**2+((y+.105)/.255)**2<1)return 2;
   return 1;
 }},
 ship:sprite('Nave',[
 '000001100000','000011110000','000111111000','000111111000','100111111001','111111111111','111111111111','111111111111','110022220011','100020020001']),
 mushroom:sprite('Hongo',[
 '000111111000','001111111100','011221122110','111221122111','111111111111','222222222222','001111111100','001111111100','001111111100','000111111000']),
 heart:sprite('Corazón',[
 '011100001110','111110011111','111111111111','111111111111','111111111111','011111111110','001111111100','000111111000','000011110000','000001100000']),
 pill:sprite('Píldora',[
 '000111111000','001111111100','011111111110','111111111111','111111111111','111111111111','011111111110','001111111100','000111111000','000000000000']),
 bat:sprite('Murciélago',[
 '110000000011','111000000111','111110011111','011111111110','001111111100','011111111110','111111111111','111111111111','011011110110','001100001100']),
 helmet:sprite('Casco',[
 '000111111000','001111111100','011111111110','111111111111','111111111111','111111111111','111111111111','111111111111','011111111110','001100001100']),
 frog:sprite('Rana',[
 '001111111100','011111111110','111111111111','111111111111','111111111111','011111111110','001111111100','011111111110','110011110011','100001100001']),
 rocket:sprite('Cohete',[
 '000001100000','000011110000','000111111000','001111111100','001111111100','001111111100','011111111110','011111111110','001100001100','011000000110']),
 beetle:sprite('Escarabajo',[
 '000011110000','001111111100','011111111110','111111111111','111111111111','011111111110','001111111100','001111111100','011001100110','110001100011']),
 treble:{name:'Clave de sol',test:(x,y)=>{
   const seg=(ax,ay,bx,by,w)=>{const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));return Math.hypot(x-ax-t*dx,y-ay-t*dy)<w;};
   const stem=seg(.02,-.90,.02,.92,.09);
   const top=((x-.02)/.20)**2+((y+.70)/.19)**2<1;
   const mid=(((x+.05)/.42)**2+((y+.02)/.33)**2<1)&&!(((x+.11)/.21)**2+((y+.01)/.16)**2<1);
   const low=(((x-.02)/.30)**2+((y-.56)/.23)**2<1)&&!(((x-.03)/.12)**2+((y-.56)/.10)**2<1);
   const curl=seg(.02,.52,.28,.86,.08)||seg(.28,.86,.08,.92,.08);
   return stem||top||mid||low||curl?1:0;
 }},
 bass:{name:'Clave de fa',test:(x,y)=>{
   const seg=(ax,ay,bx,by,w)=>{const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));return Math.hypot(x-ax-t*dx,y-ay-t*dy)<w;};
   const body=(((x+.24)/.48)**2+((y+.02)/.39)**2<1)&&!(((x+.10)/.22)**2+((y+.01)/.17)**2<1);
   const tail=seg(-.06,-.05,.56,-.28,.08)||seg(.02,.15,.55,.02,.08)||seg(.22,.20,.50,.18,.07);
   const dotA=((x-.60)/.09)**2+((y-.16)/.09)**2<1;
   const dotB=((x-.60)/.09)**2+((y+.16)/.09)**2<1;
   return dotA||dotB?2:(body||tail?1:0);
 }},
 note:{name:'Nota',test:(x,y)=>{
   const head=((x+.12)/.37)**2+((y-.46)/.25)**2<1;
   const stem=Math.abs(x-.18)<.10&&y>-.82&&y<.42;
   const flag=(((x-.06)/.54)**2+((y+.72)/.21)**2<1)&&x>-.04;
   const cut=((x-.20)/.28)**2+((y+.58)/.10)**2<1;
   return head||stem||(flag&&!cut)?1:0;
 }},
 chord:{name:'Acorde',test:(x,y)=>{
   const head1=((x+.26)/.24)**2+((y-.44)/.17)**2<1;
   const head2=((x+.02)/.24)**2+((y-.02)/.17)**2<1;
   const head3=((x-.22)/.24)**2+((y+.40)/.17)**2<1;
   const stem=Math.abs(x-.30)<.10&&y>-.78&&y<.48;
   const beam=Math.abs(y+.78)<.10&&x>-.18&&x<.54;
   return head1||head2||head3||stem||beam?1:0;
 }},
 arpeggio:{name:'Arpegio',test:(x,y)=>{
   const note1=((x+.28)/.22)**2+((y-.48)/.16)**2<1;
   const note2=((x-.00)/.22)**2+((y-.10)/.16)**2<1;
   const note3=((x-.28)/.22)**2+((y+.30)/.16)**2<1;
   const wave=Math.abs(x+.56+.06*Math.sin((y+.10)*8.2))<.06&&y>-.72&&y<.60;
   const guide=((x+.42)/.10)**2+((y+.58)/.12)**2<1||((x+.18)/.10)**2+((y+.18)/.12)**2<1||((x+.06)/.10)**2+((y-.22)/.12)**2<1;
   return note1||note2||note3||wave||guide?1:0;
 }},
 tower:sprite('Rascacielos',["00000000200000000", "00000000200000000", "00000022222000000", "00000022222000000", "00001111111110000", "00001111111110000", "00011111111111000", "00013141114131000", "00011111111111000", "00013111111131000", "00011111111111000", "00014111111141000", "00011111111111000", "00013141114131000", "00011111111111000", "00013131113131000", "01111111111111110", "01114131113141110", "02222222222222220"]),
 skyline:sprite('Ciudad nocturna',["000000000020000000000", "000000000020000000000", "000000000020000000000", "000000022222220000000", "000000022222220000000", "000000011111110000000", "000000014111410000000", "000000011111110000000", "000111013111310111000", "000111011111110111000", "011111013111310111110", "013131011111110131310", "011111014111410111110", "014131011111110131410", "011111013111310111110", "013141011111110141310", "011111013111310111110", "013131211111112131310", "022222222222222222220"])
};
for(const [key,map] of Object.entries(celestialMaps))forms['sky_'+key]={name:map.name,celestial:map,test:(x,y)=>celestialMask(map,x,y)};
const eyeFitProfiles={matrix:{size:1.78,spread:2.05,lift:0.08,aspect:0.5},flower:{size:1.45,spread:1.75,lift:0.045,aspect:0.47},split:{size:1.12,spread:1.35,lift:0.043,aspect:0.46},brackets:{size:1.36,spread:1.76,lift:0.04,aspect:0.46},invader:{size:0.84,spread:1.34,lift:0.028,aspect:0.45},crab:{size:0.82,spread:1.3,lift:0.02,aspect:0.45},ghost:{size:2.34,spread:2.78,lift:0.34,aspect:0.59},bot:{size:1.55,spread:1.95,lift:0.08,aspect:0.49},snail:{size:.69,spread:1,lift:0,aspect:.56},owl:{size:1.68,spread:2.12,lift:0.07,aspect:0.56},skull:{size:1.4,spread:1.96,lift:0.035,aspect:0.48},ship:{size:0.9,spread:0.92,lift:0.035,aspect:0.44},mushroom:{size:1.38,spread:1.53,lift:0.036,aspect:0.45},heart:{size:1.5,spread:1.85,lift:0.1,aspect:0.49},pill:{size:1.4,spread:1.65,lift:0.06,aspect:0.46},bat:{size:1.12,spread:1.55,lift:0.03,aspect:0.44},helmet:{size:1.52,spread:1.92,lift:0.09,aspect:0.49},frog:{size:1.58,spread:2.13,lift:0.15,aspect:0.53},rocket:{size:0.86,spread:0.88,lift:0.02,aspect:0.44},beetle:{size:1.19,spread:1.45,lift:0.04,aspect:0.45},treble:{size:1.00,spread:1.08,lift:-0.01,aspect:0.45},bass:{size:1.06,spread:1.22,lift:0.02,aspect:0.46},note:{size:1.12,spread:1.40,lift:0.12,aspect:0.46},chord:{size:1.20,spread:1.54,lift:0.04,aspect:0.46},arpeggio:{size:1.10,spread:1.56,lift:0.01,aspect:0.45},tower:{size:0.8,spread:0.82,lift:0,aspect:0.42},skyline:{size:0.81,spread:0.8,lift:-0.005,aspect:0.42}};
for(const key of Object.keys(celestialMaps))eyeFitProfiles['sky_'+key]={size:.77,spread:1.65,lift:.05,aspect:.47};
let eyeFitSize=1,eyeFitSpread=1,eyeFitLift=.045,eyeFitAspect=.47,eyeFitYOffset=0,eyeFitRotation=0,eyeFitStalk=0,eyeRenderInfo=[];
function eyeOverride(){return cfg.eyeOverrides?.[cfg.form]||{size:1,spread:1,height:0};}
function effectiveEyeFit(){const p=eyeFitProfiles[cfg.form]||eyeFitProfiles.matrix,o=eyeOverride();const horizontal=o.orientation==='horizontal';return {size:p.size*o.size*(horizontal?.49:1),spread:p.spread*o.spread*(horizontal?1.12:1),lift:p.lift,aspect:horizontal?1.8:p.aspect,height:o.height,rotation:horizontal?Math.PI/2:0};}
const materialNames={iris:'Iris',solid:'Sólido',holo:'Holográfico',pixel:'Píxel digital',wire:'Líneas',pearl:'Nácar',constellation:'Constelaciones'};
const expressionNames={neutral:'Neutral',feliz:'Feliz',sorpresa:'Sorpresa',duda:'Duda',guino:'Guiño',triste:'Triste',enojo:'Enojo',sueno:'Sueño'};
const states={idle:'Reposo',listening:'Escuchando',thinking:'Pensando',speaking:'Voz',music:'Música',writing:'Escribiendo',searching:'Buscando',loading:'Cargando',success:'Listo',error:'Error',off:'Apagado'};
const defaults={form:'brackets',construction:'volume',depth:1.10,material:'pixel',color:'#000000',density:35,gap:1.20,motion:1.10,expression:'neutral',state:'idle',sense:1.2,blink:true,react:true,auto:false,rotate:true,hideEmpty:true,followBody:true,cursorRange:2.4,cursorArea:'viewport',emptyMode:'center',emptyStrength:.58,eqStyle:'bars',eqColor:'#ff7600',eqScope:'mix',eqRender:'fill',eqFinish:'original',eqRelief:'pulse',eqDepth:1.35,alignment:'stagger',duration:1.5,pixelPalette:'custom',pixelColor:'#305868',eyeColor:'#fef7ce',eyeAuto:false,eyeOpacity:1,eyeOverrides:{brackets:{size:1.4,spread:1.65,height:-.06,orientation:'horizontal'}},eyeDepth:.165,starPattern:"network",starColor:"#bcecff",starLinks:.30,starWidth:.95,starBody:"sky",starMorph:false,starTurn:8,starPose:0};
const freshDefaults=()=>({...defaults,eyeOverrides:Object.fromEntries(Object.entries(defaults.eyeOverrides).map(([k,v])=>[k,{...v}]))});
let cfg=freshDefaults();
// New default preset uses a new storage key; previous presets are preserved under their original keys.
if(persist)try{const saved=JSON.parse(localStorage.getItem('ascii-modular-v24'));if(saved)cfg={...cfg,...saved,state:'idle'};}catch{}
if(cfg.form==='cat')cfg.form='snail';if(!forms[cfg.form])cfg.form=defaults.form;if(!materialNames[cfg.material])cfg.material=defaults.material;if(!expressionNames[cfg.expression])cfg.expression='neutral';if(!['plane','volume'].includes(cfg.construction))cfg.construction=defaults.construction;
const cv=$('avatar'),g=cv.getContext('2d');let W=0,H=0,dpr=1,scale=1,particles=[],targets=[],built=true,last=now(),nextMorph=now()+9000,pointer={x:0,y:0,inside:false},yaw=0,pitch=.16,beat=0,visibility=1,manual=true,transitionAt=0,face=createFace();
let cursorClient=null;
let bodyFollow={x:0,y:0,k:1},bodySample={x:0,y:0,k:1},lastBodySample=0;
let musicExpression={active:false,happy:false,next:0,step:0};
function musicEyePose(ms){if(!musicExpression.active){musicExpression={active:true,happy:false,next:ms+2200,step:0};}if(ms>=musicExpression.next){musicExpression.happy=!musicExpression.happy;musicExpression.step++;musicExpression.next=ms+(musicExpression.happy?1500+seed(musicExpression.step+771)*1450:2400+seed(musicExpression.step+919)*1800);}return musicExpression.happy?1:0;}
const quiet=()=>({levels:Array(24).fill(0),bass:0,energy:0,beat:0});let signal=quiet(),smooth=quiet();let transitionMode='ready',transitionStamp=now();
function modulePath(ctx,x,y,w,h){ctx.beginPath();for(let i=0;i<MOD.length;i++){let p=MOD[i];i?ctx.lineTo(x+(p[0]-.5)*w,y+(p[1]-.5)*h):ctx.moveTo(x+(p[0]-.5)*w,y+(p[1]-.5)*h);}ctx.closePath();}
// All cells exist, including zero-valued cells. The sprite is a material mask, never a perforation.
// Geometry is sampled directly at the physical cell centres; no nearest-neighbour magnification.
function heartMask(x,y){const X=x/.79,Y=-(y-.075)/.73;return (X*X+Y*Y-1)**3-X*X*Y**3<=0?1:0;}
function hexMask(x,y){return Math.abs(x)<=.93&&Math.abs(y)<=.81&&Math.abs(x)*.87+Math.abs(y)<=1.22?1:0;}
function spriteMask(form,x,y,n){const a=forms[form],p=a.rows;if(!p)return a.test(x,y);const aspect=p[0].length/p.length;const w=.92*Math.min(1,aspect),h=.92*Math.min(1,1/aspect);const u=x/w,v=y/h;if(Math.abs(u)>1||Math.abs(v)>1)return 0;const ix=(u+1)*p[0].length/2-.5,iy=(v+1)*p.length/2-.5;const cell=(i,j)=>+(p[j]?.[i]||0);const i=Math.floor(ix),j=Math.floor(iy),fx=ix-i,fy=iy-j;const a0=cell(i,j),b=cell(i+1,j),c=cell(i,j+1),d=cell(i+1,j+1);const mask=mix(mix(+(a0>0),+(b>0),fx),mix(+(c>0),+(d>0),fx),fy);const nearest=cell(Math.round(ix),Math.round(iy));if(n<=23)return nearest;const threshold=mix(.57,.49,clamp((n-23)/24));if(mask<threshold)return 0;return nearest>1?nearest:1;}
function architecture(form,x,y,n){const hi=clamp((n-17)/32),base=.90,top=-.40-.37*hi;const city=form==='skyline';const xx=Math.abs(x);let id=0,cx=0,width=city?.35:.37+.22*hi,roof=top;
if(city&&xx>.38){id=xx>.73?2:1;cx=Math.sign(x)*(id===2?.83:.55);width=id===2?.13:.19;roof=id===2?.25-.28*hi:-.02-.32*hi;}
const local=x-cx,ax=Math.abs(local);if(y>base||ax>width)return {bit:0,wx:0,wy:0};const crown=.19+.07*hi;if(id===0){if(y<roof&&ax<.035+hi*.015&&y>roof-.20)return {bit:2,wx:0,wy:0};if(y<roof)return {bit:0,wx:0,wy:0};if(y<roof+crown&&ax>width*(y<roof+.09?.35:.68))return {bit:0,wx:0,wy:0};}else if(y<roof)return {bit:0,wx:0,wy:0};
const first=roof+(id===0?crown:0),nr=Math.round(n*.67),period=n>=31?3:2;const floorRow=Math.floor((y-first)*nr/2+.12),bayCol=Math.floor((local+width)*n/2+.20),f=Math.floor(floorRow/period),b=Math.floor(bayCol/period),fy=floorRow%period,bx=bayCol%period;let bit=1;if(y<first||y>base-.07||ax>width-.045||fy===0||bx===0)bit=2;else if(f>=0)bit=seed(id*500+f*29+b*13)>.40?3:4;return {bit,wx:Math.round((cx+1)*100)*100+b,wy:f+id*100};}
function layout(form,n,construction=cfg.construction,alignment=cfg.alignment,placement={x:0,y:0,k:1}){const cols=Math.round(n),rows=Math.round(n*.67),dx=2.06/cols,dy=dx*1.54,py=dx*1.60,depthLayers=construction==='volume'?3:1,result=[],celestial=form in forms&&forms[form].celestial?orientedMap(forms[form].celestial):null;for(let l=0;l<depthLayers;l++){const layer=l-(depthLayers-1),z=layer*Math.max(dx*1.9,.13),taper=1,layerX=construction==='volume'?layer*dx*.22:0,layerY=construction==='volume'?-Math.abs(layer)*dy*.05:0;for(let j=0;j<rows;j++){const nc=cols-(alignment==='stagger'&&j%2?1:0);for(let i=0;i<nc;i++){const x=(i-(nc-1)/2)*dx*taper+layerX,y=(j-(rows-1)/2)*dy*taper+layerY;const u=(x-layerX)/(1.03*taper),v=(y-layerY)/(rows*dy/2*taper);const U=(u-placement.x/1.03)/placement.k,V=(v-placement.y/(rows*dy/2))/placement.k;let bit,wx=i,wy=j;if(form==='tower'||form==='skyline'){({bit,wx,wy}=architecture(form,U,V,n));}else if(form==='heart'&&n>=25)bit=heartMask(U,V);else if(form==='matrix')bit=hexMask(U,V);else if(celestial)bit=celestialMask(celestial,U,V,n);else bit=spriteMask(form,U,V,n);if(layer<0&&bit>=3&&!forms[form].celestial)bit=1;const col01=(i+.5)/Math.max(1,nc),row01=(j+.5)/Math.max(1,rows),center=Math.max(0,1-Math.hypot((col01-.5)/.5,(row01-.5)/.5)/Math.SQRT2),canvasEdge=clamp(1-Math.min(col01,1-col01,row01,1-row01)/.5);result.push({wx,wy,x,y,z,layer,pitch:dx*taper,py:py*taper,col:i,row:j,cols:nc,rows,band:Math.min(23,Math.floor(clamp((u+1)/2)*24)),r:Math.hypot(x,y),ghost:bit?0:1,bit,emptyCenter:center,emptyCanvasEdge:canvasEdge,emptyAvatarEdge:bit?1:0});}}}const reach=Math.max(dx*4.8,.18),reach2=reach*reach,bodyBins=new Map(),bin=(x,y,l)=>`${l}/${Math.floor(x/reach)}/${Math.floor(y/reach)}`;
for(const q of result)if(q.bit>0){const k=bin(q.x,q.y,q.layer);if(!bodyBins.has(k))bodyBins.set(k,[]);bodyBins.get(k).push(q);}
for(const q of result)if(!q.bit){const bx=Math.floor(q.x/reach),by=Math.floor(q.y/reach);let best=reach2;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const group=bodyBins.get(`${q.layer}/${bx+i}/${by+j}`);if(group)for(const b of group){const d=(q.x-b.x)**2+(q.y-b.y)**2;if(d<best)best=d;}}q.emptyAvatarEdge=clamp(1-Math.sqrt(best)/reach);}return result;}
function applyBodyMask(){
 const list=layout(cfg.form,cfg.density,cfg.construction,cfg.alignment,bodySample),key=p=>`${p.layer}/${p.row}/${p.col}`,byCell=new Map(list.map(q=>[key(q),q]));
 for(const p of particles){if(!p.targetAlpha)continue;const q=byCell.get(key(p));if(!q)continue;p.bit=q.bit;p.tghost=q.ghost;p.wx=q.wx;p.wy=q.wy;p.emptyCenter=q.emptyCenter;p.emptyCanvasEdge=q.emptyCanvasEdge;p.emptyAvatarEdge=q.emptyAvatarEdge;}
 targets=list;
 if(cfg.material==='constellation'||forms[cfg.form].celestial){buildStarGraph();buildStarRoutes();}
}
// Measure the actual silhouette, not a fixed fraction of the grid. Keep the full lattice stationary.
let followEnvelopeCache=null;
function followEnvelope(){
 const n=cfg.density,form=cfg.form,key=[form,n,forms[form].celestial?starPlacement:0].join('/');
 if(followEnvelopeCache?.key===key)return followEnvelopeCache;
 const halfY=Math.round(n*.67)*(2.06/n)*1.54/2,celestial=forms[form].celestial?orientedMap(forms[form].celestial):null;
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 // Fine sampling uses the real density parameter, including the procedural architecture masks.
 for(let j=0;j<=144;j++)for(let i=0;i<=144;i++){
  const u=i/72-1,v=j/72-1;
  const bit=form==='tower'||form==='skyline'?architecture(form,u,v,n).bit:form==='heart'&&n>=25?heartMask(u,v):form==='matrix'?hexMask(u,v):celestial?celestialMask(celestial,u,v,n):spriteMask(form,u,v,n);
  if(bit){left=Math.min(left,u*1.03);right=Math.max(right,u*1.03);top=Math.min(top,v*halfY);bottom=Math.max(bottom,v*halfY);}
 }
 if(!Number.isFinite(left)){left=-.8;right=.8;top=-.8;bottom=.8;}
 return followEnvelopeCache={key,left,right,top,bottom,halfY};
}
function followLimits(k){
 const b=followEnvelope();
 // The outermost cell centres are half a pitch inside these physical boundaries.
 // Let the outline reach the last row/column, including the half-offset staggered rows.
 return {minX:Math.min(0,-1.03-b.left*k),maxX:Math.max(0,1.03-b.right*k),minY:Math.min(0,-b.halfY-b.top*k),maxY:Math.max(0,b.halfY-b.bottom*k)};
}
function tickBodyFollow(ms,dt){
 const k=cfg.followBody?.74:1,lim=cfg.followBody?followLimits(k):null;
 // Map the cursor directly to a requested position, clamping only when the silhouette hits a boundary.
 const p=lim&&pointer.inside?pointerOnMatrix():null;
 const dx=p?clamp(p.x,lim.minX,lim.maxX):0,dy=p?clamp(p.y,lim.minY,lim.maxY):0;
 const f=ease(dt,5.4);bodyFollow.x=mix(bodyFollow.x,dx,f);bodyFollow.y=mix(bodyFollow.y,dy,f);bodyFollow.k=mix(bodyFollow.k,k,f);
 if(lim){const live=followLimits(bodyFollow.k);bodyFollow.x=clamp(bodyFollow.x,live.minX,live.maxX);bodyFollow.y=clamp(bodyFollow.y,live.minY,live.maxY);}
 if(Math.abs(bodyFollow.x-dx)<.001)bodyFollow.x=dx;if(Math.abs(bodyFollow.y-dy)<.001)bodyFollow.y=dy;if(Math.abs(bodyFollow.k-k)<.001)bodyFollow.k=k;
 // Sample continuously at modest frequency. No cell is translated out of the lattice.
 if(ms-lastBodySample>=48&&(Math.hypot(bodyFollow.x-bodySample.x,bodyFollow.y-bodySample.y)>.013||Math.abs(bodyFollow.k-bodySample.k)>.009||(bodyFollow.x===dx&&bodyFollow.y===dy&&bodyFollow.k===k&&(bodySample.x!==dx||bodySample.y!==dy||bodySample.k!==k)))){bodySample={...bodyFollow};lastBodySample=ms;applyBodyMask();}
}
let nextId=0,morphStamp=0;
let starEdges=[],starNodes=[],starRoutes=[];
const starMaps={
 orion:{pts:[[-.55,-.64],[.43,-.66],[-.12,-.05],[.08,.02],[.28,.09],[-.47,.67],[.52,.69],[.09,.32]],edges:[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[3,7]]},
 cassiopeia:{pts:[[-.76,-.34],[-.40,.26],[-.06,-.45],[.34,.18],[.73,-.32]],edges:[[0,1],[1,2],[2,3],[3,4]]},
 ursa:{pts:[[-.78,-.44],[-.52,-.23],[-.25,-.15],[.02,.05],[.61,-.11],[.68,.45],[.17,.53]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]]}
};
// A single angle is shared by the cell mask and graph. The sky and face remain fixed.
// Discrete sky compositions: move the pattern only while its light is extinguished.
const starPlacements=[{x:0,y:0,k:1,a:0},{x:-.22,y:-.19,k:.68,a:-.24},{x:.23,y:.14,k:.76,a:.32},{x:.18,y:-.24,k:.67,a:-.40},{x:-.24,y:.21,k:.73,a:.15},{x:.27,y:-.04,k:.69,a:.52},{x:-.05,y:.24,k:.78,a:-.15},{x:.04,y:-.23,k:.71,a:.08}];
let starPlacement=0,starAngle=0,starTurnStart=0,starTurning=false,nextStarMorph=0,starPresence=1,starPhase='hold',starMoved=false;
function rotateStarPoint(x,y){const p=starPlacements[starPlacement],c=Math.cos(p.a),s=Math.sin(p.a);return [p.x+p.k*(x*c-y*s),p.y+p.k*(x*s+y*c)];}
function orientedMap(map){if(!map)return map;return {...map,pts:map.pts.map(([x,y])=>rotateStarPoint(x,y))};}
function refreshStarOrientation(){
 if(forms[cfg.form].celestial){applyBodyMask();}else{buildStarGraph();buildStarRoutes();}
}
function tickStarOrientation(ms){
 const enabled=cfg.starMorph&&built&&cfg.state!=='off'&&(cfg.material==='constellation'||forms[cfg.form].celestial);
 if(!enabled){starTurning=false;starPresence=1;starPhase='hold';nextStarMorph=ms+Math.max(4,Number(cfg.starTurn)||8)*1000;return;}
 if(!starTurning&&ms>=nextStarMorph&&visibility>.35){starTurnStart=ms;starTurning=true;starMoved=false;}
 if(!starTurning)return;
 const elapsed=ms-starTurnStart,fade=850,pause=450,appear=1150;
 const soft=f=>{f=clamp(f);return f*f*(3-2*f);};
 if(elapsed<fade){starPhase='fadeOut';starPresence=1-soft(elapsed/fade);return;}
 if(!starMoved){starPresence=0;starPlacement=(starPlacement+1)%starPlacements.length;starAngle=starPlacements[starPlacement].a;refreshStarOrientation();starMoved=true;}
 if(elapsed<fade+pause){starPhase='dark';starPresence=0;return;}
 starPhase='fadeIn';starPresence=soft((elapsed-fade-pause)/appear);
 if(elapsed>=fade+pause+appear){starTurning=false;starPhase='hold';starPresence=1;nextStarMorph=starTurnStart+Math.max(4,Number(cfg.starTurn)||8)*1000;sync();}
}
function buildStarGraph(){
 starEdges=[];starNodes=[];starRoutes=[];for(const p of particles)p.starNode=false;
 if(cfg.material!=='constellation'&&!forms[cfg.form].celestial)return;
 const layers=cfg.construction==='volume'?[-2,-1,0]:[0];
 for(const layer of layers){
  const pool=particles.filter(p=>p.targetAlpha&&p.bit>0&&p.layer===layer);if(!pool.length)continue;
  const chosen=[];const used=new Set();
  const pick=(x,y)=>{let best=null,d=Infinity;for(const p of pool){if(used.has(p))continue;const q=(p.tx-x)**2+(p.ty-y)**2+(forms[cfg.form].celestial&&p.bit!==5?.12:0);if(q<d){d=q;best=p;}}if(best){used.add(best);chosen.push(best);best.starNode=true;starNodes.push(best);}return best;};
  const link=(a,b)=>{if(a&&b&&a!==b&&!starEdges.some(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a)))starEdges.push({a,b,phase:seed(a.id*73+b.id*19)});};
  const celestial=forms[cfg.form].celestial?orientedMap(forms[cfg.form].celestial):null;const map=celestial||orientedMap(starMaps[cfg.starPattern]);
  if(map){const dx=2.06/cfg.density,dy=dx*1.54,layerX=cfg.construction==='volume'?layer*dx*.22:0,layerY=cfg.construction==='volume'?-Math.abs(layer)*dy*.05:0;const nodes=map.pts.map(([x,y])=>pick(layerX+bodySample.x+bodySample.k*x*(celestial?1.03:.86),layerY+bodySample.y+bodySample.k*y*(celestial?Math.round(cfg.density*.67)*dy/2:.86)));for(const [a,b] of map.edges)link(nodes[a],nodes[b]);}
  else{
   const cols=layer===0?5:3,rows=layer===0?4:3;
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const [u,v]=rotateStarPoint((i/(cols-1)-.5)*1.65+(seed(i+j*31+10+layer*99)-.5)*.16,(j/(rows-1)-.5)*1.55+(seed(i+j*41+30+layer*99)-.5)*.14),x=bodySample.x+u*bodySample.k,y=bodySample.y+v*bodySample.k;
    if(pool.some(p=>Math.hypot(p.tx-x,p.ty-y)<.26))pick(x,y);
   }
   // Short edges inside the silhouette, with at most two outgoing links per star.
   for(const a of chosen){const nearest=chosen.filter(b=>b!==a).map(b=>({b,d:Math.hypot(a.tx-b.tx,a.ty-b.ty)})).filter(q=>q.d<.67).sort((a,b)=>a.d-b.d).slice(0,2);for(const {b} of nearest)link(a,b);}
  }
 }
}
// Connected walks: a single pulse traverses adjacent edges, with staggered starts per component.
function buildStarRoutes(){
 const adj=new Map();for(const {a,b} of starEdges){if(!adj.has(a))adj.set(a,[]);if(!adj.has(b))adj.set(b,[]);adj.get(a).push(b);adj.get(b).push(a);}
 const seen=new Set();for(const root of adj.keys()){if(seen.has(root))continue;const steps=[];let length=0;const visitedEdges=new Set();
 const step=(a,b)=>{const d=Math.max(.05,Math.hypot(a.tx-b.tx,a.ty-b.ty));steps.push({a,b,start:length,d});length+=d;};
 const walk=a=>{seen.add(a);for(const b of adj.get(a)||[]){const key=[a.id,b.id].sort((a,b)=>a-b).join('/');if(visitedEdges.has(key))continue;visitedEdges.add(key);step(a,b);walk(b);step(b,a);}};
 walk(root);if(length)starRoutes.push({steps,length,layer:root.layer,phase:seed(root.id+87)*2});
 }
}
function drawStarNetwork(t){if((cfg.material!=='constellation'&&!forms[cfg.form].celestial)||!starNodes.length||starPresence<.001)return;
 const celestial=!!forms[cfg.form].celestial,star=hex(cfg.starColor),dark=celestial||cfg.starBody==='sky'||shell.dataset.theme==='dark';const ink=rgb(dark?blend(star,[238,248,255],.18):blend(star,[29,48,89],.65));
 const points=new Map();for(const p of starNodes){if(!p.targetAlpha||p.reveal<.15)continue;points.set(p,project(p.x,p.y,p.z+p.pitch*cfg.depth*.72+.006));}
 const opacity=clamp(Number(cfg.starLinks)),width=Math.max(.6,Math.min(2.5,Number(cfg.starWidth)||.95));g.save();g.lineCap='round';
 for(const {a,b} of starEdges){const A=points.get(a),B=points.get(b);if(!A||!B)continue;const rear=a.layer<0?.25:1,alpha=Math.min(a.reveal,b.reveal,a.alpha,b.alpha)*rear*visibility*starPresence;
 if(opacity>0){g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.globalAlpha=alpha*opacity*.85;g.strokeStyle=ink;g.lineWidth=width;g.stroke();}}
 if(opacity>0)for(const route of starRoutes){const speed=.63+beat*.17,cycle=route.length+1.25,travel=(t*speed+route.phase)%cycle;if(travel>=route.length)continue;const rear=route.layer<0?.24:1;
 const pulseAlpha=Math.min(1,.60+opacity*.6)*rear*visibility*starPresence;const tail=.14;
 for(const st of route.steps){const lo=Math.max(st.start,travel-tail),hi=Math.min(st.start+st.d,travel);if(hi<=lo)continue;const A=points.get(st.a),B=points.get(st.b);if(!A||!B)continue;const f0=(lo-st.start)/st.d,f1=(hi-st.start)/st.d,x0=mix(A[0],B[0],f0),y0=mix(A[1],B[1],f0),x1=mix(A[0],B[0],f1),y1=mix(A[1],B[1],f1);const grad=g.createLinearGradient(x0,y0,x1,y1);grad.addColorStop(0,'transparent');grad.addColorStop(1,ink);g.globalAlpha=pulseAlpha*Math.min(st.a.reveal,st.b.reveal);g.strokeStyle=grad;g.lineWidth=Math.max(1.15,width*1.35);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();}
 const st=route.steps.find(q=>travel>=q.start&&travel<q.start+q.d);if(!st)continue;const A=points.get(st.a),B=points.get(st.b);if(!A||!B)continue;const f=(travel-st.start)/st.d,x=mix(A[0],B[0],f),y=mix(A[1],B[1],f),r=2.8+2*Math.max(0,1-Math.min(f,1-f)*8);g.globalAlpha=pulseAlpha*Math.min(st.a.reveal,st.b.reveal);const glow=g.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,ink);glow.addColorStop(.32,ink);glow.addColorStop(1,'transparent');g.fillStyle=glow;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
 for(const [p,P] of points){const pulse=.5+.5*Math.sin(t*2.6+p.seed*24),r=scale*p.pitch*(.52+.22*pulse+.18*beat);g.globalAlpha=Math.min(p.alpha,p.reveal)*visibility*starPresence*(p.layer<0?.08:.32);const halo=g.createRadialGradient(P[0],P[1],0,P[0],P[1],Math.max(2,r*2));halo.addColorStop(0,ink);halo.addColorStop(1,'transparent');g.fillStyle=halo;g.beginPath();g.arc(P[0],P[1],Math.max(2,r*2),0,Math.PI*2);g.fill();}
 g.restore();}

// Stable sky colours calculated from cell positions, never extra particles.
function skyColor(p,t){const x=p.tx,y=p.ty,k=seed((p.col+1)*137+(p.row+1)*719+(p.layer+3)*901),cloud=Math.exp(-Math.pow((y-.38*x+.13*Math.sin(x*4))/.33,2)),detail=.5+.5*Math.sin(x*8+y*10);let c=blend([10,15,31],blend([23,38,68],hex(cfg.color),.29),cloud*(.50+.25*detail));c=blend(c,[46,43,78],cloud*.15*k);if(k>.945){const tw=.5+.5*Math.sin(t*(1.1+k)+k*87);c=blend(c,k>.988?[218,221,246]:[112,144,190],(.20+.30*tw)*(k>.988?1:.65));}return c;}

function assign(){starTurning=false;starPresence=1;starPhase='hold';const old=particles.filter(p=>p.targetAlpha),prev=targets;targets=layout(cfg.form,cfg.density,cfg.construction,cfg.alignment,bodySample);const unused=new Set(particles);const changes=old.length>0;const buckets=new Map();const key=(x,y,z)=>`${Math.round(x*9)},${Math.round(y*9)},${Math.round(z*12)}`;for(const p of particles){let k=key(p.x,p.y,p.z);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(p);}for(const t of targets){let best=null,dist=Infinity;const bx=Math.round(t.x*9),by=Math.round(t.y*9),bz=Math.round(t.z*12);const score=p=>{if(!unused.has(p))return;const d=(p.x-t.x)**2+(p.y-t.y)**2+(p.z-t.z)**2*2+((p.ghost>.5)!==(t.ghost>.5)?.035:0)+(p.alpha<.1?.04:0);if(d<dist){dist=d;best=p;}};for(let z=-1;z<=1;z++)for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)for(const p of buckets.get(`${bx+x},${by+y},${bz+z}`)||[])score(p);if(!best&&unused.size&&unused.size<120)for(const p of unused)score(p);if(!best){best={id:nextId++,birth:now()+seed(nextId+121)*260,x:t.x*.72,y:t.y*.72,z:t.z-.08,alpha:0,s:.55,pitch:t.pitch,py:t.py,seed:seed(nextId),color:null,hover:0,ghost:t.ghost,reveal:0};particles.push(best);}unused.delete(best);Object.assign(best,{tx:t.x,ty:t.y,tz:t.z,tp:t.pitch,tpy:t.py,band:t.band,r:t.r,col:t.col,row:t.row,cols:t.cols,rows:t.rows,bit:t.bit,wx:t.wx,wy:t.wy,layer:t.layer,tghost:t.ghost,emptyCenter:t.emptyCenter,emptyCanvasEdge:t.emptyCanvasEdge,emptyAvatarEdge:t.emptyAvatarEdge,targetAlpha:1,morphDelay:seed(best.id+831)*.30,morphFrom:best.ghost});}for(const p of unused){p.targetAlpha=0;p.morphDelay=seed(p.id+11)*.23;}morphStamp=now();buildStarGraph();buildStarRoutes();$('pieceLabel').textContent=targets.length+' módulos · '+(cfg.construction==='volume'?'3 capas':'1 capa');$('formTitle').textContent=forms[cfg.form].name;nextMorph=now()+9000;if(cfg.starMorph)nextStarMorph=now()+Math.max(4,Number(cfg.starTurn)||8)*1000;sync();}
function startTransition(mode){transitionMode=mode;transitionStamp=now();for(const p of particles){const region=Math.sin(p.tx*6+p.ty*3)+Math.cos(p.ty*7-p.tx*2);p.delay=((region+2)*.095+seed(p.id+31)*.27)*cfg.duration/1.8;p.startReveal=p.reveal??(mode==='assemble'?0:1);}}
function transitionReveal(p,elapsed){if(transitionMode==='ready')return built?clamp((now()-(p.birth??-10000))/650):0;const f=clamp((elapsed-(p.delay??(seed(p.id+31)*.27*cfg.duration/1.8))*1000)/(cfg.duration*570));return mix(p.startReveal??0,transitionMode==='assemble'?1:0,f);}

// Use untransformed CSS pixels for the buffer and the actual viewport rect for input.
function resize(){W=cv.clientWidth;H=cv.clientHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));scale=Math.max(.001,Math.min(W*.39,H*.39));}
function trackCursor(e){if(!e.isPrimary)return;cursorClient={x:e.clientX,y:e.clientY};}
function clearCursor(){cursorClient=null;pointer.inside=false;}
function leaveViewport(e){if(!e.relatedTarget)clearCursor();}
function endTouch(e){if(e.pointerType!=='mouse')clearCursor();}
function renderOriginY(t){return H/2-5+Math.sin(t*1.1)*2*cfg.motion;}
function updatePointer(t){
 if(!cursorClient||!W||!H){pointer.inside=false;return;}
 const r=cv.getBoundingClientRect(),{x,y}=cursorClient,area=cfg.cursorArea;
 if(!r.width||!r.height||r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight||x<0||x>innerWidth||y<0||y>innerHeight){pointer.inside=false;return;}
 const margin=area==='extended'?Math.max(r.width,r.height)*.85:0;
 if(area!=='viewport'&&(x<r.left-margin||x>r.right+margin||y<r.top-margin||y>r.bottom+margin)){pointer.inside=false;return;}
 const localX=(x-r.left)*W/r.width,localY=(y-r.top)*H/r.height;
 pointer={x:(localX-W/2)/scale,y:(localY-renderOriginY(t))/scale,inside:true};
}
// Invert the perspective projection onto the matrix plane (z=0).
function pointerOnMatrix(){
 const u=clamp(pointer.x,-2.5,2.5),v=clamp(pointer.y,-2.5,2.5),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const a=cy-u*sy*cp/4.8,b=u*sp/4.8,c=sy*sp-v*sy*cp/4.8,d=cp+v*sp/4.8,det=a*d-b*c;
 return Math.abs(det)>1e-6?{x:(u*d-b*v)/det,y:(a*v-c*u)/det}:{x:u,y:v};
}const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(cv);resize();
const pixelPalettes={classic:'#ff69c4',cyan:'#35e5ff',amber:'#ffbd42',lime:'#a9fa45',red:'#ff5264',blue:'#367bff',violet:'#be83ff',ice:'#f5f9ff'};
function colorFor(p,t,v){const base=hex(cfg.color),shade=clamp(.5-.24*p.y+.11*(1-p.r)+.12*p.z);let c;switch(cfg.material){case 'solid':c=blend(base,[255,255,255],shade*.34);break;case 'iris':{const colors=[base,[102,171,235],[113,208,184],[220,168,245],base];const f=clamp((p.y+1)/2)*4,i=Math.min(3,Math.floor(f));c=blend(colors[i],colors[i+1],f-i);break;}case 'holo':c=blend(base,[116,243,250],clamp(.35+.23*Math.sin(p.y*9-t*.85)+.30*shade));break;case 'pixel':c=blend(base,hex(pixelPalettes[cfg.pixelPalette]||cfg.pixelColor),Math.floor(clamp(p.seed+.15*Math.sin(t*.8+p.y*7))*4)/4);break;case 'wire':c=blend(base,[146,207,255],shade*.54);break;case 'pearl':c=blend(blend(base,[215,225,238],.72),[255,255,255],shade*.35);break;case 'constellation':{const star=hex(cfg.starColor),tw=.5+.5*Math.sin(t*2.1+p.seed*18+p.row*.17),glint=p.starNode?(.72+.27*tw):(.025+.075*tw);c=blend(blend(base,[16,23,49],.66),star,glint);break;}}if(p.hover)c=blend(c,[255,255,255],Math.min(.26,p.hover*.22));if(p.ghost)c=blend(c,shell.dataset.theme==='dark'?[20,22,29]:[240,242,246],p.ghost);if(cfg.state==='error')c=blend(c,[218,65,79],.58);if(cfg.state==='success')c=blend(c,[77,195,140],.35);return blend(c,[255,255,255],clamp(v*.38));}
function emptyGradientFocus(p){switch(cfg.emptyMode){case 'center':return p.emptyCenter??0;case 'canvasEdges':return p.emptyCanvasEdge??0;case 'avatarEdges':return p.emptyAvatarEdge??0;default:return 1;}}
function emptyGhostStrength(p){if(cfg.hideEmpty||cfg.emptyMode==='normal')return 1;const focus=clamp(emptyGradientFocus(p)),amount=clamp(Number(cfg.emptyStrength)||0);return mix(1,.03+focus*focus*.97*amount,clamp(p.ghost));}
function project(x,y,z){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);const X=x*cy+z*sy,Z=z*cy-x*sy,Y=y*cp-Z*sp,D=y*sp+Z*cp;const f=4.8/(4.8-D);return [X*f*scale,Y*f*scale,D];}
function poly(points,fill,stroke=null,width=.5){g.beginPath();points.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}}
function signed(pts){let s=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];s+=a[0]*b[1]-b[0]*a[1];}return s;}
function strokeReveal(points,progress,stroke,width){if(progress<=0)return;if(progress>=.999){poly(points,null,stroke,width);return;}let total=0;const lens=points.map((a,i)=>{const b=points[(i+1)%points.length];return Math.hypot(b[0]-a[0],b[1]-a[1]);});total=lens.reduce((a,b)=>a+b,0);let remain=total*progress;g.beginPath();g.moveTo(points[0][0],points[0][1]);for(let i=0;i<points.length&&remain>0;i++){const a=points[i],b=points[(i+1)%points.length],f=Math.min(1,remain/(lens[i]||1));g.lineTo(mix(a[0],b[0],f),mix(a[1],b[1],f));remain-=lens[i];}g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}

let demo=false,litCells=0,litWindows=0,eqLevels=Array(24).fill(0),eqPeaks=Array(24).fill(0);
function equalizerCell(p){
if(!cfg.react||cfg.state!=='music'||(!analyser&&!demo&&eqLevels.every(x=>x<.005)))return null;
const body=p.ghost<.5,back=!body;if(p.layer<0)return null;
if(cfg.eqScope==='body'&&!body)return null;if(cfg.eqScope==='backdrop'&&!back)return null;
const col01=(p.col+.5)/Math.max(1,p.cols),row01=(p.row+.5)/Math.max(1,p.rows);
const centerDist=Math.abs(col01-.5)*2,edgeDist=Math.max(centerDist,Math.abs(row01-.5)*1.45);
let band=p.band,position=1-row01,segments=p.rows,level=0,peak=0;
if(cfg.eqStyle==='tracks'){
  band=Math.min(23,Math.floor(row01*24));position=centerDist;segments=Math.max(1,p.cols/2);
  const left=band,right=23-band;level=(eqLevels[left]+eqLevels[right])*.5;peak=(eqPeaks[left]+eqPeaks[right])*.5;
}else{
  const mirrorBand=Math.min(11,Math.floor(centerDist*12));
  band=mirrorBand;segments=cfg.eqStyle==='mirror'?Math.max(1,p.rows/2):p.rows;
  if(cfg.eqStyle==='mirror')position=Math.abs(row01*2-1); else position=1-row01;
  const li=Math.min(23,mirrorBand*2),ri=Math.min(23,li+1);level=(eqLevels[li]+eqLevels[ri])*.5;peak=(eqPeaks[li]+eqPeaks[ri])*.5;
}
const active=level>0.018&&position<level,tip=peak>.035&&Math.abs(position-peak)<.55/segments;
const extension=cfg.eqScope==='mix'&&body&&edgeDist>.42;
const bodyStrength=extension?.46:.22;
const strength=cfg.eqScope==='mix'?(back?1:bodyStrength):1;
const line=cfg.eqRender==='line';
return {on:active,tip,position,band,strength,line,backdrop:back,body,extension,centerDist,edgeDist,level,peak};}

// Independent EQ finish. The discrete pixel palette is sampled per whole module.
function eqSurface(p,c,accent,eq,t){
 const f=cfg.eqFinish, pos=eq.position, shine=.5+.5*Math.sin(t*2.4+p.col*.36-p.row*.24), white=[255,255,255];
 let k=c;
 switch(f){
 case 'solid': k=blend(accent,white,.13+.24*pos);break;
 case 'pixel': {const q=Math.floor(clamp(p.seed+.15*Math.sin(t*.8+p.y*7))*4)/4;k=blend(accent,hex(pixelPalettes[cfg.pixelPalette]||cfg.pixelColor),q);break;}
 case 'metal': k=blend(blend(accent,[58,69,91],.38),white,.12+.58*Math.pow(shine,3));break;
 case 'glass': k=blend(accent,[180,222,248],.35+.22*shine);break;
 case 'holo': k=blend(accent,blend([133,235,255],[235,154,255],shine),.48+.23*pos);break;
 case 'pearl': k=blend(blend(accent,[222,226,245],.68),white,.12+.21*shine);break;
 case 'wire': k=blend(accent,white,.24+.28*pos);break;
 default:return c;
 }
 return blend(c,k,eq.backdrop?.96:eq.extension?.82:.68);
}
function renderPiece(o){
 const p=o.p;
 if(cfg.hideEmpty){const eq=equalizerCell(p),active=eq&&(eq.on||eq.tip);if(!active){const opacity=clamp((1-p.ghost)/.22);if(opacity<.025)return;o={...o,alpha:o.alpha*opacity};}}
 const celestial=!!forms[cfg.form].celestial,affected=celestial?p.bit>0:cfg.material==='constellation'&&p.starNode;
 if(!affected||starPresence>=.999){renderPieceCore(o,false);return;}
 renderPieceCore(o,true);
 if(starPresence>.001)renderPieceCore({...o,alpha:o.alpha*starPresence},false);
}
function renderPieceCore(o,neutralStar){const p=o.p,w=p.pitch*.88*cfg.gap*p.s,h=p.py*.90*cfg.gap*p.s,d=p.pitch*cfg.depth*(cfg.construction==='volume'?.90:1.4)*p.s*(p.eqThickness||1);const fr=MOD.map(q=>project(o.x+(q[0]-.5)*w,o.y+(q[1]-.5)*h,o.z+d/2)),bk=MOD.map(q=>project(o.x+(q[0]-.5)*w,o.y+(q[1]-.5)*h,o.z-d/2));const eq=equalizerCell(p),hot=eq&&(eq.on||eq.tip),base=p.color,accent=hex(cfg.eqColor);const city=(cfg.form==='tower'||cfg.form==='skyline')&&p.bit>0,windowCell=city&&p.bit>=3;let c=(cfg.form==='skull'||cfg.form==='snail')&&p.bit===2?blend(base,[18,22,33],cfg.form==='snail'?.68:.48):base; if(eq&&hot){const tint=eq.backdrop?.94:Math.min(eq.strength,eq.line?(eq.extension?.34:.18):.42); c=blend(base,blend(accent,[255,255,255],eq.tip?.72:eq.position*.30),tint);} else if(eq&&eq.backdrop){c=blend(base,[18,22,33],.78);} if(city){const facade=blend(base,[26,36,57],.55);if(windowCell){const k=p.wx*43+p.wy*117;const cycle=Math.floor((last/1000+seed(k)*12)/(5+seed(k+2)*8));const on=eq&&hot&&!eq.backdrop?true:(seed(k+cycle*719)>(p.bit===3?.29:.73));if(on){c=hot?blend(accent,[255,240,178],.36):blend([255,192,88],[255,242,193],seed(k+3));litWindows++;}else{c=blend(facade,[12,19,32],.55);}}else {const wall=p.bit===2?blend(facade,[151,178,201],.28):facade;c=hot?blend(wall,accent,.24):wall;}} const celestial=!!forms[cfg.form].celestial,star=cfg.material==='constellation',isStar=!neutralStar&&(p.starNode||(celestial&&p.bit===5)),spaceFinish=star&&cfg.starBody==='sky',sky=(celestial&&(neutralStar||p.bit===0))||(spaceFinish&&!isStar),starOutline=star&&!isStar&&!hot&&!sky;
if(sky&&!hot){c=skyColor(p,last/1000);if(spaceFinish&&!celestial&&p.bit>0)c=blend(c,hex(cfg.color),.13);if(p.hover)c=blend(c,hex(cfg.starColor),p.hover*.20);}
if(celestial&&!neutralStar&&p.bit===1&&!hot)c=blend(skyColor(p,last/1000),hex(cfg.starColor),.30);
if(celestial&&!neutralStar&&p.bit===5&&!hot)c=blend(c,star?hex(cfg.starColor):[244,247,255],.63+.20*Math.sin(last*.002+p.seed*8));if(spaceFinish&&!neutralStar&&isStar&&!hot)c=blend(skyColor(p,last/1000),hex(cfg.starColor),.83+.12*Math.sin(last*.002+p.seed*8));
if(neutralStar||celestial||spaceFinish){if(neutralStar&&!celestial&&!spaceFinish&&!hot)c=blend(hex(cfg.color),[16,23,49],.66);}else if(!hot){p.visualColor=p.visualColor?blend(p.visualColor,c,.18):c;c=p.visualColor;}else p.visualColor=c;if(hot){litCells++;c=eqSurface(p,c,accent,eq,last/1000);}const eqLine=hot&&(cfg.eqFinish==='wire'||(eq.line&&(eq.backdrop||(cfg.eqScope==='mix'&&eq.body&&eq.extension))));const eqGlass=hot&&cfg.eqFinish==='glass',eqMetal=hot&&cfg.eqFinish==='metal';const wire=(cfg.material==='wire'&&!hot&&!sky)||eqLine||starOutline,holo=(cfg.material==='holo'&&!hot&&!sky)||(hot&&cfg.eqFinish==='holo')||eqGlass;const reveal=o.reveal??1,edgeProg=clamp(reveal/.48),fillProg=clamp((reveal-.48)/.52);const ghostBase=(sky?(p.layer<0?.38:(spaceFinish&&!celestial&&p.bit===0?.37:.95)):Math.max(.08,1-p.ghost*.92))*(hot?1:emptyGhostStrength(p));const starOpacity=starOutline?(cfg.starBody==='minimal'?.30:cfg.starBody==='glass'?.80:.63):1;const ghostAlpha=starOpacity*(hot?(eq.backdrop?.82:(eq.extension?.96:ghostBase)):ghostBase);const border=sky&&!hot?rgb(blend(c,[100,120,160],.06)):starOutline?rgb(blend(hex(cfg.color),hex(cfg.starColor),p.bit===2?.48:.24)):wire?rgb(blend(c,[255,255,255],hot?.55:.36)):holo?rgb(blend(c,[255,255,255],.52)):rgb(blend(c,[255,255,255],reveal<.999?.50:.16));for(let i=0;i<12;i++){let j=(i+1)%12;const q=[bk[i],bk[j],fr[j],fr[i]];if(signed(q)>0){const dx=MOD[j][0]-MOD[i][0],dy=MOD[j][1]-MOD[i][1];const factor=dx>0?.22:dx<0?-.28:dy>0?-.20:-.10;const sh=factor>0?blend(c,[255,255,255],factor):blend(c,[9,13,25],-factor);if(fillProg>.02&&!eqLine){g.globalAlpha=o.alpha*fillProg*(eqGlass?.30:holo?.72:1)*ghostAlpha;poly(q,wire?null:rgb(sh),null,.55);}g.globalAlpha=o.alpha*(.26+.74*edgeProg)*ghostAlpha;strokeReveal(q,edgeProg,border,starOutline?.34:hot?.7:.5);}}const grad=g.createLinearGradient(0,fr[0][1],0,fr[6][1]+.001);grad.addColorStop(0,rgb(blend(c,[255,255,255],.20)));if(eqMetal){grad.addColorStop(.24,rgb(blend(c,[19,25,39],.42)));grad.addColorStop(.47,rgb(blend(c,[255,255,255],.78)));grad.addColorStop(.59,rgb(c));}else if(eqGlass){grad.addColorStop(.12,rgb(blend(c,[255,255,255],.63)));grad.addColorStop(.45,rgb(c));}else grad.addColorStop(.45,rgb(c));grad.addColorStop(1,rgb(blend(c,[12,17,30],eqMetal?.36:.14)));if(fillProg>.02&&!eqLine){g.globalAlpha=o.alpha*fillProg*(eqGlass?.43:holo?.78:1)*ghostAlpha;if(wire&&hot){g.globalAlpha*=.08;poly(fr,rgb(c));}else if(wire){g.globalAlpha*=starOutline?(cfg.starBody==='glass'?.08:0):.12;if(g.globalAlpha>0)poly(fr,rgb(c));}else poly(fr,grad,null,.45);}g.globalAlpha=o.alpha*(.30+.70*edgeProg)*ghostAlpha;strokeReveal(fr,edgeProg,hot&&eq.line&&eq.body?rgb(blend(c,accent,.72)):border,Math.max(starOutline?.34:.42,scale*w*(starOutline?.027:hot&&eq.line?(eq.extension?.095:.085):.040)));if(eqLine&&eq.body&&cfg.eqScope==='mix'){g.globalAlpha=o.alpha*(.16+.18*(eq.level||0))*ghostAlpha;poly(fr,null,rgb(blend(accent,[255,255,255],.28)),Math.max(.35,scale*w*.022));}g.globalAlpha=1;}
function draw(nowMs){if(destroyed)return;const dt=Math.min(.05,(nowMs-last)/1000||.016);last=nowMs;const t=nowMs/1000;if(dpr!==Math.min(devicePixelRatio||1,2))resize();updatePointer(t);tickBodyFollow(nowMs,dt);tickStarOrientation(nowMs);
if(cfg.auto&&built&&cfg.state!=='off'&&nowMs>=nextMorph){const keys=Object.keys(forms);cfg.form=keys[(keys.indexOf(cfg.form)+1)%keys.length];assign();}
signal=analyser?analyzer.read(analyser,ctx.sampleRate):externalSignal|| (demo?{levels:Array.from({length:24},(_,i)=>.6*clamp(.43+.28*Math.sin(t*4-i*.42)+.25*Math.sin(t*7+i*.8))),bass:.4,beat:.2+.2*Math.sin(t*5),energy:.35}:quiet());
const reactive=['speaking','listening','music'].includes(cfg.state),active=cfg.react&&reactive;for(let i=0;i<24;i++){smooth.levels[i]=mix(smooth.levels[i],signal.levels[i],ease(dt,signal.levels[i]>smooth.levels[i]?26:10));eqLevels[i]=active&&cfg.state==='music'?clamp(smooth.levels[i]*cfg.sense/ .60):0;eqPeaks[i]=Math.max(eqLevels[i],eqPeaks[i]-dt*.48);}for(const key of ['energy','bass','beat'])smooth[key]=mix(smooth[key],signal[key],ease(dt,signal[key]>smooth[key]?25:7));beat=Math.max(beat*Math.exp(-dt*7),active?smooth.beat:0);const energy=active?clamp(smooth.energy*cfg.sense*2.3):0,m=cfg.motion;
const elapsed=nowMs-transitionStamp;if(transitionMode!=='ready'&&elapsed>cfg.duration*1000)transitionMode='ready';visibility=mix(visibility,built&&cfg.state!=='off'?1:0,ease(dt,5));yaw=mix(yaw,cfg.rotate&&pointer.inside?clamp(pointer.x*.30,-.50,.50):(cfg.construction==='volume'?-.19:0),ease(dt,5));pitch=mix(pitch,cfg.rotate&&pointer.inside?clamp(-pointer.y*.18,-.32,.32):(cfg.construction==='volume'?.22:.075),ease(dt,5));g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.translate(W/2,renderOriginY(t));
const items=[];litCells=0;litWindows=0;for(const p of particles){const v=active?clamp(smooth.levels[p.band]*cfg.sense):0;const music=cfg.state==='music',wave=Math.sin(t*2.1-p.r*7)*.009*m;const trans=transitionReveal(p,elapsed)*(p.targetAlpha?1:clamp(1-(nowMs-morphStamp-p.morphDelay*1000)/700));p.reveal=trans;const sw=(.73+.27*trans)*(1+wave+(music?0:energy*.025));const age=(nowMs-morphStamp)/1000,progress=clamp((age-p.morphDelay)/.72),lift=Math.sin(progress*Math.PI)*.065*(p.morphFrom!==p.tghost?1:.25);let tx=p.tx*sw,ty=p.ty*sw,tz=p.tz+wave+lift+(music?0:v*.045);const pos=project(tx,ty,tz);let dx=pos[0]/scale-pointer.x,dy=pos[1]/scale-pointer.y,dist=Math.hypot(dx,dy);const reach=(cfg.construction==='volume'?.62:.40)*Math.max(1,Number(cfg.cursorRange)||1),push=cfg.construction==='volume'?.11:.055,zPush=cfg.construction==='volume'?.28:.115;const influence=pointer.inside?Math.pow(clamp(1-dist/reach),cfg.construction==='volume'?1.45:1.7):0;p.hover=mix(p.hover||0,influence,ease(dt,12));if(influence){tx+=dx/(dist+.03)*influence*push;ty+=dy/(dist+.03)*influence*push;tz+=influence*zPush;if(cfg.construction==='volume'){tx+=Math.cos(t*3.2+p.seed*9)*influence*.018;ty+=Math.sin(t*3.8+p.seed*7)*influence*.018;}}
if(music&&cfg.eqScope==='mix'&&cfg.react&&p.bit>0){const cx=Math.abs((p.col+.5)/Math.max(1,p.cols)-.5)*2,cy=Math.abs((p.row+.5)/Math.max(1,p.rows)-.5)*1.25,edge=Math.max(cx,cy);const pulse=clamp(v*(edge-.28)*2.1);if(pulse>0){tx+=Math.sin(t*18+p.seed*23)*pulse*.020;ty+=Math.cos(t*15+p.seed*19)*pulse*.016;tz+=pulse*(cfg.construction==='volume'?.060:.035);p.eqShake=mix(p.eqShake||0,pulse,ease(dt,14));}else p.eqShake=mix(p.eqShake||0,0,ease(dt,10));}else p.eqShake=mix(p.eqShake||0,0,ease(dt,10));const e=ease(dt,age<p.morphDelay?1.2:6.4);p.x=mix(p.x,tx,e);p.y=mix(p.y,ty,e);p.z=mix(p.z,tz,e);p.pitch=mix(p.pitch,p.tp,e);p.py=mix(p.py,p.tpy,e);p.alpha=mix(p.alpha,p.targetAlpha?1:0,ease(dt,8));p.ghost=mix(p.ghost,p.tghost,ease(dt,age<p.morphDelay?1:7));p.s=mix(p.s,(.48+.52*trans)*(1+p.hover*(cfg.construction==='volume'?.09:.04)+((p.eqShake||0)*.05))*(p.targetAlpha?1:.42),ease(dt,8));const c=colorFor(p,t,music?0:v);p.color=p.color?blend(p.color,c,ease(dt,10)):c;const eq=equalizerCell(p),eqHot=!!(eq&&(eq.on||eq.tip));let relief=0,thickness=1;
if(eqHot&&cfg.eqRelief!=='off'){
 const amount=clamp(Number(cfg.eqDepth),0,2),power=cfg.eqRelief==='pulse'?.18+.82*eq.level:1;
 const direction=cfg.eqRelief==='recess'?-1:1;
 relief=direction*p.pitch*amount*power*(eq.body?.90:1.45);
 thickness=direction>0?1+amount*power*.90:Math.max(.22,1-amount*power*.36);
}
p.eqZ=mix(p.eqZ||0,relief,ease(dt,relief===0?9:15));p.eqThickness=mix(p.eqThickness||1,thickness,ease(dt,12));p.eqHot=eqHot;
const a=p.alpha*(cfg.state==='off'?visibility:1);if(a<.008||trans<.005)continue;items.push({p,x:p.x,y:p.y,z:p.z+p.eqZ,alpha:a,order:(p.layer||0)*4+(p.ghost>.5?-2:0)+project(p.x,p.y,p.z+p.eqZ)[2],reveal:trans});}particles=particles.filter(p=>p.targetAlpha||p.alpha>.012);items.sort((a,b)=>a.order-b.order);for(const it of items)renderPiece(it);g.globalAlpha=1;drawStarNetwork(t);

// Eye engine extracted verbatim from Mercurio; no new face or mouth.
if(cfg.state!=='music')musicExpression.active=false;let target={wander:.65,rate:6};switch(cfg.state){case 'listening':target={open:1.08,size:1.03+energy*.05,wander:.25,rate:8};break;case 'thinking':target={R:{lid:.16,slant:.08},lx:Math.sin(t*1.25)*.7,ly:-.6,blink:.4,rate:5};break;case 'speaking':target={open:.95+energy*.12,happy:.08+energy*.22,dy:-energy*.1,wander:.55,rate:7};break;case 'music':{const happy=musicEyePose(nowMs);target={open:happy?.56:1,happy,lid:0,slant:0,size:1+beat*.045,dy:-beat*.09-energy*.035,lx:Math.sin(t*1.2)*.23,ly:happy?-.12:0,wander:.35,blink:.5,rate:6};break;}case 'writing':target={open:.9,lx:Math.sin(t*6.5-1)*.35,ly:.65,blink:.6,rate:9};break;case 'searching':target={open:1.06,lx:Math.sin(t*1.8)*.85,ly:Math.cos(t*1.1)*.45,rate:7};break;case 'loading':target={R:{lid:.08},ly:-.1,lx:Math.sin(t*.35)*.4,blink:.7,rate:4};break;case 'success':target={happy:1,ly:-.12,rate:8};break;case 'error':target={slant:-.28,lid:.06,ly:.4,blink:.6};break;case 'off':target={open:.3,lid:.12,ly:.45,wander:.3,blink:.3,rate:3};break;}if(manual&&cfg.expression!=='neutral')target={...target,...EXPRESSIONS[cfg.expression]};if(pointer.inside&&!['thinking','writing','off'].includes(cfg.state)){const z=targets.reduce((max,p)=>Math.max(max,p.z+p.pitch*cfg.depth*.5),0),center=project(bodyFollow.x,bodyFollow.y-.055*bodyFollow.k,z+.025);target.lx=(pointer.x-center[0]/scale)*.55;target.ly=(pointer.y-center[1]/scale+(.01+eyeFitYOffset)*bodyFollow.k+Math.sin(eyeFitLift)*.44*bodyFollow.k)*.55;target.wander=0;}if(!cfg.blink)target.blink=0;face.step(dt,built&&visibility>.55,pose(target),false);const front=targets.reduce((max,p)=>Math.max(max,p.z+p.pitch*cfg.depth*.5),0),fp=project(bodyFollow.x,bodyFollow.y-.055*bodyFollow.k,front+.025),dark=shell.dataset.theme==='dark';const col=hex(cfg.color),luma=.2126*col[0]+.7152*col[1]+.0722*col[2];const fill=forms[cfg.form].celestial||(cfg.material==='constellation'&&cfg.starBody==='sky')?'#fff':!dark&&cfg.material==='constellation'?'#20243b':cfg.state==='music'?'#ffffff':cfg.material==='pearl'||(cfg.material==='solid'&&luma>145)?'#20243b':cfg.material==='wire'&&!dark?'#20243b':'#fff';const fit=effectiveEyeFit();eyeFitYOffset=mix(eyeFitYOffset,fit.height,ease(dt,5.2));eyeFitSize=mix(eyeFitSize,fit.size,ease(dt,5.2));eyeFitSpread=mix(eyeFitSpread,fit.spread,ease(dt,5.2));eyeFitLift=mix(eyeFitLift,fit.lift,ease(dt,5.2));eyeFitAspect=mix(eyeFitAspect,fit.aspect,ease(dt,5.2));eyeFitRotation=mix(eyeFitRotation,fit.rotation,ease(dt,5.2));eyeFitStalk=mix(eyeFitStalk,cfg.form==='snail'?1:0,ease(dt,5.2));eyeRenderInfo=[];drawEyes(g,face,{stalk:eyeFitStalk,eyeOffset:eyeFitYOffset,x:fp[0],y:fp[1]-scale*(.01+eyeFitYOffset)*bodyFollow.k,volume:cfg.construction==='volume',upright:eyeFitSize,anchorX:bodyFollow.x,bodyY:bodyFollow.y,bodyScale:bodyFollow.k,anchorY:bodyFollow.y-(.065+eyeFitYOffset)*bodyFollow.k,anchorZ:front*.90,thickness:cfg.eyeDepth,R:scale*.44*bodyFollow.k,unit:scale*.148*eyeFitSize*bodyFollow.k,aspect:eyeFitAspect,rotation:eyeFitRotation,spread:.25*eyeFitSpread,lift:eyeFitLift,yaw:.62,pitch:.45,clip:false,fill:cfg.eyeAuto?fill:cfg.eyeColor,alpha:visibility*clamp(Number(cfg.eyeOpacity)),glow:cfg.state==='music'?'#12182b':null,glowBlur:4});
for(let i=0;i<24;i++)bars[i].style.height=2+25*clamp(smooth.levels[i]*1.35)+'px';if(mode==='file'&&Number.isFinite(media.duration)){if(!seeking)$('seek').value=1000*media.currentTime/media.duration;$('time').textContent=fmt(media.currentTime)+' / '+fmt(media.duration);}if(!destroyed)raf=requestAnimationFrame(draw);}
function mini(canvas,form){const c=canvas.getContext('2d');c.clearRect(0,0,96,72);const list=layout(form,29,'plane','stagger');const dark=shell.dataset.theme==='dark';for(const p of list){if(!p.bit&&(cfg.hideEmpty||!forms[form].celestial))continue;c.globalAlpha=p.bit===2?.74:1;c.fillStyle=p.bit===5?(dark?'#e9f4ff':'#374e80'):p.bit>=3?'#d9a34f':dark?'#d0d2da':'#555967';if(forms[form].celestial){if(!p.bit){c.fillStyle=seed(p.col*137+p.row*719)>.95?'#60769d':'#17233b';c.globalAlpha=1;}else if(p.bit===1){c.fillStyle='#7182ad';c.globalAlpha=.7;}}modulePath(c,48+p.x*28,36+p.y*28,p.pitch*28*.97,p.py*28*.91);c.fill();}c.globalAlpha=1;}
function sync(){const eo=eyeOverride();$('eyeOrientation').value=eo.orientation||'auto';$('starOptions').hidden=cfg.material!=='constellation'&&!forms[cfg.form].celestial;$('starPattern').value=cfg.starPattern;$('starBody').value=cfg.starBody;$('starColor').value=cfg.starColor;$('starLinks').value=cfg.starLinks;$('starWidth').value=cfg.starWidth;$('starWidthOut').textContent=Number(cfg.starWidth).toFixed(2)+' px';$('starLinksOut').textContent=Math.round(cfg.starLinks*100)+'%';$('starMorph').checked=!!cfg.starMorph;$('starTurn').value=cfg.starTurn;$('starTurnOut').textContent=Math.round(cfg.starTurn)+' s';$('eyeFormName').textContent=forms[cfg.form].name;for(const [id,v] of [['eyeSize',eo.size],['eyeSpread',eo.spread],['eyeHeight',eo.height],['eyeDepth',cfg.eyeDepth]]){$(id).value=v;$(id+'Out').textContent=id==='eyeHeight'?(v>0?'+':'')+Math.round(v*100)+'%':id==='eyeDepth'?Number(v).toFixed(3):Math.round(v*100)+'%';}$('eyeDepthField').hidden=false;$('eyeDepth').title=cfg.construction==='volume'?'Profundidad real del ojo 3D':'Ajuste guardado; visible al activar Matriz 3D';for(const id of ['material','color','density','gap','motion','sense','depth','eqStyle','eqColor','eqScope','eqRender','eqFinish','eqRelief','eqDepth','alignment','duration','pixelPalette','eyeColor','eyeOpacity','emptyMode','emptyStrength','cursorRange','cursorArea'])$(id).value=cfg[id];$('eqDepthOut').textContent=Number(cfg.eqDepth).toFixed(2)+'×';$('eqDepth').disabled=cfg.eqRelief==='off';$('pixelOptions').hidden=cfg.material!=='pixel';$('pixelColor').value=pixelPalettes[cfg.pixelPalette]||cfg.pixelColor;$('eyeAuto').checked=cfg.eyeAuto;$('eyeOpacityOut').textContent=Math.round(cfg.eyeOpacity*100)+'%';$('emptyStrengthOut').textContent=Math.round(cfg.emptyStrength*100)+'%';$('cursorRangeOut').textContent=Number(cfg.cursorRange).toFixed(2)+'×';$('emptyStrengthField').hidden=cfg.hideEmpty||cfg.emptyMode==='normal';for(const id of ['auto','blink','react','rotate','hideEmpty','followBody'])$(id).checked=cfg[id];for(const id of ['gap','motion','sense','depth'])$(id+'Out').textContent=Number(cfg[id]).toFixed(2)+'×';$('densityOut').textContent=targets.length+' piezas';$('durationOut').textContent=Number(cfg.duration).toFixed(1)+' s';$('stageState').textContent=states[cfg.state].toUpperCase();$('materialLabel').textContent='MATERIAL / '+materialNames[cfg.material].toUpperCase();$('constructionLabel').textContent=cfg.construction==='volume'?'MATRIZ / 3D':'MATRIZ / 2.5D';$('theme').textContent=shell.dataset.theme==='dark'?'Tema claro':'Tema oscuro';for(const key of ['form','construction','expression','state'])root.querySelectorAll('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===cfg[key]&&(key!=='expression'||manual))));if(persist)try{localStorage.setItem('ascii-modular-v24',JSON.stringify(cfg));}catch{}}
for(const [key,f] of Object.entries(forms)){const b=document.createElement('button');b.className=native?'shape av-chip':'shape';b.dataset.form=key;const c=document.createElement('canvas');c.width=96;c.height=72;const text=document.createElement('span');text.textContent=f.name;b.append(c,text);$(f.celestial?'celestialShapes':'shapes').append(b);mini(c,key);b.onclick=()=>{const was=built;cfg.form=key;built=true;assign();if(!was)startTransition('assemble');};}for(const [key,name] of Object.entries(expressionNames)){const b=document.createElement('button');if(native)b.className='av-chip';b.dataset.expression=key;b.textContent=name;$('expressions').append(b);b.onclick=()=>{manual=true;cfg.expression=key;sync();};}function setState(s){if(s!=='music'){demo=false;$('demoEq').textContent='Probar espectro visual';}cfg.state=s;manual=false;if(s!=='off'){const was=built;built=true;if(!was)startTransition('assemble');}if(analyser)analyzer=new SignalAnalyzer(s==='music'?'completo':'voz');sync();}for(const [key,name] of Object.entries(states)){const b=document.createElement('button');if(native)b.className='av-chip';b.dataset.state=key;b.textContent=name;$('states').append(b);b.onclick=()=>setState(key);}root.querySelectorAll('[data-construction]').forEach(b=>b.onclick=()=>{cfg.construction=b.dataset.construction;assign();});
for(const id of ['material','color','density','gap','motion','sense','depth','eqStyle','eqColor','eqScope','eqRender','eqFinish','eqRelief','eqDepth','alignment','duration','auto','blink','react','rotate','hideEmpty','followBody','emptyMode','emptyStrength','cursorRange','cursorArea'])$(id).addEventListener('input',()=>{cfg[id]=['auto','blink','react','rotate','hideEmpty','followBody'].includes(id)?$(id).checked:['density','gap','motion','sense','depth','duration','eqDepth','emptyStrength','cursorRange'].includes(id)?Number($(id).value):$(id).value;if(id==='density'||id==='alignment')assign();else {if(id==='material'){buildStarGraph();buildStarRoutes();}if(id==='hideEmpty')root.querySelectorAll('[data-form]').forEach(b=>mini(b.querySelector('canvas'),b.dataset.form));sync();}});$('starBody').onchange=()=>{cfg.starBody=$('starBody').value;sync();};$('starPattern').onchange=()=>{cfg.starPattern=$('starPattern').value;buildStarGraph();buildStarRoutes();sync();};$('starColor').oninput=()=>{cfg.starColor=$('starColor').value;sync();};$('starWidth').oninput=()=>{cfg.starWidth=Number($('starWidth').value);sync();};$('starLinks').oninput=()=>{cfg.starLinks=Number($('starLinks').value);sync();};$('starMorph').onchange=()=>{cfg.starMorph=$('starMorph').checked;if(cfg.starMorph)nextStarMorph=now()+Math.max(4,Number(cfg.starTurn)||8)*1000;sync();};$('starTurn').oninput=()=>{cfg.starTurn=Number($('starTurn').value);if(cfg.starMorph)nextStarMorph=now()+cfg.starTurn*1000;sync();};$('eyeOrientation').onchange=()=>{cfg.eyeOverrides={...cfg.eyeOverrides,[cfg.form]:{...eyeOverride(),orientation:$('eyeOrientation').value}};sync();};$('pixelPalette').onchange=()=>{cfg.pixelPalette=$('pixelPalette').value;sync();};$('pixelColor').oninput=()=>{cfg.pixelColor=$('pixelColor').value;cfg.pixelPalette='custom';sync();};$('eyeAuto').onchange=()=>{cfg.eyeAuto=$('eyeAuto').checked;sync();};$('eyeColor').oninput=()=>{cfg.eyeColor=$('eyeColor').value;cfg.eyeAuto=false;sync();};for(const [id,key] of [['eyeSize','size'],['eyeSpread','spread'],['eyeHeight','height']])$(id).oninput=()=>{cfg.eyeOverrides={...cfg.eyeOverrides,[cfg.form]:{...eyeOverride(),[key]:Number($(id).value)}};sync();};$('eyeDepth').oninput=()=>{cfg.eyeDepth=Number($('eyeDepth').value);sync();};$('eyeReset').onclick=()=>{const next={...cfg.eyeOverrides};if(defaults.eyeOverrides[cfg.form])next[cfg.form]={...defaults.eyeOverrides[cfg.form]};else delete next[cfg.form];cfg.eyeOverrides=next;sync();};$('eyeOpacity').oninput=()=>{cfg.eyeOpacity=Number($('eyeOpacity').value);sync();};$('assemble').onclick=()=>{const was=built;built=true;if(was)for(const p of particles)p.reveal=0;if(cfg.state==='off')setState('idle');visibility=1;startTransition('assemble');nextMorph=now()+9000;};$('disperse').onclick=()=>{built=false;startTransition('disperse');};$('theme').onclick=()=>{shell.dataset.theme=shell.dataset.theme==='dark'?'light':'dark';root.querySelectorAll('[data-form]').forEach(b=>mini(b.querySelector('canvas'),b.dataset.form));sync();};$('reset').onclick=()=>{bodyFollow={x:0,y:0,k:1};bodySample={...bodyFollow};musicExpression.active=false;starAngle=0;starPlacement=0;starTurning=false;starPresence=1;starPhase='hold';cfg=freshDefaults();manual=true;built=true;assign();root.querySelectorAll('[data-form]').forEach(b=>mini(b.querySelector('canvas'),b.dataset.form));startTransition('assemble');};window.addEventListener('pointermove',trackCursor,{capture:true,passive:true});window.addEventListener('pointerdown',trackCursor,{capture:true,passive:true});window.addEventListener('pointerout',leaveViewport);window.addEventListener('pointerup',endTouch);window.addEventListener('pointercancel',clearCursor);window.addEventListener('blur',clearCursor);cv.addEventListener('click',()=>face.blink());
const media=$('media'),bars=Array.from({length:24},()=>{const b=document.createElement('i');$('meter').append(b);return b;});let ctx,mediaNode,node,stream,analyser,analyzer,url,mode=null,generation=0,seeking=false;const fmt=t=>Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'0:00';function status(s,live=false){$('audioStatus').textContent=s;$('dot').classList.toggle('live',live);}async function context(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();mediaNode=ctx.createMediaElementSource(media);mediaNode.connect(ctx.destination);}await ctx.resume();}function detach(){if(node&&analyser)try{node.disconnect(analyser)}catch{}if(node&&node!==mediaNode)try{node.disconnect()}catch{}node=null;analyser=null;analyzer=null;signal=quiet();}function stop(){demo=false;$('demoEq').textContent='Probar espectro visual';generation++;detach();if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;mode=null;media.pause();media.removeAttribute('src');media.load();if(url)URL.revokeObjectURL(url);url=null;$('stop').disabled=true;$('player').hidden=true;status('Sin fuente de audio');}function attach(n,s){detach();node=n;analyser=ctx.createAnalyser();analyser.fftSize=ctx.sampleRate>=64000?8192:4096;analyser.smoothingTimeConstant=0;node.connect(analyser);setState(s);$('stop').disabled=false;}async function devices(){if(!navigator.mediaDevices?.enumerateDevices)return;try{let previous=$('device').value,dev=await navigator.mediaDevices.enumerateDevices();$('device').replaceChildren(new Option('Micrófono predeterminado',''));for(const d of dev.filter(x=>x.kind==='audioinput'&&x.deviceId&&x.deviceId!=='default'))$('device').append(new Option(d.label||'Entrada '+$('device').length,d.deviceId));if([...$('device').options].some(o=>o.value===previous))$('device').value=previous;}catch(e){status(e.message);}}$('devices').onclick=devices;devices();
async function capture(kind){stop();const token=generation;try{if(!navigator.mediaDevices)throw Error('El navegador no permite captura en este contexto. Prueba Chrome/Edge o localhost.');await context();const s=kind==='mic'?await navigator.mediaDevices.getUserMedia({audio:{...($('device').value?{deviceId:{exact:$('device').value}}:{}),echoCancellation:false,noiseSuppression:false,autoGainControl:false}}):await navigator.mediaDevices.getDisplayMedia({video:true,audio:true,systemAudio:'include'});if(token!==generation){s.getTracks().forEach(t=>t.stop());return;}if(!s.getAudioTracks().length){s.getTracks().forEach(t=>t.stop());throw Error('No se recibió audio. Marca Compartir audio al elegir la pestaña.');}stream=s;mode=kind;attach(ctx.createMediaStreamSource(s),kind==='mic'?'speaking':'music');status(kind==='mic'?'Micrófono activo · sin monitorización':'Audio compartido · sin duplicar salida',true);s.getTracks().forEach(t=>t.onended=()=>{if(stream===s)stop();});if(kind==='mic')devices();}catch(e){if(token===generation){stop();status(e.message);}}}$('mic').onclick=()=>capture('mic');$('share').onclick=()=>capture('share');$('device').onchange=()=>{if(mode==='mic')capture('mic');};$('stop').onclick=stop;$('upload').onclick=()=>$('file').click();$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;stop();const token=generation;try{await context();if(token!==generation)return;url=URL.createObjectURL(f);media.src=url;mode='file';await media.play();if(token!==generation)return;attach(mediaNode,'music');$('player').hidden=false;$('play').textContent='Pausar';status(f.name,true);}catch(e){if(token===generation){stop();status('No se pudo reproducir: '+e.message);}}};$('play').onclick=async()=>{if(mode!=='file')return;if(media.paused){try{await context();await media.play();attach(mediaNode,'music');$('play').textContent='Pausar';}catch(e){status(e.message);}}else{media.pause();detach();$('play').textContent='Reproducir';$('dot').classList.remove('live');}};media.onended=()=>{if(mode==='file'){detach();$('play').textContent='Reproducir';$('dot').classList.remove('live');}};media.onplay=()=>{if(mode==='file')$('dot').classList.add('live');};$('seek').onpointerdown=()=>seeking=true;const releaseSeek=()=>seeking=false;window.addEventListener('pointerup',releaseSeek);$('seek').oninput=()=>{if(Number.isFinite(media.duration))media.currentTime=media.duration*Number($('seek').value)/1000;};window.addEventListener('pagehide',stop);
$('demoEq').onclick=()=>{if(demo){demo=false;setState('idle');status('Sin fuente de audio');$('demoEq').textContent='Probar espectro visual';}else{stop();demo=true;setState('music');status('Prueba visual · señal simulada');$('demoEq').textContent='Detener prueba visual';}};const api={get pointerStatus(){return {...pointer,look:{x:face.look.x,y:face.look.y},yaw,pitch}},get emptyPieceOpacity(){return particles.filter(p=>p.tghost===1).map(p=>({id:p.id,x:p.tx,y:p.ty,layer:p.layer,focus:emptyGradientFocus(p),factor:emptyGhostStrength(p),active:!!p.eqHot}))},get followPosition(){return {...bodyFollow,mask:{...bodySample},limits:followLimits(bodyFollow.k)}},get musicFace(){return {happy:musicExpression.happy,eyes:face.eyes.map(e=>({...e}))}},get starOrientation(){return {angle:starAngle,turning:starTurning,phase:starPhase,opacity:starPresence,placement:{...starPlacements[starPlacement]},stars:starNodes.map(p=>({id:p.id,x:p.tx,y:p.ty,layer:p.layer}))}},get starGraph(){return {nodes:starNodes.length,edges:starEdges.length,layers:[...new Set(starNodes.map(p=>p.layer))]}},get eyeFit(){return {size:eyeFitSize,spread:eyeFitSpread,lift:eyeFitLift,aspect:eyeFitAspect,height:eyeFitYOffset,rotation:eyeFitRotation}},get eyeGeometry(){return eyeRenderInfo},get phase(){return transitionMode},get pieces(){return particles.map(p=>({id:p.id,x:p.x,y:p.y,z:p.z,ghost:p.ghost,reveal:p.reveal,bit:p.bit,layer:p.layer}))},get eqGeometry(){return particles.filter(p=>p.eqHot).map(p=>({id:p.id,body:p.ghost<.5,offsetZ:p.eqZ||0,thickness:p.eqThickness||1}))},get litCells(){return litCells},get litWindows(){return litWindows},get eqLevels(){return [...eqLevels]},get particleCount(){return particles.filter(p=>p.targetAlpha).length},get settings(){return {...cfg}},get targets(){return targets.map(t=>({...t}))},get signal(){return signal},get audioContext(){return ctx},get assembled(){return built}};{const fit=effectiveEyeFit();eyeFitYOffset=fit.height;eyeFitSize=fit.size;eyeFitSpread=fit.spread;eyeFitLift=fit.lift;eyeFitAspect=fit.aspect;eyeFitRotation=fit.rotation;eyeFitStalk=cfg.form==='snail'?1:0;}assign();startTransition('assemble');if(!destroyed)raf=requestAnimationFrame(draw);

const enumKeys={form:forms,material:materialNames,expression:expressionNames,state:states,construction:{plane:1,volume:1}};
function configure(patch={}){
 const old={...cfg};
 for(const [key,value] of Object.entries(patch)){
  if(!(key in defaults))continue;
  if(key==='eyeOverrides'){
   if(value&&typeof value==='object'){
    const next={...cfg.eyeOverrides};
    for(const [form,o] of Object.entries(value))if(forms[form]&&o&&typeof o==='object'){
     const prior=next[form]||{size:1,spread:1,height:0,orientation:'auto'}; const v={...prior};
     for(const [k,min,max] of [['size',.5,1.65],['spread',.5,1.65],['height',-.35,.35]])if(Number.isFinite(o[k]))v[k]=clamp(o[k],min,max);
     if(['auto','horizontal','vertical'].includes(o.orientation))v.orientation=o.orientation; next[form]=v;
    }cfg.eyeOverrides=next;
   }continue;
  }
  const control=$(key);
  if(enumKeys[key]){if(Object.prototype.hasOwnProperty.call(enumKeys[key],value))cfg[key]=value;}
  else if(typeof defaults[key]==='boolean'){if(typeof value==='boolean')cfg[key]=value;}
  else if(typeof defaults[key]==='number'){if(typeof value==='number'&&Number.isFinite(value)){cfg[key]=control?.type==='range'?clamp(value,Number(control.min),Number(control.max)):value;if(key==='density')cfg[key]=17+2*Math.round((cfg[key]-17)/2);}}
  else if(control?.type==='color'){if(/^#[0-9a-f]{6}$/i.test(value))cfg[key]=value;}
  else if(control?.tagName==='SELECT'&&[...control.options].some(o=>o.value===value))cfg[key]=value;
 }
 if(['form','construction','density','alignment'].some(k=>old[k]!==cfg[k]))assign();
 else if(['material','starPattern'].some(k=>old[k]!==cfg[k])){buildStarGraph();buildStarRoutes();}
 if(old.hideEmpty!==cfg.hideEmpty)root.querySelectorAll('[data-form]').forEach(b=>mini(b.querySelector('canvas'),b.dataset.form));
 if(old.starMorph!==cfg.starMorph||old.starTurn!==cfg.starTurn)nextStarMorph=now()+cfg.starTurn*1000;
 if(old.state!==cfg.state)setState(cfg.state);
 if('expression' in patch)manual=true;
 sync();return api;
}
Object.assign(api,{configure,setState(s){if(states[s])setState(s);return api;},getState(){return cfg.state;},setExpression(s){if(expressionNames[s]){manual=true;cfg.expression=s;sync();}return api;},setTheme(s){if(s==='dark'||s==='light'){shell.dataset.theme=s;root.querySelectorAll('[data-form]').forEach(b=>mini(b.querySelector('canvas'),b.dataset.form));sync();}return api;},assemble(){ $('assemble').click();return api;},disperse(){ $('disperse').click();return api;},reset(){ $('reset').click();return api;},setSignal(input){externalSignal=input?{levels:Array.from({length:24},(_,i)=>clamp(Number(input.levels?.[i])||0)),bass:clamp(Number(input.bass)||0),beat:clamp(Number(input.beat)||0),energy:clamp(Number(input.energy)||0)}:null;return api;},demoAudio(on=true){if(Boolean(on)!==Boolean(demo))$('demoEq').click();return api;},stopAudio(){externalSignal=null;stop();return api;},destroy(){if(destroyed)return;destroyed=true;cancelAnimationFrame(raf);resizeObserver.disconnect();themeObserver.disconnect();window.removeEventListener('pointermove',trackCursor,true);window.removeEventListener('pointerdown',trackCursor,true);window.removeEventListener('pointerout',leaveViewport);window.removeEventListener('pointerup',endTouch);window.removeEventListener('pointercancel',clearCursor);window.removeEventListener('blur',clearCursor);window.removeEventListener('pointerup',releaseSeek);window.removeEventListener('pagehide',stop);stop();if(ctx)ctx.close().catch(()=>{});if(!native)root.replaceChildren();instances.delete(host);}});
const themeObserver=new MutationObserver(()=>api.setTheme(document.documentElement.dataset.theme==='dark'?'dark':'light'));themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
if(options.settings)api.configure(options.settings);
return api;

}
const ASCII={mount(target,options={}){const nodes=typeof target==='string'?[...document.querySelectorAll(target)]:target instanceof Element?[target]:target?Array.from(target):[...document.querySelectorAll('[data-element-ascii]')];return nodes.map(host=>{if(instances.has(host))return instances.get(host);const settings={...options.settings};if(host.dataset.asciiState)settings.state=host.dataset.asciiState;if(host.dataset.asciiForm)settings.form=host.dataset.asciiForm;if(host.dataset.asciiMaterial)settings.material=host.dataset.asciiMaterial;const api=create(host,{...options,settings});instances.set(host,api);return api;});},get(host){return instances.get(typeof host==='string'?document.querySelector(host):host);}};
(window.ElementUI=window.ElementUI||{}).ASCII=ASCII;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>ASCII.mount(),{once:true});else ASCII.mount();
})();
