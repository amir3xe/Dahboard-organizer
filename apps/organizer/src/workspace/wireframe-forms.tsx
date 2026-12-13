import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';

import { Panel } from './dialog';
import { editionDate } from './model';
import { coverPhoto, readTrack } from './uploads';
import { allWireCourses, emptyCourse, type WireCourse, type WirePickup, type WireScope, type WireWave } from './wireframe-data';

export function ConfirmRemoval({ title, name, detail, close, remove }: {
  title: string; name: string; detail?: string; close: () => void; remove: () => void | Promise<void>;
}) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  return <Panel title={title} close={() => { if (!pending) close(); }} centered>
    <form className="wire-wizard" onSubmit={async event => {
      event.preventDefault();
      if (pending) return;
      setPending(true);
      try { await remove(); }
      catch (problem) { setError(problem instanceof Error ? problem.message : 'Suppression impossible.'); }
      finally { setPending(false); }
    }}>
      <div className="wire-wizard-content">
        <p>Supprimer <strong>{name}</strong> ?</p>
        {detail && <p>{detail}</p>}
        {error && <p className="alert" role="alert">{error}</p>}
      </div>
      <footer className="wire-wizard-actions">
        <button type="button" onClick={close} disabled={pending} autoFocus>Annuler</button>
        <button type="submit" className="wire-danger" disabled={pending}>Supprimer</button>
      </footer>
    </form>
  </Panel>;
}

type ReviewLine = readonly [label: string, value: string];

type FormStep = {
  title: string;
  fields: ReactNode;
  review?: ReviewLine[];
};

