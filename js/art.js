// Iconos e ilustraciones en SVG. Sustituyen a fotos hasta que haya imágenes propias.
(function (root) {
  const PATHS = {
    home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
    search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5',
    plus: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8v8M8 12h8',
    chat: 'M4 5h16v11H9l-5 4z',
    user: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-5 15-5 16 0',
    bell: 'M6 17V11a6 6 0 0112 0v6l2 2H4zM10 22h4',
    pin: 'M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12zM12 7a2 2 0 100 4 2 2 0 000-4z',
    calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
    users: 'M9 5a3 3 0 100 6 3 3 0 000-6zM3 20c0-6 12-6 12 0M16 6a3 3 0 010 5M17 14c3 0 4 2 4 6',
    heart: 'M12 20S3 15 3 9a4.5 4.5 0 019-1 4.5 4.5 0 019 1c0 6-9 11-9 11z',
    padel: 'M14 3a6 6 0 00-6 8l-1 3-4 5 2 2 5-4 3-1a6 6 0 101-13zM13 8h.1M16 8h.1M14.500 11h.1',
    tenis: 'M15 3a6 6 0 100 12 6 6 0 000-12zM11 13l-7 8M11 5l8 8M9.500 9l5 5',
    futbolsala: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8l4 3-1.500 5h-5L8 11zM12 3v5M21 10l-5 1M18 19l-3.500-3M6 19l3.500-3M3 10l5 1',
    futbol: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8l4 3-1.500 5h-5L8 11zM12 3v5M21 10l-5 1M18 19l-3.500-3M6 19l3.500-3M3 10l5 1',
    baloncesto: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3v18M6 5c4 4 4 10 0 14M18 5c-4 4-4 10 0 14',
    running: 'M15 3a2 2 0 100 4 2 2 0 000-4zM6 10l5-2 3 3 4 1M11 8l-2 7 4 3-1 4M9 15l-5 3',
    fitness: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12',
    senderismo: 'M3 20l6-11 4 6 3-5 5 10zM16 4a2 2 0 100 .1',
    ciclismo: 'M6 13a4 4 0 100 8 4 4 0 000-8zM18 13a4 4 0 100 8 4 4 0 000-8zM6 17l4-7h6l2 7M10 10l3 7M15 6h2',
    otro: 'M12 3l3 6 6 1-4.500 4 1 7-5.500-3-5.500 3 1-7L3 10l6-1z',
  };

  const icon = (name, size = 20) =>
    `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[name] || PATHS.otro}"/></svg>`;

  const COURT = {
    padel: ['#1f6fc4', '#2f8fe0'], tenis: ['#2d7a5f', '#2f86b5'], futbolsala: ['#2c8a46', '#39a85a'],
    futbol: ['#2c8a46', '#39a85a'], baloncesto: ['#8a4a22', '#c9782f'], fitness: ['#2b3346', '#4a556f'],
  };

  function court(sport) {
    const [a, b] = COURT[sport] || ['#35507a', '#4d6c9c'];
    const floor = sport === 'fitness'
      ? '<g stroke="#cfd6e6" stroke-width="4" fill="none"><path d="M40 95h60M50 82v26M90 82v26M140 100h60M150 90v20M190 90v20"/></g>'
      : `<g fill="none" stroke="#fff" stroke-width="1.500" opacity=".9"><path d="M55 58h130l40 56H15zM120 58v56M40 79h160"/>${sport === 'padel' || sport === 'tenis' ? '<path d="M38 82h164" stroke-width="4"/>' : '<ellipse cx="120" cy="86" rx="22" ry="11"/>'}</g>`;
    return `<svg viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="240" height="120" fill="#bfe0f7"/><path d="M0 52q30-22 60-6t60-4 60 2 60-6v30H0z" fill="#5f8f6a"/><rect y="52" width="240" height="68" fill="${a}"/><path d="M55 58h130l40 56H15z" fill="${b}"/>${floor}</svg>`;
  }

  const hero = `<svg class="hero-art" viewBox="0 0 800 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#16325c"/><stop offset=".65" stop-color="#d9804f"/><stop offset="1" stop-color="#f6c177"/></linearGradient></defs>
    <rect width="800" height="240" fill="url(#sky)"/><circle cx="600" cy="188" r="30" fill="#ffe2a8"/>
    <path fill="#1b2c4a" opacity=".9" d="M0 240v-30h90v-12h40v18h120v-24h30v24h90v-14h40v-34h26v34h30v-52h16v52h34v-22h30v30h70v-26h24v-28h18v54h40v-30h36v20h30v-44h24v44h12v40z"/></svg>`;

  const api = { icon, court, hero };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Art = api;
})(this);
