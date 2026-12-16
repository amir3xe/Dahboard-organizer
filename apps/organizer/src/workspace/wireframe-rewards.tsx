import { ArrowUpRight, Gift, ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import { Panel } from './dialog';
import { coverPhoto } from './uploads';
import { ConfirmRemoval, EditForm } from './wireframe-forms';
import { rewardScopeKey, scopeMatches, upsertById, wireframeLink, type ChangeWireEdition, type RewardScope, type WireCourse, type WireEdition, type WireReward } from './wireframe-data';
import { categoriesFor, RewardScopeTree, scopeLabel } from './wireframe-reward-scope';
import { ExampleTable, WireButton, useItemEditor } from './wireframe-ui';

const divisions = { general: 'Général', women: 'Femmes', men: 'Hommes' };
const formatAmount = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });

function audienceLabel(rule: WireReward) {
  if (rule.audience === 'participants') return 'Tous les inscrits';
  if (rule.audience === 'finishers') return 'Tous les finishers';
  const from = rule.rankFrom || '—';
  const ranks = rule.rankTo && rule.rankTo !== from ? `Rangs ${from} à ${rule.rankTo}` : `Rang ${from}`;
  return `${ranks} · ${divisions[rule.division]}`;
}

function CategoryField({ categories, value, onChange }: { categories: string[]; value: string; onChange: (value: string) => void }) {
  return <label>Catégorie<select value={value} onChange={event => onChange(event.target.value)}>
    <option value="">Toutes les catégories</option>
    {categories.map(category => <option key={category}>{category}</option>)}
  </select></label>;
}

function RewardPreview({ draft, courses }: { draft: WireReward; courses: WireCourse[] }) {
  const details = [draft.lot.trim(), draft.amount && formatAmount.format(Number(draft.amount)) + ' DZD',
    draft.stock && formatAmount.format(Number(draft.stock)) + (Number(draft.stock) === 1 ? ' unité' : ' unités')].filter(Boolean);

  return <div className="wire-reward-preview">
    <h3>Aperçu en direct</h3>
    <div className="wire-reward-card">
      <div className="wire-reward-card-image">
        {draft.image ? <Image src={draft.image} alt="" width={560} height={300} unoptimized /> : <Gift size={38} aria-hidden="true" />}
      </div>
      <div className="wire-reward-card-body">
        <strong>{draft.name.trim() || 'Nom de la récompense'}</strong>
        {draft.description.trim() && <p>{draft.description.trim()}</p>}
        {details.length > 0 && <p>{details.join(' · ')}</p>}
      </div>
    </div>
    <div className="wire-reward-summary" aria-live="polite">
      <h4>Résumé</h4>
      <strong>{audienceLabel(draft)}</strong>
      {draft.scopes.length ? <ul>{draft.scopes.map(target => <li key={rewardScopeKey(target)}>{scopeLabel(courses, target)}</li>)}</ul>
        : <p>Aucun périmètre sélectionné.</p>}
    </div>
  </div>;
}

