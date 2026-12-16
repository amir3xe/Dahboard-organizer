'use client';
import {
  Activity,
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChartColumn,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Search,
  Settings,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { DashboardHome, WireStatistics } from './dashboard-home';
import { CreateEvent } from './create-event';
import { Panel } from './dialog';
import { EventHeader } from './event-header';
import { CreateEventBasics, EventWireframe, WireframeEventHeader } from './event-wireframe';
import { acceptsWave, allWireCourses, participantName, rewardsLink, seedWireEdition, staffLink, wireframeLink, wireframeScope, type WireEdition } from './wireframe-data';
import { CourseWizard } from './wireframe-forms';
import { AddAction, useSelectionScroll } from './wireframe-ui';
import { WireStaff } from './wireframe-staff';
import { byEventDate, hasEnded, todayInAlgeria } from './event-timing';
import { Field } from './field';
import { matches, normalize, type Save, type Workspace } from './model';
import { eventNotices, NotificationPanel, useReadNotices } from './notifications';
import { Organization } from './organization';
import { Overview } from './overview';
import { Pickups } from './pickups';
import { defaultPortfolio, Portfolio } from './event-portfolio';
import { AccountPanel, Statistics, type Update } from './portfolio';
import { OrganizerProfilePage, ProfileAvatar } from './organizer-profile';
import { Registrations } from './registrations';
import { emptyEvent, loadCatalog, subscribeCatalog, type Catalog } from './repository';
import { RuleScreen } from './rules';
import { eventLink, paths, Scope } from './scope';
const eventViews = [
  ['accueil', 'Vue d’ensemble'],
  ['publication', 'Page publique'],
  ['courses', 'Courses et SAS'],
  ['inscriptions', 'Inscriptions'],
  ['finances', 'Finances'],
  ['communication', 'Communication'],
  ['retraits', 'Dossards'],
  ['recompenses', 'Récompenses'],
  ['equipe', 'Équipe'],
  ['terrain', 'Jour J'],
] as const;
const primaryViews = ['accueil', 'courses', 'inscriptions', 'retraits', 'terrain'];
const viewLabels: Record<string, string> = {
  pilotage: 'Tableau de bord',
  evenements: 'Mes événements',
  staff: 'Staff',
  profil: 'Mon profil',
  stats: 'Statistiques',
  ...Object.fromEntries(eventViews),
};
function getRoute() {
  const p = new URLSearchParams(location.hash.slice(1));
  const view = p.get('vue') ?? 'pilotage';
  const id = p.get('event') ?? (eventViews.some(([v]) => v === view) ? 'casbah' : '');
  const preset = p.get('filtre');
  const target = p.get('cible') ?? '';
  return {
    view,
    event: id,
    item: p.get('id') ?? '',
    target,
    participant: p.get('participant') ?? '',
    post: p.get('poste') ?? '',
    category: p.get('categorie') ?? '',
    scope: { courseId: p.get('course') ?? '', waveId: acceptsWave(view, target) ? p.get('sas') ?? '' : '' },
    preset: preset === 'dossiers' || preset === 'paiements' || preset === 'annulees' || preset === 'sans-sas' ? preset : '',
    management: new URLSearchParams(location.search).get('mode') === 'gestion' || p.has('id'),
  } as const;
}
function WorkspaceContent({
  data,
  route,
  save,
  nav,
}: Readonly<{
  data: Workspace;
  route: ReturnType<typeof getRoute>;
  save: Save;
  nav: (v: string, item?: string) => void;
}>) {
  switch (route.view) {
    case 'inscriptions':
      return (
        <Registrations
          data={data}
          key={route.preset}
          open={route.item}
          preset={route.preset === 'dossiers' || route.preset === 'paiements' ? route.preset : ''}
          save={save}
          setOpen={(id) => nav('inscriptions', id)}
        />
      );
    case 'courses':
      return (
        <RuleScreen
          data={data}
          path={paths(data).includes(route.item) ? route.item : 'Événement'}
          save={save}
          select={(p) => nav('courses', p)}
        />
      );
    case 'retraits':
      return (
        <Pickups
          data={data}
          save={save}
          select={(id) => nav('retraits', id)}
          selected={route.item}
        />
      );
    case 'terrain':
      return <Field data={data} save={save} />;
    case 'equipe':
      return (
        <Organization
          data={data}
          save={save}
          section={route.item}
          select={(item) => nav('equipe', item)}
        />
      );
    default:
      return <Overview data={data} save={save} />;
  }
}
function searchCatalog(catalog: Catalog, q: string, editions?: Record<string, WireEdition>) {
  if (editions) return catalog.events.flatMap(event => {
    const { courses, participants, pickups } = editions[event.id];
    const hint = event.edition.name;
    return [
      { label: hint, hint: event.edition.city, url: eventLink(event.id) },
      ...courses.map(course => ({ label: course.name, hint,
        url: wireframeLink(event.id, 'courses', { courseId: course.id, waveId: '' }) })),
      ...participants.map(person => ({ label: participantName(person) + (person.bib ? ' · #' + person.bib : ''), hint,
        url: wireframeLink(event.id, 'inscriptions', person) + '&cible=' + encodeURIComponent(person.id) })),
      ...pickups.map(item => ({ label: item.desk, hint: [hint, courses.find(c => c.id === item.courseId)?.name, item.address].filter(Boolean).join(' · '),
        url: wireframeLink(event.id, 'retraits', item) + '&cible=' + encodeURIComponent(item.id) })),
    ];
  }).filter(result => normalize(result.label + ' ' + result.hint).includes(normalize(q))).slice(0, 30);
  return catalog.events
    .flatMap((w) => [
      { label: w.edition.name, hint: w.edition.city, url: eventLink(w.id) },
      ...w.races.map((r) => ({
        label: r.name,
        hint: w.edition.name,
        url: eventLink(w.id, 'courses', 'Événement/' + r.name),
      })),
      ...w.sessions.map((s) => ({
        label: s.name,
        hint: s.place,
        url: eventLink(w.id, 'retraits', s.id),
      })),
      ...w.runners
        .filter((r) => matches(r, q))
        .map((r) => ({
          label: r.name + ' · #' + r.bib,
          hint: w.edition.name,
          url: eventLink(w.id, 'inscriptions', r.id),
          matched: true,
        })),
    ])
    .filter((r) => 'matched' in r || normalize(r.label + ' ' + r.hint).includes(normalize(q)))
    .slice(0, 30);
}

function DashboardBreadcrumb({ view, edition }: Readonly<{ view: string; edition?: Workspace }>) {
  const sections: Record<string, string> = {
    stats: 'Statistiques',
    pilotage: 'Tableau de bord',
    staff: 'Staff',
    profil: 'Mon profil',
  };
  return (
    <span>
      <a href="#vue=pilotage">Organisation</a>
      <ChevronRight size={14} />
      {sections[view] ?? <a href="#vue=evenements">Mes événements</a>}
      {edition && (
        <>
          <ChevronRight size={14} />
          <a href={eventLink(edition.id)}>{edition.edition.name}</a>
        </>
      )}
    </span>
  );
}

function OrganizerNavigation({
  inEdition,
  view,
  onAccount,
  events,
  current,
  courses,
}: Readonly<{ courses?: React.ReactNode; inEdition: boolean; view: string; onAccount: () => void; events: Workspace[]; current?: string }>) {
  return (
    <nav aria-label="Navigation principale">
      <a
        aria-current={view === 'pilotage' ? 'page' : undefined}
        href="#vue=pilotage" title="Tableau de bord"
      >
        <LayoutDashboard size={18} />
        Tableau de bord
      </a>
      <div className="workspace-event-nav">
        <a aria-current={view === 'evenements' || inEdition ? 'page' : undefined} href="#vue=evenements" title="Mes événements">
          <CalendarDays size={18} />
          Mes événements
        </a>
        {inEdition && <SidebarEvents events={events} current={current} courses={courses} />}
      </div>
      <a href="#vue=stats" title="Statistiques" aria-current={view === 'stats' ? 'page' : undefined}>
        <ChartColumn size={18} aria-hidden="true" />Statistiques
      </a>
      <a aria-current={view === 'staff' ? 'page' : undefined} href={staffLink()} title="Staff">
        <Users size={18} aria-hidden="true" />
        Staff
      </a>
      <button type="button" className="workspace-settings" title="Paramètres" aria-label="Paramètres de l’organisation" onClick={onAccount}>
        <Settings size={18} aria-hidden="true" />
        <span>Paramètres</span>
      </button>
    </nav>
  );
}

function SidebarEvents({ events, current, courses }: { events: Workspace[]; current?: string; courses?: React.ReactNode }) {
  const today = todayInAlgeria();
  const destinations = [...events].sort((a, b) =>
    Number(hasEnded(a, today)) - Number(hasEnded(b, today)) || byEventDate(a, b)
  );
  if (!destinations.length) return null;

  const ordered = destinations.slice(0, 5);
  const active = destinations.find(event => event.id === current);
  if (active && !ordered.includes(active)) ordered.splice(4, 1, active);
  return (
    <ul className="workspace-event-list" aria-label="Raccourcis vers mes événements">
      {ordered.map(event => (
        <li key={event.id}><a href={eventLink(event.id)} aria-current={event.id === current ? 'location' : undefined}>
          {event.edition.name}
        </a>{current === event.id && courses}</li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const [catalog, setCatalog] = useState<Catalog | null>(null),
    [error, setError] = useState(''),
    [route, setRoute] = useState<ReturnType<typeof getRoute>>({
      view: 'pilotage',
      event: '',
      item: '',
      target: '',
      participant: '',
      post: '',
      scope: allWireCourses,
      preset: '',
      category: '',
      management: false,
    }),
    [panel, setPanel] = useState(''),
    [q, setQ] = useState(''),
    [draft, setDraft] = useState<Workspace | null>(null),
    [announcement, setAnnouncement] = useState(''),
    [shortcut, setShortcut] = useState('Ctrl K'),
    [portfolio, setPortfolio] = useState(defaultPortfolio),
    [wireChanges, setWireChanges] = useState<Record<string, WireEdition>>({});
  const portfolioReturn = useRef<{ id: string; top: number } | null>(null);
  const activeRoute = useRef('pilotage');
  const activeEvent = useRef('');
  const activeCourse = useRef('');
  const eventTabs = useSelectionScroll<HTMLElement>(catalog ? route.event + '/' + route.view : '');
  const revision = useRef(0);
  const firstRoute = useRef(true);
  const { isRead, markRead } = useReadNotices();
  const today = todayInAlgeria();
  const refresh = useCallback(async () => {
    const request = ++revision.current;
    try {
      const c = await loadCatalog();
      if (request === revision.current) {
        setCatalog(c);
        setError('');
      }
    } catch {
      if (request === revision.current)
        setError('Impossible de charger les événements depuis le stockage local.');
    }
  }, []);
  useEffect(() => {
    void refresh();
    const hash = () => {
      const next = getRoute();
      const previous = activeRoute.current;
      const coursePage = next.scope.courseId + (next.view === 'courses' ? '/' + next.target : '');
      const changed = next.view !== previous || next.event !== activeEvent.current || activeCourse.current !== coursePage;
      activeCourse.current = coursePage;
      activeRoute.current = next.view;
      activeEvent.current = next.event;
      setRoute(next);
      setPanel('');
      setAnnouncement(viewLabels[next.view] ?? 'Page');
      if (!firstRoute.current && changed) {
        // Land keyboard and screen-reader users on the new screen instead of
        // leaving focus on a link from the previous one.
        requestAnimationFrame(() => {
          const saved = next.view === 'evenements' && previous !== 'evenements' ? portfolioReturn.current : null;
          const target = saved && document.getElementById(saved.id);
          (target || document.getElementById('contenu'))?.focus({ preventScroll: true });
          if (saved && target) window.scrollTo(0, saved.top);
          else window.scrollTo(0, 0);
        });
      }
      firstRoute.current = false;
    };
    hash();
    const unsubscribe = subscribeCatalog(() => void refresh());
    const key = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault();
        setQ('');
        setPanel('search');
      }
    };
    window.addEventListener('hashchange', hash);
    window.addEventListener('keydown', key);
    return () => {
      unsubscribe();
      window.removeEventListener('hashchange', hash);
      window.removeEventListener('keydown', key);
    };
  }, [refresh]);
  useEffect(() => {
    // Show the shortcut users actually have, instead of "Ctrl K" on macOS.
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setShortcut('⌘ K');
  }, []);
  useEffect(() => {
    document.title = (viewLabels[route.view] ?? 'Espace organisateur') + ' · NEJRI';
  }, [route.view]);
  const update: Update = async (change) => {
    const c = await loadCatalog(change);
    revision.current++;
    setCatalog(c);
    setError('');
  };

  const inEdition = eventViews.some(([view]) => route.view === view);
  const prototypeView = ['recompenses', 'finances', 'communication', 'publication'].includes(route.view);
  const wireframeEdition = inEdition && (!route.management || prototypeView);
  const wireEditions = useMemo(() => Object.fromEntries((catalog?.events ?? []).map(event =>
    [event.id, wireChanges[event.id] ?? seedWireEdition(event)]
  )), [catalog, wireChanges]);
  const examples = route.management ? undefined : wireEditions;
  const displayCatalog = catalog && examples ? {
    ...catalog,
    events: catalog.events.map(event => {
      const change = wireChanges[event.id];
      if (!change) return event;
      const publication = !('publishedPage' in change) ? event.edition.publication : change.publishedPage ? 'published' as const : 'draft' as const;
      return { ...event, edition: { ...event.edition, ...change.schedule, publication } };
    }),
  } : catalog;
  const data = displayCatalog?.events.find(w => w.id === route.event);
  const notices = displayCatalog ? eventNotices(displayCatalog.events, today, examples) : [];
  const unread = notices.filter(notice => !isRead(notice)).length;
  const wireEdition = wireEditions[route.event];
  const wireScope = wireframeScope(wireEdition?.courses ?? [], route.scope);
  const missingCourse = route.view === 'courses' && !!route.scope.courseId && !wireScope.courseId;
  const updateWire = (id: string, change: (edition: WireEdition) => WireEdition) => {
    if (wireEditions[id]) setWireChanges(current => ({ ...current, [id]: change(current[id] ?? wireEditions[id]) }));
  };
  const create = () => {
    const draft = emptyEvent();
    if (!route.management) draft.edition.name = '';
    setDraft(draft);
  };
  const Create = route.management ? CreateEvent : CreateEventBasics;
  const [copySource, setCopySource] = useState<WireEdition>();
  const closeDraft = () => { setDraft(null); setCopySource(undefined); };
  const removeEvent = async (id: string) => {
    await update(current => { current.events = current.events.filter(event => event.id !== id); });
    setWireChanges(current => Object.fromEntries(Object.entries(current).filter(([key]) => key !== id)));
    location.hash = 'vue=evenements';
  };
  const save: Save = async (edit) => {
    await update((c) => {
      const w = c.events.find((v) => v.id === route.event);
      if (!w) throw Error('Cette édition est introuvable.');
      edit(w);
      if (wireframeEdition && wireEdition?.schedule) {
        const schedule = { ...wireEdition.schedule };
        for (const key of Object.keys(schedule) as (keyof typeof schedule)[]) {
          if (w.edition[key] !== schedule[key]) delete schedule[key];
          else Object.assign(w.edition, { [key]: catalog?.events.find(item => item.id === route.event)?.edition[key] });
        }
        updateWire(route.event, current => ({ ...current, schedule }));
      }
    });
    return true;
  };
  const nav = (v: string, item = '') => {
    location.hash = eventLink(route.event, v, item, v === 'inscriptions' && (route.preset === 'dossiers' || route.preset === 'paiements') ? route.preset : '');
  };
  let content = error ? null : <p role="status">Chargement de votre organisation…</p>;
  if (catalog) {
    switch (route.view) {
      case 'pilotage':
        content = <DashboardHome catalog={displayCatalog ?? catalog} selected={route.event} onCreate={create} editions={examples}
          uncoveredPosts={Object.values(wireEditions).flatMap(edition => edition.posts.filter(post =>
            edition.members.find(member => member.id === post.memberId)?.access !== 'Actif')).length}
          onAccount={() => setPanel('account')} onNotifications={() => setPanel('notifications')}
          notices={notices} isRead={isRead} openNotice={notice => markRead([notice])} />;
        break;
      case 'stats':
        content = examples ? <WireStatistics events={catalog.events} editions={examples} /> : <Statistics catalog={catalog} />;
        break;
      case 'profil':
        content = <OrganizerProfilePage account={catalog.account} edit={() => setPanel('account')} />;
        break;
      case 'staff':
        content = <WireStaff events={catalog.events} eventId={data?.id ?? ''} postId={route.post} editions={wireEditions} update={updateWire} />;
        break;
      case 'evenements':
        content = <Portfolio catalog={displayCatalog ?? catalog} editions={examples} onCreate={create} showFeatured={route.management} state={portfolio}
          setState={change => setPortfolio(current => ({ ...current, ...change }))}
          remember={id => { portfolioReturn.current = { id, top: window.scrollY }; }} />;
        break;
      default:
        content = data ? (
          route.management && !prototypeView ? <WorkspaceContent data={data} nav={nav} route={route} save={save} /> :
            <EventWireframe missingCourse={missingCourse}
              key={data.id + '/' + wireScope.courseId} eventId={data.id} view={route.view} scope={wireScope} postId={route.post}
              category={route.category} participantId={route.participant} preset={route.preset} target={route.target} edition={wireEdition} save={save}
              duplicate={source => {
                const next = emptyEvent();
                next.edition = { ...data.edition, name: data.edition.name + ' · Copie', day: '', endDay: '', registrationDay: '', checkInDay: '', publication: 'draft' };
                setCopySource(source);
                setDraft(next);
              }} update={change => updateWire(data.id, change)} />
        ) : (
          <p>
            Événement introuvable. <a href="#vue=evenements">Mes événements</a>
          </p>
        );
    }
  }
  const wireframeOverview = wireframeEdition && route.view === 'accueil';
  const course = wireframeEdition && !wireframeOverview && route.view !== 'publication'
    ? wireEdition?.courses.find(item => item.id === wireScope.courseId) : undefined;
  const courseHref = (courseId: string) => {
    const scope = { courseId, waveId: '' };
    const view = ['accueil', 'publication'].includes(route.view) ? 'courses' : route.view;
    const tabs = ['SAS', 'Parcours', 'Conditions', 'Tarifs et quotas', 'attente', 'groupes', 'reservations',
      'Répartition des guichets', 'Matériel et packs', 'remboursements', 'reductions', 'envois', 'Check-in', 'Chronométrage', 'Résultats', 'Attributions', 'Incidents', 'Contacts'];
    const target = tabs.includes(route.target) ? route.target : '';
    const filter = view === 'inscriptions' && route.preset && route.preset !== 'sans-sas' ? '&filtre=' + route.preset : '';
    return wireframeLink(route.event, view, scope, target) + filter;
  };
  const courseLinks = wireframeEdition && wireEdition && <div className="event-course-tree">
    <a href={eventLink(route.event)} aria-current={wireframeOverview ? 'page' : undefined}>Vue d’ensemble</a>
    {wireEdition.courses.map(item => <a key={item.id} href={courseHref(item.id)} aria-current={course?.id === item.id ? 'location' : undefined}>
      {item.name}
    </a>)}
    <AddAction label="Ajouter une course" action={() => setPanel('new-course')} />
  </div>;
  const courseTabs = course ? [['', 'Général'], ['Parcours', 'Parcours'], ['SAS', 'SAS'], ['Conditions', 'Conditions'], ['Tarifs et quotas', 'Tarifs']] :
    [['Conditions', 'Conditions'], ['Tarifs et quotas', 'Tarifs']];
  const contextualTabs = courseTabs.map(([target, title]) => ({
    id: target || 'courses', title, primary: ['', 'Parcours', 'SAS'].includes(target),
    active: !missingCourse && route.view === 'courses' && route.target === target,
    href: wireframeLink(route.event, 'courses', course ? wireScope : allWireCourses, target),
  }));
  const eventDestinations = eventViews.flatMap(([id, title]) => {
    if (wireframeEdition && id === 'courses') return contextualTabs;
    if (course && ['accueil', 'publication'].includes(id)) return [];
    return [{
      id, title, active: route.view === id || (id === 'accueil' && route.view === 'courses' && !course && (!route.target || missingCourse)),
      primary: primaryViews.includes(id) && (!course || id !== 'retraits'),
      href: wireframeEdition && ['publication', 'accueil'].includes(id) ? wireframeLink(route.event, id) :
        id === 'recompenses' ? rewardsLink(route.event, { ...wireScope, category: route.category })
        : wireframeEdition ? wireframeLink(route.event, id, wireScope) : eventLink(route.event, id),
    }];
  });
  const activeTab = eventDestinations.find(item => item.active);
  const editionHeader = data && (route.management && !prototypeView
    ? <EventHeader data={data} save={save} primaryHeading={route.view === 'accueil' || route.view === 'courses'} />
    : <WireframeEventHeader data={data} overview={wireframeOverview} pilotage={route.target === 'pilotage' || route.target === 'cloture'}
        edition={wireEdition} scope={wireScope} save={save} remove={() => removeEvent(data.id)} />);
  const results = panel === 'search' && catalog ? searchCatalog(catalog, q, examples) : [];
  return (
    <div className="shell portfolio-shell workspace-shell" data-wireframe-edition={wireframeEdition || undefined}>
      <a
        className="skip"
        href="#contenu"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('contenu')?.focus();
        }}
      >
        Aller au contenu
      </a>
      <aside>
        <div className="brand">
          <Activity aria-hidden="true" strokeWidth={3} />
          nejri<span>.</span>
        </div>
        <p className="workspace-org">{catalog?.account.organization ?? 'Organisation'}</p>
        <OrganizerNavigation courses={courseLinks} inEdition={inEdition} view={route.view} onAccount={() => setPanel('account')}
          events={catalog?.events ?? []} current={inEdition ? data?.id : undefined} />
      </aside>
      <main id="contenu" tabIndex={-1}>
        <p className="visually-hidden" aria-live="polite">
          {announcement}
        </p>
        <header className="top">
          <DashboardBreadcrumb edition={inEdition ? data : undefined} view={route.view} />
          <div className="top-tools">
            {inEdition && data ? !prototypeView && <a className="workspace-mode-link" href={route.management
              ? '/organisateur' + eventLink(data.id, route.view)
              : '/organisateur?mode=gestion' + eventLink(data.id, route.view)}>
              {route.management ? 'Maquette UX' : 'Vue de gestion'}
            </a> : <small className="local-storage-label">Données de ce navigateur</small>}
            <button className="workspace-search-trigger" aria-label="Recherche"
              onClick={() => {
                setQ('');
                setPanel('search');
              }}
            >
              <Search size={16} />
              <span>Recherche</span> <kbd>{shortcut}</kbd>
            </button>
            {catalog && <button type="button" className="workspace-notifications" onClick={() => setPanel('notifications')}
              aria-label={'Notifications' + (unread ? ', ' + unread + (unread === 1 ? ' non lue' : ' non lues') : '')}
              title="Notifications">
              <Bell size={18} aria-hidden="true" />
              {unread > 0 && <span aria-hidden="true">{unread > 99 ? '99+' : unread}</span>}
            </button>}
            {catalog && <a href="#vue=profil" className="workspace-profile-link" aria-label="Mon profil" title="Mon profil"
              aria-current={route.view === 'profil' ? 'page' : undefined}><ProfileAvatar account={catalog.account} size={32} /></a>}
          </div>
        </header>
        <div className="canvas">
          {error && (
            <p role="alert">
              {error} <button onClick={() => void refresh()}>Réessayer</button>
            </p>
          )}
          {data && catalog && inEdition ? (
            <Scope.Provider key={data.id} value={{ data, account: catalog.account }}>
              {!wireframeEdition && editionHeader}
              {courseLinks && <button type="button" className="course-switcher" aria-haspopup="dialog" onClick={() => setPanel('courses')}>
                {course?.name || data.edition.name}<ChevronDown size={16} aria-hidden="true" />
              </button>}
              {panel === 'courses' && <Panel centered title="Événement et courses" close={() => setPanel('')}>
                <div className="course-switcher-list" onClick={event => {
                  if ((event.target as HTMLElement).closest('a')) setPanel('');
                }}>{courseLinks}</div>
              </Panel>}
              {panel === 'new-course' && <CourseWizard close={() => setPanel('')} save={item => {
                updateWire(data.id, current => ({ ...current, courses: [...current.courses, item] }));
                setPanel('');
                location.hash = wireframeLink(data.id, 'courses', { courseId: item.id, waveId: '' });
              }} />}
              <nav ref={eventTabs} aria-label={course ? 'Navigation de la course' : 'Navigation de l’événement'} className="event-tabs">
                {eventDestinations.map(({id, title, primary, href, active}) => (
                  <a aria-current={active ? 'page' : undefined} data-priority={primary ? id : 'secondary'}
                    href={href} key={id}>{title}</a>
                ))}
                {wireframeEdition && <button type="button" className="event-menu-trigger"
                  aria-haspopup="dialog" aria-expanded={panel === 'sections'} onClick={() => setPanel('sections')}>
                  <span className="event-menu-wide">{activeTab?.primary ? 'Plus' : activeTab?.title}</span>
                  <span className="event-menu-small">{route.view === 'terrain' ? 'Sections' : activeTab?.title}</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </button>}
              </nav>
              {panel === 'sections' && <Panel centered title={course ? 'Sections de la course' : 'Sections de l’événement'} close={() => setPanel('')}>
                <nav className="event-destinations" aria-label="Sections de l’événement">
                  {eventDestinations.map(({id, title, href, active}) => (
                    <a key={id} href={href} aria-current={active ? 'page' : undefined} onClick={() => setPanel('')}>
                      {title}<ChevronRight size={16} aria-hidden="true" />
                    </a>
                  ))}
                </nav>
              </Panel>}
              {wireframeEdition && (course ? <div className="course-context">
                <a href={eventLink(data.id)}>{data.edition.name}</a><ChevronRight size={16} aria-hidden="true" />
                <strong>{course.name}</strong>{course.distance && <span>{course.distance} km</span>}
              </div> : editionHeader)}
              {content}
            </Scope.Provider>
          ) : (
            content
          )}
        </div>
      </main>
      {catalog && panel === 'account' && (
        <AccountPanel account={catalog.account} close={() => setPanel('')} update={update}
          title={route.view === 'profil' ? 'Modifier le profil' : undefined} />
      )}
      {catalog && panel === 'notifications' && (
        <NotificationPanel notices={notices} isRead={isRead} markRead={markRead} close={() => setPanel('')} />
      )}
      {draft && (
        <Create
          close={closeDraft}
          draft={draft}
          save={async (created) => {
            await update((value) => value.events.push(created));
            if (copySource) {
              const copy = { ...seedWireEdition(created), courses: copySource.courses.map(course => ({
                ...course, start: '', signUpFrom: '', signUpTo: '', checkInFrom: '', checkInTo: '',
              })), rewards: copySource.rewards, conditions: copySource.conditions,
                access: copySource.access, price: copySource.price, capacity: copySource.capacity,
                rates: copySource.rates.map(rate => ({ ...rate, start: '', end: '' })),
                supplies: copySource.supplies, packs: copySource.packs };
              setWireChanges(current => ({ ...current, [created.id]: copy }));
            }
            closeDraft();
            location.hash = eventLink(created.id);
          }}
        />
      )}
      {panel === 'search' && (
        <Panel close={() => setPanel('')} title="Rechercher dans l’organisation">
          <div className="editor">
            <label>
              Événement, course, participant ou retrait
              <input autoFocus={true} value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <p className="visually-hidden" aria-live="polite">
              {q ? `${results.length} résultat${results.length > 1 ? 's' : ''}` : ''}
            </p>
            <div className="results">
              {results.map((r) => (
                <button
                  key={r.url}
                  onClick={() => {
                    location.hash = r.url;
                    setPanel('');
                  }}
                >
                  <span>
                    {r.label}
                    <small>{r.hint}</small>
                  </span>
                  <ArrowUpRight size={16} />
                </button>
              ))}
              {!results.length && <p>Aucun résultat.</p>}
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}
