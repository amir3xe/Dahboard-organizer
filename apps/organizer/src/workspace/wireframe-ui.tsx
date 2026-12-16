import { ImageIcon, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEventHandler, type ReactNode } from 'react';

export function useSelectionScroll<T extends HTMLElement>(selection: string) {
  const container = useRef<T>(null);
  useEffect(() => {
    const list = container.current;
    const selected = list?.querySelector<HTMLElement>('[aria-current="page"], [aria-pressed="true"]');
    if (!list || !selected) return;
    const reveal = () => {
      const viewport = list.getBoundingClientRect();
      const bounds = selected.getBoundingClientRect();
      if (bounds.right > viewport.right) list.scrollLeft += bounds.right - viewport.right;
      if (bounds.left < viewport.left) list.scrollLeft -= viewport.left - bounds.left;
    };
    reveal();
    window.addEventListener('resize', reveal);
    return () => window.removeEventListener('resize', reveal);
  }, [selection]);
  return container;
}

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

export function WireButton({ icon: Icon, label, onClick, primary = false, disabled = false }: {
  icon: typeof Plus; label: string; onClick: MouseEventHandler<HTMLButtonElement>; primary?: boolean; disabled?: boolean;
}) {
  return <button type="button" className={primary ? 'wire-add primary' : 'wire-action'} title={label}
    aria-label={'Bouton · ' + label} disabled={disabled} onClick={onClick}><Icon size={16} aria-hidden="true" /> Bouton</button>;
}

export function AddAction({ label, action }: { label: string; action: () => void }) {
  return <WireButton icon={Plus} label={label} primary onClick={action} />;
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
    <thead><tr>{columns.map((column, index) => <th scope="col" key={index}>{column}</th>)}</tr></thead>
    <tbody>{rows.length ? rows.map((cells, row) => (
      <tr key={row}>{columns.map((_, cell) => cell === 0
        ? <th key={cell} scope="row">{cells[cell]}</th>
        : <td key={cell}>{cells[cell]}</td>)}</tr>
    )) : <tr><td colSpan={columns.length}>Aucun résultat</td></tr>}</tbody>
  </table></div>;
}

export function RowActions({ name, edit, remove, inline = false }: {
  name: string; edit: () => void; remove: () => void; inline?: boolean;
}) {
  function run(button: HTMLButtonElement, action: () => void) {
    const details = button.closest('details');
    if (details) {
      details.open = false;
      details.querySelector('summary')?.focus();
    }
    action();
  }

  const actions = <>
    <WireButton icon={Pencil} label={'Modifier · ' + name} onClick={event => run(event.currentTarget, edit)} />
    <WireButton icon={Trash2} label={'Supprimer · ' + name} onClick={event => run(event.currentTarget, remove)} />
  </>;

  if (inline) return <div className="wire-inline-actions">{actions}</div>;

  return <details className="wire-more"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false; }}
    onKeyDown={event => {
      if (event.key !== 'Escape' || !event.currentTarget.open) return;
      event.stopPropagation();
      event.currentTarget.open = false;
      event.currentTarget.querySelector('summary')?.focus();
    }}>
    <summary aria-label={'Actions · ' + name}><MoreHorizontal size={19} aria-hidden="true" /></summary>
    <div className="wire-more-menu">{actions}</div>
  </details>;
}
