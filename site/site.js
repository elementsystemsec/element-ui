/* ELEMENT UI · sitio del catálogo: tema, copiar, búsqueda ⌘K, galería y menú lateral desde site/registry.js */
(() => {
  'use strict';
  const R = window.EUI || { components: [], version: '' };
  const html = document.documentElement;
  const base = document.body.dataset.base || '';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  /* ---------- Menú en pantallas angostas: la navegación de la barra se abre desde un botón ---------- */
  (() => {
    const top = $('header.top'), nav = $('header.top .top-nav'), tools = $('header.top .top-tools');
    if (!top || !nav || !tools) return;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'icon-btn menu-btn'; btn.setAttribute('aria-label', 'Abrir el menú');
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mnav');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="l1" d="M4 7h16"/><path class="l2" d="M4 12h16"/><path class="l3" d="M4 17h16"/></svg>';
    const panel = document.createElement('nav');
    panel.className = 'mnav'; panel.id = 'mnav'; panel.setAttribute('aria-label', 'Menú');
    panel.innerHTML = nav.innerHTML;
    tools.appendChild(btn); top.appendChild(panel);
    const set = on => { top.classList.toggle('menu-open', on); btn.setAttribute('aria-expanded', String(on)); btn.setAttribute('aria-label', on ? 'Cerrar el menú' : 'Abrir el menú'); if (on) top.classList.remove('hide'); };
    const close = () => set(false);
    btn.addEventListener('click', e => { e.stopPropagation(); set(!top.classList.contains('menu-open')); });
    panel.addEventListener('click', e => { if (e.target.closest('a')) close(); });
    document.addEventListener('click', e => { if (!top.contains(e.target)) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    addEventListener('resize', () => { if (innerWidth > 1100) close(); });
  })();
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const kb = n => (n / 1024).toFixed(1).replace('.0', '') + ' kB';
  const pad = n => String(n).padStart(2, '0');
  // Pantallas táctiles: sin vistas previas en vivo (cada iframe es una página entera y en iPhone/iPad
  // agotan la memoria de Safari, que recarga la pestaña). Se muestran capturas y se abre el ejemplo al tocar.
  const lite = matchMedia('(hover: none), (pointer: coarse)').matches;
  if (lite) html.classList.add('lite');
  // Contacto de ELEMENT SYSTEMS para proyectos a medida (lámina final de la sala de componentes)
  const CONTACT = {
    whatsapp: 'https://wa.me/593996089704?text=' + encodeURIComponent('Hola, vi Element UI y me gustaría algo así (o algo nuevo) para mi proyecto.'),
    mail: 'mailto:contacto@elementsystems.org?subject=' + encodeURIComponent('Proyecto a medida desde Element UI'),
    web: 'https://elementsystems.org/'
  };
  // Símbolo de la ficha: el de components.json o las dos primeras letras del nombre
  const sym = c => c.symbol || (c.name || c.id).replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, '').slice(0, 2).replace(/^./, m => m.toUpperCase());

  /* ---------- Tema ---------- */
  const syncFrames = () => $$('iframe').forEach(f => { try { f.contentWindow.postMessage({ euiTheme: html.dataset.theme }, '*'); } catch (e) {} });
  function setTheme(t, save) {
    html.dataset.theme = t;
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = t === 'dark' ? '#0b0b18' : '#f4f3f6';
    const b = $('#theme'); if (b) b.setAttribute('aria-pressed', String(t === 'dark'));
    if (save) try { localStorage.setItem('eui-theme', t); } catch (e) {}
    syncFrames();
  }
  setTheme(html.dataset.theme === 'dark' ? 'dark' : 'light');
  $('#theme')?.addEventListener('click', () => setTheme(html.dataset.theme === 'dark' ? 'light' : 'dark', true));
  addEventListener('load', syncFrames);
  document.addEventListener('load', e => { if (e.target.tagName === 'IFRAME') syncFrames(); }, true);

  /* ---------- Rutas CDN ---------- */
  const cdn = R.cdn || '';
  $$('[data-cdn]').forEach(el => { el.innerHTML = el.innerHTML.replaceAll('{{cdn}}', esc(cdn)).replaceAll('{{version}}', esc(R.version)); });
  $$('[data-version]').forEach(el => { el.textContent = 'v' + R.version; });
  $$('[data-count]').forEach(el => { el.textContent = R.components.length; });
  $$('[data-count-pad]').forEach(el => { el.textContent = pad(R.components.length); });
  // GitHub: el repositorio de la librería, el perfil de la cuenta y la carpeta de cada componente
  const ghRepo = `https://github.com/${R.repo || 'elementsystemsec/element-ui'}`;
  const ghProfile = ghRepo.replace(/\/[^/]+$/, '');
  const ghComp = id => `${ghRepo}/tree/main/${R.dir || 'components'}/${id}`;
  $$('[data-gh]').forEach(el => { el.href = ghRepo; });
  $$('[data-gh-profile]').forEach(el => { el.href = ghProfile; });


  /* ---------- Resaltado de código (HTML y JS sencillo) ---------- */
  function hlTag(t) {
    if (t.startsWith('<!--')) return `<span class="c">${esc(t)}</span>`;
    const m = t.match(/^<(\/?)([\w-]+)([\s\S]*?)(\/?)>$/);
    if (!m) return esc(t);
    const attrs = m[3].replace(/([\w:@.-]+)(?:(=)("[^"]*"))?/g, (all, n, eq, v) =>
      `<span class="a">${n}</span>` + (eq ? `=<span class="s">${esc(v)}</span>` : ''));
    return `<span class="t">&lt;${m[1]}${m[2]}</span>${attrs}<span class="t">${m[4]}&gt;</span>`;
  }
  function hlHTML(src) {
    const re = /<!--[\s\S]*?-->|<\/?[a-zA-Z][\w-]*(?:\s+[\w:@.-]+(?:="[^"]*")?)*\s*\/?>/g;
    let out = '', last = 0, m;
    while ((m = re.exec(src))) { out += esc(src.slice(last, m.index)) + hlTag(m[0]); last = re.lastIndex; }
    return out + esc(src.slice(last));
  }
  function hlJS(src) {
    return esc(src)
      .replace(/(\/\/[^\n]*)/g, '<span class="c">$1</span>')
      .replace(/('[^'\n]*')/g, '<span class="s">$1</span>')
      .replace(/\b(const|let|new|return)\b/g, '<span class="t">$1</span>');
  }
  window.EUIcode = { hlHTML, hlJS, esc };
  $$('pre[data-hl]').forEach(pre => { pre.innerHTML = pre.dataset.hl === 'js' ? hlJS(pre.textContent.trim()) : hlHTML(pre.textContent.trim()); });

  /* ---------- Copiar ---------- */
  const ICON_OK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    const sel = b.dataset.copy, src = sel.startsWith('#') || sel.startsWith('.') ? $(sel) : null;
    const text = src ? src.textContent : sel;
    const label = b.innerHTML;
    try { await navigator.clipboard.writeText(text.trim()); b.innerHTML = ICON_OK + 'Copiado'; b.classList.add('done'); }
    catch (err) { b.textContent = 'Selecciona y copia'; }
    setTimeout(() => { b.innerHTML = label; b.classList.remove('done'); }, 1600);
  });

  /* ---------- Sala de componentes (rail) ---------- */
  const rail = $('#rail');
  if (rail) {
    rail.innerHTML = R.components.map((c, i) => `
      <article class="panel">
        <div class="panel-stage">
          ${lite ? `<img class="panel-shot" src="${base}${esc(c.thumb || `assets/thumbs/${c.id}.webp`)}" alt="Vista previa: ${esc(c.name)}" loading="lazy">`
                 : `<iframe src="${base}components/${c.id}/demo.html" loading="lazy" title="Vista previa en vivo: ${esc(c.name)}"></iframe>`}
          <a class="panel-full" href="${base}components/${c.id}/demo.html" target="_blank" rel="noopener">${lite ? 'Ver en vivo ↗' : 'Pantalla completa ↗'}</a>
        </div>
        <div class="panel-info">
          <span class="ficha-mini"><b>${pad(i + 1)}</b>${esc(sym(c))}</span>
          <h3><a href="${base}docs/${c.id}.html">${esc(c.name)}</a></h3>
          <p>${esc(c.description)}</p>
          <div class="meta">${c.size ? `<span class="tag accent" title="CSS + JS comprimidos con gzip">${kb(c.size.gzip)}</span>` : ''}${(c.categories || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          <div class="panel-acts"><a class="btn btn-ghost btn-sm" href="${base}docs/${c.id}.html">Abrir y ajustar<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
          <a class="panel-gh" href="${ghComp(c.id)}" target="_blank" rel="noopener">Código en GitHub ↗</a></div>
        </div>
      </article>`).join('') + `
      <article class="panel panel-hire">
        <div class="panel-stage hire-stage">
          <img src="${base}assets/photos/arquitectura.webp" alt="" loading="lazy">
          <div class="hire-table" aria-hidden="true">
            <span class="hf"><b>01</b><i>Ia</i><small>Inteligencia artificial</small></span>
            <span class="hf"><b>02</b><i>Pw</i><small>Plataformas web</small></span>
            <span class="hf"><b>06</b><i>Au</i><small>Automatización</small></span>
            <span class="hf hf-you"><b>??</b><i>Tú</i><small>Tu próximo proyecto</small></span>
          </div>
        </div>
        <div class="panel-info">
          <span class="ficha-mini"><b>Es</b>✦</span>
          <h3>¿Te gusta? Lo hacemos <em>a tu medida.</em></h3>
          <p>Sitios, productos y componentes con movimiento, diseñados para tu marca por ELEMENT SYSTEMS. Hablas directo con quien lo construye.</p>
          <div class="hire-acts">
            <a class="btn btn-primary btn-sm" href="${CONTACT.whatsapp}" target="_blank" rel="noopener">Escríbenos por WhatsApp<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg></a>
            <a class="btn btn-ghost btn-sm" href="${CONTACT.mail}">Correo<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
          </div>
          <a class="hire-web" href="${CONTACT.web}" target="_blank" rel="noopener">elementsystems.org ↗</a>
        </div>
      </article>`;
    const prog = $('#rail-progress');
    if (prog) prog.innerHTML = '<i></i>'.repeat(R.components.length + 1);
  }

  /* ---------- Índice con filtro y vista previa al cursor ---------- */
  const index = $('#index');
  if (index) {
    index.innerHTML = R.components.map((c, i) => `
      <li class="row" data-cats="${esc((c.categories || []).join('|'))}" data-text="${esc([c.name, c.id, c.description, ...(c.tags || [])].join(' ').toLowerCase())}" data-thumb="${base}${esc(c.thumb || `assets/thumbs/${c.id}.webp`)}">
        <a href="${base}docs/${c.id}.html">
          <span class="row-n">${pad(i + 1)}</span><span class="row-s">${esc(sym(c))}</span>
          <span class="row-name">${esc(c.name)}</span>
          <span class="row-desc">${esc(c.description)}</span>
          <span class="row-tags">${(c.categories || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</span>
          <span class="row-kb">${c.size ? kb(c.size.gzip) : ''}</span>
          <span class="row-arrow" aria-hidden="true">→</span>
        </a>
      </li>`).join('');
    const cats = ['Todos', ...new Set(R.components.flatMap(c => c.categories || []))];
    const chips = $('#chips'), input = $('#filter'), empty = $('.empty', index.parentNode);
    chips.innerHTML = cats.map((c, i) => `<button class="chip" type="button" aria-pressed="${i === 0}">${esc(c)}</button>`).join('');
    let cat = 'Todos';
    const apply = () => {
      const q = (input.value || '').trim().toLowerCase();
      let shown = 0;
      $$('.row', index).forEach(r => {
        const ok = (cat === 'Todos' || r.dataset.cats.split('|').includes(cat)) && (!q || r.dataset.text.includes(q));
        r.hidden = !ok; if (ok) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    };
    input.addEventListener('input', apply);
    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', chips).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      cat = b.textContent; apply();
    });

    // Vista previa que sigue al cursor (solo con ratón)
    const peek = $('.peek'), pimg = peek && $('img', peek);
    if (peek && matchMedia('(pointer: fine)').matches) {
      let tx = 0, ty = 0, x = 0, y = 0, raf = 0, on = false;
      const loop = () => { x += (tx - x) * .16; y += (ty - y) * .16; peek.style.transform = `translate3d(${x}px,${y}px,0) rotate(${(tx - x) * .04}deg)`; raf = on || Math.abs(tx - x) > .5 ? requestAnimationFrame(loop) : 0; };
      index.addEventListener('pointermove', e => { tx = e.clientX + 24; ty = e.clientY - 90; if (!raf) raf = requestAnimationFrame(loop); });
      index.addEventListener('pointerover', e => {
        const r = e.target.closest('.row'); if (!r) return;
        if (pimg.getAttribute('src') !== r.dataset.thumb) pimg.src = r.dataset.thumb;
        on = true; peek.classList.add('on');
      });
      index.addEventListener('pointerleave', () => { on = false; peek.classList.remove('on'); });
      pimg.addEventListener('error', () => peek.classList.add('missing'));
      pimg.addEventListener('load', () => peek.classList.remove('missing'));
    }
  }

  /* ---------- Efectos: ejemplos agrupados por uso, con variantes por componente ---------- */
  // [grupo, título, ancho completo, [[variante, componente, página, descripción], …]]
  const FX = [
    ['hero', 'Hero', false, [
      ['Grilla', 'grid', 'hero.html', 'La grilla muestra tus proyectos detrás del titular.'],
      ['Olas', 'waves', 'hero-olas.html', 'El agua sube bajo el titular y sostiene las cifras.'],
      ['Preguntas', 'grid', 'preguntas.html', 'Celdas que responden al cursor con texto.']]],
    ['login', 'Inicio de sesión', false, [
      ['Cubos', 'cubes', 'login.html', 'Formulario a un lado, cubos con fotos al otro.'],
      ['Olas', 'waves', 'login-olas.html', 'Tarjeta sobre la cresta; al entrar, el agua cambia la escena.'],
      ['Grilla', 'grid', 'login-grilla.html', 'Fotos que se abren alrededor sin tapar el formulario.']]],
    ['carga', 'Pantalla de carga', false, [
      ['Olas', 'waves', 'carga-olas.html', 'La casilla se llena con el progreso y el agua inunda al terminar.'],
      ['Cubos', 'cubes', 'loading.html', 'Modo carga con pausa al terminar.']]],
    ['perfil', 'Banner de perfil', false, [
      ['Olas', 'waves', 'perfil-olas.html', 'Olas que caen desde arriba y suben al seguir.'],
      ['Cubos', 'cubes', 'perfil-cubos.html', 'Los proyectos destacados se abren uno tras otro.']]],
    ['transicion', 'Transición entre escenas', true, [
      ['Olas', 'waves', 'transicion-olas.html', 'El agua tapa la pantalla, la escena cambia detrás y el agua se va por arriba o por abajo.']]],
    ['banners', 'Banners', false, [
      ['Olas', 'waves', 'banners-olas.html', 'Web, redes, historia y correo con el mismo lenguaje.'],
      ['Cubos', 'cubes', 'banners-cubos.html', 'Los cuatro formatos con cubos y fotografías.']]],
    ['pie', 'Pie de página', false, [
      ['Cubos', 'cubes', 'footer.html', 'Cada red social es un cubo que enlaza.'],
      ['Olas', 'waves', 'footer-olas.html', 'La cresta separa la página del pie sin una línea recta.']]],
    ['portafolio', 'Portafolio', false, [
      ['Cubos', 'cubes', 'portafolio.html', 'Habilidades, servicios y empresas: cada cubo es un logotipo.']]],
    ['integraciones', 'Integraciones', false, [
      ['Cubos', 'cubes', 'integraciones.html', 'Cinco cubos grandes con logotipos que se abren como un carrusel.']]]
  ];
  const bento = $('#bento');
  const shot = page => `examples/thumbs/${page.replace(/\.html$/, '')}.webp`;
  if (bento) {
    const ficha = id => { const i = R.components.findIndex(c => c.id === id), c = R.components[i]; return c ? `<b>${pad(i + 1)}</b>${esc(sym(c))}` : ''; };
    bento.innerHTML = FX.map(([g, title, wide, vs]) => {
      const [, comp, page, desc] = vs[0], href = `examples/${page}`;
      return `<article class="fx tilt${wide ? ' fx-wide' : ''}" data-group="${g}">
        <a class="fx-frame" href="${href}" aria-label="Abrir ejemplo: ${esc(title)}">${lite
          ? `<img class="fx-shot" src="${base}${shot(page)}" alt="" loading="lazy">`
          : `<iframe data-src="${href}" title="Ejemplo: ${esc(title)}" tabindex="-1" loading="lazy"></iframe>`}</a>
        <div class="fx-info"><span class="ficha-mini">${ficha(comp)}</span>
          <div><h3><a href="${href}">${esc(title)}</a></h3><p>${esc(desc)}</p></div>
          ${vs.length > 1 ? `<div class="fx-vars" role="group" aria-label="Variantes de ${esc(title)}">${vs.map(([n], k) =>
            `<button type="button" data-k="${k}" aria-pressed="${k === 0}">${esc(n)}</button>`).join('')}</div>` : `<span class="fx-one">${esc(vs[0][0])}</span>`}
        </div></article>`;
    }).join('');
    // Cambiar de variante: misma tarjeta, otro ejemplo
    bento.addEventListener('click', e => {
      const b = e.target.closest('.fx-vars button'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
      const card = b.closest('.fx'), [, , , vs] = FX.find(x => x[0] === card.dataset.group), [, comp, page, desc] = vs[+b.dataset.k];
      const href = `examples/${page}`, frame = $('.fx-frame', card), ifr = $('iframe', frame), img = $('img', frame);
      $$('.fx-vars button', card).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      frame.href = href; $('h3 a', card).href = href; $('.fx-info p', card).textContent = desc; $('.ficha-mini', card).innerHTML = ficha(comp);
      frame.classList.add('swapping');
      const done = () => frame.classList.remove('swapping');
      if (img) { img.addEventListener('load', done, { once: true }); img.src = base + shot(page); setTimeout(done, 1200); }
      else {
        ifr.addEventListener('load', () => setTimeout(done, 120), { once: true }); setTimeout(done, 1600);
        ifr.dataset.src = href; if (ifr.src) ifr.src = base + href;
      }
    });
  }

  /* ---------- Efectos: iframes escalados que se cargan al acercarse ---------- */
  const frames = $$('.fx-frame').filter(f => $('iframe', f));
  if (frames.length) {
    // Cada ejemplo se pinta a 1440×900 (escritorio real) y se escala para cubrir la tarjeta, centrado
    const W = 1440, H = 900;
    const fit = f => {
      const w = f.clientWidth, h = f.clientHeight, s = Math.max(w / W, h / H), ifr = $('iframe', f);
      ifr.style.height = `${H}px`;
      ifr.style.transform = `translate(${(w - W * s) / 2}px, ${(h - H * s) / 2}px) scale(${s})`;
    };
    const ro = new ResizeObserver(es => es.forEach(e => fit(e.target)));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const ifr = $('iframe', e.target); if (!ifr.src) ifr.src = base + ifr.dataset.src;
      io.unobserve(e.target);
    }), { rootMargin: '300px' });
    frames.forEach(f => { ro.observe(f); io.observe(f); });
  }

  /* ---------- Inclinación 3D con reflejo (tarjetas .tilt) ---------- */
  if (matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $$('.tilt').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', `${(.5 - py) * 9}deg`); el.style.setProperty('--ry', `${(px - .5) * 12}deg`);
        el.style.setProperty('--gx', `${px * 100}%`); el.style.setProperty('--gy', `${py * 100}%`);
        el.classList.add('tilting');
      });
      el.addEventListener('pointerleave', () => { el.classList.remove('tilting'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- Menú lateral de docs ---------- */
  const side = $('#side');
  if (side) {
    const here = document.body.dataset.page;
    side.innerHTML = `<h4>Empezar</h4><a href="${base}index.html#uso">Instalación</a><a href="${base}index.html#componentes">Todos los ${R.items || 'componentes'}</a>
      <h4>Componentes</h4>` + R.components.map((c, i) =>
      `<a href="${base}docs/${c.id}.html"${c.id === here ? ' aria-current="page"' : ''}><span><span class="side-n">${pad(i + 1)}</span>${esc(c.name)}</span>${c.status === 'experimental' ? '<span class="tag">beta</span>' : ''}</a>`).join('');
    const c = R.components.find(x => x.id === here), meta = $('#doc-meta');
    if (c && meta) meta.innerHTML = [
      c.size ? `<span class="tag accent" title="CSS + JS comprimidos con gzip">${kb(c.size.gzip)} gzip</span>` : '',
      `<span class="tag">${esc(c.api)}</span>`, `<span class="tag">desde v${esc(c.since)}</span>`,
      `<span class="tag">${c.status === 'stable' ? 'estable' : 'experimental'}</span>`, '<span class="tag">0 dependencias</span>',
      `<a class="tag tag-link" href="${ghComp(c.id)}" target="_blank" rel="noopener">Código en GitHub ↗</a>`
    ].join('');
  }

  /* ---------- Paleta ⌘K ---------- */
  const pal = document.createElement('div');
  pal.className = 'palette'; pal.setAttribute('role', 'dialog'); pal.setAttribute('aria-modal', 'true'); pal.setAttribute('aria-label', `Buscar ${R.items || 'componentes'}`);
  pal.innerHTML = `<div class="palette-box"><div class="palette-in"><input type="search" placeholder="Buscar componentes, avatares o páginas…" aria-label="Buscar"><button type="button" class="palette-x" aria-label="Cerrar la búsqueda">✕</button></div><ul class="palette-list" role="listbox"></ul></div>`;
  document.body.append(pal);
  const pin = $('input', pal), plist = $('ul', pal);
  let sel = 0, results = [];
  const renderPal = () => {
    const q = pin.value.trim().toLowerCase();
    // Además de los componentes, las páginas del sitio: así se llega a los avatares, la instalación o la documentación
    const PAGES = [
      { name: 'Avatares', description: 'Bismuto, Xenón, Mercurio, ASCII y Grafito', href: base + 'avatars/index.html', tags: ['avatar', 'avatares', 'ia', 'asistente'] },
      { name: 'Bismuto', description: 'Avatar: teseracto que escucha, habla y sigue la música', href: base + 'avatars/index.html', tags: ['avatar', 'musica', 'voz'] },
      { name: 'Xenón', description: 'Avatar: orbe de cubos que crea agentes', href: base + 'avatars/xenon.html', tags: ['avatar', 'agentes'] },
      { name: 'Mercurio', description: 'Avatar: metal líquido con gotas', href: base + 'avatars/mercurio.html', tags: ['avatar', 'metal'] },
      { name: 'ASCII', description: 'Avatar: matriz de módulos de píxel', href: base + 'avatars/ascii.html', tags: ['avatar', 'pixel', 'terminal'] },
      { name: 'Grafito', description: 'Avatar: línea de crayón que apunta y guía', href: base + 'avatars/grafito.html', tags: ['avatar', 'flecha', 'tutorial'] },
      { name: 'Instalación', description: 'Cómo agregar Element UI a tu página', href: base + 'index.html#uso', tags: ['instalar', 'cdn', 'uso', 'empezar'] }
    ];
    const all = [...R.components.map(c => ({ ...c, href: `${base}docs/${c.id}.html` })), ...PAGES];
    results = all.filter(c => !q || [c.name, c.id, c.description, ...(c.tags || []), ...(c.categories || [])].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q.normalize('NFD').replace(/[\u0300-\u036f]/g, '')));
    sel = Math.min(sel, Math.max(0, results.length - 1));
    plist.innerHTML = results.length ? results.map((c, i) => `<li><a role="option" href="${c.href}" aria-selected="${i === sel}"><b>${esc(c.name)}</b><span>${esc(c.description)}</span></a></li>`).join('')
      : '<li class="none">Sin resultados. Prueba con «avatar», «fondo» o «cursor».</li>';
  };
  const openPal = () => { pal.classList.add('open'); html.classList.add('scroll-lock'); pin.value = ''; sel = 0; renderPal(); pin.focus(); };
  const closePal = () => { pal.classList.remove('open'); html.classList.remove('scroll-lock'); };
  $$('[data-open-search]').forEach(b => b.addEventListener('click', openPal));
  pal.addEventListener('click', e => { if (e.target === pal || e.target.closest('.palette-x')) closePal(); });
  pin.addEventListener('input', () => { sel = 0; renderPal(); });
  pin.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % Math.max(1, results.length); renderPal(); }
    if (e.key === 'Enter' && results[sel]) location.href = results[sel].href;
  });
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.classList.contains('open') ? closePal() : openPal(); }
    else if (e.key === 'Escape') closePal();
    else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { const f = $('#filter'); if (f) { e.preventDefault(); f.focus(); } }
  });
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) $$('.k-mod').forEach(k => { k.textContent = 'Ctrl K'; });
})();
