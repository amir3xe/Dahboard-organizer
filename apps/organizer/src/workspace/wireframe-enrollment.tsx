import { admission, places } from './wireframe-admission';
import { Choice, Collection, FieldPair, scopeTitle, type WorkspaceProps } from './wireframe-collection';
import { participantEvidence, recordDecision, scopeMatches, upsertById, type Evidence, type WireParticipant } from './wireframe-data';
import { ProofPreview } from './wireframe-review';
import { textField as field } from './wireframe-forms';
import { Section } from './wireframe-ui';
import { numberBook, ranges } from './wireframe-numbers';

export function Reservations({ scope, edition, update }: WorkspaceProps) {
  const counts = places(edition, scope);
  const { free } = admission(edition, scope);
  const reserves = edition.reserves.filter(item => scopeMatches(scope, item, true));
  const invitations = edition.invitations.filter(item => reserves.some(reserve => reserve.id === item.reserve));
  return <div className="core-split">
    <Collection title="Places réservées" singular="Réservation" items={reserves}
      empty="Aucune réserve pour cette sélection."
      summary={item => <>
        {scopeTitle(edition, item)} · {invitations.filter(invite => invite.reserve === item.id).length} invitation(s)
        {item.quantity && ' / ' + item.quantity + ' places'}{item.numbers && ' · N° ' + item.numbers}
        {item.note && <p>{item.note}</p>}
      </>}
      steps={item => [
        { title: 'Réserve', fields: <>
          <strong>{scopeTitle(edition, item ?? scope)}</strong>
          <label>Nom interne<input name="name" defaultValue={item?.name} /></label>
          <label>Places réservées<input type="number" name="quantity" defaultValue={item?.quantity} /></label>
        </> },
        { title: 'Dossards', fields: <>
          <label>Numéros ou plages réservés<input name="numbers" defaultValue={item?.numbers} /></label>
          <label>Consignes d’attribution<textarea name="note" rows={3} defaultValue={item?.note} /></label>
        </> },
      ]}
      read={(fields, original) => ({ ...(original ?? scope), name: field(fields, 'name') || 'Réserve', quantity: field(fields, 'quantity'),
        numbers: field(fields, 'numbers'), note: field(fields, 'note') })}
      save={item => {
        const book = numberBook(edition);
        for (const { first, last } of ranges(item.numbers)) {
          if (first < 1 || last < first || last - first >= 10000 || !Number.isSafeInteger(last)) throw Error('Plage de numéros invalide.');
          if (book.reserved.some(range => range.item.id !== item.id && first <= range.last && last >= range.first))
            throw Error('Cette plage chevauche une autre réserve.');
          for (const [number, person] of book.used) {
            if (number >= first && number <= last && !edition.invitations.some(invite => invite.id === person.invitationId && invite.reserve === item.id))
              throw Error('Numéro déjà attribué · #' + number);
          }
        }
        update(current => ({ ...current, reserves: upsertById(current.reserves, item) }));
      }}
      removal="Les invitations de cette réserve seront également retirées."
      remove={item => update(current => ({ ...current, reserves: current.reserves.filter(r => r.id !== item.id),
        invitations: current.invitations.filter(invite => invite.reserve !== item.id) }))}>
      <div className="core-origin"><strong>{scopeTitle(edition, scope)}</strong>
        <span>{counts.reserved} réservées · {counts.unused} à attribuer</span>
        {scope.courseId && free !== undefined && <span>{free} places publiques restantes</span>}
      </div>
    </Collection>
    {reserves.length ? <Collection title="Invitations" singular="Invitation" items={invitations}
      empty="Aucune invitation dans ces réserves."
      summary={item => [reserves.find(r => r.id === item.reserve)?.name, item.bib && '#' + item.bib, item.status, item.payer].filter(Boolean).join(' · ')}
      steps={item => [
        { title: 'Destinataire', fields: <>
          <label>Réserve<select name="reserve" defaultValue={item?.reserve}>{reserves.map(r =>
            <option key={r.id} value={r.id}>{r.name} · {scopeTitle(edition, r)}</option>)}</select></label>
          <FieldPair><label>Nom<input name="name" defaultValue={item?.name} /></label>
            <label>E-mail<input name="email" defaultValue={item?.email} /></label></FieldPair>
        </> },
        { title: 'Attribution', fields: <>
          <label>N° de dossard<input name="bib" defaultValue={item?.bib} /></label>
          <Choice label="Prise en charge" name="payer" value={item?.payer} options={['Participant', 'Organisateur', 'Sans frais']} />
          <Choice label="État simulé" name="status" value={item?.status} options={['Brouillon', 'En attente', 'Acceptée', 'Déclinée']} />
        </> },
      ]}
      read={fields => ({ name: field(fields, 'name') || field(fields, 'email') || 'Invitation', email: field(fields, 'email'),
        reserve: field(fields, 'reserve'), bib: field(fields, 'bib'), status: field(fields, 'status'), payer: field(fields, 'payer') })}
      save={item => {
        if (item.bib && item.status !== 'Déclinée') {
          const n = Number(item.bib);
          const book = numberBook(edition);
          if (!/^\d+$/.test(item.bib) || !Number.isSafeInteger(n) || n <= 0) throw Error('Numéro invalide.');
          if ((book.used.has(n) && book.used.get(n)?.invitationId !== item.id) ||
            book.invites.some(invite => invite.id !== item.id && Number(invite.bib) === n) ||
            book.reserved.some(range => range.item.id !== item.reserve && n >= range.first && n <= range.last))
            throw Error('Numéro déjà attribué ou réservé.');
        }
        update(current => ({ ...current, invitations: upsertById(current.invitations, item) }));
      }}
      remove={item => update(current => ({ ...current, invitations: current.invitations.filter(invite => invite.id !== item.id) }))} /> :
      <Section title="Invitations"><p className="core-empty">Créez une réserve pour attribuer les places et suivre les invitations.</p></Section>}
  </div>;
}

