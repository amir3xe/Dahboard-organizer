import { ArrowLeft, ArrowRight, CalendarDays, Check, ImagePlus, MapPin, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Panel } from './dialog';
import { announcementIssue } from './event-publication';
import { editionDate, type Race, type Workspace } from './model';
import { coverPhoto } from './uploads';

const steps = ['Identité et date', 'Courses', 'Récapitulatif'];
const distance = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 });
type Format = { id: string; name: string; km: string };
const emptyFormat = (): Format => ({ id: crypto.randomUUID(), name: '', km: '' });

export function CreateEvent({ draft, save, close }: {
  draft: Workspace;
  save: (event: Workspace) => Promise<void>;
  close: () => void;
}) {
  const [step, setStep] = useState(0);
  const [edition, setEdition] = useState({ ...draft.edition, name: '', city: '', region: '', day: '' });
  const [formats, setFormats] = useState(() => [emptyFormat()]);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  const identityError = !edition.name.trim() || !edition.region.trim()
    ? 'Renseignez le nom de l’événement et la wilaya.'
    : '';
  const filled = formats.filter(format => format.name.trim() || format.km !== '');
  const names = filled.map(format => format.name.trim() || distance.format(Number(format.km)) + ' km');
  const formatError = names.some(name => name.includes('/')) || new Set(names.map(name => name.toLowerCase())).size !== names.length
    ? 'Donnez un nom distinct à chaque course et évitez la barre oblique.'
    : '';
  const publicationError = formatError || announcementIssue(edition, filled.map(format => Number(format.km)));

  function go(next: number) {
    setError('');
    setStep(next);
  }

  async function finish(publish: boolean) {
    if (busy.current || reading) return;
    const blocking = publish ? publicationError : identityError || formatError;
    if (blocking) {
      setError(blocking);
      return;
    }
    busy.current = true;
    setSaving(true);
    setError('');
    const city = edition.city.trim() || edition.region.trim();
    const races: Race[] = filled.map((format, index) => ({
      id: format.id, name: names[index], description: '', start: '', departure: city,
      arrival: '', km: Number(format.km), up: 0, down: 0, track: null, waves: [],
    }));
    try {
      await save({
        ...draft,
        edition: {
          ...edition,
          name: edition.name.trim(),
          city,
          region: edition.region.trim(),
          publication: publish ? 'published' : 'draft',
          registrationPending: publish,
        },
        races,
      });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Enregistrement impossible.');
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  function changeFormat(id: string, change: Partial<Format>) {
    setFormats(list => list.map(format => format.id === id ? { ...format, ...change } : format));
  }

  return (
    <Panel title="Créer un événement" close={() => { if (!busy.current) close(); }} fullScreen>
      <form className="event-wizard" onSubmit={event => {
        event.preventDefault();
        if (step === steps.length - 1) void finish(false);
        else {
          const blocking = step === 0 ? identityError : formatError;
          if (blocking) setError(blocking);
          else go(step + 1);
        }
      }}>
        <nav aria-label="Étapes de création"><ol className="event-wizard-progress">
          {steps.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined}>
            <span>{index < step ? <Check size={15} aria-hidden="true" /> : index + 1}</span>{label}
          </li>)}
        </ol></nav>
        <div className="event-wizard-main">
          <section className="event-wizard-fields" aria-labelledby="event-wizard-step">
            <h2 ref={heading} tabIndex={-1} id="event-wizard-step">{steps[step]}</h2>
            {step === 0 && <>
              <label>Nom de l’événement<input value={edition.name} maxLength={90} onChange={event => setEdition({ ...edition, name: event.target.value })} /></label>
              <div className="event-wizard-pair">
                <label>Wilaya<input value={edition.region} maxLength={80} onChange={event => setEdition({ ...edition, region: event.target.value })} /></label>
                <label>Commune <small>Facultatif</small><input value={edition.city} maxLength={80} onChange={event => setEdition({ ...edition, city: event.target.value })} /></label>
              </div>
              <label>Date de l’événement <small>Facultatif</small><input type="date" value={edition.day} onChange={event => setEdition({ ...edition, day: event.target.value })} /></label>
              <label>Affiche <small>JPG, PNG ou WebP</small><input type="file" accept="image/jpeg,image/png,image/webp" disabled={reading} onChange={event => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (!file) return;
                setReading(true);
                setError('');
                void coverPhoto(file).then(photo => setEdition(value => ({ ...value, photo })))
                  .catch(error => setError(error instanceof Error ? error.message : 'Affiche illisible.'))
                  .finally(() => setReading(false));
              }} /></label>
              {reading && <p role="status">Préparation de l’affiche…</p>}
              {edition.photo && <button type="button" onClick={() => setEdition({ ...edition, photo: '' })}>Retirer l’affiche</button>}
            </>}
            {step === 1 && <>
              <p>Ajoutez les distances de l’annonce. Les horaires, SAS et tarifs se règlent ensuite dans l’événement.</p>
              {formats.map((format, index) => <div className="event-wizard-format" key={format.id}>
                <label>Distance {index + 1} (km)<input type="number" min="0" step=".001" value={format.km} onChange={event => changeFormat(format.id, { km: event.target.value })} /></label>
                <label>Nom de la course {index + 1}<small>Facultatif</small><input maxLength={90} placeholder="Ex. 10 km populaire" value={format.name} onChange={event => changeFormat(format.id, { name: event.target.value })} /></label>
                <button type="button" disabled={formats.length < 2} aria-label={'Retirer la course ' + (index + 1)} onClick={() => setFormats(list => list.filter(item => item.id !== format.id))}><Trash2 size={17} aria-hidden="true" /></button>
              </div>)}
              <button type="button" onClick={() => setFormats(list => [...list, emptyFormat()])}><Plus size={17} aria-hidden="true" /> Ajouter une course</button>
            </>}
            {step === 2 && <>
              <p>Publier l’annonce laisse les inscriptions à venir. Vous pourrez poursuivre la préparation dans les onglets de l’événement.</p>
              <dl className="event-wizard-review">
                <div><dt>Événement</dt><dd>{edition.name || 'À renseigner'}</dd></div>
                <div><dt>Wilaya</dt><dd>{edition.region || 'À renseigner'}</dd></div>
                <div><dt>Date</dt><dd>{editionDate(edition.day)}</dd></div>
                <div><dt>Courses</dt><dd>{names.join(' · ') || 'À préparer'}</dd></div>
              </dl>
              {publicationError && <p className="event-wizard-note">{publicationError}</p>}
            </>}
            {error && <p className="alert" role="alert">{error}</p>}
          </section>
          <section className="event-wizard-preview" aria-labelledby="event-wizard-preview">
            <h3 id="event-wizard-preview">Aperçu de l’annonce</h3>
            {edition.photo ? <Image src={edition.photo} alt="Affiche importée" width={600} height={360} unoptimized /> :
              <div className="event-wizard-placeholder"><ImagePlus size={27} aria-hidden="true" />Votre affiche</div>}
            <strong>{edition.name.trim() || 'Nom de l’événement'}</strong>
            <p><CalendarDays size={16} aria-hidden="true" />{editionDate(edition.day)}</p>
            <p><MapPin size={16} aria-hidden="true" />{edition.city.trim() || edition.region.trim() || 'Wilaya'}</p>
            {names.length > 0 && <p>{names.join(' · ')}</p>}
          </section>
        </div>
        <footer className="event-wizard-actions">
          <div>{step > 0 && <button type="button" disabled={saving} onClick={() => go(step - 1)}><ArrowLeft size={17} aria-hidden="true" /> Retour</button>}</div>
          <div>
            <button type={step === 2 ? 'submit' : 'button'} disabled={saving || reading} onClick={step === 2 ? undefined : () => void finish(false)}>Enregistrer le brouillon</button>
            {step < 2 ? <button className="primary" disabled={saving || reading}>Continuer <ArrowRight size={17} aria-hidden="true" /></button> :
              <button className="primary" type="button" disabled={saving || reading || !!publicationError} onClick={() => void finish(true)}>Publier l’annonce <ArrowRight size={17} aria-hidden="true" /></button>}
          </div>
        </footer>
      </form>
    </Panel>
  );
}
