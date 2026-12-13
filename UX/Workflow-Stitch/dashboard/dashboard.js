const editions = [
  {
    id: 'zianides',
    name: 'Semi-marathon des Zianides',
    date: '2026-12-13',
    city: 'Tlemcen',
    status: 'Inscriptions ouvertes',
    revenue: 1328800,
    source: '../originaux/18.html',
    races: [
      { id: 'semi', name: 'Semi-marathon', km: '21,1', time: '07 h 30', capacity: 1100, count: 974, toReview: 31, start: '2 vagues · 3 SAS', source: '../originaux/36.html' },
      { id: '10km', name: '10 km populaire', km: '10', time: '09 h 15', capacity: 400, count: 286, toReview: 17, start: 'Départ unique', source: '../originaux/62.html' },
    ],
    tasks: [
      { id: 'dossiers', count: 48, label: 'Dossiers à examiner', note: '31 semi-marathon · 17 sur le 10 km', anchor: '../originaux/43.html' },
      { id: 'equipe', count: 2, label: 'Postes de retrait à pourvoir', note: 'Retrait du 12 décembre · Village départ', anchor: '../originaux/08.html', rows: ['Accueil · 14 h–16 h', 'Remise des dossards · 16 h–18 h'] },
      { id: 'depart', count: 1, label: 'Affectation de SAS à vérifier', note: 'Semi-marathon · SAS Régulier', anchor: '../originaux/36.html', rows: ['SAS Régulier · vérifier le poste de contrôle avant le départ'] },
    ],
    recent: [
      { name: 'Amina B.', race: '10km', when: '5 déc., 10 h 42', status: 'Confirmée' },
      { name: 'Karim M.', race: 'semi', when: '5 déc., 10 h 19', status: 'À examiner' },
      { name: 'Nadia L.', race: '10km', when: '5 déc., 09 h 54', status: 'À examiner' },
      { name: 'Samir Z.', race: 'semi', when: '5 déc., 09 h 31', status: 'Confirmée' },
    ],
    daily: [6, 8, 12, 10, 18, 16, 12, 15, 22, 20, 28, 24, 19, 23, 18, 30, 21, 26, 25, 30, 39, 27, 34, 31, 42, 38, 54, 48, 59, 67],
  },
  {
    id: 'djurdjura',
    name: 'Trail des Crêtes du Djurdjura',
    date: '2027-04-18',
    city: 'Tikjda',
    status: 'En préparation',
    revenue: 0,
    races: [
      { id: 'trail', name: 'Trail des Crêtes', km: '28', time: '08 h 00', capacity: 300, count: 0, toReview: 0, start: 'Départ unique' },
      { id: 'decouverte', name: 'Trail découverte', km: '12', time: '09 h 30', capacity: 200, count: 0, toReview: 0, start: 'Départ unique' },
    ],
    tasks: [
      { id: 'gpx', count: 1, label: 'Trace GPX à vérifier', note: 'Trail découverte · 12 km', rows: ['Vérifier le point de départ et le kilométrage avant d’annoncer le parcours.'] },
    ],
    recent: [],
    daily: [],
  },
];

const main = document.querySelector('main');
const dialog = document.querySelector('#detail');
const quickSearch = document.querySelector('#quick-search');
const quickQuery = document.querySelector('#quick-query');
const searchButton = document.querySelector('#open-search');
const menu = document.querySelector('#mobile-menu');
const sidebar = document.querySelector('#sidebar-content');
const navLinks = [...document.querySelectorAll('.nav a')];
const views = {
  accueil: 'Tableau de bord',
  evenements: 'Mes événements',
  statistiques: 'Statistiques',
  edition: 'Édition',
};
const number = new Intl.NumberFormat('fr-FR');
const shortDate = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const longDate = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });
const demoDay = new Date('2026-12-05');
const format = (value) => number.format(value);
const sum = (values) => values.reduce((total, value) => total + value, 0);
const normalize = (text) => text.toLocaleLowerCase('fr-FR').normalize('NFD').replace(/\p{Diacritic}/gu, '').trim();

let view;
let edition;
let days = 7;
let search = '';
let restoreSelect = false;
let dialogTrigger;

function destination(page, id = edition.id) {
  return '#' + page + '/' + id;
}

function action(label, detail, style = 'button secondary') {
  return '<button class="' + style + '" type="button" data-detail="' + detail + '">' + label + '</button>';
}

