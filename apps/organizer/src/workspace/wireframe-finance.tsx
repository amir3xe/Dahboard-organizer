import { useState, type ReactNode } from 'react';
import { ArrowUpRight, Pencil, RotateCcw, X } from 'lucide-react';

import { Choice, Collection, FieldPair, scopeTitle, Segments, type WorkspaceProps } from './wireframe-collection';
import {
  participantName, scopeMatches, upsertById, wireframeLink, type WireDiscount, type WireParticipant,
  type WireScope, type WireTransaction,
} from './wireframe-data';
import { EditForm, ScopeFields, textField as field } from './wireframe-forms';
import { financialTotals, money, refundable } from './wireframe-financial-totals';
import { participantLink } from './wireframe-registration-flow';
import { AddAction, ExampleTable, Section, WireButton } from './wireframe-ui';

const states: WireTransaction['state'][] = ['En attente', 'Confirmé', 'Échoué'];
const currencies = ['DZD', 'EUR', 'USD'];
const methods = ['SATIM', 'Virement', 'Espèces', 'Paiement externe', 'Autre'];

export function WireFinance({ edition, scope, update, eventId, target, filters, participantId }: WorkspaceProps & {
  participantId: string;
  eventId: string; target: string; filters: ReactNode;
}) {
  const tabs = ['Transactions', 'Remboursements', 'Réductions'];
  const destinations = ['', 'remboursements', 'reductions'];
  const tab = tabs[destinations.indexOf(target)] ?? tabs[0];
  const setTab = (name: string) => {
    const person = targetPerson && name !== 'Réductions' ? '&participant=' + encodeURIComponent(targetPerson.id) : '';
    location.hash = wireframeLink(eventId, 'finances', scope, destinations[tabs.indexOf(name)]) + person;
  };
  const [state, setState] = useState('');
  const [query, setQuery] = useState('');
  const [selected, select] = useState('');
  const [dialog, setDialog] = useState<{ entry?: WireTransaction; source?: WireTransaction }>();
  const targetPerson = edition.participants.find(person => person.id === (participantId || target));
  const entries = edition.transactions.filter(entry => targetPerson
    ? entry.participantId === targetPerson.id : scopeMatches(scope, entry));
  const term = query.trim().toLowerCase();
  const rows = entries.filter(entry => (!state || entry.state === state) &&
    (tab !== 'Remboursements' || entry.refundOf) && [entry.payer, entry.reference, entry.courseLabel, entry.discountCode,
      edition.participants.find(person => person.id === entry.participantId)?.name].join(' ').toLowerCase().includes(term));
  const chosen = rows.find(entry => entry.id === selected) ?? rows[0];
  const source = chosen?.refundOf ? edition.transactions.find(entry => entry.id === chosen.refundOf) : undefined;
  const person = edition.participants.find(item => item.id === chosen?.participantId);
  const people = targetPerson ? [targetPerson] : edition.participants.filter(item => scopeMatches(scope, item));
  const refundSources = entries.filter(entry => !entry.refundOf && entry.state === 'Confirmé' && refundable(edition.transactions, entry) > 0);
  const [chooseRefund, setChooseRefund] = useState(false);
  return <>
    <Segments label="Gestion financière" choices={tabs} selected={tab} change={setTab} />
    {tab === 'Réductions' ? <>
      <div className="wire-filters">{filters}</div>
      <Discounts edition={edition} scope={scope} update={update} />
    </> : <>
      <div className="wire-toolbar">
        <div className="wire-filters">{targetPerson ? <div className="wire-actions">
          <a className="wire-link" href={participantLink(eventId, targetPerson)}>{participantName(targetPerson)}
            <ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className="wire-scope-reset" href={wireframeLink(eventId, 'finances', targetPerson, tab === 'Remboursements' ? 'remboursements' : '')}
            aria-label="Afficher toutes les transactions du périmètre"><X size={16} aria-hidden="true" /></a>
        </div> : filters}
          <label>Participant ou référence<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
          <label>État<select value={state} onChange={event => setState(event.target.value)}>
            <option value="">Tous les états</option>{states.map(value => <option key={value}>{value}</option>)}
          </select></label>
        </div>
        {tab === 'Transactions' && people.length > 0 && <AddAction label="Enregistrer un paiement" action={() => setDialog({})} />}
        {tab === 'Remboursements' && refundSources.length > 0 &&
          <AddAction label="Préparer un remboursement" action={() => setChooseRefund(true)} />}
      </div>
      <Section title="Suivi des recettes">
        {entries.length ? <ExampleTable columns={['Devise', 'Encaissé', 'Remboursé', 'Recettes nettes', 'Remboursements en attente']}
          rows={financialTotals(entries).map(({ currency, received, refunded, net, pendingRefunds }) =>
            [currency, money(received, currency), money(refunded, currency), money(net, currency), money(pendingRefunds, currency)])} /> :
          <p className="core-empty">Aucune transaction.</p>}
      </Section>
      <div className="wire-layout wire-register">
        <Section title={tab === 'Transactions' ? 'Journal des transactions' : 'Suivi des remboursements'}>
          <ExampleTable columns={['Référence', 'Type', 'Montant', 'État']} rows={rows.map(entry => [
            <button type="button" className="wire-text-button" aria-pressed={chosen?.id === entry.id} onClick={() => select(entry.id)}>
              {entry.reference}
            </button>, entry.refundOf ? 'Remboursement' : 'Paiement', money(entry.amount, entry.currency), entry.state,
          ])} />
        </Section>
        {chosen && <div className="wire-context"><Section title={chosen.reference} action={<div className="wire-actions">
          {chosen.state !== 'Confirmé' && <WireButton icon={Pencil} label="Modifier la transaction" onClick={() => setDialog({ entry: chosen, source })} />}
          {!chosen.refundOf && chosen.state === 'Confirmé' && refundable(edition.transactions, chosen) > 0 &&
            <WireButton icon={RotateCcw} label="Préparer un remboursement" onClick={() => setDialog({ source: chosen })} />}
        </div>}>
          <dl className="wire-detail-list">
            <div><dt>Payeur</dt><dd>{chosen.payer}</dd></div>
            <div><dt>Périmètre à l’encaissement</dt><dd>{chosen.courseLabel}</dd></div>
            <div><dt>Moyen</dt><dd>{chosen.method}</dd></div>
            {chosen.date && <div><dt>Date</dt><dd>{chosen.date}</dd></div>}
            {chosen.discountCode && <div><dt>Réduction</dt><dd>{chosen.discountCode}</dd></div>}
            {source && <div><dt>Paiement d’origine</dt><dd>{source.reference}</dd></div>}
            {chosen.note && <div><dt>Note</dt><dd>{chosen.note}</dd></div>}
          </dl>
          {person && <a className="wire-link" href={participantLink(eventId, person)}>Voir l’inscription <ArrowUpRight size={16} aria-hidden="true" /></a>}
        </Section></div>}
      </div>
    </>}
    {chooseRefund && <EditForm title="Choisir le paiement à rembourser" close={() => setChooseRefund(false)} steps={[
      { title: 'Paiement d’origine', fields: <label>Paiement<select name="source">
        {refundSources.map(entry => <option key={entry.id} value={entry.id}>{entry.reference} · {entry.payer} · {money(refundable(edition.transactions, entry), entry.currency)}</option>)}
      </select></label> },
    ]} onSave={fields => {
      const source = refundSources.find(entry => entry.id === field(fields, 'source'));
      if (!source) throw Error('Sélectionnez un paiement.');
      setChooseRefund(false); setDialog({ source });
    }} />}
    {dialog && <TransactionForm edition={edition} people={people} original={dialog.entry} source={dialog.source}
      close={() => setDialog(undefined)} save={entry => {
        update(current => ({ ...current, transactions: upsertById(current.transactions, entry) }));
        setState(''); setQuery(''); select(entry.id); setDialog(undefined);
      }} />}
  </>;
}

