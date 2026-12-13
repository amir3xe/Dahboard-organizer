import { ArrowUpRight, ChevronRight, Download, MapPin } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { Panel } from './dialog';
import {
  participantName, scopeMatches, upsertById,
  wireframeLink, type ChangeWireEdition, type WireEdition, type WirePickup, type WireResult, type WireScope,
} from './wireframe-data';
import { ConfirmRemoval, EditForm, PickupForm, textField } from './wireframe-forms';
import { PostStatus } from './wireframe-staff';
import { AddAction, ExampleTable, RowActions, Section, useItemEditor } from './wireframe-ui';

export function WireBibs({ scope, edition, update, filters }: {
  scope: WireScope; edition: WireEdition; update: ChangeWireEdition; filters: ReactNode;
}) {
  const [pickupId, setPickupId] = useState('');
  const [query, setQuery] = useState('');
  const [participantId, selectParticipant] = useState('');
  const editor = useItemEditor<WirePickup>();
  const pickups = edition.pickups.filter(pickup => scopeMatches(scope, pickup, true));
  const chosen = pickups.find(pickup => pickup.id === pickupId) ?? pickups[0];
  const roster = chosen ? edition.participants.filter(participant =>
    scopeMatches(scope, participant) && scopeMatches(chosen, participant)
  ) : [];
  const term = query.trim().toLowerCase().replace(/^#/, '');
  const participants = roster.filter(item => (participantName(item) + ' ' + item.bib).toLowerCase().includes(term));
  const handedOut = roster.filter(item => item.pickedUp).length;
  const participant = participants.find(item => item.id === participantId);
  const pickupOptions = pickups.map(pickup => {
    const course = edition.courses.find(item => item.id === pickup.courseId);
    const wave = course?.waves.find(item => item.id === pickup.waveId);
    return {
      ...pickup, target: [course?.name, wave?.name].filter(Boolean).join(' · ') || 'Tout l’événement',
      hours: [pickup.start, pickup.end].filter(Boolean).join(' – '),
    };
  });
  const choosePickup = (id: string) => {
    if (id === chosen?.id) return;
    setPickupId(id); setQuery('');
  };

  return <>
    <div className="wire-toolbar">
      {filters && <div className="wire-filters" role="group" aria-label="Filtres des créneaux">{filters}</div>}
      <AddAction label="Ajouter un créneau" action={editor.add} />
    </div>
    {chosen ? <>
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
    </> : <p className="wire-empty-note">Aucun créneau pour cette sélection.</p>}
    {chosen && <div className="wire-layout wire-pickup-work">
      <Section title="Remise des dossards" action={roster.length > 0 &&
        <span className="wire-muted" role="status">{handedOut} / {roster.length} remis</span>}>
        <label>Participant ou n° de dossard<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
        {roster.length ? <ExampleTable columns={['Participant', 'Dossard', 'Remise']} rows={participants.map(item => [
          participantName(item), item.bib ? '#' + item.bib : '—',
          <button type="button" className="wire-text-button" aria-label={(item.pickedUp ? 'Remis · ' : 'Remettre le dossard · ') + participantName(item)}
            onClick={() => selectParticipant(item.id)}>{item.pickedUp ? 'Remis' : 'À remettre'}</button>,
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
          {(chosen.note || chosen.bibs) && <dl className="wire-detail-list">
            {chosen.note && <div><dt>Accès</dt><dd>{chosen.note}</dd></div>}
            {chosen.bibs && <div><dt>Dossards prévus</dt><dd>{chosen.bibs}</dd></div>}
          </dl>}
        </Section>
      </div>
      {participant && <Panel title={participant.bib ? 'Remise du dossard #' + participant.bib : 'Remise du dossard'} close={() => selectParticipant('')} centered>
        <div className="wire-wizard-content">
          <p>{participantName(participant)} · {chosen.desk}</p>
          <button type="button" onClick={() => {
            update(current => ({ ...current, participants: upsertById(current.participants, { ...participant, pickedUp: !participant.pickedUp }) }));
            selectParticipant('');
          }}>{participant.pickedUp ? 'Annuler la remise' : 'Marquer remis'}</button>
        </div>
      </Panel>}
    </div>}
    {editor.dialog?.action === 'edit' && <PickupForm original={editor.dialog.item} initialScope={scope} courses={edition.courses}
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

const dayStates: Record<string, { label: string; tone: 'solid' | 'active' | 'idle' }> = {
  a: { label: 'Partie à 08:02', tone: 'solid' },
  a1: { label: 'Parti à 08:02', tone: 'solid' },
  a2: { label: 'Parti à 08:16', tone: 'solid' },
  b: { label: 'Check-in ouvert', tone: 'active' },
  b1: { label: 'Check-in ouvert', tone: 'active' },
  b2: { label: 'À venir', tone: 'idle' },
  c: { label: 'Partie à 07:17', tone: 'solid' },
};
const dayPanels = ['Check-in', 'Résultats', 'Contacts'] as const;
type DayPanel = typeof dayPanels[number];

const upcoming: (typeof dayStates)[string] = { label: 'À venir', tone: 'idle' };

function DayStatus({ id, hasResults = false }: { id: string; hasResults?: boolean }) {
  const state = hasResults ? { label: 'Résultats disponibles', tone: 'solid' } : dayStates[id] ?? upcoming;
  return <span className="wire-status" data-tone={state.tone}>{state.label}</span>;
}

export function WireDay({ eventId, scope, select, edition, update }: {
  eventId: string;
  scope: WireScope;
  select: (scope: WireScope) => void;
  edition: WireEdition;
  update: ChangeWireEdition;
}) {
  const [panel, setPanel] = useState<DayPanel | null>(null);
  const [preview, setPreview] = useState('');
  const [participantId, selectParticipant] = useState('');
  const editor = useItemEditor<WireResult>();
  const activeCourse = edition.courses.find(course => course.id === scope.courseId)
    ?? edition.courses.find(course => course.id === 'b') ?? edition.courses[0];
  if (!activeCourse) return <p className="wire-empty-note">Aucun départ au programme.
    {' '}<a href={wireframeLink(eventId, 'courses')}>Voir les courses</a>
  </p>;
  const activeWave = activeCourse.waves.find(wave => wave.id === scope.waveId);
  const courseId = activeCourse.id;
  const waveId = activeWave?.id ?? '';
  const results = edition.results.filter(item => item.courseId === courseId);
  const selectedPanel = panel ?? (results.length ? 'Résultats' : 'Check-in');
  const caption = [activeCourse.name, activeWave?.name].filter(Boolean).join(' · ');
  const targets = edition.participants.filter(participant => scopeMatches({ courseId, waveId }, participant));
  const selectedParticipant = targets.find(item => item.id === participantId);
  const agents = edition.posts.filter(post => post.kind === 'start' && scopeMatches({ courseId, waveId }, post, true));
  const departure = activeWave ?? (activeCourse.waves.length ? undefined : activeCourse);
  const resultName = (result: WireResult) => {
    const person = edition.participants.find(item => item.id === result.participantId);
    return person ? participantName(person) : result.name || 'Résultat sans nom';
  };

  return <>
    <Section title="État des courses">
      <ul className="wire-choices wire-day-board">{edition.courses.map(course => <li key={course.id}>
        <button type="button" aria-pressed={courseId === course.id} onClick={() => {
          if (scope.courseId !== course.id) select({ courseId: course.id, waveId: '' });
          setPanel(null);
        }}>
          <strong>{course.name}</strong>
          <DayStatus id={course.id} hasResults={edition.results.some(item => item.courseId === course.id)} />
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
            <DayStatus id={wave.id} /><ChevronRight size={16} aria-hidden="true" />
          </button>
        </li>)}</ul> : <p className="wire-empty-note">Départ unique{activeCourse.start && ' · ' + activeCourse.start.slice(11, 16)}</p>}
        {departure && dayStates[departure.id]?.tone === 'active' && <button className="primary" type="button"
          onClick={() => setPreview('Donner le départ · ' + (activeWave?.name ?? activeCourse.name))}>
          Donner le départ · {activeWave?.name ?? activeCourse.name}
        </button>}
      </Section></div>
      <Section title={caption} action={selectedPanel === 'Résultats' && <AddAction label="Ajouter un résultat" action={editor.add} />}>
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
        {selectedPanel === 'Résultats' && (results.length ? <>
          <ul className="wire-selection-list wire-manage-list">{results.map(result => {
            const person = edition.participants.find(item => item.id === result.participantId);
            return <li key={result.id}><div className="wire-item-label">
              <strong>{result.position && result.position + '. '}{resultName(result)}</strong>
              {(person?.category || result.time) && <small>{[person?.category, result.time].filter(Boolean).join(' · ')}</small>}
            </div><RowActions name={resultName(result)} edit={() => editor.edit(result)} remove={() => editor.remove(result)} /></li>;
          })}</ul>
          <button type="button" onClick={() => setPreview('Export des résultats · ' + activeCourse.name)}>
            <Download size={16} aria-hidden="true" /> Exporter
          </button>
        </> : <p className="wire-empty-note">Résultats à venir.</p>)}
        {selectedPanel === 'Contacts' && (agents.length ? <ul className="wire-selection-list">{agents.map(post => <li key={post.id}>
          <a href={wireframeLink(eventId, 'equipe', { courseId, waveId }) + '&poste=' + post.id}>
            <span><strong>{edition.members.find(item => item.id === post.memberId)?.name || 'Poste vacant'}</strong><small>{post.name}</small></span>
            <PostStatus member={edition.members.find(item => item.id === post.memberId)} /><ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </li>)}</ul> : <p className="wire-empty-note">Aucun contact pour cette sélection.</p>)}
      </Section>
    </div>
    {preview && <Panel title={preview} close={() => setPreview('')} centered>
      <div className="wire-overview-dialog"><p>Aperçu · {caption}</p></div>
    </Panel>}
    {selectedParticipant && <Panel title="Check-in" close={() => selectParticipant('')} centered>
      <div className="wire-wizard-content">
        <p>{participantName(selectedParticipant)} · {caption}</p>
        <button type="button" onClick={() => {
          update(current => ({ ...current, participants: upsertById(current.participants, {
            ...selectedParticipant, checkedIn: !selectedParticipant.checkedIn,
          }) }));
          selectParticipant('');
        }}>{selectedParticipant.checkedIn ? 'Annuler le check-in' : 'Marquer présent'}</button>
      </div>
    </Panel>}
    {editor.dialog?.action === 'edit' && <EditForm title={editor.dialog.item ? 'Modifier le résultat' : 'Ajouter un résultat'}
      close={editor.close} steps={[
        { title: 'Participant', review: [['Course', activeCourse.name]], fields: <>
          <label>Participant<select name="participant" defaultValue={editor.dialog.item?.participantId ?? ''}>
            <option value="">Saisir un nom</option>
            {edition.participants.filter(item => item.courseId === courseId).map(item => <option key={item.id} value={item.id}>{participantName(item)}</option>)}
          </select></label>
          <label>Nom libre<input name="name" defaultValue={editor.dialog.item?.name} /></label>
        </> },
        { title: 'Classement et temps', fields: <div className="wire-fields wire-fields-pair">
          <label>Rang<input name="position" type="number" defaultValue={editor.dialog.item?.position} /></label>
          <label>Temps<input name="time" defaultValue={editor.dialog.item?.time} placeholder="00:00:00" /></label>
        </div> },
      ]} onSave={fields => {
        const participantId = textField(fields, 'participant');
        const name = textField(fields, 'name');
        const id = editor.dialog?.item?.id ?? crypto.randomUUID();
        const result = { id, courseId, participantId: participantId || undefined, name,
          position: textField(fields, 'position'), time: textField(fields, 'time') };
        update(current => ({ ...current, results: upsertById(current.results, result) }));
        editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer le résultat" name={resultName(editor.dialog.item)}
      close={editor.close} remove={() => {
        const id = editor.dialog?.item?.id;
        update(current => ({ ...current, results: current.results.filter(item => item.id !== id) }));
        editor.close();
      }} />}
  </>;
}