function RewardForm({ courses, original, initialScope, close, save }: {
  courses: WireCourse[]; original?: WireReward; initialScope: RewardScope;
  close: () => void; save: (rule: WireReward) => void;
}) {
  const [draft, setDraft] = useState<WireReward>(() => original ?? {
    id: '', scopes: [initialScope], name: '', description: '', image: '', stock: '', lot: '', amount: '',
    audience: 'participants', division: 'general', rankFrom: '', rankTo: '',
  });
  const [reading, setReading] = useState(false);
  const [imageError, setImageError] = useState('');
  const ranking = draft.audience === 'ranking';
  const change = (fields: Partial<WireReward>) => setDraft(current => ({ ...current, ...fields }));

  async function importImage(file: File) {
    setReading(true);
    setImageError('');
    try { change({ image: await coverPhoto(file) }); }
    catch (problem) { setImageError(problem instanceof Error ? problem.message : 'Visuel illisible.'); }
    finally { setReading(false); }
  }

  return <EditForm title={original ? 'Modifier la récompense' : 'Nouvelle récompense'} close={close} busy={reading}
    preview={<RewardPreview draft={draft} courses={courses} />} steps={[
    { title: 'Quoi', fields: <>
      <label className="wire-reward-upload"><ImagePlus size={19} aria-hidden="true" /> Visuel
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={reading} onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) void importImage(file);
        }} />
      </label>
      {draft.image && !reading && <WireButton icon={Trash2} label="Retirer le visuel" onClick={() => change({ image: '' })} />}
      {reading && <p role="status">Préparation du visuel…</p>}
      {imageError && <p className="alert" role="alert">{imageError}</p>}
      <label>Nom<input name="name" value={draft.name} onChange={event => change({ name: event.target.value })} /></label>
      <label>Description<textarea name="description" rows={2} value={draft.description}
        onChange={event => change({ description: event.target.value })} /></label>
      <div className="wire-fields wire-fields-pair">
        <label>Lot<input name="lot" value={draft.lot} onChange={event => change({ lot: event.target.value })} /></label>
        <label>Prime en DZD<input name="amount" type="number" min="0" step="0.01" value={draft.amount}
          onChange={event => change({ amount: event.target.value })} /></label>
      </div>
      <label>Stock<input name="stock" type="number" min="0" value={draft.stock} onChange={event => change({ stock: event.target.value })} /></label>
    </> },
    { title: 'Où', fields: <RewardScopeTree courses={courses} selected={draft.scopes} change={scopes => change({ scopes })} /> },
    { title: 'Pour qui', fields: <>
      <label>Attribution<select value={draft.audience} onChange={event => change({ audience: event.target.value as WireReward['audience'] })}>
        <option value="participants">Tous les inscrits</option><option value="finishers">Tous les finishers</option><option value="ranking">Par classement</option>
      </select></label>
      {ranking && <>
        <label>Classement<select value={draft.division} onChange={event => change({ division: event.target.value as WireReward['division'] })}>
          <option value="general">Général</option><option value="women">Femmes</option><option value="men">Hommes</option>
        </select></label>
        <div className="wire-fields wire-fields-pair">
          <label>Premier rang<input type="number" min="1" value={draft.rankFrom} onChange={event => change({ rankFrom: event.target.value })} /></label>
          <label>Dernier rang (facultatif)<input type="number" min="1" value={draft.rankTo} onChange={event => change({ rankTo: event.target.value })} /></label>
        </div>
      </>}
    </> },
  ]} onSave={() => {
    const name = draft.name.trim();
    if (!name) throw Error('Renseignez le nom de la récompense.');
    if (!draft.scopes.length) throw Error('Sélectionnez au moins un périmètre dans l’étape Où.');
    if (draft.stock && (!Number.isSafeInteger(Number(draft.stock)) || Number(draft.stock) < 0)) throw Error('Renseignez un stock entier positif ou nul.');
    if (draft.amount && (!Number.isFinite(Number(draft.amount)) || Number(draft.amount) <= 0)) throw Error('La prime doit être supérieure à zéro.');
    if (ranking) {
      const first = Number(draft.rankFrom);
      const last = Number(draft.rankTo || draft.rankFrom);
      if (!Number.isSafeInteger(first) || first < 1 || !Number.isSafeInteger(last) || last < first) {
        throw Error('Renseignez un premier rang valide et, au besoin, un dernier rang supérieur ou égal.');
      }
    }
    save({ ...draft, id: draft.id || crypto.randomUUID(), name, lot: draft.lot.trim(), description: draft.description.trim(),
      rankFrom: ranking ? draft.rankFrom : '', rankTo: ranking ? draft.rankTo : '', division: ranking ? draft.division : 'general' });
  }} />;
}

