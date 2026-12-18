/* ELEMENT UI · desplazamiento suave del sitio (no forma parte de los componentes).
 * La rueda del ratón no salta: el documento persigue un objetivo con inercia. Sigue usando el scroll
 * nativo de la página, así que ScrollTrigger, las anclas y la barra de desplazamiento funcionan igual.
 * Se desactiva con movimiento reducido, en pantallas táctiles y dentro de zonas que tienen su propio scroll. */
(() => {
  'use strict';
  if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  const EASE = 9;        // más alto, más rápido alcanza el objetivo
  const max = () => root.scrollHeight - innerHeight;
  let target = scrollY, current = scrollY, running = false, last = 0;

  root.classList.add('smooth-scroll');   // el CSS quita scroll-behavior:smooth para no frenar cada fotograma

  // ¿Hay un elemento bajo el cursor que pueda desplazarse él mismo en esa dirección?
  const ownScroller = (el, dy) => {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      if (el.nodeType !== 1) continue;
      const oy = getComputedStyle(el).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
        if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
      }
    }
    return false;
  };

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    current += (target - current) * (1 - Math.exp(-EASE * dt));
    if (Math.abs(target - current) < .5) { current = target; running = false; }
    scrollTo(0, current);
    if (running) requestAnimationFrame(frame);
  }
  const start = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };

  addEventListener('wheel', e => {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;   // zoom o desplazamiento horizontal
    if (root.classList.contains('scroll-lock')) { if (!ownScroller(e.target, e.deltaY)) e.preventDefault(); return; }
    if (ownScroller(e.target, e.deltaY)) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    if (!running) current = scrollY;
    target = Math.max(0, Math.min(max(), target + e.deltaY * unit));
    start();
  }, { passive: false });

  // Teclado, barra, anclas o el snap de ScrollTrigger mueven la página: el objetivo los sigue
  addEventListener('scroll', () => {
    if (!running) target = current = scrollY;
  }, { passive: true });

  // Enlaces internos: deslizamiento con la misma inercia, respetando el margen de la barra superior
  const to = y => { if (!running) current = scrollY; target = Math.max(0, Math.min(max(), y)); start(); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const id = decodeURIComponent(a.getAttribute('href').slice(1)), el = id ? document.getElementById(id) : null;
    if (!el && id) return;
    e.preventDefault();
    const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    to(el ? el.getBoundingClientRect().top + scrollY - pad : 0);
    history.pushState(null, '', id ? `#${id}` : location.pathname);
  });
  // Teclado: mismas distancias que el navegador, con la misma inercia
  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || root.classList.contains('scroll-lock')) return;
    const t = document.activeElement;
    if (t && (/INPUT|TEXTAREA|SELECT|IFRAME/.test(t.tagName) || t.isContentEditable)) return;
    if (e.key === ' ' && t && t.closest('button,a,summary,[role="button"],[tabindex]')) return;   // el espacio activa botones
    const page = innerHeight * .88, d = { ArrowDown: 120, ArrowUp: -120, PageDown: page, PageUp: -page, ' ': e.shiftKey ? -page : page }[e.key];
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); return to(e.key === 'Home' ? 0 : max()); }
    if (d == null) return;
    e.preventDefault();
    if (!running) current = target = scrollY;
    to(target + d);
  });
  window.EUIscroll = { to: y => to(typeof y === 'number' ? y : y.getBoundingClientRect().top + scrollY) };
})();