function arrow() {
  return '<span class="arrow" aria-hidden="true">↗</span>';
}

function sourceLink(url, label) {
  return url ? '<a class="button secondary" href="' + url + '">' + label + ' ' + arrow() + '</a>' : '';
}

function pageHeading(title, subtitle, controls = '') {
  return `<div class="page-heading"><div><h1>${title}</h1><p>${subtitle}</p></div>${controls}</div>`;
}

function context() {
  const daysUntil = (new Date(edition.date) - demoDay) / 86400000;
  const description = `${longDate.format(new Date(edition.date))} · ${edition.city} · <strong>${edition.status}</strong>`;
  return `<div class="context">
    <div>
      <h2>${edition.name}</h2>
      <p class="context-meta">${description}${daysUntil >= 0 ? ` · J−${daysUntil}` : ''}</p>
    </div>
    <div class="context-actions">
      <label>Édition suivie
        <select id="edition-select">
          ${editions.map((item) => `<option value="${item.id}"${item.id === edition.id ? ' selected' : ''}>${item.name}</option>`).join('')}
        </select>
      </label>
      ${view === 'accueil' ? `<a class="button secondary" href="${destination('edition')}">Ouvrir l’édition ${arrow()}</a>` : ''}
    </div>
  </div>`;
}

function metrics() {
  const registered = sum(edition.races.map((race) => race.count));
  const capacity = sum(edition.races.map((race) => race.capacity));
  const waiting = sum(edition.races.map((race) => race.toReview));
  const percentage = Math.round(registered * 100 / capacity);
  const items = [
    ['Inscriptions', format(registered), 'Tous dossiers confondus', 'inscriptions'],
    ['Places occupées', `${percentage} <small>%</small>`, `${format(registered)} sur ${format(capacity)} places`],
    ['Dossiers à examiner', format(waiting), 'Justificatifs en attente', 'dossiers'],
    ['Encaissements confirmés', `${format(edition.revenue)} <small>DZD</small>`, 'Montant brut de l’édition'],
  ];
  return `<div class="metrics" role="group" aria-label="Indicateurs de l’édition">
    ${items.map(([label, value, note, detail]) => {
      const content = `<span class="metric-label">${label}${detail ? arrow() : ''}</span><strong class="metric-value">${value}</strong><span class="metric-note">${note}</span>`;
      return detail ? action(content, detail, 'metric') : `<div class="metric">${content}</div>`;
    }).join('')}
  </div>`;
}

function chart() {
  return `<section aria-labelledby="chart-title">
    <div class="section-head">
      <h2 id="chart-title">Évolution des inscriptions</h2>
      <div class="chart-options" role="group" aria-label="Période du graphique">
        ${[7, 14, 30].map((period) => `<button type="button" data-period="${period}" aria-pressed="${period === days}">${period} j</button>`).join('')}
      </div>
    </div>
    <p id="chart-summary" class="chart-summary" role="status"></p>
    <figure id="chart-frame" class="chart-frame" aria-label="Inscriptions quotidiennes">
      <canvas aria-hidden="true"></canvas>
      <figcaption class="chart-axis" aria-hidden="true"></figcaption>
    </figure>
    <details class="data-toggle" id="chart-data"><summary>Voir les valeurs par jour</summary><div class="table-wrap"></div></details>
  </section>`;
}

function chartRows() {
  return edition.daily.slice(-days).map((count, index, series) => {
    const date = new Date(demoDay);
    date.setUTCDate(date.getUTCDate() - (series.length - index - 1));
    return { count, date };
  });
}

function drawChart() {
  const canvas = main.querySelector('canvas');
  if (!canvas || canvas.parentElement.hidden) return;
  const rows = chartRows();
  const { width, height } = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  const left = 32;
  const top = 11;
  const bottom = height - 7;
  const maximum = Math.max(4, Math.ceil(Math.max(...rows.map(({ count }) => count)) / 20) * 20);
  const spacing = Math.max(0, width - left - 5) / rows.length;
  const bar = Math.min(42, spacing * .67);
  for (let index = 0; index <= 4; index++) {
    const y = top + index * (bottom - top) / 4;
    ctx.strokeStyle = '#d6d6d6';
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width, y);
    ctx.stroke();
    ctx.fillStyle = '#505050';
    ctx.textBaseline = 'middle';
    ctx.font = '11px Segoe UI, Arial, sans-serif';
    ctx.fillText(String(maximum * (4 - index) / 4), 1, y);
  }
  rows.forEach(({ count }, index) => {
    const size = count / maximum * (bottom - top);
    ctx.fillStyle = index === rows.length - 1 ? '#181818' : '#737373';
    ctx.fillRect(left + spacing * index + (spacing - bar) / 2, bottom - size, bar, size);
  });
}

