import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, MapPin, Plus, Search } from 'lucide-react';
import Image from 'next/image';

import { byEventDate, hasEnded, todayInAlgeria } from './event-timing';
import { editionDate, normalize, type Workspace } from './model';
import type { Catalog } from './repository';
import type { WireEdition } from './wireframe-data';
import { eventLink } from './scope';

const filters = [
  { id: 'all', label: 'Tous' },
  { id: 'upcoming', label: 'À venir' },
  { id: 'draft', label: 'Brouillons' },
  { id: 'past', label: 'Terminés' },
] as const;
type Filter = (typeof filters)[number]['id'];

export const defaultPortfolio = { query: '', filter: 'all' as Filter, fan: false, featured: '' };
type PortfolioState = typeof defaultPortfolio;
type EventStatus = Exclude<Filter, 'all'>;

const labels: Record<EventStatus, string> = { upcoming: 'À venir', draft: 'Brouillon', past: 'Terminé' };
const shortMonth = new Intl.DateTimeFormat('fr-FR', { month: 'short' });

function status(event: Workspace, today: string): EventStatus {
  if (event.edition.publication === 'draft') return 'draft';
  return hasEnded(event, today) ? 'past' : 'upcoming';
}

function EventArtwork({ edition }: { edition: Workspace['edition'] }) {
  const date = new Date(edition.day + 'T12:00:00');
  return (
    <div className="portfolio-art" aria-hidden="true" data-photo={!!edition.photo}>
      {edition.photo ? (
        <Image src={edition.photo} alt="" width={144} height={144} unoptimized />
      ) : edition.day ? (
        <span><b>{date.getDate()}</b><small>{shortMonth.format(date)}</small></span>
      ) : <CalendarDays size={24} />}
    </div>
  );
}

function EventMetadata({ event }: { event: Workspace }) {
  return (
    <>
      <span><CalendarDays aria-hidden="true" size={15} />{editionDate(event.edition.day)}</span>
      <span><MapPin aria-hidden="true" size={15} />{event.edition.city}</span>
    </>
  );
}

