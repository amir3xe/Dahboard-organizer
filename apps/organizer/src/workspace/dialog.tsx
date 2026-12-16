import { X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
export function Panel({
  title,
  close,
  children,
  fullScreen = false,
  centered = false,
}: Readonly<{
  title: string;
  close: () => void;
  children: ReactNode;
  fullScreen?: boolean;
  centered?: boolean;
}>) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const trigger = document.activeElement;
    el.showModal();
    return () => {
      el.close();
      if (centered && trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [centered]);
  return (
    <dialog aria-label={title} ref={ref} className={fullScreen ? 'workspace-dialog-full' : centered ? 'workspace-dialog-centered' : undefined}
      onCancel={event => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        close();
      }}>
      <header className="panel-head">
        <h2>{title}</h2>
        <button type="button" aria-label="Fermer" className="icon" onClick={close}>
          <X size={18} />
        </button>
      </header>
      {children}
    </dialog>
  );
}

export function EditorForm({
  onSave,
  children,
  className,
}: Readonly<{ onSave: () => Promise<void>; children: ReactNode; className: string }>) {
  const [error, setError] = useState('');
  const saving = useRef(false);
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        if (saving.current) return;
        saving.current = true;
        setError('');
        void onSave()
          .catch((e: unknown) =>
            setError(e instanceof Error ? e.message : 'Enregistrement impossible.')
          )
          .finally(() => {
            saving.current = false;
          });
      }}
    >
      {children}
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
