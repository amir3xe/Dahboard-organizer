import { useState, type ReactNode } from 'react';

import { Checks, scopeTitle, Segments, type WorkspaceProps } from './wireframe-collection';
import { dossierStatus, enrollmentStatus, paymentStatus, scopeMatches, upsertById, wireframeLink, type MessageChannel, type WireCampaign, type WireEdition, type WireParticipant, type WireScope } from './wireframe-data';
import { ConfirmRemoval, EditForm, ScopeFields } from './wireframe-forms';
import { categoriesFor } from './wireframe-reward-scope';
import { AddAction, ExampleTable, RowActions, Section, useItemEditor } from './wireframe-ui';

const channels: MessageChannel[] = ['E-mail', 'Application', 'SMS', 'WhatsApp'];
const audiences = ['Toutes les inscriptions', 'Inscrites', 'Liste d’attente', 'Annulées', 'Dossiers à vérifier', 'Paiements en attente'];

function eligible(person: WireParticipant, audience: string, edition: WireEdition) {
  const state = enrollmentStatus(person);
  switch (audience) {
    case 'Inscrites': return state === 'Inscrite';
    case 'Liste d’attente': return state === 'En liste d’attente';
    case 'Annulées': return state === 'Annulée';
    case 'Dossiers à vérifier': return state === 'Inscrite' && dossierStatus(edition, person) === 'À vérifier';
    case 'Paiements en attente': return state === 'Inscrite' && paymentStatus(edition, person) === 'En attente';
    default: return true;
  }
}

function deliveryFor(edition: WireEdition, campaign: WireCampaign) {
  const course = edition.courses.find(item => item.id === campaign.courseId);
  const valid = (!campaign.courseId || !!course) && (!campaign.waveId || course?.waves.some(item => item.id === campaign.waveId));
  const recipients = valid ? edition.participants.filter(person => scopeMatches(campaign, person) &&
    (!campaign.recipients || campaign.recipients.includes(person.id)) &&
    (!campaign.category || person.category === campaign.category) && eligible(person, campaign.audience, edition)) : [];
  return campaign.channels.map(channel => {
    const reached = recipients.filter(person => {
      if (channel === 'E-mail') return !!person.email?.includes('@');
      if (channel === 'Application') return enrollmentStatus(person) === 'Inscrite';
      return (person.phone?.replace(/\D/g, '').length ?? 0) >= 8;
    }).length;
    return { channel, reached, missing: recipients.length - reached };
  });
}

function AudienceTable({ rows }: { rows: ReturnType<typeof deliveryFor> }) {
  return <dl className="wire-detail-list">{rows.map(row => <div key={row.channel}><dt>{row.channel}</dt>
    <dd>{row.reached} joignable(s) · {row.missing} sans accès</dd></div>)}</dl>;
}

export function MessagePreview({ campaign }: { campaign: WireCampaign }) {
  const [selected, select] = useState<MessageChannel>('E-mail');
  const channel = campaign.channels.includes(selected) ? selected : campaign.channels[0];
  return <div className="workflow-preview">
    <h3>Aperçu du message</h3>
    {campaign.channels.length > 0 ? <>
      <Segments label="Canal à prévisualiser" choices={campaign.channels} selected={channel}
        change={value => select(channels.find(item => item === value) ?? 'E-mail')} />
      <div className="workflow-message" data-channel={channel}>
        <span>{channel}</span>
        {(channel === 'E-mail' || channel === 'Application') && <strong>{campaign.name || 'Objet du message'}</strong>}
        <p>{campaign.body || 'Texte du message'}</p>
        {channel === 'SMS' && <small>{campaign.body.length} caractère(s)</small>}
      </div>
    </> : <p>Choisissez un canal pour afficher son aperçu.</p>}
  </div>;
}

