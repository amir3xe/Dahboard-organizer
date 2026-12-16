import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

import { Checks, values } from './wireframe-collection';
import { wireframeLink, type WireEdition, type ChangeWireEdition } from './wireframe-data';
import { EditForm, textField } from './wireframe-forms';
import { decision } from './wireframe-lifecycle';
import { resultsReview } from './wireframe-results';
import { Section, WireButton } from './wireframe-ui';

type CopyProps = { edition: WireEdition; duplicate: (source: WireEdition) => void };

export function CopySettings({ edition, duplicate }: CopyProps) {
  const [editing, setEditing] = useState(false);
  const choices = [
    { id: 'rules', name: 'Conditions de participation' },
    { id: 'prices', name: 'Tarifs et capacités' },
    { id: 'packs', name: 'Matériel et packs' },
    { id: 'rewards', name: 'Récompenses' },
  ];
  return <>
    <WireButton icon={Copy} label="Dupliquer l’événement" onClick={() => setEditing(true)} />
    {editing && <EditForm title="Édition suivante" close={() => setEditing(false)} saveLabel="Préparer l’édition suivante" steps={[
      { title: 'Réglages à reprendre', fields: <>
        <p>Les courses, parcours, SAS et catégories seront repris.</p>
        <Checks choices={choices} name="include" selected={choices.map(item => item.id)} />
        <p>Les dates, inscriptions, transactions, résultats et attributions restent dans cette édition.</p>
      </> },
    ]} onSave={fields => {
      const include = values(fields, 'include');
      const prices = include.includes('prices');
      const rules = include.includes('rules');
      const packs = include.includes('packs');
      setEditing(false);
      duplicate({ ...edition, courses: edition.courses.map(course => ({
        ...course, price: prices ? course.price : '', capacity: prices ? course.capacity : '', access: rules ? course.access : undefined,
        waves: course.waves.map(wave => ({ ...wave, capacity: prices ? wave.capacity : '', price: prices ? wave.price : undefined, access: rules ? wave.access : undefined })),
      })), rewards: include.includes('rewards') ? edition.rewards : [], conditions: rules ? edition.conditions : [],
        access: rules ? edition.access : undefined, price: prices ? edition.price : undefined, capacity: prices ? edition.capacity : undefined,
        rates: prices ? edition.rates : [], supplies: packs ? edition.supplies : [], packs: packs ? edition.packs : [] });
    }} />}
  </>;
}

export function Closure({ edition, eventId, update, duplicate }: CopyProps & { eventId: string; update: ChangeWireEdition }) {
  const [editing, setEditing] = useState(false);
  const courses = edition.courses.map(course => ({
    course, ...resultsReview(edition, course), cancelled: decision(edition, course.id)?.phase === 'Annulation',
    incidents: edition.incidents?.filter(item => item.courseId === course.id && !item.resolved).length ?? 0,
  }));
  const refunds = edition.transactions.filter(entry => entry.refundOf && entry.state === 'En attente').length;
  const drafts = edition.campaigns.filter(item => !item.delivery).length;
  const pending = courses.reduce((sum, item) => sum + Number(!item.cancelled && !item.current) + item.review.length + item.incidents, refunds + drafts);
  const closed = edition.closure;
  const action = closed ? 'Réexaminer la clôture' : 'Clôturer l’édition';
  return <>
    <Section title="Bilan de l’édition" action={<WireButton icon={Check} label={action} onClick={() => setEditing(true)} />}>
      {closed && <p>Clôturée le {closed.recorded} · {closed.pending} point(s) en suspens à la clôture · {closed.note}</p>}
      <strong>À traiter · {pending}</strong>
      <div className="wire-actions">
        <a className="wire-link" href={wireframeLink(eventId, 'finances', undefined, 'remboursements')}>Remboursements en attente · {refunds}</a>
        <a className="wire-link" href={wireframeLink(eventId, 'communication')}>Brouillons · {drafts}</a>
      </div>
      {courses.map(({ course, status, cancelled, incidents, review }) => {
        const link = (target: string) => wireframeLink(eventId, 'terrain', { courseId: course.id, waveId: '' }, target);
        return <div className="wire-closing-row" key={course.id}><strong>{course.name}</strong>
          <a className="wire-link" aria-label={'Résultats · ' + course.name + ' · ' + status} href={link('Résultats')}>{cancelled ? 'Annulée' : status}</a>
          <a className="wire-link" aria-label={course.name + ' · Incidents ouverts · ' + incidents} href={link('Incidents')}>Incidents ouverts · {incidents}</a>
          <a className="wire-link" aria-label={course.name + ' · Lots à revoir · ' + review.length} href={link('Attributions')}>Lots à revoir · {review.length}</a>
        </div>;
      })}
    </Section>
    <Section title="Édition suivante" action={<CopySettings edition={edition} duplicate={duplicate} />}>
      <p>{courses.length} course(s) · {edition.rewards.length} récompense(s)</p>
    </Section>
    {editing && <EditForm title={action} close={() => setEditing(false)} saveLabel={action} steps={[
      { title: 'Opérations ouvertes', review: [['À traiter', String(pending)]], fields: <>
        {courses.map(item => <p key={item.course.id}>{item.course.name} · {item.cancelled ? 'Annulée' : item.status} · {item.incidents} incident(s) · {item.review.length} lot(s) à revoir</p>)}
        <p>{refunds} remboursement(s) en attente · {drafts} brouillon(s)</p>
      </> },
      { title: 'Bilan', fields: <>
        <label>Note de clôture<textarea name="note" rows={3} defaultValue={closed?.note} /></label>
        {pending > 0 && <label><input type="checkbox" name="ack" required /> Conserver les {pending} point(s) à traiter après la clôture</label>}
      </> },
    ]} onSave={fields => {
      if (pending && !fields.has('ack')) throw Error('Confirmez les points restant à traiter.');
      const closure = { pending, note: textField(fields, 'note'), recorded: new Date().toLocaleString('fr-FR') };
      update(current => ({ ...current, closure, phase: 'Clôture' }));
      setEditing(false);
    }} />}
  </>;
}
