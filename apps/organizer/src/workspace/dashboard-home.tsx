import { ArrowDownRight, ArrowRight, ArrowUpRight, Bell, CalendarDays, Flag, MapPin, Pencil, Plus, Ticket, Users } from 'lucide-react';
import Image from 'next/image';
import { byEventDate, hasEnded, todayInAlgeria } from './event-timing';
import { editionDate, type Workspace } from './model';
import { NoticeList, type Notice } from './notifications';
import type { Account, Catalog } from './repository';
import { ProfileAvatar } from './organizer-profile';
import { eventLink } from './scope';
import { isEnrolled, staffLink, wireframeLink, type WireEdition } from './wireframe-data';

type Appointment = { title: string; at: string; location: string; href: string; edition: string; eventId: string };

function appointments(events: Workspace[], today: string, editions?: Record<string, WireEdition>) {
  if (editions) return events.filter(event => !hasEnded(event, today)).flatMap(event => {
    const wire = editions[event.id];
    const base = { edition: event.edition.name, eventId: event.id };
    const milestones = [
      ['Ouverture des inscriptions', event.edition.registrationDay, 'inscriptions'],
      ['Check-in', event.edition.checkInDay, 'terrain'],
      ['Événement', event.edition.day, 'accueil'],
    ] as const;
    return [
      ...milestones.flatMap(([title, day, view]) => day && day >= today ? [{
        ...base, title, at: day, location: event.edition.city, href: eventLink(event.id, view),
      }] : []),
      ...wire.courses.filter(course => course.start.slice(0, 10) >= today).map(course => ({
        ...base, title: 'Départ · ' + course.name, at: course.start, location: course.departure,
        href: wireframeLink(event.id, 'courses', { courseId: course.id, waveId: '' }),
      })),
      ...wire.pickups.filter(item => item.start && event.edition.day >= today).map(item => ({
        ...base, title: item.desk, at: event.edition.day + 'T' + item.start, location: item.address ?? '',
        href: wireframeLink(event.id, 'retraits', item) + '&cible=' + encodeURIComponent(item.id),
      })),
    ];
  }).sort((a, b) => a.at.localeCompare(b.at));
  return events.filter(event => event.edition.publication !== 'draft' && !hasEnded(event, today)).flatMap(event => [
    ...event.races.filter(race => race.start && race.start.slice(0, 10) >= today).map(race => ({
      title: 'Départ · ' + race.name, at: race.start, location: race.departure,
      href: eventLink(event.id, 'courses', 'Événement/' + race.name), edition: event.edition.name, eventId: event.id,
    })),
    ...event.sessions.filter(session => session.end.slice(0, 10) >= today).map(session => ({
      title: session.name, at: session.start, location: session.place,
      href: eventLink(event.id, 'retraits', session.id), edition: event.edition.name, eventId: event.id,
    })),
  ]).sort((a, b) => a.at.localeCompare(b.at));
}

function phase(event: Workspace, today: string) {
  if (event.edition.publication === 'draft') return 'Brouillon';
  if (hasEnded(event, today)) return 'Terminé';
  if (event.edition.day && event.edition.day <= today) return 'En cours';
  return 'À venir';
}