function refreshChart() {
  const rows = chartRows();
  const frame = main.querySelector('#chart-frame');
  if (!frame) return;
  const summary = main.querySelector('#chart-summary');
  const detail = main.querySelector('#chart-data');
  frame.hidden = detail.hidden = rows.length === 0;
  if (!rows.length) {
    summary.textContent = 'Aucune donnée d’inscription pour cette édition.';
    return;
  }
  const first = shortDate.format(rows[0].date);
  const last = shortDate.format(rows.at(-1).date);
  const total = format(sum(rows.map(({ count }) => count)));
  summary.innerHTML = `<strong>${total} inscriptions</strong> · du ${first} au ${last}`;
  frame.querySelector('figcaption').innerHTML = `<span>${first}</span><span>${last}</span>`;
  detail.querySelector('.table-wrap').innerHTML = `<table><caption>Inscriptions quotidiennes</caption>
    <thead><tr><th scope="col">Date</th><th scope="col" class="num">Inscriptions</th></tr></thead>
    <tbody>${rows.map(({ date, count }) => `<tr><td>${shortDate.format(date)}</td><td class="num">${format(count)}</td></tr>`).join('')}</tbody>
  </table>`;
  drawChart();
}

function tasks() {
  return `<section aria-labelledby="tasks-title">
    <div class="section-head"><h2 id="tasks-title">À traiter</h2><span class="subtle">${edition.tasks.length} ${edition.tasks.length > 1 ? 'sujets' : 'sujet'}</span></div>
    <ul class="task-list">${edition.tasks.map((task) =>
      `<li>${action(`<span class="task-number">${task.count}</span><span class="task-text"><strong>${task.label}</strong><small>${task.note}</small></span>${arrow()}`, task.id, 'task-button')}</li>`
    ).join('')}</ul>
  </section>`;
}

function courses() {
  return `<section class="courses" aria-labelledby="courses-title">
    <div class="section-head"><h2 id="courses-title">Courses de l’édition</h2><span class="subtle">${edition.races.length} courses · ${edition.city}</span></div>
    <table role="table">
      <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Course</th><th scope="col" role="columnheader">Départ</th><th scope="col" role="columnheader">Inscriptions / places</th><th scope="col" role="columnheader" class="num">À examiner</th></tr></thead>
      <tbody role="rowgroup">${edition.races.map((race) => `<tr role="row">
        <td role="cell">${action(race.name + ' ' + arrow(), 'course-' + race.id, 'table-button')}</td>
        <td role="cell">${race.time}</td>
        <td role="cell" class="capacity">${format(race.count)} / ${format(race.capacity)}
          <progress value="${race.count}" max="${race.capacity}" aria-label="Remplissage du ${race.name}"></progress>
        </td>
        <td role="cell" class="num">${race.toReview
          ? action(format(race.toReview) + '<span class="small-screen-label"> à examiner</span>', 'dossiers-' + race.id, 'table-button')
          : '0<span class="small-screen-label"> à examiner</span>'}
        </td>
      </tr>`).join('')}</tbody>
    </table>
  </section>`;
}

function runnerRows(runners) {
  return `<ul class="results">${runners.map((runner) => {
    const race = edition.races.find((item) => item.id === runner.race);
    return `<li><div><strong>${runner.name}</strong><small>${race.name} · ${runner.when}</small></div>
      <span class="runner-status${runner.status === 'Confirmée' ? ' confirmed' : ''}">${runner.status}</span></li>`;
  }).join('')}</ul>`;
}

function recent() {
  return `<section class="recent" aria-labelledby="recent-title">
    <div class="section-head"><h2 id="recent-title">Dernières inscriptions</h2>${action('Consulter le registre', 'inscriptions', 'table-button')}</div>
    ${edition.recent.length ? runnerRows(edition.recent) : '<p class="empty">Aucune inscription pour cette édition.</p>'}
  </section>`;
}

