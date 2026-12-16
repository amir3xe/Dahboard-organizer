import { ArrowUpRight, CalendarDays, Download, Flag, History, ListChecks, Mail, Trash2, Upload, ImageIcon, MapPin, Pencil, X } from 'lucide-react';
import Image from 'next/image';
import { useState, type ReactNode } from 'react';

import { CalendarSignal, EventCalendar, type Schedule } from './wireframe-calendar';
import { Conditions, Prices, ScopeSummary, Stations } from './wireframe-access';
import { Segments, FieldPair } from './wireframe-collection';
import { Reservations, EvidenceReview } from './wireframe-enrollment';
import { RapidReview, WaveSuggestion } from './wireframe-review';
import { PickupLog } from './wireframe-handover';
import { accepts, pickupPacks } from './wireframe-equipment';
import { EnrollmentActionForm, EnrollmentActions, EnrollmentGroups, FinanceLink, participantLink, type EnrollmentAction } from './wireframe-registration-flow';
import { WireFinance } from './wireframe-finance';
import { CampaignForm, WireCommunication } from './wireframe-communication';
import { BatchAction, BatchReport, type Report } from './wireframe-batch';
import { RegisterImport, RegisterExport } from './wireframe-register-files';
import { WirePublication } from './wireframe-publication';
import { WirePilotage } from './wireframe-pilotage';
import { decision } from './wireframe-lifecycle';
import { Decisions } from './wireframe-decisions';
import { Closure } from './wireframe-closure';
import { Preparation } from './wireframe-preparation';
import { Panel } from './dialog';
import { eventCover, recordDecision, removeScopeSettings } from './wireframe-data';
import { editionDate, type Save, type Workspace } from './model';
import { useScope } from './scope';
import { coverPhoto } from './uploads';
import { allWireCourses, dossierStatus, participantEvidence, enrollmentStatus, isEnrolled, matchesQueue, participantName, paymentStatus, rewardsLink, scopeMatches, updateRewardScopes, upsertById, wireframeLink, type ChangeWireEdition, type WireCourse, type WireEdition, type WireParticipant, type WireScope, type WireWave } from './wireframe-data';
import { ConfirmRemoval, CourseWizard, EditForm, ScopeFields, textField, WaveForm } from './wireframe-forms';
import { WireBibs, WireDay } from './wireframe-operations';
import { bibIssue, bibLocked } from './wireframe-numbers';
import { CourseParticipation, DepartureDetails, UnassignedEntries } from './wireframe-course-participation';
import { capacity, places } from './wireframe-admission';
import { CourseRoute, WireframeOverview } from './wireframe-overview';
import { WireTeam } from './wireframe-staff';
import { WireRewards } from './wireframe-rewards';
import { WireButton, AddAction, ExampleTable, RowActions, Section, useItemEditor } from './wireframe-ui';

