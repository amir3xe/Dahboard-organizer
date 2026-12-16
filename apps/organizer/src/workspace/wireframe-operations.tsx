import { ArrowUpRight, Check, ChevronRight, Flag, Plus, MapPin, RotateCcw } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { Equipment, PickupCoverage, PickupForm, accepts } from './wireframe-equipment';
import { Handover, PickupLog } from './wireframe-handover';
import { BibRegister } from './wireframe-bibs';
import { participantLink } from './wireframe-registration-flow';
import { DayStatus, DepartureLog, IncidentLog, paused } from './wireframe-field-log';
import { ResultsBoard } from './wireframe-results';
import { TimingBoard } from './wireframe-timing';
import { Segments } from './wireframe-collection';
import { Panel } from './dialog';
import {
  isEnrolled, participantName, scopeMatches, upsertById,
  wireframeLink, type ChangeWireEdition, type WireEdition, type WirePickup, type WireScope,
} from './wireframe-data';
import { ConfirmRemoval } from './wireframe-forms';
import { PostStatus } from './wireframe-staff';
import { AddAction, ExampleTable, RowActions, Section, WireButton, useItemEditor, useSelectionScroll } from './wireframe-ui';

export function WireBibs({ eventId, scope, edition, update, filters, target, focusId }: {
  focusId: string;
  eventId: string; target: string;
  scope: WireScope; edition: WireEdition; update: ChangeWireEdition; filters: ReactNode;
}) {
  const [pickupId, setPickupId] = useState(target);
  const tabs = ['Remise', 'Numéros', 'Répartition des guichets', 'Matériel et packs', 'Historique'];
  const page = tabs.includes(target) ? target : tabs[0];
  const planning = page === 'Répartition des guichets';
  const show = (next: string) => { location.hash = wireframeLink(eventId, 'retraits', scope, next === tabs[0] ? '' : next); };
  const [prefill, setPrefill] = useState<{ desk: string; scope: WireScope }>();
  const [query, setQuery] = useState(() => {
    const person = edition.participants.find(item => item.id === focusId);
    return person ? person.bib || participantName(person) : '';
  });
  const [participantId, selectParticipant] = useState('');
  const editor = useItemEditor<WirePickup>();
  const pickups = edition.pickups.filter(pickup => scopeMatches(scope, pickup, true));
  const chosen = pickups.find(pickup => pickup.id === pickupId) ?? pickups[0];
  const roster = chosen ? edition.participants.filter(participant =>
    scopeMatches(scope, participant) && accepts(chosen, participant)
  ) : [];
  const term = query.trim().toLowerCase().replace(/^#/, '');
  const participants = roster.filter(item => (participantName(item) + ' ' + item.bib).toLowerCase().includes(term));
  const handedOut = roster.filter(item => item.pickedUp && edition.handovers?.some(record =>
    record.personId === item.id && record.slotId === chosen?.id && !record.cancelled)).length;
  const participant = participants.find(item => item.id === participantId);
  const pickupOptions = pickups.map(pickup => {
    const course = edition.courses.find(item => item.id === pickup.courseId);
    const wave = course?.waves.find(item => item.id === pickup.waveId);
    return {
      ...pickup, target: [course?.name, wave?.name].filter(Boolean).join(' · ') || 'Tout l’événement',
      hours: [pickup.date, [pickup.start, pickup.end].filter(Boolean).join(' – ')].filter(Boolean).join(' · '),
    };
  });
  const choosePickup = (id: string) => {
    if (id === chosen?.id && !planning) return;
    show(id);
    setPickupId(id); setQuery('');
  };

  const desks = [...new Set(pickups.map(item => item.desk))];
  const groups = edition.courses.flatMap(course => {
    const departures = course.waves.length ? course.waves : [{ id: '', name: 'Départ unique' }];
    return departures.map(wave => ({
      name: course.name + ' · ' + wave.name, courseId: course.id, waveId: wave.id,
    }));
  }).filter(group => scopeMatches(scope, group));

  return <>
    <Segments label="Dossards et guichets" choices={tabs} selected={page} change={show} />
    {page === 'Historique' ? <>
      <div className="wire-filters">{filters}</div>
      <PickupLog edition={edition} eventId={eventId} scope={scope} />
    </> : page === 'Numéros' ? <>
      <div className="wire-filters">{filters}</div>
      <BibRegister key={scope.courseId + '/' + scope.waveId} edition={edition} scope={scope} update={update} eventId={eventId} focusId={focusId} />
    </> : page === 'Matériel et packs' ? <>
      <div className="wire-filters">{filters}</div>
      <Equipment edition={edition} scope={scope} update={update} />
    </> : <>
    <div className="wire-toolbar">
      {filters && <div className="wire-filters" role="group" aria-label="Filtres des créneaux">{filters}</div>}
      <AddAction label="Ajouter un créneau" action={() => { setPrefill(undefined); editor.add(); }} />
    </div>
    <PickupCoverage edition={edition} scope={scope} />
    {planning && groups.length > 0 && <Section title="Guichets et départs">
      <div className="wire-matrix">
        <ExampleTable columns={['Guichet', ...groups.map(group => group.name)]} rows={desks.map(desk => [desk, ...groups.map(group => {
          const slots = pickups.filter(item => item.desk === desk && scopeMatches(group, item, true));
          if (slots.length) return slots.map(slot => <button type="button" key={slot.id}
            aria-label={[desk, group.name, slot.start, 'Voir la remise'].join(' · ')}
            onClick={() => choosePickup(slot.id)}><Check size={16} />{slot.start}</button>);
          return <button type="button" aria-label={'Ajouter un créneau · ' + desk + ' · ' + group.name}
            onClick={() => { setPrefill({ desk, scope: { courseId: group.courseId, waveId: group.waveId } }); editor.add(); }}>
            <Plus size={16} aria-hidden="true" /></button>;
        })])} />
      </div>
    </Section>}
    {planning && !groups.length && <p>Ajoutez une course pour répartir les guichets.</p>}
    {!planning && (chosen ? <>
        <ul className="wire-choices wire-pickup-choices" aria-label="Créneaux et guichets">{pickupOptions.map(pickup => <li key={pickup.id}>
          <button type="button" aria-pressed={chosen.id === pickup.id} onClick={() => choosePickup(pickup.id)}>
            <strong>{pickup.desk}</strong><small>{pickup.target}</small>
            {pickup.hours && <time>{pickup.hours}</time>}
          </button>
        </li>)}</ul>
        <label className="wire-pickup-select">Guichet actif<select value={chosen.id} onChange={event => choosePickup(event.target.value)}>
          {pickupOptions.map(pickup => <option key={pickup.id} value={pickup.id}>
            {pickup.desk} · {pickup.target}
          </option>)}
        </select></label>
    </> : <p className="wire-empty-note">Aucun créneau pour cette sélection.</p>)}
    {!planning && chosen && <div className="wire-layout wire-pickup-work">
      <Section title={'Remise · ' + chosen.desk} action={roster.length > 0 &&
        <span className="wire-muted" role="status">{handedOut} / {roster.length} remis</span>}>
        <label>Participant ou n° de dossard<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
        {roster.length ? <ExampleTable columns={['Participant', 'Dossard', 'Remise']} rows={participants.map(item => [
          <a className="wire-link" href={participantLink(eventId, item)}>{participantName(item)}</a>, item.bib ? '#' + item.bib : '—',
          <div className="wire-actions">
            <span>{item.pickedUp ? 'Remis' : !item.bib ? 'Sans numéro' : 'À remettre'}</span>
            <WireButton icon={item.pickedUp ? RotateCcw : Check} label={(item.pickedUp ? 'Annuler la remise · ' : 'Remettre le dossard · ') + participantName(item)}
              onClick={() => selectParticipant(item.id)} />
          </div>,
        ])} /> : <p className="wire-empty-note">Aucun participant pour ce créneau.</p>}
      </Section>
      <div className="wire-context" role="complementary" aria-label="Lieu du créneau sélectionné">
        <Section title="Lieu de retrait" action={<RowActions name={chosen.desk} edit={() => editor.edit(chosen)} remove={() => editor.remove(chosen)} />}>
          {chosen.address ? <p className="wire-pickup-address"><MapPin size={16} aria-hidden="true" />{chosen.address}</p> :
            <p className="wire-muted wire-pickup-address">Adresse à renseigner.</p>}
          {(chosen.start || chosen.end) && <p className="wire-muted wire-pickup-address wire-pickup-mobile-hours">
            {[chosen.start, chosen.end].filter(Boolean).join(' – ')}
          </p>}
          <div className="wire-pickup-square" aria-hidden="true" />
          <dl className="wire-detail-list">
            {chosen.category && <div><dt>Catégorie</dt><dd>{chosen.category}</dd></div>}
            {chosen.proxy && <div><dt>Retrait</dt><dd>{chosen.proxy}</dd></div>}
            {chosen.proof && <div><dt>Justificatifs</dt><dd>{chosen.proof}</dd></div>}
            <div><dt>Packs</dt><dd>{edition.packs.filter(pack => chosen.packs?.includes(pack.id)).map(pack => pack.name).join(', ') || 'Aucun'}</dd></div>
            {chosen.note && <div><dt>Accès</dt><dd>{chosen.note}</dd></div>}
            {chosen.bibs && <div><dt>Dossards prévus</dt><dd>{chosen.bibs}</dd></div>}
          </dl>
        </Section>
      </div>
      {participant && <Handover person={participant} slot={chosen} edition={edition} eventId={eventId}
        update={update} close={() => selectParticipant('')} />}
    </div>}
    </>}
    {editor.dialog?.action === 'edit' && <PickupForm packs={edition.packs} original={editor.dialog.item} initialDesk={prefill?.desk} initialScope={prefill?.scope ?? scope} courses={edition.courses}
      close={editor.close} save={item => {
        update(current => ({ ...current, pickups: upsertById(current.pickups, item) }));
        setPickupId(item.id); setQuery(''); editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer le créneau" name={editor.dialog.item.desk}
      detail="Les remises déjà affichées dans les dossiers seront conservées." close={editor.close} remove={() => {
        const id = editor.dialog?.item?.id;
        update(current => ({ ...current, pickups: current.pickups.filter(item => item.id !== id) }));
        editor.close();
      }} />}
  </>;
}

const dayPanels = ['Check-in', 'Chronométrage', 'Résultats', 'Incidents', 'Contacts'] as const;
type DayPanel = typeof dayPanels[number];

export function WireDay({ eventId, scope, select, edition, update, target }: {
  target: string;
  eventId: string;
  scope: WireScope;
  select: (scope: WireScope) => void;
  edition: WireEdition;
  update: ChangeWireEdition;
}) {
  const panel = target === 'Attributions' ? 'Résultats' : dayPanels.find(item => item === target);
  const setPanel = (next: DayPanel) => {
    location.hash = wireframeLink(eventId, 'terrain', { courseId, waveId }) + '&cible=' + encodeURIComponent(next);
  };

  const [participantId, selectParticipant] = useState('');
  const activeCourse = edition.courses.find(course => course.id === scope.courseId)
    ?? edition.courses.find(course => course.id === 'b') ?? edition.courses[0];
  const board = useSelectionScroll<HTMLUListElement>(activeCourse?.id ?? '');
  if (!activeCourse) return <p className="wire-empty-note">Aucun départ au programme.
    {' '}<a href={wireframeLink(eventId, 'courses')}>Voir les courses</a>
  </p>;
  const activeWave = activeCourse.waves.find(wave => wave.id === scope.waveId);
  const courseId = activeCourse.id;
  const waveId = activeWave?.id ?? '';
  const results = edition.results.filter(item => item.courseId === courseId);
  const selectedPanel = panel ?? (results.length ? 'Résultats' : 'Check-in');
  const caption = [activeCourse.name, activeWave?.name].filter(Boolean).join(' · ');
  const targets = edition.participants.filter(participant => isEnrolled(participant) && scopeMatches({ courseId, waveId }, participant));
  const selectedParticipant = targets.find(item => item.id === participantId);
  const agents = edition.posts.filter(post => post.kind === 'start' && scopeMatches({ courseId, waveId }, post, true));

  const departure = activeWave ?? (activeCourse.waves.length ? undefined : activeCourse);

  return <>
    <Section title="État des courses">
      <ul ref={board} className="wire-choices wire-day-board">{edition.courses.map(course => <li key={course.id}>
        <button type="button" aria-pressed={courseId === course.id} onClick={() => {
          if (scope.courseId !== course.id) select({ courseId: course.id, waveId: '' });
          else if (panel) select({ courseId, waveId });
        }}>
          <strong>{course.name}</strong>
          <DayStatus edition={edition} course={course} />
          {edition.results.some(item => item.courseId === course.id) && <small>Résultats disponibles</small>}
          <small>{[course.start.slice(11, 16), course.waves.length ? course.waves.length + ' SAS' : 'Départ unique'].filter(Boolean).join(' · ')}</small>
        </button>
      </li>)}</ul>
    </Section>
    <div className="wire-layout wire-day-layout">
      <div className="wire-context" role="complementary" aria-label="Départs de la course sélectionnée"><Section title="Départs">
        {activeCourse.waves.length ? <ul className="wire-selection-list">{activeCourse.waves.map(wave => <li key={wave.id}>
          <button type="button" aria-pressed={waveId === wave.id}
            onClick={() => select({ courseId, waveId: wave.id })}>
            <span><strong>{wave.name}</strong><small>{wave.time}</small></span>
            <DayStatus edition={edition} course={activeCourse} waveId={wave.id} /><ChevronRight size={16} aria-hidden="true" />
          </button>
        </li>)}</ul> : <p className="wire-empty-note">Départ unique{activeCourse.start && ' · ' + activeCourse.start.slice(11, 16)}</p>}
        {departure && <DepartureLog key={departure.id} label={departure.name} edition={edition} scope={{ courseId, waveId }} update={update} />}
      </Section></div>
      <Section title={caption}>
        <div className="wire-segment" role="group" aria-label="Actions Jour J">
          {dayPanels.map(item => <button key={item} type="button" aria-pressed={selectedPanel === item}
            onClick={() => setPanel(item)}>{item}</button>)}
        </div>
        {selectedPanel === 'Check-in' && <ExampleTable columns={['Dossard', 'Remise', 'Check-in']} rows={targets.map(participant => [
          <button type="button" className="wire-text-button" onClick={() => selectParticipant(participant.id)}>
            {participant.bib ? '#' + participant.bib : participantName(participant)}
          </button>,
          participant.pickedUp ? 'Remis' : 'À remettre', participant.checkedIn ? 'Présent' : 'Non pointé',
        ])} />}
        {selectedPanel === 'Contacts' && (agents.length ? <ul className="wire-selection-list">{agents.map(post => <li key={post.id}>
          <a href={wireframeLink(eventId, 'equipe', { courseId, waveId }) + '&poste=' + post.id}>
            <span><strong>{edition.members.find(item => item.id === post.memberId)?.name || 'Poste vacant'}</strong><small>{post.name}</small></span>
            <PostStatus member={edition.members.find(item => item.id === post.memberId)} /><ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </li>)}</ul> : <p className="wire-empty-note">Aucun contact pour cette sélection.</p>)}
      </Section>
    </div>
    {selectedPanel === 'Chronométrage' && <TimingBoard key={courseId + waveId} edition={edition} course={activeCourse}
      scope={{ courseId, waveId }} update={update} />}
    {selectedPanel === 'Résultats' && <ResultsBoard key={courseId + waveId + target} edition={edition} course={activeCourse}
      scope={{ courseId, waveId }} update={update} eventId={eventId} initialAssignments={target === 'Attributions'} />}
    {selectedPanel === 'Incidents' && <IncidentLog key={courseId + waveId} edition={edition} scope={{ courseId, waveId }} update={update} eventId={eventId} />}
    {selectedParticipant && <Panel title="Check-in" close={() => selectParticipant('')} centered>
      <div className="wire-wizard-content">
        <p>{participantName(selectedParticipant)} · {caption}</p>
        <WireButton disabled={!!paused(edition, courseId) || !!edition.closure} icon={selectedParticipant.checkedIn ? RotateCcw : Check}
          label={selectedParticipant.checkedIn ? 'Annuler le check-in' : 'Marquer présent'} onClick={() => {
          update(current => ({ ...current, participants: upsertById(current.participants, {
            ...selectedParticipant, checkedIn: !selectedParticipant.checkedIn,
            history: [{ id: crypto.randomUUID(), label: 'Check-in', detail: (selectedParticipant.checkedIn ? 'Annulé' : 'Présent') + ' · ' + new Date().toLocaleString('fr-FR') }, ...(selectedParticipant.history ?? [])],
          }) }));
          selectParticipant('');
        }} />
      </div>
    </Panel>}
  </>;
}
