// Datos de ejemplo. Todos los nombres, pistas y precios son inventados.
(function (root) {
  const SPORTS = {
    padel: { name: 'Pádel', color: '#0b60e5' },
    tenis: { name: 'Tenis', color: '#23b455' },
    futbolsala: { name: 'Fútbol sala', color: '#f08a12' },
    futbol: { name: 'Fútbol', color: '#2f8f3a' },
    baloncesto: { name: 'Baloncesto', color: '#e5a50a' },
    running: { name: 'Running', color: '#6d3fd1' },
    fitness: { name: 'Fitness', color: '#0f8fa8' },
    senderismo: { name: 'Senderismo', color: '#8a6a3f' },
    ciclismo: { name: 'Ciclismo', color: '#d6455d' },
    otro: { name: 'Otro deporte', color: '#5b6b86' },
  };

  const LEVELS = ['Cualquiera', 'Iniciación', 'Intermedio', 'Avanzado'];

  const COURTS = [
    { id: 'c1', name: 'Pádel Indoor Carboneras', sport: 'padel', km: 1.2, count: 4, roof: 'Cubiertas', price: 12, unit: 'h', rating: 4.8, reviews: 124 },
    { id: 'c2', name: 'Club de Tenis La Moraleja', sport: 'tenis', km: 2.8, count: 6, roof: 'Descubiertas', price: 10, unit: 'h', rating: 4.6, reviews: 86 },
    { id: 'c3', name: 'Polideportivo Municipal', sport: 'futbolsala', km: 2.3, count: 3, roof: 'Descubiertas', price: 10, unit: 'h', rating: 4.5, reviews: 66 },
    { id: 'c4', name: 'Gym Fitness Center', sport: 'fitness', km: 3.5, count: 1, roof: 'Clases', price: 8, unit: 'mes', rating: 4.7, reviews: 98 },
    { id: 'c5', name: 'Pistas Parque del Oeste', sport: 'baloncesto', km: 4.1, count: 2, roof: 'Descubiertas', price: 0, unit: 'h', rating: 4.2, reviews: 31 },
    { id: 'c6', name: 'Ciudad Deportiva Norte', sport: 'futbol', km: 6.7, count: 2, roof: 'Descubiertas', price: 45, unit: 'h', rating: 4.3, reviews: 52 },
  ];

  const USERS = [
    { id: 'u1', name: 'Carlos Pérez' },
    { id: 'u2', name: 'Laura García' },
    { id: 'u3', name: 'Javier Martínez' },
    { id: 'u4', name: 'Ana Torres' },
    { id: 'u5', name: 'Sergio Ruiz' },
    { id: 'u6', name: 'Marta Gil' },
  ];

  // Las fechas se calculan desde hoy para que la demo nunca caduque.
  function day(offset, time) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${time}`;
  }

  function seed() {
    const ok = (userId) => ({ userId, status: 'aceptado' });
    const wait = (userId) => ({ userId, status: 'pendiente' });
    const ev = (id, o) => Object.assign({
      id, description: '', participants: [], status: 'abierto', attendance: {}, ratings: [], messages: [],
    }, o);

    return {
      users: USERS.map((u) => ({ ...u })),
      currentUserId: 'u1',
      favorites: [],
      read: {},
      nextId: 100,
      events: [
        ev('e1', { sport: 'padel', title: 'Partido de pádel', place: 'Pádel Indoor Carboneras', date: day(2, '10:00'), level: 'Intermedio', slots: 4, organizerId: 'u1',
          participants: [ok('u2'), wait('u3'), wait('u6')],
          messages: [{ from: 'u2', text: '¿Llevo yo las bolas?', at: day(0, '09:15') }] }),
        ev('e2', { sport: 'futbolsala', title: 'Partido de fútbol sala', place: 'Polideportivo Municipal', date: day(3, '18:00'), level: 'Cualquiera', slots: 8, organizerId: 'u3',
          participants: [ok('u1'), ok('u4'), ok('u5'), ok('u6'), ok('u2')] }),
        ev('e3', { sport: 'running', title: 'Running en grupo', place: 'Parque del Oeste', date: day(4, '19:30'), level: 'Iniciación', slots: 6, organizerId: 'u4',
          participants: [ok('u1'), ok('u6')], description: '6 km a ritmo suave.' }),
        ev('e4', { sport: 'senderismo', title: 'Ruta por la sierra', place: 'Aparcamiento de Cotos', date: day(6, '08:30'), level: 'Intermedio', slots: 12, organizerId: 'u5',
          participants: [ok('u4')], description: '14 km, 500 m de desnivel. Llevad agua.' }),
        ev('e5', { sport: 'ciclismo', title: 'Salida en bici', place: 'Plaza Mayor', date: day(8, '09:00'), level: 'Avanzado', slots: 10, organizerId: 'u2' }),
        ev('e6', { sport: 'baloncesto', title: '3x3 de baloncesto', place: 'Pistas Parque del Oeste', date: day(1, '17:00'), level: 'Cualquiera', slots: 6, organizerId: 'u6',
          participants: [ok('u5'), ok('u3')] }),
        // Ya jugado, pendiente de que Carlos pase lista.
        ev('e7', { sport: 'tenis', title: 'Dobles de tenis', place: 'Club de Tenis La Moraleja', date: day(-1, '11:00'), level: 'Intermedio', slots: 4, organizerId: 'u1',
          participants: [ok('u4'), ok('u5'), ok('u6')] }),
        // Historial: de aquí salen las puntuaciones iniciales.
        ev('h1', { sport: 'padel', title: 'Pádel del jueves', place: 'Pádel Indoor Carboneras', date: day(-12, '20:00'), level: 'Intermedio', slots: 4, organizerId: 'u2', status: 'finalizado',
          participants: [ok('u1'), ok('u3'), ok('u4')], attendance: { u1: true, u3: false, u4: true },
          ratings: [{ from: 'u2', to: 'u1', stars: 5 }, { from: 'u4', to: 'u1', stars: 4 }, { from: 'u1', to: 'u2', stars: 5 }, { from: 'u1', to: 'u4', stars: 5 }] }),
        ev('h2', { sport: 'futbolsala', title: 'Fútbol sala del domingo', place: 'Polideportivo Municipal', date: day(-20, '12:00'), level: 'Cualquiera', slots: 10, organizerId: 'u3', status: 'finalizado',
          participants: [ok('u2'), ok('u5'), ok('u6')], attendance: { u2: true, u5: true, u6: false },
          ratings: [{ from: 'u2', to: 'u3', stars: 3 }, { from: 'u5', to: 'u3', stars: 4 }, { from: 'u3', to: 'u5', stars: 4 }] }),
      ],
    };
  }

  const api = { SPORTS, LEVELS, COURTS, seed, day };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Data = api;
})(this);