export function WireRewards({ edition, scope, select, update, eventId }: {
  eventId: string;
  edition: WireEdition; scope: RewardScope; select: (scope: RewardScope) => void; update: ChangeWireEdition;
}) {
  const { courses, rewards } = edition;
  const editor = useItemEditor<WireReward>();
  const dialog = editor.dialog;
  const course = courses.find(item => item.id === scope.courseId);
  const categories = categoriesFor(courses, scope.courseId);
  const filter = { ...scope, category: categories.includes(scope.category) ? scope.category : '' };
  const shown = rewards.filter(rule => rule.scopes.some(target => scopeMatches(filter, target, true) &&
    (!target.category || ((!filter.category || target.category === filter.category) && (!course || categories.includes(target.category))))));

  const [choosingCourse, setChoosingCourse] = useState(false);
  const assignmentLink = (courseId: string) => wireframeLink(eventId, 'terrain', { courseId, waveId: scope.waveId }, 'Attributions');
  return <div className="wire-rewards">
    <div className="wire-toolbar">
      <div className="wire-filters" role="group" aria-label="Périmètre des récompenses">
        {!course && <label>Course<select value={filter.courseId} onChange={event => {
          const courseId = event.target.value;
          select({ courseId, waveId: '', category: categoriesFor(courses, courseId).includes(filter.category) ? filter.category : '' });
        }}>
          <option value="">Toutes les courses</option>
          {courses.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}
        </select></label>}
        {course && course.waves.length > 0 && <label>SAS<select value={filter.waveId} onChange={event => select({ ...filter, waveId: event.target.value })}>
          <option value="">Tous les SAS</option>
          {course.waves.map(wave => <option value={wave.id} key={wave.id}>{wave.name}</option>)}
        </select></label>}
        <CategoryField categories={categories} value={filter.category} onChange={category => select({ ...filter, category })} />
      </div>
      <WireButton icon={Plus} label="Créer une récompense" primary onClick={editor.add} />
    </div>
    {courses.length > 0 && (course || courses.length === 1 ? <a className="wire-link" href={assignmentLink(course?.id ?? courses[0].id)}>
      Suivre les attributions <ArrowUpRight size={16} aria-hidden="true" />
    </a> : <button type="button" className="wire-text-button" onClick={() => setChoosingCourse(true)}>
      Suivre les attributions <ArrowUpRight size={16} aria-hidden="true" />
    </button>)}
    {choosingCourse && <Panel centered title="Attributions par course" close={() => setChoosingCourse(false)}>
      <nav className="event-destinations" aria-label="Attributions par course">
        {courses.map(item => <a key={item.id} href={assignmentLink(item.id)}>{item.name}<ArrowUpRight size={16} aria-hidden="true" /></a>)}
      </nav>
    </Panel>}
    <div className="wire-breakdown" aria-label="Répartition par course">
      {courses.map(item => {
        const count = shown.filter(rule => rule.scopes.some(target =>
          (!target.courseId || target.courseId === item.id) && (!target.category || item.categories?.includes(target.category)))).length;
        if (course && course.id !== item.id) return null;
        return <button type="button" key={item.id} aria-pressed={course?.id === item.id}
          onClick={() => select({ ...filter, courseId: course ? '' : item.id, waveId: '' })}>
          <strong>{item.name}</strong><span>{count} récompense{count > 1 ? 's' : ''}</span>
        </button>;
      })}
    </div>
    <ExampleTable columns={['Récompense', 'Périmètre', 'Bénéficiaires', 'Actions']} rows={shown.map(rule => [
      <span className="wire-reward-label"><strong>{rule.name}</strong>{(rule.amount || rule.lot) && <small>
        {[rule.amount && formatAmount.format(Number(rule.amount)) + ' DZD', rule.lot].filter(Boolean).join(' · ')}
      </small>}</span>,
      <span className="wire-reward-label">{rule.scopes.map(target => <span key={rewardScopeKey(target)}>{scopeLabel(courses, target)}</span>)}</span>,
      audienceLabel(rule),
      <div className="wire-reward-actions">
        <WireButton icon={Pencil} label={'Modifier ' + rule.name} onClick={() => editor.edit(rule)} />
        <WireButton icon={Trash2} label={'Supprimer ' + rule.name} onClick={() => editor.remove(rule)} />
      </div>,
    ])} />
    {dialog?.action === 'edit' && <RewardForm courses={courses} initialScope={filter} original={dialog.item} close={editor.close}
      save={rule => { update(current => ({ ...current, rewards: upsertById(current.rewards, rule) })); editor.close(); }} />}
    {dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer la récompense" name={dialog.item.name} confirmLabel="Bouton"
      close={editor.close} remove={() => {
        update(current => ({ ...current, rewards: current.rewards.filter(rule => rule.id !== dialog.item.id) }));
        editor.close();
      }} />}
  </div>;
}
