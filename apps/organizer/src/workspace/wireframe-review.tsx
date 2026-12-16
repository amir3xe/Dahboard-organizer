import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Maximize2, Repeat2 } from 'lucide-react';
import { Panel } from './dialog';
import { departureDetails } from './wireframe-admission';
import { scopeTitle, type WorkspaceProps } from './wireframe-collection';
import { participantEvidence, participantName, paymentStatus, recordDecision, upsertById,
  type Evidence, type WireEdition, type WireParticipant, type WireScope, type WireWave } from './wireframe-data';
import { EditForm } from './wireframe-forms';
import { WireButton } from './wireframe-ui';

function Proof({ item, person }: { item: Evidence; person: WireParticipant }) {
  const file = item.document;
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!file) return;
    const address = URL.createObjectURL(file);
    setUrl(address);
    return () => URL.revokeObjectURL(address);
  }, [file]);
  if (file && url) {
    return file.type === 'application/pdf' ? <iframe src={url} title={item.name} /> :
      <Image src={url} width={1200} height={900} unoptimized alt={item.name} />;
  }
  if (item.file === 'Résultat · 10 km' && item.chrono) {
    return <article className="result-slip">
      <small>EXTRAIT DE CLASSEMENT · DÉMONSTRATION</small>
      <h3>{item.file}</h3>
      <p>{participantName(person)}</p>
      <strong>{item.chrono}</strong>
      <span>Temps officiel</span>
    </article>;
  }
  return <p>{item.file || 'Pièce à fournir'}</p>;
}

export function ProofPreview({ item, person, compact = false }: { item: Evidence; person: WireParticipant; compact?: boolean }) {
  const [full, setFull] = useState(false);
  const [zoom, setZoom] = useState(false);
  return <div className="proof-view">
    {!compact && <Proof item={item} person={person} />}
    {item.file && <WireButton icon={Maximize2} label={'Agrandir · ' + item.name} onClick={() => setFull(true)} />}
    {full && <Panel title={item.name + ' · ' + participantName(person)} fullScreen close={() => setFull(false)}>
      <div className="proof-screen">
        <button type="button" onClick={() => setZoom(!zoom)} aria-pressed={zoom}>{zoom ? '100 %' : '150 %'}</button>
        <div className="proof-viewport"><div className="proof-view" data-zoom={zoom}><Proof item={item} person={person} /></div></div>
      </div>
    </Panel>}
  </div>;
}

function inRange(wave: WireWave, time: string) {
  return (!wave.minTime || time >= wave.minTime) && (!wave.maxTime || time <= wave.maxTime);
}

export function WaveSuggestion({ edition, person, move }: {
  edition: WireEdition; person: WireParticipant; move: (scope: WireScope) => void;
}) {
  const waves = edition.courses.find(item => item.id === person.courseId)?.waves ?? [];
  const current = waves.find(wave => wave.id === person.waveId);
  const chrono = participantEvidence(edition, person).items.find(item => item.chrono && item.decision !== 'Refusée')?.chrono;
  if (!chrono || (current && inRange(current, chrono))) return null;
  const wave = waves.find(item => (item.minTime || item.maxTime) && inRange(item, chrono));
  if (!wave) return null;
  const target = { courseId: person.courseId, waveId: wave.id };
  const info = departureDetails(edition, target);
  return <div className="case-suggestion">
    <div><strong>{chrono} · {wave.name} suggéré</strong>
      <p>{current ? current.name + ' · hors plage' : 'Sans SAS'} → {wave.name} · {wave.minTime || '00:00:00'} – {wave.maxTime || 'sans limite'}</p>
      <span>{info.access} · {info.tariff} · {info.counts.free === 0 ? 'Complet' : info.state}</span>
    </div>
    <WireButton icon={Repeat2} label={'Examiner le changement vers ' + wave.name}
      disabled={!info.counts.free || info.access !== 'Public' || !!edition.closure || info.state === 'Annulées'}
      onClick={() => move(target)} />
  </div>;
}

