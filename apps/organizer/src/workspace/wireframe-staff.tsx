import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { useState } from 'react';

import type { Workspace } from './model';
import {
  allWireCourses, scopeMatches, staffLink, upsertById, wireframeLink,
  type ChangeWireEdition, type WireEdition, type WireMember, type WirePost, type WireRequest, type WireScope,
} from './wireframe-data';
import { ConfirmRemoval, EditForm, ScopeFields, textField } from './wireframe-forms';
import { AddAction, RowActions, Section, useItemEditor } from './wireframe-ui';

export function PostStatus({ member }: { member?: WireMember }) {
  const label = member?.access === 'Actif' ? 'Couvert' : member ? 'Accès en attente' : 'Vacant';
  return <span className="wire-status" data-tone={member?.access === 'Actif' ? 'solid' : member ? 'active' : 'idle'}>{label}</span>;
}

function postScope(edition: WireEdition, post: WirePost) {
  const course = edition.courses.find(item => item.id === post.courseId);
  const wave = course?.waves.find(item => item.id === post.waveId);
  return [course?.name, wave?.name].filter(Boolean).join(' · ') || 'Tout l’événement';
}

type StaffProps = {
  events: Workspace[]; eventId: string; postId: string; editions: Record<string, WireEdition>;
  update: (id: string, change: Parameters<ChangeWireEdition>[0]) => void;
};