function TransactionForm({ edition, people, original, source, close, save }: Pick<WorkspaceProps, 'edition'> & {
  people: WireParticipant[]; original?: WireTransaction; source?: WireTransaction;
  close: () => void; save: (entry: WireTransaction) => void;
}) {
  const [participantId, setParticipantId] = useState(original?.participantId ?? source?.participantId ?? people[0]?.id ?? '');
  const person = edition.participants.find(item => item.id === participantId);
  const origin = original ?? source;
  const limit = source ? refundable(edition.transactions, source, original?.id) : undefined;
  const codes = edition.discounts.filter(item => person && scopeMatches(item, person) && item.state === 'Active').map(item => item.code);
  if (original?.discountCode && !codes.includes(original.discountCode)) codes.push(original.discountCode);
  return <EditForm title={original ? 'Modifier la transaction' : source ? 'Préparer un remboursement' : 'Enregistrer un paiement'}
    close={close} steps={[
      { title: source ? 'Paiement d’origine' : 'Inscription', fields: <>
        {origin ? <p>{origin.payer} · {source?.reference ?? origin.courseLabel}</p> :
          <label>Participant<select name="participant" value={participantId} onChange={event => setParticipantId(event.target.value)}>
            {people.map(item => <option key={item.id} value={item.id}>{participantName(item)} · {scopeTitle(edition, item)}</option>)}
          </select></label>}
        {source && limit !== undefined && <p className="core-notice">Disponible à rembourser · {money(limit, source.currency)}</p>}
        {!source && codes.length > 0 && <label>Code de réduction<select name="discount" key={participantId} defaultValue={original?.discountCode ?? ''}>
          <option value="">Sans réduction</option>{codes.map(code => <option key={code}>{code}</option>)}
        </select></label>}
      </> },
      { title: 'Montant', fields: <>
        <FieldPair><label>Montant<input type="number" min="0.01" step="0.01" name="amount" defaultValue={original && original.amount / 100} /></label>
          {source ? <label>Devise<input name="currency" readOnly value={source.currency} /></label> :
            <Choice label="Devise" name="currency" value={original?.currency} options={currencies} />}</FieldPair>
        <FieldPair><Choice label="Moyen" name="method" value={origin?.method} options={methods} />
          <label>Référence<input name="reference" defaultValue={original?.reference} /></label></FieldPair>
      </> },
      { title: 'Suivi', fields: <>
        <FieldPair><Choice label="État simulé" name="state" value={original?.state} options={states} />
          <label>Date<input type="date" name="date" defaultValue={original?.date} /></label></FieldPair>
        <label>{source ? 'Motif du remboursement' : 'Note'}<textarea name="note" rows={3} defaultValue={original?.note} /></label>
      </> },
    ]} onSave={fields => {
      const value = field(fields, 'amount');
      const amount = Math.round(Number(value) * 100);
      if (!/^\d+(?:\.\d{1,2})?$/.test(value) || !Number.isSafeInteger(amount) || amount <= 0) throw Error('Saisissez un montant positif avec deux décimales au maximum.');
      if (limit !== undefined && amount > limit) throw Error('Le montant dépasse le solde remboursable de ce paiement.');
      if (!origin && !person) throw Error('Sélectionnez une inscription.');
      const target = origin ?? person!;
      const id = original?.id ?? crypto.randomUUID();
      save({
        id, participantId, courseId: target.courseId, waveId: target.waveId,
        payer: origin?.payer ?? participantName(person!), courseLabel: origin?.courseLabel ?? scopeTitle(edition, target),
        amount, currency: source?.currency ?? field(fields, 'currency'), refundOf: source?.id,
        method: field(fields, 'method'), state: states.find(state => state === field(fields, 'state')) ?? 'En attente',
        date: field(fields, 'date'), reference: field(fields, 'reference') || id.slice(0, 8).toUpperCase(),
        note: field(fields, 'note'), discountCode: source ? undefined : field(fields, 'discount'),
      });
    }} />;
}

