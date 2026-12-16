import { editionDate, type Workspace } from './model';
import { enrollmentStatus, scopeMatches, type EditionChange, type WireCampaign, type WireEdition, type WireTransaction } from './wireframe-data';
import { refundable } from './wireframe-financial-totals';

export const transfer = 'Réaffectation d’un SAS';
export const opening = 'Ouverture des inscriptions';
export const closing = 'Fermeture des inscriptions';
export const announcement = 'Annonce au calendrier';

export function decision(edition: WireEdition, courseId = '') {
  const changes = edition.changes ?? [];
  return changes.find(item => item.phase === 'Annulation' && (!item.courseId || item.courseId === courseId))
    ?? changes.find(item => item.phase !== transfer && (!item.courseId || item.courseId === courseId));
}

export function changeLabel(item: EditionChange) {
  const date = item.phase === 'Report' || item.phase === announcement || item.phase === opening;
  return [item.phase, item.label, date && (item.after ? editionDate(item.after) : 'Date à confirmer')].filter(Boolean).join(' · ');
}

export function impacts(edition: WireEdition, courseId: string, source: string, phase: string) {
  const scope = { courseId, waveId: phase === transfer ? source : '' };
  const people = edition.participants.filter(item => scopeMatches(scope, item) && enrollmentStatus(item) !== 'Annulée');
  const recipients = people.map(item => item.id);
  const refunds = phase === 'Annulation' ? edition.transactions.flatMap(entry => {
    if (entry.refundOf || entry.state !== 'Confirmé' || !recipients.includes(entry.participantId)) return [];
    const amount = refundable(edition.transactions, entry);
    return amount ? [{ ...entry, amount }] : [];
  }) : [];
  const slots = edition.pickups.filter(slot => scopeMatches(scope, slot, true));
  const courses = edition.courses.filter(course => (!courseId || course.id === courseId) && decision(edition, course.id)?.phase !== 'Annulation');
  return { people, recipients, refunds, slots, courses };
}

export function applyDecision(current: WireEdition, calendar: Workspace['edition'], change: EditionChange, campaign: WireCampaign,
  source: string, destination: string, moveSlots: boolean) {
  const { id, courseId, phase, before, after, recipients } = change;
  const cancel = phase === 'Annulation';
  const report = phase === 'Report' || phase === announcement;
  const plan = impacts(current, courseId, source, phase);
  const original = before || current.changes?.find(item => item.courseId === courseId && item.phase === 'Report' && item.before)?.before;
  const shift = (value: string) => {
    if (!value || !after || !original) return value;
    const days = Date.parse(after) - Date.parse(original);
    const time = Date.parse(value.slice(0, 10)) + days;
    return Number.isFinite(time) ? new Date(time).toISOString().slice(0, 10) + value.slice(10) : value;
  };
  const schedule = { ...current.schedule };
  if (!courseId && report) {
    schedule.day = after;
    schedule.endDay = after && shift(calendar.endDay || '');
    if (moveSlots) schedule.checkInDay = after && shift(calendar.checkInDay || '');
  }
  if (!courseId && phase === opening) schedule.registrationDay = after;
  const transactions: WireTransaction[] = plan.refunds.map(entry => ({
    ...entry, id: id + '/' + entry.id, refundOf: entry.id, reference: 'RMB-' + (entry.reference || entry.id),
    state: 'En attente', date: '', note: changeLabel(change),
  }));
  const next: WireEdition = {
    ...current, schedule,
    phase: courseId ? current.phase : phase,
    changes: [change, ...(current.changes ?? [])],
    campaigns: [{ ...campaign, id }, ...current.campaigns],
    transactions: [...transactions, ...current.transactions],
    courses: current.courses.map(course => {
      if (!plan.courses.includes(course)) return course;
      if (phase === opening) return { ...course, signUpFrom: after ? after + 'T00:00' : '' };
      if (!report) return course;
      const previous = course.start || current.changes?.find(item => item.phase === 'Report' && !item.after && item.starts?.[course.id])?.starts?.[course.id];
      const start = after && (previous ? (original ? shift(previous) : after + previous.slice(10)) : '');
      return { ...course, start, ...(moveSlots && after ? {
        checkInFrom: shift(course.checkInFrom), checkInTo: shift(course.checkInTo), signUpTo: shift(course.signUpTo),
      } : {}) };
    }),
    pickups: report && after && moveSlots ? current.pickups.map(slot => !plan.slots.includes(slot) || (courseId && !slot.courseId)
      ? slot : { ...slot, date: shift(slot.date || '') }) : current.pickups,
    participants: current.participants.map(person => {
      if (!recipients.includes(person.id) || (!cancel && phase !== transfer)) return person;
      return {
        ...person, ...(cancel ? { enrollment: 'Annulée' as const } : { waveId: destination }), checkedIn: false,
        history: [{ id, label: phase, detail: [change.detail, change.reason].filter(Boolean).join(' · ') }, ...(person.history ?? [])],
      };
    }),
  };
  return next;
}