export function Portfolio({ catalog, editions, onCreate, state, setState, remember, showFeatured = true }: {
  catalog: Catalog;
  editions?: Record<string, WireEdition>;
  onCreate?: () => void;
  showFeatured?: boolean;
  state: PortfolioState;
  setState: (change: Partial<PortfolioState>) => void;
  remember: (id: string) => void;
}) {
  const today = todayInAlgeria();
  const all = catalog.events.map(event => ({ event, status: status(event, today) }));
  const search = normalize(state.query);
  const matches = all.filter(({ event }) => normalize([
    event.edition.name, event.edition.city, event.edition.region, ...(editions?.[event.id]?.courses ?? event.races).map(race => race.name),
  ].join(' ')).includes(search));
  const display = matches.filter(entry => state.filter === 'all' || entry.status === state.filter);
  display.sort((a, b) => {
    if (a.status === 'past' && b.status === 'past') return b.event.edition.day.localeCompare(a.event.edition.day);
    if (a.status === 'past' || b.status === 'past') return a.status === 'past' ? 1 : -1;
    return byEventDate(a.event, b.event);
  });
  const featured = all.filter(entry => entry.status !== 'past')
    .sort((a, b) => byEventDate(a.event, b.event)).slice(0, 3);
  const at = Math.max(0, featured.findIndex(entry => entry.event.id === state.featured));
  const carouselItems = featured.length > 2
    ? (state.fan ? [-1, 0, 1] : [0, 1, -1])
    : featured.map((_, index) => index);
  const clean = search === '' && state.filter === 'all';

  function move(by: number) {
    setState({ featured: featured[(at + by + featured.length) % featured.length].event.id });
  }

  return (
    <div className="event-portfolio">
      <header className="portfolio-heading">
        <h1>Mes événements</h1>
        {onCreate && <button className="primary portfolio-create" title="Créer un événement" aria-label="Créer un événement" onClick={onCreate}>
          <Plus size={18} aria-hidden="true" />{editions ? 'Bouton' : 'Créer un événement'}</button>}
      </header>
      <div className="portfolio-toolbar">
        <div className="portfolio-filters" role="group" aria-label="Filtrer les événements">
          {filters.map(filter => (
            <button type="button" key={filter.id} aria-pressed={state.filter === filter.id}
              onClick={() => setState({ filter: filter.id })}>{filter.label}</button>
          ))}
        </div>
        <label className="portfolio-find">
          <Search size={17} aria-hidden="true" />
          <input type="search" aria-label="Rechercher un événement" placeholder="Événement, ville, course…" value={state.query}
            onChange={event => setState({ query: event.target.value })} />
        </label>
      </div>

      {showFeatured && clean && featured.length > 0 && (
        <section className="portfolio-featured" aria-labelledby="portfolio-featured-title">
          <div className="portfolio-section-heading">
            <h2 id="portfolio-featured-title">À reprendre</h2>
            {featured.length > 1 && <div className="portfolio-carousel-tools">
              <label><input type="checkbox" checked={state.fan} onChange={event => setState({ fan: event.target.checked })} />Vue éventail</label>
              <button type="button" aria-label="Événement précédent" onClick={() => move(-1)}><ChevronLeft size={18} aria-hidden="true" /></button>
              <button type="button" aria-label="Événement suivant" onClick={() => move(1)}><ChevronRight size={18} aria-hidden="true" /></button>
            </div>}
          </div>
          <div className="portfolio-featured-grid" data-fan={state.fan && featured.length > 1} data-count={featured.length}>
            {carouselItems.map(offset => {
              const entry = featured[(at + offset + featured.length) % featured.length];
              const { event } = entry;
              const id = 'raccourci-' + event.id;
              return (
                <a key={event.id} id={id} href={eventLink(event.id)} data-offset={offset}
                  onClick={click => { if (!click.metaKey && !click.ctrlKey && !click.shiftKey && !click.altKey) remember(id); }}
                  className="portfolio-feature-card">
                  <EventArtwork edition={event.edition} />
                  <div className="portfolio-feature-info">
                    <span className="portfolio-status" data-status={entry.status}>{labels[entry.status]}</span>
                    <h3>{event.edition.name}</h3>
                    <div className="portfolio-meta"><EventMetadata event={event} /></div>
                    <span className="portfolio-feature-action">{entry.status === 'draft' ? 'Reprendre la préparation' : 'Ouvrir l’événement'}<ArrowRight size={17} aria-hidden="true" /></span>
                  </div>
                </a>
              );
            })}
          </div>
          {featured.length > 1 && <p className="visually-hidden" aria-live="polite">{featured[at].event.edition.name} · {at + 1} sur {featured.length}</p>}
        </section>
      )}

      <section className="portfolio-register" aria-labelledby="portfolio-list-title">
        <div className="portfolio-section-heading"><h2 id="portfolio-list-title">{clean ? 'Tous les événements' : 'Résultats'}</h2></div>
        <p className="visually-hidden" aria-live="polite">{display.length} événement{display.length === 1 ? '' : 's'}</p>
        {display.length ? (
          <ul className="portfolio-rows">
            {display.map(({ event, status }) => {
              const id = 'ligne-' + event.id;
              return <li key={event.id}>
                <a className="portfolio-event-row" href={eventLink(event.id)} id={id}
                  onClick={click => { if (!click.metaKey && !click.ctrlKey && !click.shiftKey && !click.altKey) remember(id); }}>
                  <EventArtwork edition={event.edition} />
                  <div className="portfolio-row-name"><strong>{event.edition.name}</strong>
                    {editions ? <small>{editions[event.id].courses.map(course => course.distance ? course.distance + ' km' : course.name).join(' · ')}</small>
                      : event.races.length > 0 && <small>{event.races.map(race => race.km.toLocaleString('fr-FR') + ' km').join(' · ')}</small>}
                  </div>
                  <div className="portfolio-meta"><EventMetadata event={event} /></div>
                  <span className="portfolio-status" data-status={status}>{labels[status]}</span>
                  <ArrowRight aria-hidden="true" size={18} />
                </a>
              </li>;
            })}
          </ul>
        ) : (
          <div className="portfolio-empty">
            <CalendarDays size={28} aria-hidden="true" />
            <h3>{catalog.events.length ? 'Aucun résultat' : 'Aucun événement pour le moment'}</h3>
            {catalog.events.length ? <button onClick={() => setState({ query: '', filter: 'all' })}>Effacer les filtres</button>
              : onCreate && <button onClick={onCreate}>Créer un événement</button>}
          </div>
        )}
      </section>
    </div>
  );
}