export function CampaignForm({ edition, scope, original, selection, close, save }: {
  edition: WireEdition; scope: WireScope; original?: WireCampaign; selection?: string[];
  close: () => void; save: (campaign: WireCampaign) => void;
}) {
  const [draft, setDraft] = useState<WireCampaign>(original ?? {
    ...scope, id: '', name: '', audience: 'Toutes les inscriptions', category: '', channels: ['E-mail'], body: '', recipients: selection,
  });
  const [simulate, setSimulate] = useState(false);
  const change = (patch: Partial<WireCampaign>) => setDraft(current => ({ ...current, ...patch }));
  const categories = categoriesFor(edition.courses, draft.courseId);
  const rows = deliveryFor(edition, draft);
  const target = [scopeTitle(edition, draft), draft.category, draft.audience].filter(Boolean).join(' · ');
  return <EditForm title={original ? 'Modifier le message' : 'Préparer un message'} close={close}
    preview={<MessagePreview campaign={draft} />} previewLabel="Aperçu du message"
    saveLabel={simulate ? 'Simuler l’envoi' : 'Enregistrer le brouillon'}
    steps={[
      { title: 'Destinataires', fields: <>
        <ScopeFields courses={edition.courses} scope={draft} change={next =>
          change({ ...next, category: next.courseId === draft.courseId ? draft.category : '' })} />
        {categories.length > 0 && <label>Catégorie<select value={draft.category} onChange={event => change({ category: event.target.value })}>
          <option value="">Toutes les catégories</option>{categories.map(category => <option key={category}>{category}</option>)}
        </select></label>}
        <label>Statut<select value={draft.audience} onChange={event => change({ audience: event.target.value })}>
          {audiences.map(value => <option key={value}>{value}</option>)}
        </select></label>
        {draft.recipients && <p>Sélection du registre · {draft.recipients.length} dossier(s)</p>}
      </> },
      { title: 'Canaux et contenu', fields: <>
        <div onChange={event => {
          const checked = [...event.currentTarget.querySelectorAll<HTMLInputElement>('input:checked')].map(input => input.value);
          change({ channels: channels.filter(channel => checked.includes(channel)) });
        }}><Checks name="channel" choices={channels.map(channel => ({ id: channel, name: channel }))} selected={draft.channels} /></div>
        <label>Objet ou titre<input value={draft.name} onChange={event => change({ name: event.target.value })} /></label>
        <label>Message<textarea rows={6} value={draft.body} onChange={event => change({ body: event.target.value })} /></label>
      </> },
      { title: 'Vérification', fields: <>
        <p>{target}</p><AudienceTable rows={rows} />
        <label>Suite<select value={simulate ? 'simulation' : 'brouillon'} onChange={event => setSimulate(event.target.value === 'simulation')}>
          <option value="brouillon">Enregistrer le brouillon</option><option value="simulation">Simuler l’envoi</option>
        </select></label>
      </> },
    ]} onSave={fields => {
      const selectedChannels = channels.filter(channel => fields.getAll('channel').includes(channel));
      const message = { ...draft, name: draft.name.trim(), body: draft.body.trim(), channels: selectedChannels };
      const delivery = deliveryFor(edition, message);
      if (!message.name) throw Error('Renseignez le titre du message.');
      if (simulate && (!message.body || !delivery.some(row => row.reached > 0))) {
        throw Error('Ajoutez un message et choisissez au moins un canal avec des destinataires joignables.');
      }
      save({ ...message, id: original?.id ?? crypto.randomUUID(),
        delivery: simulate ? delivery : undefined, scopeLabel: simulate ? target : undefined });
    }} />;
}

export function WireCommunication({ edition, scope, update, filters, target, eventId }: WorkspaceProps & { filters: ReactNode; target: string; eventId: string }) {
  const editor = useItemEditor<WireCampaign>();
  const [selected, select] = useState(target);
  const tab = target === 'envois' || edition.campaigns.find(item => item.id === target)?.delivery ? 'Envois simulés' : 'Brouillons';
  const setTab = (next: string) => { location.hash = wireframeLink(eventId, 'communication', scope, next === 'Envois simulés' ? 'envois' : ''); };
  const rows = edition.campaigns.filter(item => scopeMatches(scope, item, true) && !!item.delivery === (tab === 'Envois simulés'));
  const chosen = rows.find(item => item.id === selected) ?? rows[0];
  return <>
    <Segments label="Communication" choices={['Brouillons', 'Envois simulés']} selected={tab} change={setTab} />
    <div className="wire-toolbar"><div className="wire-filters">{filters}</div>
      <AddAction label="Préparer un message" action={editor.add} />
    </div>
    <div className="wire-layout wire-register">
      <Section title={tab}>
        <ExampleTable columns={['Message', 'Destinataires', 'Canaux']} rows={rows.map(item => [
          <button type="button" className="wire-text-button" aria-pressed={chosen?.id === item.id} onClick={() => select(item.id)}>{item.name}</button>,
          item.scopeLabel ?? [scopeTitle(edition, item), item.category, item.audience].filter(Boolean).join(' · '), item.channels.join(' · '),
        ])} />
      </Section>
      {chosen && <div className="wire-context">
        <Section title={chosen.name} action={!chosen.delivery && <RowActions name={chosen.name} edit={() => editor.edit(chosen)} remove={() => editor.remove(chosen)} />}>
          <MessagePreview key={chosen.id} campaign={chosen} />
          <AudienceTable rows={chosen.delivery ?? deliveryFor(edition, chosen)} />
        </Section>
      </div>}
    </div>
    {editor.dialog?.action === 'edit' && <CampaignForm edition={edition} scope={scope} original={editor.dialog.item}
      close={editor.close} save={item => {
        update(current => ({ ...current, campaigns: upsertById(current.campaigns, item) }));
        select(item.id); location.hash = wireframeLink(eventId, 'communication', scope, item.id); editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer le brouillon" name={editor.dialog.item.name} close={editor.close} remove={() => {
      const id = editor.dialog?.item?.id;
      update(current => ({ ...current, campaigns: current.campaigns.filter(item => item.id !== id) }));
      editor.close();
    }} />}
  </>;
}
