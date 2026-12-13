import { CalendarDays, MapPin, Plus } from 'lucide-react';
import { useState } from 'react';

import { Panel, EditorForm } from './dialog';
import { type Pickup, type Workspace, type Save } from './model';
import { useScope } from './scope';
import { PickupMap } from './pickup-map';
const date = (s: string) =>
  new Date(s).toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
function SessionEditor({
  session,
  save,
  close,
}: Readonly<{
  session: Pickup;
  save: Save;
  close: () => void;
}>) {
  const races = useScope().data.races;
  const courses = races.map((r) => r.name);
  const [s, set] = useState(session),
    [error, setError] = useState('');
  const waves = races.find((r) => r.name === s.race)?.waves.map((w) => w.name) ?? [];
  const field = <K extends keyof Pickup>(k: K, v: Pickup[K]) => set({ ...s, [k]: v });
  return (
    <Panel close={close} title={s.id ? 'Modifier la session' : 'Nouvelle session'} fullScreen>
      <EditorForm
        className="editor"
        onSave={async () => {
          if (!!s.latitude?.trim() !== !!s.longitude?.trim()) {
            setError('Renseignez la latitude et la longitude ensemble.');
            return;
          }
          if (s.end <= s.start || !s.gear.length) {
            setError('Vérifiez la fin du créneau et sélectionnez un équipement.');
            return;
          }
          if (
            await save((d) => {
              const i = d.sessions.findIndex((x) => x.id === s.id);
              if (i < 0) d.sessions.push({ ...s, id: crypto.randomUUID() });
              else d.sessions[i] = s;
            })
          )
            close();
        }}
      >
        <label>
          Nom de la session
          <input required={true} value={s.name} onChange={(e) => field('name', e.target.value)} />
        </label>
        <label>
          Lieu de retrait
          <input required={true} value={s.place} onChange={(e) => field('place', e.target.value)} />
        </label>
        <div className="wire-fields wire-fields-pair">
          <label>Latitude<input type="number" min="-85" max="85" step="any" value={s.latitude ?? ''}
            onChange={event => field('latitude', event.target.value)} placeholder="36.784" /></label>
          <label>Longitude<input type="number" min="-180" max="180" step="any" value={s.longitude ?? ''}
            onChange={event => field('longitude', event.target.value)} placeholder="3.061" /></label>
        </div>
        {(['start', 'end'] as const).map((k) => (
          <label key={k}>
            {k === 'start' ? 'Ouverture' : 'Fermeture'} (heure locale)
            <input
              required={true}
              type="datetime-local"
              value={s[k]}
              onChange={(e) => field(k, e.target.value)}
            />
          </label>
        ))}
        <label>
          Participants concernés
          <select
            value={s.race}
            onChange={(e) => {
              field('race', e.target.value);
              field('wave', '');
            }}
          >
            {['Toutes les courses', ...courses].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        {s.race !== 'Toutes les courses' && waves.length > 0 && (
          <label>
            SAS concerné
            <select value={s.wave} onChange={(e) => field('wave', e.target.value)}>
              <option value="">Tous les SAS de la course</option>
              {waves.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </label>
        )}
        <fieldset>
          <legend>Équipements à remettre</legend>
          {['Dossard', 'T-shirt', 'Gobelet', 'Sifflet'].map((v) => (
            <label className="check" key={v}>
              <input
                checked={s.gear.includes(v)}
                type="checkbox"
                onChange={(e) =>
                  field('gear', e.target.checked ? [...s.gear, v] : s.gear.filter((x) => x !== v))
                }
              />
              {v}
            </label>
          ))}
        </fieldset>
        <label className="check">
          <input
            checked={s.proxy}
            type="checkbox"
            onChange={(e) => field('proxy', e.target.checked)}
          />
          Autoriser les mandataires
        </label>
        <label className="check">
          <input
            checked={s.identity}
            type="checkbox"
            onChange={(e) => field('identity', e.target.checked)}
          />
          Demander la pièce d’identité du coureur
        </label>
        {s.proxy && <p>La pièce d’identité du mandataire est également requise.</p>}
        {error && <p role="alert">{error}</p>}
        <button className="primary">Enregistrer la session</button>
      </EditorForm>
    </Panel>
  );
}
export function Pickups({
  data,
  save,
  selected,
  select,
}: Readonly<{
  data: Workspace;
  save: Save;
  selected: string;
  select: (id: string) => void;
}>) {
  const [edit, setEdit] = useState<Pickup | null>(null);
  const sessions = [...data.sessions].sort((a, b) => a.start.localeCompare(b.start));
  const active = sessions.find((s) => s.id === selected) ?? sessions[0];
  return (
    <>
      <div className="headline">
        <div>
          <h1>Sessions de retrait</h1>
          <p>Planification des créneaux et consignes de remise.</p>
        </div>
        <button
          className="primary"
          onClick={() =>
            setEdit({
              id: '',
              name: '',
              place: '',
              start: '',
              end: '',
              race: 'Toutes les courses',
              wave: '',
              proxy: false,
              identity: true,
              gear: ['Dossard'],
            })
          }
        >
          <Plus size={16} />
          Créer une session
        </button>
      </div>
      {active ? (
        <section className="split">
          <nav aria-label="Créneaux de retrait">
            {sessions.map((s) => (
              <button
                aria-current={active.id === s.id ? 'true' : undefined}
                key={s.id}
                onClick={() => select(s.id)}
              >
                <CalendarDays size={18} />
                <span>
                  {s.name}
                  <small>
                    {date(s.start)}
                    {s.race !== 'Toutes les courses' ? ' · ' + s.race : ''}
                    {s.wave ? ' · SAS ' + s.wave : ''}
                  </small>
                </span>
              </button>
            ))}
          </nav>
          <article className="editor">
            <small>Fiche de retrait</small>
            <h2>{active.name}</h2>
            <p>
              <MapPin size={16} /> {active.place}
            </p>
            <PickupMap address={active.place} latitude={active.latitude} longitude={active.longitude} />
            <dl>
              {[
                ['Créneau', date(active.start) + ' → ' + date(active.end)],
                [
                  'Participants concernés',
                  active.race === 'Toutes les courses'
                    ? 'Tout l’événement'
                    : active.race + (active.wave ? ' · SAS ' + active.wave : ' · Tous les SAS'),
                ],
                [
                  'Participants confirmés',
                  String(
                    data.runners.filter(
                      (r) =>
                        r.decision === 'Accepté' &&
                        r.paid !== 'En attente' &&
                        (active.race === 'Toutes les courses' || r.race === active.race) &&
                        (!active.wave || r.wave === active.wave)
                    ).length
                  ),
                ],
                ['Équipements', active.gear.join(', ')],
                [
                  'Procuration',
                  active.proxy ? 'Autorisée · pièce du mandataire requise' : 'Retrait en personne',
                ],
                ['Contrôle', 'Pass ou dossard' + (active.identity ? ' et pièce d’identité' : '')],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <button onClick={() => setEdit(active)}>Modifier la session</button>
          </article>
        </section>
      ) : (
        <p className="empty">Aucune session programmée.</p>
      )}
      {edit && <SessionEditor close={() => setEdit(null)} save={save} session={edit} />}
    </>
  );
}
