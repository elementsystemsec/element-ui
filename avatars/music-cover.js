/* ELEMENT AVATARS · «Música para probar» en las portadas (no forma parte de los componentes).
 * Añade, junto a «Compartir audio» del paso Música, un botón que abre la barra de música (MusicPanel.dock), fija
 * abajo para no tapar al avatar.
 * La canción suena en esta pestaña y el avatar de la portada la escucha al compartir la pestaña con su audio.
 * No toca los motores: usa connect() y disconnect() de cada avatar (ASCII recibe las bandas con setSignal()). */
(function () {
  'use strict';
  const BI = { graves: 'fiesta', musica: 'energico', fuerte: 'energico', voz: 'voz', suave: 'suave' };
  // La portada de Bismuto decide su estado por pasos: se le avisa que hay música de la barra y si está en pausa
  const dockState = d => document.dispatchEvent(new CustomEvent('av:dock', { detail: d }));
  function target() {
    const E = window.ElementUI || {}, q = s => document.querySelector(s);
    if (q('#av-orb[data-element-bismuto]')) { const a = E.Bismuto.get(q('#av-orb')); return { a, on: s => { a.connect(s, { range: 'completo' }); dockState({ on: true, paused: true }); }, off: () => { a.disconnect(); dockState({ on: false }); }, act: on => dockState({ on: true, paused: !on }), sens: k => window.BismutoEQ ? BismutoEQ.apply(a, BismutoEQ.forSong(k)) : a.applyPreset(BI[k] || 'equilibrado'), bismuto: true }; }
    if (q('#av-orb[data-element-xenon]')) { const a = E.Xenon.get(q('#av-orb')); return { a, on: s => a.connect(s, { range: 'musica' }) }; }
    if (q('#av-orb[data-element-mercurio]')) { const a = E.Mercurio.get(q('#av-orb')); return { a, on: s => { a.connect(s); a.setState('music'); }, act: on => a.setState(on ? 'music' : 'listening'), sens: k => a.update({ sensitivity: k }) }; }
    if (q('#av-orb[data-element-grafito]')) { const a = E.Grafito.get(q('#av-orb')); return { a, on: s => { a.connect(s); a.setState('music'); }, act: on => a.setState(on ? 'music' : 'listening'), sens: k => a.update({ sensitivity: k }) }; }
    const host = q('[data-element-ascii]'); if (host && E.ASCII) {
      // ASCII no recibe un MediaStream: se calculan 24 bandas aquí y se le pasan con setSignal()
      const a = E.ASCII.get(host); let ctx, raf, an, buf;
      return { a, on: s => { ctx = new AudioContext(); an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = .6; ctx.createMediaStreamSource(s).connect(an); buf = new Uint8Array(an.frequencyBinCount); a.setState('music');
          const loop = () => { an.getByteFrequencyData(buf); const lv = []; for (let i = 0; i < 24; i++) { const lo = Math.floor(2 * Math.pow(1.24, i)), hi = Math.max(lo + 1, Math.floor(2 * Math.pow(1.24, i + 1))); let m = 0; for (let k = lo; k < hi && k < buf.length; k++) m = Math.max(m, buf[k]); lv.push(m / 255); }
            const bass = (lv[0] + lv[1] + lv[2]) / 3; a.setSignal({ levels: lv, bass, beat: bass > .8 ? 1 : 0, energy: lv.reduce((x, y) => x + y) / 24 }); raf = requestAnimationFrame(loop); }; loop(); },
        act: on => a.setState(on ? 'music' : 'idle'),
        off: () => { cancelAnimationFrame(raf); ctx?.close(); a.setSignal(null); } };
    }
    return null;
  }
  /* Barra fija abajo (MusicPanel.dock): el avatar queda a la vista mientras suena la música */
  let bar = null;
  function open() {
    if (!bar) {
      const T = target();
      bar = window.MusicPanel.dock({
        connect: s => T && T.on(s), disconnect: () => { if (!T) return; T.off ? T.off() : T.a.disconnect(); },
        sensitivity: k => T && T.sens && T.sens(k),
        activity: on => T && T.act && T.act(on),
        eq: T && T.bismuto ? T.a : null
      });
    }
    bar.el.classList.contains('on') ? bar.close() : bar.open();
  }
  function init() {
    // Bismuto: aplica el ajuste guardado del ecualizador (por defecto «Equilibrado») para que la música no lo deforme
    if (window.BismutoEQ && document.querySelector('#av-orb[data-element-bismuto]')) BismutoEQ.apply(ElementUI.Bismuto.get(document.querySelector('#av-orb')), BismutoEQ.current.id);
    const share = document.querySelector('[data-au="share"],[data-src="share"],.ascii-audio #share');
    if (!share || !window.MusicPanel) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = share.className.replace(/\bis-on\b/, ''); b.removeAttribute?.('aria-pressed');
    b.innerHTML = (share.querySelector('.dot') ? '<span class="dot"></span>' : '') + 'Música para probar';
    b.title = 'Canciones para probar: suenan aquí y el avatar las escucha al compartir esta pestaña';
    b.addEventListener('click', open); share.after(b);
  }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', () => setTimeout(init, 50)) : setTimeout(init, 50);
})();