export function EvidenceReview({ participant, edition, update }: {
  participant: WireParticipant;
} & Pick<WorkspaceProps, 'edition' | 'update'>) {
  const { conditions, items } = participantEvidence(edition, participant);
  const saved = participant.evidence ?? [];
  const change = (evidence: Evidence[], detail: string) => update(current => ({ ...current,
    participants: upsertById(current.participants, { ...participant, evidence, dossier: 'À vérifier',
      history: recordDecision(participant, 'Justificatif', detail) }) }));
  return <Collection<Evidence> title="Justificatifs" singular="Justificatif" items={items}
    empty="Aucune pièce demandée. Vous pouvez joindre un justificatif libre."
    removal="Une pièce demandée par les conditions restera visible avec le statut « À fournir »."
    summary={item => <>{[conditions.find(rule => 'rule-' + rule.origin === item.id)?.proof, item.file, item.chrono, item.decision, item.note].filter(Boolean).join(' · ')}
      {item.file && <ProofPreview item={item} person={participant} compact />}</>}
    steps={item => {
      const rule = conditions.find(entry => 'rule-' + entry.origin === item?.id);
      return [
        { title: 'Pièce', fields: <>
          {rule && <p>{[rule.detail, rule.proof, rule.check].filter(Boolean).join(' · ')}</p>}
          <label>Justificatif<input name="name" readOnly={!!rule} defaultValue={item?.name} /></label>
          <label>Document ou lien<input name="reference" defaultValue={item?.file} /></label>
          <label className="wire-file">Fichier<input type="file" name="document" accept="image/jpeg,image/png,image/webp,application/pdf" /></label>
          {rule?.kind === 'Performance' && <label>Chrono de référence<input name="chrono" placeholder="HH:MM:SS" defaultValue={item?.chrono} /></label>}
        </> },
        { title: 'Décision', fields: <>
          <Choice name="decision" label="État de la pièce" options={['À fournir', 'À vérifier', 'Validée', 'Refusée']} value={item?.decision} />
          <label>Motif ou commentaire<textarea name="note" rows={3} defaultValue={item?.note} /></label>
        </> },
      ];
    }}
    read={(fields, original) => {
      const upload = fields.get('document') as File;
      const file = upload?.name || field(fields, 'reference');
      const document = upload?.name ? upload : file === original?.file ? original?.document : undefined;
      const decision = field(fields, 'decision'), note = field(fields, 'note'), chrono = field(fields, 'chrono');
      if (document && !['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(document.type))
        throw Error('Choisissez une image JPEG, PNG, WebP ou un PDF.');
      if (decision === 'Refusée' && !note) throw Error('Précisez le motif du refus.');
      if (decision === 'Validée' && !file) throw Error('Renseignez le document ou la référence.');
      if (chrono && !/^\d\d:[0-5]\d:[0-5]\d$/.test(chrono)) throw Error('Vérifiez le chrono au format HH:MM:SS.');
      return { name: field(fields, 'name') || 'Justificatif', file, document, decision, note, chrono };
    }}
    save={item => change(upsertById(saved, item), [item.name, item.decision, item.note].filter(Boolean).join(' · '))}
    remove={item => change(saved.filter(entry => entry.id !== item.id), item.name + ' · Pièce retirée')} />;
}
