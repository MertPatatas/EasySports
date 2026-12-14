// Reglas de la aplicación. No toca el DOM, así que se puede probar con Node
// y sustituir más adelante por llamadas a un servidor.
(function (root) {
  const fail = (msg) => { throw new Error(msg); };

  function createStore(state, save = () => {}, now = () => new Date()) {
    const user = (id) => state.users.find((u) => u.id === id);
    const event = (id) => state.events.find((e) => e.id === id) || fail('Ese evento no existe.');
    const me = () => state.currentUserId;
    const commit = (value) => { save(state); return value; };

    const started = (e) => new Date(e.date) <= now();
    const entry = (e, userId) => e.participants.find((p) => p.userId === userId);
    const accepted = (e) => e.participants.filter((p) => p.status === 'aceptado').map((p) => p.userId);
    // El organizador juega y ocupa una plaza.
    const members = (e) => [e.organizerId, ...accepted(e)];
    const taken = (e) => members(e).length;
    const attended = (e, userId) => userId === e.organizerId || e.attendance[userId] === true;
    const mine = (e) => e.organizerId === me() || entry(e, me())?.status === 'aceptado';

    function ownEvent(id) {
      const e = event(id);
      if (e.organizerId !== me()) fail('Solo el organizador puede hacer esto.');
      if (e.status !== 'abierto') fail('El evento ya está cerrado.');
      return e;
    }

    // Fiabilidad de 0 a 100: 70 % asistencia y 30 % nota media.
    // Un evento cancelado por su organizador le cuenta como falta.
    function reliability(userId) {
      let records = 0;
      let present = 0;
      const stars = [];
      for (const e of state.events) {
        if (e.status === 'finalizado' && members(e).includes(userId)) {
          records += 1;
          if (attended(e, userId)) present += 1;
        }
        if (e.status === 'cancelado' && e.organizerId === userId) records += 1;
        stars.push(...e.ratings.filter((r) => r.to === userId).map((r) => r.stars));
      }
      if (!records) return { score: null, records: 0, present: 0, average: null };
      const attendance = (present / records) * 100;
      const average = stars.length ? stars.reduce((a, b) => a + b, 0) / stars.length : null;
      const score = average === null ? attendance : attendance * 0.7 + (average / 5) * 100 * 0.3;
      return { score: Math.round(score), records, present, average };
    }

    function createEvent(data) {
      const title = String(data.title || '').trim();
      const place = String(data.place || '').trim();
      const slots = Number(data.slots);
      if (!title) fail('Ponle un título.');
      if (!place) fail('Indica el lugar.');
      if (!data.sport) fail('Elige un deporte.');
      if (!data.date || Number.isNaN(Date.parse(data.date))) fail('Indica fecha y hora.');
      if (new Date(data.date) <= now()) fail('La fecha tiene que ser futura.');
      if (!Number.isInteger(slots) || slots < 2 || slots > 100) fail('Las plazas van de 2 a 100.');
      const e = {
        id: 'e' + state.nextId++, sport: data.sport, title, place, date: data.date,
        level: data.level || 'Cualquiera', slots, description: String(data.description || '').trim(),
        organizerId: me(), participants: [], status: 'abierto', attendance: {}, ratings: [], messages: [],
      };
      state.events.push(e);
      return commit(e);
    }

    function requestJoin(id) {
      const e = event(id);
      if (e.status !== 'abierto' || started(e)) fail('Ya no se admiten solicitudes.');
      if (e.organizerId === me() || entry(e, me())) fail('Ya estás en este evento.');
      if (taken(e) >= e.slots) fail('No quedan plazas.');
      e.participants.push({ userId: me(), status: 'pendiente' });
      commit();
    }

    function leave(id) {
      const e = event(id);
      if (e.status !== 'abierto' || started(e)) fail('Ya no puedes salirte.');
      e.participants = e.participants.filter((p) => p.userId !== me());
      commit();
    }

    function decide(id, userId, accept) {
      const e = ownEvent(id);
      const p = entry(e, userId) || fail('No hay ninguna solicitud de esa persona.');
      if (accept && p.status !== 'aceptado' && taken(e) >= e.slots) fail('No quedan plazas.');
      p.status = accept ? 'aceptado' : 'rechazado';
      commit();
    }

    function cancel(id) {
      const e = ownEvent(id);
      if (started(e)) fail('El evento ya ha empezado: pasa lista.');
      e.status = 'cancelado';
      commit();
    }

    // Solo para la demo: adelanta el evento para poder probar el cierre.
    function simulatePlayed(id) {
      const e = ownEvent(id);
      const d = new Date(now().getTime() - 3600e3);
      const p = (n) => String(n).padStart(2, '0');
      e.date = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
      e.participants = e.participants.filter((x) => x.status === 'aceptado');
      commit();
    }

    function finish(id, attendance) {
      const e = ownEvent(id);
      if (!started(e)) fail('El evento todavía no se ha jugado.');
      for (const userId of accepted(e)) {
        if (typeof attendance[userId] !== 'boolean') fail('Marca la asistencia de todos.');
      }
      e.attendance = Object.fromEntries(accepted(e).map((u) => [u, attendance[u]]));
      e.status = 'finalizado';
      commit();
    }

    // A quién puede valorar todavía el usuario actual en un evento.
    function pendingRatings(e) {
      if (e.status !== 'finalizado' || !members(e).includes(me()) || !attended(e, me())) return [];
      return members(e).filter((u) => u !== me() && attended(e, u) && !e.ratings.some((r) => r.from === me() && r.to === u));
    }

    function rate(id, userId, stars) {
      const e = event(id);
      const n = Number(stars);
      if (!pendingRatings(e).includes(userId)) fail('No puedes valorar a esa persona.');
      if (!Number.isInteger(n) || n < 1 || n > 5) fail('La nota va de 1 a 5.');
      e.ratings.push({ from: me(), to: userId, stars: n });
      commit();
    }

    function sendMessage(id, text) {
      const e = event(id);
      const clean = String(text || '').trim();
      if (!mine(e)) fail('Solo escriben los apuntados.');
      if (!clean) return;
      e.messages.push({ from: me(), text: clean.slice(0, 500), at: now().toISOString() });
      markRead(id);
    }

    const readKey = (id) => me() + ':' + id;
    const unread = (e) => (mine(e) ? e.messages.slice(state.read[readKey(e.id)] || 0).filter((m) => m.from !== me()).length : 0);
    function markRead(id) {
      state.read[readKey(id)] = event(id).messages.length;
      commit();
    }

    function notifications() {
      const list = [];
      for (const e of state.events) {
        const own = e.organizerId === me();
        const p = entry(e, me());
        if (own && e.status === 'abierto') {
          const n = e.participants.filter((x) => x.status === 'pendiente').length;
          if (n && !started(e)) list.push({ eventId: e.id, text: `${n} solicitud(es) en «${e.title}»` });
          if (started(e)) list.push({ eventId: e.id, text: `Pasa lista en «${e.title}»` });
        }
        if (p && e.status === 'abierto' && !started(e)) list.push({ eventId: e.id, text: `Solicitud ${p.status === 'pendiente' ? 'pendiente' : p.status.replace('ado', 'ada')} en «${e.title}»` });
        if (p?.status === 'aceptado' && e.status === 'cancelado') list.push({ eventId: e.id, text: `Cancelado: «${e.title}»` });
        if (pendingRatings(e).length) list.push({ eventId: e.id, text: `Valora a tus compañeros de «${e.title}»` });
      }
      return list;
    }

    function setUser(id) {
      if (!user(id)) fail('Usuario desconocido.');
      state.currentUserId = id;
      commit();
    }

    function toggleFavorite(courtId) {
      const key = me() + ':' + courtId;
      const i = state.favorites.indexOf(key);
      if (i < 0) state.favorites.push(key); else state.favorites.splice(i, 1);
      commit();
    }

    const isFavorite = (courtId) => state.favorites.includes(me() + ':' + courtId);

    return {
      state, user, event, me, started, entry, accepted, members, taken, attended, mine,
      reliability, createEvent, requestJoin, leave, decide, cancel, simulatePlayed, finish,
      pendingRatings, rate, sendMessage, unread, markRead, notifications, setUser, toggleFavorite, isFavorite,
    };
  }

  const api = { createStore };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Store = api;
})(this);
