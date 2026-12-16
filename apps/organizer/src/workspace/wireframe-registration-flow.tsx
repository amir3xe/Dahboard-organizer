import { useState } from 'react';
import { ArrowUpRight, Ban, Check, Repeat2, UserRound } from 'lucide-react';

import { Checks, FieldPair, scopeTitle, values, type WorkspaceProps } from './wireframe-collection';
import {
  applied, enrollmentStatus, isEnrolled, participantName, recordDecision, scopeMatches, upsertById, wireframeLink,
  type WireEdition, type WireGroup, type WireParticipant, type WireScope,
} from './wireframe-data';
import { ConfirmRemoval, EditForm, ScopeFields, textField as field } from './wireframe-forms';
import { AddAction, RowActions, Section, WireButton, useItemEditor } from './wireframe-ui';

export function participantLink(eventId: string, participant: WireParticipant, view = 'inscriptions') {
  const scope = view === 'finances' ? undefined : participant;
  return wireframeLink(eventId, view, scope) + '&cible=' + encodeURIComponent(participant.id);
}

export function EnrollmentGroups({ edition, scope, update, eventId }: WorkspaceProps & { eventId: string }) {
  const editor = useItemEditor<WireGroup>();
  const original = editor.dialog?.item;
  const groups = edition.groups.filter(group => !scope.courseId || edition.participants.some(person =>
    person.groupId === group.id && scopeMatches(scope, person)));
  return <Section title="Inscriptions collectives" action={<AddAction label="Créer un groupe" action={editor.add} />}>
    {groups.length ? <ul className="core-list">{groups.map(group => {
      const members = edition.participants.filter(person => person.groupId === group.id && scopeMatches(scope, person));
      return <li key={group.id}>
        <div>
          <strong>{group.name}</strong>
          <span className="core-summary">{group.contact || 'Contact à renseigner'} · {members.filter(isEnrolled).length} inscription(s) active(s)</span>
          <details className="wire-details"><summary>{members.length} membre(s) dans la sélection</summary>
            <ul>{members.map(person => <li key={person.id}><a href={participantLink(eventId, person)}>{participantName(person)}</a>
              {' · '}{enrollmentStatus(person)}</li>)}</ul>
          </details>
        </div>
        <RowActions name={group.name} edit={() => editor.edit(group)} remove={() => editor.remove(group)} />
      </li>;
    })}</ul> : <p className="core-empty">Aucun groupe dans ce périmètre.</p>}
    {editor.dialog?.action === 'edit' && <GroupForm edition={edition} scope={scope} original={original} close={editor.close}
      save={(group, selected, names, target) => {
        const newMembers: WireParticipant[] = names.map(name => ({
          ...target, id: crypto.randomUUID(), name, groupId: group.id, bib: '', dossier: 'À vérifier',
          pickedUp: false, checkedIn: false,
        }));
        update(current => ({
          ...current, groups: upsertById(current.groups, group),
          participants: [...current.participants.map(person => {
            if (selected.includes(person.id) && !person.groupId && isEnrolled(person)) return { ...person, groupId: group.id };
            if (person.groupId === group.id && !selected.includes(person.id)) return { ...person, groupId: undefined };
            return person;
          }), ...newMembers],
        }));
        editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && original && <ConfirmRemoval title="Supprimer le groupe" name={original.name}
      detail="Les inscriptions individuelles seront conservées dans le registre." close={editor.close} remove={() => {
        update(current => ({ ...current, groups: current.groups.filter(group => group.id !== original.id),
          participants: current.participants.map(person => person.groupId === original.id ? { ...person, groupId: undefined } : person),
        }));
        editor.close();
      }} />}
  </Section>;
}

function GroupForm({ edition, scope, original, close, save }: {
  edition: WireEdition; scope: WireScope; original?: WireGroup; close: () => void;
  save: (group: WireGroup, selected: string[], names: string[], target: WireScope) => void;
}) {
  const [target, setTarget] = useState(scope);
  const people = edition.participants.filter(person => (original && person.groupId === original.id)
    || (!person.groupId && isEnrolled(person) && scopeMatches(scope, person)));
  return <EditForm title={original ? 'Modifier le groupe' : 'Créer un groupe'} close={close} steps={[
    { title: 'Groupe', fields: <>
      <label>Nom du groupe<input name="name" defaultValue={original?.name} /></label>
      <FieldPair><label>Contact référent<input name="contact" defaultValue={original?.contact} /></label>
        <label>E-mail<input name="email" type="email" defaultValue={original?.email} /></label></FieldPair>
    </> },
    { title: 'Inscriptions existantes', fields: people.length
      ? <Checks name="members" choices={people.map(person => ({ id: person.id, name: participantName(person) }))}
        selected={people.filter(person => original && person.groupId === original.id).map(person => person.id)} />
      : <p className="wire-muted">Aucune inscription à rattacher dans ce périmètre.</p> },
    { title: 'Nouveaux participants', fields: <>
      <ScopeFields courses={edition.courses} scope={target} change={setTarget} />
      <label>Noms des nouveaux participants<textarea name="names" rows={5} placeholder="Un nom par ligne" /></label>
    </> },
  ]} onSave={fields => {
    const name = field(fields, 'name');
    if (!name) throw Error('Renseignez le nom du groupe.');
    save({ id: original?.id ?? crypto.randomUUID(), name, contact: field(fields, 'contact'), email: field(fields, 'email') },
      values(fields, 'members'), field(fields, 'names').split(/\r?\n/).map(line => line.trim()).filter(Boolean), target);
  }} />;
}

export type EnrollmentAction = 'Changer de course ou de SAS' | 'Transférer à un autre participant' | 'Annuler l’inscription' | 'Confirmer une place';

const enrollmentIcons = {
  'Changer de course ou de SAS': Repeat2,
  'Transférer à un autre participant': UserRound,
  'Annuler l’inscription': Ban,
  'Confirmer une place': Check,
};

export function EnrollmentActions({ participant, open }: { participant: WireParticipant; open: (action: EnrollmentAction) => void }) {
  const state = enrollmentStatus(participant);
  const actions: EnrollmentAction[] = state === 'Inscrite'
    ? ['Changer de course ou de SAS', 'Transférer à un autre participant', 'Annuler l’inscription']
    : state === 'En liste d’attente' ? ['Confirmer une place', 'Changer de course ou de SAS', 'Annuler l’inscription'] : [];
  return actions.length ? <div className="wire-actions enrollment-actions" role="group" aria-label="Actions sur l’inscription">
    {actions.map(action => <WireButton key={action} icon={enrollmentIcons[action]} label={action} onClick={() => open(action)} />)}
  </div> : null;
}

export function EnrollmentActionForm({ action, edition, participant, close, save, suggested }: {
  suggested?: WireScope;
  action: EnrollmentAction; edition: WireEdition; participant: WireParticipant; close: () => void;
  save: (participant: WireParticipant, detachResults: boolean) => void;
}) {
  const moving = action === 'Changer de course ou de SAS';
  const transferring = action === 'Transférer à un autre participant';
  const cancelling = action === 'Annuler l’inscription';
  const [target, setTarget] = useState<WireScope>(suggested ?? participant);
  const rules = applied(edition.conditions, target).filter(rule => !rule.disabled);
  const rates = applied(edition.rates, target);
  const course = edition.courses.find(item => item.id === target.courseId);
  const packs = edition.packs.filter(pack => scopeMatches(pack, target));
  const pickups = edition.pickups.filter(slot => scopeMatches(slot, target));
  const rewards = edition.rewards.filter(reward => reward.scopes.some(scope => scopeMatches(scope, target) &&
    (!scope.category || scope.category === (moving && target.courseId !== participant.courseId ? undefined : participant.category))));
  const before = scopeTitle(edition, participant);
  const after = scopeTitle(edition, target);
  const impacts = cancelling ? [
    ['Inscription', 'Retirée de la liste active'],
    ['Paiement', 'Ouvrir le dossier financier pour traiter un éventuel remboursement'],
  ] : [
    ['Conditions', rules.map(rule => rule.name).join(' · ') || 'Aucune condition configurée'],
    ['Tarifs', rates.map(rate => [rate.name, rate.amount, rate.currency].filter(Boolean).join(' ')).join(' · ')
      || course?.waves.find(wave => wave.id === target.waveId)?.price || course?.price || edition.price || 'Aucun tarif configuré'],
    ['Dossier', transferring ? 'Justificatifs à fournir pour le nouveau participant' : 'Dossier à vérifier pour ce départ'],
    ['Dossard et présence', 'Attribution, remise et présence à vérifier'],
    ['Retrait', [...packs.map(pack => pack.name), ...pickups.map(slot => slot.desk)].filter(Boolean).join(' · ') || 'Aucun pack ou créneau configuré'],
    ['Récompenses', rewards.map(reward => reward.name).join(' · ') || 'Aucune récompense ciblée'],
    ['Paiement', 'Transactions conservées dans Finances. Tout écart est à traiter dans le dossier financier.'],
  ];
  return <EditForm title={action} close={close} steps={[
    { title: moving ? 'Nouveau départ' : transferring ? 'Nouveau participant' : 'Inscription', fields: <>
      <p><strong>{participantName(participant)}</strong> · {before}</p>
      {moving && <ScopeFields departure courses={edition.courses} scope={target} change={setTarget} />}
      {transferring && <>
        <label>Nom du nouveau participant<input name="name" /></label>
        <FieldPair><label>E-mail<input name="email" type="email" /></label><label>Téléphone<input name="phone" /></label></FieldPair>
      </>}
      <label>Motif ou note<textarea name="note" rows={3} /></label>
    </> },
    { title: 'Impacts', review: impacts.map(([label, value]) => [label, value] as const), fields: <dl className="wire-detail-list">
      {impacts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl> },
  ]} onSave={fields => {
    const name = field(fields, 'name');
    if (transferring && !name) throw Error('Renseignez le nom du nouveau participant.');
    if (!cancelling && !target.courseId) throw Error('Sélectionnez une course.');
    if (!cancelling && edition.changes?.some(item => item.phase === 'Annulation' && (!item.courseId || item.courseId === target.courseId))) throw Error('Cette course a été annulée.');
    const courseChanged = moving && target.courseId !== participant.courseId;
    if (moving && !courseChanged && target.waveId === participant.waveId) throw Error('Sélectionnez un départ différent.');
    const next: WireParticipant = {
      ...participant, courseId: target.courseId, waveId: target.waveId,
      enrollment: cancelling ? 'Annulée' : moving ? enrollmentStatus(participant) : 'Inscrite',
      dossier: cancelling ? participant.dossier : 'À vérifier',
      bib: cancelling ? participant.bib : '', pickedUp: cancelling && participant.pickedUp, checkedIn: false,
      category: transferring || courseChanged ? undefined : participant.category,
      invitationId: transferring || moving ? undefined : participant.invitationId,
      history: recordDecision(participant, action, [
        moving ? before + ' → ' + after : transferring ? participantName(participant) + ' → ' + name : before,
        field(fields, 'note'),
      ].filter(Boolean).join(' · ')),
    };
    if (transferring) {
      Object.assign(next, { name, email: field(fields, 'email'), phone: field(fields, 'phone'),
        evidence: [], emergency: '', size: '' });
    }
    save(next, courseChanged || transferring);
  }} />;
}

export function FinanceLink({ eventId, participant }: { eventId: string; participant: WireParticipant }) {
  return <a className="wire-link" href={participantLink(eventId, participant, 'finances')}>
    Dossier financier <ArrowUpRight size={16} aria-hidden="true" />
  </a>;
}
