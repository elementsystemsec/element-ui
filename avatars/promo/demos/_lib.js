/* Piezas comunes de las demostraciones: la app se usa sola (sin dedo ni cursor), con entradas suaves al estilo iOS. */
(function () {
  const W8 = ms => new Promise(r => setTimeout(r, ms));
  const SPRING = 'cubic-bezier(.32,.72,0,1)';                       // la curva de iOS
  // barra de estado e indicador de inicio
  const sb = document.createElement('div'); sb.className = 'sb';
  sb.innerHTML = '<span>9:41</span><span class="r"><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 16 12"><path d="M8 2.6a9.6 9.6 0 0 1 6.6 2.6l1.1-1.2A11.2 11.2 0 0 0 8 1 11.2 11.2 0 0 0 .3 4l1.1 1.2A9.6 9.6 0 0 1 8 2.6zm0 3.4a6.2 6.2 0 0 1 4.2 1.6l1.1-1.2A7.8 7.8 0 0 0 8 4.4a7.8 7.8 0 0 0-5.3 2l1.1 1.2A6.2 6.2 0 0 1 8 6zm0 3.3a2.6 2.6 0 0 1 1.8.7L8 12 6.2 10a2.6 2.6 0 0 1 1.8-.7z"/></svg><svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="22" height="11" rx="3.2" fill="none" stroke="#000" stroke-opacity=".4"/><rect x="2" y="2" width="17" height="8" rx="2"/><rect x="24" y="4" width="2" height="4" rx="1" fill-opacity=".4"/></svg></span>';
  document.body.appendChild(sb);
  const hi = document.createElement('div'); hi.className = 'home-ind'; document.body.appendChild(hi);
  async function type(el, text, ms = 900) { el.classList.add('typing'); for (let i = 1; i <= text.length; i++) { el.textContent = text.slice(0, i); await W8(ms / text.length); } el.classList.remove('typing'); }
  const show = (el, delay = 0, dy = 14) => { el.style.visibility = 'visible'; return el.animate([{ opacity: 0, transform: `translateY(${dy}px) scale(.98)` }, { opacity: 1, transform: 'none' }], { duration: 650, delay, easing: SPRING, fill: 'both' }); };
  async function words(el, text, gap = 65) { el.textContent = ''; for (const w of text.split(' ')) { const s = document.createElement('span'); s.textContent = w + ' '; el.appendChild(s); s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'both' }); await W8(gap); } }
  const press = el => el && el.animate([{ transform: 'scale(1)' }, { transform: 'scale(.9)', opacity: .7 }, { transform: 'scale(1)' }], { duration: 280, easing: SPRING });
  // nivel del audio del anuncio (si lo hay) para animar barras
  const level = i => { try { const A = parent.__anuncio?.A; if (A?.buf && A.an) return A.buf[Math.min(A.buf.length - 1, 2 + i * 6)] / 255; } catch (e) {} const t = performance.now() / 1000; return .35 + .3 * Math.sin(t * 7.3 + i * .9) * Math.sin(t * 1.9 + i * .3) + .2 * Math.exp(-((t * 112 / 60) % 1) * 7); };
  window.D = { W8, type, show, words, press, level, SPRING, $: s => document.querySelector(s), $$: s => [...document.querySelectorAll(s)] };
})();
