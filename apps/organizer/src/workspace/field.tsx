import { ArrowRight, ScanLine, Search } from 'lucide-react';
import { useState } from 'react';

import { EditorForm, Panel } from './dialog';
import { matches, status, type Runner, type Save, type Workspace } from './model';
import { useScope } from './scope';
type Action = 'Entrée' | 'Sortie' | 'Refus' | 'Retrait';
function inside(r: Runner) {
  return (
    r.passages.find((p) => p.action === 'Entrée' || p.action === 'Sortie')?.action === 'Entrée'
  );
}
function validatePassage(target: Runner, action: Action, reason: string) {
  if (action === 'Entrée' && inside(target)) throw Error('Entrée déjà enregistrée.');
  if (action === 'Sortie' && !inside(target)) throw Error('Le participant est déjà sorti.');
  if (action !== 'Refus' && status(target) !== 'Confirmée')
    throw Error('Le dossier doit être confirmé.');
  if (action === 'Refus' && !reason.trim()) throw Error('Précisez le motif du refus.');
}
function Gate({
  runner: r,
  data,
  save,
  close,
}: Readonly<{ runner: Runner; data: Workspace; save: Save; close: () => void }>) {
  const { account } = useScope();
  const sessions = data.sessions.filter(
    (s) =>
      (s.race === 'Toutes les courses' || s.race === r.race) && (!s.wave || s.wave === r.wave)
  );
  const [action, setAction] = useState<Action>(inside(r) ? 'Sortie' : 'Entrée'),
    [reason, setReason] = useState(''),
    [sessionId, setSession] = useState(sessions[0]?.id ?? ''),
    [unchecked, setUnchecked] = useState<string[]>([]),
    [proxy, setProxy] = useState(false),
    [verified, setVerified] = useState(false);
  const session = sessions.find((s) => s.id === sessionId);
  return (
    <Panel close={close} title="Contrôle du participant">
      <EditorForm
        className="editor"
        onSave={async () => {
          await save((d) => {
            const target = d.runners.find((t) => t.id === r.id);
            if (!target) throw Error('Participant introuvable.');
            validatePassage(target, action, reason);
            let note = reason.trim();
            if (action === 'Retrait') {
              if (!session || !verified)
                throw Error('Vérifiez les pièces demandées pour ce retrait.');
              if (target.passages.some((p) => p.action === 'Retrait'))
                throw Error('Dossard déjà retiré.');
              const gear = session.gear.filter((g) => !unchecked.includes(g));
              if (!gear.includes('Dossard'))
                throw Error('Sélectionnez le dossard pour enregistrer son retrait.');
              note = [session.name, proxy ? 'Par mandataire' : 'En personne', gear.join(', '), note]
                .filter(Boolean)
                .join(' · ');
            }
            target.passages.unshift({
              action,
              at: new Date().toISOString(),
              note,
              agent: account.name,
            });
          });
          close();
        }}
      >
        <small>
          Dossard #{r.bib} · {status(r)}
        </small>
        <h2>{r.name}</h2>
        <p>
          {r.race} · SAS {r.wave}
        </p>
        <label>
          Opération
          <select value={action} onChange={(e) => setAction(e.target.value as Action)}>
            {[inside(r) ? 'Sortie' : 'Entrée', 'Retrait', 'Refus'].map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        {action === 'Retrait' && (
          <fieldset>
            <legend>Remise du dossard</legend>
            <label>
              Session
              <select
                required={true}
                value={sessionId}
                onChange={(e) => {
                  setSession(e.target.value);
                  setUnchecked([]);
                  setVerified(false);
                  setProxy(false);
                }}
              >
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            {session?.proxy && (
              <label className="check">
                <input
                  checked={proxy}
                  type="checkbox"
                  onChange={(e) => {
                    setProxy(e.target.checked);
                    setVerified(false);
                  }}
                />
                Retrait par mandataire
              </label>
            )}
            {session?.gear.map((g) => (
              <label className="check" key={g}>
                <input
                  checked={!unchecked.includes(g)}
                  type="checkbox"
                  onChange={(e) =>
                    setUnchecked(
                      e.target.checked ? unchecked.filter((t) => t !== g) : [...unchecked, g]
                    )
                  }
                />
                {g}
              </label>
            ))}
            <label className="check">
              <input
                checked={verified}
                required={true}
                type="checkbox"
                onChange={(e) => setVerified(e.target.checked)}
              />
              Pass ou dossard vérifié{session?.identity ? ' et pièce du coureur contrôlée' : ''}
              {proxy ? ' et pièce du mandataire contrôlée' : ''}
            </label>
          </fieldset>
        )}
        <label>
          {action === 'Refus' ? 'Motif du refus' : 'Note du contrôle'}
          <textarea
            required={action === 'Refus'}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
        <button className="primary">Enregistrer le passage</button>
        <h3>Historique terrain</h3>
        {r.passages.length ? (
          r.passages.map((p, i) => (
            <p key={i}>
              <b>{p.action}</b> · {new Date(p.at).toLocaleString('fr-FR')} · {p.agent}
              <small>{p.note}</small>
            </p>
          ))
        ) : (
          <p>Aucun passage enregistré.</p>
        )}
      </EditorForm>
    </Panel>
  );
}
export function Field({ data, save }: Readonly<{ data: Workspace; save: Save }>) {
  const [q, setQ] = useState(''),
    [id, setId] = useState('');
  const r = data.runners.find((t) => t.id === id);
  const rows = data.runners.filter((t) => matches(t, q.replace(/^#/, '')));
  return (
    <>
      <div className="headline">
        <div>
          <h1>Poste Jour J</h1>
          <p>Retraits, entrées et sorties des participants.</p>
        </div>
      </div>
      <div className="gate-bar">
        <ScanLine />
        <div>
          <b>Contrôle des dossards</b>
          <small>
            {data.runners.filter(inside).length} sur site ·{' '}
            {data.runners.filter((t) => t.passages.some((p) => p.action === 'Retrait')).length}{' '}
            dossards retirés
          </small>
        </div>
      </div>
      <section className="register gate">
        <label className="search">
          <Search size={18} />
          <input
            aria-label="Trouver un dossard"
            placeholder="Nom, dossard ou identifiant du Pass"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                const exact = rows.find(
                  (t) => String(t.bib) === q.trim().replace(/^#/, '') || t.id === q.trim()
                );
                const match = exact ?? (rows.length === 1 ? rows[0] : undefined);
                if (match) setId(match.id);
              }
            }}
          />
        </label>
        {rows.map((t) => (
          <button className="gate-row" key={t.id} onClick={() => setId(t.id)}>
            <b>#{t.bib}</b>
            <span>
              {t.name}
              <small>
                {t.race} · {t.wave}
              </small>
            </span>
            <small>{inside(t) ? 'Sur site' : status(t)}</small>
            <ArrowRight size={16} />
          </button>
        ))}
        {!rows.length && <p className="empty">Aucun dossard correspondant.</p>}
      </section>
      {r && <Gate close={() => setId('')} data={data} runner={r} save={save} />}
    </>
  );
}
