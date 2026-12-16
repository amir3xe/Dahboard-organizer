import { ArrowUpRight, ChevronRight, Flag, Route } from 'lucide-react';
import Image from 'next/image';
import { useRef } from 'react';

import { CourseElevation } from './course-elevation';
import { Trace } from './race-editor';
import { rewardsLink, wireframeLink, type WireCourse, type WireScope } from './wireframe-data';
import { AddAction, RowActions } from './wireframe-ui';

export function CourseRoute({ course }: { course: Pick<WireCourse, 'name' | 'track'> }) {
  if (!course.track) return null;
  return <div className="wire-course-route-stack">
    <div className="wire-course-route"><Trace race={course} endpoints /></div>
    <CourseElevation track={course.track} />
  </div>;
}

function OverviewDetails({ course, eventId, scope }: {
  course: WireCourse;
  eventId: string;
  scope: WireScope;
}) {
  const facts = [
    ['Départ', course.start.slice(11, 16)],
    ['Distance', course.distance && course.distance + ' km'],
    ['Dénivelé +', course.elevationGain && course.elevationGain + ' m'],
    ['Lieu de départ', course.departure],
    ['Arrivée', course.arrival],
  ].filter(([, value]) => value);

  return <div className="wire-course-details-body">
    <div className="wire-overview-course-heading">
      <div><h2 id="wire-overview-course-title">{course.name}</h2>{course.description && <p>{course.description}</p>}</div>
      {facts.length > 0 && <dl className="wire-course-metrics">
        {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>}
    </div>
    <section className="wire-course-route-section">
      <h3><Route size={16} aria-hidden="true" /> Parcours GPX</h3>
      {course.track ? <div className="wire-course-route"><Trace race={course} endpoints /></div> :
        <p className="wire-empty-note">Aucun tracé GPX ajouté pour cette course.</p>}
    </section>
    {course.image && <details className="wire-details"><summary>Photo de la course</summary>
      <Image className="wire-course-photo" src={course.image} alt="" width={720} height={360} unoptimized />
    </details>}
    <div className="wire-actions">
      <a className="wire-link" href={wireframeLink(eventId, 'courses', scope)}>Fiche de la course <ArrowUpRight size={16} aria-hidden="true" /></a>
      <a className="wire-link" href={wireframeLink(eventId, 'courses', scope, 'SAS')}>Voir les départs <ArrowUpRight size={16} aria-hidden="true" /></a>
      <a className="wire-link" href={wireframeLink(eventId, 'retraits', scope)}>Voir le retrait <ArrowUpRight size={16} aria-hidden="true" /></a>
      <a className="wire-link" href={rewardsLink(eventId, scope)}>Récompenses <ArrowUpRight size={16} aria-hidden="true" /></a>
    </div>
  </div>;
}

export function WireframeOverview({ courses, scope, eventId, select, add, edit, remove, status, standalone }: {
  standalone: boolean;
  status: (id: string) => string | undefined;
  courses: WireCourse[];
  scope: WireScope;
  eventId: string;
  select: (scope: WireScope) => void;
  add: () => void;
  edit: (course: WireCourse) => void;
  remove: (course: WireCourse) => void;
}) {
  const details = useRef<HTMLElement>(null);
  const selected = standalone ? undefined : courses.find(course => course.id === scope.courseId) ?? courses[0];
  const Heading = standalone ? 'h1' : 'h2';
  const detailScope = { courseId: selected?.id ?? '', waveId: selected?.id === scope.courseId ? scope.waveId : '' };

  return <div className="wire-overview-layout">
    <section className="wire-program" data-standalone={standalone} aria-labelledby="wire-program-title">
      <div className="wire-section-heading">
        <Heading id="wire-program-title">Programme des courses</Heading>
        <AddAction label="Ajouter une course" action={add} />
      </div>
      {courses.length > 0 ? <ul className="wire-program-list">{courses.map(course => <li key={course.id}>
        <button className="wire-program-course" type="button" aria-pressed={standalone ? undefined : selected?.id === course.id}
          aria-controls={standalone ? undefined : 'wire-overview-course'}
          onClick={() => {
            if (scope.courseId !== course.id) select({ courseId: course.id, waveId: '' });
            if (window.matchMedia('(max-width: 63.99rem)').matches) details.current?.focus();
          }}>
          <span className="wire-program-leading" aria-hidden="true">{course.image
            ? <Image src={course.image} alt="" width={44} height={44} unoptimized />
            : <Flag size={17} />}</span>
          <span className="wire-program-course-copy">
            <strong>{[course.name, status(course.id)].filter(Boolean).join(' · ')}</strong>
            <span>{[course.distance && course.distance + ' km', course.start.slice(11, 16),
              course.waves.length ? course.waves.length + ' SAS' : 'Départ unique'].filter(Boolean).join(' · ')}</span>
          </span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <RowActions name={course.name} edit={() => edit(course)} remove={() => remove(course)} inline />
      </li>)}</ul> : <p>Aucune course au programme.</p>}
    </section>
    {selected && <>
      <article className="wire-course-details wire-overview-course" id="wire-overview-course" ref={details}
        tabIndex={-1} aria-labelledby="wire-overview-course-title">
        <OverviewDetails course={selected} eventId={eventId} scope={detailScope} />
      </article>
      {selected.track && <div className="wire-overview-elevation"><CourseElevation track={selected.track} /></div>}
    </>}
  </div>;
}
