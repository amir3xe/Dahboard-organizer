import { useState } from 'react';

import { EditorForm } from './dialog';
import { type Workspace, type Save } from './model';
import { useScope } from './scope';
export function Organization({
  data,
  save,
  section,
  select,
}: Readonly<{ data: Workspace; save: Save; section: string; select: (section: string) => void }>) {
  const { account } = useScope();
  const tab = ['Compte', 'Recettes'].includes(section) ? section : 'Équipe';
  const [email, setEmail] = useState(''),
    [role, setRole] = useState('Terrain');
  const receipts = data.runners.filter((runner) => runner.paid === 'SATIM');
  return (
    <div className="edition-organization">
      <div className="headline">
        <div>
          <h1>Équipe et recettes</h1>
          <p>{data.edition.name}</p>
        </div>
      </div>
      <div className="editor">
        <div aria-label="Informations de l’édition" className="org-tabs" role="group">
          {['Équipe', 'Compte', 'Recettes'].map((t) => (
            <button aria-pressed={tab === t} key={t} onClick={() => select(t)}>
              {t}
            </button>
          ))}
        </div>
        {tab === 'Équipe' && (
          <>
            <h2>Équipe de l’événement</h2>
            <p>
              {account.name} <small>Responsable de l’organisation</small>
            </p>
            {data.team.map((t) => (
              <p key={t.email}>
                {t.email}
                <small>{t.role} · Affectation locale</small>
              </p>
            ))}
            <EditorForm
              className="team-form"
              onSave={async () => {
                await save((d) => {
                  const address = email.trim().toLowerCase();
                  if (d.team.some((t) => t.email === address))
                    throw Error('Cet agent figure déjà dans votre équipe.');
                  d.team.push({ email: address, role });
                });
                setEmail('');
              }}
            >
              <label>
                E-mail de l’agent
                <input
                  required={true}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <label>
                Habilitation
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option>Terrain</option>
                  <option>Inscriptions et paiements</option>
                </select>
              </label>
              <button className="primary">Affecter à l’événement</button>
            </EditorForm>
          </>
        )}
        {tab === 'Compte' && (
          <>
            <h2>Compte organisateur</h2>
            <dl>
              {[
                ['Organisation', account.organization],
                ['Siège', account.city],
                ['Événement actif', data.edition.name],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
        {tab === 'Recettes' && (
          <>
            <h2>Encaissements SATIM</h2>
            <p>Montants des règlements enregistrés pour cette édition.</p>
            {!receipts.length && <p>Aucun règlement SATIM enregistré.</p>}
            {receipts.map((r) => (
              <div className="ledger" key={r.id}>
                <span>
                  {r.name}
                  <small>{r.id}</small>
                </span>
                <b>
                  {r.receipt === undefined
                    ? 'Montant indisponible'
                    : r.receipt.toLocaleString('fr-FR') + ' DZD'}
                </b>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
