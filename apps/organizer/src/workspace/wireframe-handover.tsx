import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { scopeMatches, wireframeLink, type HandoverRecord, type WireScope } from './wireframe-data';
import { ProofPreview } from './wireframe-review';
import { stockAt, variants } from './wireframe-stock';
import { FieldPair } from './wireframe-collection';
import { dossierStatus, participantName, paymentStatus, recordDecision, upsertById,
  type ChangeWireEdition, type WireEdition, type WireParticipant, type WirePickup } from './wireframe-data';
import { EditForm, textField } from './wireframe-forms';
import { packItems, pickupPacks } from './wireframe-equipment';
import { participantLink } from './wireframe-registration-flow';

export function PickupLog({ edition, eventId, scope, personId }: {
  edition: WireEdition; eventId: string; scope: WireScope; personId?: string;
}) {
  const records = (edition.handovers ?? []).filter(record => personId ? record.personId === personId : scopeMatches(scope, record));
  if (!records.length) return personId ? null : <p>Aucune remise sur cette sélection.</p>;
  return <div className="pickup-log">
    <strong>Historique des retraits · {records.length}</strong>
    {records.map(record => {
      const person = edition.participants.find(item => item.id === record.personId);
      return <details className="wire-details" key={record.id}>
        <summary>{[record.cancelled ? 'Annulé' : 'Remis', '#' + record.bib, record.desk, record.date,
          record.proxy ? 'Mandataire · ' + record.recipient : record.name].join(' · ')}</summary>
        <dl className="wire-detail-list">
          <div><dt>Participant</dt><dd>{person && !personId ? <a className="wire-link" href={participantLink(eventId, person)}>{record.name}</a> : record.name}</dd></div>
          <div><dt>Retiré par</dt><dd>{record.recipient}</dd></div>
          <div><dt>Remis par</dt><dd>{record.operator}</dd></div>
          <div><dt>Justificatifs</dt><dd>{record.proof || '—'}</dd></div>
          {record.items.map((item, index) => <div key={index}><dt>{item.name}</dt><dd>{item.variant || '1 unité'}</dd></div>)}
          {record.reason && <div><dt>Dérogation</dt><dd>{record.reason}</dd></div>}
          {record.cancelled && <div><dt>Annulation</dt><dd>{record.cancelled}</dd></div>}
        </dl>
        {record.document && person && <ProofPreview compact person={person}
          item={{ id: record.id, file: record.document.name, name: 'Justificatif de retrait', document: record.document, decision: '', note: '' }} />}
      </details>;
    })}
  </div>;
}

function IdentityProof({ name, label, qr = false }: { name: string; label: string; qr?: boolean }) {
  return <label>{label}<select name={name} required defaultValue="">
    <option value="">Sélectionner</option>{qr && <option>Pass QR</option>}
    <option>Carte d’identité</option><option>Passeport</option><option>Permis</option>
  </select></label>;
}

