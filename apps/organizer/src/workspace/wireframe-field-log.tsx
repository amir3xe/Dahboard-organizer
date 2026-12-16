import { Check, Flag, Pencil } from 'lucide-react';
import { useState } from 'react';

import { decision } from './wireframe-lifecycle';
import { participantLink } from './wireframe-registration-flow';
import { isEnrolled, participantName, scopeMatches, type Departure, type Incident, type WireCourse, type WireEdition, type WireScope } from './wireframe-data';
import { Choice, type WorkspaceProps } from './wireframe-collection';
import { EditForm, textField } from './wireframe-forms';
import { AddAction, Section, WireButton } from './wireframe-ui';

export function paused(edition: WireEdition, courseId: string) {
  const change = decision(edition, courseId);
  if (change?.phase === 'Annulation') return 'Course annulée';
  if (change?.phase === 'Report' && !change.after) return 'Date à confirmer';
  return '';
}

export function lastStart(edition: WireEdition, scope: WireScope) {
  return edition.departures?.find(item => item.courseId === scope.courseId && item.waveId === scope.waveId);
}

export function DayStatus({ edition, course, waveId = '' }: { edition: WireEdition; course: WireCourse; waveId?: string }) {
  const hold = paused(edition, course.id);
  const ids = !waveId && course.waves.length ? course.waves.map(item => item.id) : [waveId];
  const starts = ids.map(id => lastStart(edition, { courseId: course.id, waveId: id }));
  const departed = starts.filter(item => item?.state === 'Parti').length;
  const open = starts.some(item => item?.state === 'Ouvert');
  const label = hold || (departed && starts.length === 1 ? 'Départ à ' + starts[0]?.time :
    departed ? departed + ' / ' + starts.length + ' départs' : open ? 'Check-in ouvert' : 'À venir');
  return <span className="wire-status" data-tone={hold ? 'idle' : departed ? 'solid' : open ? 'active' : 'idle'}>{label}</span>;
}

export function DepartureLog({ edition, scope, update, label }: WorkspaceProps & { label: string }) {
  const [editing, setEditing] = useState(false);
  const latest = lastStart(edition, scope);
  const correction = latest?.state === 'Parti';
  const action = correction ? 'Corriger le départ' : latest ? 'Donner le départ' : 'Ouvrir le check-in';
  const people = edition.participants.filter(item => isEnrolled(item) && scopeMatches(scope, item));
  const present = people.filter(item => item.checkedIn).length;
  const hold = paused(edition, scope.courseId) || (edition.closure && !correction ? 'Édition clôturée' : '');
  const history = edition.departures?.filter(item => scopeMatches(scope, item) && item.waveId === scope.waveId) ?? [];
  return <>
    {latest && <p>{latest.state === 'Parti' ? 'Départ enregistré' : 'Check-in ouvert'} · {latest.time} · {latest.present} / {latest.total} présents</p>}
    {hold ? <p>{hold}</p> : <WireButton icon={correction ? Pencil : Flag} primary={!correction}
      label={action + ' · ' + label} onClick={() => setEditing(true)} />}
    {history.length > 0 && <details><summary>Historique des départs</summary>
      {history.map((item, index) => <p key={index}>{item.recorded} · {item.state} à {item.time} · {item.present} / {item.total} {item.note}</p>)}
    </details>}
    {editing && <EditForm title={action} close={() => setEditing(false)} saveLabel={latest ? correction ? 'Corriger le départ' : 'Simuler le départ' : action}
      steps={[{ title: 'Horaire et effectifs', review: [['Départ', label], ['Présences', present + ' / ' + people.length]], fields: <>
        <strong>{label} · {present} / {people.length} présents</strong>
        <label>Heure<input type="time" name="time" required defaultValue={correction ? latest.time :
          new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Algiers' })} /></label>
        <label>{correction ? 'Motif de correction' : 'Note'}<textarea name="note" required={correction} rows={3} /></label>
      </> }]} onSave={fields => {
        const entry: Departure = { ...scope, time: textField(fields, 'time'), recorded: new Date().toLocaleString('fr-FR'),
          state: latest ? 'Parti' : 'Ouvert', present, total: people.length, note: textField(fields, 'note') };
        update(current => ({ ...current, departures: [entry, ...(current.departures ?? [])] }));
        setEditing(false);
      }} />}
  </>;
}

export function IncidentLog({ edition, scope, update, eventId }: WorkspaceProps & { eventId: string }) {
  const [adding, setAdding] = useState(false);
  const [resolving, resolve] = useState<Incident>();
  const list = edition.incidents?.filter(item => scopeMatches(scope, item)) ?? [];
  const people = edition.participants.filter(item => scopeMatches(scope, item) && isEnrolled(item));
  function record(item: Incident) {
    const entry = { id: crypto.randomUUID(), label: item.kind, detail: (item.resolved || item.recorded) + ' · ' + (item.resolution || item.note) };
    update(current => ({ ...current, incidents: [item, ...(current.incidents ?? []).filter(old => old.id !== item.id)],
      participants: current.participants.map(person => person.id === item.participantId ?
        { ...person, history: [entry, ...(person.history ?? [])] } : person) }));
    setAdding(false);
    resolve(undefined);
  }
  return <Section title={'Incidents ouverts · ' + list.filter(item => !item.resolved).length}
    action={<AddAction label="Signaler un incident" action={() => setAdding(true)} />}>
    {list.map(item => {
      const person = edition.participants.find(candidate => candidate.id === item.participantId);
      return <article key={item.id}>
        <strong>{item.kind} · {item.recorded}</strong>
        {person && <a className="wire-link" href={participantLink(eventId, person)}>{participantName(person)}</a>}
        <p>{item.note}</p>
        {item.resolved ? <p>Résolu · {item.resolved} · {item.resolution}</p> :
          <WireButton icon={Check} label={'Résoudre · ' + item.kind} onClick={() => resolve(item)} />}
      </article>;
    })}
    {adding && <EditForm title="Signaler un incident" close={() => setAdding(false)} steps={[
      { title: 'Signalement', fields: <>
        <Choice name="kind" label="Type" options={['Incident de parcours', 'Refus de check-in', 'Matériel', 'Chronométrage', 'Autre']} />
        <label>Participant<select name="participant"><option value="">Tout le départ</option>
          {people.map(person => <option value={person.id} key={person.id}>{participantName(person)} · #{person.bib}</option>)}
        </select></label>
        <label>Observations<textarea name="note" rows={4} required /></label>
      </> },
    ]} onSave={fields => {
      const participantId = textField(fields, 'participant');
      record({ ...scope, waveId: people.find(person => person.id === participantId)?.waveId || scope.waveId,
        participantId, kind: textField(fields, 'kind'), note: textField(fields, 'note'), id: crypto.randomUUID(), recorded: new Date().toLocaleString('fr-FR') });
    }} />}
    {resolving && <EditForm title="Résoudre l’incident" close={() => resolve(undefined)} steps={[
      { title: resolving.kind, fields: <><p>{resolving.note}</p><label>Suite donnée<textarea name="note" rows={3} required /></label></> },
    ]} onSave={fields => record({ ...resolving, resolution: textField(fields, 'note'), resolved: new Date().toLocaleString('fr-FR') })} />}
  </Section>;
}