function PostForm({ events, eventId, editions, original, close, save }: Omit<StaffProps, 'postId' | 'update'> & {
  original?: WirePost; close: () => void; save: (post: WirePost) => void;
}) {
  const [target, setTarget] = useState(original?.eventId ?? (eventId || events[0]?.id || ''));
  const [scope, setScope] = useState<WireScope>(original ?? allWireCourses);
  const edition = editions[target];
  return <EditForm title={original ? 'Modifier le poste' : 'Ajouter un poste'} close={close} steps={[
    { title: 'Poste et mission', fields: <>
      <label>Intitulé du poste<input name="name" defaultValue={original?.name} /></label>
      <div className="wire-fields wire-fields-pair">
        <label>Mission<select name="kind" defaultValue={original?.kind ?? 'start'}><option value="start">Départ</option><option value="pickup">Retrait</option></select></label>
        <label>Créneau<input name="slot" defaultValue={original?.slot} /></label>
      </div>
    </> },
    { title: 'Périmètre', fields: <>
      <label>Événement<select name="event" value={target} onChange={event => { setTarget(event.target.value); setScope(allWireCourses); }}>
        {events.map(event => <option key={event.id} value={event.id}>{event.edition.name}</option>)}
      </select></label>
      <ScopeFields courses={edition?.courses ?? []} scope={scope} change={setScope} />
    </> },
    { title: 'Affectation', fields: <label>Membre affecté<select key={target} name="member" defaultValue={target === original?.eventId ? original.memberId ?? '' : ''}>
      <option value="">Poste vacant</option>{edition?.members.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label> },
  ]} onSave={fields => save({ ...scope, id: original?.id ?? crypto.randomUUID(), eventId: target, name: textField(fields, 'name') || 'Poste sans nom', slot: textField(fields, 'slot'),
      kind: fields.get('kind') === 'pickup' ? 'pickup' : 'start', memberId: textField(fields, 'member') || undefined,
      requests: original?.requests })} />;
}

function Requests({ post, update }: { post: WirePost; update: ChangeWireEdition }) {
  const editor = useItemEditor<WireRequest>();
  const change = (operation: (items: WireRequest[]) => WireRequest[]) => {
    update(current => ({ ...current, posts: current.posts.map(item => item.id === post.id
      ? { ...item, requests: operation(item.requests ?? []) } : item) }));
    editor.close();
  };
  return <Section title="Demandes" action={<AddAction label="Ajouter une demande" action={editor.add} />}>
    {post.requests?.length ? <ul className="wire-selection-list wire-manage-list">{post.requests.map(request => <li key={request.id}>
      <div className="wire-item-label"><strong>{request.name}</strong><small>{request.status}</small></div>
      <RowActions name={request.name} edit={() => editor.edit(request)} remove={() => editor.remove(request)} />
    </li>)}</ul> : <p className="wire-empty-note">Aucune demande pour ce poste.</p>}
    {editor.dialog?.action === 'edit' && <EditForm title={editor.dialog.item ? 'Modifier la demande' : 'Ajouter une demande'}
      close={editor.close} steps={[
        { title: 'Contact', review: [['Poste', post.name]], fields: <>
          <label>Nom<input name="name" defaultValue={editor.dialog.item?.name} /></label>
          <label>E-mail<input type="email" name="email" defaultValue={editor.dialog.item?.email} /></label>
        </> },
        { title: 'Décision', fields: <label>Décision<select name="status" defaultValue={editor.dialog.item?.status ?? 'À examiner'}>
          <option>À examiner</option><option>Retenue</option><option>Écartée</option>
        </select></label> },
      ]} onSave={fields => {
        const status = fields.get('status') === 'Retenue' ? 'Retenue' : fields.get('status') === 'Écartée' ? 'Écartée' : 'À examiner';
        const id = editor.dialog?.item?.id ?? crypto.randomUUID();
        change(items => upsertById(items, { id, name: textField(fields, 'name') || 'Demande sans nom', status, email: textField(fields, 'email') }));
      }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer la demande" name={editor.dialog.item.name}
      close={editor.close} remove={() => change(items => items.filter(item => item.id !== editor.dialog?.item?.id))} />}
  </Section>;
}

export function WireStaff({ events, eventId, postId, editions, update }: StaffProps) {
  const editor = useItemEditor<WirePost>();
  const visibleEvents = eventId ? events.filter(event => event.id === eventId) : events;
  const posts = visibleEvents.flatMap(event => editions[event.id]?.posts ?? []);
  const selected = posts.find(post => post.id === postId) ?? posts[0];
  const eventName = (id: string) => events.find(event => event.id === id)?.edition.name;
  const member = (post: WirePost) => editions[post.eventId]?.members.find(item => item.id === post.memberId);

  return <div className="event-wireframe wire-staff">
    <header className="wire-heading"><div><h1>Staff</h1><p>Postes et demandes</p></div></header>
    <div className="wire-toolbar">
      <div className="wire-filters">
        <label>Événement<select value={eventId} onChange={event => { location.hash = staffLink(event.target.value); }}>
          <option value="">Tous les événements</option>
          {events.map(event => <option key={event.id} value={event.id}>{event.edition.name}</option>)}
        </select></label>
      </div>
      {events.length > 0 && <AddAction label="Ajouter un poste" action={editor.add} />}
    </div>
    <div className="wire-layout">
      <Section title="Postes">
        {posts.length ? <ul className="wire-selection-list">{posts.map(post => <li key={post.id}>
          <a href={staffLink(eventId, post.id)} aria-current={selected?.id === post.id ? 'true' : undefined}>
            <span><strong>{post.name}</strong><small>{!eventId && eventName(post.eventId) && eventName(post.eventId) + ' · '}{postScope(editions[post.eventId], post)}</small></span>
            <PostStatus member={member(post)} /><ChevronRight size={16} aria-hidden="true" />
          </a>
        </li>)}</ul> : <p className="wire-empty-note">Aucun poste pour cette sélection.</p>}
      </Section>
      {selected && <div className="wire-inspector wire-context">
        <Section title={selected.name} action={<RowActions name={selected.name} edit={() => editor.edit(selected)} remove={() => editor.remove(selected)} />}>
          <dl className="wire-detail-list">
            {selected.slot && <div><dt>Créneau</dt><dd>{selected.slot}</dd></div>}
            {member(selected) && <div><dt>Contact</dt><dd>{member(selected)?.name}</dd></div>}
          </dl>
          <a className="wire-link" href={wireframeLink(selected.eventId, 'equipe', selected) + '&poste=' + selected.id}>
            {selected.memberId ? 'Voir l’accès dans Équipe' : 'Voir l’équipe de l’événement'} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </Section>
        <Requests key={selected.id} post={selected} update={change => update(selected.eventId, change)} />
      </div>}
    </div>
    {editor.dialog?.action === 'edit' && <PostForm events={events} editions={editions} eventId={eventId} original={editor.dialog.item}
      close={editor.close} save={post => {
        const previousEvent = editor.dialog?.item?.eventId;
        if (previousEvent && previousEvent !== post.eventId) {
          update(previousEvent, current => ({ ...current, posts: current.posts.filter(item => item.id !== post.id) }));
        }
        update(post.eventId, current => ({ ...current, posts: upsertById(current.posts, post) }));
        location.hash = staffLink(eventId ? post.eventId : '', post.id); editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer le poste" name={editor.dialog.item.name}
      detail="Ses demandes seront retirées. Les membres et leurs accès seront conservés." close={editor.close} remove={() => {
        if (editor.dialog?.action !== 'remove') return;
        const post = editor.dialog.item;
        update(post.eventId, current => ({ ...current, posts: current.posts.filter(item => item.id !== post.id) }));
        if (postId === post.id) location.hash = staffLink(eventId);
        editor.close();
      }} />}
  </div>;
}

export function WireTeam({ eventId, postId, edition, update, scope }: {
  scope: WireScope;
  eventId: string; postId: string; edition: WireEdition; update: ChangeWireEdition;
}) {
  const [memberId, select] = useState('');
  const editor = useItemEditor<WireMember>();
  const [assigning, setAssigning] = useState(false);
  const [unassigning, setUnassigning] = useState<WirePost>();
  const posts = edition.posts.filter(post => scopeMatches(scope, post, true));
  const activePost = posts.find(post => post.id === postId);
  const target = activePost?.memberId ?? posts.find(post => post.waveId === scope.waveId && post.memberId)?.memberId;
  const selected = edition.members.find(member => member.id === (memberId || target)) ?? edition.members[0];
  const assignments = posts.filter(post => post.memberId === selected?.id && selected);

  return <div className="wire-layout">
    <div className="wire-inspector">
    <Section title="Membres et accès" action={<AddAction label="Ajouter un membre" action={editor.add} />}>
      {edition.members.length ? <ul className="wire-selection-list">{edition.members.map(member => <li key={member.id}>
        <button type="button" aria-pressed={selected?.id === member.id} onClick={() => select(member.id)}>
          <span><strong>{member.name}</strong><small>{member.access}</small></span><ChevronRight size={16} aria-hidden="true" />
        </button>
      </li>)}</ul> : <p className="wire-empty-note">Aucun membre dans cet événement.</p>}
    </Section>
      <Section title="Postes du périmètre" action={<a className="wire-link" href={staffLink(eventId, activePost?.id)}>
      Voir les postes dans Staff <ArrowUpRight size={16} /></a>}>
      <ul className="wire-selection-list">{posts.map(post => <li key={post.id}>
        <a href={staffLink(eventId, post.id)} aria-current={activePost?.id === post.id ? 'true' : undefined}>
          <span>{post.name}<small>{postScope(edition, post)}</small></span>
          <PostStatus member={edition.members.find(member => member.id === post.memberId)} />
        </a>
      </li>)}</ul>
    </Section>
    </div>
    {selected && <div className="wire-inspector wire-context">
      <Section title={selected.name} action={<RowActions name={selected.name} edit={() => editor.edit(selected)} remove={() => editor.remove(selected)} />}>
        <dl className="wire-detail-list">
          <div><dt>Habilitation</dt><dd>{selected.role}</dd></div>
          {selected.email && <div><dt>E-mail</dt><dd>{selected.email}</dd></div>}
        </dl>
      </Section>
      <Section title="Affectations" action={posts.some(post => !post.memberId) &&
        <AddAction label="Affecter à un poste" action={() => setAssigning(true)} />}>
        {assignments.length ? <ul className="wire-selection-list wire-manage-list">{assignments.map(post => <li key={post.id}>
          <a href={staffLink(eventId, post.id)}>
            <span><strong>{post.name}</strong><small>{postScope(edition, post)}</small></span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button type="button" className="wire-unassign" aria-label={'Retirer l’affectation · ' + post.name}
            onClick={() => { select(selected.id); setUnassigning(post); }}>Retirer</button>
        </li>)}</ul> : <p className="wire-empty-note">Aucun poste affecté.</p>}
      </Section>
    </div>}
    {assigning && selected && <EditForm title={'Affecter ' + selected.name} close={() => setAssigning(false)} steps={[
      { title: 'Choix du poste', review: [['Membre', selected.name]], fields: <label>Poste<select name="post"><option value="">Choisir un poste</option>
        {posts.filter(post => !post.memberId).map(post => <option key={post.id} value={post.id}>{post.name}</option>)}
      </select></label> },
    ]} onSave={fields => {
      const id = textField(fields, 'post');
      if (id) update(current => ({ ...current, posts: current.posts.map(item => item.id === id && !item.memberId ? { ...item, memberId: selected.id } : item) }));
      setAssigning(false);
    }} />}
    {unassigning && <ConfirmRemoval title="Retirer l’affectation" name={unassigning.name}
      detail="Le poste redevient vacant. L’accès du membre à l’événement est conservé." close={() => setUnassigning(undefined)} remove={() => {
        update(current => ({ ...current, posts: current.posts.map(item => item.id === unassigning.id ? { ...item, memberId: undefined } : item) }));
        setUnassigning(undefined);
      }} />}
    {editor.dialog?.action === 'edit' && <EditForm title={editor.dialog.item ? 'Modifier le membre' : 'Ajouter un membre'}
      close={editor.close} steps={[
        { title: 'Profil', fields: <>
          <label>Nom<input name="name" defaultValue={editor.dialog.item?.name} /></label>
          <label>E-mail<input name="email" type="email" defaultValue={editor.dialog.item?.email} /></label>
        </> },
        { title: 'Accès et habilitation', fields: <>
          <label>Habilitation<select name="role" defaultValue={editor.dialog.item?.role ?? 'Terrain'}>
            <option>Terrain</option><option>Inscriptions et paiements</option><option>Terrain et inscriptions</option>
          </select></label>
          <label>Accès<select name="access" defaultValue={editor.dialog.item?.access ?? 'Invitation en attente'}>
            <option>Invitation en attente</option><option>Actif</option>
          </select></label>
        </> },
      ]} onSave={fields => {
        const access = fields.get('access') === 'Actif' ? 'Actif' : 'Invitation en attente';
        const id = editor.dialog?.item?.id ?? crypto.randomUUID();
        const item: WireMember = { id, name: textField(fields, 'name') || 'Membre sans nom', email: textField(fields, 'email').toLowerCase(), access,
          role: textField(fields, 'role') };
        update(current => ({ ...current, members: upsertById(current.members, item) }));
        select(id); editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer le membre" name={editor.dialog.item.name}
      detail="Ses postes redeviendront vacants." close={editor.close} remove={() => {
        const id = editor.dialog?.item?.id;
        update(current => ({
          ...current, members: current.members.filter(item => item.id !== id),
          posts: current.posts.map(item => item.memberId === id ? { ...item, memberId: undefined } : item),
        }));
        editor.close();
      }} />}
  </div>;
}
