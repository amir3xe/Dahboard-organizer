import { useState } from 'react';

import { EditorForm, Panel } from './dialog';
import { effectiveRules, type Runner, type Save } from './model';
import { useScope } from './scope';
export function Enrollment({
  save,
  close,
  open,
}: Readonly<{ save: Save; close: () => void; open: (id: string) => void }>) {
  const { data, account } = useScope();
  const courses = data.races.map((r) => r.name);
  const [name, setName] = useState(''),
    [email, setEmail] = useState(''),
    [race, setRace] = useState<Runner['race']>(courses[0] ?? ''),
    [wave, setWave] = useState<Runner['wave']>(data.races[0]?.waves[0]?.name ?? ''),
    [paid, setPaid] = useState<Runner['paid']>('En attente');
  const waves = data.races.find((r) => r.name === race)?.waves.map((w) => w.name) ?? [];
  return (
    <Panel close={close} title="Inscription manuelle">
      <EditorForm
        className="editor"
        onSave={async () => {
          const id = 'INS-' + crypto.randomUUID().slice(0, 8).toUpperCase();
          await save((d) => {
            if (!d.races.find((r) => r.name === race)?.waves.some((w) => w.name === wave))
              throw Error('Sélectionnez une course et un SAS disponibles.');
            if (!name.trim()) throw Error('Indiquez le nom du participant.');
            if (
              d.runners.some(
                (r) => r.email.toLowerCase() === email.trim().toLowerCase() && r.race === race
              )
            )
              throw Error('Ce participant est déjà inscrit à cette course.');
            for (const [path, count] of [
              ['Événement', d.runners.length],
              ['Événement/' + race, d.runners.filter((r) => r.race === race).length],
              [
                'Événement/' + race + '/' + wave,
                d.runners.filter((r) => r.race === race && r.wave === wave).length,
              ],
            ] as const) {
              if (count >= effectiveRules(d, path).capacity)
                throw Error('Capacité atteinte pour ' + path + '.');
            }
            d.runners.push({
              id,
              name: name.trim(),
              email: email.trim().toLowerCase(),
              race,
              wave,
              category: 'À renseigner',
              bib: Math.max(0, ...d.runners.map((r) => r.bib)) + 1,
              paid,
              decision: 'À examiner',
              proof: 'Justificatif à fournir',
              history: ['Inscription manuelle par ' + account.name],
              registeredAt: new Date().toISOString(),
              passages: [],
            });
          });
          close();
          open(id);
        }}
      >
        <label>
          Nom complet
          <input
            autoComplete="name"
            required={true}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          E-mail du participant
          <input
            required={true}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Course
          <select
            value={race}
            onChange={(e) => {
              setRace(e.target.value);
              setWave(data.races.find((r) => r.name === e.target.value)?.waves[0]?.name ?? '');
            }}
          >
            {courses.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          SAS de départ
          <select value={wave} onChange={(e) => setWave(e.target.value)}>
            {waves.map((w) => (
              <option key={w}>{w}</option>
            ))}
          </select>
        </label>
        <label>
          Paiement
          <select value={paid} onChange={(e) => setPaid(e.target.value as Runner['paid'])}>
            <option>En attente</option>
            <option value="Organisation">Pris en charge par l’organisation</option>
          </select>
        </label>
        <p>Un dossard disponible sera attribué. Le dossier rejoindra la file de vérification.</p>
        <button className="primary">Créer le dossier</button>
      </EditorForm>
    </Panel>
  );
}