function CourseFilters({ courses, scope, change }: {
  courses: WireCourse[]; scope: WireScope; change: (scope: WireScope) => void;
}) {
  if (!courses.length) return null;
  const course = courses.find(item => item.id === scope.courseId);
  return <>
    {!course && <label>Course<select value={scope.courseId} onChange={event => change({ courseId: event.target.value, waveId: '' })}>
      <option value="">Toutes les courses</option>
      {courses.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>}
    {!!course?.waves.length && <label>SAS<select value={scope.waveId} onChange={event => change({ courseId: course.id, waveId: event.target.value })}>
      <option value="">Tous les SAS</option>
      {course.waves.map(wave => <option key={wave.id} value={wave.id}>{wave.name}</option>)}
    </select></label>}
  </>;
}

function CourseDialogs({ editor, scope, select, update, initialStep }: {
  initialStep?: number; editor: ReturnType<typeof useItemEditor<WireCourse>>;
  scope: WireScope; select: (scope: WireScope) => void; update: ChangeWireEdition;
}) {
  return <>
    {editor.dialog?.action === 'edit' && <CourseWizard initialStep={initialStep} original={editor.dialog.item}
      close={editor.close} save={item => {
        update(current => ({ ...current, courses: upsertById(current.courses, item) }));
        select({ courseId: item.id, waveId: scope.courseId === item.id ? scope.waveId : '' });
        editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer la course" name={editor.dialog.item.name}
      detail="Ses réglages, créneaux, points de passage, résultats et récompenses seront retirés. Les participants et les postes seront désaffectés."
      close={editor.close} remove={() => {
        if (editor.dialog?.action !== 'remove') return;
        const id = editor.dialog.item.id;
        update(current => {
          const settings = removeScopeSettings(current, { courseId: id, waveId: '' });
          return {
          ...current, ...settings, courses: current.courses.filter(item => item.id !== id),
          pickups: settings.pickups.filter(item => item.courseId !== id),
          results: current.results.filter(item => item.courseId !== id),
          incidents: current.incidents?.filter(item => item.courseId !== id),
          departures: current.departures?.filter(item => item.courseId !== id),
          standings: current.standings?.filter(item => item.courseId !== id),
          timingPoints: current.timingPoints.filter(item => item.courseId !== id),
          passages: current.passages.filter(item => item.courseId !== id),
          assignments: current.assignments.filter(item => item.courseId !== id),
          rewards: updateRewardScopes(current.rewards, target => {
            if (target.courseId === id) return undefined;
            if (!target.courseId && target.category && !current.courses.some(course => course.id !== id && course.categories?.includes(target.category))) return undefined;
            return target;
          }),
          participants: current.participants.map(item => item.courseId === id ? { ...item, ...allWireCourses, category: undefined } : item),
          posts: current.posts.map(item => item.courseId === id ? { ...item, ...allWireCourses } : item),
          };
        });
        if (scope.courseId === id) select(allWireCourses);
        editor.close();
      }} />}
  </>;
}

function Courses({ eventId, scope, select, edition, update, target, missingCourse }: {
  missingCourse: boolean;
  target: string;
  eventId: string; scope: WireScope; select: (scope: WireScope) => void; edition: WireEdition; update: ChangeWireEdition;
}) {
  const { courses } = edition;
  const course = courses.find(item => item.id === scope.courseId);
  const [step, setStep] = useState(0);
  const editor = useItemEditor<WireCourse>();
  const settings = { edition, scope, update, eventId };
  if (!missingCourse && (target === 'Conditions' || target === 'Tarifs et quotas')) return <>
    <div className="wire-filters"><CourseFilters courses={courses} scope={scope} change={select} /></div>
    {target === 'Conditions' ? <Conditions {...settings} /> : <Prices {...settings} />}
    <ScopeSummary edition={edition} scope={scope} prices={target !== 'Conditions'} select={select} />
  </>;
  if (course && target === 'SAS') return <div className="wire-course-grid">
    <CourseSettings course={course} eventId={eventId} edition={edition} scope={scope} select={select} update={update} />
    <Decisions key={scope.waveId} edition={edition} update={update} courseId={course.id} waveId={scope.waveId} />
  </div>;
  if (!course) return <>
    {missingCourse && <p className="wire-course-notice" role="status">
      Cette course est introuvable. Sélectionnez une course dans le programme ou ajoutez-en une.
    </p>}
    <OverviewCourses standalone edition={edition} courses={courses} eventId={eventId} scope={scope} select={select} update={update} />
  </>;

  const edit = (index: number) => {
    setStep(index);
    editor.edit(course);
  };
  const courseScope = { courseId: course.id, waveId: '' };
  const routeLink = wireframeLink(eventId, 'courses', courseScope, 'Parcours');
  const routeAction = <WireButton icon={Pencil} label={course.track ? 'Modifier le parcours' : 'Ajouter un tracé GPX'}
    onClick={() => edit(1)} />;

  return <>
    {target === 'Parcours' ? <>
      <Section title="Tracé et profil" action={routeAction}>
        {course.track ? <CourseRoute course={course} /> : <p className="wire-empty-note">Le fichier GPX permet d’afficher le tracé et son profil d’altitude.</p>}
      </Section>
      <Stations course={course} save={item => update(current => ({
        ...current, courses: upsertById(current.courses, item),
      }))} />
    </> : <>
      <CourseSummary course={course} edition={edition} eventId={eventId} edit={() => edit(0)}
        editPhoto={() => edit(1)} remove={() => editor.remove(course)} />
      <Section title="Tracé et profil" action={routeAction}>
        {course.track ? <CourseRoute course={course} /> : <p className="wire-empty-note">Aucun tracé GPX ajouté.</p>}
        <a className="wire-link" href={routeLink}>Parcours et ravitaillements <ArrowUpRight size={16} aria-hidden="true" /></a>
      </Section>
      <CourseParticipation course={course} edition={edition} editSchedule={() => edit(2)} />
      <Decisions edition={edition} update={update} courseId={course.id} />
    </>}
    <CourseDialogs initialStep={step} editor={editor} scope={scope} select={select} update={update} />
  </>;
}

function CourseSummary({ course, edition, eventId, edit, editPhoto, remove }: {
  course: WireCourse; edition: WireEdition; eventId: string;
  edit: () => void; editPhoto: () => void; remove: () => void;
}) {
  const { data } = useScope();
  const cover = course.image || eventCover(data);
  const courseScope = { courseId: course.id, waveId: '' };
  const day = course.start.slice(0, 10);
  const time = course.start.slice(11, 16);
  const status = edition.closure ? 'Édition clôturée' : decision(edition, course.id)?.phase;
  const quota = capacity(edition, courseScope);
  const inProgram = !edition.publicSettings?.courseIds || edition.publicSettings.courseIds.includes(course.id);
  const enrolled = edition.participants.filter(item => scopeMatches(courseScope, item) && isEnrolled(item)).length;
  const metrics = [
    ['Distance', course.distance && course.distance + ' km'],
    ['Dénivelé +', course.elevationGain && course.elevationGain + ' m'],
    ['Dénivelé −', course.elevationLoss && course.elevationLoss + ' m'],
  ].filter(([, value]) => value);

  return <header className="wire-course-summary">
    <div className="wire-heading">
      <div className="wire-actions">
        <h1>{course.name}</h1>
        {status && <span className="wire-status">{status}</span>}
      </div>
      <RowActions name={course.name} inline edit={edit} remove={remove} />
    </div>
    <div className="wire-course-identity">
      <div className="wire-course-facts">
        {course.description && <p>{course.description}</p>}
        <dl className="wire-course-facts-list">
          <div><dt>Départ</dt><dd>{[day && editionDate(day), time].filter(Boolean).join(' · ') || 'À définir'}</dd></div>
          <div><dt>Lieu de départ</dt><dd>{course.departure || 'À renseigner'}</dd></div>
          {course.arrival && <div><dt>Arrivée</dt><dd>{course.arrival}</dd></div>}
        </dl>
        {metrics.length > 0 && <dl className="wire-course-summary-metrics">
          {metrics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>}
      </div>
      {cover && <figure className="wire-course-cover">
        <Image className="wire-course-summary-image" src={cover} alt="" width={720} height={400} unoptimized />
        <figcaption>
          <span>{course.image ? 'Photo de la course' : 'Affiche de l’événement'}</span>
          <WireButton icon={ImageIcon} label={course.image ? 'Modifier la photo de la course' : 'Ajouter une photo à la course'} onClick={editPhoto} />
        </figcaption>
      </figure>}
    </div>
    <div className="wire-actions">
      <a className="wire-link" href={wireframeLink(eventId, 'courses', courseScope, 'SAS')}>
        {course.waves.length ? course.waves.length + ' SAS' : 'Départ unique'} <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <a className="wire-link" href={wireframeLink(eventId, 'inscriptions', courseScope)}>
        Inscriptions · {enrolled}{quota && ' / ' + quota} <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <a className="wire-link" href={wireframeLink(eventId, 'publication', inProgram ? courseScope : allWireCourses)}>
        {inProgram ? 'Page publique' : 'Masquée sur la page publique'} <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      {!cover && <WireButton icon={ImageIcon} label="Ajouter une photo à la course" onClick={editPhoto} />}
    </div>
  </header>;
}

function CourseSettings({ course, edition, scope, eventId, select, update }: {
  edition: WireEdition;
  course: WireCourse; scope: WireScope; eventId: string; select: (scope: WireScope) => void; update: ChangeWireEdition;
}) {
  const waves = useItemEditor<WireWave>();
  const categories = useItemEditor<string>();
  const courseScope = { courseId: course.id, waveId: scope.waveId };
  const changeCourse = (change: (item: WireCourse) => WireCourse) => update(current => ({
    ...current, courses: current.courses.map(item => item.id === course.id ? change(item) : item),
  }));
  const changeCategory = (previous: string | undefined, next: string | undefined) => {
    update(current => {
      const sharedCategory = previous && current.courses.some(item => item.id !== course.id && item.categories?.includes(previous));
      return {
        ...current, courses: current.courses.map(item => item.id === course.id ? {
          ...item, categories: [...(item.categories ?? []).map(value => value === previous ? next : value)
            .filter((value): value is string => value !== undefined), ...(!previous && next ? [next] : [])],
        } : item),
        participants: current.participants.map(item => previous && item.courseId === course.id && item.category === previous ? { ...item, category: next } : item),
        rewards: updateRewardScopes(current.rewards, target => {
          if (!previous || target.category !== previous || (target.courseId !== course.id && (target.courseId || sharedCategory))) return target;
          return next ? { ...target, category: next } : undefined;
        }),
      };
    });
    categories.close();
  };

  return <>
    <Section title="Départs" action={<AddAction label="Ajouter un SAS" action={waves.add} />}>
        {course.waves.length ? <ul className="wire-selection-list wire-manage-list">{course.waves.map(wave => <li key={wave.id}>
          <button type="button" aria-pressed={scope.waveId === wave.id}
            onClick={() => select({ courseId: course.id, waveId: scope.waveId === wave.id ? '' : wave.id })}>
            <span className="wire-wave-label"><strong>{wave.name}</strong>{wave.time && <small>{wave.time}</small>}</span>
            <span className="wire-muted">{places(edition, { courseId: course.id, waveId: wave.id }).active}
              {wave.capacity && ' / ' + wave.capacity} inscrits</span>
          </button>
          <RowActions name={wave.name} edit={() => waves.edit(wave)} remove={() => waves.remove(wave)} />
        </li>)}</ul> : <p className="wire-empty-note">Départ unique{course.start && ' · ' + course.start.slice(11, 16)}</p>}
        <UnassignedEntries edition={edition} course={course} />
        <div className="wire-actions">
          <a className="wire-link" href={wireframeLink(eventId, 'retraits', courseScope)}>Voir les guichets <ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className="wire-link" href={wireframeLink(eventId, 'terrain', courseScope)}>Jour J <ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className="wire-link" href={rewardsLink(eventId, courseScope)}>
            {scope.waveId ? 'Récompenses du SAS' : 'Récompenses de la course'} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </Section>
      <DepartureDetails edition={edition} course={course} scope={scope} />
      <Section title="Catégories de la course" action={<AddAction label="Ajouter une catégorie" action={categories.add} />}>
          {course.categories?.length ? <ul className="wire-selection-list wire-manage-list">
            {course.categories.map(category => <li key={category}><span className="wire-item-label">{category}
              <a className="wire-link" href={rewardsLink(eventId, { ...courseScope, category })}
                aria-label={'Récompenses · ' + category}>Récompenses <ArrowUpRight size={14} aria-hidden="true" /></a></span>
              <RowActions name={category} edit={() => categories.edit(category)} remove={() => categories.remove(category)} />
            </li>)}
          </ul> : <p className="wire-empty-note">Aucune catégorie renseignée.</p>}
        </Section>
    {waves.dialog?.action === 'edit' && <WaveForm course={course} original={waves.dialog.item} close={waves.close}
      save={wave => {
        changeCourse(item => ({ ...item, waves: upsertById(item.waves, wave) }));
        select({ courseId: course.id, waveId: wave.id });
        waves.close();
      }} />}
    {waves.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer le SAS" name={waves.dialog.item.name}
      detail="Ses réglages, réservations, invitations et packs seront retirés. Les participants, postes et créneaux seront rattachés à la course." close={waves.close} remove={() => {
        if (waves.dialog?.action !== 'remove') return;
        const id = waves.dialog.item.id;
        const clear = <T extends WireScope>(item: T) => item.courseId === course.id && item.waveId === id ? { ...item, waveId: '' } : item;
        update(current => {
          const settings = removeScopeSettings(current, { courseId: course.id, waveId: id });
          return {
          ...current, ...settings, courses: current.courses.map(item => item.id === course.id ? { ...item, waves: item.waves.filter(w => w.id !== id) } : item),
          participants: current.participants.map(clear), pickups: settings.pickups.map(clear), posts: current.posts.map(clear),
          rewards: updateRewardScopes(current.rewards, target => target.courseId === course.id && target.waveId === id ? undefined : target),
          };
        });
        if (scope.waveId === id) select({ courseId: course.id, waveId: '' });
        waves.close();
      }} />}
    {categories.dialog?.action === 'edit' && <EditForm title={categories.dialog.item ? 'Modifier la catégorie' : 'Ajouter une catégorie'}
      close={categories.close} steps={[{ title: 'Catégorie', review: [['Course', course.name]], fields: <>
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
      detail="Les inscriptions associées seront conservées sans catégorie. Les règles de récompense liées à cette catégorie seront supprimées si elles ne s’appliquent plus à aucune course." close={categories.close}
      remove={() => changeCategory(categories.dialog?.item, undefined)} />}
  </>;
}

function ParticipantForm({ original, waiting, scope, edition, close, save }: {
  waiting: boolean;
  original?: WireParticipant; scope: WireScope; edition: WireEdition; close: () => void; save: (item: WireParticipant) => void;
}) {
  const { courses } = edition;
  const [target, setTarget] = useState<WireScope>(original ?? scope);
  const [category, setCategory] = useState(original?.category ?? '');
  const options = courses.find(course => course.id === target.courseId)?.categories ?? [];
  const invitations = edition.invitations.filter(invite =>
    edition.reserves.some(reserve => reserve.id === invite.reserve && scopeMatches(reserve, target)));
  return <EditForm title={original ? 'Modifier le participant' : waiting ? 'Ajouter en liste d’attente' : 'Ajouter un participant'} close={close} steps={[
    { title: 'Identité', fields: <>
      <label>Nom<input name="name" defaultValue={original && participantName(original)} /></label>
      <FieldPair><label>E-mail<input name="email" defaultValue={original?.email} /></label>
        <label>Téléphone<input name="phone" defaultValue={original?.phone} /></label></FieldPair>
      <FieldPair><label>Contact d’urgence<input name="emergency" defaultValue={original?.emergency} /></label>
        <label>Taille<input name="size" defaultValue={original?.size} /></label></FieldPair>
      {!waiting && (!original || isEnrolled(original)) && <label>N° de dossard<input name="bib" inputMode="numeric"
        readOnly={!!original && bibLocked(edition, original)} defaultValue={original?.bib} /></label>}
    </> },
    { title: 'Course et catégorie', fields: <>
      {original ? <p>{courses.find(course => course.id === target.courseId)?.name || 'Course à définir'}</p> :
        <ScopeFields courses={courses} scope={target} change={next => { if (next.courseId !== target.courseId) setCategory(''); setTarget(next); }} />}
      {!!invitations.length && <label>Invitation associée<select name="invitationId" defaultValue={original?.invitationId}>
        <option value="">Sans invitation</option>
        {invitations.map(invite => <option key={invite.id} value={invite.id}>{[invite.name, invite.bib, invite.status].filter(Boolean).join(' · ')}</option>)}
      </select></label>}
      {!!options.length && <label>Catégorie<select name="category" value={category} onChange={event => setCategory(event.target.value)}>
        <option value="">Aucune</option>{options.map(option => <option key={option}>{option}</option>)}
      </select></label>}
    </> },
    { title: 'Dossier', fields: <>
      <label>Dossier<select name="dossier" defaultValue={original?.dossier ?? 'À vérifier'}><option>À vérifier</option><option>Confirmé</option></select></label>
    </> },
  ]} onSave={fields => save({ ...original, ...target, email: textField(fields, 'email'), phone: textField(fields, 'phone'),
      emergency: textField(fields, 'emergency'), size: textField(fields, 'size'), id: original?.id ?? crypto.randomUUID(), name: textField(fields, 'name') || 'Participant sans nom',
      bib: fields.has('bib') ? textField(fields, 'bib') : original?.bib ?? '',
      enrollment: original ? enrollmentStatus(original) : waiting ? 'En liste d’attente' : 'Inscrite',
      invitationId: textField(fields, 'invitationId'), category: category || undefined, dossier: textField(fields, 'dossier'),
      pickedUp: original?.pickedUp ?? false, checkedIn: original?.checkedIn ?? false })} />;
}

function ParticipantFollowUp({ participant, edition, eventId, update }: {
  participant: WireParticipant; edition: WireEdition; eventId: string; update: ChangeWireEdition;
}) {
  const [confirming, setConfirming] = useState(false);
  const { required } = participantEvidence(edition, participant);
  const pending = required.filter(item => item.decision !== 'Validée');
  const status = dossierStatus(edition, participant);
  const pickups = edition.pickups.filter(slot => accepts(slot, participant));
  const payment = paymentStatus(edition, participant);
  return <Section title={participantName(participant) + ' · ' + status}
    action={status === 'À vérifier' && <WireButton primary icon={ListChecks} label="Confirmer le dossier"
      disabled={pending.length > 0} onClick={() => setConfirming(true)} />}>
    {pending.length > 0 && <p className="core-notice">{pending.map(item => item.name + ' · ' + item.decision).join(' / ')}</p>}
    <div className="wire-follow-up">
      <a className="wire-link" href={wireframeLink(eventId, 'courses', participant, 'Conditions')}>
        Conditions <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <span>{required.length ? (required.length - pending.length) + ' / ' + required.length + ' validés' : 'Aucune pièce requise'}</span>
      <FinanceLink eventId={eventId} participant={participant} />
      <span>{payment || 'Non renseigné'}</span>
      <a className="wire-link" href={wireframeLink(eventId, 'retraits', participant, 'Numéros') + '&participant=' + encodeURIComponent(participant.id)}>
        Dossard <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <span>{participant.bib ? '#' + participant.bib + (bibLocked(edition, participant) ? ' · Verrouillé' : '') : 'À attribuer'}</span>
      {pickups.map(slot => <div key={slot.id}>
        <a className="wire-link" href={wireframeLink(eventId, 'retraits', participant, slot.id) + '&participant=' + encodeURIComponent(participant.id)}>
          {slot.desk} <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <span>{[participant.pickedUp ? 'Remis' : 'À remettre', ...pickupPacks(edition, slot, participant).map(pack => pack.name)].join(' · ')}</span>
      </div>)}
      {!pickups.length && <><a className="wire-link" href={wireframeLink(eventId, 'retraits', participant)}>Dossards <ArrowUpRight size={16} /></a>
        <span>Aucun créneau</span></>}
    </div>
    {confirming && <EditForm title="Confirmer le dossier" close={() => setConfirming(false)}
      steps={[{ title: 'Vérification', review: [['Participant', participantName(participant)], ['Dossier', 'Confirmé']], fields: <>
        <strong>{participantName(participant)}</strong>
        <p>{required.length} justificatif(s) validé(s) · Paiement · {payment || 'Non renseigné'}</p>
        <label>Note<textarea name="note" rows={2} /></label>
      </> }]} onSave={fields => {
        update(current => ({ ...current, participants: upsertById(current.participants, {
          ...participant, dossier: 'Confirmé', history: recordDecision(participant, 'Dossier confirmé', textField(fields, 'note') || 'Vérification terminée'),
        }) }));
        setConfirming(false);
      }} />}
  </Section>;
}

function RegistrationsExample({ scope, edition, update, filters, preset, target, eventId, waiting }: {
  preset: string; target: string; eventId: string; waiting: boolean;
  scope: WireScope; edition: WireEdition; update: ChangeWireEdition; filters: ReactNode;
}) {
  const { courses, participants } = edition;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [selected, select] = useState(target);
  const [selection, setSelection] = useState<string[]>([]);
  const [operation, open] = useState('');
  const [report, setReport] = useState<Report>();
  const batch = { scope, eventId, edition, update, close: () => open(''),
    finish: (result: Report) => { open(''); setSelection([]); setReport(result); } };
  const [movement, setMovement] = useState<{ action: EnrollmentAction; participant: WireParticipant; suggested?: WireScope }>();
  const [reviewIds, setReviewIds] = useState<string[]>([]);
  const [reviewReport, setReviewReport] = useState('');
  const editor = useItemEditor<WireParticipant>();
  const categories = [...new Set(courses.filter(course => !scope.courseId || course.id === scope.courseId).flatMap(course => course.categories ?? []))];
  const effectiveCategory = categories.includes(category) ? category : '';
  const linked = participants.find(item => item.id === target);
  const hasWaves = !scope.waveId && courses.some(course => course.id === scope.courseId && course.waves.length);
  const filter = preset === 'sans-sas' && !hasWaves ? '' : preset;
  const queue = filter || (linked && enrollmentStatus(linked) === 'Annulée' ? 'annulees' : '');
  const visible = participants.filter(item => scopeMatches(scope, item));
  const inQueue = (item: WireParticipant, id: string) => {
    if (waiting) return enrollmentStatus(item) === 'En liste d’attente';
    if (id === 'annulees') return enrollmentStatus(item) === 'Annulée';
    return isEnrolled(item) && matchesQueue(edition, item, id);
  };
  const rows = visible.filter(item => inQueue(item, queue) && (!effectiveCategory || item.category === effectiveCategory)
    && [participantName(item), item.bib, item.email, item.phone].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const chosen = rows.find(item => item.id === selected) ?? rows[0];
  const invitation = edition.invitations.find(item => item.id === chosen?.invitationId);
  const group = edition.groups.find(item => item.id === chosen?.groupId);
  const payment = chosen && paymentStatus(edition, chosen);
  const reviewing = queue === 'dossiers';
  const evidence = chosen && <EvidenceReview key={chosen.id} participant={chosen} edition={edition} update={update} />;
  const results = chosen ? edition.results.filter(item => item.participantId === chosen.id) : [];
  const checked = rows.filter(item => selection.includes(item.id));
  const base = wireframeLink(eventId, 'inscriptions', scope);
  const queues = [['', 'Actives'], ['dossiers', 'À vérifier'], ['paiements', 'Paiements en attente'], ['annulees', 'Annulées']];
  if (hasWaves && (queue === 'sans-sas' || visible.some(item => inQueue(item, 'sans-sas')))) queues.push(['sans-sas', 'Sans SAS']);

  return <>
    <div className="wire-toolbar">
      <div className="wire-filters" role="group" aria-label="Filtres des inscriptions">
        <label>Participant, contact ou dossard<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
        {filters}
        {categories.length > 0 && <label>Catégorie<select value={effectiveCategory} onChange={event => setCategory(event.target.value)}>
          <option value="">Toutes les catégories</option>{categories.map(item => <option key={item}>{item}</option>)}
        </select></label>}
      </div>
      {queue !== 'annulees' && <AddAction label={waiting ? 'Ajouter en liste d’attente' : 'Ajouter un participant'} action={editor.add} />}
    </div>
    {!waiting && <div className="wire-toolbar">
      <div className="wire-segment" role="group" aria-label="Files d’inscriptions">{queues.map(([id, name]) =>
        <button type="button" key={id} aria-pressed={queue === id}
          onClick={() => { location.hash = base + (id ? '&filtre=' + id : ''); }}>
          {name} · {visible.filter(item => inQueue(item, id)).length}
        </button>)}</div>
      <div className="wire-toolbar-actions">
        <WireButton icon={Upload} label="Importer les inscriptions" onClick={() => open('Import')} />
        <WireButton icon={Download} label="Exporter le registre" disabled={!rows.length} onClick={() => open('Export')} />
      </div>
    </div>}
    {reviewing && <div className="core-origin">
      <strong>Vérification rapide · {rows.length} dossier(s)</strong>
      {reviewReport && <span role="status">{reviewReport}</span>}
      {!!rows.length && <WireButton primary icon={ListChecks} label="Lancer la vérification rapide"
        onClick={() => { setReviewIds(rows.map(person => person.id)); setReviewReport(''); }} />}
    </div>}
    {!!reviewIds.length && <RapidReview ids={reviewIds} edition={edition} update={update}
      close={result => { setReviewIds([]); setReviewReport(result ?? ''); }} />}
    <div className="wire-layout wire-register" data-review={reviewing}>
      <Section title={waiting ? 'Liste d’attente' : 'Registre des participants'} action={checked.length > 0 && <div className="wire-actions">
        <strong>{checked.length} sélectionné(s)</strong>
        {!waiting && queue !== 'annulees' && <WireButton icon={ListChecks} label="Actions groupées" onClick={() => open('Actions groupées')} />}
        <WireButton icon={Mail} label="Préparer un message à la sélection" onClick={() => open('Message')} />
      </div>}>
        {!!rows.length && <div className="core-checks"><label><input type="checkbox" checked={checked.length === rows.length}
          onChange={event => setSelection(event.target.checked ? rows.map(item => item.id) : [])} />Tout sélectionner · {rows.length}</label></div>}
        <ExampleTable columns={['Participant', 'Départ', 'Dossier']} rows={rows.map(item => [
          <div className="wire-participant">
          <label><input type="checkbox" aria-label={'Sélectionner ' + participantName(item)} checked={selection.includes(item.id)}
            onChange={event => setSelection(event.target.checked ? [...selection, item.id] : selection.filter(id => id !== item.id))} /></label>
          <button className="wire-text-button" type="button" aria-pressed={chosen?.id === item.id}
            onClick={() => select(item.id)}>{participantName(item)}</button></div>,
          <div className="register-cell">{courses.find(course => course.id === item.courseId)?.name ?? '—'}
            <small>{courses.find(course => course.id === item.courseId)?.waves.find(wave => wave.id === item.waveId)?.name}
              {item.bib && ' · #' + item.bib}</small></div>,
          <div className="register-cell">{dossierStatus(edition, item)}<small>{paymentStatus(edition, item) || 'Paiement à préciser'}</small></div>,
        ])} />
      </Section>
      {!chosen && queue && (queue === 'sans-sas'
        ? <a className="wire-link" href={wireframeLink(eventId, 'courses', scope, 'SAS')}>Retour aux départs <ArrowUpRight size={16} /></a>
        : <a className="wire-link" href={wireframeLink(eventId, 'accueil', scope, 'pilotage')}>Retour au pilotage <ArrowUpRight size={16} /></a>)}
      {chosen && <div className="wire-context" role="complementary" aria-label="Dossier du participant sélectionné">
        {isEnrolled(chosen) && <WaveSuggestion person={chosen} edition={edition}
          move={suggested => setMovement({ action: 'Changer de course ou de SAS', participant: chosen, suggested })} />}
        {reviewing && evidence}
        {isEnrolled(chosen) && <ParticipantFollowUp key={'follow-' + chosen.id} participant={chosen} edition={edition} eventId={eventId} update={update} />}
        <Section title={isEnrolled(chosen) ? 'Informations' : participantName(chosen)}
          action={<RowActions name={participantName(chosen)} edit={() => editor.edit(chosen)} remove={() => editor.remove(chosen)} />}>
          <dl className="wire-detail-list">
            <div><dt>Inscription</dt><dd>{enrollmentStatus(chosen)}</dd></div>
            {chosen.pickedUp && <div><dt>Retrait</dt><dd>Dossard remis</dd></div>}
            {group && <div><dt>Groupe</dt><dd>{group.name}</dd></div>}
            {chosen.email && <div><dt>E-mail</dt><dd>{chosen.email}</dd></div>}
            {chosen.phone && <div><dt>Téléphone</dt><dd>{chosen.phone}</dd></div>}
            {chosen.emergency && <div><dt>Urgence</dt><dd>{chosen.emergency}</dd></div>}
            {chosen.size && <div><dt>Taille</dt><dd>{chosen.size}</dd></div>}
            {invitation && <div><dt>Invitation</dt><dd>{invitation.name} · {invitation.status}</dd></div>}
            {chosen.bib && <div><dt>Dossard</dt><dd>#{chosen.bib}</dd></div>}
            {chosen.waveId && <div><dt>SAS</dt><dd>{courses.find(course => course.id === chosen.courseId)?.waves.find(wave => wave.id === chosen.waveId)?.name}</dd></div>}
            {chosen.category && <div><dt>Catégorie</dt><dd>{chosen.category}</dd></div>}
            {!isEnrolled(chosen) && <div><dt>Paiement</dt><dd>{payment ?? 'Non renseigné'}</dd></div>}
          </dl>
          <details className="wire-details">
            <summary><History size={14} aria-hidden="true" /> Historique</summary>
            <ol>{chosen.history?.map(entry => <li key={entry.id}>{entry.label} · {entry.detail}</li>)}
              <li>Dossier · {dossierStatus(edition, chosen)}</li>
              {payment && <li>Paiement · {payment}</li>}
              {chosen.pickedUp && <li>Dossard remis</li>}{chosen.checkedIn && <li>Présence enregistrée</li>}
            </ol>
          </details>
          <PickupLog edition={edition} eventId={eventId} scope={chosen} personId={chosen.id} />
          <EnrollmentActions participant={chosen} open={action => setMovement({ action, participant: chosen })} />
          {!isEnrolled(chosen) && <FinanceLink eventId={eventId} participant={chosen} />}
          {results.map(result => <div key={result.id} className="core-origin">
            <span>{[result.status ?? 'Classé', result.position && 'Rang ' + result.position, result.time && 'Puce ' + result.time,
              result.gunTime && 'Officiel ' + result.gunTime].filter(Boolean).join(' · ')}</span>
            <a className="wire-link" href={wireframeLink(eventId, 'terrain', {
              courseId: result.courseId, waveId: result.waveId ?? chosen?.waveId ?? '',
            }) + '&cible=' + encodeURIComponent('Résultats')}>Voir les résultats <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>)}
        </Section>
        {!reviewing && evidence}
      </div>}
    </div>
    {operation === 'Message' && <CampaignForm edition={edition} scope={scope} selection={checked.map(item => item.id)} close={() => open('')}
      save={item => {
        update(current => ({ ...current, campaigns: upsertById(current.campaigns, item) }));
        open(''); setSelection([]);
        location.hash = wireframeLink(eventId, 'communication', scope) + '&cible=' + encodeURIComponent(item.id);
      }} />}
    {report && <BatchReport report={report} eventId={eventId} close={() => setReport(undefined)} />}
    {operation === 'Actions groupées' && <BatchAction {...batch} people={checked} />}
    {operation === 'Import' && <RegisterImport {...batch} />}
    {operation === 'Export' && <RegisterExport {...batch} people={checked.length ? checked : rows} />}
    {movement && <EnrollmentActionForm action={movement.action} participant={movement.participant} suggested={movement.suggested} edition={edition} close={() => setMovement(undefined)}
      save={(item, detachResults) => {
        update(current => ({ ...current, participants: upsertById(current.participants, item),
          results: detachResults ? current.results.map(result => result.participantId === item.id
            ? { ...result, participantId: undefined, name: result.name || participantName(movement.participant) } : result) : current.results,
        }));
        setMovement(undefined); select(item.id); setQuery(''); setCategory('');
        location.hash = participantLink(eventId, item);
      }} />}
    {editor.dialog?.action === 'edit' && <ParticipantForm original={editor.dialog.item} waiting={waiting} scope={scope} edition={edition}
      close={editor.close} save={item => {
        const issue = item.bib && isEnrolled(item) && bibIssue(edition, item, item.bib);
        if (issue) throw Error(issue);
        const previous = editor.dialog?.item;
        if ((previous?.bib ?? '') !== item.bib) {
          item.history = recordDecision(item, 'Dossard', [previous?.bib, item.bib || 'Libéré'].filter(Boolean).join(' → '));
        }
        update(current => ({
          ...current, participants: upsertById(current.participants, item),
          results: current.results.map(result => result.participantId === item.id && result.courseId !== item.courseId
            ? { ...result, participantId: undefined, name: result.name || participantName(item) } : result),
        }));
        select(item.id); setQuery(''); setCategory(''); editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer le participant" name={participantName(editor.dialog.item)}
      detail="Ses résultats et transactions resteront consultables avec son nom." close={editor.close} remove={() => {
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
  publication: 'Page publique',
  courses: 'Courses et SAS',
  inscriptions: 'Inscriptions',
  finances: 'Finances',
  communication: 'Communication',
  retraits: 'Dossards',
  recompenses: 'Récompenses',
  equipe: 'Équipe',
  terrain: 'Jour J',
};

function EventBasics({ title, initial, close, save, saveLabel, initialStep }: {
  initialStep?: number;
  title: string; initial: Workspace['edition']; close: () => void; saveLabel?: string;
  save: (edition: Workspace['edition']) => Promise<void>;
}) {
  const [schedule, setSchedule] = useState<Schedule>(initial);
  const [photo, setPhoto] = useState(initial.photo);
  const [reading, setReading] = useState(false);
  const [imageError, setImageError] = useState('');
  return <EditForm title={title} initialStep={initialStep} notice={{ step: 1, content: <CalendarSignal schedule={schedule} /> }}
    close={close} busy={reading} saveLabel={saveLabel} steps={[
    { title: 'Identité', fields: <>
      <label>Nom de l’événement<input name="name" defaultValue={initial.name} /></label>
      <label>Description<textarea name="description" defaultValue={initial.description} rows={3} /></label>
      <div className="wire-fields wire-fields-pair">
        <label>Commune<input name="city" defaultValue={initial.city === 'À définir' ? '' : initial.city} /></label>
        <label>Wilaya<input name="region" defaultValue={initial.region} /></label>
      </div>
    </> },
    { title: 'Calendrier', fields: <EventCalendar schedule={schedule} change={setSchedule} /> },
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
      {photo && <WireButton icon={Trash2} disabled={reading} label="Retirer l’affiche" onClick={() => setPhoto('')} />}
      {imageError && <p className="alert" role="alert">{imageError}</p>}
    </> },
  ]} onSave={fields => save({ ...initial, name: textField(fields, 'name') || 'Événement sans nom', day: textField(fields, 'day'), endDay: textField(fields, 'endDay'),
    registrationDay: textField(fields, 'registrationDay'), checkInDay: textField(fields, 'checkInDay'), eventSize: textField(fields, 'eventSize'),
    photo, city: textField(fields, 'city') || 'À définir', description: textField(fields, 'description'), region: textField(fields, 'region') })} />;
}

export function CreateEventBasics({ draft, close, save }: {
  draft: Workspace; close: () => void; save: (event: Workspace) => Promise<void>;
}) {
  return <EventBasics title="Créer un événement" saveLabel="Enregistrer le brouillon" initial={{ ...draft.edition, day: '' }} close={close}
    save={edition => save({ ...draft, edition })} />;
}

export function WireframeEventHeader({ data, overview, pilotage, save, remove, edition: prototype, scope }: {
  pilotage: boolean;
  edition: WireEdition; scope: WireScope;
  data: Workspace; overview: boolean; save: Save; remove: () => Promise<void>;
}) {
  const edition = data.edition;
  const [showPoster, setShowPoster] = useState(false);
  const [initialStep, setInitialStep] = useState(0);
  const editor = useItemEditor<Workspace['edition']>();
  const course = prototype.courses.find(item => item.id === scope.courseId);
  const wave = course?.waves.find(item => item.id === scope.waveId);
  const Title = overview ? 'h1' : 'p';
  const cover = eventCover(data);
  const coverVisible = overview && !pilotage;
  return <header className={coverVisible ? 'wire-event-header wire-overview-event' : 'wire-event-header'}>
    {coverVisible && <div className="wire-overview-cover" aria-hidden="true">
      {cover && <Image src={cover} alt="" width={1680} height={840} unoptimized />}
    </div>}
    <div>
      <Title className="wire-event-title">{edition.name}</Title>
      <div className="wire-event-meta">
        <button className="wire-date-trigger" type="button" aria-label="Calendrier de l’événement" title="Modifier les dates"
          onClick={() => { setInitialStep(1); editor.edit(edition); }}>
          <CalendarDays size={16} aria-hidden="true" />{edition.day ? editionDate(edition.day) : 'Compléter les dates'}
        </button>
        {edition.city && edition.city !== 'À définir' && <span><MapPin size={16} aria-hidden="true" />{edition.city}</span>}
        {prototype.phase && <span className="wire-status">{prototype.phase}</span>}
        {!prototype.publishedPage && edition.publication === 'draft' && <span className="wire-status" data-tone="idle">Brouillon</span>}
        {coverVisible && <button type="button" className="wire-prepare-link" onClick={() => {
          const preparation = document.getElementById('preparation');
          preparation?.focus({ preventScroll: true });
          preparation?.scrollIntoView({ block: 'start' });
        }}>Préparation <ArrowUpRight size={16} aria-hidden="true" /></button>}
        {overview && course && <a className="wire-scope-reset" href={wireframeLink(data.id, 'accueil', allWireCourses, pilotage ? 'pilotage' : '')}>
          {[course.name, wave?.name].filter(Boolean).join(' · ')} <X size={16} aria-hidden="true" /></a>}
      </div>
    </div>
    <div className="wire-header-actions">
      {edition.photo && <button type="button" aria-label="Voir l’affiche" onClick={() => setShowPoster(true)}><ImageIcon size={16} aria-hidden="true" /></button>}
      <RowActions name={edition.name} edit={() => { setInitialStep(0); editor.edit(edition); }} remove={() => editor.remove(edition)} />
    </div>
    {showPoster && <Panel title="Affiche de l’événement" close={() => setShowPoster(false)} centered>
      <div className="wire-overview-dialog"><Image src={edition.photo} alt={edition.name}
        className="workspace-event-poster-image" width={960} height={720} unoptimized /></div>
    </Panel>}
    {editor.dialog?.action === 'edit' && <EventBasics title="Modifier l’événement" initialStep={initialStep} initial={edition} close={editor.close}
      save={async value => { await save(event => { event.edition = value; }); editor.close(); }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer l’événement" name={edition.name}
      detail="L’édition et ses éléments associés seront retirés de ce navigateur." close={editor.close}
      remove={async () => { await remove(); editor.close(); }} />}
  </header>;
}

function OverviewCourses({ edition, eventId, scope, courses, select, update, standalone = false }: {
  standalone?: boolean;
  edition: WireEdition;
  eventId: string; scope: WireScope; courses: WireCourse[]; select: (scope: WireScope) => void; update: ChangeWireEdition;
}) {
  const editor = useItemEditor<WireCourse>();
  return <>
    <WireframeOverview standalone={standalone} courses={courses} status={id => decision(edition, id)?.phase} eventId={eventId} scope={scope} select={select}
      add={editor.add} edit={editor.edit} remove={editor.remove} />
    <CourseDialogs editor={editor} scope={scope} select={select} update={update} />
  </>;
}

export function EventWireframe({ view, eventId, scope, category, participantId, postId, edition, update, preset, target, duplicate, save, missingCourse }: {
  missingCourse: boolean;
  participantId: string;
  preset: string; target: string; duplicate: (source: WireEdition) => void; save: Save;
  view: string; eventId: string; scope: WireScope; category: string; postId: string; edition: WireEdition; update: ChangeWireEdition;
}) {
  const { data } = useScope();
  const [basicsStep, setBasicsStep] = useState<number>();
  const pilotage = view === 'accueil' && target === 'pilotage';
  const registrationTabs = ['Registre', 'Liste d’attente', 'Groupes', 'Réservations et invitations'];
  const registrationTargets = ['', 'attente', 'groupes', 'reservations'];
  const opened = edition.participants.find(item => item.id === target);
  const waiting = target === 'attente' || (!!opened && enrollmentStatus(opened) === 'En liste d’attente');
  const registrationTab = waiting ? 1 : Math.max(0, registrationTargets.indexOf(target));
  const scopeLink = (next: WireScope) => {
    const courseOnlyTab = view === 'courses' && (target === 'SAS' || target === 'Parcours');
    const tab = view === 'inscriptions' ? registrationTargets[registrationTab] :
      missingCourse || (courseOnlyTab && !next.courseId) ? '' : target;
    const queue = view === 'inscriptions' && !tab && preset && preset !== 'sans-sas' ? '&filtre=' + preset : '';
    return wireframeLink(eventId, view, next, tab) + queue;
  };
  const select = (next: WireScope) => { location.hash = scopeLink(next); };
  const course = edition.courses.find(item => item.id === scope.courseId);
  const wave = course?.waves.find(item => item.id === scope.waveId);
  const caption = wave?.name;
  const reset = caption && <a className="wire-scope-reset" href={scopeLink({ ...scope, waveId: '' })}
    aria-label={'Réinitialiser la sélection · ' + caption}>{caption}<X size={16} aria-hidden="true" /></a>;
  const courseHasHeading = view === 'courses' && (missingCourse || !target);
  const filters = edition.courses.length ? <CourseFilters courses={edition.courses} scope={scope} change={select} /> : null;
  return <div className="event-wireframe">
    {view !== 'accueil' && !courseHasHeading && <header className="wire-heading">
      <h1>{view === 'courses' ? target : titles[view]}</h1>{view !== 'publication' && reset}
    </header>}
    {view === 'accueil' && <>
      <Segments label="Vue d’ensemble de l’événement" choices={['Programme', 'Pilotage', 'Clôture']} selected={target === 'cloture' ? 'Clôture' : pilotage ? 'Pilotage' : 'Programme'}
        change={next => { location.hash = wireframeLink(eventId, 'accueil', next === 'Clôture' ? allWireCourses : scope, next === 'Clôture' ? 'cloture' : next === 'Pilotage' ? 'pilotage' : ''); }} />
      {target === 'cloture' ? <Closure edition={edition} eventId={eventId} update={update} duplicate={duplicate} /> :
      pilotage ? <WirePilotage event={data} edition={edition} scope={scope} filters={filters} select={select} editCalendar={() => setBasicsStep(1)} /> :
        <>
          <OverviewCourses edition={edition} courses={edition.courses} eventId={eventId} scope={scope} select={select} update={update} />
          <Preparation edition={edition} eventId={eventId} scope={scope} update={update} duplicate={duplicate} />
        </>}
    </>}
    {view === 'publication' && <WirePublication key={eventId + scope.courseId} initialCourse={scope.courseId} event={data} edition={edition} update={update} editEvent={setBasicsStep} />}
    {view === 'courses' && <Courses eventId={eventId} target={target} missingCourse={missingCourse} scope={scope} select={select} edition={edition} update={update} />}
    {view === 'inscriptions' && <Segments label="Gestion des inscriptions" choices={registrationTabs}
      selected={registrationTabs[registrationTab]}
      change={next => {
        const page = registrationTargets[registrationTabs.indexOf(next)];
        location.hash = wireframeLink(eventId, 'inscriptions', scope) + (page ? '&cible=' + page : '');
      }} />}
    {view === 'inscriptions' && target === 'reservations' && <>
      <div className="wire-filters">{filters}</div>
      <Reservations edition={edition} scope={scope} update={update} />
    </>}
    {view === 'inscriptions' && target === 'groupes' && <>
      <div className="wire-filters">{filters}</div>
      <EnrollmentGroups edition={edition} scope={scope} update={update} eventId={eventId} />
    </>}
    {view === 'inscriptions' && registrationTab < 2 && <RegistrationsExample key={target} waiting={waiting} target={target} eventId={eventId} preset={preset} scope={scope} edition={edition} update={update} filters={filters} />}
    {view === 'finances' && <WireFinance key={target + participantId} participantId={participantId} target={target} eventId={eventId} scope={scope} edition={edition} update={update} filters={filters} />}
    {view === 'communication' && <WireCommunication key={target} eventId={eventId} target={target} scope={scope} edition={edition} update={update} filters={filters} />}
    {view === 'retraits' && <WireBibs key={target + participantId} eventId={eventId} focusId={participantId} target={target} scope={scope} edition={edition} update={update} filters={filters} />}
    {view === 'recompenses' && <WireRewards eventId={eventId} edition={edition} scope={{ ...scope, category }} update={update}
      select={next => { location.hash = rewardsLink(eventId, next); }} />}
    {view === 'equipe' && <WireTeam key={postId} scope={scope} eventId={eventId} postId={postId} edition={edition} update={update} />}
    {view === 'terrain' && <WireDay target={target} eventId={eventId} scope={scope} select={select} edition={edition} update={update} />}
    {basicsStep !== undefined && <EventBasics title="Modifier l’événement" initialStep={basicsStep} initial={data.edition}
      close={() => setBasicsStep(undefined)} save={async value => {
        await save(event => { event.edition = value; });
        setBasicsStep(undefined);
      }} />}
  </div>;
}
