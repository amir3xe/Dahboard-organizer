import { ArrowUpRight, CalendarDays } from 'lucide-react';

import { editionDate } from './model';
import { useScope } from './scope';
import { departureDetails } from './wireframe-admission';
import { isEnrolled, wireframeLink, type WireCourse, type WireEdition, type WireScope, type WireWave } from './wireframe-data';
import { Section, WireButton } from './wireframe-ui';

type CourseProps = { course: WireCourse; edition: WireEdition };

function dateTime(value?: string) {
  if (!value) return 'À compléter';
  return [editionDate(value.slice(0, 10)), value.slice(11, 16)].filter(Boolean).join(' · ');
}

function checkInTime(course: WireCourse, eventDay?: string) {
  const start = course.checkInFrom || eventDay;
  const end = course.checkInTo;
  if (!end) return dateTime(start);
  if (!start) return 'Jusqu’au ' + dateTime(end);
  const sameDay = start.slice(0, 10) === end.slice(0, 10);
  return dateTime(start) + ' – ' + (sameDay && course.checkInFrom ? end.slice(11, 16) : dateTime(end));
}

function DepartureRow({ edition, course, wave }: CourseProps & { wave?: WireWave }) {
  const { data } = useScope();
  const scope = { courseId: course.id, waveId: wave?.id ?? '' };
  const { access, state, tariff, counts, quota, conditions, proofs } = departureDetails(edition, scope, data.edition.registrationDay);
  const { active, reserved } = counts;
  const name = wave?.name ?? 'Départ unique';
  const time = wave ? wave.time : course.start.slice(11, 16);
  return <li>
    <a href={wireframeLink(data.id, 'courses', scope, 'SAS')}>
      <strong>{name}</strong>
      <span>{time || 'Heure à préciser'}</span>
    </a>
    <a href={wireframeLink(data.id, 'courses', scope, 'Tarifs et quotas')}>
      <span className="visually-hidden">{name} · Tarifs et quotas</span>
      <strong>{tariff}</strong>
      <span>{access}</span>
    </a>
    <a href={wireframeLink(data.id, 'inscriptions', scope)}>
      <span className="visually-hidden">{name}</span>
      <strong>Inscrits · {active}{quota && ' / ' + quota}</strong>
      <span>{state}</span>
    </a>
    <a href={wireframeLink(data.id, 'inscriptions', scope, 'reservations')}>
      <span className="visually-hidden">{name}</span>
      <strong>Réservations</strong>
      <span>{reserved} {reserved === 1 ? 'place' : 'places'}</span>
    </a>
    <a href={wireframeLink(data.id, 'courses', scope, 'Conditions')}>
      <span className="visually-hidden">{name}</span>
      <strong>Conditions · {conditions.length}</strong>
      <span>{proofs.length ? proofs.length + (proofs.length === 1 ? ' pièce' : ' pièces') : 'Aucune pièce'}</span>
    </a>
  </li>;
}

export function UnassignedEntries({ edition, course }: CourseProps) {
  const { data } = useScope();
  if (!course.waves.length) return null;
  const count = edition.participants.filter(item => item.courseId === course.id && !item.waveId && isEnrolled(item)).length;
  if (!count) return null;
  const register = wireframeLink(data.id, 'inscriptions', { courseId: course.id, waveId: '' });
  return <a className="wire-link" href={register + '&filtre=sans-sas'}>
    {count} {count === 1 ? 'inscrit' : 'inscrits'} sans SAS <ArrowUpRight size={16} aria-hidden="true" />
  </a>;
}

export function DepartureDetails({ edition, course, scope }: CourseProps & { scope: WireScope }) {
  const { data } = useScope();
  const wave = course.waves.find(item => item.id === scope.waveId);
  const { access, tariff, counts, quota, conditions } = departureDetails(edition, scope, data.edition.registrationDay);
  const links = [
    { name: 'Inscrits', value: [counts.active, quota].filter(value => value !== undefined).join(' / '),
      href: wireframeLink(data.id, 'inscriptions', scope) },
    { name: 'Accès et tarif', value: access + ' · ' + tariff,
      href: wireframeLink(data.id, 'courses', scope, 'Tarifs et quotas') },
    { name: 'Réservations', value: counts.reserved + (counts.reserved === 1 ? ' place' : ' places'),
      href: wireframeLink(data.id, 'inscriptions', scope, 'reservations') },
    { name: 'Conditions', value: conditions.map(item => item.name).join(' · ') || 'Aucune condition',
      href: wireframeLink(data.id, 'courses', scope, 'Conditions') },
  ];
  return <Section title={wave?.name ?? course.name}>
    <ul className="wire-selection-list wire-start-settings">
      {links.map(item => <li key={item.name}>
        <a href={item.href}><span>{item.name}</span><strong>{item.value}</strong><ArrowUpRight size={16} aria-hidden="true" /></a>
      </li>)}
    </ul>
  </Section>;
}

export function CourseParticipation({ edition, course, editSchedule }: CourseProps & { editSchedule: () => void }) {
  const { data } = useScope();
  const { registrationDay, checkInDay } = data.edition;
  const scope = { courseId: course.id, waveId: '' };
  return <Section title="Inscriptions et check-in" action={
    <WireButton icon={CalendarDays} label="Modifier les inscriptions et le check-in" onClick={editSchedule} />
  }>
    <dl className="wire-course-schedule">
      <div>
        <dt>Ouverture des inscriptions</dt>
        <dd>{dateTime(course.signUpFrom || registrationDay)}{!course.signUpFrom && registrationDay && ' · Événement'}</dd>
      </div>
      <div>
        <dt>Clôture des inscriptions</dt>
        <dd>{dateTime(course.signUpTo || course.start)}{!course.signUpTo && course.start && ' · Départ'}</dd>
      </div>
      <div>
        <dt>Check-in</dt>
        <dd>{checkInTime(course, checkInDay)}{!course.checkInFrom && checkInDay && ' · Événement'}</dd>
      </div>
    </dl>
    <ul className="wire-course-departures" aria-label="Inscriptions par départ">
      {course.waves.length ? course.waves.map(wave =>
        <DepartureRow key={wave.id} course={course} edition={edition} wave={wave} />
      ) : <DepartureRow course={course} edition={edition} />}
    </ul>
    {course.waves.length > 0 && <div className="wire-actions">
      <UnassignedEntries edition={edition} course={course} />
      <a className="wire-link" href={wireframeLink(data.id, 'courses', scope, 'Conditions')}>
        Conditions de la course <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <a className="wire-link" href={wireframeLink(data.id, 'courses', scope, 'Tarifs et quotas')}>
        Tarifs et quotas de la course <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </div>}
  </Section>;
}