function stepControls(fieldset: HTMLFieldSetElement) {
  return Array.from(fieldset.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea'));
}

function reviewValues(fieldset: HTMLFieldSetElement): ReviewLine[] {
  return stepControls(fieldset).flatMap(control => {
    if (!control.name || ['file', 'hidden', 'password'].includes(control.type)) return [];
    const label = control.labels?.[0]?.firstChild?.textContent?.trim();
    const value = control instanceof HTMLSelectElement ? control.selectedOptions[0]?.textContent?.trim() : control.value.trim();
    if (!label || !value) return [];
    if (control.type === 'date') return [[label, editionDate(value)] as const];
    if (control.type === 'datetime-local') {
      const [day, time] = value.split('T');
      return [[label, editionDate(day) + ' · ' + time] as const];
    }
    return [[label, value] as const];
  });
}

export function EditForm({ title, close, steps, onSave, busy = false, saveLabel = 'Enregistrer' }: {
  title: string; close: () => void; steps: FormStep[]; busy?: boolean; saveLabel?: string;
  onSave: (fields: FormData) => void | Promise<void>;
}) {
  const [step, setStep] = useState(0);
  const [review, setReview] = useState<ReviewLine[][]>([]);
  const [editingReview, setEditingReview] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const saving = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const locked = busy || pending;
  const isReview = step === steps.length;
  const titles = [...steps.map(part => part.title), 'Récapitulatif'];

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (content.current) content.current.scrollTop = 0;
      heading.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [step]);

  function go(index: number, form?: HTMLFormElement) {
    if (index === steps.length && form) {
      const fieldsets = Array.from(form.querySelectorAll<HTMLFieldSetElement>('.wire-step-fields'));
      setReview(fieldsets.map((group, part) => [...reviewValues(group), ...(steps[part].review ?? [])]));
      setEditingReview(false);
    }
    setError('');
    setStep(index);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked || saving.current) return;
    if (!isReview) {
      go(editingReview ? steps.length : step + 1, event.currentTarget);
      return;
    }

    const fields = new FormData(event.currentTarget);
    saving.current = true;
    setPending(true);
    try { await onSave(fields); }
    catch (problem) { setError(problem instanceof Error ? problem.message : 'Enregistrement impossible.'); }
    finally { saving.current = false; setPending(false); }
  }

  return <Panel title={title} close={() => { if (!locked) close(); }} centered>
    <form className="wire-wizard wire-step-form" noValidate onChange={() => { if (error) setError(''); }} onSubmit={submit}>
      <nav aria-label="Progression du formulaire">
        <ol className="wire-step-progress">{titles.map((name, index) => <li key={name}>
          <button type="button" aria-label={`Étape ${index + 1} · ${name}`} aria-current={index === step ? 'step' : undefined}
            disabled={locked} onClick={event => {
              if (index === step) return;
              setEditingReview(isReview);
              go(index, event.currentTarget.form ?? undefined);
            }}><span aria-hidden="true">{index + 1}</span></button>
        </li>)}</ol>
      </nav>
      <div className="wire-wizard-content" ref={content}>
        <h3 className="wire-step-heading" ref={heading} tabIndex={-1}>{titles[step]}</h3>
        {steps.map((part, index) => <fieldset className="wire-fields wire-step-fields" hidden={index !== step} key={part.title}
          aria-label={part.title}>{part.fields}</fieldset>)}
        {isReview && <div className="wire-review">{steps.map((part, index) => <section key={part.title} className="wire-review-group">
          <div className="wire-review-heading">
            <h4>{part.title}</h4>
            <button type="button" className="wire-text-button" aria-label={'Modifier · ' + part.title} disabled={locked}
              onClick={() => { setEditingReview(true); go(index); }}>Modifier</button>
          </div>
          {review[index]?.length ? <dl>{review[index].map(([label, value], entry) => <div key={entry}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> :
            <p className="wire-muted">Aucune information renseignée.</p>}
        </section>)}</div>}
        {error && <p className="alert" role="alert">{error}</p>}
      </div>
      <footer className="wire-wizard-actions">
        {step > 0 ? <button type="button" onClick={() => go(step - 1)} disabled={locked}><ArrowLeft size={16} aria-hidden="true" /> Retour</button> :
          <button type="button" onClick={close} disabled={locked}>Annuler</button>}
        <button className="primary" type="submit" disabled={locked}>{isReview ? pending ? 'Enregistrement…' : saveLabel :
          <>{editingReview ? 'Revoir le récapitulatif' : 'Continuer'} <ArrowRight size={16} aria-hidden="true" /></>}</button>
      </footer>
    </form>
  </Panel>;
}

export function textField(fields: FormData, key: string) {
  return String(fields.get(key) ?? '').trim();
}

export function ScopeFields({ courses, scope, change }: {
  courses: WireCourse[]; scope: WireScope; change: (scope: WireScope) => void;
}) {
  const course = courses.find(item => item.id === scope.courseId);
  return <div className="wire-fields wire-fields-pair">
    <label>Course<select name="course" value={scope.courseId} onChange={event => change({ courseId: event.target.value, waveId: '' })}>
      <option value="">Tout l’événement</option>
      {courses.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>
    {!!course?.waves.length && <label>SAS<select name="wave" value={scope.waveId} onChange={event => change({ ...scope, waveId: event.target.value })}>
      <option value="">Toute la course</option>
      {course.waves.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>}
  </div>;
}

export function WaveForm({ course, original, close, save }: {
  course: WireCourse; original?: WireWave; close: () => void; save: (wave: WireWave) => void;
}) {
  return <EditForm title={original ? 'Modifier le SAS' : 'Ajouter un SAS'} close={close} steps={[
    { title: 'Identification', review: [['Course', course.name]], fields: <>
      <p className="wire-muted">{course.name}</p>
      <label>Nom du SAS<input name="name" defaultValue={original?.name} /></label>
    </> },
    { title: 'Départ et capacité', fields: <div className="wire-fields wire-fields-pair">
      <label>Heure de départ<input name="time" type="time" defaultValue={original?.time} /></label>
      <label>Capacité<input name="capacity" type="number" defaultValue={original?.capacity} /></label>
    </div> },
  ]} onSave={fields => save({ id: original?.id ?? crypto.randomUUID(), name: textField(fields, 'name') || 'SAS sans nom',
    time: textField(fields, 'time'), capacity: textField(fields, 'capacity') })} />;
}

export function CourseWizard({ original, close, save }: {
  original?: WireCourse; close: () => void; save: (course: WireCourse) => void;
}) {
  const [draft, setDraft] = useState(() => original ?? emptyCourse());
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');

  function field(key: Exclude<keyof WireCourse, 'id' | 'waves' | 'track' | 'categories'>, label: string, type = 'text') {
    return <label>{label}<input name={key} value={draft[key]} type={type} step={type === 'number' ? 'any' : undefined}
      onChange={event => setDraft(value => ({ ...value, [key]: event.target.value }))} /></label>;
  }
  async function importMedia(file: File, target: 'image' | 'track') {
    setReading(true);
    setError('');
    try {
      if (target === 'image') {
        const image = await coverPhoto(file);
        setDraft(value => ({ ...value, image }));
      } else {
        const { track, km, up, down, hasElevation } = await readTrack(file);
        setDraft(value => ({ ...value, track, distance: String(km), elevationGain: hasElevation ? String(up) : '',
          elevationLoss: hasElevation ? String(down) : '' }));
      }
    } catch (problem) { setError(problem instanceof Error ? problem.message : 'Fichier illisible.'); }
    finally { setReading(false); }
  }

  return <EditForm title={original ? 'Modifier la course' : 'Ajouter une course'} close={close} busy={reading} steps={[
    { title: 'Identité et départ', fields: <>
      {field('name', 'Nom de la course')}
      <div className="wire-fields wire-fields-pair">
        {field('distance', 'Distance en km', 'number')}
        {field('start', 'Date et heure de départ', 'datetime-local')}
      </div>
    </> },
    { title: 'Parcours et médias', review: [
      ...(draft.image ? [['Photo', 'Ajoutée'] as const] : []),
      ...(draft.track ? [['Tracé GPX', draft.track.name] as const] : []),
    ], fields: <>
        <label>Description<textarea name="description" value={draft.description} rows={3}
          onChange={event => setDraft(value => ({ ...value, description: event.target.value }))} /></label>
        <div className="wire-fields wire-fields-pair">{field('departure', 'Lieu de départ')}{field('arrival', 'Arrivée')}</div>
        {(['image', 'track'] as const).map(target => <div key={target} className="wire-fields">
          <label>{target === 'image' ? 'Photo' : 'Tracé GPX'}<input type="file" disabled={reading}
            accept={target === 'image' ? 'image/jpeg,image/png,image/webp' : '.gpx,application/gpx+xml'} onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) void importMedia(file, target);
            }} /></label>
          {draft[target] && <button type="button" disabled={reading} onClick={() => setDraft(value => ({
            ...value, [target]: target === 'image' ? '' : null,
          }))}>{target === 'image' ? 'Retirer la photo' : 'Retirer le GPX'}</button>}
        </div>)}
        <div className="wire-fields wire-fields-pair">{field('elevationGain', 'D+ (m)', 'number')}{field('elevationLoss', 'D− (m)', 'number')}</div>
        {reading && <p role="status">Lecture du fichier…</p>}
        {error && <p className="alert" role="alert">{error}</p>}
    </> },
    { title: 'Inscriptions et check-in', fields: <div className="wire-fields wire-fields-pair">
        {field('capacity', 'Capacité', 'number')}{field('price', 'Tarif en DZD', 'number')}
        {field('signUpFrom', 'Ouverture des inscriptions', 'datetime-local')}{field('signUpTo', 'Clôture des inscriptions', 'datetime-local')}
        {field('checkInFrom', 'Début du check-in', 'datetime-local')}{field('checkInTo', 'Fin du check-in', 'datetime-local')}
    </div> },
  ]} onSave={() => save({ ...draft, id: original?.id ?? crypto.randomUUID(), name: draft.name.trim() || 'Course sans nom' })} />;
}