function home() {
  return pageHeading('Tableau de bord', 'Club Zianides · Saison 2026–2027',
    '<a class="button primary" href="../originaux/51.html"><span aria-hidden="true">+</span> Créer un événement</a>') +
    context() + metrics() + `<div class="dashboard-grid">
      <div>${chart()}<div class="overview-courses">${courses()}</div></div>
      <div class="side-panel">${tasks()}${recent()}</div>
    </div>`;
}

function eventList() {
  const query = normalize(search);
  return editions.filter((item) => normalize(item.name + ' ' + item.city).includes(query));
}

function refreshPortfolio() {
  const items = eventList();
  const list = main.querySelector('.event-list');
  list.innerHTML = items.map((item) => `<li><a class="event-row" href="${destination('edition', item.id)}">
    <time class="date-mark" datetime="${item.date}">${shortDate.format(new Date(item.date))}</time>
    <span><strong>${item.name}</strong><small>${item.city} · ${item.status}</small></span>${arrow()}
  </a></li>`).join('');
  main.querySelector('.portfolio-empty').hidden = items.length > 0;
}

function portfolio() {
  return pageHeading('Mes événements', 'Les éditions du Club Zianides.',
    sourceLink('../originaux/51.html', 'Créer un événement')) +
    `<label for="event-search">Rechercher une édition</label>
    <input id="event-search" type="search" placeholder="Nom ou commune">
    <ul class="event-list"></ul><p class="empty portfolio-empty" role="status" hidden>Aucune édition ne correspond à la recherche.</p>`;
}

function openDetail(key, trigger, linkedHash = '') {
  const [kind, ...id] = key.split('-');
  const race = edition.races.find((item) => item.id === id.join('-'));
  const task = edition.tasks.find((item) => item.id === key);
  let title;
  let body;
  if (kind === 'compte') {
    title = 'Mon compte';
    body = '<p><strong>Rachid B.</strong><br>Directeur de course · Club Zianides</p>' +
      sourceLink('../originaux/74.html', 'Voir la fiche organisation dans Stitch');
  } else if (kind === 'course' && race) {
    title = race.name;
    body = `<p>${edition.name} · ${edition.city}</p><p><strong>${race.km} km</strong> · ${race.time}<br>${race.start}</p>
      <p>${format(race.count)} inscrits sur ${format(race.capacity)} places.</p>` +
      sourceLink(race.source, 'Ouvrir la fiche course dans Stitch');
  } else if (kind === 'inscriptions' || kind === 'dossiers') {
    const waitingOnly = kind === 'dossiers';
    const rows = edition.recent.filter((runner) => (!race || runner.race === race.id) && (!waitingOnly || runner.status === 'À examiner'));
    const count = sum((race ? [race] : edition.races).map((item) => waitingOnly ? item.toReview : item.count));
    title = waitingOnly ? 'Dossiers à examiner' : 'Registre des inscriptions';
    body = `<p>${edition.name}${race ? ' · ' + race.name : ' · Toutes les courses'}</p>
      <p><strong>${format(count)}</strong> ${waitingOnly ? 'dossiers en attente' : 'inscriptions au total'}</p>
      ${rows.length ? '<h3>Extrait des inscriptions récentes</h3>' + runnerRows(rows) : '<p>Aucune ligne récente à afficher.</p>'}` +
      sourceLink(edition.source && (waitingOnly ? '../originaux/28.html' : '../originaux/43.html'), waitingOnly ? 'Voir le traitement dans Stitch' : 'Voir le registre dans Stitch');
  } else if (task) {
    title = task.label;
    body = `<p>${edition.name} · ${task.note}</p><ul class="results">${task.rows.map((row) => `<li>${row}</li>`).join('')}</ul>` +
      sourceLink(task.anchor, 'Ouvrir l’étape correspondante dans Stitch');
  } else {
    return;
  }
  document.querySelector('#detail-title').textContent = title;
  document.querySelector('#detail-body').innerHTML = body;
  dialogTrigger = trigger;
  dialog.dataset.linkedHash = linkedHash;
  dialog.showModal();
}

