import { Settings2 } from 'lucide-react';
import { useState } from 'react';

import { editionDate } from './model';
import { useScope } from './scope';
import { todayInAlgeria } from './event-timing';
import { departureDetails } from './wireframe-admission';
import { CalendarSignal } from './wireframe-calendar';
import { MessagePreview } from './wireframe-communication';
import { enrollmentStatus, isEnrolled, scopeMatches, wireframeLink, type ChangeWireEdition, type EditionChange, type WireCampaign, type WireEdition } from './wireframe-data';
import { money } from './wireframe-financial-totals';
import { EditForm } from './wireframe-forms';
import { announcement, applyDecision, changeLabel, closing, decision, impacts, opening, transfer } from './wireframe-lifecycle';
import { Section, WireButton } from './wireframe-ui';

type Props = { edition: WireEdition; update: ChangeWireEdition; courseId?: string; waveId?: string };
const dateLabel = (day: string) => day ? editionDate(day) : 'Date à confirmer';

export function Decisions({ edition, update, courseId = '', waveId = '' }: Props) {
  const { data } = useScope();
  const [phase, setPhase] = useState('');
  const [editing, setEditing] = useState(false);
  const course = edition.courses.find(item => item.id === courseId);
  const latest = decision(edition, courseId);
  const choices = [...(course ? [] : [announcement]), opening, closing, 'Report', 'Annulation',
    ...(course && course.waves.length > 1 ? [transfer] : [])];
  const wave = course?.waves.find(item => item.id === waveId);
  const selected = wave ? transfer : choices.find(item => item === phase) ?? choices[0];
  const canManage = !edition.closure && latest?.phase !== 'Annulation';
  const canTransfer = canManage && choices.includes(transfer);
  const noEntries = wave && !edition.participants.some(person =>
    person.courseId === courseId && person.waveId === wave.id && enrollmentStatus(person) !== 'Annulée');
  const history = (edition.changes ?? []).filter(item => {
    if (wave) return item.courseId === courseId && (item.fromWaveId === wave.id || item.toWaveId === wave.id);
    return !courseId || !item.courseId || item.courseId === courseId;
  });
  if (wave && !canTransfer && !history.length) return null;
  const title = wave ? 'Réaffectation · ' + wave.name : course ? 'Gestion de la course' : 'Gestion de l’édition';
  return <Section title={title}
    action={wave ? canTransfer && <WireButton icon={Settings2} label={'Préparer · ' + transfer} disabled={noEntries} onClick={() => setEditing(true)} />
      : latest && <span className="wire-status">{latest.phase}</span>}>
    {wave && canTransfer && <p className="wire-empty-note">
      {noEntries ? 'Aucune inscription à déplacer.' : 'Déplacer les inscriptions de ce SAS vers un autre départ.'}
    </p>}
    {!wave && canManage && <div className="wire-lifecycle">
      <label>Décision<select value={selected} onChange={event => setPhase(event.target.value)}>
        {choices.map(value => <option key={value}>{value}</option>)}
      </select></label>
      <WireButton icon={Settings2} label={'Préparer · ' + selected} onClick={() => setEditing(true)} />
    </div>}
    {history.map((item, index) => {
      const scope = { courseId: item.courseId, waveId: '' };
      return <details key={item.id} open={index === 0}>
        <summary>{changeLabel(item)}</summary>
        <p>{item.recorded} · {item.detail}</p>
        {item.reason && <p>{item.reason}</p>}
        <div className="wire-actions">
          {edition.campaigns.some(campaign => campaign.id === item.id) &&
            <a className="wire-link" href={wireframeLink(data.id, 'communication', scope, item.id)}>Message · {item.recipients.length} destinataire(s)</a>}
          {!!item.refundCount && <a className="wire-link" href={wireframeLink(data.id, 'finances', scope, 'remboursements')}>Remboursements · {item.refundCount}</a>}
          {item.toWaveId && course?.waves.some(entry => entry.id === item.toWaveId) &&
            <a className="wire-link" href={wireframeLink(data.id, 'inscriptions', { ...scope, waveId: item.toWaveId })}>Inscrits du SAS d’accueil</a>}
          {item.phase !== transfer && <a className="wire-link" href={wireframeLink(data.id, 'publication', scope)}>Page publique</a>}
          <a className="wire-link" href={wireframeLink(data.id, 'accueil', scope, 'pilotage')}>Pilotage</a>
        </div>
      </details>;
    })}
    {editing && <DecisionForm edition={edition} courseId={courseId} waveId={wave?.id} phase={selected} update={update} close={() => setEditing(false)} />}
  </Section>;
}

