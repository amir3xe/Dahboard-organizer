import { ArrowUpRight, ChevronRight, Flag } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import { Panel } from './dialog';
import { Trace } from './race-editor';
import { wireframeLink, type WireCourse, type WireScope } from './wireframe-data';

export function CourseRoute({ course }: { course: WireCourse }) {
  if (!course.track) return null;
  return <div className="wire-course-route"><Trace race={course} endpoints /></div>;
}

function OverviewDetails({ course, eventId, scope, mobile = false }: {
  course: WireCourse;
  eventId: string;
  scope: WireScope;
  mobile?: boolean;
}) {
  const facts = [
    ['Départ', course.start.slice(11, 16)],
    ['Distance', course.distance && course.distance + ' km'],
    ['Dénivelé +', course.elevationGain && course.elevationGain + ' m'],
    ['Lieu de départ', course.departure],
    ['Arrivée', course.arrival],
  ].filter(([, value]) => value);

  return <article className="wire-course-details" aria-label={'Aperçu · ' + course.name}>
    <div className="wire-course-details-body">
      {!mobile && <h2>{course.name}</h2>}
      {course.description && <p>{course.description}</p>}
      {facts.length > 0 && <dl className="wire-course-metrics">
        {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>}
      {course.track && <section className="wire-course-route-section">
        <h3>Parcours GPX</h3>
        <CourseRoute course={course} />
      </section>}
      {course.image && <details className="wire-details"><summary>Photo de la course</summary>
        <Image className="wire-course-photo" src={course.image} alt="" width={720} height={360} unoptimized />
      </details>}
      <div className="wire-actions">
        <a className="wire-link" href={wireframeLink(eventId, 'courses', scope)}>Voir les départs <ArrowUpRight size={16} aria-hidden="true" /></a>
        <a className="wire-link" href={wireframeLink(eventId, 'retraits', scope)}>Voir le retrait <ArrowUpRight size={16} aria-hidden="true" /></a>
      </div>
    </div>
  </article>;
}

export function WireframeOverview({ courses, scope, eventId, select }: {
  courses: WireCourse[];
  scope: WireScope;
  eventId: string;
  select: (scope: WireScope) => void;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const selected = courses.find(course => course.id === scope.courseId) ?? courses[0];
  const detailScope = { courseId: selected?.id ?? '', waveId: selected?.id === scope.courseId ? scope.waveId : '' };

  return <div className="wire-layout wire-overview-layout">
    <section className="wire-program" aria-labelledby="wire-program-title">
      <div className="wire-section-heading"><h2 id="wire-program-title">Programme des courses</h2></div>
      {courses.length > 0 ? <ul className="wire-program-list">{courses.map(course => <li key={course.id}>
        <button className="wire-program-course" type="button" aria-pressed={selected?.id === course.id}
          onClick={() => {
            if (scope.courseId !== course.id) select({ courseId: course.id, waveId: '' });
            if (window.matchMedia('(max-width: 63.99rem)').matches) setShowDetails(true);
          }}>
          <span className="wire-program-leading" aria-hidden="true"><Flag size={17} /></span>
          <span className="wire-program-course-copy">
            <strong>{course.name}</strong>
            <span>{[course.distance && course.distance + ' km', course.start.slice(11, 16),
              course.waves.length ? course.waves.length + ' SAS' : 'Départ unique'].filter(Boolean).join(' · ')}</span>
          </span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </li>)}</ul> : <p>Aucune course au programme.</p>}
    </section>
    {selected && <div className="wire-context wire-overview-desktop">
      <OverviewDetails course={selected} eventId={eventId} scope={detailScope} />
    </div>}
    {selected && showDetails && <Panel title={selected.name} close={() => setShowDetails(false)} centered>
      <div className="wire-overview-dialog"><OverviewDetails course={selected} eventId={eventId} scope={detailScope} mobile /></div>
    </Panel>}
  </div>;
}
