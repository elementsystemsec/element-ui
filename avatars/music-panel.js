/* ELEMENT AVATARS · panel «Música para probar» (no forma parte de los componentes).
 *
 *   MusicPanel.mount(contenedor, {
 *     connect(stream, track)   // recibe el audio de la pestaña: avatar.connect(stream)
 *     disconnect()             // la persona dejó de compartir
 *     sensitivity(s, track)    // opcional: aplica la sensibilidad sugerida de la canción
 *     compact: true            // opcional: lista más corta
 *   })
 *
 * Cómo llega la música al avatar: el navegador no deja analizar el sonido de YouTube o Spotify. El camino principal
 * no depende de que el vídeo se pueda insertar: «Abrir en ventana» abre la canción en YouTube (o Spotify), en su propia
 * plataforma, y «Escuchar con el avatar» pide compartir ESA pestaña con su audio (getDisplayMedia). Si el vídeo sí se
 * deja insertar, «Reproducir aquí» lo pone en la página y entonces se comparte esta pestaña.
 * Funciona en Chrome y Edge de escritorio, con el sitio servido por http(s): desde file:// YouTube no reproduce.
 * Privacidad: nada de YouTube se carga hasta que la persona pulsa «Reproducir aquí» (youtube-nocookie.com). */
(function () {
  'use strict';
  if (window.MusicPanel) return;
  const CSS = `
.mp{--mp-ink:var(--ink,#f1f2f3);--mp-muted:var(--muted,var(--graphite,#9aa1aa));--mp-line:var(--line,rgba(127,127,127,.18));--mp-surface:var(--surface,rgba(127,127,127,.06));--mp-accent:var(--accent,#ed925f);
  display:grid;gap:12px;color:var(--mp-ink);font:400 13px/1.45 "Hanken Grotesk",system-ui,sans-serif;text-align:left}
.mp *{box-sizing:border-box}
.mp-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.mp-head b{font-weight:500;font-size:14px;letter-spacing:-.005em}
.mp-head small{color:var(--mp-muted);font-size:11.5px}
.mp-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:12px;align-items:start}
.mp.is-narrow .mp-body{grid-template-columns:1fr}
.mp-list{list-style:none;margin:0;padding:4px;max-height:286px;overflow:auto;border:1px solid var(--mp-line);border-radius:14px;background:var(--mp-surface);scrollbar-width:thin}
.mp-list button{all:unset;box-sizing:border-box;display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;padding:8px 10px;border-radius:10px;cursor:pointer}
.mp-list button:hover{background:color-mix(in srgb,var(--mp-ink) 6%,transparent)}
.mp-list button[aria-current="true"]{background:color-mix(in srgb,var(--mp-ink) 10%,transparent)}
.mp-list button:focus-visible{outline:2px solid var(--mp-accent);outline-offset:-2px}
.mp-n{font:500 10.5px/1 "JetBrains Mono",ui-monospace,monospace;color:var(--mp-muted);text-align:right}
.mp-t{min-width:0}.mp-t b{display:block;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mp-t span{display:block;color:var(--mp-muted);font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mp-tag{font:500 9.5px/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--mp-muted);border:1px solid var(--mp-line);border-radius:999px;padding:4px 7px}
.mp-t b .mp-e{display:inline-grid;place-items:center;width:14px;height:14px;margin-left:5px;border-radius:3px;background:color-mix(in srgb,var(--mp-ink) 16%,transparent);font:600 9px/1 system-ui;vertical-align:1px}
.mp-stage{display:grid;gap:10px}
.mp-screen{position:relative;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#0b0c0e;border:1px solid var(--mp-line)}
.mp-screen iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.mp-facade{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:10px;padding:16px;text-align:center;color:#f2f3f5;
  background:radial-gradient(120% 90% at 20% 10%,#2a2f38 0%,#121418 55%,#0b0c0e 100%)}
.mp-facade b{font-weight:400;font-size:18px;letter-spacing:-.01em}
.mp-facade span{font-size:12px;color:#a6adb8}
.mp-facade .mp-btn span{color:inherit;font-size:inherit}
.mp-facade small{font-size:11px;color:#7e8692;max-width:320px}
.mp-btn{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:34px;padding:8px 14px;border-radius:999px;cursor:pointer;font-weight:500;font-size:12.5px;
  border:1px solid var(--mp-line);background:var(--mp-surface);color:var(--mp-ink);white-space:nowrap}
.mp-btn:hover{border-color:color-mix(in srgb,var(--mp-ink) 35%,transparent)}
.mp-btn:focus-visible{outline:2px solid var(--mp-accent);outline-offset:2px}
.mp-btn.primary{background:#16181c;color:#fff;border-color:transparent}
:root[data-theme="dark"] .mp-btn.primary{background:#f2f3f5;color:#111}
.mp-btn.primary span{color:inherit}
.mp-btn.light{background:#f2f3f5;color:#111;border-color:transparent}
.mp-btn[aria-pressed="true"]{background:var(--mp-accent);color:#17191b;border-color:transparent}
.mp-btn[disabled]{opacity:.45;cursor:default}
.mp-btn svg{width:14px;height:14px;fill:currentColor}
.mp-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.mp-step{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;font:600 11px/1 "JetBrains Mono",monospace;background:color-mix(in srgb,var(--mp-ink) 12%,transparent);color:var(--mp-ink)}
.mp-warn{margin:0;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,#f0b43c 18%,transparent);font-size:11.5px}
.mp-note{margin:0;color:var(--mp-muted);font-size:11.5px}
.mp-note b{color:var(--mp-ink);font-weight:500}
.mp-live{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:var(--mp-muted)}
.mp-live i{width:7px;height:7px;border-radius:50%;background:var(--mp-muted)}
.mp-live.on i{background:#3ecf8e;box-shadow:0 0 0 4px color-mix(in srgb,#3ecf8e 25%,transparent)}
`;
  function injectCSS() {
    if (document.getElementById('mp-css')) return;
    const s = document.createElement('style'); s.id = 'mp-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  const canShare = !!navigator.mediaDevices?.getDisplayMedia && !matchMedia('(pointer: coarse)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SENS = { auto: 'auto', voz: 'voz', musica: 'música', graves: 'graves', suave: 'suave', fuerte: 'fuerte' };
  const ytSearch = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
  const spSearch = q => 'https://open.spotify.com/search/' + encodeURIComponent(q);
  const ICON_PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
  const ICON_WAVE = '<svg viewBox="0 0 24 24"><path d="M3 10h2v4H3zm4-3h2v10H7zm4-4h2v18h-2zm4 4h2v10h-2zm4 3h2v4h-2z"/></svg>';

  let ytReady = null;
  function loadYT() {
    if (ytReady) return ytReady;
    ytReady = new Promise((res, rej) => {
      if (window.YT && window.YT.Player) return res(window.YT);
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev && prev(); res(window.YT); };
      const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
      s.onerror = () => { ytReady = null; rej(new Error('No se pudo cargar YouTube')); };
      document.head.appendChild(s);
    });
    return ytReady;
  }

  function mount(root, opts = {}) {
    injectCSS();
    const data = window.EUI_MUSIC || { tracks: [] };
    const tracks = opts.compact ? data.tracks.slice(0, 6) : data.tracks;
    let cur = tracks.find(t => t.id === data.first) || tracks[0];
    let player = null, stream = null, embedded = false, win = null;
    root.classList.add('mp');
    root.innerHTML = `
      <div class="mp-head"><b>Música para probar</b><small>${canShare ? 'Suena en YouTube y el avatar la escucha' : 'Compartir audio requiere Chrome o Edge de escritorio'}</small></div>
      <div class="mp-body">
        <ul class="mp-list" role="list"></ul>
        <div class="mp-stage">
          <div class="mp-screen"><div class="mp-facade"></div></div>
          <div class="mp-row">
            <span class="mp-step">1</span><button class="mp-btn primary" type="button" data-mp="win">${ICON_PLAY}<span>Abrir en ventana</span></button>
            <a class="mp-btn" data-mp="yt" target="_blank" rel="noopener">YouTube ↗</a>
            <a class="mp-btn" data-mp="sp" target="_blank" rel="noopener">Spotify ↗</a>
          </div>
          <div class="mp-row">
            <span class="mp-step">2</span><button class="mp-btn primary" type="button" data-mp="share" aria-pressed="false" ${canShare ? '' : 'disabled'}>${ICON_WAVE}<span>Escuchar con el avatar</span></button>
            <span class="mp-live" data-mp="live"><i></i><span>Sin compartir</span></span>
          </div>
          <p class="mp-note" data-mp="note"></p>
        </div>
      </div>`;
    const $ = s => root.querySelector(s);
    const list = $('.mp-list'), facade = $('.mp-facade'), screen = $('.mp-screen'), note = $('[data-mp="note"]');
    const fit = () => root.classList.toggle('is-narrow', root.clientWidth < 620);
    new ResizeObserver(fit).observe(root); fit();

    list.innerHTML = tracks.map((t, i) => `<li><button type="button" data-id="${esc(t.id)}"><span class="mp-n">${String(i + 1).padStart(2, '0')}</span>
      <span class="mp-t"><b>${esc(t.title)}${t.explicit ? '<span class="mp-e" title="Contenido explícito">E</span>' : ''}</b><span>${esc(t.artist)}${t.genre ? ' · ' + esc(t.genre) : ''}</span></span>
      <span class="mp-tag" title="Sensibilidad sugerida">${SENS[t.sensitivity] || 'auto'}</span></button></li>`).join('');
    list.addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) select(tracks.find(t => t.id === b.dataset.id), true); });

    function setNote(html) { note.innerHTML = html || ''; }
    function showFacade(t) {
      player?.destroy?.(); player = null; embedded = false;
      screen.querySelector('iframe')?.remove();
      screen.querySelectorAll('div:not(.mp-facade)').forEach(d => d.remove());
      facade.hidden = false;
      facade.innerHTML = t.youtube
        ? `<b>${esc(t.title)}</b><span>${esc(t.artist)}</span><button class="mp-btn light" type="button" data-mp="load">${ICON_PLAY}<span>Probar aquí</span></button><small>Algunos sellos no dejan reproducir sus vídeos fuera de YouTube. Si pasa, usa «Abrir en ventana».</small>`
        : `<b>${esc(t.title)}</b><span>${esc(t.artist)}</span><small>Ábrela con «Abrir en ventana» y luego pulsa «Escuchar con el avatar».</small>`;
      facade.querySelector('[data-mp="load"]')?.addEventListener('click', () => play(t));
    }
    async function play(t) {
      facade.innerHTML = '<span>Cargando YouTube…</span>';
      try {
        const YT = await loadYT();
        const host = document.createElement('div'); screen.appendChild(host);
        player = new YT.Player(host, {
          host: 'https://www.youtube-nocookie.com', videoId: t.youtube,
          playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1 },
          events: {
            onReady: () => { facade.hidden = true; embedded = true; },
            onError: e => {
              showFacade(t); embedded = false;
              const why = e.data === 101 || e.data === 150 ? 'El dueño del vídeo no permite reproducirlo fuera de YouTube.'
                : e.data === 153 || location.protocol === 'file:' ? 'YouTube no reproduce vídeos en una página abierta como archivo. Sirve el sitio con un servidor (python3 -m http.server).'
                : 'YouTube no pudo reproducir este vídeo aquí (código ' + e.data + ').';
              facade.innerHTML = `<b>${esc(t.title)}</b><span>${why}</span><button class="mp-btn light" type="button" data-mp="win2">${ICON_PLAY}<span>Abrir en ventana</span></button><small>Se abre en YouTube; después pulsa «Escuchar con el avatar» y elige esa pestaña.</small>`;
              facade.querySelector('[data-mp="win2"]').onclick = () => openWin(t);
            }
          }
        });
      } catch (e) {
        facade.innerHTML = `<span>No se pudo cargar YouTube.</span><a class="mp-btn light" href="${ytSearch(t.query)}" target="_blank" rel="noopener">Abrir en YouTube ↗</a>`;
      }
    }
    function select(t, user) {
      if (!t) return;
      cur = t;
      list.querySelectorAll('button[data-id]').forEach(b => b.setAttribute('aria-current', String(b.dataset.id === t.id)));
      $('[data-mp="yt"]').href = t.youtube ? 'https://www.youtube.com/watch?v=' + t.youtube : ytSearch(t.query);
      $('[data-mp="sp"]').href = spSearch(t.query);
      showFacade(t);
      if (user && opts.sensitivity) opts.sensitivity(t.sensitivity, t);
      setNote((location.protocol === 'file:' ? '<p class="mp-warn">Estás abriendo la página como archivo: YouTube no reproduce aquí. Usa «Abrir en ventana» o sirve el sitio con un servidor.</p>' : '') + (canShare
        ? `<b>1.</b> Abre la canción: suena en YouTube, en una ventana aparte. <b>2.</b> Pulsa <b>Escuchar con el avatar</b>, elige esa pestaña y deja activado <b>Compartir audio de la pestaña</b>. Sensibilidad sugerida: <b>${SENS[t.sensitivity] || 'auto'}</b>.`
        : 'Este navegador no deja compartir el audio de una pestaña (usa Chrome o Edge de escritorio). La música suena, pero el avatar no puede seguirla.'));
    }
    function openWin(t) {
      const url = t.youtube ? 'https://www.youtube.com/watch?v=' + t.youtube : ytSearch(t.query);
      const w = 560, h = 420, x = Math.max(0, (screen.availWidth || 1200) - w - 40), y = 80;
      win = window.open(url, 'eui-musica', `popup=yes,width=${w},height=${h},left=${x},top=${y}`);
      if (!win) window.open(url, '_blank', 'noopener');
      setNote(`Se abrió <b>${esc(t.title)}</b> en YouTube${t.youtube ? '' : ' (búsqueda: elige el vídeo oficial)'}. Dale play allí y vuelve aquí para pulsar <b>Escuchar con el avatar</b>.`);
    }
    $('[data-mp="win"]').addEventListener('click', () => openWin(cur));
    const live = $('[data-mp="live"]'), shareBtn = $('[data-mp="share"]');
    function paintLive() {
      const on = !!stream; live.classList.toggle('on', on); live.lastElementChild.textContent = on ? 'El avatar escucha esta pestaña' : 'Sin compartir';
      shareBtn.setAttribute('aria-pressed', String(on)); shareBtn.querySelector('span').textContent = on ? 'Dejar de compartir' : 'Escuchar con el avatar';
    }
    function stop() { stream?.getTracks().forEach(t => t.stop()); stream = null; paintLive(); opts.disconnect && opts.disconnect(); }
    shareBtn.addEventListener('click', async () => {
      if (stream) return stop();
      try {
        // Si el vídeo suena dentro de la página se comparte esta pestaña; si no, el navegador ofrece las demás (la de YouTube)
        const s = await navigator.mediaDevices.getDisplayMedia(Object.assign({
          video: true, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
          surfaceSwitching: 'include', systemAudio: 'include'
        }, embedded ? { preferCurrentTab: true, selfBrowserSurface: 'include' } : { selfBrowserSurface: 'exclude' }));
        s.getVideoTracks().forEach(t => { t.stop(); s.removeTrack(t); });
        if (!s.getAudioTracks().length) { setNote('No llegó audio. Elige la <b>pestaña</b> de YouTube (no una ventana ni la pantalla) y deja marcada <b>Compartir audio de la pestaña</b>.'); return; }
        stream = s;
        s.getAudioTracks()[0].addEventListener('ended', () => { if (stream === s) stop(); });
        opts.connect && opts.connect(s, cur);
        if (opts.sensitivity) opts.sensitivity(cur.sensitivity, cur);
        paintLive();
      } catch (e) { setNote(e && e.name === 'NotAllowedError' ? 'No se compartió nada. Pulsa otra vez <b>Escuchar con el avatar</b> y elige la pestaña de YouTube.' : 'No se pudo compartir el audio: ' + esc(e.message || e)); }
    });
    select(cur, false); paintLive();
    return { select: id => select(tracks.find(t => t.id === id), true), stop, get stream() { return stream; } };
  }

  /* ---------- Barra de música: no tapa al avatar ----------
   * MusicPanel.dock({ connect, disconnect, sensitivity, eq, onClose }) → { open(), close(), el }
   * Una barra fija abajo, como un «ahora suena»: la canción se reproduce aquí en una miniatura de YouTube (o en YouTube
 * si el vídeo no se deja insertar), se comparte la pestaña con el avatar y (si pasas
   * eq: avatarBismuto y está cargado extras/bismuto-eq.js) los ajustes del ecualizador. La lista de canciones y el
   * ecualizador se abren como hojas pequeñas a los lados, nunca sobre el centro de la pantalla. */
  const DCSS = `
.md{position:fixed;left:50%;bottom:14px;z-index:9000;transform:translate(-50%,calc(100% + 30px));width:min(980px,calc(100vw - 24px));
  display:grid;gap:6px;padding:10px 12px;border-radius:20px;font:400 13px/1.4 "Hanken Grotesk",system-ui,sans-serif;
  background:rgba(255,255,255,.86);color:#16181c;backdrop-filter:blur(22px) saturate(1.3);-webkit-backdrop-filter:blur(22px) saturate(1.3);
  border:1px solid var(--line-2,rgba(127,127,127,.2));box-shadow:0 24px 60px -24px rgba(0,0,0,.5);transition:transform .45s cubic-bezier(.2,1.1,.3,1),opacity .3s;opacity:0}
.md.on{transform:translate(-50%,0);opacity:1}
:root[data-theme="dark"] .md{background:rgba(20,22,26,.88);color:#eef0f2}
:root[data-theme="dark"] .md-sheet{background:#17191d}
.md{--muted:#7d838d}:root[data-theme="dark"] .md{--muted:#9aa1aa}
.md-tip b{color:inherit}
.md *{box-sizing:border-box}
.md-row{display:flex;align-items:center;gap:8px;min-width:0}
.md-b{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:7px;height:36px;padding:0 12px;border-radius:12px;font-weight:500;font-size:12.5px;white-space:nowrap;border:1px solid var(--line-2,rgba(127,127,127,.22))}
.md-b:hover{border-color:currentColor}.md-b:focus-visible{outline:2px solid #ed925f;outline-offset:2px}
.md-b svg{width:14px;height:14px;fill:currentColor}
.md-b.ic{width:36px;padding:0}
.md-b.p{background:#16181c;color:#fff;border-color:transparent}
:root[data-theme="dark"] .md-b.p{background:#f2f3f5;color:#111}
.md-b[aria-pressed="true"]{background:#ed925f;color:#17191b;border-color:transparent}
.md-b[aria-expanded="true"]{background:color-mix(in srgb,currentColor 12%,transparent)}
.md-b[disabled]{opacity:.4;cursor:default}
.md-now{flex:1;min-width:120px;display:grid;line-height:1.25;cursor:pointer}
.md-now b{font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.md-now span{font-size:11.5px;color:var(--muted,var(--graphite,#9aa1aa));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.md-n{font:500 10.5px/1 "JetBrains Mono",monospace;color:var(--muted,#9aa1aa)}
.md-sep{width:1px;height:24px;background:var(--line-2,rgba(127,127,127,.22));margin:0 2px}
.md-live{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:var(--muted,#9aa1aa);white-space:nowrap}
.md-live i{width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.6}
.md-live.on{color:#3ecf8e}.md-live.on i{opacity:1;box-shadow:0 0 0 4px color-mix(in srgb,#3ecf8e 25%,transparent)}
.md-tip{font-size:11.5px;color:var(--muted,#9aa1aa);padding:0 4px;min-height:16px}
.md-tip b{color:var(--ink,#eef0f2);font-weight:500}
.md-sheet{position:absolute;bottom:calc(100% + 10px);width:330px;max-height:min(52vh,420px);overflow:auto;padding:6px;border-radius:16px;display:none;
  background:#fff;backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid var(--line-2,rgba(127,127,127,.2));box-shadow:0 24px 60px -24px rgba(0,0,0,.5)}
.md-sheet.on{display:block}
.md-sheet:not(.on){display:none!important}
.md-video{position:absolute;left:0;bottom:calc(100% + 10px);width:300px;border-radius:14px;overflow:hidden;background:#000;box-shadow:0 20px 50px -20px rgba(0,0,0,.6);display:none}
.md-video.on{display:block}
.md.sheet-open .md-video{visibility:hidden;pointer-events:none}.md-video.min{width:0;height:0;box-shadow:none}
.md-video>div,.md-video iframe{display:block;width:300px;height:169px;border:0}
.md-vbar{position:absolute;right:6px;top:6px;display:flex;gap:4px;z-index:2}
.md-vbar button{all:unset;cursor:pointer;width:24px;height:24px;border-radius:7px;display:grid;place-items:center;background:rgba(0,0,0,.6);color:#fff;font-size:12px}
.md-b.ghost{border-color:transparent;opacity:.8;color:inherit;text-decoration:none}.md-b.ghost:hover{opacity:1}
.md-play{all:unset;box-sizing:border-box;cursor:pointer;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:#16181c;color:#fff;flex:none;transition:transform .15s}
.md-play:hover{transform:scale(1.06)}.md-play:focus-visible{outline:2px solid #ed925f;outline-offset:2px}
.md-play svg{width:20px;height:20px;fill:currentColor}
:root[data-theme="dark"] .md-play{background:#f2f3f5;color:#111}
.md-video iframe{display:block;width:300px;height:169px;border:0}
.md-sheet.l{left:0}.md-sheet.r{right:0;width:360px;padding:14px}
.md-sheet button.t{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;padding:8px 10px;border-radius:10px}
.md-sheet button.t:hover{background:color-mix(in srgb,currentColor 7%,transparent)}
.md-sheet button.t[aria-current="true"]{background:color-mix(in srgb,currentColor 12%,transparent)}
.md-sheet button.t b{display:block;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.md-sheet button.t small{display:block;color:var(--muted,#9aa1aa);font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.md-tag{font:500 9.5px/1 "JetBrains Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#9aa1aa);border:1px solid var(--line-2,rgba(127,127,127,.22));border-radius:999px;padding:4px 7px}
@media (max-width:760px){.md{bottom:8px;padding:8px}.md-row{flex-wrap:wrap}.md-now{order:-1;flex-basis:calc(100% - 90px)}.md-sep{display:none}.md-b .lbl{display:none}.md-sheet,.md-sheet.r{width:calc(100vw - 40px)}.md-video{left:auto;right:0;width:224px}.md-video>div,.md-video iframe{width:224px;height:126px}}
`;
  function dock(opts = {}) {
    injectCSS();
    if (!document.getElementById('md-css')) { const st = document.createElement('style'); st.id = 'md-css'; st.textContent = DCSS; document.head.appendChild(st); }
    const data = window.EUI_MUSIC || { tracks: [] }, tracks = data.tracks;
    let i = Math.max(0, tracks.findIndex(t => t.id === data.first)), stream = null, player = null, iframe = null, playing = false, external = false;
    const el = document.createElement('section'); el.className = 'md'; el.setAttribute('aria-label', 'Música para probar');
    const hasEq = !!(opts.eq && window.BismutoEQ);
    const I_PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>', I_PAUSE = '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>';
    el.innerHTML = `
      <div class="md-sheet l" data-d="list" role="listbox" aria-label="Canciones">${tracks.map((t, k) => `<button class="t" type="button" data-k="${k}"><span class="md-n">${String(k + 1).padStart(2, '0')}</span><span><b>${esc(t.title)}${t.explicit ? ' 🅴' : ''}</b><small>${esc(t.artist)}${t.genre ? ' · ' + esc(t.genre) : ''}</small></span></button>`).join('')}</div>
      ${hasEq ? '<div class="md-sheet r" data-d="eqs"></div>' : ''}
      <div class="md-video" data-d="vid"><div class="md-vbar"><button type="button" data-d="vmin" title="Ocultar el vídeo (la música sigue)" aria-label="Ocultar el vídeo">–</button></div><div data-d="vhost"></div></div>
      <div class="md-row">
        <button class="md-b ic" type="button" data-d="tlist" aria-expanded="false" aria-label="Lista de canciones" title="Lista de canciones"><svg viewBox="0 0 24 24"><path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h10v2H4z"/></svg></button>
        <div class="md-now" data-d="now" title="Ver la lista"><b></b><span></span></div>
        <button class="md-b ic" type="button" data-d="prev" aria-label="Anterior"><svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg></button>
        <button class="md-play" type="button" data-d="play" aria-label="Reproducir">${I_PLAY}</button>
        <button class="md-b ic" type="button" data-d="next" aria-label="Siguiente"><svg viewBox="0 0 24 24"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/></svg></button>
        <span class="md-sep"></span>
        <button class="md-b" type="button" data-d="share" aria-pressed="false" ${canShare ? '' : 'disabled'}>${ICON_WAVE}<span class="lbl">Conectar audio</span></button>
        <a class="md-b ic ghost" data-d="yt" target="_blank" rel="noopener" title="Abrir en YouTube" aria-label="Abrir en YouTube"><svg viewBox="0 0 24 24"><path d="M14 4h6v6h-2V7.4l-7.3 7.3-1.4-1.4L16.6 6H14zM5 6h6v2H6v10h10v-5h2v7H4V6z"/></svg></a>
        ${hasEq ? '<span class="md-sep"></span><button class="md-b" type="button" data-d="teq" aria-expanded="false">Ecualizador</button>' : ''}
        <button class="md-b ic" type="button" data-d="close" aria-label="Cerrar" title="Cerrar">✕</button>
      </div>
      <div class="md-tip" data-d="tip"></div>`;
    document.body.appendChild(el);
    const q = k => el.querySelector(`[data-d="${k}"]`);
    if (hasEq) window.BismutoEQ.mount(q('eqs'), opts.eq);
    const tip = h => { q('tip').innerHTML = h; };
    const isFile = location.protocol === 'file:';
    const url = t => t.youtube ? 'https://www.youtube.com/watch?v=' + t.youtube : ytSearch(t.query);
    function paint() {
      const t = tracks[i]; q('now').firstElementChild.textContent = t.title; q('now').lastElementChild.textContent = t.artist;
      el.querySelectorAll('button.t').forEach(b => b.setAttribute('aria-current', String(+b.dataset.k === i)));
      q('yt').href = url(t);
      q('play').innerHTML = playing ? I_PAUSE : I_PLAY; q('play').setAttribute('aria-label', playing ? 'Pausa' : 'Reproducir');
      const on = !!stream; q('share').setAttribute('aria-pressed', String(on)); q('share').querySelector('.lbl').textContent = on ? 'El avatar escucha' : 'Conectar audio';
      q('share').title = on ? 'Tocar para dejar de compartir el audio' : 'Compartir el audio de esta pestaña con el avatar';
    }
    function sheet(name) {
      ['list', 'eqs'].forEach(n => { const x = q(n); if (x) x.classList.toggle('on', n === name && !x.classList.contains('on')); });
      q('tlist').setAttribute('aria-expanded', String(q('list').classList.contains('on')));
      // con una lista o el ecualizador abiertos, el vídeo se oculta (sigue sonando) para que no los tape
      el.classList.toggle('sheet-open', !!el.querySelector('.md-sheet.on'));
      if (q('teq')) q('teq').setAttribute('aria-expanded', String(q('eqs').classList.contains('on')));
    }
    function pick(k, user) {
      i = (k + tracks.length) % tracks.length; paint();
      if (user && iframe) load(true);
    }
    /* El reproductor de YouTube se crea como un iframe propio con referrerpolicy explícita: sin «Referer», YouTube
       responde «Error 153». La API (YT.Player) se engancha después para saber si suena y poder pausar. */
    async function load(autoplay) {
      const t = tracks[i];
      if (!t.youtube) { tip('Esta canción no tiene vídeo enlazado. Ábrela con el botón de YouTube.'); return; }
      if (isFile) { tip('La página está abierta como archivo y YouTube no reproduce así. Abre el sitio con <b>abrir-sitio.bat</b>, o usa el botón de YouTube.'); return; }
      q('vid').classList.add('on'); q('vid').classList.remove('min'); external = false;
      if (player && player.loadVideoById) { player.loadVideoById(t.youtube); return; }
      if (iframe) { iframe.src = `https://www.youtube-nocookie.com/embed/${t.youtube}?enablejsapi=1&autoplay=1&playsinline=1&rel=0`; return; }
      iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${t.youtube}?enablejsapi=1&autoplay=${autoplay ? 1 : 0}&playsinline=1&rel=0`;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
      iframe.title = 'Reproductor de YouTube'; iframe.width = 300; iframe.height = 169;
      q('vhost').replaceWith(iframe);
      try {
        const YT = await loadYT();
        player = new YT.Player(iframe, { events: {
          onStateChange: e => { playing = e.data === 1; paint(); if (e.data === 2 || e.data === 0) quiet(true); if (playing && !stream && canShare) tip('Suena. Pulsa <b>Conectar audio</b> y elige esta pestaña para que el avatar la escuche.'); },
          onError: e => { playing = false; paint(); tip((e.data === 101 || e.data === 150 ? 'El dueño de este vídeo no deja reproducirlo fuera de YouTube.' : e.data === 153 ? 'YouTube rechazó el reproductor (error 153).' : 'YouTube no pudo reproducir este vídeo aquí.') + ' Ábrelo con el botón de YouTube y comparte esa pestaña.'); }
        } });
      } catch (e) { /* sin la API el vídeo igual se reproduce; solo no sabemos su estado */ playing = !!autoplay; paint(); }
    }
    q('play').onclick = () => {
      if (!iframe) { playing = true; paint(); tip(stream ? 'Sonando. El avatar está escuchando.' : ''); return load(true); }
      if (player && player.getPlayerState) { player.getPlayerState() === 1 ? player.pauseVideo() : player.playVideo(); }
      q('vid').classList.add('on');
    };
    q('tlist').onclick = q('now').onclick = () => sheet('list');
    if (q('teq')) q('teq').onclick = () => sheet('eqs');
    q('list').addEventListener('click', e => { const b = e.target.closest('button.t'); if (b) { pick(+b.dataset.k, true); sheet(null); } });
    q('prev').onclick = () => pick(i - 1, true); q('next').onclick = () => pick(i + 1, true);
    q('vmin').onclick = () => q('vid').classList.toggle('min');
    q('yt').addEventListener('click', () => { external = true; player?.pauseVideo?.(); tip(`Abriste <b>${esc(tracks[i].title)}</b> en YouTube. Para que el avatar la escuche, pulsa <b>Conectar audio</b> y elige esa pestaña.`); });

    /* ¿Suena algo? Se mide el audio compartido: con pausa (o silencio) el avatar deja de bailar y espera;
       vuelve en cuanto llega sonido. Funciona igual si la canción suena en otra pestaña. */
    let meter = null, silent = null;
    function quiet(on) { if (silent === on) return; silent = on; opts.activity && opts.activity(!on); }
    function watch(s) {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)(), an = ctx.createAnalyser(); an.fftSize = 1024;
        ctx.createMediaStreamSource(s).connect(an); const buf = new Float32Array(an.fftSize); let lastSound = performance.now();
        const id = setInterval(() => {
          an.getFloatTimeDomainData(buf); let e = 0; for (let k = 0; k < buf.length; k++) e += buf[k] * buf[k];
          const now = performance.now(); if (Math.sqrt(e / buf.length) > 0.004) { lastSound = now; quiet(false); } else if (now - lastSound > 600) quiet(true);
        }, 120);
        meter = { stop: () => { clearInterval(id); ctx.close().catch(() => {}); } };
      } catch (e) { meter = null; }
    }
    function stop() { meter?.stop(); meter = null; silent = null; stream?.getTracks().forEach(t => t.stop()); stream = null; paint(); opts.disconnect && opts.disconnect(); }
    /* Compartir el audio de ESTA pestaña. Se pide al abrir la barra (es el mismo clic), así lo que suene después ya llega al avatar */
    async function share() {
      if (!canShare) { tip('Compartir el audio de una pestaña requiere Chrome o Edge de escritorio. La música suena, pero el avatar no puede seguirla.'); return false; }
      if (stream) return true;
      try {
        const s = await navigator.mediaDevices.getDisplayMedia(Object.assign({ video: true, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, surfaceSwitching: 'include', systemAudio: 'include' },
          external ? { selfBrowserSurface: 'exclude' } : { preferCurrentTab: true, selfBrowserSurface: 'include' }));
        s.getVideoTracks().forEach(t => { t.stop(); s.removeTrack(t); });
        if (!s.getAudioTracks().length) { tip('No llegó audio: al compartir, deja activado <b>Compartir audio de la pestaña</b>. Pulsa <b>Conectar audio</b> para intentarlo otra vez.'); return false; }
        stream = s; s.getAudioTracks()[0].addEventListener('ended', () => { if (stream === s) { stop(); tip('Se dejó de compartir. Pulsa <b>Conectar audio</b> para volver.'); } });
        opts.connect && opts.connect(s, tracks[i]); silent = null; quiet(!playing); watch(s);
        paint(); tip(playing ? 'El avatar está escuchando.' : 'Listo: el avatar escucha esta pestaña. Pulsa <b>▶</b> para que suene la música.');
        return true;
      } catch (e) {
        paint(); tip(e && e.name === 'NotAllowedError' ? 'No se compartió el audio. Pulsa <b>Conectar audio</b> cuando quieras y elige esta pestaña.' : 'No se pudo compartir el audio: ' + esc(e.message || e));
        return false;
      }
    }
    q('share').onclick = () => (stream ? (stop(), tip('Dejaste de compartir. Pulsa <b>Conectar audio</b> para volver.')) : share());
    const api = {
      el, share, get stream() { return stream; },
      open({ share: ask = true } = {}) {
        el.classList.add('on'); paint();
        tip(isFile ? 'La página está abierta como archivo: YouTube no reproduce así. Usa <b>abrir-sitio.bat</b>.' : 'Elige <b>esta pestaña</b> y activa <b>Compartir audio de la pestaña</b>. Después pulsa <b>▶</b>.');
        if (ask && !stream) share();
      },
      close() { el.classList.remove('on'); sheet(null); if (stream) stop(); player?.pauseVideo?.(); playing = false; q('vid').classList.remove('on'); opts.onClose && opts.onClose(); },
      stop
    };
    q('close').onclick = () => api.close();
    addEventListener('keydown', e => { if (e.key === 'Escape') sheet(null); });
    paint();
    return api;
  }
  window.MusicPanel = { mount, dock, canShare };
})();
