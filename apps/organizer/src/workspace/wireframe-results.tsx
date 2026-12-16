import { useState } from 'react';
import { ArrowUpRight, Check, Download, Upload } from 'lucide-react';

import { paused } from './wireframe-field-log';
import { Choice, FieldPair, Segments, type WorkspaceProps } from './wireframe-collection';
import { isEnrolled, participantName, rewardsLink, scopeMatches, upsertById, wireframeLink,
  type RewardAssignment, type Standings, type WireCourse, type WireEdition, type WireResult } from './wireframe-data';
import { ConfirmRemoval, EditForm, textField as field } from './wireframe-forms';
import { AddAction, ExampleTable, RowActions, Section, WireButton, useItemEditor } from './wireframe-ui';

const statuses = ['Classé', 'Abandon', 'Disqualifié', 'Non partant'] as const;
const decisions = ['À remettre', 'Attribuée', 'Remise'] as const;

function hasRankData(item: WireResult) {
  return Boolean(item.position || item.time || item.gunTime);
}

function resultRows(edition: WireEdition, courseId: string) {
  return edition.results.filter(item => item.courseId === courseId).map(result => {
    const person = edition.participants.find(item => item.id === result.participantId);
    const ranked = (result.status ?? 'Classé') === 'Classé';
    return {
      ...result, name: result.name || (person ? participantName(person) : 'Résultat sans nom'),
      category: result.category ?? person?.category ?? '', waveId: result.waveId ?? person?.waveId ?? '',
      bib: result.bib ?? person?.bib ?? '', status: result.status ?? 'Classé', ranked,
    };
  }).sort((left, right) => Number(right.ranked) - Number(left.ranked) ||
    ((Number(left.position) || Infinity) - (Number(right.position) || Infinity)) ||
    (left.time || left.gunTime || '99:99:99').localeCompare(right.time || right.gunTime || '99:99:99'));
}

