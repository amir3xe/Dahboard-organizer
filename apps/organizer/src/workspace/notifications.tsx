import { ArrowUpRight, Bell, CalendarClock, Check, ClipboardList, Flag, Ticket, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Panel } from './dialog';
import { byEventDate, hasEnded } from './event-timing';
import type { Workspace } from './model';
import { isEnrolled, matchesQueue, paymentStatus, type WireEdition } from './wireframe-data';
import { eventLink } from './scope';

export type Notice = {
  id: string;
  version: string;
  title: string;
  edition: string;
  href: string;
  Icon: typeof Flag;
  priority: number;
};

export function eventNotices(events: Workspace[], today: string, editions?: Record<string, WireEdition>) {
  const notices: Notice[] = [];
  for (const event of [...events].sort(byEventDate)) {
    function add(kind: string, title: string, href: string, Icon: typeof Flag, priority: number, items: string[] = []) {
      notices.push({
        id: event.id + ':' + kind,
        version: JSON.stringify(items.sort()),
        edition: event.edition.name,
        title, href, Icon, priority,
      });
    }
    const wire = editions?.[event.id];
    const waiting = wire ? wire.participants.filter(item => isEnrolled(item) && matchesQueue(wire, item, 'dossiers')) : event.runners.filter(runner => runner.decision === 'À examiner');
    const payments = wire ? wire.participants.filter(item => isEnrolled(item) && paymentStatus(wire, item) === 'En attente') : event.runners.filter(runner => runner.paid === 'En attente' && runner.decision !== 'Refusé');
    if (waiting.length) add(
      'dossiers', waiting.length + (waiting.length === 1 ? ' dossier à examiner' : ' dossiers à examiner'),
      eventLink(event.id, 'inscriptions', '', 'dossiers'), ClipboardList, 0, waiting.map(runner => runner.id)
    );
    if (payments.length) add(
      'paiements', payments.length + (payments.length === 1 ? ' paiement en attente' : ' paiements en attente'),
      eventLink(event.id, 'inscriptions', '', 'paiements'), Ticket, 1, payments.map(runner => runner.id)
    );
    if (hasEnded(event, today)) continue;
    if (!(wire?.courses ?? event.races).length) add('course', 'Ajouter la première course', eventLink(event.id, 'courses'), Flag, 2);
    else if (!(wire?.pickups ?? event.sessions).length) add('retrait', 'Préparer le retrait des dossards', eventLink(event.id, 'retraits'), CalendarClock, 2);
    else if (!(wire?.members ?? event.team).some(member => member.role === 'Terrain')) add(
      'terrain', 'Affecter l’équipe terrain', eventLink(event.id, 'equipe'), Users, 2
    );
  }
  return notices.sort((a, b) => a.priority - b.priority);
}

const readKey = 'nejri:organizer:notifications:v1';
type ReadVersions = Record<string, string>;

export function useReadNotices() {
  const [versions, setVersions] = useState<ReadVersions>({});
  const latest = useRef<ReadVersions>({});
  useEffect(() => {
    function recover() {
      try {
        const raw = JSON.parse(localStorage.getItem(readKey) ?? '{}');
        if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
          latest.current = Object.fromEntries(Object.entries(raw).filter(([, value]) => typeof value === 'string')) as ReadVersions;
          setVersions(latest.current);
        }
      } catch { /* Reading notifications still works in this tab. */ }
    }
    recover();
    const sync = (event: StorageEvent) => { if (event.key === readKey || event.key === null) recover(); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  return {
    isRead: (notice: Notice) => versions[notice.id] === notice.version,
    markRead: (notices: Notice[]) => {
      const updates = Object.fromEntries(notices.map(notice => [notice.id, notice.version]));
      latest.current = { ...latest.current, ...updates };
      setVersions(latest.current);
      try { localStorage.setItem(readKey, JSON.stringify(latest.current)); } catch { /* Keep this tab usable. */ }
    },
  };
}

export function NoticeList({ notices, isRead, open, mark }: {
  notices: Notice[];
  isRead: (notice: Notice) => boolean;
  open: (notice: Notice) => void;
  mark?: (notice: Notice) => void;
}) {
  return <ul className="notice-list">
    {notices.map(notice => {
      const { Icon, title, edition, href } = notice;
      const read = isRead(notice);
      return <li className="notice-row" key={notice.id} data-unread={!read}>
        <a href={href} onClick={() => open(notice)}>
          <span className="notice-icon"><Icon size={18} aria-hidden="true" /></span>
          <span><strong>{title}</strong><small>{edition}</small>{!read && <span className="visually-hidden"> · Non lue</span>}</span>
          <span className="notice-trailing" aria-hidden="true">
            <span className="notice-dot" />
            {!mark && <ArrowUpRight size={16} />}
          </span>
        </a>
        {mark && <button type="button" aria-label={'Marquer comme lue · ' + title} disabled={read} onClick={() => mark(notice)}>
          <Check size={16} aria-hidden="true" />
        </button>}
      </li>;
    })}
  </ul>;
}

export function NotificationPanel({ notices, isRead, markRead, close }: {
  notices: Notice[];
  isRead: (notice: Notice) => boolean;
  markRead: (notices: Notice[]) => void;
  close: () => void;
}) {
  const [onlyUnread, setOnlyUnread] = useState(false);
  const filter = useRef<HTMLButtonElement>(null);
  const unread = notices.filter(notice => !isRead(notice));
  const rows = onlyUnread ? unread : notices;

  return <Panel title="Notifications" close={close}>
    <div className="notification-panel-content">
      <div className="notification-controls">
        <div role="group" aria-label="Filtrer les notifications">
          <button type="button" aria-pressed={!onlyUnread} onClick={() => setOnlyUnread(false)}>Toutes</button>
          <button type="button" ref={filter} aria-pressed={onlyUnread} onClick={() => setOnlyUnread(true)}>Non lues</button>
        </div>
        {unread.length > 0 && <button type="button" aria-label="Tout marquer comme lu"
          onClick={() => { markRead(unread); filter.current?.focus(); }}>
          <Check size={16} aria-hidden="true" /> Tout lire
        </button>}
      </div>
      {rows.length ? <NoticeList notices={rows} isRead={isRead}
        open={notice => { markRead([notice]); close(); }}
        mark={notice => { markRead([notice]); filter.current?.focus(); }} /> :
        <p className="notification-empty"><Bell size={18} aria-hidden="true" />{onlyUnread ? 'Aucune notification non lue.' : 'Aucune notification pour le moment.'}</p>}
    </div>
  </Panel>;
}
