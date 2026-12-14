// Interfaz: rutas por hash, pintado de vistas y acciones.
(function () {
  const { SPORTS, LEVELS, COURTS, seed, day } = Data;
  const { icon, court, hero } = Art;
  const KEY = 'easysports-v1';

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved?.events) return saved;
    } catch { /* sin almacenamiento o datos corruptos: se empieza de cero */ }
    return seed();
  }
  const save = (s) => {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* la demo sigue en memoria */ }
  };

  let state = load();
  let store = Store.createStore(state, save);

  const $ = (sel) => document.querySelector(sel);
  // Todo texto escrito por un usuario pasa por aquí antes de ir al HTML.
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (iso) => new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const sport = (id) => SPORTS[id] || SPORTS.otro;
  const badge = (id, size = 20) => `<span class="badge" style="--c:${sport(id).color}">${icon(id, size)}</span>`;
  const initials = (name) => name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  const avatar = (u) => `<span class="avatar">${esc(initials(u.name))}</span>`;

  function scoreTag(userId) {
    const r = store.reliability(userId);
    if (r.score === null) return '<span class="score none">Sin historial</span>';
    const level = r.score >= 85 ? 'good' : r.score >= 60 ? 'mid' : 'bad';
    return `<span class="score ${level}" title="Fiabilidad sobre ${r.records} evento(s)">${r.score} · ${r.records} ev.</span>`;
  }
  const person = (id) => `<a class="person" href="#perfil/${id}">${avatar(store.user(id))}<span>${esc(store.user(id).name)}</span></a>`;

  const statusText = (e) => {
    if (e.status === 'finalizado') return 'Finalizado';
    if (e.status === 'cancelado') return 'Cancelado';
    if (store.started(e)) return 'Jugado, sin cerrar';
    const p = store.entry(e, store.me());
    if (e.organizerId === store.me()) return 'Organizas tú';
    if (p) return { pendiente: 'Solicitud enviada', aceptado: 'Apuntado', rechazado: 'No aceptada' }[p.status];
    return store.taken(e) >= e.slots ? 'Completo' : 'Plazas libres';
  };

  const eventCard = (e) => `
    <a class="card event" href="#evento/${e.id}">
      ${badge(e.sport)}
      <span class="event-body">
        <strong>${esc(e.title)}</strong>
        <small>${icon('calendar', 13)} ${fmt(e.date)}</small>
        <small>${icon('pin', 13)} ${esc(e.place)}</small>
        <small>${icon('users', 13)} ${store.taken(e)}/${e.slots} · ${esc(e.level)} · ${statusText(e)}</small>
      </span>
    </a>`;

  const courtCard = (c) => `
    <article class="card court">
      <div class="photo">${court(c.sport)}<span class="chip-tag">${sport(c.sport).name}</span>
        <button class="fav ${store.isFavorite(c.id) ? 'on' : ''}" data-action="fav" data-id="${c.id}" aria-label="Guardar ${esc(c.name)}" aria-pressed="${store.isFavorite(c.id)}">${icon('heart', 16)}</button></div>
      <div class="court-body">
        <strong>${c.name}</strong>
        <small><span class="star">★</span> ${String(c.rating).replace('.', ',')} (${c.reviews}) · ${String(c.km).replace('.', ',')} km</small>
        <small>${c.count > 1 ? c.count + ' pistas · ' : ''}${c.roof}</small>
        <small>${c.price ? `Desde <b>${c.price} €/${c.unit}</b>` : '<b>Gratis</b>'}</small>
        <a class="btn" href="#pista/${c.id}">Ver disponibilidad</a>
      </div>
    </article>`;

  const isOpen = (e) => e.status === 'abierto' && !store.started(e);
  const byDate = (a, b) => a.date.localeCompare(b.date);
  const plain = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

  function search({ q = '', deporte = '', nivel = '' }) {
    const words = plain(q).split(/\s+/).filter(Boolean);
    return store.state.events.filter(isOpen).filter((e) => {
      const text = plain(`${e.title} ${e.place} ${e.description} ${sport(e.sport).name}`);
      return (!deporte || e.sport === deporte) && (!nivel || e.level === nivel) && words.every((w) => text.includes(w));
    }).sort(byDate);
  }

  const section = (title, body, link = '') => `<section class="panel"><header><h2>${title}</h2>${link}</header>${body}</section>`;
  const empty = (text) => `<p class="empty">${text}</p>`;
  const sportOptions = (selected, first) => (first ? `<option value="">${first}</option>` : '') +
    Object.entries(SPORTS).map(([id, s]) => `<option value="${id}" ${id === selected ? 'selected' : ''}>${s.name}</option>`).join('');

  const views = {
    inicio() {
      const open = store.state.events.filter((e) => isOpen(e) && !store.mine(e)).sort(byDate).slice(0, 4);
      return `
        <div class="hero">${hero}
          <div class="hero-text"><h1>Encuentra tu<br>próximo partido</h1>
            <p>Pistas y actividades deportivas cerca de ti.</p>
            <form data-form="search" class="hero-search">
              <input name="q" placeholder="¿Qué quieres hacer hoy?" aria-label="Buscar actividades">
              <button aria-label="Buscar">${icon('search', 18)}</button>
            </form></div>
          <p class="hero-motto">Juega<br>Comparte<br>Disfruta</p>
        </div>
        ${section('Pistas disponibles cerca de ti', `<div class="courts">${COURTS.slice(0, 4).map(courtCard).join('')}</div>`, '<a href="#pistas">Ver todas →</a>')}
        ${section('Actividades a las que puedes apuntarte', open.length ? `<div class="grid2">${open.map(eventCard).join('')}</div>` : empty('No hay actividades abiertas. Crea la primera.'), '<a href="#explorar">Ver todas →</a>')}
        ${section('Deportes populares', `<div class="chips">${['padel', 'tenis', 'futbolsala', 'baloncesto', 'running', 'fitness', 'senderismo', 'ciclismo'].map((id) => `<a class="chip" href="#explorar?deporte=${id}">${badge(id, 16)}${sport(id).name}</a>`).join('')}</div>`)}`;
    },

    explorar(_, params) {
      const f = { q: params.get('q') || '', deporte: params.get('deporte') || '', nivel: params.get('nivel') || '' };
      const found = search(f);
      return `<h1>Actividades abiertas</h1>
        <form data-form="search" class="filters">
          <input name="q" value="${esc(f.q)}" placeholder="Lugar, deporte o título" aria-label="Texto">
          <select name="deporte" aria-label="Deporte">${sportOptions(f.deporte, 'Todos los deportes')}</select>
          <select name="nivel" aria-label="Nivel"><option value="">Todos los niveles</option>${LEVELS.map((l) => `<option ${l === f.nivel ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <button class="btn">Filtrar</button>
        </form>
        ${found.length ? `<div class="grid2">${found.map(eventCard).join('')}</div>` : empty('Nada con esos filtros. Puedes crear tú la actividad.')}`;
    },

    pistas() {
      return `<h1>Buscar pistas</h1><div class="courts wrap">${[...COURTS].sort((a, b) => a.km - b.km).map(courtCard).join('')}</div>`;
    },

    pista(id) {
      const c = COURTS.find((x) => x.id === id);
      if (!c) return empty('Esa pista no existe.');
      const days = [1, 2, 3].map((n) => day(n, '00:00').slice(0, 10));
      // Huecos ocupados de mentira, fijos para cada pista y día.
      const busy = (d, h) => (d + h + c.name.length) % 4 === 0;
      return `<h1>${c.name}</h1><p>${sport(c.sport).name} · ${c.price ? `${c.price} €/${c.unit}` : 'gratis'} · ${String(c.km).replace('.', ',')} km</p>
        <p class="note">Disponibilidad simulada. Elegir una hora no reserva la pista: abre el formulario de actividad con los datos puestos.</p>
        ${days.map((date, i) => section(fmt(date + 'T12:00').replace(/,? \d\d:\d\d$/, ''), `<div class="chips">${[9, 11, 13, 17, 19, 21].map((h) => {
          const when = `${date}T${String(h).padStart(2, '0')}:00`;
          return busy(i, h) ? `<span class="chip off">${h}:00 ocupado</span>` : `<a class="chip" href="#crear?deporte=${c.sport}&lugar=${encodeURIComponent(c.name)}&fecha=${when}">${h}:00</a>`;
        }).join('')}</div>`)).join('')}`;
    },

    crear(_, params) {
      const sp = params.get('deporte') || 'padel';
      return `<h1>Crear actividad</h1>
        <form data-form="create" class="panel form">
          <label>Título<input name="title" required maxlength="60" placeholder="Partido de pádel"></label>
          <label>Deporte<select name="sport">${sportOptions(sp)}</select></label>
          <label class="wide">Lugar<input name="place" required maxlength="80" list="places" value="${esc(params.get('lugar') || '')}"></label>
          <datalist id="places">${COURTS.map((c) => `<option value="${c.name}">`).join('')}</datalist>
          <label>Fecha y hora<input type="datetime-local" name="date" required value="${esc(params.get('fecha') || '')}" min="${day(0, '00:00')}"></label>
          <label>Nivel<select name="level">${LEVELS.map((l) => `<option>${l}</option>`).join('')}</select></label>
          <label>Plazas (contándote)<input type="number" name="slots" min="2" max="100" value="4" required></label>
          <label class="wide">Detalles<textarea name="description" rows="3" maxlength="300"></textarea></label>
          <button class="btn wide">Publicar actividad</button>
        </form>`;
    },

    evento(id) {
      const e = store.event(id);
      const me = store.me();
      const own = e.organizerId === me;
      const p = store.entry(e, me);
      const pending = e.participants.filter((x) => x.status === 'pendiente');
      const open = isOpen(e);
      let actions = '';

      if (!own && open && !p && store.taken(e) < e.slots) actions = `<button class="btn" data-action="join" data-id="${id}">Solicitar plaza</button>`;
      if (!own && open && p && p.status !== 'rechazado') actions = `<button class="btn ghost" data-action="leave" data-id="${id}">${p.status === 'pendiente' ? 'Retirar solicitud' : 'Salir del evento'}</button>`;
      if (own && open) actions = `<button class="btn" data-action="simulate" data-id="${id}">Demo: dar por jugado</button> <button class="btn ghost" data-action="cancel" data-id="${id}">Cancelar evento</button>`;

      let extra = '';
      if (own && open && pending.length) {
        extra += section('Solicitudes', pending.map((x) => `<div class="row">${person(x.userId)}${scoreTag(x.userId)}
          <span class="row-actions"><button class="btn small" data-action="accept" data-id="${id}" data-user="${x.userId}">Aceptar</button>
          <button class="btn small ghost" data-action="reject" data-id="${id}" data-user="${x.userId}">Rechazar</button></span></div>`).join(''));
      }
      if (own && e.status === 'abierto' && store.started(e)) {
        extra += section('Pasar lista', `<form data-form="attendance" data-id="${id}">
          ${store.accepted(e).map((u) => `<fieldset class="row"><legend class="sr">${esc(store.user(u).name)}</legend>${person(u)}
            <span class="row-actions"><label><input type="radio" name="${u}" value="si" required> Vino</label><label><input type="radio" name="${u}" value="no"> No vino</label></span></fieldset>`).join('') || empty('No aceptaste a nadie.')}
          <button class="btn">Cerrar evento</button></form>`);
      }
      const toRate = store.pendingRatings(e);
      if (toRate.length) {
        extra += section('Valora a tus compañeros', toRate.map((u) => `<div class="row">${person(u)}
          <span class="row-actions stars">${[1, 2, 3, 4, 5].map((n) => `<button data-action="rate" data-id="${id}" data-user="${u}" data-stars="${n}" aria-label="${n} de 5">${n}★</button>`).join('')}</span></div>`).join(''));
      }

      return `<h1>${badge(e.sport)} ${esc(e.title)}</h1>
        <div class="panel">
          <p>${icon('calendar', 16)} ${fmt(e.date)}<br>${icon('pin', 16)} ${esc(e.place)}<br>${icon('users', 16)} ${store.taken(e)}/${e.slots} plazas · Nivel: ${esc(e.level)}</p>
          ${e.description ? `<p>${esc(e.description)}</p>` : ''}
          <p><b>Estado:</b> ${statusText(e)}</p>
          <div class="row">Organiza ${person(e.organizerId)} ${scoreTag(e.organizerId)}</div>
          <div class="actions">${actions}${store.mine(e) ? ` <a class="btn ghost" href="#mensajes/${id}">Chat del evento</a>` : ''}</div>
        </div>
        ${extra}
        ${section('Participantes', store.members(e).map((u) => `<div class="row">${person(u)}${scoreTag(u)}${e.status === 'finalizado' ? `<span class="row-actions">${store.attended(e, u) ? 'Asistió' : 'No asistió'}</span>` : ''}</div>`).join(''))}`;
    },

    mensajes(id) {
      const chats = store.state.events.filter((e) => store.mine(e) && e.status === 'abierto').sort(byDate);
      const current = chats.find((e) => e.id === id) || chats[0];
      if (!current) return '<h1>Mensajes</h1>' + empty('Cuando te acepten en una actividad tendrás aquí su chat.');
      store.markRead(current.id);
      return `<h1>Mensajes</h1><div class="chat">
        <nav class="chat-list">${chats.map((e) => `<a href="#mensajes/${e.id}" class="${e === current ? 'on' : ''}">${badge(e.sport, 16)}<span>${esc(e.title)}</span>${store.unread(e) ? `<b class="count">${store.unread(e)}</b>` : ''}</a>`).join('')}</nav>
        <div class="panel thread">
          <header><h2>${esc(current.title)}</h2><a href="#evento/${current.id}">Ver evento →</a></header>
          <div class="messages">${current.messages.map((m) => `<p class="${m.from === store.me() ? 'me' : ''}"><small>${esc(store.user(m.from).name)}</small>${esc(m.text)}</p>`).join('') || empty('Todavía no hay mensajes.')}</div>
          <form data-form="message" data-id="${current.id}"><input name="text" placeholder="Escribe un mensaje" aria-label="Mensaje" autocomplete="off" required maxlength="500"><button class="btn">Enviar</button></form>
        </div></div>`;
    },

    perfil(id) {
      const u = store.user(id || store.me());
      if (!u) return empty('Ese usuario no existe.');
      const r = store.reliability(u.id);
      const history = store.state.events.filter((e) => store.members(e).includes(u.id)).sort(byDate).reverse();
      return `<h1>${avatar(u)} ${esc(u.name)}</h1>
        <div class="panel stats">
          <div><b>${r.score ?? 'n/d'}</b><small>Fiabilidad (0-100)</small></div>
          <div><b>${r.present}/${r.records}</b><small>Asistencias</small></div>
          <div><b>${r.average === null ? 'n/d' : r.average.toFixed(1).replace('.', ',')}</b><small>Nota media (1-5)</small></div>
        </div>
        <p class="note">Fiabilidad = 70 % asistencia + 30 % nota media. Cancelar un evento propio cuenta como falta.</p>
        ${section('Actividades', history.length ? `<div class="grid2">${history.map(eventCard).join('')}</div>` : empty('Sin actividades.'))}
        ${u.id === store.me() ? '<button class="btn ghost" data-action="reset">Reiniciar datos de ejemplo</button>' : ''}`;
    },
  };

  function aside() {
    const next = store.state.events.filter((e) => isOpen(e) && store.mine(e)).sort(byDate).slice(0, 3);
    return `${section('Mis próximas actividades', next.map(eventCard).join('') || empty('No tienes ninguna.'), `<a href="#perfil">Ver todas →</a>`)}
      <div class="promo"><h2>El deporte<br>te conecta</h2><p>Encuentra personas con tus mismos intereses y vive nuevas experiencias.</p><a class="btn green" href="#crear">${icon('plus', 16)} Crear actividad</a></div>`;
  }

  function chrome(route) {
    const unread = store.state.events.reduce((n, e) => n + store.unread(e), 0);
    const links = [['inicio', 'home', 'Inicio'], ['pistas', 'search', 'Buscar pistas'], ['crear', 'plus', 'Crear actividad'], ['mensajes', 'chat', 'Mensajes'], ['perfil', 'user', 'Perfil']];
    $('#nav').innerHTML = links.map(([r, i, label]) => `<a href="#${r}" class="${route === r ? 'on' : ''}">${icon(i)}<span>${label}</span>${r === 'mensajes' && unread ? `<b class="count">${unread}</b>` : ''}</a>`).join('');
    $('#sports').innerHTML = Object.entries(SPORTS).filter(([id]) => id !== 'otro').map(([id, s]) => `<a href="#explorar?deporte=${id}">${icon(id, 18)}<span>${s.name}</span></a>`).join('');
    const notes = store.notifications();
    $('#notes-count').textContent = notes.length || '';
    $('#notes-list').innerHTML = notes.map((n) => `<a href="#evento/${n.eventId}">${esc(n.text)}</a>`).join('') || '<p>Sin avisos.</p>';
    $('#user').innerHTML = store.state.users.map((u) => `<option value="${u.id}" ${u.id === store.me() ? 'selected' : ''}>${esc(u.name)}</option>`).join('');
    $('#user-avatar').innerHTML = avatar(store.user(store.me()));
  }

  function render() {
    const [path, query = ''] = location.hash.slice(1).split('?');
    const [route = '', id] = path.split('/');
    const name = Object.hasOwn(views, route) ? route : 'inicio';
    let html;
    try { html = views[name](id, new URLSearchParams(query)); }
    catch (err) { html = empty(esc(err.message)); }
    $('#main').innerHTML = html;
    $('#aside').innerHTML = aside();
    $('#layout').classList.toggle('no-aside', name !== 'inicio');
    chrome(name);
  }

  let toastTimer;
  function toast(text) {
    const t = $('#toast');
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  }

  // Ejecuta una acción, avisa si falla y repinta.
  function run(fn, message) {
    try { fn(); if (message) toast(message); render(); return true; }
    catch (err) { toast(err.message); return false; }
  }

  const actions = {
    join: (d) => run(() => store.requestJoin(d.id), 'Solicitud enviada al organizador.'),
    leave: (d) => run(() => store.leave(d.id), 'Has salido.'),
    accept: (d) => run(() => store.decide(d.id, d.user, true), 'Aceptado.'),
    reject: (d) => run(() => store.decide(d.id, d.user, false), 'Rechazado.'),
    cancel: (d) => run(() => store.cancel(d.id), 'Evento cancelado.'),
    simulate: (d) => run(() => store.simulatePlayed(d.id), 'Ya puedes pasar lista.'),
    rate: (d) => run(() => store.rate(d.id, d.user, d.stars), 'Valoración guardada.'),
    fav: (d) => run(() => store.toggleFavorite(d.id)),
    reset: () => {
      state = seed();
      store = Store.createStore(state, save);
      save(state);
      location.hash = '#inicio';
      render();
      toast('Datos reiniciados.');
    },
  };

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-action]');
    if (el) actions[el.dataset.action](el.dataset);
    if (!ev.target.closest('#notes summary')) $('#notes').open = false;
  });

  document.addEventListener('submit', (ev) => {
    const form = ev.target;
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (form.dataset.form === 'search') {
      const params = new URLSearchParams(Object.entries(data).filter(([, v]) => v));
      location.hash = '#explorar?' + params;
    } else if (form.dataset.form === 'create') {
      let created;
      if (run(() => { created = store.createEvent(data); }, 'Actividad publicada.')) location.hash = '#evento/' + created.id;
    } else if (form.dataset.form === 'message') {
      run(() => store.sendMessage(form.dataset.id, data.text));
    } else if (form.dataset.form === 'attendance') {
      const attendance = Object.fromEntries(Object.entries(data).map(([u, v]) => [u, v === 'si']));
      run(() => store.finish(form.dataset.id, attendance), 'Evento cerrado. Ahora toca valorar.');
    }
  });

  $('#user').addEventListener('change', (ev) => run(() => store.setUser(ev.target.value), 'Has cambiado de usuario.'));
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  render();
})();