function EventFocus({ event, today, next, onCreate }: {
  event?: Workspace;
  today: string;
  next?: Appointment;
  onCreate?: () => void;
}) {
  if (!event) return <section className="dashboard-focus dashboard-focus-empty" aria-labelledby="dashboard-focus-title">
    <Flag size={25} aria-hidden="true" />
    <h2 id="dashboard-focus-title">Votre prochain événement</h2>
    <p>Retrouvez ici l’événement à préparer et ses prochains rendez-vous.</p>
    {onCreate ? <button type="button" onClick={onCreate}>Créer un événement <ArrowRight size={17} aria-hidden="true" /></button> :
      <a href="#vue=evenements">Mes événements <ArrowRight size={17} aria-hidden="true" /></a>}
  </section>;

  const { edition } = event;
  const status = phase(event, today);
  const intro = { 'En cours': 'Événement en cours', 'À venir': 'Prochain événement', Brouillon: 'Brouillon à reprendre', Terminé: 'Événement terminé' }[status];
  return <section className="dashboard-focus" aria-labelledby="dashboard-focus-title">
    <div className="dashboard-focus-main">
      <div>
        <p className="dashboard-focus-phase"><span aria-hidden="true" />{intro}</p>
        <h2 id="dashboard-focus-title">{edition.name}</h2>
        <div className="dashboard-focus-meta">
          <span><CalendarDays size={16} aria-hidden="true" />{editionDate(edition.day)}</span>
          <span><MapPin size={16} aria-hidden="true" />{edition.city}</span>
          {edition.registrationPending && <span><Ticket size={16} aria-hidden="true" />Inscriptions à venir</span>}
        </div>
      </div>
      {edition.photo && <Image className="dashboard-focus-photo" src={edition.photo} alt="" width={108} height={126} unoptimized />}
    </div>
    <div className="dashboard-focus-actions">
      <a className="dashboard-focus-open" href={eventLink(event.id)}>{status === 'Brouillon' ? 'Reprendre la préparation' : 'Ouvrir l’événement'} <ArrowUpRight size={17} aria-hidden="true" /></a>
      <a className="dashboard-focus-jump" href={eventLink(event.id, status === 'En cours' ? 'terrain' : status === 'Brouillon' ? 'courses' : 'inscriptions')}>
        {status === 'En cours' ? 'Console Jour J' : status === 'Brouillon' ? 'Courses et SAS' : 'Inscriptions'} <ArrowRight size={16} aria-hidden="true" />
      </a>
    </div>
    {next && <a className="dashboard-focus-next" href={next.href}>
      <CalendarDays size={18} aria-hidden="true" />
      <span><small>Prochain rendez-vous</small><strong>{next.title} — {editionDate(next.at.slice(0, 10))}{next.at.includes('T') && ', ' + next.at.slice(11, 16)}</strong></span>
      <ArrowDownRight size={18} aria-hidden="true" />
    </a>}
  </section>;
}

function OrganizerProfile({ account, edit }: { account: Account; edit: () => void }) {
  return <section className="dashboard-profile" aria-labelledby="dashboard-profile-title">
    <div className="dashboard-profile-heading">
      <h2 id="dashboard-profile-title"><a href="#vue=profil">Mon profil</a></h2>
      <button type="button" onClick={edit}><Pencil size={15} aria-hidden="true" /> Modifier</button>
    </div>
    <div className="dashboard-profile-person">
      <ProfileAvatar account={account} size={48} />
      <div><strong>{account.name}</strong><span>{account.organization}</span></div>
    </div>
    <dl>
      <div><dt>E-mail</dt><dd>{account.email}</dd></div>
      {account.phone && <div><dt>Téléphone</dt><dd>{account.phone}</dd></div>}
      {account.city && <div><dt>Siège</dt><dd>{account.city}</dd></div>}
    </dl>
  </section>;
}

