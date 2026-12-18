/* ELEMENT AVATARS · movimiento de la portada con GSAP, atado a Bismuto.
 * - Entrada: el teseracto crece desde el núcleo (la escala del avatar) mientras sube el título.
 * - Scroll: el avatar baja al centro y crece; la velocidad del scroll acelera su giro.
 * - Cada estado: la palabra gigante de detrás se reescribe (ScrambleText).
 * - Pregúntale: el vidrio empañado entra y la respuesta aparece palabra a palabra (lo maneja avatars.js).
 * - Color: al elegir un tinte, el avatar da un pulso y la palabra de detrás toma ese color.
 * - Música: cada golpe («beat») hace latir un poco la palabra de detrás. El avatar reacciona solo, con sus piezas
 *   (sensibilidad «Enérgico», la misma del reproductor); GSAP no lo escala para no tapar esa reacción.
 * Sin GSAP o con menos movimiento, avatars.js mantiene la escena funcionando quieta. */
(() => {
  'use strict';
  const g = window.gsap, html = document.documentElement, AV = window.AV;
  if (!g || !window.EUImotion || !AV) return;
  const { ScrollTrigger } = window;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const avatar = AV.avatar, scene = $('#escena'), wrap = $('#av-orb-wrap'), word = $('#av-word'), hero = $('.av-hero', scene);
  const EASE = 'expo.out';

  g.matchMedia().add({ all: 'all', reduce: '(prefers-reduced-motion: reduce)' }, ctx => {
    if (ctx.conditions.reduce) return;
    scene.classList.add('gsap');
    ctx.add(() => () => scene.classList.remove('gsap'));

    // Lo que GSAP le cambia al avatar en cada cuadro: escala (entrada, golpes y tinte) y velocidad (scroll)
    const A = { grow: .2, beat: 0, speed: 1 };
    const apply = () => avatar.update({ scale: A.grow * (1 + A.beat * .06), speed: A.speed });
    apply();

    /* ---------- Entrada ---------- */
    const tl = g.timeline({ defaults: { ease: EASE } });
    tl.to(A, { grow: 1, duration: 2.4, onUpdate: apply }, .1)
      .from(wrap, { opacity: 0, duration: 1.2, ease: 'power2.out' }, 0)
      .from('.av-in', { y: 28, opacity: 0, duration: 1.1, stagger: .09 }, .55);

    /* ---------- De la portada a la escena: el avatar baja al centro y crece; el título se va ---------- */
    const wide = matchMedia('(min-width: 901px)').matches;
    g.fromTo(wrap, wide ? { y: 0, yPercent: -15, scale: .7 } : { y: 0, yPercent: 0, scale: .82 }, { y: 0, yPercent: 0, scale: 1, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 40%', scrub: .8 } });
    g.to($('.wrap', hero), { yPercent: -18, opacity: 0, filter: 'blur(8px)', ease: 'power1.in',
      scrollTrigger: { trigger: hero, start: '35% top', end: 'bottom 45%', scrub: true } });

    /* ---------- Al dejar la escena: Bismuto se encoge y sube hacia la isla (arriba al centro) ---------- */
    const orb = $('#av-orb'), zone = $('.av-dock-zone', scene);
    if (zone && orb) {
      const hdr = document.querySelector('header.top');
      const islandY = () => {
        if (hdr) { const r = hdr.getBoundingClientRect(); return Math.max(10, r.top) + r.height + 28; }   // centro de la isla, bajo la barra
        return 112;
      };
      g.timeline({ scrollTrigger: { trigger: zone, start: 'top bottom', end: 'top 30%', scrub: .6, invalidateOnRefresh: true } })
        .to(orb, { y: () => { const r = wrap.getBoundingClientRect(); return (islandY() - (r.top + r.height / 2)) / (r.height / orb.offsetHeight || 1); },
          scale: .07, ease: 'power2.in', duration: 1 }, 0)
        .to(orb, { opacity: 0, duration: .25, ease: 'none' }, .75);
    }

    /* ---------- La velocidad del scroll acelera el giro ---------- */
    const relax = () => g.to(A, { speed: 1, duration: 1.2, ease: 'power2.out', onUpdate: apply, overwrite: 'auto' });
    let calm = 0;
    ScrollTrigger.create({ trigger: scene, start: 'top top', end: 'bottom bottom', onUpdate: s => {
      const v = Math.min(3.2, 1 + Math.abs(s.getVelocity()) / 900);
      if (v > A.speed) { A.speed = v; apply(); }
      clearTimeout(calm); calm = setTimeout(relax, 90);
    } });

    /* ---------- La palabra de detrás se reescribe con cada estado ---------- */
    const rewrite = text => {
      if (!word || word.dataset.text === text) return;
      word.dataset.text = text;
      g.to(word, { duration: .9, ease: 'none', overwrite: true, scrambleText: { text, chars: 'BISMUTO·01', speed: .5, revealDelay: .15 } });
      g.fromTo(word, { opacity: .2, y: 30 }, { opacity: 1, y: 0, duration: 1.1, ease: EASE });
    };
    document.addEventListener('av:step', e => rewrite(e.detail.word));
    document.addEventListener('av:word', e => rewrite(e.detail.word));
    if (AV.step) rewrite(AV.step.dataset.word);

    /* ---------- Color: el avatar da un pulso y la palabra de detrás se tiñe ---------- */
    const onTint = e => {
      const c = e.detail.tint;
      g.fromTo(A, { beat: 1.4 }, { beat: 0, duration: .9, ease: 'elastic.out(1,.45)', onUpdate: apply, overwrite: 'auto' });
      if (!c) { g.killTweensOf(word, 'color'); g.set(word, { clearProps: 'color' }); return; }
      const h = c.replace('#', ''), rgb = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
      g.to(word, { color: `rgba(${rgb.join(',')},.3)`, duration: .6, ease: 'power2.out' });
    };
    document.addEventListener('av:tint', onTint);
    ctx.add(() => () => document.removeEventListener('av:tint', onTint));

    /* ---------- Golpes: la palabra de detrás late apenas; el avatar responde con sus piezas ---------- */
    const onBeat = ({ strength }) => {
      g.fromTo(word, { scale: 1 + strength * .018 }, { scale: 1, duration: .5, ease: 'power2.out', overwrite: 'auto' });
    };
    avatar.on('beat', onBeat);
    ctx.add(() => () => avatar.off('beat', onBeat));

    /* ---------- Las notas entran desde abajo ---------- */
    $$('.av-note', scene).forEach(n => g.from(n.children, { y: 34, opacity: 0, duration: 1, ease: EASE, stagger: .07,
      scrollTrigger: { trigger: n, start: 'top 78%', toggleActions: 'play none none reverse' } }));

    // En el teléfono la nota se desvanece cuando su paso se va, antes de subir hasta el avatar
    if (!wide) $$('.av-note', scene).forEach(n => g.to(n, { opacity: 0, ease: 'none',
      scrollTrigger: { trigger: n.closest('.av-step'), start: 'bottom 96%', end: 'bottom 72%', scrub: true } }));

    // El riel se enciende una vez que empieza la historia
    const rail = $$('.av-rail li', scene);
    if (rail.length) g.from(rail, { x: 24, opacity: 0, duration: .8, ease: EASE, stagger: .05,
      scrollTrigger: { trigger: '#reposo', start: 'top 60%', toggleActions: 'play none none reverse' } });
  });
})();
