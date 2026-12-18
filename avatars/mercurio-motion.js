/* ELEMENT AVATARS · movimiento de la portada de Mercurio con GSAP (el mismo lenguaje que las de Bismuto y Xenón).
 * - Entrada: Mercurio sale del centro mientras sube el título.
 * - Scroll: el avatar baja al centro y crece; al dejar la escena se encoge y sube a la isla.
 * - Cada paso: la palabra gigante de detrás se reescribe (ScrambleText).
 * - Golpes de la música y salpicones: la palabra late apenas.
 * Sin GSAP o con menos movimiento, mercurio-scene.js mantiene la escena funcionando quieta. */
(() => {
  'use strict';
  const g = window.gsap, AV = window.AV;
  if (!g || !window.EUImotion || !AV || !AV.mercurio) return;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const avatar = AV.avatar, scene = $('#escena'), wrap = $('#av-orb-wrap'), word = $('#av-word'), hero = $('.av-hero', scene);
  const EASE = 'expo.out';

  g.matchMedia().add({ all: 'all', reduce: '(prefers-reduced-motion: reduce)' }, ctx => {
    if (ctx.conditions.reduce) return;
    scene.classList.add('gsap');
    ctx.add(() => () => scene.classList.remove('gsap'));

    /* ---------- Entrada: Mercurio sale del centro ---------- */
    avatar.appear();
    g.timeline({ defaults: { ease: EASE } })
      .from(wrap, { opacity: 0, duration: 1.2, ease: 'power2.out' }, 0)
      .from('.av-in', { y: 28, opacity: 0, duration: 1.1, stagger: .09 }, .55);

    /* ---------- De la portada a la escena ---------- */
    const wide = matchMedia('(min-width: 901px)').matches;
    g.fromTo(wrap, wide ? { y: 0, yPercent: -15, scale: .7 } : { y: 0, yPercent: 0, scale: .82 }, { y: 0, yPercent: 0, scale: 1, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 40%', scrub: .8 } });
    g.to($('.wrap', hero), { yPercent: -18, opacity: 0, filter: 'blur(8px)', ease: 'power1.in',
      scrollTrigger: { trigger: hero, start: '35% top', end: 'bottom 45%', scrub: true } });

    /* ---------- Al dejar la escena: Mercurio se encoge y sube hacia la isla ---------- */
    const orb = $('#av-orb'), zone = $('.av-dock-zone', scene);
    if (zone && orb) {
      const hdr = document.querySelector('header.top');
      const islandY = () => { if (hdr) { const r = hdr.getBoundingClientRect(); return Math.max(10, r.top) + r.height + 28; } return 112; };
      g.timeline({ scrollTrigger: { trigger: zone, start: 'top bottom', end: 'top 30%', scrub: .6, invalidateOnRefresh: true } })
        .to(orb, { y: () => { const r = wrap.getBoundingClientRect(); return (islandY() - (r.top + r.height / 2)) / (r.height / orb.offsetHeight || 1); },
          scale: .07, ease: 'power2.in', duration: 1 }, 0)
        .to(orb, { opacity: 0, duration: .25, ease: 'none' }, .75);
    }

    /* ---------- La palabra de detrás se reescribe con cada paso ---------- */
    const rewrite = text => {
      if (!word || !text || word.dataset.text === text) return;
      word.dataset.text = text;
      g.to(word, { duration: .9, ease: 'none', overwrite: true, scrambleText: { text, chars: 'MERCURIO·Hg', speed: .5, revealDelay: .15 } });
      g.fromTo(word, { opacity: .2, y: 30 }, { opacity: 1, y: 0, duration: 1.1, ease: EASE });
    };
    const onStep = e => rewrite(e.detail.word);
    document.addEventListener('av:step', onStep);
    document.addEventListener('av:word', onStep);
    ctx.add(() => () => { document.removeEventListener('av:step', onStep); document.removeEventListener('av:word', onStep); });
    if (AV.step) rewrite(AV.step.dataset.word);

    /* ---------- Cada golpe o salpicón: la palabra late apenas ---------- */
    const offBeat = avatar.on('beat', ({ strength }) => { if (strength > .5) g.fromTo(word, { scale: 1 + strength * .02 }, { scale: 1, duration: .5, ease: 'power2.out', overwrite: 'auto' }); });
    const offTap = avatar.on('tap', () => g.fromTo(word, { scale: 1.03 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.5)', overwrite: 'auto' }));
    ctx.add(() => () => { offBeat(); offTap(); });

    /* ---------- Las notas entran desde abajo ---------- */
    $$('.av-note', scene).forEach(n => g.from(n.children, { y: 34, opacity: 0, duration: 1, ease: EASE, stagger: .07,
      scrollTrigger: { trigger: n, start: 'top 78%', toggleActions: 'play none none reverse' } }));
    if (!wide) $$('.av-note', scene).forEach(n => g.to(n, { opacity: 0, ease: 'none',
      scrollTrigger: { trigger: n.closest('.av-step'), start: 'bottom 96%', end: 'bottom 72%', scrub: true } }));

    const rail = $$('.av-rail li', scene);
    if (rail.length) g.from(rail, { x: 24, opacity: 0, duration: .8, ease: EASE, stagger: .05,
      scrollTrigger: { trigger: '#reposo', start: 'top 60%', toggleActions: 'play none none reverse' } });
  });
})();
