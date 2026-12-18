/* ELEMENT UI · movimiento del sitio con GSAP (ScrollTrigger, SplitText, ScrambleText).
 * Solo el sitio usa GSAP: los componentes siguen sin dependencias.
 * Si GSAP no carga o el sistema pide menos movimiento, la página se ve completa y quieta. */
(() => {
  'use strict';
  const html = document.documentElement;
  const g = window.gsap;
  if (!g || !html.classList.contains('motion')) { html.classList.remove('motion'); return; }
  window.EUImotion = true;

  const { ScrollTrigger, SplitText, ScrambleTextPlugin } = window;
  g.registerPlugin(...[ScrollTrigger, SplitText, ScrambleTextPlugin].filter(Boolean));
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const EASE = 'expo.out';
  const clamp = g.utils.clamp;

  /* ---------- Barra superior: se esconde al bajar y vuelve al subir ---------- */
  const top = $('header.top');
  if (top) ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => top.classList.toggle('hide', s.direction === 1 && s.scroll() > 240) });

  // En móviles la barra de direcciones cambia la altura al desplazarse: no recalcular por eso
  ScrollTrigger.config({ ignoreMobileResize: true });
  const mm = g.matchMedia();
  // GSAP solo ejecuta esto si alguna condición se cumple: «all» garantiza que corra también en táctiles estrechos
  // (sin ella, en el iPhone no corría nada y la cortina de entrada se quedaba encima de la página).
  mm.add({ all: 'all', reduce: '(prefers-reduced-motion: reduce)', fine: '(pointer: fine)', wide: '(min-width: 900px)' }, ctx => {
    const { reduce, fine, wide } = ctx.conditions;
    if (reduce) { html.classList.remove('motion'); g.set('.rv,[data-split-hero]', { clearProps: 'all' }); return; }

    /* ---------- Cortina: el isotipo se arma y la hoja se levanta ---------- */
    const intro = $('.intro');
    const tl = g.timeline({ defaults: { ease: EASE } });
    const seen = html.classList.contains('seen');
    if (intro && !seen) {
      try { sessionStorage.setItem('eui-intro', '1'); } catch (e) {}
      const cells = $$('.intro-iso .cel:not(.bi)'), bi = $('.intro-iso .bi'), mark = $('.intro-mark');
      // 1. Trazo: el contorno de cada casilla se dibuja en orden de lectura, con solapamiento para que fluya
      tl.to(cells, { strokeDashoffset: 0, duration: .55, ease: 'power2.inOut', stagger: .045 }, .15)
      // 2. Relleno: entra poco antes de que termine cada trazo y el contorno se disuelve
        .to(cells, { fillOpacity: 1, strokeWidth: 0, duration: .4, ease: 'power1.out', stagger: .045 }, .45)
      // 3. Bi: se traza, cae a su sitio desde más grande y se enciende con un destello
        .to(bi, { strokeDashoffset: 0, duration: .45, ease: 'power2.inOut' }, '-=.35')
        .fromTo(bi, { scale: 1.7, transformOrigin: '50% 50%' }, { scale: 1, fillOpacity: 1, strokeWidth: 0, duration: .9, ease: 'expo.out' }, '-=.2')
        .fromTo(bi, { filter: 'drop-shadow(0 0 0px rgba(242,154,107,0))' },
          { filter: 'drop-shadow(0 0 9px rgba(242,154,107,.95))', duration: .35, ease: 'power2.out', yoyo: true, repeat: 1 }, '<')
      // 4. El nombre se asienta mientras Bi brilla
        .fromTo(mark, { opacity: 0, letterSpacing: '.9em', y: 8 }, { opacity: 1, letterSpacing: '.42em', y: 0, duration: .9, ease: 'expo.out' }, '<.05')
      // 5. La hoja se levanta: el isotipo sube y se desvanece con la cortina
        .to('.intro-iso, .intro-mark', { y: -40, opacity: 0, duration: .65, ease: 'power3.in', stagger: .04 }, '+=.05')
        .to(intro, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'expo.inOut' }, '<.15')
        .set(intro, { display: 'none' });
      // Salvavidas: pase lo que pase, la cortina no se queda encima
      setTimeout(() => { if (intro.style.display !== 'none') g.set(intro, { display: 'none' }); }, 6500);
    } else if (intro) g.set(intro, { display: 'none' });
    const start = intro && !seen ? '-=.6' : 0;

    /* ---------- Hero 3D ---------- */
    const floor = $('.floor'), world = $('.world'), copy = $('.hero-copy');
    if (floor) g.set(floor, { xPercent: -50, rotationX: 60, transformOrigin: '50% 100%' });
    tl.addLabel('hero', start);
    $$('.top-row > *').length && tl.from('header.top', { yPercent: -160, duration: 1 }, 'hero');
    if (floor) tl.from(floor, { rotationX: 86, opacity: 0, duration: 1.8, ease: 'expo.out' }, 'hero');
    const heroTitle = $('[data-split-hero]');
    if (heroTitle && SplitText) {
      const split = SplitText.create(heroTitle, { type: 'chars', mask: 'chars' });
      g.set(heroTitle, { opacity: 1 });
      tl.from(split.chars, { yPercent: 115, duration: 1.3, stagger: .05 }, 'hero+=.1');
    } else if (heroTitle) tl.to(heroTitle, { opacity: 1, duration: .8 }, 'hero');
    if (ScrambleTextPlugin) $$('.hero-meta span').forEach((el, i) => {
      const html0 = el.innerHTML;
      tl.to(el, { duration: .9, scrambleText: { text: el.textContent, chars: '01·/#ØBIUX', speed: .6 }, onComplete: () => { el.innerHTML = html0; } }, `hero+=${.3 + i * .08}`);
    });
    tl.fromTo('.hero-copy .rv', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.1, stagger: .1 }, 'hero+=.5');
    const floats = $$('.float');
    tl.from(floats, { z: -900, y: 120, opacity: 0, duration: 1.8, stagger: .12, ease: 'expo.out' }, 'hero+=.2');
    // Flotan con suavidad, cada una a su ritmo
    floats.forEach((f, i) => g.to($('img', f), { y: i % 2 ? 10 : -10, rotation: i % 2 ? .6 : -.6, duration: 3 + i * .6, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * .3 }));

    // La separación entre celdas respira: se abre y se cierra con suavidad (solo mientras el hero se ve)
    const live = floor && window.ElementUI?.Grid?.get(floor);
    if (live?.set) {
      const gs = { gap: 3 };
      const breathe = g.to(gs, { gap: 9, duration: 4.2, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.6,
        onUpdate: () => live.set({ gap: gs.gap, radius: 8 + gs.gap * .5 }) });
      ScrollTrigger.create({ trigger: '.hero3d', start: 'top bottom', end: 'bottom top', onToggle: s => s.isActive ? breathe.resume() : breathe.pause() });
      ctx.add(() => () => { breathe.kill(); live.set({ gap: 3, radius: 10 }); });
    }

    // Cámara: el punto de vista sigue al cursor (parallax real por profundidad)
    if (world && fine) {
      const rx = g.quickTo(world, 'rotationX', { duration: 1.2, ease: 'power3' }), ry = g.quickTo(world, 'rotationY', { duration: 1.2, ease: 'power3' });
      const cx = g.quickTo(copy, 'x', { duration: 1.2, ease: 'power3' }), cy = g.quickTo(copy, 'y', { duration: 1.2, ease: 'power3' });
      const move = e => {
        const mx = e.clientX / innerWidth - .5, my = e.clientY / innerHeight - .5;
        ry(mx * 7); rx(-my * 4); cx(mx * -14); cy(my * -8);
      };
      addEventListener('pointermove', move, { passive: true });
      ctx.add(() => () => removeEventListener('pointermove', move));
    }

    // Scroll: atravesamos la escena y el suelo se levanta hasta quedar frente al usuario
    const hero = $('.hero3d');
    // Recorrido fijado con profundidad: solo con ratón y pantalla ancha. En táctil, las láminas viajan hacia
    // la cámara (z cerca de la perspectiva) y Safari en iOS las pinta enormes por encima de la página.
    if (hero && floor && wide && fine) {
      const st = g.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=150%', scrub: 1, pin: true, anticipatePin: 1 } });
      st.to(copy, { yPercent: -18, scale: .9, opacity: 0, filter: 'blur(10px)', ease: 'power2.in', duration: .35 }, 0)
        .to('.scroll-hint', { opacity: 0, duration: .1 }, 0)
        .fromTo(floats, { z: 0, opacity: 1 }, { z: 1100, opacity: 0, ease: 'power2.in', duration: .45, stagger: .03, immediateRender: false }, 0)
        .fromTo(floor, { rotationX: 60, scale: 1 }, { rotationX: 34, scale: 1.15, ease: 'power2.inOut', duration: .65, immediateRender: false }, .3)
        .to('.hero-reveal', { autoAlpha: 1, y: 0, duration: .15 }, .85)
        .from('.hero-reveal', { y: 30, duration: .15 }, .85);
    }

    /* ---------- Cinta: velocidad y sentido según el scroll ---------- */
    const loops = $$('.ribbon-row').map(row => {
      const track = $('.ribbon-track', row), dir = +row.dataset.dir || 1;
      track.innerHTML += track.innerHTML;
      const tw = dir > 0 ? g.fromTo(track, { xPercent: 0 }, { xPercent: -50, duration: 42, ease: 'none', repeat: -1 })
                         : g.fromTo(track, { xPercent: -50 }, { xPercent: 0, duration: 36, ease: 'none', repeat: -1 });
      return { tw, items: $$('span, img', track) };
    });
    if (loops.length) {
      const skews = loops.map(l => g.quickTo(l.items, 'skewX', { duration: .5, ease: 'power3' }));
      let flip = 1, t = 0;
      ScrollTrigger.create({
        trigger: '.ribbon', start: 'top bottom', end: 'bottom top',
        onUpdate: s => {
          const v = s.getVelocity();
          if (Math.abs(v) > 40) flip = v > 0 ? 1 : -1;
          loops.forEach(l => {
            g.to(l.tw, { timeScale: flip * (1 + Math.min(Math.abs(v) / 240, 8)), duration: .2, overwrite: true });
            g.to(l.tw, { timeScale: flip, duration: 1.4, delay: .2, ease: 'power2.out' });
          });
          skews.forEach(k => k(clamp(-12, 12, -v / 150)));
          clearTimeout(t); t = setTimeout(() => skews.forEach(k => k(0)), 150);
        }
      });
      g.from('.ribbon-track img', { scale: 0, duration: 1, ease: 'back.out(2)', stagger: .05, scrollTrigger: { trigger: '.ribbon', start: 'top 85%' } });
    }

    /* ---------- Sala de componentes: rail horizontal con profundidad ---------- */
    const rail = $('#rail'), panels = rail ? $$('.panel', rail) : [], dots = $$('#rail-progress i');
    // Profundidad: cada lámina gira según su distancia al centro. Cada una lleva su propia perspectiva
    // (sin preserve-3d en el carril), y la del centro queda plana: así el cursor llega bien a su iframe.
    const depth = () => {
      const vw = innerWidth; let best = 0, bestD = 1e9;
      panels.forEach((p, i) => {
        const r = p.getBoundingClientRect(), raw = (r.left + r.width / 2 - vw / 2) / vw;
        if (Math.abs(raw) < bestD) { bestD = Math.abs(raw); best = i; }
        const o = Math.sign(raw) * Math.max(0, Math.abs(raw) - .05);
        if (!o) { g.set(p, { clearProps: 'transform,opacity' }); return; }
        g.set(p, { rotationY: clamp(-30, 30, o * -40), scale: 1 - Math.min(Math.abs(o), 1) * .16, opacity: 1 - Math.min(Math.abs(o) * .5, .5),
          transformPerspective: 1600, transformOrigin: o > 0 ? '0% 50%' : '100% 50%' });
      });
      dots.forEach((d, i) => d.classList.toggle('on', i === best));
    };
    if (rail && panels.length) {
      if (wide && panels.length > 1) {
        rail.classList.add('pinned');
        // Del centro de la primera lámina al centro de la última
        const center = p => p.offsetLeft + p.offsetWidth / 2 - innerWidth / 2;
        const x0 = () => -center(panels[0]), x1 = () => -center(panels[panels.length - 1]);
        const dist = () => Math.max(1, x0() - x1());
        g.fromTo(rail, { x: x0 }, {
          x: x1, ease: 'none',
          scrollTrigger: {
            trigger: '.showroom', start: 'top top', end: () => '+=' + dist() * 1.1, scrub: .6, pin: true, invalidateOnRefresh: true,
            snap: { snapTo: 1 / (panels.length - 1), inertia: false, duration: { min: .25, max: .7 }, delay: .1, ease: 'power2.inOut' },
            onUpdate: depth, onRefresh: depth
          }
        });
        ctx.add(() => () => rail.classList.remove('pinned'));
      } else {
        rail.addEventListener('scroll', depth, { passive: true });
        ctx.add(() => () => rail.removeEventListener('scroll', depth));
      }
      depth();
      g.from(panels, { y: 80, opacity: 0, duration: 1.2, ease: EASE, stagger: .1, scrollTrigger: { trigger: rail, start: 'top 85%' }, onComplete: depth });
    }

    /* ---------- Titulares: líneas que suben desde su máscara ---------- */
    if (SplitText) $$('[data-split]').forEach(el => {
      const s = SplitText.create(el, { type: 'words,lines', mask: 'lines' });
      g.from(s.lines, { yPercent: 110, duration: 1.2, ease: EASE, stagger: .09, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    $$('.sec-head > p, .show-head > p').forEach(p => g.from(p, { opacity: 0, y: 24, duration: 1, ease: EASE, scrollTrigger: { trigger: p, start: 'top 90%' } }));
    $$('[data-count-pad]').filter(el => !el.closest('[data-split]')).forEach(el => {
      const end = parseInt(el.textContent, 10) || 0, o = { v: 0 };
      g.to(o, { v: end, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => { el.textContent = String(Math.round(o.v)).padStart(2, '0'); } });
    });

    /* ---------- Índice ---------- */
    const rows = $$('.index .row');
    if (rows.length) g.from(rows, { opacity: 0, y: 40, duration: 1, ease: EASE, stagger: .08, scrollTrigger: { trigger: '.index', start: 'top 85%' } });
    $$('.finder').forEach(f => g.from(f, { opacity: 0, y: 20, duration: .9, ease: EASE, scrollTrigger: { trigger: f, start: 'top 90%' } }));

    /* ---------- Efectos: las tarjetas caen en su sitio con perspectiva ---------- */
    const fx = $$('.fx');
    if (fx.length) {
      g.set(fx, { opacity: 0, '--ty': '90px', '--rx0': '18deg' });
      ScrollTrigger.batch(fx, { start: 'top 90%', once: true,
        onEnter: b => g.to(b, { opacity: 1, '--ty': '0px', '--rx0': '0deg', duration: 1.3, ease: EASE, stagger: .1 }) });
    }

    /* ---------- Cómo se usa: la lámina se aleja; los pasos entran ---------- */
    const usoImg = $('.uso-img img');
    if (usoImg) g.fromTo(usoImg, { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.uso', start: 'top bottom', end: 'bottom top', scrub: true } });
    if ($('.uso-img')) g.from('.uso-img', { clipPath: 'inset(18% 12% 18% 12% round 30px)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.uso', start: 'top 75%' } });
    $$('.step').forEach(st => {
      g.timeline({ scrollTrigger: { trigger: st, start: 'top 82%' } })
        .from($('.step-n', st), { yPercent: 70, opacity: 0, duration: 1, ease: EASE })
        .from($$(':scope > :not(.step-n)', st), { y: 26, opacity: 0, duration: 1, ease: EASE, stagger: .07 }, '<.1');
    });

    /* ---------- CTA: la fotografía nocturna con parallax ---------- */
    const ctaImg = $('.cta-bg img');
    if (ctaImg) g.fromTo(ctaImg, { scale: 1.3, yPercent: -6 }, { scale: 1, yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true } });
    const next = $('.cta .ficha-next');
    if (next) {
      g.from(next, { rotationY: -40, rotationX: 12, z: -200, opacity: 0, transformPerspective: 900, duration: 1.6, ease: EASE, scrollTrigger: { trigger: '.cta', start: 'top 65%' } });
      g.to(next, { y: -14, rotation: -1.5, duration: 3.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      g.to($('.ficha-s', next), { opacity: .35, duration: .9, repeat: -1, yoyo: true, ease: 'steps(1)', delay: 1 });
      g.from($$('.cta-txt > :not(h2)'), { y: 28, opacity: 0, duration: 1, ease: EASE, stagger: .08, scrollTrigger: { trigger: '.cta', start: 'top 55%' } });
    }

    /* ---------- Pie: el nombre se abre letra por letra ---------- */
    const mark = $('.foot-mark');
    if (mark && SplitText) {
      const s = SplitText.create($$('span', mark), { type: 'chars', mask: 'chars' });
      g.from(s.chars, { yPercent: 105, ease: 'none', stagger: .04, scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: .6 } });
    }

    /* ---------- Docs ---------- */
    const dh = $('.doc-head h1');
    if (dh && SplitText) {
      const s = SplitText.create(dh, { type: 'chars', mask: 'chars' });
      g.from(s.chars, { yPercent: 110, duration: 1.1, ease: EASE, stagger: .03, delay: .1 });
      g.from('.doc-head p, .doc-head .meta, .play', { y: 30, opacity: 0, duration: 1, ease: EASE, stagger: .08, delay: .3 });
    }
    $$('.doc h2').forEach(h => g.from(h, { y: 24, opacity: 0, duration: .9, ease: EASE, scrollTrigger: { trigger: h, start: 'top 90%' } }));

    /* ---------- Botones magnéticos (solo con ratón) ---------- */
    if (fine) $$('.mag').forEach(b => {
      const x = g.quickTo(b, 'x', { duration: .5, ease: 'power3' }), y = g.quickTo(b, 'y', { duration: .5, ease: 'power3' });
      const move = e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .2); y((e.clientY - r.top - r.height / 2) * .35); };
      const leave = () => { x(0); y(0); };
      b.addEventListener('pointermove', move); b.addEventListener('pointerleave', leave);
      ctx.add(() => () => { b.removeEventListener('pointermove', move); b.removeEventListener('pointerleave', leave); });
    });
  });

  // Último salvavidas, fuera de todo: la cortina nunca se queda más de 7 s
  setTimeout(() => { const i = $('.intro'); if (i && getComputedStyle(i).display !== 'none') i.style.display = 'none'; }, 7000);

  // Las fuentes, imágenes e iframes cambian alturas: recalcula los disparadores
  document.fonts?.ready.then(() => ScrollTrigger?.refresh());
  addEventListener('load', () => ScrollTrigger?.refresh());
})();