export function ResultsBoard({ edition, course, scope, update, eventId, initialAssignments }: WorkspaceProps & {
  course: WireCourse; eventId: string; initialAssignments: boolean;
}) {
  const tab = initialAssignments ? 'Attribution des récompenses' : 'Classement';
  const setTab = (next: string) => {
    location.hash = wireframeLink(eventId, 'terrain', scope, next === 'Classement' ? 'Résultats' : 'Attributions');
  };
  const [exporting, setExporting] = useState(false);
  const [category, selectCategory] = useState('');
  const [status, selectStatus] = useState('');
  const [division, selectDivision] = useState('');
  const editor = useItemEditor<WireResult>();
  const all = resultRows(edition, course.id);
  const visible = all.filter(item => scopeMatches(scope, item));
  const matching = visible.filter(item => (!category || item.category === category) && (!division || item.division === division));
  const rows = matching.filter(item => !status || item.status === status);
  const ranks = matching.filter(item => item.ranked && hasRankData(item));
  const narrowed = !!(scope.waveId || category || division);
  return <>
    <Segments label="Résultats de la course" choices={['Classement', 'Attribution des récompenses']} selected={tab} change={setTab} />
    <StandingsPanel edition={edition} update={update} course={course} eventId={eventId} />
    {tab === 'Classement' ? <Section title="Classement" action={<AddAction label="Ajouter un résultat" action={editor.add} />}>
      <div className="wire-filters">
        <label>Catégorie<select value={category} onChange={event => selectCategory(event.target.value)}>
          <option value="">Toutes les catégories</option>
          {[...new Set([...(course.categories ?? []), ...visible.map(item => item.category).filter(Boolean)])]
            .map(value => <option key={value}>{value}</option>)}
        </select></label>
        <label>Classement<select value={division} onChange={event => selectDivision(event.target.value)}>
          <option value="">Général</option><option value="women">Femmes</option><option value="men">Hommes</option>
        </select></label>
        <label>État<select value={status} onChange={event => selectStatus(event.target.value)}>
          <option value="">Tous les états</option>{statuses.map(value => <option key={value}>{value}</option>)}
        </select></label>
      </div>
      <div className="workflow-counts" aria-label="Bilan des résultats">
        {statuses.map(value => <span key={value}>{value} · {visible.filter(item => item.status === value).length}</span>)}
      </div>
      <ExampleTable columns={['Rang', 'Participant', 'SAS / catégorie', 'Temps puce', 'Temps officiel', 'État', 'Actions']}
        rows={rows.map(item => [
          item.ranked && hasRankData(item) ? (!narrowed && item.position) || ranks.indexOf(item) + 1 : '—',
          <span className="wire-reward-label"><strong>{item.name}</strong>{item.bib && <small>#{item.bib}</small>}</span>,
          [course.waves.find(wave => wave.id === item.waveId)?.name, item.category].filter(Boolean).join(' · ') || '—',
          item.time || '—', item.gunTime || '—', item.status,
          <RowActions name={item.name} edit={() => editor.edit(item)} remove={() => editor.remove(item)} />,
        ])} />
      <div className="wire-actions">
        <a className="wire-link" href={wireframeLink(eventId, 'terrain', scope) + '&cible=' + encodeURIComponent('Chronométrage')}>
          Import du chronométrage <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        {rows.length > 0 && <WireButton icon={Download} label="Préparer l’export du classement" onClick={() => setExporting(true)} />}
      </div>
    </Section> : <Assignments edition={edition} scope={scope} course={course} update={update} eventId={eventId} />}
    {exporting && <EditForm title="Préparer l’export du classement" close={() => setExporting(false)} steps={[
      { title: 'Sélection', fields: <><p>{course.name} · {rows.length} résultat(s) dans la sélection</p>
        <Choice label="Format du fichier" name="format" options={['CSV', 'Excel']} /></> },
    ]} onSave={() => setExporting(false)} />}
    {editor.dialog?.action === 'edit' && <ResultForm course={course} edition={edition} scope={scope} original={editor.dialog.item}
      close={editor.close} save={item => {
        update(current => ({ ...current, results: upsertById(current.results, item) }));
        editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title="Supprimer le résultat" name={editor.dialog.item.name || 'Résultat'}
      close={editor.close} remove={() => {
        const id = editor.dialog?.item?.id;
        update(current => ({ ...current, results: current.results.filter(item => item.id !== id) }));
        editor.close();
      }} />}
  </>;
}

export function resultsReview(edition: WireEdition, course: WireCourse) {
  const rows = resultRows(edition, course.id);
  const signature = JSON.stringify(rows.map(row => [row.id, row.name, row.bib, row.status, row.position, row.time, row.gunTime ?? '',
    row.waveId, row.division, row.category, row.participantId]));
  const versions = edition.standings?.filter(item => item.courseId === course.id) ?? [];
  const latest = versions[0];
  const published = versions.find(item => item.published);
  const validated = latest?.signature === signature;
  const current = validated && !!latest.published;
  const { review } = awardPlan(edition, course);
  const status = !rows.length ? 'Aucun résultat' : !validated ? latest ? 'À revalider' : 'Provisoire' : current ? 'Diffusé' : 'Validé';
  return { rows, signature, versions, latest, published, validated, current, status, review };
}

function StandingsPanel({ edition, update, course, eventId }: Omit<WorkspaceProps, 'scope'> & { course: WireCourse; eventId: string }) {
  const [editing, setEditing] = useState(false);
  const { rows, signature, versions, latest, validated, current, status, review } = resultsReview(edition, course);
  const action = validated ? 'Diffuser le classement' : 'Valider le classement';
  const incomplete = rows.filter(row => row.ranked && !hasRankData(row)).length;
  const version = validated ? latest.version : versions.length + 1;
  const hold = paused(edition, course.id);
  const open = edition.incidents?.filter(item => item.courseId === course.id && !item.resolved).length ?? 0;
  return <Section title={'Classement général · ' + status}
    action={!!rows.length && !current && !hold && <WireButton icon={validated ? Upload : Check} label={action} onClick={() => setEditing(true)} />}>
    <div className="wire-actions">
      <strong>{course.name} · {rows.length} résultat(s) · Tous les départs</strong>
      {!!review.length && <a className="wire-link" href={wireframeLink(eventId, 'terrain', { courseId: course.id, waveId: '' }, 'Attributions')}>
        Lots à revoir · {review.length}</a>}
      <a className="wire-link" href={wireframeLink(eventId, 'accueil', undefined, 'cloture')}>Clôture</a>
    </div>
    {hold && <p>{hold}</p>}
    {!!incomplete && <p>Temps ou rang à compléter · {incomplete}</p>}
    {versions.map(item => <details key={item.version}>
      <summary>Version {item.version} · {item.published ? 'Diffusée le ' + item.published : 'Validée le ' + item.validated}</summary>
      <ExampleTable columns={['Rang', 'Participant', 'Dossard', 'Temps puce', 'Temps officiel', 'État']}
        rows={item.rows.map(row => [row.rank, row.name, row.bib, row.time, row.gunTime, row.status])} />
    </details>)}
    {editing && <EditForm title={action} close={() => setEditing(false)} saveLabel={action} steps={[
      { title: 'Vérification', review: [['Course', course.name], ['Version', String(version)], ['Résultats', String(rows.length)]], fields: <>
        <p>Version {version} · {course.name} · Tous les départs</p>
        <p>{rows.length} résultat(s) · {open} incident(s) ouvert(s) · {review.length} lot(s) à revoir</p>
        <p>{validated ? 'La version diffusée restera consultable après correction.' : 'Une modification des temps ou des rangs demandera une nouvelle validation.'}</p>
      </> },
    ]} onSave={() => {
      if (incomplete) throw Error('Complétez les temps ou les rangs avant validation.');
      const recorded = new Date().toLocaleString('fr-FR');
      const entry: Standings = { courseId: course.id, version, validated: recorded, signature,
        rows: rows.map((row, index) => ({ name: row.name, bib: row.bib, time: row.time, gunTime: row.gunTime || '',
          rank: row.ranked ? row.position || String(index + 1) : '—', status: row.status })) };
      update(previous => ({ ...previous, standings: validated ?
        previous.standings?.map(item => item.courseId === course.id && item.version === version ? { ...item, published: recorded } : item) :
        [entry, ...(previous.standings ?? [])] }));
      setEditing(false);
    }} />}
  </Section>;
}

function ResultForm({ edition, course, scope, original, close, save }: Omit<WorkspaceProps, 'update'> & {
  course: WireCourse; original?: WireResult; close: () => void; save: (result: WireResult) => void;
}) {
  const [participant, setParticipant] = useState(original?.participantId ?? '');
  const [status, setStatus] = useState<WireResult['status']>(original?.status ?? 'Classé');
  const people = edition.participants.filter(item => item.id === original?.participantId ||
    (scopeMatches(scope, item) && isEnrolled(item)));
  const person = people.find(item => item.id === participant);
  return <EditForm title={original ? 'Modifier le résultat' : 'Ajouter un résultat'} close={close} steps={[
    { title: 'Participant', fields: <>
      <label>Inscription<select name="participant" value={participant} onChange={event => setParticipant(event.target.value)}>
        <option value="">Saisie libre</option>
        {people.map(item => <option key={item.id} value={item.id}>{participantName(item)}</option>)}
      </select></label>
      {person ? <p>{[participantName(person), person.bib && '#' + person.bib, person.category].filter(Boolean).join(' · ')}</p> : <>
        <FieldPair><label>Nom<input name="name" defaultValue={original?.name} /></label>
          <label>Dossard<input name="bib" defaultValue={original?.bib} /></label></FieldPair>
        <FieldPair><label>SAS<select name="wave" defaultValue={original?.waveId ?? scope.waveId}>
          <option value="">Sans SAS</option>{course.waves.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label><label>Catégorie<select name="category" defaultValue={original?.category ?? ''}>
          <option value="">Sans catégorie</option>{(course.categories ?? []).map(value => <option key={value}>{value}</option>)}
        </select></label></FieldPair>
      </>}
      <label>Classement par sexe<select name="division" defaultValue={original?.division ?? ''}>
        <option value="">Non renseigné</option><option value="women">Femmes</option><option value="men">Hommes</option>
      </select></label>
    </> },
    { title: 'Temps et état', fields: <>
      <label>État du résultat<select name="status" value={status} onChange={event => setStatus(statuses.find(value => value === event.target.value))}>
        {statuses.map(value => <option key={value}>{value}</option>)}
      </select></label>
      <FieldPair><label>Temps puce<input name="chip" defaultValue={original?.time} placeholder="HH:MM:SS" /></label>
        <label>Temps officiel<input name="gun" defaultValue={original?.gunTime} placeholder="HH:MM:SS" /></label></FieldPair>
      {status === 'Classé' && <label>Rang général<input type="number" min="1" name="position" defaultValue={original?.position} /></label>}
      <label>Motif ou note<textarea name="note" defaultValue={original?.note} rows={3} /></label>
    </> },
  ]} onSave={fields => {
    const name = person ? participantName(person) : field(fields, 'name');
    const position = status === 'Classé' ? field(fields, 'position') : '';
    const time = field(fields, 'chip');
    const gunTime = field(fields, 'gun');
    const division = field(fields, 'division');
    if (!name) throw Error('Sélectionnez une inscription ou saisissez le nom du participant.');
    if (position && !/^[1-9]\d*$/.test(position)) throw Error('Saisissez un rang entier positif.');
    if ([time, gunTime].some(value => value && !/^\d{2}:[0-5]\d:[0-5]\d$/.test(value))) throw Error('Utilisez le format HH:MM:SS.');
    if (person && edition.results.some(entry => entry.courseId === course.id && entry.participantId === person.id && entry.id !== original?.id)) {
      throw Error('Ce participant a déjà un résultat pour cette course.');
    }
    save({
      id: original?.id ?? crypto.randomUUID(), courseId: course.id, participantId: person?.id, name,
      waveId: person?.waveId ?? field(fields, 'wave'), category: person?.category ?? field(fields, 'category'),
      bib: person?.bib ?? field(fields, 'bib'), division: division === 'women' || division === 'men' ? division : undefined,
      position, time, gunTime, status, note: field(fields, 'note'),
    });
  }} />;
}

function awardPlan(edition: WireEdition, course: WireCourse) {
  const ranked = resultRows(edition, course.id).filter(item => item.ranked);
  const suggestions = new Map<string, RewardAssignment>();
  for (const reward of edition.rewards) {
    for (const target of reward.scopes.filter(target => !target.courseId || target.courseId === course.id)) {
      const matches = (item: { waveId: string; category?: string }) =>
        (!target.waveId || target.waveId === item.waveId) && (!target.category || target.category === item.category);
      const candidates = reward.audience === 'participants' ? edition.participants.filter(person =>
        person.courseId === course.id && isEnrolled(person) && matches(person))
        .map(person => ({ id: person.id, waveId: person.waveId, name: participantName(person) })) :
        ranked.filter(item => matches(item) && (reward.division === 'general' || reward.division === item.division) &&
          (reward.audience === 'finishers' || hasRankData(item)))
          .filter((item, index) => {
            if (reward.audience === 'finishers') return true;
            const subgroup = target.waveId || target.category || reward.division !== 'general';
            const rank = subgroup ? index + 1 : Number(item.position) || index + 1;
            return rank >= Number(reward.rankFrom) && rank <= Number(reward.rankTo || reward.rankFrom);
          })
          .map(item => ({ id: item.participantId ?? item.id, waveId: item.waveId, name: item.name }));
      for (const person of candidates) {
        const id = JSON.stringify([course.id, reward.id, person.id]);
        const result = reward.audience === 'participants' ? undefined : ranked.find(row => (row.participantId ?? row.id) === person.id);
        const basis = result && JSON.stringify([result.position, result.time, result.gunTime, result.status, result.waveId, result.category]);
        suggestions.set(id, { id, basis, courseId: course.id, waveId: person.waveId, rewardId: reward.id,
          rewardName: reward.name, recipient: person.name, state: 'À remettre', note: '' });
      }
    }
  }
  const saved = edition.assignments.filter(item => item.courseId === course.id);
  const review = saved.filter(item => {
    const candidate = suggestions.get(item.id);
    return !candidate || candidate.basis !== item.basis || candidate.recipient !== item.recipient || candidate.rewardName !== item.rewardName;
  });
  return { suggestions, saved, review };
}

function Assignments({ edition, course, scope, update, eventId }: WorkspaceProps & { course: WireCourse; eventId: string }) {
  const [editing, setEditing] = useState<RewardAssignment>();
  const [lot, setLot] = useState('');
  const { suggestions, saved, review } = awardPlan(edition, course);
  const rows = [...suggestions.values()].map(item => {
    const decision = saved.find(entry => entry.id === item.id);
    return { ...item, state: decision?.state ?? item.state, note: decision?.note ?? '' };
  }).concat(saved.filter(item => !suggestions.has(item.id))).filter(item => scopeMatches(scope, item) && (!lot || item.rewardId === lot));
  const lots = [...new Map([...suggestions.values(), ...saved].map(item => [item.rewardId, item.rewardName]))];
  return <Section title="Attribution des récompenses" action={<a className="wire-link" href={rewardsLink(eventId, scope)}>
    Règles et lots <ArrowUpRight size={16} aria-hidden="true" /></a>}>
    <div className="wire-filters"><label>Récompense<select value={lot} onChange={event => setLot(event.target.value)}>
      <option value="">Toutes les récompenses</option>
      {lots.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select></label></div>
    <ExampleTable columns={['Bénéficiaire', 'Récompense', 'État', 'Action']} rows={rows.map(item => [
      item.recipient, item.rewardName, item.state + (review.some(entry => entry.id === item.id) ? ' · À revoir' : ''),
      <WireButton icon={Check} label={'Vérifier l’attribution · ' + item.recipient + ' · ' + item.rewardName} onClick={() => setEditing(item)} />,
    ])} />
    {editing && <EditForm title="Vérifier l’attribution" close={() => setEditing(undefined)} steps={[
      { title: 'Bénéficiaire et lot', fields: <>
        <p>{editing.recipient} · {editing.rewardName}</p>
        {suggestions.has(editing.id) && review.some(entry => entry.id === editing.id) && <p>Le résultat ou le lot a changé depuis l’attribution.</p>}
        {!suggestions.has(editing.id) && <p className="core-notice">Ce bénéficiaire ne figure plus parmi les propositions pour ce lot.</p>}
      </> },
      { title: 'Décision', fields: <>
        <Choice label="État de l’attribution" name="state" options={[...decisions]} value={editing.state} />
        <label>Note<textarea name="note" rows={3} defaultValue={editing.note} /></label>
      </> },
    ]} onSave={fields => {
      const state = decisions.find(value => value === field(fields, 'state')) ?? 'À remettre';
      if (!suggestions.has(editing.id) && state !== 'À remettre') throw Error('Replacez cette attribution à l’état « À remettre ».');
      update(current => ({ ...current, assignments: state === 'À remettre'
        ? current.assignments.filter(item => item.id !== editing.id)
        : upsertById(current.assignments, { ...editing, state, note: field(fields, 'note') }) }));
      setEditing(undefined);
    }} />}
  </Section>;
}
