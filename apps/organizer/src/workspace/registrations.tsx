import {
  ArrowRight,
  Check,
  FileText,
  ListFilter,
  Search,
  Ticket,
  Users,
  Clock3,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import { Panel, EditorForm } from './dialog';
import { Enrollment } from './enrollment';
import { matches, status, type Runner, type Save, type Workspace } from './model';
import { useScope, type RegistrationPreset } from './scope';

export function Badge({ value }: Readonly<{ value: string }>) {
  const tones: Record<string, string> = {
    Confirmée: 'green',
    Refusée: 'red',
    'À examiner': 'amber',
  };
  return (
    <span className={'badge ' + (tones[value] ?? 'neutral')}>
      <i />
      {value}
    </span>
  );
}
function Review({
  runner: r,
  save,
  close,
  next,
}: Readonly<{
  runner: Runner;
  save: Save;
  close: () => void;
  next?: () => void;
}>) {
  const { data } = useScope();
  const waves = data.races.find((t) => t.name === r.race)?.waves.map((w) => w.name) ?? [];
  const [access, setAccess] = useState(false),
    [bib, setBib] = useState(String(r.bib)),
    [wave, setWave] = useState(r.wave),
    [decision, setDecision] = useState(r.decision),
    [paid, setPaid] = useState(r.paid),
    [note, setNote] = useState(''),
    [error, setError] = useState('');
  useEffect(() => {
    const abort = new AbortController();
    let release: (() => void) | undefined;
    void navigator.locks
      .request('nejri:' + data.id + ':dossier:' + r.id, { signal: abort.signal }, async (lock) => {
        if (!lock || abort.signal.aborted) return;
        setAccess(true);
        await new Promise<void>((resolve) => {
          release = resolve;
        });
      })
      .catch(() => {
        if (!abort.signal.aborted) setAccess(false);
      });
    return () => {
      abort.abort();
      release?.();
    };
  }, [data.id, r.id]);
  return (
    <Panel close={close} title="Détail de l’inscription">
      <EditorForm
        className="editor"
        onSave={async () => {
          if (decision === 'Accepté' && r.proof === 'Justificatif à fournir') {
            setError('Un justificatif doit être fourni avant validation.');
            return;
          }
          if (decision === 'Refusé' && !note.trim()) {
            setError('Indiquez le motif du refus.');
            return;
          }
          const ok = await save((d) => {
            if (d.runners.some((other) => other.id !== r.id && other.bib === Number(bib)))
              throw Error('Ce dossard est déjà attribué.');
            const target = d.runners.find((x) => x.id === r.id);
            if (!target) throw Error('Dossier introuvable.');
            Object.assign(target, { bib: Number(bib), wave, paid, decision });
            target.history.unshift(
              new Date().toLocaleString('fr-FR') +
                ' · ' +
                decision +
                ' · ' +
                paid +
                (note ? ' · ' + note : '')
            );
          });
          if (ok) (next ?? close)();
        }}
      >
        <small>{r.id}</small>
        <h2>{r.name}</h2>
        <p>{r.email}</p>
        <Badge value={status(r)} />
        {!access && (
          <p role="status">Dossier en lecture seule pendant le traitement dans un autre onglet.</p>
        )}
        <fieldset disabled={!access}>
          <legend>Participation</legend>
          <p>
            {r.race} · {r.category}
          </p>
          <div className="pair">
            <label>
              Dossard
              <input
                min="1"
                required={true}
                type="number"
                value={bib}
                onChange={(e) => setBib(e.target.value)}
              />
            </label>
            <label>
              SAS
              <select value={wave} onChange={(e) => setWave(e.target.value)}>
                {waves.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Paiement
            <select value={paid} onChange={(e) => setPaid(e.target.value as Runner['paid'])}>
              {Array.from(new Set([r.paid, 'Organisation'])).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        </fieldset>
        <fieldset disabled={!access}>
          <legend>Condition de participation</legend>
          <div className="proof">
            <FileText />
            <div>
              <strong>{r.proof}</strong>
              <p>Transcription du justificatif fictif</p>
              <p>
                {r.name}{data.edition.day && ' · Saison ' + data.edition.day.slice(0, 4)} ·{' '}
                {r.proof === 'Justificatif à fournir'
                  ? 'Aucune pièce déposée.'
                  : 'Aptitude à la course en compétition (exemple).'}
              </p>
            </div>
          </div>
          <p>Contrôle manuel requis pour une preuve fournie en image.</p>
          <label>
            Décision
            <select
              value={decision}
              onChange={(e) => setDecision(e.target.value as Runner['decision'])}
            >
              {['À examiner', 'Accepté', 'Refusé'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Note de contrôle
            <textarea value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
        </fieldset>
        <details>
          <summary>Historique ({r.history.length})</summary>
          {r.history.map((h, i) => (
            <p key={i}>{h}</p>
          ))}
        </details>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={!access}>
          {next ? 'Enregistrer et passer au suivant' : 'Enregistrer'}
        </button>
      </EditorForm>
    </Panel>
  );
}
const defaults = {
  q: '',
  state: 'Toutes',
  race: 'Toutes',
  wave: 'Tous',
  category: 'Toutes',
  paid: 'Tous',
};
export function Registrations({
  data,
  save,
  open,
  setOpen,
  preset = '',
}: Readonly<{
  data: Workspace;
  save: Save;
  open: string;
  setOpen: (id: string) => void;
  preset?: RegistrationPreset;
}>) {
  const courses = data.races.map((r) => r.name);
  const categories = Array.from(new Set(data.runners.map((r) => r.category))).sort((a, b) =>
    a.localeCompare(b, 'fr')
  );
  const filterKey = 'nejri:' + data.id + ':filters';
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState(() => {
      if (preset === 'dossiers') return { ...defaults, state: 'À examiner' };
      if (preset === 'paiements') return { ...defaults, paid: 'En attente' };
      try {
        return {
          ...defaults,
          ...JSON.parse(sessionStorage.getItem(filterKey) ?? '{}'),
        } as typeof defaults;
      } catch {
        return defaults;
      }
    }),
    [more, setMore] = useState(preset === 'paiements');
  const waves =
    filter.race === 'Toutes'
      ? Array.from(new Set(data.races.flatMap((r) => r.waves.map((w) => w.name))))
      : (data.races.find((r) => r.name === filter.race)?.waves.map((w) => w.name) ?? []);
  function change(key: keyof typeof defaults, value: string) {
    const f = { ...filter, [key]: value };
    // A SAS belongs to one race: clear a stale SAS when the race changes.
    if (key === 'race' && filter.wave !== 'Tous' && !waves.includes(filter.wave)) f.wave = 'Tous';
    setFilter(f);
    if (!preset) sessionStorage.setItem(filterKey, JSON.stringify(f));
  }
  const rows = data.runners.filter(
    (r) =>
      matches(r, filter.q) &&
      (filter.state === 'Toutes' || status(r) === filter.state) &&
      (filter.race === 'Toutes' || r.race === filter.race) &&
      (filter.wave === 'Tous' || r.wave === filter.wave) &&
      (filter.category === 'Toutes' || r.category === filter.category) &&
      (filter.paid === 'Tous' || r.paid === filter.paid)
  );
  const current = data.runners.find((r) => r.id === open),
    next = rows.find((r) => r.id !== open && r.decision === 'À examiner');
  const stats = [
    { title: 'Inscrits', value: data.runners.length, Icon: Users, key: 'Toutes' },
    {
      title: 'À examiner',
      value: data.runners.filter((r) => r.decision === 'À examiner').length,
      Icon: Clock3,
      key: 'À examiner',
    },
    {
      title: 'Confirmées',
      value: data.runners.filter((r) => status(r) === 'Confirmée').length,
      Icon: Check,
      key: 'Confirmée',
    },
    {
      title: 'Paiements attendus',
      value: data.runners.filter((r) => r.paid === 'En attente').length,
      Icon: Ticket,
      key: 'paiement',
    },
  ];
  return (
    <>
      <div className="headline">
        <div>
          <h1>Inscriptions</h1>
          <p>Suivi des participants et contrôle des dossiers.</p>
        </div>
        <div className="heading-actions">
          <button disabled={!courses.length} onClick={() => setAdding(true)}>
            Inscrire un participant
          </button>
          {next && (
            <button className="primary" onClick={() => setOpen(next.id)}>
              Traiter la file <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
      {adding && <Enrollment close={() => setAdding(false)} open={setOpen} save={save} />}
      <div className="stats">
        {stats.map(({ Icon, title, value, key }) => (
          <button
            key={title}
            onClick={() => {
              const f = {
                ...defaults,
                state: key === 'paiement' ? 'Toutes' : key,
                paid: key === 'paiement' ? 'En attente' : 'Tous',
              };
              setFilter(f);
              if (!preset) sessionStorage.setItem(filterKey, JSON.stringify(f));
            }}
          >
            <span>
              <Icon size={16} />
              {title}
            </span>
            <strong>{value.toString().padStart(2, '0')}</strong>
          </button>
        ))}
      </div>
      <section className="register">
        <h2>Registre des participants</h2>
        <div className="toolbar">
          <label className="search">
            <Search size={17} />
            <input
              aria-label="Rechercher un participant"
              placeholder="Nom, e-mail ou dossard…"
              value={filter.q}
              onChange={(e) => change('q', e.target.value)}
            />
          </label>
          <select
            aria-label="Statut"
            value={filter.state}
            onChange={(e) => change('state', e.target.value)}
          >
            {['Toutes', 'À examiner', 'Confirmée', 'Paiement attendu', 'Refusée'].map((v) => (
              <option key={v} value={v}>
                {v === 'Toutes' ? 'Tous les statuts' : v}
              </option>
            ))}
          </select>
          <button aria-expanded={more} onClick={() => setMore(!more)}>
            <ListFilter size={16} />
            Filtres
          </button>
        </div>
        {more && (
          <div className="filters">
            {(
              [
                ['race', 'Course', ['Toutes', ...courses]],
                ['wave', 'SAS', ['Tous', ...waves]],
                ['category', 'Catégorie', ['Toutes', ...categories]],
                ['paid', 'Paiement', ['Tous', 'SATIM', 'Organisation', 'En attente']],
              ] as const
            ).map(([key, label, items]) => (
              <label key={key}>
                {label}
                <select value={filter[key]} onChange={(e) => change(key, e.target.value)}>
                  {items.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        )}
        {rows.length ? (
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  {['Participant', 'Course', 'Catégorie', 'Dossard', 'Paiement', 'Statut'].map(
                    (x) => (
                      <th key={x}>{x}</th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.id}>
                    <td>
                      <button className="person" onClick={() => setOpen(r.id)}>
                        <span className={'avatar tint' + (i % 4)}>
                          {r.name
                            .split(' ')
                            .map((v) => v[0])
                            .slice(0, 2)
                            .join('')}
                        </span>
                        <span>
                          {r.name}
                          <small>{r.id}</small>
                        </span>
                      </button>
                    </td>
                    <td>
                      {r.race}
                      <small>{r.wave ? 'SAS ' + r.wave : 'Départ unique'}</small>
                    </td>
                    <td>{r.category}</td>
                    <td className="number">#{r.bib}</td>
                    <td>{r.paid}</td>
                    <td>
                      <Badge value={status(r)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">Aucun dossier pour ces critères.</p>
        )}
        <footer>
          {rows.length} dossier(s) affiché(s){' '}
          <button
            onClick={() => {
              setFilter(defaults);
              if (!preset) sessionStorage.removeItem(filterKey);
            }}
          >
            Effacer les filtres
          </button>
        </footer>
      </section>
      {current && (
        <Review
          close={() => setOpen('')}
          key={current.id + '-' + current.history.length}
          next={current.decision === 'À examiner' && next ? () => setOpen(next.id) : undefined}
          runner={current}
          save={save}
        />
      )}
    </>
  );
}
