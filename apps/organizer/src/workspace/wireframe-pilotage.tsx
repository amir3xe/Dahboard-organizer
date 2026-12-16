import { ArrowUpRight, CalendarDays } from 'lucide-react';
import type { ReactNode } from 'react';

import { capacity } from './wireframe-admission';
import { scopeTitle } from './wireframe-collection';
import { dossierStatus, enrollmentStatus, isEnrolled, paymentStatus, scopeMatches, wireframeLink, type WireEdition, type WireScope } from './wireframe-data';
import { decision } from './wireframe-lifecycle';
import { todayInAlgeria } from './event-timing';
import { financialTotals, money } from './wireframe-financial-totals';
import { editionDate, type Workspace } from './model';
import { publicPreview, publicationChecks } from './wireframe-publication-data';
import { ExampleTable, Section, WireButton } from './wireframe-ui';

function dateStatus(date: string | undefined, today: string) {
  if (!date) return 'À compléter';
  const days = Math.round((Date.parse(date) - Date.parse(today)) / 86400000);
  if (!Number.isFinite(days)) return 'À compléter';
  return days > 0 ? 'J−' + days : days === 0 ? 'Aujourd’hui' : 'Passée';
}



function stats(edition: WireEdition, scope: WireScope) {
  const participants = edition.participants.filter(item => scopeMatches(scope, item));
  const active = participants.filter(isEnrolled);
  const transactions = edition.transactions.filter(item => scopeMatches(scope, item));
  return {
    active: active.length,
    waiting: participants.filter(item => enrollmentStatus(item) === 'En liste d’attente').length,
    dossiers: active.filter(item => dossierStatus(edition, item) === 'À vérifier').length,
    paidPending: active.filter(item => paymentStatus(edition, item) === 'En attente').length,
    toRefund: transactions.filter(item => item.refundOf && item.state === 'En attente').length,
    picked: active.filter(item => item.pickedUp).length,
    present: active.filter(item => item.checkedIn).length,
    quota: capacity(edition, scope),
    totals: financialTotals(transactions),
  };
}

const count = (value: number, target?: number) => target === undefined ? String(value) : value + ' / ' + target;

function Progress({ value, max, label }: { value: number; max?: number; label: string }) {
  return <span className="pilotage-progress">
    <span>{count(value, max)}</span>
    {!!max && <progress aria-label={label} value={Math.min(value, max)} max={max} />}
  </span>;
}

