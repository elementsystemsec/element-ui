/* ELEMENT AVATARS · piezas compartidas de los ejemplos de Xenón (no forman parte del componente).
 * Tema, créditos de la barra, estado bajo el avatar, lista de agentes, registro, aprobación y la máquina de
 * escribir que usan los subagentes. Cada ejemplo arma su flujo con ellas: la parte que conectarías a tu IA
 * está marcada en cada página con «AQUÍ VA TU AGENTE». */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const rgb = c => Array.isArray(c) ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : c;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const now = () => new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  /* ---------- tema: el del sitio o el del sistema; dentro de un iframe lo manda el sitio ---------- */
  function themeButton(btn) {
    if (!btn) return;
    btn.addEventListener('click', () => {
      const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      const go = () => { document.documentElement.dataset.theme = t; try { localStorage.setItem('eui-theme', t); } catch (e) {} };
      document.startViewTransition && !reduced ? document.startViewTransition(go) : go();
    });
  }

  /* ---------- créditos de la barra ---------- */
  function credits(avatar, el) {
    if (!el) return;
    const b = $('b', el), u = $('u', el), btn = $('button', el);
    const paint = n => {
      b.textContent = n; u.style.width = n + '%';
      el.classList.toggle('is-low', n > 0 && n <= 15); el.classList.toggle('is-out', avatar.restricted);
    };
    avatar.on('credits', d => paint(d.credits ?? avatar.getCredits()));
    avatar.on('restricted', () => paint(0));
    avatar.on('restored', () => paint(avatar.getCredits()));
    btn?.addEventListener('click', () => avatar.animateCredits(100, 1.4));
    paint(avatar.getCredits());
  }

  /* ---------- el estado escrito debajo de Xenón ---------- */
  const STATE = { idle: 'En reposo', listening: 'Escuchando', thinking: 'Pensando', speaking: 'Hablando', error: 'Algo falló' };
  function stateLine(avatar, el, extra) {
    if (!el) return () => {};
    let override = '';
    const paint = () => {
      let s = avatar.getState(), txt = STATE[s];
      if (avatar.offline) { s = 'offline'; txt = 'Sin conexión'; }
      else if (avatar.restricted) { s = 'error'; txt = 'Sin créditos'; }
      else if (avatar.agents.some(a => a.waiting)) { s = 'waiting'; txt = 'Esperando tu aprobación'; }
      else if (avatar.activity.length) txt = `${avatar.activity.length} subagente${avatar.activity.length > 1 ? 's' : ''} trabajando`;
      else if (avatar.audio && avatar.audio.range === 'musica') txt = 'Siguiendo el audio';
      if (override) txt = override;
      el.dataset.s = s; el.textContent = txt;
    };
    ['state', 'agents', 'restricted', 'restored', 'offline', 'online', 'task-start', 'task', 'approval', 'approval-end', 'work-end', 'audio', 'audio-end'].forEach(n => avatar.on(n, paint));
    paint();
    return t => { override = t || ''; paint(); };
  }

  /* ---------- lista de agentes con su progreso ---------- */
  function agentList(el) {
    const cards = new Map();
    const api = {
      add(agent, { task = '', total = 1 } = {}) {
        if (!agent) return null;
        const li = document.createElement('div');
        li.className = 'agent';
        li.style.setProperty('--c', rgb(agent.color));
        li.innerHTML = '<span class="sw"></span><b></b><span class="n"></span><small></small><div class="bar"><i></i></div>';
        $('b', li).textContent = agent.label;
        el.querySelector('.empty')?.remove();
        el.appendChild(li);
        const card = { el: li, done: 0, total, agent };
        cards.set(agent, card);
        api.set(agent, { task, done: 0, total });
        return card;
      },
      set(agent, { task, done, total, waiting, failed, finished } = {}) {
        const c = cards.get(agent); if (!c) return;
        if (total != null) c.total = total;
        if (done != null) c.done = done;
        if (task != null) $('small', c.el).textContent = task;
        $('.n', c.el).textContent = waiting ? 'espera' : finished ? 'listo' : `${c.done}/${c.total}`;
        c.el.style.setProperty('--p', Math.round(c.done / Math.max(1, c.total) * 100) + '%');
        c.el.classList.toggle('is-waiting', !!waiting);
        c.el.classList.toggle('is-failed', !!failed);
        c.el.classList.toggle('is-done', !!finished);
      },
      has(agent) { return cards.has(agent); },
      step(agent, task) { const c = cards.get(agent); if (c) api.set(agent, { done: c.done + 1, task }); },
      clear(text = 'Sin agentes por ahora.') { cards.clear(); el.innerHTML = `<p class="empty">${text}</p>`; },
    };
    api.clear();
    return api;
  }

  /* ---------- registro de actividad ---------- */
  function log(el) {
    return (text, { agent, kind } = {}) => {
      const li = document.createElement('li');
      if (kind) li.className = kind;
      if (agent) li.style.setProperty('--c', rgb(agent.color));
      li.innerHTML = '<b></b><span></span><time></time>';
      li.querySelector('span').textContent = text;
      li.querySelector('time').textContent = now();
      el.prepend(li);
      while (el.children.length > 40) el.lastChild.remove();
    };
  }

  /* ---------- aprobación: el agente se detiene, su cubo late y aparece la tarjeta ---------- */
  function approval(card) {
    const sw = $('.sw', card), title = $('p', card), small = $('small', card), yes = $('[data-yes]', card), no = $('[data-no]', card);
    return (agent, { text, detail = '', yesText = 'Aprobar', noText = 'Ahora no' }) => {
      sw.style.background = rgb(agent.color);
      title.firstChild.textContent = text; small.textContent = detail;
      yes.textContent = yesText; no.textContent = noText;
      card.classList.add('show'); yes.focus({ preventScroll: true });
      const p = agent.requestApproval({ text });
      const yesF = () => agent.approve(), noF = () => agent.reject();
      yes.addEventListener('click', yesF); no.addEventListener('click', noF);
      return p.then(ok => { card.classList.remove('show'); yes.removeEventListener('click', yesF); no.removeEventListener('click', noF); return ok; });
    };
  }

  /* ---------- escribir texto como lo haría un subagente ---------- */
  async function type(el, text, { speed = 16, color } = {}) {
    if (color) el.style.setProperty('--ed', rgb(color));
    if (reduced) { el.textContent = text; return; }
    el.classList.add('typing'); el.textContent = '';
    for (let i = 0; i < text.length; i += 2) { el.textContent = text.slice(0, i + 2); await wait(speed); }
    el.classList.remove('typing');
  }

  /* ---------- marcar el destino en el que trabaja un subagente ---------- */
  function marks(avatar) {
    avatar.on('task-start', d => { if (d.target instanceof Element) { d.target.style.setProperty('--ed', rgb(d.agent.color)); d.target.classList.add('t-busy'); } });
    avatar.on('task', d => { if (d.target instanceof Element) { d.target.classList.remove('t-busy', 't-fail'); d.target.classList.add('t-done'); } });
    avatar.on('task-error', d => { if (d.target instanceof Element) { d.target.classList.remove('t-busy'); d.target.classList.add('t-fail'); } });
  }

  /* ---------- campo de texto que crece ---------- */
  function autosize(ta) {
    if (!ta) return;
    const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; };
    ta.addEventListener('input', fit); fit();
  }

  window.IrApp = { $, wait, rgb, reduced, themeButton, credits, stateLine, agentList, log, approval, type, marks, autosize };
})();
