import { CalendarDays, ChevronLeft, ChevronRight, TriangleAlert } from 'lucide-react';
import { useState } from 'react';

import { todayInAlgeria } from './event-timing';
import { editionDate } from './model';

const sizes = ['Moins de 500', '500 à 2 000', 'Plus de 2 000'];
const examples = [
  { day: '2026-12-13', name: 'Foulées de la baie', club: 'Club de la baie', city: 'Alger', size: sizes[1] },
  { day: '2026-12-27', name: 'Circuit des pins', club: 'Atlas Trail', city: 'Blida', size: sizes[0] },
  { day: '2027-01-17', name: 'Boucle du littoral', club: 'Runners du Sahel', city: 'Tipaza', size: sizes[1] },
  { day: '2027-03-20', name: '10 km du port', club: 'Club de l’Ouest', city: 'Oran', size: sizes[1] },
  { day: '2027-03-28', name: 'Marathon de la baie', club: 'Club de la baie', city: 'Alger', size: sizes[2] },
  { day: '2027-05-16', name: 'Trail des cèdres', club: 'Atlas Trail', city: 'Bouira', size: sizes[1] },
];

const dates = [
  ['day', 'Date de l’événement'], ['endDay', 'Fin de l’événement'],
  ['registrationDay', 'Ouverture des inscriptions'], ['checkInDay', 'Check-in'],
] as const;
type DateKey = typeof dates[number][0];
export type Schedule = Partial<Record<DateKey, string>> & { eventSize?: string };
const week = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'];
const monthName = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const oneDay = 86400000;

function shiftMonth(month: string, offset: number) {
  const date = new Date(month + '-01T00:00:00Z');
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

export function CalendarSignal({ schedule }: { schedule: Schedule }) {
  const warnings = nearby(schedule);
  return <div className="wire-calendar-signal" role="status">
    {warnings.length > 0 && <div>
      <TriangleAlert size={20} aria-hidden="true" />
      <div><strong>Course comparable à 7 jours ou moins · Vous pouvez continuer</strong>
        {warnings.map(race => <p key={race.day}>{race.name} · {race.club} · {race.city} · {editionDate(race.day)}</p>)}
      </div>
    </div>}
  </div>;
}

function nearby({ day, endDay, eventSize }: Schedule) {
  if (!day) return [];
  const start = Date.parse(day);
  const end = endDay && endDay > day ? Date.parse(endDay) : start;
  return examples.filter(race => race.size === (eventSize ?? sizes[1]) &&
    Date.parse(race.day) >= start - 7 * oneDay && Date.parse(race.day) <= end + 7 * oneDay);
}

export function EventCalendar({ schedule, change }: { schedule: Schedule; change: (value: Schedule) => void }) {
  const [active, setActive] = useState<DateKey>('day');
  const [month, setMonth] = useState(() => (schedule.day || todayInAlgeria()).slice(0, 7));
  const first = new Date(month + '-01T00:00:00Z');
  const offset = (first.getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const similar = examples.filter(item => item.size === (schedule.eventSize ?? sizes[1]));
  function setDate(key: DateKey, value: string) {
    setActive(key);
    change({ ...schedule, [key]: value });
    if (value) setMonth(value.slice(0, 7));
  }

  return <div className="wire-calendar">
    <div className="wire-calendar-fields">
      <p className="wire-muted">Toutes les dates peuvent être complétées plus tard.</p>
      <label>Participants prévus
        <select name="eventSize" value={schedule.eventSize ?? sizes[1]}
          onChange={event => change({ ...schedule, eventSize: event.target.value })}>
          {sizes.map(size => <option key={size}>{size}</option>)}
        </select>
      </label>
      {dates.map(([key, label]) => <label key={key} data-active={active === key}>
        {label}
        <input type="date" name={key} value={schedule[key] ?? ''}
          onFocus={() => { setActive(key); if (schedule[key]) setMonth(schedule[key].slice(0, 7)); }}
          onChange={event => setDate(key, event.target.value)} />
      </label>)}
    </div>
    <div className="wire-month" role="group" aria-label="Calendrier des courses">
      <strong><CalendarDays size={16} aria-hidden="true" />{dates.find(([key]) => key === active)?.[1]}</strong>
      <div className="wire-month-heading">
        <button type="button" aria-label="Mois précédent" onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft size={18} /></button>
        <strong aria-live="polite">{monthName.format(first)}</strong>
        <button type="button" aria-label="Mois suivant" onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight size={18} /></button>
      </div>
      <div className="wire-days">
        {week.map(day => <span key={day} aria-hidden="true">{day}</span>)}
        {Array.from({ length: count }, (_, index) => {
          const day = month + '-' + String(index + 1).padStart(2, '0');
          const other = similar.find(race => race.day === day);
          return <button type="button" key={day} style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}
            aria-label={editionDate(day) + (other ? ' · ' + other.name : '')} title={other?.name}
            data-neighbor={!!other} aria-pressed={schedule[active] === day} onClick={() => setDate(active, day)}>
            {index + 1}
          </button>;
        })}
      </div>
      <small>● Course de même envergure · Données de démonstration</small>
    </div>
  </div>;
}
