import { useState } from 'react';
import { Checks, Choice, Collection, scopeTitle, values, type WorkspaceProps } from './wireframe-collection';
import { allWireCourses, isEnrolled, type WireCourse, scopeMatches, upsertById, type Pack, type WireEdition, type WireParticipant, type WirePickup, type WireScope } from './wireframe-data';
import { EditForm, ScopeFields, textField as field } from './wireframe-forms';
import { ExampleTable, Section } from './wireframe-ui';
import { StockBoard, SupplyFields, readStock, stockAt, variants } from './wireframe-stock';

export function accepts(pickup: WirePickup, person: WireParticipant) {
  return isEnrolled(person) && scopeMatches(pickup, person) && (!pickup.category || pickup.category === person.category);
}

export function pickupPacks(edition: WireEdition, slot: WirePickup, person: WireParticipant) {
  return edition.packs.filter(pack => slot.packs?.includes(pack.id) && scopeMatches(pack, person));
}

export function packItems(pack: Pack, edition: WireEdition) {
  return edition.supplies.filter(item => pack.items.includes(item.id));
}

export function Equipment({ edition, scope, update }: WorkspaceProps) {
  const supplies = edition.supplies.filter(item => scopeMatches(scope, item, true));
  const packs = edition.packs.filter(item => scopeMatches(scope, item, true));
  return <>
    <div className="core-origin"><strong>{scopeTitle(edition, scope)}</strong><span>Les nouveaux articles et packs suivent cette sélection.</span></div>
    <div className="core-split">
      <Collection title="Matériel" singular="Article" items={supplies} empty="Aucun article sur ce périmètre."
        summary={item => [scopeTitle(edition, item), item.required, item.supplied, item.variants, item.quantity && 'Stock · ' + item.quantity].filter(Boolean).join(' · ')}
        steps={item => [
          { title: 'Article', fields: <>
            <strong>{scopeTitle(edition, item ?? scope)}</strong>
            <label>Nom de l’article<input name="name" defaultValue={item?.name} /></label>
            <SupplyFields item={item} />
          </> },
          { title: 'Consignes', fields: <>
            <Choice name="required" label="Contrôle" value={item?.required} options={['Obligatoire', 'Facultatif']} />
            <Choice name="supplied" label="Fourniture" value={item?.supplied} options={['Fourni au retrait', 'Apporté par le participant']} />
          </> },
        ]}
        read={(fields, item) => ({ ...(item ?? scope), name: field(fields, 'name') || 'Article', variants: field(fields, 'variants'),
          ...readStock(fields), required: field(fields, 'required'), supplied: field(fields, 'supplied') })}
        save={item => {
          for (const variant of [...variants(item.variants), '']) {
            if ((stockAt(edition, item, variant).free ?? 0) < 0)
              throw Error('Stock inférieur aux quantités déjà réparties ou remises · ' + variant);
          }
          update(current => ({ ...current, supplies: upsertById(current.supplies, item),
            packs: item.supplied === 'Fourni au retrait' ? current.packs : current.packs.map(pack =>
              ({ ...pack, items: pack.items.filter(id => id !== item.id) })) }));
        }}
        removal="L’article sera aussi retiré des packs."
        remove={item => update(current => ({ ...current, supplies: current.supplies.filter(entry => entry.id !== item.id),
          packs: current.packs.map(pack => ({ ...pack, items: pack.items.filter(id => id !== item.id) })) }))} />
      <Collection title="Packs de retrait" singular="Pack" items={packs}
        empty="Aucun pack à distribuer."
        summary={pack => [scopeTitle(edition, pack), ...packItems(pack, edition).map(item => item.name), pack.note].filter(Boolean).join(' · ')}
        steps={pack => {
          const options = edition.supplies.filter(item => scopeMatches(item, pack ?? scope) && item.supplied === 'Fourni au retrait');
          return [
            { title: 'Pack', fields: <>
              <strong>{scopeTitle(edition, pack ?? scope)}</strong>
              <label>Nom du pack<input name="name" defaultValue={pack?.name} /></label>
              <label>Consigne de remise<textarea name="note" rows={3} defaultValue={pack?.note} /></label>
            </> },
            { title: 'Composition', fields: options.length ?
              <Checks name="items" choices={options} selected={pack?.items} /> :
              <p>Aucun article à fournir pour ce périmètre. Vous pourrez compléter le pack plus tard.</p> },
          ];
        }}
        read={(fields, item) => ({ ...(item ?? scope), name: field(fields, 'name') || 'Pack', items: values(fields, 'items'), note: field(fields, 'note') })}
        save={item => update(current => ({ ...current, packs: upsertById(current.packs, item) }))}
        removal="Les créneaux seront conservés sans ce pack."
        remove={item => update(current => ({ ...current, packs: current.packs.filter(entry => entry.id !== item.id),
          pickups: current.pickups.map(pickup => ({ ...pickup, packs: pickup.packs?.filter(id => id !== item.id) })) }))} />
    </div>
    <StockBoard edition={edition} scope={scope} update={update} />
    <Section title="Préparation par créneau">
      <ExampleTable columns={['Guichet', 'Public', 'Packs', 'Quantités à préparer']}
        rows={edition.pickups.filter(pickup => scopeMatches(scope, pickup, true)).map(pickup => {
          const linked = packs.filter(pack => pickup.packs?.includes(pack.id));
          const participants = edition.participants.filter(person => !person.pickedUp && accepts(pickup, person) && scopeMatches(scope, person));
          return [[pickup.desk, pickup.start].filter(Boolean).join(' · '), participants.length,
            linked.map(pack => pack.name).join(', ') || 'À affecter',
            linked.flatMap(pack => packItems(pack, edition).map(item =>
              item.name + ' × ' + participants.filter(person => scopeMatches(pack, person) &&
                edition.pickups.find(slot => accepts(slot, person) && slot.packs?.includes(pack.id))?.id === pickup.id).length)).join(' · ') || '—'];
        })} />
    </Section>
  </>;
}

