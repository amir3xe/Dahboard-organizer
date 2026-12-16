import { ArrowLeft, ArrowRight, Check, Pencil, Trash2, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';

import { Panel } from './dialog';
import { editionDate } from './model';
import { coverPhoto, readTrack } from './uploads';
import { CourseElevation } from './course-elevation';
import { emptyCourse, type WireCourse, type WireScope, type WireWave } from './wireframe-data';
import { WireButton } from './wireframe-ui';

export function ConfirmRemoval({ title, name, detail, close, remove, confirmLabel = 'Bouton' }: {
  title: string; name: string; detail?: string; close: () => void; remove: () => void | Promise<void>; confirmLabel?: string;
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
        <button type="button" onClick={close} disabled={pending} autoFocus aria-label="Bouton · Annuler" title="Annuler">
          <X size={16} aria-hidden="true" /> Bouton
        </button>
        <button type="submit" className="wire-danger" disabled={pending}
          aria-label={confirmLabel + ' · Confirmer la suppression'}><Trash2 size={16} aria-hidden="true" />{confirmLabel}</button>
      </footer>
    </form>
  </Panel>;
}

type ReviewLine = readonly [label: string, value: string];

type FormStep = {
  title: string;
  fields: ReactNode;
  review?: ReviewLine[];
  problem?: string;
};

function stepControls(fieldset: HTMLFieldSetElement) {
  return Array.from(fieldset.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea'));
}

function reviewValues(fieldset: HTMLFieldSetElement): ReviewLine[] {
  return stepControls(fieldset).flatMap(control => {
    if (!control.name || ['file', 'hidden', 'password'].includes(control.type)) return [];
    if (control instanceof HTMLInputElement && control.type === 'checkbox') {
      return control.checked ? [[control.labels?.[0]?.textContent?.trim() || control.name, 'Oui'] as const] : [];
    }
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

export function EditForm({ title, close, steps, onSave, busy = false, saveLabel = 'Enregistrer', initialStep = 0, preview, previewLabel = 'Aperçu de la récompense', notice }: {
  title: string; close: () => void; steps: FormStep[]; busy?: boolean; saveLabel?: string; initialStep?: number; preview?: ReactNode; notice?: { step: number; content: ReactNode };
  onSave: (fields: FormData) => void | Promise<void>;
  previewLabel?: string;
}) {
  const [step, setStep] = useState(initialStep);
  const [review, setReview] = useState<ReviewLine[][]>([]);
  const [editingReview, setEditingReview] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const saving = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const previewLayout = useRef<HTMLDivElement>(null);
  const locked = busy || pending;
  const isReview = step === steps.length;
  const canSave = isReview || (!!preview && step === steps.length - 1);
  const titles = steps.map(part => part.title);
  if (!preview) titles.push('Récapitulatif');

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (content.current) content.current.scrollTop = 0;
      if (previewLayout.current) previewLayout.current.scrollTop = 0;
      heading.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [step]);

  function validUntil(index: number, form: HTMLFormElement) {
    const groups = Array.from(form.querySelectorAll<HTMLFieldSetElement>('.wire-step-fields'));
    for (const [part, group] of groups.slice(0, index).entries()) {
      const problem = steps[part].problem;
      if (problem) {
        setStep(part);
        setError(problem);
        return false;
      }
      const missing = stepControls(group).find(control => control.required && (!control.validity.valid || !control.value.trim()));
      if (missing) {
        setStep(part);
        setError('Complétez le champ obligatoire · ' + (missing.labels?.[0]?.firstChild?.textContent?.trim() || 'Valeur manquante'));
        requestAnimationFrame(() => missing.focus());
        return false;
      }
    }
    return true;
  }

  function go(index: number, form?: HTMLFormElement) {
    if (form && index > step && !validUntil(index, form)) return;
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
    if (!canSave) {
      go(editingReview ? steps.length : step + 1, event.currentTarget);
      return;
    }

    if (!validUntil(steps.length, event.currentTarget)) return;
    const fields = new FormData(event.currentTarget);
    saving.current = true;
    setPending(true);
    try { await onSave(fields); }
    catch (problem) { setError(problem instanceof Error ? problem.message : 'Enregistrement impossible.'); }
    finally { saving.current = false; setPending(false); }
  }

  const fields = <>
      {titles.length > 1 && <nav aria-label="Progression du formulaire">
        <ol className="wire-step-progress">{titles.map((name, index) => <li key={name}>
          <button type="button" aria-label={`Étape ${index + 1} · ${name}`} aria-current={index === step ? 'step' : undefined}
            disabled={locked} onClick={event => {
              if (index === step) return;
              setEditingReview(isReview);
              go(index, event.currentTarget.form ?? undefined);
            }}><span aria-hidden="true">{index + 1}</span><b>{name}</b></button>
        </li>)}</ol>
      </nav>}
      <div className="wire-wizard-content" ref={content}>
        <h3 className="wire-step-heading" ref={heading} tabIndex={-1}>{titles[step]}</h3>
        {steps.map((part, index) => <fieldset className="wire-fields wire-step-fields" hidden={index !== step} key={part.title}
          aria-label={part.title}>{part.fields}</fieldset>)}
        {isReview && <div className="wire-review">{steps.map((part, index) => <section key={part.title} className="wire-review-group">
          <div className="wire-review-heading">
            <h4>{part.title}</h4>
            <button type="button" className="wire-text-button" aria-label={'Bouton · Modifier · ' + part.title} title={'Modifier · ' + part.title}
              disabled={locked} onClick={() => { setEditingReview(true); go(index); }}><Pencil size={15} aria-hidden="true" /> Bouton</button>
          </div>
          {!!review[index]?.length && <dl>{review[index].map(([label, value], entry) => <div key={entry}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
        </section>)}</div>}
        {error && <p className="alert" role="alert">{error}</p>}
      </div>
  </>;

  return <Panel title={title} close={() => { if (!locked) close(); }} centered>
    <form className="wire-wizard wire-step-form" noValidate onChange={() => { if (error) setError(''); }} onSubmit={submit}>
      {preview ? <div className="wire-preview-layout" ref={previewLayout}>
        <div className="wire-preview-main">{fields}</div>
        <section className="wire-preview-aside" aria-label={previewLabel}>{preview}</section>
      </div> : fields}
      {notice && (step === notice.step || isReview) && notice.content}
      <footer className="wire-wizard-actions">
        {step > 0 ? <button type="button" onClick={() => go(step - 1)} disabled={locked}><ArrowLeft size={16} aria-hidden="true" /> Précédent</button> :
          <button type="button" onClick={close} disabled={locked} aria-label="Bouton · Annuler" title="Annuler">
            <X size={16} aria-hidden="true" /> Bouton
          </button>}
        <button className="primary" type="submit" disabled={locked}
          aria-label={canSave ? 'Bouton · ' + saveLabel : undefined} title={canSave ? saveLabel : undefined} aria-busy={pending}>
          {canSave ? 'Bouton' : 'Suivant'}
          {canSave ? <Check size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
        </button>
      </footer>
    </form>
  </Panel>;
}

export function textField(fields: FormData, key: string) {
  return String(fields.get(key) ?? '').trim();
}

export function ScopeFields({ courses, scope, change, departure = false }: {
  courses: WireCourse[]; scope: WireScope; change: (scope: WireScope) => void; departure?: boolean;
}) {
  const course = courses.find(item => item.id === scope.courseId);
  return <div className="wire-fields wire-fields-pair">
    <label>Course<select name="course" required={departure} value={scope.courseId} onChange={event => change({ courseId: event.target.value, waveId: '' })}>
      <option value="">{departure ? 'Choisir la course' : 'Tout l’événement'}</option>
      {courses.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>
    {!!course?.waves.length && <label>SAS<select name="wave" required={departure} value={scope.waveId} onChange={event => change({ ...scope, waveId: event.target.value })}>
      <option value="">{departure ? 'Choisir le SAS' : 'Toute la course'}</option>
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
      <label>Temps minimal<input name="minTime" placeholder="HH:MM:SS" defaultValue={original?.minTime} /></label>
      <label>Temps maximal<input name="maxTime" placeholder="HH:MM:SS" defaultValue={original?.maxTime} /></label>
    </div> },
  ]} onSave={fields => {
    const minTime = textField(fields, 'minTime'), maxTime = textField(fields, 'maxTime');
    if ([minTime, maxTime].some(time => time && !/^\d\d:[0-5]\d:[0-5]\d$/.test(time)) || (maxTime && minTime > maxTime))
      throw Error('Vérifiez la plage de temps au format HH:MM:SS.');
    save({ ...original, minTime, maxTime, id: original?.id ?? crypto.randomUUID(), name: textField(fields, 'name') || 'SAS sans nom',
      time: textField(fields, 'time'), capacity: textField(fields, 'capacity') });
  }} />;
}

export function CourseWizard({ original, close, save, initialStep }: {
  original?: WireCourse; initialStep?: number; close: () => void; save: (course: WireCourse) => void;
}) {
  const [draft, setDraft] = useState(() => original ?? emptyCourse());
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');

  function field(key: Exclude<keyof WireCourse, 'id' | 'waves' | 'track' | 'categories' | 'stations'>, label: string, type = 'text') {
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

  return <EditForm title={original ? 'Modifier la course' : 'Ajouter une course'} initialStep={initialStep} close={close} busy={reading} steps={[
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
        <div className="wire-fields wire-fields-pair">{(['image', 'track'] as const).map(target => <div key={target} className="wire-file">
          <label>{target === 'image' ? 'Photo' : 'Tracé GPX'}<input type="file" disabled={reading}
            accept={target === 'image' ? 'image/jpeg,image/png,image/webp' : '.gpx,application/gpx+xml'} onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) void importMedia(file, target);
            }} /></label>
          {target === 'image' && draft.image && <Image className="wire-course-photo" src={draft.image}
            alt="Photo de la course" width={360} height={180} unoptimized />}
          {target === 'track' && draft.track && <span className="wire-file-name">{draft.track.name}</span>}
          {draft[target] && <WireButton icon={Trash2} disabled={reading} label={target === 'image' ? 'Retirer la photo' : 'Retirer le GPX'}
            onClick={() => setDraft(value => ({
            ...value, [target]: target === 'image' ? '' : null,
          }))} />}
        </div>)}</div>
        <div className="wire-fields wire-fields-pair">{field('elevationGain', 'D+ (m)', 'number')}{field('elevationLoss', 'D− (m)', 'number')}</div>
        {draft.track && <CourseElevation track={draft.track} />}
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