export function Handover({ person, slot, edition, eventId, update, close }: {
  person: WireParticipant; slot: WirePickup; edition: WireEdition; eventId: string; update: ChangeWireEdition; close: () => void;
}) {
  const undo = person.pickedUp;
  const [proxy, setProxy] = useState(false);
  const [chosen, setChosen] = useState<Record<number, string>>({});
  const receipt = edition.handovers?.find(record => record.personId === person.id && !record.cancelled);
  const desk = undo && receipt ? receipt.desk : slot.desk;
  const packs = pickupPacks(edition, slot, person);
  const entries = packs.flatMap(pack => packItems(pack, edition).filter(item => scopeMatches(item, person))).map((item, index) => {
    const options = variants(item.variants);
    const variant = chosen[index] ?? options.find(option => option === person.size) ?? '';
    return { item, variant, options, stock: stockAt(edition, item, variant, slot) };
  });
  const shortage = entries.find(entry => entry.stock.available !== undefined &&
    entry.stock.available < entries.filter(other => entry.stock.key === other.stock.key).length);
  const dossier = dossierStatus(edition, person);
  const payment = paymentStatus(edition, person) || 'Non renseigné';
  const warnings = [dossier !== 'Confirmé' && 'Dossier à vérifier',
    !['Gratuit', 'Réglé', 'Sans frais', 'Pris en charge'].includes(payment) && 'Paiement · ' + payment].filter(Boolean).join(' / ');
  const label = undo ? 'Annuler la remise' : 'Marquer remis';
  const number = person.bib ? '#' + person.bib : 'Sans numéro';
  return <EditForm title={undo ? label : 'Remise du dossard · ' + number} close={close} saveLabel={label} steps={[
    { title: 'Contrôle', review: [['Participant', participantName(person)], ['Dossard', number], ['Guichet', desk], ['Dossier', dossier], ['Paiement', payment]],
      problem: !undo && !person.bib ? 'Attribuez un numéro avant la remise.' : undefined, fields: <>
      <strong>{participantName(person)} · {desk}</strong>
      <dl className="wire-detail-list">
        <div><dt>Dossier</dt><dd>{dossier}</dd></div>
        <div><dt>Paiement</dt><dd>{payment}</dd></div>
        {undo && receipt && <div><dt>Retiré par</dt><dd>{receipt.recipient} · {receipt.date}</dd></div>}
      </dl>
      <a className="wire-link" href={participantLink(eventId, person)}>Voir le dossier <ArrowUpRight size={16} /></a>
      {!undo && !person.bib && <a className="wire-link" href={wireframeLink(eventId, 'retraits', person, 'Numéros') + '&participant=' + encodeURIComponent(person.id)}>Attribution des dossards <ArrowUpRight size={16} /></a>}
      {undo && <p>Les articles reviendront au stock du guichet d’origine. La trace du retrait restera consultable.</p>}
      {!undo && warnings && <p className="core-notice" role="alert">{warnings}. Régularisez le dossier ou justifiez la dérogation.</p>}
      {(undo || warnings) && <label>{undo ? 'Motif d’annulation' : 'Motif de dérogation'}<textarea name="reason" required rows={2} /></label>}
      <label>Opérateur<select name="operator"><option>Organisation</option>
        {edition.members.filter(member => member.access === 'Actif').map(member => <option key={member.id}>{member.name}</option>)}</select></label>
    </> },
    ...(undo ? [] : [
      { title: 'Bénéficiaire', fields: <>
        <label>Retrait<select name="mode" onChange={event => setProxy(event.target.value === 'proxy')}>
          <option value="self">En personne</option>
          {slot.proxy === 'Mandataire autorisé' && <option value="proxy">Par un mandataire</option>}
        </select></label>
        {proxy ? <label>Nom du mandataire<input name="recipient" required /></label> : <strong>{participantName(person)}</strong>}
        {slot.proof && <p>{slot.proof}</p>}
        <FieldPair>
          <IdentityProof name="proof" label="Justificatif du coureur" qr />
          {proxy && <IdentityProof name="proxyProof" label="Pièce du mandataire" />}
        </FieldPair>
        <label className="wire-file">Justificatif joint · facultatif<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" name="document" /></label>
      </> },
      { title: 'Pack', problem: shortage ? 'Stock insuffisant · ' + shortage.item.name + ' ' + shortage.variant : undefined,
        review: entries.map(entry => [entry.item.name, entry.variant || '1 unité'] as const), fields: <>
          <strong>{packs.map(pack => pack.name).join(' · ') || 'Dossard seul'}</strong>
          {entries.map(({ item, options, variant, stock }, index) => <div className="wire-fields" key={index}>
            {options.length ? <label>{item.name}<select required value={variant} onChange={event => setChosen({ ...chosen, [index]: event.target.value })}>
              <option value="">Choisir une variante</option>
              {options.map(option => <option key={option}>{option}</option>)}
            </select></label> : <strong>{item.name}</strong>}
            {(!options.length || variant) && <span>{stock.assigned === undefined ? 'Stock commun' : desk} · {stock.available ?? 'Quantité à préciser'}</span>}
          </div>)}
        </> },
    ]),
  ]} onSave={fields => {
    const date = new Date().toLocaleString('fr-FR');
    const operator = textField(fields, 'operator');
    const document = fields.get('document') as File | null;
    if (document?.name && !['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(document.type))
      throw Error('Choisissez une image JPEG, PNG, WebP ou un PDF.');
    const record: HandoverRecord = {
      id: crypto.randomUUID(), slotId: slot.id, personId: person.id, name: participantName(person), bib: person.bib, desk, date,
      courseId: person.courseId, waveId: person.waveId, operator, proxy, recipient: proxy ? textField(fields, 'recipient') : participantName(person),
      proof: [textField(fields, 'proof'), proxy && 'Mandataire · ' + textField(fields, 'proxyProof'), document?.name].filter(Boolean).join(' · '),
      document: document?.name ? document : undefined, reason: textField(fields, 'reason'),
      items: entries.map(({ item, variant }) => ({ id: item.id, name: item.name, variant })),
    };
    const detail = [number, desk, operator, !undo && record.recipient, !undo && warnings && 'Dérogation · ' + warnings, record.reason].filter(Boolean).join(' · ');
    update(current => ({ ...current,
      handovers: undo ? current.handovers?.map(item => item.id === receipt?.id ? { ...item, cancelled: date + ' · ' + operator + ' · ' + record.reason } : item)
        : [record, ...(current.handovers ?? [])],
      participants: upsertById(current.participants, { ...person, pickedUp: !undo,
      history: recordDecision(person, undo ? 'Remise annulée' : 'Dossard remis', detail) }) }));
    close();
  }} />;
}
