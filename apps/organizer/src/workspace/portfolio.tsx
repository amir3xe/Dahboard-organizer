import { useState } from 'react';

import { effectiveRules, status } from './model';
import { RegistrationTrend } from './registration-trend';
import { eventLink } from './scope';
import { EditForm, textField } from './wireframe-forms';

import type { Account, Catalog } from './repository';
export type Update = (change: (c: Catalog) => void) => Promise<void>;
export function AccountPanel({
  account,
  update,
  close,
}: Readonly<{ account: Account; update: Update; close: () => void }>) {
  return <EditForm close={close} title="Mon compte" saveLabel="Enregistrer mon compte" steps={[
    { title: 'Responsable', fields: <>
      <label>Nom du responsable<input name="name" defaultValue={account.name} /></label>
      <label>Adresse e-mail<input name="email" type="email" defaultValue={account.email} /></label>
      <label>Téléphone<input name="phone" type="tel" defaultValue={account.phone} /></label>
    </> },
    { title: 'Organisation', fields: <>
      <label>Nom de l’organisation<input name="organization" defaultValue={account.organization} /></label>
      <label>Commune du siège<input name="city" defaultValue={account.city} /></label>
    </> },
  ]} onSave={async fields => {
    await update(current => {
      current.account = { ...account, name: textField(fields, 'name') || 'Responsable sans nom', email: textField(fields, 'email'),
        phone: String(fields.get('phone') ?? ''), organization: textField(fields, 'organization') || 'Organisation sans nom', city: String(fields.get('city') ?? '') };
    });
    close();
  }} />;
}
export function Statistics({ catalog }: Readonly<{ catalog: Catalog }>) {
  const [selected, setSelected] = useState('');
  const events = catalog.events.filter((e) => !selected || e.id === selected);
  const runners = events.flatMap((e) => e.runners);
  const paid = runners.reduce((sum, r) => sum + (r.paid === 'SATIM' ? (r.receipt ?? 0) : 0), 0);
  return (
    <>
      <div className="headline">
        <div>
          <h1>Statistiques</h1>
          <p>Participation, paiements et activité terrain.</p>
        </div>
        <select
          aria-label="Périmètre statistique"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          <option value="">Tous les événements</option>
          {catalog.events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.edition.name}
            </option>
          ))}
        </select>
      </div>
      <div className="metrics">
        {[
          ['Inscriptions', runners.length],
          ['Confirmées', runners.filter((r) => status(r) === 'Confirmée').length],
          ['Recettes SATIM', paid.toLocaleString('fr-FR') + ' DA'],
          [
            'Dossards retirés',
            runners.filter((r) => r.passages.some((p) => p.action === 'Retrait')).length,
          ],
        ].map(([l, v]) => (
          <div key={l}>
            <small>{l}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <RegistrationTrend runners={runners} />
      <div className="dispatch">
        <section className="occupancy">
          <h2>Remplissage des courses</h2>
          {events.flatMap((e) =>
            e.races.map((r) => {
              const count = e.runners.filter((x) => x.race === r.name).length,
                max = effectiveRules(e, 'Événement/' + r.name).capacity;
              return (
                <a href={eventLink(e.id, 'courses', 'Événement/' + r.name)} key={e.id + r.id}>
                  <small>{e.edition.name}</small>
                  <span>
                    {r.name}
                    <b>
                      {count} / {max}
                    </b>
                  </span>
                  <progress aria-label={r.name} className="meter" max={max} value={count} />
                </a>
              );
            })
          )}
          {events.every((e) => !e.races.length) && <p>Aucune course configurée.</p>}
        </section>
        <section className="operations">
          <h2>État des dossiers</h2>
          {['À examiner', 'Confirmée', 'Paiement attendu', 'Refusée'].map((s) => (
            <div className="ledger" key={s}>
              <span>{s}</span>
              <b>{runners.filter((r) => status(r) === s).length}</b>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