function updateSearchResults() {
  const destinations = [
    ['Mes événements', 'Organisation', destination('evenements')],
    ['Statistiques', 'Organisation', destination('statistiques')],
    ...editions.flatMap((item) => [
      [item.name, item.city, destination('edition', item.id)],
      ...item.races.map((race) => [race.name, item.name, destination('edition', item.id) + '/course-' + race.id]),
    ]),
  ];
  const query = normalize(quickQuery.value).split(/\s+/);
  const matches = destinations.filter(([label, context]) =>
    query.every((word) => normalize(label + ' ' + context).includes(word))
  );
  quickSearch.querySelector('.search-results').innerHTML = matches.map(([label, context, href]) =>
    `<li><a href="${href}"><strong>${label}</strong><small>${context}</small></a></li>`
  ).join('');
  quickSearch.querySelector('.search-empty').hidden = matches.length > 0;
}

function openSearch() {
  if (quickSearch.open || dialog.open) return;
  quickQuery.value = '';
  updateSearchResults();
  quickSearch.showModal();
}

function render() {
  const [page, id, detail] = location.hash.slice(1).split('/');
  view = Object.hasOwn(views, page) ? page : 'accueil';
  edition = editions.find((item) => item.id === id) || editions[0];
  document.querySelector('#breadcrumb').textContent = 'Espace organisateur / ' + views[view];
  navLinks.forEach((link) => {
    const route = link.getAttribute('href').split('/')[0].slice(1);
    link.href = destination(route);
    if (route === (view === 'edition' ? 'evenements' : view)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelector('.brand').href = destination('accueil');

  if (view === 'evenements') {
    main.innerHTML = portfolio();
    main.querySelector('#event-search').value = search;
    refreshPortfolio();
  } else if (view === 'edition') {
    main.innerHTML = pageHeading(edition.name, 'Vue d’ensemble de l’édition',
      sourceLink(edition.source, 'Voir l’édition dans Stitch')) +
      `<p class="context-meta">${longDate.format(new Date(edition.date))} · ${edition.city} · <strong>${edition.status}</strong></p>` +
      metrics() + `<div class="dashboard-grid">${courses()}${tasks()}</div>` + recent();
  } else if (view === 'statistiques') {
    main.innerHTML = pageHeading('Statistiques', 'Inscriptions et occupation des courses.') +
      context() + metrics() + `<div class="stats-chart">${chart()}</div>` + courses();
  } else {
    main.innerHTML = home();
  }
  refreshChart();
  if (view === 'edition' && detail) {
    const trigger = [...main.querySelectorAll('.courses [data-detail]')].find((button) => button.dataset.detail === detail);
    if (trigger) {
      openDetail(detail, trigger, location.hash);
    }
  }
  if (restoreSelect) {
    restoreSelect = false;
    main.querySelector('#edition-select')?.focus({ preventScroll: true });
  }
}

document.addEventListener('click', (event) => {
  const detail = event.target.closest('[data-detail]');
  if (detail) openDetail(detail.dataset.detail, detail);

  const option = event.target.closest('[data-period]');
  if (option) {
    days = Number(option.dataset.period);
    main.querySelectorAll('[data-period]').forEach((button) => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.period) === days));
    });
    refreshChart();
  }
});

main.addEventListener('change', (event) => {
  if (event.target.id === 'edition-select') {
    restoreSelect = true;
    location.hash = destination(view, event.target.value);
  }
});
main.addEventListener('input', (event) => {
  if (event.target.id === 'event-search') {
    search = event.target.value;
    refreshPortfolio();
  }
});
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(sidebar.classList.toggle('expanded')));
});
document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});
searchButton.addEventListener('click', openSearch);
quickQuery.addEventListener('input', updateSearchResults);
quickQuery.addEventListener('keydown', (event) => {
  if (!['ArrowDown', 'Enter'].includes(event.key)) return;
  const first = quickSearch.querySelector('.search-results a');
  if (!first) return;
  event.preventDefault();
  if (event.key === 'Enter') first.click();
  else first.focus();
});
quickSearch.addEventListener('click', (event) => {
  if (event.target.closest('.search-results a')) quickSearch.close();
});
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openSearch();
  }
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  if (dialog.dataset.linkedHash === location.hash) history.replaceState(null, '', destination('edition'));
  if (dialogTrigger?.isConnected) dialogTrigger.focus();
});
window.addEventListener('hashchange', () => {
  if (quickSearch.open) quickSearch.close();
  if (dialog.open) dialog.close();
  sidebar.classList.remove('expanded');
  menu.setAttribute('aria-expanded', 'false');
  const changingScope = restoreSelect;
  render();
  if (!changingScope && !dialog.open) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
});
window.addEventListener('resize', drawChart);
render();
