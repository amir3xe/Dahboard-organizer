'use client';

import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Ticket,
  Users,
  Flag,
} from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import { byEventDate, hasEnded, todayInAlgeria } from './event-timing';
import { editionDate, type Workspace } from './model';
import type { Account, Catalog } from './repository';
import { eventLink } from './scope';

type Appointment = {
  title: string;
  at: string;
  location: string;
  href: string;
  edition: string;
  eventId: string;
};

function appointments(events: Workspace[], today: string) {
  return events
    .filter((event) => event.edition.publication !== 'draft' && !hasEnded(event, today))
    .flatMap((event) => [
      ...event.races
        .filter((race) => race.start && race.start.slice(0, 10) >= today)
        .map((race) => ({
          title: 'Départ · ' + race.name,
          at: race.start,
          location: race.departure,
          href: eventLink(event.id, 'courses', 'Événement/' + race.name),
          edition: event.edition.name,
          eventId: event.id,
        })),
      ...event.sessions
        .filter((session) => session.end.slice(0, 10) >= today)
        .map((session) => ({
          title: session.name,
          at: session.start,
          location: session.place,
          href: eventLink(event.id, 'retraits', session.id),
          edition: event.edition.name,
          eventId: event.id,
        })),
    ])
    .sort((a, b) => a.at.localeCompare(b.at));
}

function phase(event: Workspace, today: string) {
  if (event.edition.publication === 'draft') return 'Brouillon';
  if (hasEnded(event, today)) return 'Terminé';
  if (event.edition.day && event.edition.day <= today) return 'En cours';
  return 'À venir';
}

export default function GlobalDashboard({
  catalog,
}: Readonly<{ catalog?: Catalog }>) {
  const today = todayInAlgeria();
  const events = catalog?.events ?? [];
  const upcoming = appointments(events, today).slice(0, 4);
  const activeEvent = events.find((e) => phase(e, today) === 'En cours') ?? events[0];

  return (
    <main className="global-dashboard" id="contenu" tabIndex={-1}>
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

      {/* En-tête épuré */}
      <header className="global-head">
        <div className="global-wrap">
          <div className="global-brand">
            <span className="global-mark">nejri<span>.</span></span>
            <span className="global-org">{catalog?.account?.organization ?? 'Organisation'}</span>
          </div>
          <nav className="global-nav" aria-label="Navigation globale">
            <a href="/organisateur" className="global-back">
              <ArrowRight size={16} aria-hidden="true" />
              Retour espace organisateur
            </a>
          </nav>
        </div>
      </header>

      <div className="global-canvas">
        {/* Section héro inversée — prochaine échéance */}
        {activeEvent && (
          <section className="global-meet">
            <div className="global-meet-copy">
              <span className="global-event-tag">Événement en focus</span>
              <h2>{activeEvent.edition.name}</h2>
              <p>
                {editionDate(activeEvent.edition.day)} ·{' '}
                <span>{activeEvent.edition.city}</span>
              </p>
              <a
                href={eventLink(activeEvent.id)}
                className="global-light-action"
              >
                Ouvrir l’événement <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="global-meet-photo-wrap">
              {activeEvent.edition.photo ? (
                <Image
                  className="global-meet-photo"
                  src={activeEvent.edition.photo}
                  alt=""
                  width={400}
                  height={260}
                  unoptimized
                  priority
                />
              ) : (
                <div className="global-meet-photo-placeholder" />
              )}
            </div>
          </section>
        )}

        {/* Prochains rendez-vous */}
        <section className="global-section" aria-labelledby="global-rdv-title">
          <div className="global-section-head">
            <h2 id="global-rdv-title">Prochains rendez-vous</h2>
            {upcoming.length > 0 && (
              <a href="#vue=evenements" className="global-view-all">
                Voir tous les événements <ArrowRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>

          {upcoming.length === 0 ? (
            <div className="global-empty">
              <Flag size={28} aria-hidden="true" />
              <p>Aucun rendez-vous à venir pour l’instant.</p>
            </div>
          ) : (
            <ul className="global-agenda">
              {upcoming.map((rdv) => (
                <li key={rdv.href} className="global-agenda-row">
                  <a href={rdv.href} className="global-agenda-link">
                    <div className="global-agenda-chip">
                      <CalendarDays size={16} aria-hidden="true" />
                      <span>{editionDate(rdv.at.slice(0, 10))}</span>
                    </div>
                    <div className="global-agenda-body">
                      <strong>{rdv.title}</strong>
                      <p>{rdv.location}</p>
                    </div>
                    <MapPin size={16} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Portefeuille des événements (allégé) */}
        <section className="global-section" aria-labelledby="global-events-title">
          <div className="global-section-head">
            <h2 id="global-events-title">Mes événements</h2>
            <a href="/organisateur" className="global-view-all">
              Gérer dans l’espace organisateur <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>

          <ul className="global-event-list">
            {events.map((event) => (
              <li key={event.id} className="global-event-row">
                <a href={eventLink(event.id)} className="global-event-link">
                  <div className="global-event-art">
                    {event.edition.photo ? (
                      <Image
                        src={event.edition.photo}
                        alt=""
                        width={110}
                        height={82}
                        unoptimized
                      />
                    ) : (
                      <div className="global-event-art-placeholder" />
                    )}
                    <div className="global-event-date-art">
                      <b>{editionDate(event.edition.day).split(' ')[0]}</b>
                      <small>{editionDate(event.edition.day).split(' ').slice(1).join(' ')}</small>
                    </div>
                  </div>
                  <div className="global-event-info">
                    <h3>{event.edition.name}</h3>
                    <span className="global-event-status" data-phase={phase(event, today)}>
                      {phase(event, today)}
                    </span>
                    <p className="global-event-meta">
                      {event.races.length} course{event.races.length > 1 ? 's' : ''} ·{' '}
                      {event.sessions.length} session{event.sessions.length > 1 ? 's' : ''}
                    </p>
                  </div>
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
            {events.length === 0 && (
              <li className="global-empty-event">
                <p>Vous n’avez pas encore créé d’événement.</p>
                <a href="/organisateur" className="global-create-link">
                  Créer mon premier événement <ArrowRight size={16} aria-hidden="true" />
                </a>
              </li>
            )}
          </ul>
        </section>
      </div>
    </main>
  );
}
