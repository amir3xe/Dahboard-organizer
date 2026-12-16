import { type ReactNode } from 'react';
import { ConfirmRemoval, EditForm } from './wireframe-forms';
import { AddAction, RowActions, Section, useItemEditor } from './wireframe-ui';
import { type WireEdition, type WireScope, type ChangeWireEdition } from './wireframe-data';

export type WorkspaceProps = { edition: WireEdition; scope: WireScope; update: ChangeWireEdition };

export function scopeTitle(edition: WireEdition, scope: WireScope) {
  const course = edition.courses.find(item => item.id === scope.courseId);
  return [course?.name, course?.waves.find(item => item.id === scope.waveId)?.name].filter(Boolean).join(' · ') || 'Tout l’événement';
}

export function Segments({ label, choices, selected, change }: {
  label: string; choices: string[]; selected: string; change: (name: string) => void;
}) {
  return <div className="wire-segment core-segment" role="group" aria-label={label}>
    {choices.map(name => <button key={name} type="button" aria-pressed={name === selected}
      onClick={() => change(name)}>{name}</button>)}
  </div>;
}

export function Checks({ name, choices, selected = [] }: {
  name: string; choices: { id: string; name: string }[]; selected?: string[];
}) {
  return <div className="core-checks">{choices.map(item =>
    <label key={item.id}><input type="checkbox" name={name} value={item.id}
      defaultChecked={selected.includes(item.id)} />{item.name}</label>)}</div>;
}

export function values(fields: FormData, name: string) {
  return fields.getAll(name).map(String);
}

type Item = { id: string; name: string };
type Step = { title: string; fields: ReactNode };
type CollectionProps<T extends Item> = {
  title: string; singular: string; empty: string; items: T[];
  steps: (item?: T) => Step[];
  read: (fields: FormData, original?: T) => Omit<T, 'id'>;
  save: (item: T) => void; remove: (item: T) => void;
  summary: (item: T) => ReactNode; children?: ReactNode;
  removal?: string;
};

export function Collection<T extends Item>({ title, singular, empty, items, steps, read, save, remove, summary, children, removal }: CollectionProps<T>) {
  const editor = useItemEditor<T>();
  const original = editor.dialog?.item;
  return <Section title={title} action={<AddAction label={'Ajouter · ' + singular} action={editor.add} />}>
    {children}
    {items.length ? <ul className="core-list">{items.map(item =>
      <li key={item.id}>
        <div><strong>{item.name}</strong><div className="core-summary">{summary(item)}</div></div>
        <RowActions name={item.name} edit={() => editor.edit(item)} remove={() => editor.remove(item)} />
      </li>)}</ul> : <p className="core-empty">{empty}</p>}
    {editor.dialog?.action === 'edit' && <EditForm title={(original ? 'Modifier · ' : 'Ajouter · ') + singular}
      steps={steps(original)} close={editor.close} onSave={fields => {
        save({ ...read(fields, original), id: original?.id ?? crypto.randomUUID() } as T);
        editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && <ConfirmRemoval title={'Supprimer · ' + singular} name={editor.dialog.item.name}
      detail={removal ?? 'Cette ligne sera retirée de la sélection.'} close={editor.close} remove={() => {
        if (original) remove(original);
        editor.close();
      }} />}
  </Section>;
}

export function Choice({ name, label, options, value }: { name: string; label: string; options: string[]; value?: string }) {
  return <label>{label}<select name={name} defaultValue={value}>
    {options.map(option => <option key={option}>{option}</option>)}
  </select></label>;
}

export function FieldPair({ children }: { children: ReactNode }) {
  return <div className="wire-fields wire-fields-pair">{children}</div>;
}