export function PickupForm({ original, courses, initialScope = allWireCourses, close, save }: {
  original?: WirePickup; courses: WireCourse[]; initialScope?: WireScope; close: () => void; save: (pickup: WirePickup) => void;
}) {
  const [scope, changeScope] = useState<WireScope>(original ?? initialScope);
  return <EditForm title={original ? 'Modifier le créneau' : 'Ajouter un créneau'} close={close} steps={[
    { title: 'Guichet et périmètre', fields: <>
      <label>Guichet de retrait<input name="desk" defaultValue={original?.desk} /></label>
      <ScopeFields courses={courses} scope={scope} change={changeScope} />
    </> },
    { title: 'Horaires', fields: <div className="wire-fields wire-fields-pair">
      <label>Début<input name="start" type="time" defaultValue={original?.start} /></label>
      <label>Fin<input name="end" type="time" defaultValue={original?.end} /></label>
    </div> },
    { title: 'Lieu et accès', fields: <>
      <label>Adresse<input name="address" defaultValue={original?.address} /></label>
      <label>Consigne d’accès<textarea name="note" defaultValue={original?.note} rows={2} /></label>
      <label>Dossards prévus<input name="bibs" type="number" defaultValue={original?.bibs} /></label>
    </> },
  ]} onSave={fields => save({ ...original, ...scope, id: original?.id ?? crypto.randomUUID(), desk: textField(fields, 'desk') || 'Guichet sans nom',
    start: textField(fields, 'start'), end: textField(fields, 'end'), bibs: textField(fields, 'bibs'),
    address: textField(fields, 'address'), note: textField(fields, 'note') })} />;
}
