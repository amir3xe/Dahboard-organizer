import { Flag, Mountain, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { CourseElevation } from './course-elevation';
import { EditorForm, Panel } from './dialog';
import { effectiveRules, type Race, type Save, type Workspace } from './model';
import { applyCourse, type RaceDraft, type WaveDraft } from './race-config';
import { readTrack } from './uploads';

export function Trace({ race, endpoints = false }: {
  readonly race: { name: string; track: Pick<NonNullable<Race['track']>, 'name' | 'lines'> | null };
  readonly endpoints?: boolean;
}) {
  const lines = race.track?.lines ?? [];
  const start = endpoints ? lines[0]?.split(' ')[0]?.split(',') : undefined;
  const end = endpoints ? lines.at(-1)?.split(' ').at(-1)?.split(',') : undefined;
  return (
    race.track && (
      <figure className="course-trace">
        <svg aria-label={'Tracé GPX de ' + race.name} role="img" viewBox="0 0 300 120">
          {lines.map((line, i) => (
            <polyline fill="none" key={i} points={line} stroke="currentColor" strokeWidth="2.4"
              strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {start && <circle className="course-trace-start" cx={start[0]} cy={start[1]} r="4" />}
          {end && <circle className="course-trace-end" cx={end[0]} cy={end[1]} r={start?.join() === end.join() ? 2 : 3.5} />}
        </svg>
        <figcaption>{race.track.name}{endpoints && <span className="course-trace-key">Départ ○ <span>Arrivée ●</span></span>}</figcaption>
      </figure>
    )
  );
}
function newRace(data: Workspace): Race {
  return {
    id: crypto.randomUUID(),
    name: '',
    description: '',
    start: data.edition.day ? data.edition.day + 'T08:00' : '',
    departure: data.edition.address || data.edition.city,
    arrival: '',
    km: 0,
    up: 0,
    down: 0,
    track: null,
    waves: [{ name: 'Départ général', time: '08:00', target: '', private: false }],
  };
}
export function RaceEditor({
  data,
  original,
  save,
  close,
}: Readonly<{ data: Workspace; original?: Race; save: Save; close: () => void }>) {
  const [race, setRace] = useState<RaceDraft>(() => {
    const base = structuredClone(original ?? newRace(data));
    return {
      ...base,
      waves: base.waves.map((w) => {
        const rule = data.rules['Événement/' + base.name + '/' + w.name];
        return {
          ...w,
          originalName: w.name,
          capacity: String(rule?.capacity ?? ''),
          price: String(rule?.price ?? ''),
        };
      }),
    };
  });
  const [capacity, setCapacity] = useState(
      String(data.rules['Événement/' + original?.name]?.capacity ?? '')
    ),
    [price, setPrice] = useState(String(data.rules['Événement/' + original?.name]?.price ?? ''));
  const [working, setWorking] = useState(false),
    [error, setError] = useState('');
  const field = <K extends keyof RaceDraft>(key: K, v: RaceDraft[K]) =>
    setRace((r) => ({ ...r, [key]: v }));
  const changeWave = (i: number, patch: Partial<WaveDraft>) =>
    setRace((r) => ({ ...r, waves: r.waves.map((w, n) => (n === i ? { ...w, ...patch } : w)) }));
  const base = effectiveRules(data, 'Événement');
  return (
    <Panel close={close} title={original ? 'Modifier la course' : 'Ajouter une course'} fullScreen>
      <EditorForm
        className="editor builder"
        onSave={async () => {
          if (working) throw Error('Lecture du GPX en cours.');
          const name = race.name.trim(),
            names = race.waves.map((w) => w.name.trim());
          if (
            !name ||
            name.includes('/') ||
            names.some((n) => !n || n.includes('/')) ||
            new Set(names.map((n) => n.toLowerCase())).size !== names.length
          )
            throw Error(
              'Chaque course et chaque SAS doit avoir un nom distinct, sans barre oblique.'
            );
          await save((d) => applyCourse(d, race, original, capacity, price));
          close();
        }}
      >
        <fieldset>
          <legend>
            <Flag size={16} /> Course et départ
          </legend>
          <label>
            Nom de la course
            <input
              placeholder="Trail des crêtes"
              required={true}
              value={race.name}
              onChange={(e) => field('name', e.target.value)}
            />
          </label>
          <label>
            Description de la course
            <textarea
              value={race.description}
              onChange={(e) => field('description', e.target.value)}
            />
          </label>
          <label>
            Date et heure de départ
            <input
              required={true}
              type="datetime-local"
              value={race.start}
              onChange={(e) => field('start', e.target.value)}
            />
          </label>
          <label>
            Lieu de départ
            <input
              required={true}
              value={race.departure}
              onChange={(e) => field('departure', e.target.value)}
            />
          </label>
          <label>
            Lieu d’arrivée
            <input
              placeholder="Identique au départ"
              value={race.arrival}
              onChange={(e) => field('arrival', e.target.value)}
            />
          </label>
        </fieldset>
        <fieldset>
          <legend>
            <Mountain size={16} /> Parcours
          </legend>
          <label>
            Importer un tracé GPX
            <input
              accept=".gpx,application/gpx+xml"
              disabled={working}
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                setWorking(true);
                setError('');
                void readTrack(file)
                  .then(({ track, km, up, down }) => setRace((r) => ({ ...r, track, km, up, down })))
                  .catch((cause: unknown) =>
                    setError(cause instanceof Error ? cause.message : 'Fichier illisible.')
                  )
                  .finally(() => setWorking(false));
              }}
            />
          </label>
          {working && <p role="status">Lecture de la trace…</p>}
          {error && <p role="alert">{error}</p>}
          {race.track && (
            <>
              <Trace race={race} />
              <CourseElevation track={race.track} />
              <button type="button" onClick={() => field('track', null)}>
                Retirer le tracé
              </button>
            </>
          )}
          <div className="form-grid">
            {(
              [
                ['km', 'Distance (km)'],
                ['up', 'D+ (m)'],
                ['down', 'D− (m)'],
              ] as const
            ).map(([k, t]) => (
              <label key={k}>
                {t}
                <input
                  min={k === 'km' ? 0.001 : 0}
                  required={true}
                  step={k === 'km' ? 0.001 : 1}
                  type="number"
                  value={race[k]}
                  onChange={(e) => field(k, Number(e.target.value))}
                />
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Inscriptions et tarif</legend>
          <div className="pair">
            <label>
              Nombre de participants
              <input
                min="1"
                placeholder={'Hérité · ' + base.capacity}
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
              />
            </label>
            <label>
              Prix (DZD)
              <input
                min="0"
                placeholder={'Hérité · ' + base.price}
                step=".01"
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </label>
          </div>
        </fieldset>
        <details className="time-windows">
          <summary>Créneaux d’inscription et de check-in</summary>
          <div>
            {(
              [
                ['signUpFrom', 'Ouverture des inscriptions'],
                ['signUpTo', 'Clôture des inscriptions'],
                ['checkInFrom', 'Début du check-in'],
                ['checkInTo', 'Fin du check-in'],
              ] as const
            ).map(([k, label]) => (
              <label key={k}>
                {label}
                <input
                  type="datetime-local"
                  value={race[k] ?? ''}
                  onChange={(e) => field(k, e.target.value)}
                />
              </label>
            ))}
          </div>
        </details>
        <fieldset>
          <legend>SAS de départ</legend>
          {race.waves.map((w, i) => (
            <div className="wave-edit" key={i}>
              <div className="pair">
                <label>
                  Nom du SAS {i + 1}
                  <input
                    required={true}
                    value={w.name}
                    onChange={(e) => changeWave(i, { name: e.target.value })}
                  />
                </label>
                <label>
                  Heure du SAS
                  <input
                    required={true}
                    type="time"
                    value={w.time}
                    onChange={(e) => changeWave(i, { time: e.target.value })}
                  />
                </label>
              </div>
              <div className="pair">
                <label>
                  Places du SAS
                  <input
                    min="1"
                    placeholder={'Hérité · ' + (capacity || base.capacity)}
                    type="number"
                    value={w.capacity}
                    onChange={(e) => changeWave(i, { capacity: e.target.value })}
                  />
                </label>
                <label>
                  Tarif du SAS (DZD)
                  <input
                    min="0"
                    placeholder={'Hérité · ' + (price || base.price)}
                    step=".01"
                    type="number"
                    value={w.price}
                    onChange={(e) => changeWave(i, { price: e.target.value })}
                  />
                </label>
              </div>
              <label>
                Temps cible
                <input
                  placeholder="1 h 30 à 1 h 45"
                  value={w.target}
                  onChange={(e) => changeWave(i, { target: e.target.value })}
                />
              </label>
              <div className="pair">
                <label className="check">
                  <input
                    checked={w.private}
                    type="checkbox"
                    onChange={(e) => changeWave(i, { private: e.target.checked })}
                  />
                  SAS privé
                </label>
                {race.waves.length > 1 && (
                  <button
                    aria-label={'Retirer le SAS ' + (i + 1)}
                    type="button"
                    onClick={() =>
                      field(
                        'waves',
                        race.waves.filter((_, n) => n !== i)
                      )
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              field('waves', [
                ...race.waves,
                {
                  originalName: '',
                  price: '',
                  capacity: '',
                  name: '',
                  time: race.start.slice(11, 16),
                  private: false,
                  target: '',
                },
              ])
            }
          >
            <Plus size={16} />
            Ajouter un SAS
          </button>
        </fieldset>
        <button className="primary" disabled={working}>
          Enregistrer la course
        </button>
      </EditorForm>
    </Panel>
  );
}
