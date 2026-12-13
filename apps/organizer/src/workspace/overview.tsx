import { ArrowRight, Ticket, Users } from 'lucide-react';
import { useState } from 'react';

import { type Race, effectiveRules, type Save, status, type Workspace } from './model';
import { RaceEditor } from './race-editor';
import { eventLink } from './scope';

export function Overview({ data, save }: Readonly<{ data: Workspace; save: Save }>) {
  const [editingRace, setEditingRace] = useState<Race | 'new' | null>(null);
  const { edition } = data;

  const waiting = data.runners.filter((r) => r.decision === 'À examiner');
  const confirmed = data.runners.filter((r) => status(r) === 'Confirmée').length;
  const capacity = effectiveRules(data, 'Événement').capacity;
  const nextSession = [...data.sessions].sort((a, b) => a.start.localeCompare(b.start))[0];
  const received = data.runners.reduce(
    (total, r) => total + (r.paid === 'SATIM' ? (r.receipt ?? 0) : 0),
    0
  );
  return (
    <div className="overview">
      {edition.description && <p className="edition-description">{edition.description}</p>}
      <section className="program">
        <div className="program-head">
          <h2>Programme des courses</h2>
          <button onClick={() => setEditingRace('new')}>Ajouter une course</button>
        </div>
        {data.races.map((r) => (
          <div className="program-row" key={r.id}>
            <div>
              <strong>{r.name}</strong>
              <small>
                {r.start ? new Date(r.start).toLocaleString('fr-FR') : 'Départ à préciser'} · {r.departure}
              </small>
            </div>
            <span>
              {r.km} km · D+ {r.up} m
            </span>
            <span>
              {effectiveRules(data, 'Événement/' + r.name).capacity} places ·{' '}
              {effectiveRules(data, 'Événement/' + r.name).price} DA
            </span>
            <a className="detail-link" href={eventLink(data.id, 'courses', 'Événement/' + r.name)}>
              Voir la course →
            </a>
          </div>
        ))}
        {!data.races.length && (
          <p>Ajoutez la première course pour définir son tracé, son tarif et ses départs.</p>
        )}
        <div className="program-foot">
          <a href={eventLink(data.id, 'retraits')}>Organiser la remise des dossards →</a>
          <span>
            {data.sessions.length} session{data.sessions.length > 1 ? 's' : ''}
          </span>
        </div>
      </section>
      {editingRace && (
        <RaceEditor
          close={() => setEditingRace(null)}
          data={data}
          original={editingRace === 'new' ? undefined : editingRace}
          save={save}
        />
      )}
      <div className="metrics">
        {[
          ['Inscriptions', data.runners.length, 'participants enregistrés'],
          ['Confirmées', confirmed, 'dossiers complets'],
          [
            'Remplissage',
            Math.round((data.runners.length * 100) / capacity) + ' %',
            capacity + ' places au total',
          ],
          ['Recettes SATIM', received.toLocaleString('fr-FR') + ' DA', 'paiements documentés'],
        ].map(([title, value, hint]) => (
          <div key={title}>
            <small>{title}</small>
            <strong>{value}</strong>
            <span>{hint}</span>
          </div>
        ))}
      </div>
      <div className="dispatch">
        <section className="operations">
          <h2>À traiter</h2>
          <a href={eventLink(data.id, 'inscriptions', waiting[0]?.id)}>
            <span className="tile">
              <Users size={20} />
            </span>
            <span>
              <b>{waiting.length} dossiers à examiner</b>
              <small>Vérification des justificatifs</small>
            </span>
            <ArrowRight size={18} />
          </a>
          {nextSession && (
            <a href={eventLink(data.id, 'retraits', nextSession.id)}>
              <span className="tile">
                <Ticket size={20} />
              </span>
              <span>
                <b>{nextSession.name}</b>
                <small>
                  Prochain retrait ·{' '}
                  {new Date(nextSession.start).toLocaleString('fr-FR', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </small>
              </span>
              <ArrowRight size={18} />
            </a>
          )}
        </section>
        <section className="occupancy">
          <h2>Remplissage par course</h2>
          {data.races.map(({ name }, i) => {
            const count = data.runners.filter((r) => r.race === name).length;
            const max = effectiveRules(data, 'Événement/' + name).capacity;
            return (
              <a href={eventLink(data.id, 'courses', 'Événement/' + name)} key={name}>
                <span>
                  {name}
                  <small>
                    {count} / {max}
                  </small>
                </span>
                <progress aria-label={name} className={'meter meter' + i} max={max} value={count} />
              </a>
            );
          })}
        </section>
      </div>
    </div>
  );
}
