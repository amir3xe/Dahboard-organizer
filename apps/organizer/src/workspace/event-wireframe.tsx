import { ArrowUpRight, CalendarDays, Flag, ImageIcon, MapPin } from 'lucide-react';
import Image from 'next/image';
import { useState, type ReactNode } from 'react';

import { Panel } from './dialog';
import { editionDate, type Save, type Workspace } from './model';
import { coverPhoto } from './uploads';
import { allWireCourses, participantName, scopeMatches, upsertById, wireframeLink, type ChangeWireEdition, type WireCourse, type WireEdition, type WireParticipant, type WireScope, type WireWave } from './wireframe-data';
import { ConfirmRemoval, CourseWizard, EditForm, ScopeFields, textField, WaveForm } from './wireframe-forms';
import { WireBibs, WireDay } from './wireframe-operations';
import { CourseRoute, WireframeOverview } from './wireframe-overview';
import { WireTeam } from './wireframe-staff';
import { AddAction, ExampleTable, RowActions, Section, useItemEditor } from './wireframe-ui';

function CourseFilters({ courses, scope, change }: {
  courses: WireCourse[]; scope: WireScope; change: (scope: WireScope) => void;
}) {
  if (!courses.length) return null;
  const course = courses.find(item => item.id === scope.courseId);
  return <>
    <label>Course<select value={scope.courseId} onChange={event => change({ courseId: event.target.value, waveId: '' })}>
      <option value="">Toutes les courses</option>
      {courses.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>
    {!!course?.waves.length && <label>SAS<select value={scope.waveId} onChange={event => change({ courseId: course.id, waveId: event.target.value })}>
      <option value="">Tous les SAS</option>
      {course.waves.map(wave => <option key={wave.id} value={wave.id}>{wave.name}</option>)}
    </select></label>}
  </>;
}

function Courses({ eventId, scope, select, edition, update }: {
  eventId: string; scope: WireScope; select: (scope: WireScope) => void; edition: WireEdition; update: ChangeWireEdition;
}) {
  const { courses } = edition;
  const course = courses.find(item => item.id === scope.courseId) ?? courses[0];
  const editor = useItemEditor<WireCourse>();
  return <>
    <div className="wire-toolbar">
      {courses.length ? <ul className="wire-choices" aria-label="Courses au programme">{courses.map(item => <li key={item.id}>
        <button type="button" aria-pressed={course?.id === item.id}
          onClick={() => { if (scope.courseId !== item.id) select({ courseId: item.id, waveId: '' }); }}>
          <strong>{item.name}</strong><small>{[item.distance && item.distance + ' km', item.start.slice(11, 16)].filter(Boolean).join(' · ')}</small>
        </button>
      </li>)}</ul> : <p className="wire-empty-note">Aucune course au programme.</p>}
      <div className="wire-toolbar-actions">
        <AddAction label="Ajouter une course" action={editor.add} />
        {course && <RowActions name={course.name} edit={() => editor.edit(course)} remove={() => editor.remove(course)} />}
      </div>
    </div>
    {course && <CourseSettings key={course.id} course={course} eventId={eventId} scope={scope} select={select} update={update} />}
    {editor.dialog?.action === 'edit' && <CourseWizard original={editor.dialog.item}
      close={editor.close} save={item => {
        update(current => ({ ...current, courses: upsertById(current.courses, item) }));
        select({ courseId: item.id, waveId: scope.courseId === item.id ? scope.waveId : '' });
        editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer la course" name={editor.dialog.item.name}
      detail="Ses créneaux et résultats seront supprimés. Les participants et les postes seront désaffectés."
      close={editor.close} remove={() => {
        if (editor.dialog?.action !== 'remove') return;
        const id = editor.dialog.item.id;
        update(current => ({
          ...current, courses: current.courses.filter(item => item.id !== id),
          pickups: current.pickups.filter(item => item.courseId !== id),
          results: current.results.filter(item => item.courseId !== id),
          participants: current.participants.map(item => item.courseId === id ? { ...item, ...allWireCourses, category: undefined } : item),
          posts: current.posts.map(item => item.courseId === id ? { ...item, ...allWireCourses } : item),
        }));
        select(allWireCourses);
        editor.close();
      }} />}
  </>;
}

function CourseSettings({ course, scope, eventId, select, update }: {
  course: WireCourse; scope: WireScope; eventId: string; select: (scope: WireScope) => void; update: ChangeWireEdition;
}) {
  const waves = useItemEditor<WireWave>();
  const categories = useItemEditor<string>();
  const courseScope = { courseId: course.id, waveId: scope.waveId };
  const changeCourse = (change: (item: WireCourse) => WireCourse) => update(current => ({
    ...current, courses: current.courses.map(item => item.id === course.id ? change(item) : item),
  }));
  const changeCategory = (previous: string | undefined, next: string | undefined) => {
    update(current => ({
      ...current, courses: current.courses.map(item => item.id === course.id ? {
        ...item, categories: [...(item.categories ?? []).map(value => value === previous ? next : value)
          .filter((value): value is string => value !== undefined), ...(!previous && next ? [next] : [])],
      } : item),
      participants: current.participants.map(item => previous && item.courseId === course.id && item.category === previous ? { ...item, category: next } : item),
    }));
    categories.close();
  };

  return <>
    <div className="wire-layout">
      <Section title="Départs" action={<AddAction label="Ajouter un SAS" action={waves.add} />}>
        {course.waves.length ? <ul className="wire-selection-list wire-manage-list">{course.waves.map(wave => <li key={wave.id}>
          <button type="button" aria-pressed={scope.waveId === wave.id}
            onClick={() => select({ courseId: course.id, waveId: wave.id })}>
            <span className="wire-wave-label"><strong>{wave.name}</strong>{wave.time && <small>{wave.time}</small>}</span>
            {wave.capacity && <span className="wire-muted">{wave.capacity} places</span>}
          </button>
          <RowActions name={wave.name} edit={() => waves.edit(wave)} remove={() => waves.remove(wave)} />
        </li>)}</ul> : <p className="wire-empty-note">Départ unique{course.start && ' · ' + course.start.slice(11, 16)}</p>}
        {course.track && <details className="wire-details"><summary>Parcours GPX</summary><CourseRoute course={course} /></details>}
        <div className="wire-actions">
          <a className="wire-link" href={wireframeLink(eventId, 'retraits', courseScope)}>Voir les guichets <ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className="wire-link" href={wireframeLink(eventId, 'terrain', courseScope)}>Jour J <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </Section>
      <div className="wire-context">
        <Section title="Catégories" action={<AddAction label="Ajouter une catégorie" action={categories.add} />}>
          {course.categories?.length ? <ul className="wire-selection-list wire-manage-list">
            {course.categories.map(category => <li key={category}><span className="wire-item-label">{category}</span>
              <RowActions name={category} edit={() => categories.edit(category)} remove={() => categories.remove(category)} />
            </li>)}
          </ul> : <p className="wire-empty-note">Aucune catégorie renseignée.</p>}
        </Section>
      </div>
    </div>
    {waves.dialog?.action === 'edit' && <WaveForm course={course} original={waves.dialog.item} close={waves.close}
      save={wave => { changeCourse(item => ({ ...item, waves: upsertById(item.waves, wave) })); waves.close(); }} />}
    {waves.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer le SAS" name={waves.dialog.item.name}
      detail="Les participants, postes et créneaux associés resteront rattachés à la course." close={waves.close} remove={() => {
        if (waves.dialog?.action !== 'remove') return;
        const id = waves.dialog.item.id;
        const clear = <T extends WireScope>(item: T) => item.courseId === course.id && item.waveId === id ? { ...item, waveId: '' } : item;
        update(current => ({
          ...current, courses: current.courses.map(item => item.id === course.id ? { ...item, waves: item.waves.filter(w => w.id !== id) } : item),
          participants: current.participants.map(clear), pickups: current.pickups.map(clear), posts: current.posts.map(clear),
        }));
        if (scope.waveId === id) select({ courseId: course.id, waveId: '' });
        waves.close();
      }} />}
    {categories.dialog?.action === 'edit' && <EditForm title={categories.dialog.item ? 'Modifier la catégorie' : 'Ajouter une catégorie'}
      close={categories.close} steps={[{ title: 'Catégorie', review: [['Course', course.name]], fields: <>
        <p className="wire-muted">{course.name}</p>
        <label>Nom<input name="name" defaultValue={categories.dialog.item} /></label>
      </> }]} onSave={fields => {
        const previous = categories.dialog?.item;
        const base = textField(fields, 'name') || 'Catégorie sans nom';
        const used = new Set(course.categories?.filter(value => value !== previous).map(value => value.toLowerCase()));
        let name = base;
        for (let suffix = 2; used.has(name.toLowerCase()); suffix++) name = `${base} (${suffix})`;
        changeCategory(previous, name);
      }} />}
    {categories.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer la catégorie" name={categories.dialog.item}
      detail="Les inscriptions associées seront conservées sans catégorie." close={categories.close}
      remove={() => changeCategory(categories.dialog?.item, undefined)} />}
  </>;
}

function ParticipantForm({ original, scope, courses, close, save }: {
  original?: WireParticipant; scope: WireScope; courses: WireCourse[]; close: () => void; save: (item: WireParticipant) => void;
}) {
  const [target, setTarget] = useState<WireScope>(original ?? scope);
  const [category, setCategory] = useState(original?.category ?? '');
  const options = courses.find(course => course.id === target.courseId)?.categories ?? [];
  return <EditForm title={original ? 'Modifier le participant' : 'Ajouter un participant'} close={close} steps={[
    { title: 'Identité', fields: <>
      <label>Nom<input name="name" defaultValue={original && participantName(original)} /></label>
      <label>N° de dossard<input name="bib" defaultValue={original?.bib} /></label>
    </> },
    { title: 'Course et catégorie', fields: <>
      <ScopeFields courses={courses} scope={target} change={next => { if (next.courseId !== target.courseId) setCategory(''); setTarget(next); }} />
      {!!options.length && <label>Catégorie<select name="category" value={category} onChange={event => setCategory(event.target.value)}>
        <option value="">Aucune</option>{options.map(option => <option key={option}>{option}</option>)}
      </select></label>}
    </> },
    { title: 'Dossier et paiement', fields: <div className="wire-fields wire-fields-pair">
      <label>Dossier<select name="dossier" defaultValue={original?.dossier ?? 'À vérifier'}><option>À vérifier</option><option>Confirmé</option></select></label>
      <label>Paiement<select name="payment" defaultValue={original?.payment ?? ''}>
        <option value="">Non renseigné</option><option>En attente</option><option>Réglé</option>
      </select></label>
    </div> },
  ]} onSave={fields => save({ ...target, id: original?.id ?? crypto.randomUUID(), name: textField(fields, 'name') || 'Participant sans nom', bib: textField(fields, 'bib'),
      category: category || undefined, dossier: textField(fields, 'dossier'), payment: textField(fields, 'payment') || undefined,
      pickedUp: original?.pickedUp ?? false, checkedIn: original?.checkedIn ?? false })} />;
}

function RegistrationsExample({ scope, edition, update, filters }: {
  scope: WireScope; edition: WireEdition; update: ChangeWireEdition; filters: ReactNode;
}) {
  const { courses, participants } = edition;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [selected, select] = useState('');
  const editor = useItemEditor<WireParticipant>();
  const categories = [...new Set(courses.filter(course => !scope.courseId || course.id === scope.courseId).flatMap(course => course.categories ?? []))];
  const effectiveCategory = categories.includes(category) ? category : '';
  const rows = participants.filter(item => scopeMatches(scope, item) && (!effectiveCategory || item.category === effectiveCategory)
    && (participantName(item) + ' ' + item.bib).toLowerCase().includes(query.trim().toLowerCase()));
  const chosen = rows.find(item => item.id === selected) ?? rows[0];

  return <>
    <div className="wire-toolbar">
      <div className="wire-filters" role="group" aria-label="Filtres des inscriptions">
        <label>Participant ou dossard<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
        {filters}
        {categories.length > 0 && <label>Catégorie<select value={effectiveCategory} onChange={event => setCategory(event.target.value)}>
          <option value="">Toutes les catégories</option>{categories.map(item => <option key={item}>{item}</option>)}
        </select></label>}
      </div>
      <AddAction label="Ajouter un participant" action={editor.add} />
    </div>
    <div className="wire-layout">
      <Section title="Registre des participants">
        <ExampleTable columns={['Participant', 'Course', 'Dossier']} rows={rows.map(item => [
          <button className="wire-text-button" type="button" aria-pressed={chosen?.id === item.id}
            onClick={() => select(item.id)}>{participantName(item)}</button>,
          courses.find(course => course.id === item.courseId)?.name ?? '—', item.dossier,
        ])} />
      </Section>
      {(chosen || participants.length > 0) && <div className="wire-context" role="complementary" aria-label="Dossier du participant sélectionné">
        <Section title={chosen ? participantName(chosen) : 'Dossier du participant'}
          action={chosen && <RowActions name={participantName(chosen)} edit={() => editor.edit(chosen)} remove={() => editor.remove(chosen)} />}>
          {chosen ? <dl className="wire-detail-list">
            {chosen.bib && <div><dt>Dossard</dt><dd>#{chosen.bib}</dd></div>}
            {chosen.waveId && <div><dt>SAS</dt><dd>{courses.find(course => course.id === chosen.courseId)?.waves.find(wave => wave.id === chosen.waveId)?.name}</dd></div>}
            {chosen.category && <div><dt>Catégorie</dt><dd>{chosen.category}</dd></div>}
            {chosen.payment && <div><dt>Paiement</dt><dd>{chosen.payment}</dd></div>}
          </dl> : <p className="wire-empty-note">Aucun participant sélectionné.</p>}
        </Section>
      </div>}
    </div>
    {editor.dialog?.action === 'edit' && <ParticipantForm original={editor.dialog.item} scope={scope} courses={courses}
      close={editor.close} save={item => {
        update(current => ({
          ...current, participants: upsertById(current.participants, item),
          results: current.results.map(result => result.participantId === item.id && result.courseId !== item.courseId
            ? { ...result, participantId: undefined, name: result.name || participantName(item) } : result),
        }));
        select(item.id); setQuery(''); setCategory(''); editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer le participant" name={participantName(editor.dialog.item)}
      detail="Ses résultats resteront consultables avec son nom." close={editor.close} remove={() => {
        if (editor.dialog?.action !== 'remove') return;
        const item = editor.dialog.item;
        update(current => ({
          ...current, participants: current.participants.filter(person => person.id !== item.id),
          results: current.results.map(result => result.participantId === item.id ? { ...result, participantId: undefined, name: participantName(item) } : result),
        }));
        editor.close();
      }} />}
  </>;
}

const titles: Record<string, string> = {
  courses: 'Courses et SAS',
  inscriptions: 'Inscriptions',
  retraits: 'Dossards',
  equipe: 'Équipe',
  terrain: 'Jour J',
};

function EventBasics({ title, initial, close, save, saveLabel }: {
  title: string; initial: Workspace['edition']; close: () => void; saveLabel?: string;
  save: (edition: Workspace['edition']) => Promise<void>;
}) {
  const [photo, setPhoto] = useState(initial.photo);
  const [reading, setReading] = useState(false);
  const [imageError, setImageError] = useState('');
  return <EditForm title={title} close={close} busy={reading} saveLabel={saveLabel} steps={[
    { title: 'Identité', fields: <>
      <label>Nom de l’événement<input name="name" defaultValue={initial.name} /></label>
      <label>Description<textarea name="description" defaultValue={initial.description} rows={3} /></label>
    </> },
    { title: 'Calendrier et lieu', fields: <div className="wire-fields wire-fields-pair">
      <label>Date de début<input name="day" type="date" defaultValue={initial.day} /></label>
      <label>Date de fin<input name="end" type="date" defaultValue={initial.endDay} /></label>
      <label>Commune<input name="city" defaultValue={initial.city === 'À définir' ? '' : initial.city} /></label>
      <label>Wilaya<input name="region" defaultValue={initial.region} /></label>
    </div> },
    { title: 'Affiche', review: photo ? [['Affiche', 'Ajoutée']] : [], fields: <>
      <label>Affiche<input type="file" accept="image/jpeg,image/png,image/webp" disabled={reading} onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        setImageError('');
        setReading(true);
        void coverPhoto(file).then(setPhoto).catch(problem => setImageError(problem instanceof Error ? problem.message : 'Affiche illisible.'))
          .finally(() => setReading(false));
      }} /></label>
      {reading && <p role="status">Préparation de l’affiche…</p>}
      {photo && <button type="button" disabled={reading} onClick={() => setPhoto('')}>Retirer l’affiche</button>}
      {imageError && <p className="alert" role="alert">{imageError}</p>}
    </> },
  ]} onSave={fields => save({ ...initial, name: textField(fields, 'name') || 'Événement sans nom', day: textField(fields, 'day'), endDay: textField(fields, 'end'),
    photo, city: textField(fields, 'city') || 'À définir', description: textField(fields, 'description'), region: textField(fields, 'region') })} />;
}

export function CreateEventBasics({ draft, close, save }: {
  draft: Workspace; close: () => void; save: (event: Workspace) => Promise<void>;
}) {
  return <EventBasics title="Créer un événement" saveLabel="Enregistrer le brouillon" initial={{ ...draft.edition, name: '', day: '' }} close={close}
    save={edition => save({ ...draft, edition })} />;
}

export function WireframeEventHeader({ data, overview, save, remove }: {
  data: Workspace; overview: boolean; save: Save; remove: () => Promise<void>;
}) {
  const edition = data.edition;
  const [showPoster, setShowPoster] = useState(false);
  const editor = useItemEditor<Workspace['edition']>();
  const Title = overview ? 'h1' : 'p';
  return <header className="wire-event-header">
    <div>
      <Title className="wire-event-title">{edition.name}</Title>
      <div className="wire-event-meta">
        {edition.day && <span><CalendarDays size={16} aria-hidden="true" />{editionDate(edition.day)}</span>}
        {edition.city && edition.city !== 'À définir' && <span><MapPin size={16} aria-hidden="true" />{edition.city}</span>}
        {edition.publication === 'draft' && <span className="wire-status" data-tone="idle">Brouillon</span>}
      </div>
    </div>
    <div className="wire-header-actions">
      {edition.photo && <button type="button" aria-label="Voir l’affiche" onClick={() => setShowPoster(true)}><ImageIcon size={16} aria-hidden="true" /></button>}
      <RowActions name={edition.name} edit={() => editor.edit(edition)} remove={() => editor.remove(edition)} />
    </div>
    {showPoster && <Panel title="Affiche de l’événement" close={() => setShowPoster(false)} centered>
      <div className="wire-overview-dialog"><Image src={edition.photo} alt={edition.name}
        className="workspace-event-poster-image" width={960} height={720} unoptimized /></div>
    </Panel>}
    {editor.dialog?.action === 'edit' && <EventBasics title="Modifier l’événement" initial={edition} close={editor.close}
      save={async value => { await save(event => { event.edition = value; }); editor.close(); }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer l’événement" name={edition.name}
      detail="L’édition et ses éléments associés seront retirés de ce navigateur." close={editor.close}
      remove={async () => { await remove(); editor.close(); }} />}
  </header>;
}

export function EventWireframe({ view, eventId, scope, postId, edition, update }: {
  view: string; eventId: string; scope: WireScope; postId: string; edition: WireEdition; update: ChangeWireEdition;
}) {
  const select = (next: WireScope) => { location.hash = wireframeLink(eventId, view, next); };
  const filters = edition.courses.length ? <CourseFilters courses={edition.courses} scope={scope} change={select} /> : null;
  return <div className="event-wireframe">
    {view !== 'accueil' && <header className="wire-heading">
      <h1>{titles[view]}</h1>
    </header>}
    {view === 'accueil' && <WireframeOverview courses={edition.courses} eventId={eventId} scope={scope} select={select} />}
    {view === 'courses' && <Courses eventId={eventId} scope={scope} select={select} edition={edition} update={update} />}
    {view === 'inscriptions' && <RegistrationsExample scope={scope} edition={edition} update={update} filters={filters} />}
    {view === 'retraits' && <WireBibs scope={scope} edition={edition} update={update} filters={filters} />}
    {view === 'equipe' && <WireTeam key={postId} eventId={eventId} postId={postId} edition={edition} update={update} />}
    {view === 'terrain' && <WireDay eventId={eventId} scope={scope} select={select} edition={edition} update={update} />}
  </div>;
}