function Discounts({ edition, scope, update }: WorkspaceProps) {
  return <Collection<WireDiscount> title="Réductions" singular="Réduction" empty="Aucune réduction configurée."
    items={edition.discounts.filter(item => scopeMatches(scope, item, true))}
    summary={item => [item.code, item.value + (item.mode === 'Pourcentage' ? ' %' : ' ' + item.currency),
      scopeTitle(edition, item), item.until, item.limit && item.limit + ' utilisations max.', item.state].filter(Boolean).join(' · ')}
    steps={item => [
      { title: 'Code et montant', fields: <>
        <FieldPair><label>Nom<input name="name" defaultValue={item?.name} /></label><label>Code<input name="code" defaultValue={item?.code} /></label></FieldPair>
        <FieldPair><Choice name="mode" label="Type de remise" value={item?.mode} options={['Pourcentage', 'Montant fixe']} />
          <label>Valeur<input name="value" type="number" min="0.01" step="0.01" defaultValue={item?.value} /></label></FieldPair>
        <Choice name="currency" label="Devise du montant fixe" value={item?.currency} options={currencies} />
      </> },
      { title: 'Périmètre et validité', fields: <>
        <DiscountScope edition={edition} initial={item ?? scope} />
        <FieldPair><label>Date de fin<input name="until" type="date" defaultValue={item?.until} /></label>
          <label>Limite d’utilisation<input name="limit" type="number" min="1" defaultValue={item?.limit} /></label></FieldPair>
        <Choice name="state" label="État" value={item?.state} options={['Active', 'Inactive']} />
      </> },
    ]}
    read={(fields, original) => {
      const code = field(fields, 'code').toUpperCase();
      const mode = field(fields, 'mode');
      const value = field(fields, 'value');
      if (!code) throw Error('Renseignez un code de réduction.');
      if (edition.discounts.some(item => item.code === code && item.id !== original?.id)) throw Error('Ce code existe déjà.');
      if (Number(value) <= 0 || (mode === 'Pourcentage' && Number(value) > 100)) throw Error('Vérifiez la valeur de la réduction.');
      const limit = field(fields, 'limit');
      if (limit && (!Number.isSafeInteger(Number(limit)) || Number(limit) < 1)) throw Error('Indiquez une limite entière positive.');
      return { name: field(fields, 'name') || code, code, mode, value, limit,
        currency: field(fields, 'currency'), state: field(fields, 'state'), until: field(fields, 'until'),
        courseId: field(fields, 'course'), waveId: field(fields, 'wave') };
    }}
    save={item => update(current => ({ ...current, discounts: upsertById(current.discounts, item) }))}
    remove={item => update(current => ({ ...current, discounts: current.discounts.filter(code => code.id !== item.id) }))} />;
}

function DiscountScope({ edition, initial }: { edition: WorkspaceProps['edition']; initial: WireScope }) {
  const [target, setTarget] = useState(initial);
  return <ScopeFields courses={edition.courses} scope={target} change={setTarget} />;
}
