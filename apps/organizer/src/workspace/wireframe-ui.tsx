import { ImageIcon, MoreHorizontal, Plus } from 'lucide-react';
import { useState, type ReactNode } from 'react';

export function useItemEditor<T>() {
  const [dialog, setDialog] = useState<{ action: 'edit'; item?: T } | { action: 'remove'; item: T }>();
  return {
    dialog,
    add: () => setDialog({ action: 'edit' }),
    edit: (item: T) => setDialog({ action: 'edit', item }),
    remove: (item: T) => setDialog({ action: 'remove', item }),
    close: () => setDialog(undefined),
  };
}

export function AddAction({ label, action }: { label: string; action: () => void }) {
  return <button type="button" className="wire-add" onClick={action}><Plus size={16} aria-hidden="true" />{label}</button>;
}

export function MediaShape({ label }: { label: string }) {
  return <div className="wire-media"><ImageIcon size={28} aria-hidden="true" /><span>{label}</span></div>;
}

export function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <section className="wire-section">
    <div className="wire-section-heading"><h2>{title}</h2>{action}</div>
    {children}
  </section>;
}

export function ExampleTable({ columns, rows }: { columns: string[]; rows: ReadonlyArray<readonly ReactNode[]> }) {
  return <div className="wire-table-scroll" role="region" aria-label={columns.join(', ')} tabIndex={0}><table>
    <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
    <tbody>{rows.length ? rows.map((cells, row) => (
      <tr key={row}>{columns.map((column, cell) => cell === 0
        ? <th key={column} scope="row">{cells[cell]}</th>
        : <td key={column}>{cells[cell]}</td>)}</tr>
    )) : <tr><td colSpan={columns.length}>Aucun résultat</td></tr>}</tbody>
  </table></div>;
}

export function RowActions({ name, edit, remove }: { name: string; edit: () => void; remove: () => void }) {
  function run(button: HTMLButtonElement, action: () => void) {
    const details = button.closest('details');
    if (details) {
      details.open = false;
      details.querySelector('summary')?.focus();
    }
    action();
  }

  return <details className="wire-more"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false; }}
    onKeyDown={event => {
      if (event.key !== 'Escape' || !event.currentTarget.open) return;
      event.stopPropagation();
      event.currentTarget.open = false;
      event.currentTarget.querySelector('summary')?.focus();
    }}>
    <summary aria-label={'Actions · ' + name}><MoreHorizontal size={19} aria-hidden="true" /></summary>
    <div className="wire-more-menu">
      <button type="button" aria-label={'Modifier · ' + name} onClick={event => run(event.currentTarget, edit)}>Modifier</button>
      <button type="button" aria-label={'Supprimer · ' + name} onClick={event => run(event.currentTarget, remove)}>Supprimer</button>
    </div>
  </details>;
}
