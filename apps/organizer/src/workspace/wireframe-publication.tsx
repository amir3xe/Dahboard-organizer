import { useState } from 'react';
import { CalendarDays, Eye, EyeOff, Flag, MapPin, Pencil, Plus } from 'lucide-react';
import Image from 'next/image';

import { Checks, Segments, values, type WorkspaceProps } from './wireframe-collection';
import { upsertById, type WireCourse } from './wireframe-data';
import { CourseWizard, EditForm, textField as field } from './wireframe-forms';
import { editionDate, type Workspace } from './model';
import { Panel } from './dialog';
import { CourseRoute } from './wireframe-overview';
import { publicPreview, publicationChecks, visibilityLabel, type PublicPreview, type PublicSettings } from './wireframe-publication-data';
import { Section, WireButton } from './wireframe-ui';

export function WirePublication({ event, edition, update, editEvent, initialCourse }: Pick<WorkspaceProps, 'edition' | 'update'> & {
  initialCourse: string; event: Workspace; editEvent: (step: number) => void;
}) {
  const [version, setVersion] = useState('Brouillon');
  const [size, setSize] = useState('Ordinateur');
  const [dialog, setDialog] = useState<'content' | 'publish' | 'withdraw'>();
  const [courseEditor, setCourseEditor] = useState<{ original?: WireCourse }>();
  const draft = publicPreview(event, edition);
  const live = edition.publishedPage;
  const published = version === 'Version publiée' && !!live;
  const changed = !!live && JSON.stringify(live) !== JSON.stringify(draft);
  const checks = publicationChecks(draft, !!edition.courses.length);
  function complete(item: typeof checks[number]) {
    if (item.view === 'publication') {
      if (edition.courses.length) setDialog('content');
      else setCourseEditor({});
    } else if ('courseId' in item) {
      setCourseEditor({ original: edition.courses.find(course => course.id === item.courseId) });
    } else {
      editEvent(item.label === 'Affiche' ? 2 : item.label === 'Ouverture des inscriptions' ? 1 : 0);
    }
  }
  const state = live ? changed ? 'Modifications en brouillon' : 'Publiée en simulation' : 'Brouillon';
  const close = () => setDialog(undefined);
  return <>
    <div className="wire-toolbar public-toolbar">
      <Segments label="Version de la page" choices={live ? ['Brouillon', 'Version publiée'] : ['Brouillon']}
        selected={published ? 'Version publiée' : 'Brouillon'} change={setVersion} />
      <Segments label="Format d’aperçu" choices={['Ordinateur', 'Mobile']} selected={size} change={setSize} />
    </div>
    <div className="public-workspace">
      <PublicSurface initialCourse={initialCourse} key={published ? 'live' : 'draft'} page={published ? live : draft} mobile={size === 'Mobile'} />
      <aside className="public-controls" aria-label="Paramètres de la page publique">
        <Section title="État de la page">
          <dl className="wire-detail-list">
            <div><dt>Publication</dt><dd>{state}</dd></div>
            <div><dt>Visibilité du brouillon</dt><dd>{visibilityLabel(draft.settings.visibility)}</dd></div>
            {live && <div><dt>Visibilité publiée</dt><dd>{visibilityLabel(live.settings.visibility)}</dd></div>}
          </dl>
          <div className="wire-actions" role="group" aria-label="Actions de publication">
            <WireButton icon={Pencil} label="Modifier le contenu public" onClick={() => setDialog('content')} />
            <WireButton icon={Eye} label={live ? 'Publier les modifications' : 'Publier la page'} primary onClick={() => setDialog('publish')} />
            {live && <WireButton icon={EyeOff} label="Retirer la page" onClick={() => setDialog('withdraw')} />}
          </div>
        </Section>
        <Section title="Vérifier avant publication">
          <ul className="core-list public-checks">{checks.map(item => <li key={item.label}>
            <div><strong>{item.label}</strong><small>{item.ready ? 'Prêt' : item.required ? 'À compléter pour publier' : 'Facultatif'}</small>
              {!item.ready && <span>{item.detail}</span>}</div>
            {!item.ready && (item.view === 'publication' && !edition.courses.length
              ? <WireButton icon={Plus} label="Ajouter une course" onClick={() => complete(item)} />
              : <WireButton icon={Pencil} label={'Compléter · ' + item.label} onClick={() => complete(item)} />)}
          </li>)}</ul>
        </Section>
      </aside>
    </div>
    {courseEditor && <CourseWizard original={courseEditor.original} close={() => setCourseEditor(undefined)} save={course => {
      update(current => ({
        ...current, courses: upsertById(current.courses, course),
        publicSettings: !courseEditor.original && current.publicSettings?.courseIds
          ? { ...current.publicSettings, courseIds: [...current.publicSettings.courseIds, course.id] }
          : current.publicSettings,
      }));
      setCourseEditor(undefined);
      setVersion('Brouillon');
    }} />}
    {dialog === 'content' && <EditForm title="Modifier le contenu public" close={close} steps={[
      { title: 'Contenu', fields: <>
        <label>Infos pratiques<textarea name="practical" rows={4} defaultValue={draft.settings.practical} /></label>
        <label>Contact public<input name="contact" defaultValue={draft.settings.contact} /></label>
      </> },
      { title: 'Programme', fields: <>
        <Checks name="courses" choices={edition.courses} selected={draft.courses.map(course => course.id)} />
        <Checks name="route" choices={[{ id: 'show', name: 'Afficher les parcours et ravitaillements' }]}
          selected={draft.settings.showRoutes ? ['show'] : []} />
      </> },
      { title: 'Visibilité', fields: <Visibility initial={draft.settings.visibility} /> },
    ]} onSave={fields => {
      const ids = values(fields, 'courses');
      const courseIds = ids.length === edition.courses.length ? undefined : ids;
      update(current => ({ ...current, publicSettings: {
        courseIds, practical: field(fields, 'practical'), contact: field(fields, 'contact'),
        showRoutes: values(fields, 'route').includes('show'), visibility: readVisibility(fields),
      } }));
      setVersion('Brouillon'); close();
    }} />}
    {dialog === 'publish' && <EditForm title={live ? 'Publier les modifications' : 'Publier la page'} close={close}
      saveLabel="Simuler la publication" steps={[
        { title: 'Vérification', fields: <>
          <ul className="core-list">{checks.map(item => <li key={item.label}><strong>{item.label}</strong>
            <span>{item.ready ? 'Prêt' : item.required ? 'À compléter' : 'Facultatif'}</span>
          </li>)}</ul>
        </> },
        { title: 'Visibilité', fields: <Visibility initial={draft.settings.visibility} /> },
      ]} onSave={fields => {
        if (checks.some(item => item.required && !item.ready)) throw Error('Complétez les éléments obligatoires signalés dans la vérification.');
        const visibility = readVisibility(fields);
        update(current => {
          const publicSettings = { ...(current.publicSettings ?? draft.settings), visibility };
          return { ...current, publicSettings, publishedPage: { ...draft, settings: { ...draft.settings, visibility } } };
        });
        setVersion('Version publiée'); close();
      }} />}
    {dialog === 'withdraw' && <EditForm title="Retirer la page" close={close} saveLabel="Simuler le retrait" steps={[
      { title: 'Retrait', fields: <p>La version publiée sera retirée. Le contenu restera disponible dans le brouillon.</p> },
    ]} onSave={() => {
      update(current => ({ ...current, publishedPage: undefined })); setVersion('Brouillon'); close();
    }} />}
  </>;
}