function DecisionForm({ edition, courseId = '', waveId, phase, update, close }: Props & { phase: string; close: () => void }) {
  const { data } = useScope();
  const calendar = data.edition;
  const course = edition.courses.find(item => item.id === courseId);
  const waves = course?.waves ?? [];
  const moving = phase === transfer;
  const report = phase === 'Report' || phase === announcement;
  const cancel = phase === 'Annulation';
  const before = (course ? course.start.slice(0, 10) : calendar.day) || '';
  const [after, setDate] = useState(phase === opening ? todayInAlgeria() : phase === announcement ? before : '');
  const [moveSlots, setMoveSlots] = useState(true);
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState<string>();
  const [source, setSource] = useState(waveId ?? waves[0]?.id ?? '');
  const [destination, setDestination] = useState(waves.find(item => item.id !== source)?.id ?? '');
  const target = waves.find(item => item.id === destination);
  const plan = impacts(edition, courseId, source, phase);
  const arrival = { courseId, waveId: destination };
  const received = moving && target ? departureDetails(edition, arrival, calendar.registrationDay) : undefined;
  const free = received?.counts.free ?? 0;
  const tooMany = moving && plan.people.filter(isEnrolled).length > free;
  const label = course?.name || calendar.name;
  const detail = moving ? waves.find(item => item.id === source)?.name + ' → ' + target?.name :
    report ? dateLabel(before) + ' → ' + dateLabel(after) + (after && moveSlots ? ' · Créneaux décalés' : ' · Créneaux à revoir') :
    cancel ? 'Inscriptions annulées · ' + plan.refunds.length + ' remboursement(s) en attente' :
    phase === opening ? dateLabel(after) : 'Inscriptions fermées';
  const campaign: WireCampaign = {
    id: '', courseId, waveId: '', name: phase + ' · ' + label, category: '', audience: 'Toutes les inscriptions',
    channels: ['E-mail', 'Application'], recipients: plan.recipients,
    body: message ?? (report ? 'Nouvelle date · ' + dateLabel(after) : cancel ? 'Annulation · ' + label : detail),
  };
  return <EditForm title={phase} close={close} saveLabel="Confirmer la simulation" previewLabel="Aperçu de la décision"
    preview={<><strong>{label}</strong><p>{detail}</p><MessagePreview campaign={campaign} /></>}
    steps={[
      { title: moving ? 'SAS' : report || phase === opening ? 'Calendrier' : 'Décision', fields: <>
        <p>{label}</p>
        {report && <p>Date actuelle · {dateLabel(before)}</p>}
        {(report || phase === opening) && <label>{phase === opening ? 'Ouverture' : 'Nouvelle date'}
          <input type="date" value={after} onChange={event => setDate(event.target.value)} />
        </label>}
        {report && <>
          {!after && <p>Date à confirmer · Inscriptions suspendues en cas de report</p>}
          <CalendarSignal schedule={{ day: after, eventSize: calendar.eventSize }} />
          {after && <label>Créneaux<select value={moveSlots ? 'move' : 'keep'} onChange={event => setMoveSlots(event.target.value === 'move')}>
            <option value="move">Décaler les retraits, le check-in et la fin des inscriptions</option>
            <option value="keep">Conserver les créneaux</option>
          </select></label>}
        </>}
        {moving && <>
          <label>SAS d’origine<select value={source} disabled={!!waveId} onChange={event => {
            setSource(event.target.value);
            if (destination === event.target.value) setDestination(source);
          }}>{waves.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label>SAS d’accueil<select value={destination} onChange={event => setDestination(event.target.value)}>
            {waves.filter(item => item.id !== source).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select></label>
          <p>{Number.isFinite(free) ? free + ' place(s) disponible(s)' : 'Capacité à préciser'} · {received?.access}</p>
          {!plan.people.length && <p role="alert">Aucune inscription à déplacer dans ce SAS.</p>}
          {tooMany && <p role="alert">Capacité insuffisante</p>}
        </>}
        <label>Motif interne{cancel && ' (obligatoire)'}<textarea required={cancel} rows={2} value={reason} onChange={event => setReason(event.target.value)} /></label>
      </> },
      { title: 'Impacts', fields: <>
        <strong>{plan.people.length} {plan.people.length === 1 ? 'dossier' : 'dossiers'}
          {!moving && ' · ' + plan.slots.length + ' créneau(x) de retrait'}</strong>
        {!moving && plan.courses.map(item => <p key={item.id}>{item.name} · {item.waves.map(wave => wave.name + ' ' + wave.time).join(' · ') || 'Départ unique'}</p>)}
        {!moving && plan.slots.map(item => <p key={item.id}>{item.desk} · {item.start} – {item.end}{course && !item.courseId && ' · Commun, inchangé'}</p>)}
        {cancel && <><strong>Remboursements par payeur</strong>
          {plan.refunds.map(entry => <p key={entry.id}>{entry.payer} · {money(entry.amount, entry.currency)}</p>)}
          {!plan.refunds.length && <p>Aucun paiement à rembourser</p>}</>}
        {received && <dl className="wire-detail-list">
          <div><dt>SAS d’accueil</dt><dd>{target?.name} · {target?.time || 'Heure à préciser'}</dd></div>
          <div><dt>Accès et tarif</dt><dd>{received.access} · {received.tariff}</dd></div>
          <div><dt>Conditions</dt><dd>{received.conditions.map(rule => rule.name).join(' · ') || 'Aucune condition'}</dd></div>
          <div><dt>Guichets d’origine</dt><dd>{plan.slots.map(slot => slot.desk).join(' · ') || 'À définir'}</dd></div>
          <div><dt>Guichets d’accueil</dt><dd>{edition.pickups.filter(slot => scopeMatches(arrival, slot, true))
            .map(slot => [slot.desk, slot.start, slot.end].filter(Boolean).join(' · ')).join(' / ') || 'À définir'}</dd></div>
          <div><dt>Présences à reconfirmer</dt><dd>{plan.people.filter(person => person.checkedIn).length}</dd></div>
        </dl>}
        {report && <p>Les départs conservent leurs horaires. Vérifiez les tarifs et les dates de publication.</p>}
      </> },
      { title: 'Communication', fields: <>
        <p>Brouillon · {plan.recipients.length} destinataire(s)</p>
        <label>Message<textarea rows={5} value={campaign.body} onChange={event => setMessage(event.target.value)} /></label>
        <p>{!moving && 'Avis dans l’aperçu public à republier. '}Aucun envoi automatique.</p>
      </> },
    ]} onSave={() => {
      if (phase === opening && !after) throw Error('Indiquez la date d’ouverture.');
      if (cancel && !reason.trim()) throw Error('Indiquez le motif de l’annulation.');
      if (moving && (tooMany || !target || !plan.people.length)) throw Error('Vérifiez les effectifs et la capacité du SAS.');
      const item: EditionChange = {
        id: crypto.randomUUID(), phase, courseId, label, detail, reason, before, after,
        ...(moving && { fromWaveId: source, toWaveId: destination }),
        starts: report ? Object.fromEntries(plan.courses.map(item => [item.id, item.start])) : undefined,
        recorded: new Date().toLocaleString('fr-FR'), recipients: plan.recipients, refundCount: plan.refunds.length,
      };
      update(current => applyDecision(current, calendar, item, campaign, source, destination, moveSlots));
      close();
    }} />;
}