export function RapidReview({ edition, update, ids, close }: Pick<WorkspaceProps, 'edition' | 'update'> & {
  ids: string[]; close: (result?: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  const person = edition.participants.find(item => item.id === ids[index]);
  if (!person) return null;
  return <CaseReview key={person.id} person={person} edition={edition} position={index + 1} total={ids.length}
    close={() => close()} save={changed => {
      const total = count + Number(changed.dossier === 'Confirmé');
      update(current => ({ ...current, participants: upsertById(current.participants, changed) }));
      if (index === ids.length - 1) close(total + ' confirmé(s) · ' + (ids.length - total) + ' à revoir');
      else { setIndex(index + 1); setCount(total); }
    }} />;
}

function CaseReview({ edition, person, position, total, close, save }: {
  edition: WireEdition; person: WireParticipant; position: number; total: number; close: () => void; save: (person: WireParticipant) => void;
}) {
  const { items, required } = participantEvidence(edition, person);
  const [selected, select] = useState(items.find(item => item.decision !== 'Validée')?.id ?? items[0]?.id);
  const [draft, setDraft] = useState(items);
  const item = draft.find(entry => entry.id === selected);
  const [decision, decide] = useState('');
  const pending = draft.some(entry => (required.some(rule => rule.id === entry.id) && entry.decision !== 'Validée') || entry.decision === 'Refusée');
  const confirm = !pending && decision === 'Confirmer';
  const missingReason = draft.some(entry => entry.decision === 'Refusée' && !entry.note.trim());
  const change = (fields: Partial<Evidence>) => setDraft(draft.map(entry => entry.id === selected ? { ...entry, ...fields } : entry));
  return <EditForm title={'Vérification rapide · ' + position + ' / ' + total} close={close}
    saveLabel={position === total ? 'Terminer la vérification' : 'Enregistrer et passer au suivant'}
    previewLabel="Pièce sélectionnée" preview={<div className="case-preview">
      <div><strong>{participantName(person)} · {scopeTitle(edition, person)}</strong>
        <p>Paiement · {paymentStatus(edition, person) || 'Non renseigné'}</p></div>
      {item && <ProofPreview key={item.id} item={item} person={person} />}
    </div>} steps={[{ title: 'Décision', problem: missingReason ? 'Précisez le motif de chaque refus.' : undefined, fields: <>
      <strong>{participantName(person)} · {person.bib ? '#' + person.bib : 'Sans numéro'}</strong>
      {item ? <>
        <label>Justificatif<select value={selected} onChange={event => select(event.target.value)}>
          {draft.map(entry => <option key={entry.id} value={entry.id}>{entry.name} · {entry.decision}</option>)}
        </select></label>
        <label>État de la pièce<select value={item.decision} onChange={event => change({ decision: event.target.value })}>
          <option>À fournir</option><option>À vérifier</option><option disabled={!item.file}>Validée</option><option>Refusée</option>
        </select></label>
        <label>Motif ou commentaire<textarea rows={2} value={item.note} onChange={event => change({ note: event.target.value })} /></label>
      </> : <p>Aucune pièce requise</p>}
      <label>Décision du dossier<select required value={pending ? 'À revoir' : decision} onChange={event => decide(event.target.value)}>
        <option value="">Choisir la décision</option><option disabled={pending}>Confirmer</option><option>À revoir</option>
      </select></label>
      {pending && <p className="core-notice">Pièce en attente ou refusée. Le dossier restera à vérifier.</p>}
    </> }]} onSave={() => {
      const evidence = draft.reduce((all, entry) => upsertById(all, entry), person.evidence ?? []);
      const detail = draft.map(entry => [entry.name, entry.decision, entry.note].filter(Boolean).join(' · ')).join(' / ');
      save({ ...person, evidence, dossier: confirm ? 'Confirmé' : 'À vérifier',
        history: recordDecision(person, confirm ? 'Dossier confirmé' : 'Dossier à revoir', detail || 'Vérification rapide') });
    }} />;
}