function Visibility({ initial }: { initial: PublicSettings['visibility'] }) {
  return <label>Visibilité de la page<select name="visibility" defaultValue={initial}>
    <option value="listed">{visibilityLabel('listed')}</option>
    <option value="link">{visibilityLabel('link')}</option>
  </select></label>;
}

function readVisibility(fields: FormData): PublicSettings['visibility'] {
  return field(fields, 'visibility') === 'link' ? 'link' : 'listed';
}

function PublicSurface({ page, mobile, initialCourse }: { page: PublicPreview; mobile: boolean; initialCourse: string }) {
  const [selected, select] = useState(initialCourse);
  const [entryIndex, previewEntry] = useState<number>();
  const course = page.courses.find(item => item.id === selected) ?? page.courses[0];
  const entry = entryIndex === undefined ? undefined : course?.entries[entryIndex];
  const place = [...new Set([page.city, page.region].filter(value => value && value !== 'À définir'))].join(' · ');
  const dates = page.day ? [page.day, ...(page.endDay && page.endDay !== page.day ? [page.endDay] : [])] : [];
  return <article className="public-preview" data-mobile={mobile} aria-label="Aperçu de la page vue par le coureur">
    <header className="public-hero">
      {page.photo ? <Image src={page.photo} alt="" width={1280} height={640} unoptimized /> : <div className="public-cover-empty">
        <Flag size={30} aria-hidden="true" /> Affiche de l’événement
      </div>}
      <div className="public-hero-caption">
        <div className="wire-actions">
          <span><CalendarDays size={16} aria-hidden="true" />{dates.length ? dates.map(editionDate).join(' – ') : 'Date à annoncer'}</span>
          {place && <span><MapPin size={16} aria-hidden="true" />{place}</span>}
        </div>
        <h2>{page.name || 'Événement sans nom'}</h2>
        {page.description && <p>{page.description}</p>}
      </div>
    </header>
    <div className="public-body">
      {page.notices.map(note => <p className="wire-status" key={note}>{note}</p>)}
      <section aria-labelledby="public-program">
        <h3 id="public-program">Programme</h3>
        {page.courses.length ? <ul className="wire-choices public-program">{page.courses.map(item => <li key={item.id}>
          <button type="button" aria-pressed={course?.id === item.id} aria-controls="public-course"
            onClick={() => select(item.id)}><strong>{item.name}</strong><small>{item.distance && item.distance + ' km'}</small></button>
        </li>)}</ul> : <p className="wire-muted">Programme à annoncer.</p>}
      </section>
      {course && <section className="public-course" id="public-course" aria-label={course.name}>
        {course.image && <Image src={course.image} alt="" width={840} height={360} unoptimized />}
        <div className="public-course-content">
          <div>
            <h3>{course.name}</h3>
            <p>{[course.distance && course.distance + ' km', course.elevationGain && 'D+ ' + course.elevationGain + ' m',
              course.start.slice(0, 10) && course.start.slice(0, 10) !== page.day && editionDate(course.start.slice(0, 10)),
              course.start.slice(11, 16) && 'Départ à ' + course.start.slice(11, 16)].filter(Boolean).join(' · ')}</p>
            {course.description && <p>{course.description}</p>}
            {(course.departure || course.arrival) && <dl className="wire-detail-list">
              {course.departure && <div><dt>Départ</dt><dd>{course.departure}</dd></div>}
              {course.arrival && <div><dt>Arrivée</dt><dd>{course.arrival}</dd></div>}
            </dl>}
          </div>
          <div className="public-entry">
            <h4>Inscriptions</h4>
            {course.entries.length ? <>
              <p>{course.channel || 'Intégrées'}</p>
              {course.entries.map((entry, index) => <div className="public-departure" key={index}>
                <strong>{[entry.name, entry.state].filter(Boolean).join(' · ')}</strong>
                <span>{[entry.tariff, entry.free !== undefined && entry.free + ' places restantes'].filter(Boolean).join(' · ')}</span>
                {(entry.state === 'Ouvertes' || entry.state === 'Site externe') && <button type="button" className="primary"
                  onClick={() => previewEntry(index)} aria-label={'Bouton · Aperçu de l’inscription · ' + (entry.name || course.name)}>Bouton</button>}
              </div>)}
              {entry && <Panel centered title="Aperçu de l’inscription" close={() => previewEntry(undefined)}>
                <div className="wire-wizard-content">
                  <strong>{[course.name, entry.name, entry.tariff].filter(Boolean).join(' · ')}</strong>
                  {entry.conditions.length > 0 && <ul>{entry.conditions.map((name, i) => <li key={i}>{name}</li>)}</ul>}
                  {course.external && <p>{course.external}</p>}
                </div>
              </Panel>}
            </> : <p>Accès réservé</p>}
            {(course.signUpFrom || page.registrationDay) && <p>Ouverture · {editionDate(course.signUpFrom.slice(0, 10) || page.registrationDay || '')}</p>}
            {course.signUpTo && <p>Clôture · {editionDate(course.signUpTo.slice(0, 10))}</p>}
          </div>
        </div>
        {course.track && <details className="wire-details"><summary>Parcours et profil</summary><CourseRoute course={course} /></details>}
        {!!course.stations?.length && <details className="wire-details"><summary>Ravitaillements</summary>
          <ul>{course.stations.map(item => <li key={item.id}>{[item.name, item.km && 'km ' + item.km,
            ...item.services, item.other].filter(Boolean).join(' · ')}</li>)}</ul>
        </details>}
      </section>}
      {(page.settings.practical || page.settings.contact) && <section className="public-practical">
        <h3>Infos pratiques</h3>
        {page.settings.practical && <p>{page.settings.practical}</p>}
        {page.settings.contact && <p><strong>Contact</strong> · {page.settings.contact}</p>}
      </section>}
    </div>
  </article>;
}
