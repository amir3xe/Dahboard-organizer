import { useState } from 'react';
import { ArrowUpRight, Hash, Lock, Pencil } from 'lucide-react';
import { BatchReport, OutcomeList, type Report } from './wireframe-batch';
import { FieldPair, Segments, scopeTitle, type WorkspaceProps } from './wireframe-collection';
import { isEnrolled, participantName, recordDecision, scopeMatches, wireframeLink, type WireParticipant } from './wireframe-data';
import { EditForm } from './wireframe-forms';
import { bibLocked, bibRange, numberBook } from './wireframe-numbers';
import { participantLink } from './wireframe-registration-flow';
import { ExampleTable, Section, WireButton } from './wireframe-ui';

type Props = WorkspaceProps & { eventId: string; focusId: string };

export function BibRegister({ edition, scope, update, eventId, focusId }: Props) {
  const [assign, setAssign] = useState<WireParticipant[]>([]);
  const [report, setReport] = useState<Report>();
  const [chosen, setChosen] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [lookup, setLookup] = useState('');
  const [status, setStatus] = useState('Disponibles');
  const [editing, edit] = useState(false);
  const [offset, setOffset] = useState(0);
  const book = numberBook(edition);
  const { first, last } = bibRange(edition);
  const people = edition.participants.filter(person => isEnrolled(person) && scopeMatches(scope, person))
    .sort((a, b) => Number(b.id === focusId) - Number(a.id === focusId));
  const visible = people.filter(person => (participantName(person) + ' ' + person.bib).toLowerCase().includes(query.trim().toLowerCase()));
  const eligible = visible.filter(person => !bibLocked(edition, person));
  const selected = eligible.filter(person => chosen.includes(person.id));
  const options = ['Disponibles', 'Réservés', 'Attribués', 'Verrouillés'];
  const numbers = new Set<number>();
  const addRange = (start: number, end: number) => {
    for (let i = 0; i < Math.min(end - start + 1, 10000); i++) numbers.add(start + i);
  };
  addRange(first, last);
  book.reserved.forEach(range => addRange(range.first, range.last));
  book.invites.forEach(item => numbers.add(Number(item.bib)));
  book.used.forEach((_, number) => numbers.add(number));
  const groups: number[][] = [[], [], [], []];
  for (const n of [...numbers].sort((a, b) => a - b)) {
    const owner = book.used.get(n);
    const group = owner ? bibLocked(edition, owner) ? 3 : 2 : book.reservation(n) || book.invitation(n) ? 1 : 0;
    groups[group].push(n);
  }
  const list = groups[options.indexOf(status)].filter(n => !lookup || String(n).includes(lookup));
  const start = offset < list.length ? offset : 0;
  const labels = options.map((name, i) => name + ' · ' + groups[i].length);
  return <>
    <Section title={'Numéros de l’événement · ' + first + ' – ' + last}
      action={<WireButton icon={Pencil} label="Configurer la plage de numéros" onClick={() => edit(true)} />}>
      <div className="wire-toolbar">
        <Segments label="État des numéros" choices={labels} selected={labels[options.indexOf(status)]}
          change={label => { setStatus(options[labels.indexOf(label)]); setOffset(0); }} />
        <label>Rechercher un numéro<input type="search" inputMode="numeric" value={lookup} onChange={event => {
          const value = event.target.value.replace(/^#/, '').trim();
          setLookup(value); setOffset(0);
          const group = groups.findIndex(group => group.includes(Number(value)));
          if (group >= 0) setStatus(options[group]);
        }} /></label>
      </div>
      <div className="bib-index">
        {list.slice(start, start + 20).map(n => {
          const person = book.used.get(n);
          const code = <strong>#{n}</strong>;
          if (person) return <a key={n} href={participantLink(eventId, person)}>{code}{participantName(person)}</a>;
          const reserve = book.reservation(n);
          return reserve || book.invitation(n) ? <a key={n} href={wireframeLink(eventId, 'inscriptions', reserve, 'reservations')}>
            {code}{book.invitation(n)?.name || reserve?.name}</a> : <span key={n}>{code}</span>;
        })}
        {!list.length && <p>Aucun numéro</p>}
      </div>
      {list.length > 20 && <div className="wire-toolbar">
        <button type="button" disabled={!start} onClick={() => setOffset(start - 20)}>Précédent</button>
        <span>{start + 1} – {Math.min(start + 20, list.length)} / {list.length}</span>
        <button type="button" disabled={start + 20 >= list.length} onClick={() => setOffset(start + 20)}>Suivant</button>
      </div>}
    </Section>
    <Section title={'Attribution · ' + scopeTitle(edition, scope)}
      action={<WireButton primary icon={Hash} label="Attribuer à la sélection" disabled={!selected.length} onClick={() => setAssign(selected)} />}>
      <div className="wire-toolbar">
        <label>Participant ou numéro<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <div className="core-checks"><label><input type="checkbox" disabled={!eligible.length}
          checked={!!eligible.length && selected.length === eligible.length}
          onChange={event => setChosen(event.target.checked ? eligible.map(person => person.id) : [])} />Tout sélectionner · {eligible.length}</label></div>
        <span>{selected.length} sélectionné(s) · {visible.filter(person => !person.bib).length} sans numéro</span>
      </div>
      <ExampleTable columns={['Participant', 'Dossard', 'Attribution']} rows={visible.map(person => {
        const locked = bibLocked(edition, person);
        return [<div className="wire-participant">{!locked && <label><input type="checkbox" checked={chosen.includes(person.id)}
          aria-label={'Sélectionner ' + participantName(person)}
          onChange={event => setChosen(event.target.checked ? [...chosen, person.id] : chosen.filter(id => id !== person.id))} /></label>}
          <a className="wire-link" href={participantLink(eventId, person)}>{participantName(person)} <ArrowUpRight size={16} /></a></div>,
          person.bib ? '#' + person.bib : 'À attribuer',
          locked ? <span><Lock size={14} /> Verrouillé</span> :
            <WireButton icon={Hash} label={'Attribuer · ' + participantName(person)} onClick={() => setAssign([person])} />];
      })} />
    </Section>
    {editing && <EditForm title="Plage de numéros" steps={[{ title: 'Événement', fields: <>
      <p>Cette plage est commune aux courses. Les attributions et réservations existantes sont conservées.</p>
      <FieldPair><label>Premier numéro<input name="first" type="number" min="1" required defaultValue={first} /></label>
        <label>Dernier numéro<input name="last" type="number" min="1" required defaultValue={last} /></label></FieldPair>
    </> }]} close={() => edit(false)} onSave={fields => {
      const first = Number(fields.get('first')), last = Number(fields.get('last'));
      if (last < first || last - first >= 10000 || !Number.isSafeInteger(last)) throw Error('Choisissez une plage de 1 à 10 000 numéros.');
      update(current => ({ ...current, bibRange: { first, last } })); edit(false); setOffset(0);
    }} />}
    {!!assign.length && <AssignNumbers people={assign} edition={edition} scope={scope} update={update}
      close={() => setAssign([])} done={report => { setReport(report); setChosen([]); setAssign([]); }} />}
    {report && <BatchReport eventId={eventId} report={report} close={() => setReport(undefined)} />}
  </>;
}

function AssignNumbers({ people, edition, update, close, done }: WorkspaceProps & {
  people: WireParticipant[]; close: () => void; done: (report: Report) => void;
}) {
  const book = numberBook(edition);
  const { first, last } = bibRange(edition);
  const [manual, setManual] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [start, setStart] = useState(String(first));
  let candidate = Number(start);
  const taken = new Set<number>();
  const rows = people.map(person => {
    const invite = book.invites.find(item => item.id === person.invitationId);
    let bib = values[person.id] ?? '';
    if (!manual) {
      if (invite) bib = invite.bib;
      else {
        while (candidate <= last && (book.used.has(candidate) || book.reservation(candidate) || book.invitation(candidate))) candidate++;
        bib = candidate <= last ? String(candidate++) : '';
      }
    }
    const error = !bib ? 'Numéro manquant' : book.issue(person, bib) || (taken.has(Number(bib)) ? 'Numéro en double' : '');
    taken.add(Number(bib));
    return { name: participantName(person), person, bib, error, reason: error || (person.bib ? '#' + person.bib + ' → ' : '') + '#' + bib };
  });
  return <EditForm title="Attribution des dossards" close={close} saveLabel="Confirmer l’attribution" steps={[
    { title: 'Numérotation', fields: <>
      <label>Mode<select name="mode" onChange={event => setManual(event.target.value === 'manual')}>
        <option value="auto">Automatique</option><option value="manual">Manuel</option></select></label>
      {manual ? people.map(person => <label key={person.id}>{participantName(person)}
        <input required inputMode="numeric" value={values[person.id] ?? ''}
          onChange={event => setValues({ ...values, [person.id]: event.target.value.trim() })} /></label>) :
        <label>À partir du numéro<input name="start" required type="number" min={first} max={last} value={start} onChange={event => setStart(event.target.value)} /></label>}
      <p>Les numéros se verrouillent à la confirmation du dossier ou à la remise.</p>
      <OutcomeList rows={rows} />
    </>, review: rows.map(row => [row.name, row.reason]), problem: rows.find(row => row.error)?.error },
  ]} onSave={() => {
    const result = rows.map(row => ({ ...row, person: { ...row.person, bib: row.bib, history: recordDecision(row.person, 'Attribution du dossard', row.reason) } }));
    update(current => ({ ...current, participants: current.participants.map(person => result.find(row => row.person.id === person.id)?.person ?? person) }));
    done({ title: result.length + ' attribution(s)', rows: result });
  }} />;
}
