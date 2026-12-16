import { useMemo } from 'react';

import { readSavedProfile } from './uploads';

const formatAltitude = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const formatDistance = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
const altitude = (value: number) => formatAltitude.format(value) + ' m';
const distance = (value: number) => formatDistance.format(value / 1000) + ' km';

export function CourseElevation({ track }: { track: Parameters<typeof readSavedProfile>[0] }) {
  const profile = useMemo(() => readSavedProfile(track), [track]);
  const segments = profile?.segments.filter(segment => segment.length > 1) ?? [];
  if (!profile?.distance || !segments.length) {
    return <p className="course-elevation-empty">Altitude indisponible dans ce tracé GPX.</p>;
  }

  let min = Infinity;
  let max = -Infinity;
  for (const segment of segments) {
    for (const point of segment) {
      min = Math.min(min, point.altitude);
      max = Math.max(max, point.altitude);
    }
  }
  const step = Math.max(5, Math.ceil((max - min) / 20) * 10);
  const low = Math.floor(min / step) * step;
  const high = Math.max(low + step * 2, Math.ceil(max / step) * step);
  const start = segments[0][0];
  const end = segments.at(-1)?.at(-1);

  return <figure className="course-elevation" aria-label={'Profil d’étape, altitude de ' + altitude(min) + ' à ' + altitude(max) +
    ' sur ' + distance(profile.distance)}>
    <figcaption>Profil d’étape</figcaption>
    <div className="course-elevation-chart" aria-hidden="true">
      <div className="course-elevation-altitudes"><span>{altitude(high)}</span><span>{altitude((low + high) / 2)}</span><span>{altitude(low)}</span></div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {[0, 50, 100].map(y => <line className="course-elevation-grid" key={y} x1="0" x2="100" y1={y} y2={y} />)}
        {segments.map((segment, index) => {
          const points = segment.map(point => [point.distance * 100 / profile.distance, 100 - (point.altitude - low) * 100 / (high - low)]);
          const line = points.map(point => point.join(',')).join(' ');
          return <g key={index}>
            <polygon className="course-elevation-fill" points={points[0][0] + ',100 ' + line + ' ' + points[points.length - 1][0] + ',100'} />
            <polyline className="course-elevation-line" points={line} />
          </g>;
        })}
      </svg>
      <div className="course-elevation-distances"><span>0 km</span><span>{distance(profile.distance / 2)}</span><span>{distance(profile.distance)}</span></div>
    </div>
    <dl className="course-elevation-summary">
      <div><dt>Départ</dt><dd>{start.distance === 0 ? altitude(start.altitude) : '—'}</dd></div>
      <div><dt>Point haut</dt><dd>{altitude(max)}</dd></div>
      <div><dt>Arrivée</dt><dd>{end?.distance === profile.distance ? altitude(end.altitude) : '—'}</dd></div>
    </dl>
  </figure>;
}