export function WirePilotage({ event, edition, scope, editCalendar, filters, select }: {
  event: Workspace; edition: WireEdition; scope: WireScope; editCalendar: () => void;
  filters: ReactNode; select: (next: WireScope) => void;
}) {
  const actual = stats(edition, scope);
  const course = edition.courses.find(item => item.id === scope.courseId);
  const programScopes = !course ? edition.courses.map(item => ({ courseId: item.id, waveId: '' })) :
    scope.waveId || !course.waves.length ? [scope] : course.waves.map(wave => ({ courseId: course.id, waveId: wave.id }));
  const today = todayInAlgeria();
  const schedule = [
    ['Ouverture des inscriptions', course?.signUpFrom.slice(0, 10) || event.edition.registrationDay],
    ...(course ? [['Départ de la course', course.start.slice(0, 10)]] : []),
    ['Check-in', event.edition.checkInDay],
    ['Début de l’événement', event.edition.day],
    ...(event.edition.endDay && event.edition.endDay !== event.edition.day ? [['Fin de l’événement', event.edition.endDay]] : []),
  ];
  const link = (view: string, suffix = '') => wireframeLink(event.id, view, scope) + suffix;
  const preview = publicPreview(event, edition);
  const pendingPublication = publicationChecks(preview, !!edition.courses.length).filter(item => item.required && !item.ready).length;
  const vacancies = edition.posts.filter(post => scopeMatches(scope, post, true) &&
    !edition.members.some(member => member.id === post.memberId && member.access === 'Actif')).length;
  const drafts = edition.campaigns.filter(item => scopeMatches(scope, item, true) && !item.delivery).length;
  const missingResults = programScopes.filter(target => {
    const item = edition.courses.find(item => item.id === target.courseId);
    const phase = decision(edition, target.courseId);
    if (phase?.phase === 'Annulation' || (phase?.phase === 'Report' && !phase.after)) return false;
    const day = item?.start.slice(0, 10) || event.edition.day;
    return day && day < today && !edition.results.some(result => result.courseId === target.courseId &&
      (!target.waveId || (result.waveId ?? edition.participants.find(person => person.id === result.participantId)?.waveId) === target.waveId));
  }).length;
  const alerts = [
    { label: 'Dossiers à vérifier', value: actual.dossiers, href: link('inscriptions', '&filtre=dossiers') },
    { label: 'Paiements en attente', value: actual.paidPending, href: link('inscriptions', '&filtre=paiements') },
    { label: 'Remboursements en attente', value: actual.toRefund, href: link('finances', '&cible=remboursements') },
    { label: 'Inscriptions en liste d’attente', value: actual.waiting, href: link('inscriptions', '&cible=attente') },
    { label: 'Postes à couvrir', value: vacancies, href: link('equipe') },
    { label: 'Messages en brouillon', value: drafts, href: link('communication') },
    { label: 'Départs terminés sans résultat', value: missingResults, href: link('terrain', '&cible=' + encodeURIComponent('Résultats')) },
    { label: 'Points à compléter avant publication', value: pendingPublication, href: wireframeLink(event.id, 'publication') },
  ].filter(item => item.value > 0);
  const totalsLabel = actual.totals.map(row => money(row.net, row.currency)).join(' · ');
  return <>
    <div className="wire-filters">{filters}</div>
    <div className="core-split pilotage-work">
      <Section title="À traiter">
        {alerts.length ? <ul className="pilotage-alerts">{alerts.map(item => <li key={item.label}>
          <a href={item.href}><span>{item.label}</span><strong>{item.value}</strong><ArrowUpRight size={16} aria-hidden="true" /></a>
        </li>)}</ul> : <p className="core-empty">Aucun point à traiter pour cette sélection.</p>}
      </Section>
      <Section title="Échéances" action={<WireButton icon={CalendarDays} label="Modifier le calendrier" onClick={editCalendar} />}>
        <ol className="pilotage-dates">{schedule.map(([label, date]) => <li key={label}>
          <div><strong>{label}</strong>{date && <time dateTime={date}>{editionDate(date)}</time>}</div>
          <span className="wire-status">{dateStatus(date, today)}</span>
        </li>)}</ol>
      </Section>
    </div>
    <div className="pilotage-metrics">
      <a href={link('inscriptions')}><span>Inscriptions actives</span><strong>{count(actual.active, actual.quota)}</strong><ArrowUpRight size={16} aria-hidden="true" /></a>
      <a href={link('finances')}><span>Recettes nettes</span><strong>{totalsLabel || '—'}</strong><ArrowUpRight size={16} aria-hidden="true" /></a>
      <a href={link('retraits')}><span>Dossards remis</span><strong>{count(actual.picked, actual.active)}</strong><ArrowUpRight size={16} aria-hidden="true" /></a>
      <a href={link('terrain', '&cible=Check-in')}><span>Présences enregistrées</span><strong>{count(actual.present, actual.active)}</strong><ArrowUpRight size={16} aria-hidden="true" /></a>
    </div>
    <Section title={course?.waves.length && !scope.waveId ? 'Suivi par SAS' : 'Suivi des courses'}>
      <ExampleTable columns={['Départ', 'Places occupées', 'Dossiers à vérifier', 'Dossards remis', 'Présences', 'Recettes nettes']}
        rows={programScopes.map(target => {
          const row = stats(edition, target);
          const label = scopeTitle(edition, target);
          return [
            <button className="wire-text-button" type="button" onClick={() => select(target)}>{label}</button>,
            <Progress value={row.active} max={row.quota} label={'Places occupées · ' + label} />,
            row.dossiers,
            <Progress value={row.picked} max={row.active} label={'Dossards remis · ' + label} />,
            <Progress value={row.present} max={row.active} label={'Présences · ' + label} />,
            row.totals.map(value => money(value.net, value.currency)).join(' · ') || '—',
          ];
        })} />
    </Section>
  </>;
}
