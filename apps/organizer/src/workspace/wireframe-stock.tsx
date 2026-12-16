import { useState } from 'react';
import { Boxes } from 'lucide-react';
import { FieldPair, type WorkspaceProps } from './wireframe-collection';
import { scopeMatches, type Supply, type WireEdition, type WirePickup } from './wireframe-data';
import { EditForm, textField } from './wireframe-forms';
import { ExampleTable, Section, WireButton } from './wireframe-ui';

export function variants(value: string) {
  return [...new Set(value.split(/[,;/\n]+/).map(item => item.trim()).filter(Boolean))];
}

export function SupplyFields({ item }: { item?: Supply }) {
  const [sizes, setSizes] = useState(item?.variants ?? '');
  const options = variants(sizes);
  return <>
    <label>Tailles ou variantes<input name="variants" placeholder="S, M, L" value={sizes} onChange={event => setSizes(event.target.value)} /></label>
    <FieldPair>
      {options.length ? options.map(size => <label key={size}>{'Stock · ' + size}<input name={'stock:' + size} type="number"
        min="0" defaultValue={item?.stock?.[size]} /></label>) :
        <label>Quantité disponible<input type="number" min="0" name="quantity" defaultValue={item?.quantity} /></label>}
    </FieldPair>
  </>;
}

export function readStock(fields: FormData) {
  const sizes = variants(textField(fields, 'variants'));
  const amounts = sizes.map(size => textField(fields, 'stock:' + size));
  const quantity = sizes.length ? '' : textField(fields, 'quantity');
  if ([...amounts, quantity].some(value => value && !/^\d+$/.test(value))) throw Error('Utilisez des quantités entières positives ou nulles.');
  if (!amounts.some(Boolean)) return { quantity, stock: undefined };
  if (amounts.some(value => !value)) throw Error('Renseignez le stock de chaque variante.');
  return { quantity: String(amounts.reduce((sum, value) => sum + Number(value), 0)),
    stock: Object.fromEntries(sizes.map((size, index) => [size, Number(amounts[index])])) };
}

export function stockAt(edition: WireEdition, item: Supply, variant: string, slot?: WirePickup) {
  const key = item.id + ':' + variant;
  const total = item.stock?.[variant] ?? (item.quantity && !item.variants ? Number(item.quantity) : undefined);
  const receipts = (edition.handovers ?? []).filter(record => !record.cancelled);
  const issued = (id: string) => receipts.filter(record => record.slotId === id)
    .flatMap(record => record.items).filter(entry => entry.id === item.id && entry.variant === variant).length;
  const given = receipts.flatMap(record => record.items).filter(entry => entry.id === item.id && entry.variant === variant).length;
  const allocated = edition.pickups.reduce((sum, desk) => {
    const linked = edition.packs.some(pack => desk.packs?.includes(pack.id) && pack.items.includes(item.id));
    return linked ? sum + Math.max(0, (desk.allocation?.[key] ?? 0) - issued(desk.id)) : sum;
  }, 0);
  const free = total === undefined ? undefined : total - given - allocated;
  const assigned = slot?.allocation?.[key];
  const served = slot ? issued(slot.id) : given;
  const available = slot ? assigned !== undefined ? assigned - served : free : total !== undefined ? total - given : undefined;
  return { key, total, free, available, served, assigned, given };
}

export function StockBoard({ edition, scope, update }: WorkspaceProps) {
  const [editing, setEditing] = useState<Supply>();
  const slots = edition.pickups.filter(slot => scopeMatches(scope, slot, true));
  const items = edition.supplies.filter(item => item.supplied === 'Fourni au retrait' && scopeMatches(scope, item, true));
  const applies = (slot: WirePickup, item: Supply) => edition.packs.some(pack => slot.packs?.includes(pack.id) && pack.items.includes(item.id));
  const options = (item: Supply) => variants(item.variants).length ? variants(item.variants) : [''];
  if (!items.length) return null;
  return <Section title="Stock par taille et par guichet">
    {items.map(item => {
      const desks = slots.filter(slot => applies(slot, item));
      return <div className="wire-fields" key={item.id}>
        <div className="wire-toolbar"><strong>{item.name} · {item.quantity || 'Stock à préciser'}</strong>
          <WireButton icon={Boxes} label={'Répartir le stock · ' + item.name} disabled={!desks.length} onClick={() => setEditing(item)} />
        </div>
        <ExampleTable columns={['Guichet · créneau', 'Variante', 'Stock initial', 'Remis', 'Restant']}
          rows={options(item).flatMap(size => {
            const stock = stockAt(edition, item, size);
            return [['Événement', size || 'Unique', stock.total ?? '—', stock.served, stock.available ?? '—'],
              ...desks.map(slot => {
                const local = stockAt(edition, item, size, slot);
                return [[slot.desk, slot.date, slot.start].filter(Boolean).join(' · '), size || 'Unique',
                  local.assigned ?? 'Commun', local.served, local.assigned === undefined ? 'Commun' : local.available];
              })];
          })} />
      </div>;
    })}
    {editing && <EditForm title={'Répartition · ' + editing.name} close={() => setEditing(undefined)} steps={[
      { title: 'Quantités par créneau', fields: <>
        <p>Une quantité vide permet de puiser dans le stock commun. Zéro ferme la distribution de cette variante.</p>
        {slots.filter(slot => applies(slot, editing)).map(slot => <div key={slot.id} className="wire-fields">
          <strong>{slot.desk} · {slot.date} {slot.start}</strong>
          <FieldPair>{options(editing).map(size => {
            const row = stockAt(edition, editing, size, slot);
            return <label key={size}>{[slot.desk, slot.start, size || 'Unique'].join(' · ')}
              <input type="number" min={row.served} name={slot.id + ':' + row.key} placeholder="Commun" defaultValue={row.assigned} /></label>;
          })}</FieldPair>
        </div>)}
      </> },
    ]} onSave={fields => {
      const pickups = edition.pickups.map(slot => {
        if (!slots.includes(slot) || !applies(slot, editing)) return slot;
        const allocation = { ...slot.allocation };
        for (const size of options(editing)) {
          const { key, served } = stockAt(edition, editing, size, slot);
          const value = textField(fields, slot.id + ':' + key);
          if (!value) delete allocation[key];
          else if (!/^\d+$/.test(value) || Number(value) < served) throw Error(slot.desk + ' · Au moins ' + served + ' déjà remis.');
          else allocation[key] = Number(value);
        }
        return { ...slot, allocation };
      });
      for (const size of options(editing)) {
        const { free } = stockAt({ ...edition, pickups }, editing, size);
        if (free !== undefined && free < 0) throw Error('Stock dépassé · ' + editing.name + ' ' + size + ' · ' + (-free) + ' en trop.');
      }
      update(current => ({ ...current, pickups })); setEditing(undefined);
    }} />}
  </Section>;
}
