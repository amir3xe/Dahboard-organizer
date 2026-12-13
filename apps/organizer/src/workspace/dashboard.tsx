'use client';
import {
  Activity,
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChevronRight,
  LayoutDashboard,
  Search,
  Settings,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { DashboardHome } from './dashboard-home';
import { CreateEvent } from './create-event';
import { Panel } from './dialog';
import { EventHeader } from './event-header';
import { CreateEventBasics, EventWireframe, WireframeEventHeader } from './event-wireframe';
import { allWireCourses, seedWireEdition, staffLink, wireframeLink, wireframeScope, type WireEdition } from './wireframe-data';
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
import { Registrations } from './registrations';
import { emptyEvent, loadCatalog, subscribeCatalog, type Catalog } from './repository';
import { RuleScreen } from './rules';
import { eventLink, paths, Scope } from './scope';
const eventViews = [
  ['accueil', 'Vue d’ensemble'],
  ['courses', 'Courses et SAS'],
  ['inscriptions', 'Inscriptions'],
  ['retraits', 'Dossards'],
  ['equipe', 'Équipe'],
  ['terrain', 'Jour J'],
] as const;
const viewLabels: Record<string, string> = {
  pilotage: 'Tableau de bord',
  evenements: 'Mes événements',
  staff: 'Staff',
  stats: 'Statistiques',
  ...Object.fromEntries(eventViews),
};
function getRoute() {
  const p = new URLSearchParams(location.hash.slice(1));
  const view = p.get('vue') ?? 'evenements';
  const id = p.get('event') ?? (eventViews.some(([v]) => v === view) ? 'casbah' : '');
  const preset = p.get('filtre');
  return {
    view,
    event: id,
    item: p.get('id') ?? '',
    post: p.get('poste') ?? '',
    scope: { courseId: p.get('course') ?? '', waveId: p.get('sas') ?? '' },
    preset: preset === 'dossiers' || preset === 'paiements' ? preset : '',
    management: new URLSearchParams(location.search).get('mode') === 'gestion' || p.has('id') || p.has('filtre'),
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
          preset={route.preset}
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
function searchCatalog(catalog: Catalog, q: string) {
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
}: Readonly<{ inEdition: boolean; view: string; onAccount: () => void; events: Workspace[]; current?: string }>) {
  return (
    <nav aria-label="Navigation principale">
      <a
        aria-current={view === 'pilotage' ? 'page' : undefined}
        href="#vue=pilotage"
      >
        <LayoutDashboard size={18} />
        Tableau de bord
      </a>
      <div className="workspace-event-nav">
        <a aria-current={view === 'evenements' || inEdition ? 'page' : undefined} href="#vue=evenements">
          <CalendarDays size={18} />
          Mes événements
        </a>
        {inEdition && <SidebarEvents events={events} current={current} />}
      </div>
      <a aria-current={view === 'staff' ? 'page' : undefined} href={staffLink()}>
        <Users size={18} aria-hidden="true" />
        Staff
      </a>
      <button type="button" className="workspace-settings" aria-label="Paramètres de l’organisation" onClick={onAccount}>
        <Settings size={18} aria-hidden="true" />
        <span>Paramètres</span>
      </button>
    </nav>
  );
}

function SidebarEvents({ events, current }: { events: Workspace[]; current?: string }) {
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
        </a></li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const [catalog, setCatalog] = useState<Catalog | null>(null),
    [error, setError] = useState(''),
    [route, setRoute] = useState<ReturnType<typeof getRoute>>({
      view: 'evenements',
      event: '',
      item: '',
      post: '',
      scope: allWireCourses,
      preset: '',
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
  const activeRoute = useRef('evenements');
  const activeEvent = useRef('');
  const eventTabs = useRef<HTMLElement>(null);
  const revision = useRef(0);
  const firstRoute = useRef(true);
  const { isRead, markRead } = useReadNotices();
  const today = todayInAlgeria();
  const notices = useMemo(() => catalog ? eventNotices(catalog.events, today) : [], [catalog, today]);
  const unread = notices.filter(notice => !isRead(notice)).length;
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
      const changed = next.view !== previous || next.event !== activeEvent.current;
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
          else if (next.view !== previous) window.scrollTo(0, 0);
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
  useEffect(() => {
    const tabs = eventTabs.current;
    const selected = tabs?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!tabs || !selected) return;
    const viewport = tabs.getBoundingClientRect();
    const bounds = selected.getBoundingClientRect();
    if (bounds.right > viewport.right) tabs.scrollLeft += bounds.right - viewport.right;
    if (bounds.left < viewport.left) tabs.scrollLeft -= viewport.left - bounds.left;
  }, [route.view, route.event, catalog]);
  const update: Update = async (change) => {
    const c = await loadCatalog(change);
    revision.current++;
    setCatalog(c);
    setError('');
  };
  const data = catalog?.events.find((w) => w.id === route.event);
  const inEdition = eventViews.some(([view]) => route.view === view);
  const wireframeEdition = inEdition && !route.management;
  const wireEditions = useMemo(() => Object.fromEntries((catalog?.events ?? []).map(event =>
    [event.id, wireChanges[event.id] ?? seedWireEdition(event)]
  )), [catalog, wireChanges]);
  const wireEdition = wireEditions[route.event];
  const wireScope = wireframeScope(wireEdition?.courses ?? [], route.scope);
  const updateWire = (id: string, change: (edition: WireEdition) => WireEdition) => {
    if (wireEditions[id]) setWireChanges(current => ({ ...current, [id]: change(current[id] ?? wireEditions[id]) }));
  };
  const create = () => setDraft(emptyEvent());
  const Create = route.management ? CreateEvent : CreateEventBasics;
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
    });
    return true;
  };
  const nav = (v: string, item = '') => {
    location.hash = eventLink(route.event, v, item, v === 'inscriptions' ? route.preset : '');
  };
  let content = error ? null : <p role="status">Chargement de votre organisation…</p>;
  if (catalog) {
    switch (route.view) {
      case 'pilotage':
        content = <DashboardHome catalog={catalog} selected={route.event} onCreate={route.management ? create : undefined}
          uncoveredPosts={Object.values(wireEditions).flatMap(edition => edition.posts.filter(post =>
            edition.members.find(member => member.id === post.memberId)?.access !== 'Actif')).length}
          onAccount={() => setPanel('account')} onNotifications={() => setPanel('notifications')}
          notices={notices} isRead={isRead} openNotice={notice => markRead([notice])} />;
        break;
      case 'stats':
        content = <Statistics catalog={catalog} />;
        break;
      case 'staff':
        content = <WireStaff events={catalog.events} eventId={data?.id ?? ''} postId={route.post} editions={wireEditions} update={updateWire} />;
        break;
      case 'evenements':
        content = <Portfolio catalog={catalog} onCreate={create} showFeatured={route.management} state={portfolio}
          setState={change => setPortfolio(current => ({ ...current, ...change }))}
          remember={id => { portfolioReturn.current = { id, top: window.scrollY }; }} />;
        break;
      default:
        content = data ? (
          route.management ? <WorkspaceContent data={data} nav={nav} route={route} save={save} /> :
            <EventWireframe key={data.id} eventId={data.id} view={route.view} scope={wireScope} postId={route.post}
              edition={wireEdition} update={change => updateWire(data.id, change)} />
        ) : (
          <p>
            Événement introuvable. <a href="#vue=evenements">Mes événements</a>
          </p>
        );
    }
  }
  const results = panel === 'search' && catalog ? searchCatalog(catalog, q) : [];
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
        <OrganizerNavigation inEdition={inEdition} view={route.view} onAccount={() => setPanel('account')}
          events={catalog?.events ?? []} current={inEdition ? data?.id : undefined} />
      </aside>
      <main id="contenu" tabIndex={-1}>
        <p className="visually-hidden" aria-live="polite">
          {announcement}
        </p>
        <header className="top">
          <DashboardBreadcrumb edition={inEdition ? data : undefined} view={route.view} />
          <div className="top-tools">
            {inEdition && data ? <a className="workspace-mode-link" href={route.management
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
              {route.management ? <EventHeader data={data} save={save} primaryHeading={route.view === 'accueil' || route.view === 'courses'} /> :
                <WireframeEventHeader data={data} overview={route.view === 'accueil'} save={save} remove={() => removeEvent(data.id)} />}
              <nav ref={eventTabs} aria-label="Navigation de l’événement" className="event-tabs">
                {eventViews.map(([id, title]) => (
                  <a
                    aria-current={route.view === id ? 'page' : undefined}
                    href={wireframeEdition ? wireframeLink(data.id, id, wireScope) : eventLink(data.id, id)}
                    key={id}
                  >
                    {title}
                  </a>
                ))}
              </nav>
              {content}
            </Scope.Provider>
          ) : (
            content
          )}
        </div>
      </main>
      {catalog && panel === 'account' && (
        <AccountPanel account={catalog.account} close={() => setPanel('')} update={update} />
      )}
      {catalog && panel === 'notifications' && (
        <NotificationPanel notices={notices} isRead={isRead} markRead={markRead} close={() => setPanel('')} />
      )}
      {draft && (
        <Create
          close={() => setDraft(null)}
          draft={draft}
          save={async (created) => {
            await update((value) => value.events.push(created));
            setDraft(null);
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