export function WireStatistics({ events, editions, compact = false }: {
  events: Workspace[]; editions: Record<string, WireEdition>; compact?: boolean;
}) {
  const people = Object.values(editions).flatMap(edition => edition.participants.filter(isEnrolled));
  const totals = [
    ['Événements', events.length], ['Inscriptions', people.length],
    ['Dossards remis', people.filter(item => item.pickedUp).length],
    ['Présences', people.filter(item => item.checkedIn).length],
  ];
  return <section className="wire-statistics">
    {compact ? <div className="dashboard-section-title"><h2>Activité</h2>
      <a href="#vue=stats">Statistiques <ArrowUpRight size={16} /></a></div> : <h1>Statistiques</h1>}
    <dl className="wire-totals">{totals.map(([label, count]) =>
      <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}</dl>
    {!compact && events.map(event => {
      const wire = editions[event.id];
      return <section key={event.id}>
        <h2><a href={eventLink(event.id)}>{event.edition.name}</a></h2>
        {wire.courses.length ? <div className="wire-breakdown">{wire.courses.map(course =>
          <a key={course.id} href={wireframeLink(event.id, 'inscriptions', { courseId: course.id, waveId: '' })}>
            <strong>{course.name}</strong>
            <span>Inscrits · {wire.participants.filter(item => isEnrolled(item) && item.courseId === course.id).length}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>)}</div> : <a className="wire-link" href={eventLink(event.id, 'courses')}>Voir le programme <ArrowRight size={16} /></a>}
      </section>;
    })}
  </section>;
}

export function DashboardHome({ catalog, editions, selected, onCreate, onAccount, onNotifications, notices, isRead, openNotice, uncoveredPosts }: {
  catalog: Catalog;
  editions?: Record<string, WireEdition>;
  selected: string;
  onCreate?: () => void;
  uncoveredPosts: number;
  onAccount: () => void;
  onNotifications: () => void;
  notices: Notice[];
  isRead: (notice: Notice) => boolean;
  openNotice: (notice: Notice) => void;
}) {
  const today = todayInAlgeria();
  const events = [...catalog.events].sort(byEventDate);
  const active = events.filter(event => !hasEnded(event, today) && event.edition.publication !== 'draft');
  const focus = events.find(event => event.id === selected)
    ?? active.find(event => phase(event, today) === 'En cours')
    ?? active[0]
    ?? events.find(event => event.edition.publication === 'draft');
  const agenda = appointments(events, today, editions);
  const otherEvents = [...events].filter(event => event !== focus).sort((a, b) =>
    Number(hasEnded(a, today)) - Number(hasEnded(b, today)) || byEventDate(a, b)
  );
  const activity = [...notices].sort((a, b) => Number(isRead(a)) - Number(isRead(b))).slice(0, 4);

  return (
    <div className="organizer-dashboard">
      <header className="dashboard-title">
        <div><h1>Tableau de bord</h1><p>{editionDate(today)}</p></div>
        <div className="dashboard-title-actions">
          {!editions && <a href="#vue=stats">Statistiques</a>}
          {focus && onCreate && <button type="button" className="primary" title="Créer un événement" aria-label="Créer un événement" onClick={onCreate}><Plus size={18} aria-hidden="true" />{editions ? 'Bouton' : 'Créer un événement'}</button>}
        </div>
      </header>
      <div className="dashboard-layout">
        <div className="dashboard-column">
          <EventFocus event={focus} today={today} next={agenda.find(item => item.eventId === focus?.id)} onCreate={onCreate} />
          <section className="dashboard-events" aria-labelledby="dashboard-events-title">
            <div className="dashboard-section-title"><h2 id="dashboard-events-title">Mes événements</h2><a href="#vue=evenements">Tout voir <ArrowRight size={16} aria-hidden="true" /></a></div>
            {otherEvents.length ? <ul className="dashboard-event-list">
              {otherEvents.slice(0, 4).map(event => <li key={event.id}>
                <a href={eventLink(event.id)}>
                  <span className="dashboard-event-icon">
                    {event.edition.photo ? <Image src={event.edition.photo} alt="" width={48} height={48} unoptimized /> : <Flag size={19} aria-hidden="true" />}
                  </span>
                  <span><strong>{event.edition.name}</strong><small>{editionDate(event.edition.day)} · {event.edition.city}</small></span>
                  <span className="dashboard-event-status" data-draft={event.edition.publication === 'draft'}>{phase(event, today)}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </li>)}
            </ul> : <p className="dashboard-empty">{focus ? 'Aucun autre événement.' : 'Aucun événement dans votre organisation.'}</p>}
          </section>
          {(agenda.length > 0 || !editions) && <section className="dashboard-agenda" aria-labelledby="dashboard-agenda-title">
            <div className="dashboard-section-title"><h2 id="dashboard-agenda-title">Agenda</h2></div>
            {agenda.length ? <ul className="dashboard-agenda-list">
              {agenda.slice(0, 4).map(item => <li key={item.href + item.at + item.title}>
                <a href={item.href}>
                  <time dateTime={item.at}><strong>{item.at.slice(11, 16)}</strong><small>{editionDate(item.at.slice(0, 10))}</small></time>
                  <span><strong>{item.title}</strong><small>{item.edition}{item.location && ' · ' + item.location}</small></span>
                  <ArrowRight size={17} aria-hidden="true" />
                </a>
              </li>)}
            </ul> : <p className="dashboard-empty">Aucun départ ou retrait programmé.</p>}
          </section>}
        </div>
        <div className="dashboard-column">
          <section className="dashboard-activity" aria-labelledby="dashboard-activity-title">
            <div className="dashboard-section-title">
              <h2 id="dashboard-activity-title"><Bell size={20} aria-hidden="true" />Notifications</h2>
              <button type="button" onClick={onNotifications}>Voir tout <ArrowUpRight size={16} aria-hidden="true" /></button>
            </div>
            {activity.length ? <NoticeList notices={activity} isRead={isRead} open={openNotice} /> :
              <p className="dashboard-empty">Vous êtes à jour.</p>}
            {uncoveredPosts > 0 && <a className="wire-link dashboard-staff-link" href={staffLink()}>
              <Users size={16} aria-hidden="true" />{uncoveredPosts} {uncoveredPosts === 1 ? 'poste à couvrir' : 'postes à couvrir'}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>}
          </section>
          {editions ? <WireStatistics events={events} editions={editions} compact /> : <OrganizerProfile account={catalog.account} edit={onAccount} />}
        </div>
      </div>
    </div>
  );
}
