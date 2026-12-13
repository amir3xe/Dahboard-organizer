import Image from 'next/image';
import { useState } from 'react';

import { EditorForm, Panel } from './dialog';
import { coverPhoto } from './uploads';

import type { Workspace, Save } from './model';
export function Edition({
  data,
  save,
  close,
}: Readonly<{ data: Workspace; save: Save; close: () => void }>) {
  const [edition, setEdition] = useState(data.edition);
  const [capacity, setCapacity] = useState(data.rules['Événement']?.capacity ?? 100),
    [price, setPrice] = useState(data.rules['Événement']?.price ?? 0),
    [reading, setReading] = useState(false),
    [error, setError] = useState('');
  return (
    <Panel close={close} title="Modifier l’événement" fullScreen>
      <EditorForm
        className="editor"
        onSave={async () => {
          await save((d) => {
            const name = edition.name.trim(),
              city = edition.city.trim();
            if (!name || !city) throw Error('Renseignez le nom et la commune.');
            if (reading) throw Error('Import de la photo en cours.');
            if (capacity < Math.max(d.runners.length, d.rules['Événement']?.reserved ?? 0))
              throw Error('Capacité insuffisante pour les inscrits ou places réservées.');
            d.rules['Événement'] = { ...d.rules['Événement'], capacity, price };
            if (edition.endDay && (!edition.day || edition.endDay < edition.day))
              throw Error('La fin de l’événement doit suivre son début.');
            d.edition = { ...edition, name, city };
          });
          close();
        }}
      >
        <label>
          Nom de l’événement
          <input
            maxLength={90}
            required={true}
            value={edition.name}
            onChange={(e) => setEdition({ ...edition, name: e.target.value })}
          />
        </label>
        <label>
          Commune
          <input
            maxLength={80}
            required={true}
            value={edition.city}
            onChange={(e) => setEdition({ ...edition, city: e.target.value })}
          />
        </label>
        <label>
          Date de départ (facultative)
          <input
            type="date"
            value={edition.day}
            onChange={(e) => setEdition({ ...edition, day: e.target.value })}
          />
        </label>
        <label>
          Date de fin (facultative)
          <input
            type="date"
            min={edition.day}
            value={edition.endDay ?? ''}
            onChange={(e) => setEdition({ ...edition, endDay: e.target.value })}
          />
        </label>
        <label>
          Description
          <textarea
            rows={4}
            value={edition.description}
            onChange={(e) => setEdition({ ...edition, description: e.target.value })}
          />
        </label>
        <fieldset>
          <legend>Photo de couverture</legend>
          {edition.photo && (
            <Image
              alt="Aperçu de la couverture"
              className="cover-preview"
              height={480}
              src={edition.photo}
              unoptimized={true}
              width={1200}
            />
          )}
          <label>
            Importer une photo
            <input
              accept="image/jpeg,image/png,image/webp"
              disabled={reading}
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                setReading(true);
                setError('');
                void coverPhoto(file)
                  .then((result) => setEdition((v) => ({ ...v, photo: result })))
                  .catch((cause: unknown) =>
                    setError(cause instanceof Error ? cause.message : 'Fichier illisible.')
                  )
                  .finally(() => setReading(false));
              }}
            />
          </label>
          {error && <p role="alert">{error}</p>}
          {edition.photo && (
            <button type="button" onClick={() => setEdition((v) => ({ ...v, photo: '' }))}>
              Retirer la photo
            </button>
          )}
        </fieldset>
        <fieldset>
          <legend>Lieu et informations pratiques</legend>
          {(
            [
              ['region', 'Wilaya'],
              ['address', 'Adresse du site'],
              ['contact', 'Contact organisateur'],
              ['access', 'Accès et stationnement'],
            ] as const
          ).map(([k, label]) => (
            <label key={k}>
              {label}
              <input
                value={edition[k]}
                onChange={(e) => setEdition({ ...edition, [k]: e.target.value })}
              />
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Réglages communs aux courses</legend>
          <label>
            Capacité de l’événement
            <input
              min="1"
              required={true}
              type="number"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
            />
          </label>
          <label>
            Tarif par défaut (DZD)
            <input
              min="0"
              required={true}
              step=".01"
              type="number"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
            />
          </label>
        </fieldset>
        <button className="primary" disabled={reading}>
          Enregistrer l’événement
        </button>
      </EditorForm>
    </Panel>
  );
}
