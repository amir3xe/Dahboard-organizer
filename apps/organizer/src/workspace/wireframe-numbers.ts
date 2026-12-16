import { dossierStatus, isEnrolled, type WireEdition, type WireParticipant } from './wireframe-data';

export function bibLocked(edition: WireEdition, person: WireParticipant) {
  return Boolean(person.bib && (person.pickedUp || person.checkedIn || dossierStatus(edition, person) === 'Confirmé'
    || edition.results.some(item => item.participantId === person.id)));
}

export function ranges(text: string) {
  return Array.from(text.matchAll(/(\d+)(?:\s*[-–—]\s*(\d+))?/g), ([, from, to]) =>
    ({ first: Number(from), last: Number(to || from) }));
}

export function bibRange(edition: WireEdition) {
  return edition.bibRange ?? { first: 1, last: Math.min(10000, Math.max(100, Number(edition.capacity) || 0)) };
}

export function numberBook(edition: WireEdition) {
  const used = new Map(edition.participants.filter(person => person.bib && isEnrolled(person)).map(person => [Number(person.bib), person]));
  const reserved = edition.reserves.flatMap(item => ranges(item.numbers).map(range => ({ ...range, item })));
  const invites = edition.invitations.filter(invite => invite.bib && invite.status !== 'Déclinée');
  const reservation = (number: number) => reserved.find(range => number >= range.first && number <= range.last)?.item;
  const invitation = (number: number) => invites.find(item => Number(item.bib) === number);
  const issue = (person: WireParticipant, bib: string) => {
    const n = Number(bib);
    if (!/^\d+$/.test(bib) || !Number.isSafeInteger(n) || n < 1) return 'Numéro invalide';
    if (used.has(n) && used.get(n)?.id !== person.id) return 'Numéro déjà attribué';
    const invite = invitation(n);
    const reserve = reservation(n);
    const { first, last } = bibRange(edition);
    if (!invite && !reserve && !used.has(n) && (n < first || n > last)) return 'Numéro hors plage · ' + first + ' – ' + last;
    if (invite && invite.id !== person.invitationId) return 'Numéro réservé sur invitation';
    if (reserve && !invitesFor(person, reserve.id)) return 'Numéro réservé · ' + reserve.name;
    return '';
  };
  function invitesFor(person: WireParticipant, reserve: string) {
    return edition.invitations.some(item => item.id === person.invitationId && item.reserve === reserve && item.status !== 'Déclinée');
  }
  return { used, reserved, invites, reservation, invitation, issue };
}

export function bibIssue(edition: WireEdition, person: WireParticipant, bib: string) {
  return numberBook(edition).issue(person, bib);
}
