import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { Panel } from './dialog';
import { departureDetails, places } from './wireframe-admission';
import { scopeTitle, type WorkspaceProps } from './wireframe-collection';
import { allWireCourses, dossierStatus, isEnrolled, participantEvidence, participantName, recordDecision,
  wireframeLink, type WireParticipant, type WireScope } from './wireframe-data';
import { EditForm, ScopeFields, textField } from './wireframe-forms';
import { participantLink } from './wireframe-registration-flow';
import { WireButton } from './wireframe-ui';

export type Outcome = { name: string; reason: string; person?: WireParticipant };
export type Report = { title: string; rows: Outcome[]; destination?: string; link?: string };
export type BatchProps = WorkspaceProps & { eventId: string; close: () => void; finish: (report: Report) => void };

export function OutcomeList({ rows, eventId }: { rows: Outcome[]; eventId?: string }) {
  return <ul className="case-outcomes">{rows.map(({ name, person, reason }, index) =>
    <li key={index}>{eventId && person ? <a className="wire-link" href={participantLink(eventId, person)}>{name}</a> : <strong>{name}</strong>}
      <span>{reason || 'Retenu'}</span></li>)}</ul>;
}

export function BatchReport({ report, eventId, close }: { report: Report; eventId: string; close: () => void }) {
  return <Panel title="Bilan de l’opération" centered close={close}>
    <div className="wire-wizard">
      <div className="wire-wizard-content">
        <h3>{report.title}</h3>
        <OutcomeList rows={report.rows} eventId={eventId} />
      </div>
      <footer className="wire-wizard-actions">
        {report.link && <a className="wire-link" onClick={close} href={report.link}>{report.destination} <ArrowUpRight size={16} /></a>}
        <WireButton icon={Check} label="Fermer le bilan" onClick={close} primary />
      </footer>
    </div>
  </Panel>;
}

export function BatchAction({ edition, scope, update, eventId, people, close, finish }: BatchProps & { people: WireParticipant[] }) {
  const [moving, setMoving] = useState(false);
  const [target, setTarget] = useState<WireScope>(allWireCourses);
  const details = departureDetails(edition, target);
  const source = scopeTitle(edition, scope);
  const destination = scopeTitle(edition, target);
  const action = moving ? 'Changer de course' : 'Vérifier les dossiers';
  const seats = places(edition, { courseId: target.courseId, waveId: '' }).free;
  let incoming = 0;
  let accepted = 0;
  const rows = people.map(person => {
    function exception() {
      if (!isEnrolled(person)) return 'Inscription inactive';
      if (!moving) {
        if (dossierStatus(edition, person) === 'Confirmé') return 'Déjà confirmé';
        const pending = participantEvidence(edition, person).required.find(item => item.decision !== 'Validée');
        return pending ? pending.name + ' · ' + pending.decision : '';
      }
      if (person.courseId === target.courseId && person.waveId === target.waveId) return 'Déjà sur ce départ';
      if (person.pickedUp || person.checkedIn || edition.results.some(row => row.participantId === person.id)) return 'Passage enregistré · contrôle individuel';
      if (details.state === 'Annulées' || details.state === 'Suspendues' || edition.closure) return 'Départ indisponible';
      if (details.access !== 'Public') return 'Départ réservé · invitation requise';
      if (accepted >= details.counts.free || (target.courseId !== person.courseId && incoming >= seats)) return 'Quota atteint';
      if (target.courseId !== person.courseId) incoming++;
      return '';
    }
    const reason = exception();
    if (!reason) accepted++;
    return { person, name: participantName(person), reason };
  });
  const totals = accepted + ' retenu(s) · ' + (people.length - accepted) + ' écarté(s)';
  const impact = moving ? [details.tariff, details.proofs.map(rule => rule.name).join(', ') || 'Aucune pièce requise',
    Number.isFinite(details.counts.free) ? details.counts.free + ' place(s) disponible(s)' : 'Sans plafond'].join(' · ') : 'Seuls les dossiers complets seront confirmés.';
  return <EditForm title="Actions groupées" close={close} saveLabel="Appliquer à la sélection" steps={[
    { title: 'Sélection', review: [['Origine', source], ['Participants', String(people.length)]], fields: <>
      <strong>{source} · {people.length} sélectionné(s)</strong>
      <label>Action<select name="action" value={action} onChange={event => setMoving(event.target.value === 'Changer de course')}>
        <option>Vérifier les dossiers</option><option>Changer de course</option></select></label>
      {moving && <ScopeFields courses={edition.courses} scope={target} change={setTarget} departure />}
      <label>Note<textarea name="note" rows={2} /></label>
    </> },
    { title: 'Impacts', problem: !accepted ? 'Aucun dossier éligible. Modifiez la sélection ou l’action.' : undefined,
      review: [['Sélection', totals], ['Conséquences', impact]], fields: <>
        <strong>{moving ? destination + ' · ' : ''}{totals}</strong>
        <p>{impact}</p>
        {moving && <p className="core-notice">Dossier à revérifier, numéro libéré et invitation détachée. Les paiements restent dans le dossier financier. Vérifiez les écarts de tarif et le guichet.</p>}
        <OutcomeList rows={rows} />
      </> },
  ]} onSave={fields => {
    const changes = new Map<string, WireParticipant>();
    const result = rows.map(row => {
      if (row.reason) return row;
      const person = row.person;
      const note = [moving && scopeTitle(edition, person) + ' → ' + destination, moving && person.bib && 'Ancien nº ' + person.bib,
        textField(fields, 'note') || 'Traitement groupé'].filter(Boolean).join(' · ');
      const changed = { ...person, ...(moving ? { ...target, dossier: 'À vérifier', bib: '', invitationId: undefined,
        category: target.courseId === person.courseId ? person.category : undefined } : { dossier: 'Confirmé' }),
        history: recordDecision(person, moving ? 'Changement de départ' : 'Dossier confirmé', note) };
      changes.set(person.id, changed);
      return { ...row, person: changed, reason: moving ? destination + ' · À vérifier' : 'Confirmé' };
    });
    update(current => ({ ...current, participants: current.participants.map(person => changes.get(person.id) ?? person) }));
    finish({ title: action + ' · ' + totals, rows: result, link: wireframeLink(eventId, 'inscriptions', moving ? target : scope),
      destination: 'Registre · ' + (moving ? destination : source) });
  }} />;
}
