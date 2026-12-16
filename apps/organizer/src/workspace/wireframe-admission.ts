import { decision, announcement, closing, opening } from './wireframe-lifecycle';
import { todayInAlgeria } from './event-timing';
import { allWireCourses, applied, isEnrolled, scopeMatches, type WireEdition, type WireScope } from './wireframe-data';

export function capacity(edition: WireEdition, scope: WireScope): number | undefined {
  const course = edition.courses.find(item => item.id === scope.courseId);
  if (scope.waveId) return Number(course?.waves.find(wave => wave.id === scope.waveId)?.capacity) || undefined;
  if (course) {
    if (Number(course.capacity) > 0) return Number(course.capacity);
    const waves = course.waves.map(wave => Number(wave.capacity));
    return waves.length && waves.every(n => n > 0) ? waves.reduce((sum, n) => sum + n, 0) : undefined;
  }
  if (Number(edition.capacity) > 0) return Number(edition.capacity);
  const courses = edition.courses.map(item => capacity(edition, { courseId: item.id, waveId: '' }));
  return courses.length && courses.every(n => n !== undefined) ? courses.reduce((sum, n) => sum + (n ?? 0), 0) : undefined;
}

export function places(edition: WireEdition, scope: WireScope) {
  const active = edition.participants.filter(person => isEnrolled(person) && scopeMatches(scope, person));
  const reserves = edition.reserves.filter(reserve => scopeMatches(scope, reserve));
  let reserved = 0;
  let unused = 0;
  for (const reserve of reserves) {
    const invitations = edition.invitations.filter(item => item.reserve === reserve.id);
    const assigned = active.filter(person => invitations.some(invitation => invitation.id === person.invitationId)).length;
    const quantity = Math.max(0, Number(reserve.quantity) || 0);
    reserved += quantity;
    unused += Math.max(0, quantity - assigned);
  }
  const limit = capacity(edition, scope);
  // A registered guest already occupies one of the reserved places.
  const free = limit === undefined ? Infinity : Math.max(0, limit - active.length - unused);
  return { active: active.length, reserved, unused, free, limit };
}

export function departureDetails(edition: WireEdition, scope: WireScope, registrationDay?: string) {
  const conditions = applied(edition.conditions, scope).filter(rule => !rule.disabled);
  const proofs = conditions.filter(rule => rule.proof !== 'Aucune');
  const counts = places(edition, scope);
  return { ...admission(edition, scope, registrationDay, counts), counts, quota: counts.limit, conditions, proofs };
}

export function admission(edition: WireEdition, scope: WireScope, openingDate?: string, counts = places(edition, scope)) {
  const course = edition.courses.find(item => item.id === scope.courseId);
  const wave = course?.waves.find(item => item.id === scope.waveId);
  const access = wave?.access || course?.access || edition.access || 'Public';
  const price = wave?.price || course?.price || edition.price;
  const rates = applied(edition.rates, scope);
  const limits = [counts.free];
  if (course) limits.push(places(edition, allWireCourses).free);
  if (course && wave) limits.push(places(edition, { courseId: course.id, waveId: '' }).free);
  // Public capacity excludes private starts, even if their quota is not filled.
  if (course && !wave && course.waves.length) {
    const available = course.waves.reduce((sum, start) => {
      if ((start.access || access) !== 'Public') return sum;
      return sum + places(edition, { courseId: course.id, waveId: start.id }).free;
    }, 0);
    limits.push(available);
  }
  const now = todayInAlgeria() + 'T' + new Date().toLocaleTimeString('fr-FR', {
    timeZone: 'Africa/Algiers', hour: '2-digit', minute: '2-digit',
  });
  const current = rates.filter(rate => (!rate.start || rate.start <= now) && (!rate.end || rate.end >= now));
  if (current.length && current.every(rate => Number(rate.quota) > 0)) {
    const quota = current.reduce((sum, rate) => sum + Number(rate.quota), 0);
    limits.push(Math.max(0, quota - counts.active));
  }
  const free = Math.min(...limits);
  const from = course?.signUpFrom || openingDate;
  const until = course?.signUpTo || course?.start;
  const external = course?.channel === 'Externes';
  let state = 'Ouvertes';
  if (access !== 'Public') state = 'Accès réservé';
  else if (until && until < now) state = 'Clôturées';
  else if (from && from > now) state = 'À venir';
  else if (external) state = 'Site externe';
  else if (free === 0) state = 'Complet';
  else if (rates.length && !current.length) state = rates.some(rate => rate.start > now) ? 'À venir' : 'Clôturées';
  else if (!from && !current.length) state = 'Ouverture à préciser';
  const latest = decision(edition, scope.courseId);
  if (latest?.phase === opening && latest.after <= now && access === 'Public' && free > 0 && !rates.length) state = external ? 'Site externe' : 'Ouvertes';
  if (latest?.phase === announcement) state = 'À venir';
  if (latest?.phase === closing || edition.closure) state = 'Clôturées';
  if (latest?.phase === 'Annulation') state = 'Annulées';
  if (latest?.phase === 'Report' && !latest.after) state = 'Suspendues';
  const basePrice = price === '0' ? 'Gratuit' : price ? price + ' DZD' : 'Tarif à préciser';
  const tariff = current.map(rate => {
    if (rate.payment === 'Gratuit' || rate.amount === '0') return 'Gratuit';
    return rate.amount ? rate.amount + ' ' + rate.currency : basePrice;
  }).join(' / ') || basePrice;
  return { state, access, tariff, free: !['Annulées', 'Clôturées', 'Suspendues'].includes(state) && Number.isFinite(free) && access === 'Public' && !external ? free : undefined };
}