export function PickupCoverage({ edition, scope }: Pick<WorkspaceProps, 'edition' | 'scope'>) {
  const people = edition.participants.filter(person => isEnrolled(person) && scopeMatches(scope, person));
  const missing = people.filter(person => !edition.pickups.some(pickup => accepts(pickup, person)));
  return <div className="core-origin">
    <strong>{people.length - missing.length} / {people.length} avec un créneau possible</strong>
    {missing.length ? <details><summary>{missing.length} sans créneau</summary>
      <p>{missing.map(item => item.name || item.id).join(' · ')}</p></details> : <span>Aucun participant sans créneau</span>}
  </div>;
}

export function PickupForm({ original, courses, packs, initialDesk, initialScope = allWireCourses, close, save }: {
  original?: WirePickup; packs: Pack[]; courses: WireCourse[]; initialDesk?: string; initialScope?: WireScope; close: () => void; save: (pickup: WirePickup) => void;
}) {
  const [scope, changeScope] = useState<WireScope>(original ?? initialScope);
  const categories = [...new Set(courses.filter(item => !scope.courseId || item.id === scope.courseId).flatMap(item => item.categories ?? []))];
  const options = packs.filter(item => scopeMatches(scope, item, true));
  return <EditForm title={original ? 'Modifier le créneau' : 'Ajouter un créneau'} close={close} steps={[
    { title: 'Guichet et périmètre', fields: <>
      <label>Guichet de retrait<input name="desk" defaultValue={original?.desk ?? initialDesk} /></label>
      <ScopeFields courses={courses} scope={scope} change={changeScope} />
      <label>Catégorie<select key={scope.courseId} name="category" defaultValue={original?.category}>
        <option value="">Toutes les catégories</option>
        {categories.map(category => <option key={category}>{category}</option>)}
      </select></label>
    </> },
    { title: 'Horaires', fields: <div className="wire-fields wire-fields-pair">
      <label>Date de retrait<input type="date" name="date" defaultValue={original?.date} /></label>
      <label>Début<input name="start" type="time" defaultValue={original?.start} /></label>
      <label>Fin<input name="end" type="time" defaultValue={original?.end} /></label>
    </div> },
    { title: 'Lieu et accès', fields: <>
      <label>Adresse<input name="address" defaultValue={original?.address} /></label>
      <label>Consigne d’accès<textarea name="note" defaultValue={original?.note} rows={2} /></label>
      <label>Dossards prévus<input name="bibs" type="number" defaultValue={original?.bibs} /></label>
    </> },
    { title: 'Remise', fields: <>
      <strong>Packs distribués</strong>
      {options.length ? <Checks name="packs" choices={options} selected={original?.packs} /> : <p>Aucun pack pour cette sélection.</p>}
      <Choice name="proxy" label="Mode de retrait" value={original?.proxy} options={['En personne', 'Mandataire autorisé']} />
      <label>Justificatifs à présenter<textarea name="proof" rows={2} defaultValue={original?.proof} /></label>
    </> },
  ]} onSave={fields => save({ ...original, ...scope, date: field(fields, 'date'), packs: values(fields, 'packs'),
    allocation: Object.fromEntries(Object.entries(original?.allocation ?? {}).filter(([key]) =>
      packs.some(pack => values(fields, 'packs').includes(pack.id) && pack.items.includes(key.split(':')[0])))),
    category: field(fields, 'category'), proxy: field(fields, 'proxy'), proof: field(fields, 'proof'), id: original?.id ?? crypto.randomUUID(), desk: field(fields, 'desk') || 'Guichet sans nom',
    start: field(fields, 'start'), end: field(fields, 'end'), bibs: field(fields, 'bibs'),
    address: field(fields, 'address'), note: field(fields, 'note') })} />;
}
