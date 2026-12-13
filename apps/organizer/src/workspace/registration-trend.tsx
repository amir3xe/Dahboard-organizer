import { useState } from 'react';

import type { Runner } from './model';
function localDay(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
export function RegistrationTrend({
  runners,
  showLatest = false,
}: Readonly<{ runners: Runner[]; showLatest?: boolean }>) {
  const [period, setPeriod] = useState(14);
  const totals = new Map<string, number>();
  for (const r of runners) {
    if (r.registeredAt) {
      const date = localDay(new Date(r.registeredAt));
      totals.set(date, (totals.get(date) ?? 0) + 1);
    }
  }
  const today = localDay(new Date());
  const latest = [...totals.keys()].sort((a, b) => a.localeCompare(b)).at(-1);
  const [chosenEnd, setEnd] = useState('');
  const currentWindowStart = new Date(today + 'T12:00:00');
  currentWindowStart.setDate(currentWindowStart.getDate() - period + 1);
  const end =
    chosenEnd || (showLatest && latest && latest < localDay(currentWindowStart) ? latest : today);
  const days = Array.from({ length: period }, (_, i) => {
    const d = new Date(end + 'T12:00:00');
    d.setDate(d.getDate() - period + i + 1);
    const label = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    return { label, day: localDay(d), count: totals.get(localDay(d)) ?? 0 };
  });
  const maximum = Math.max(1, ...days.map((d) => d.count)),
    sum = days.reduce((n, d) => n + d.count, 0);
  return (
    <section className="trend">
      <div className="program-head">
        <div>
          <h2>Évolution des inscriptions</h2>
          <small>
            {sum} inscription{sum > 1 ? 's' : ''} sur la période
          </small>
        </div>
        <div className="trend-controls">
          <label>
            Période
            <select
              aria-label="Période"
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
            >
              <option value="7">7 jours</option>
              <option value="14">14 jours</option>
              <option value="30">30 jours</option>
            </select>
          </label>
          <label>
            Jusqu’au
            <input
              required={true}
              type="date"
              value={end}
              onChange={(e) => {
                if (e.target.value) setEnd(e.target.value);
              }}
            />
          </label>
        </div>
      </div>
      <div aria-hidden="true" className="trend-plot">
        {days.map((d) => (
          <div key={d.day} title={d.label + ' · ' + d.count}>
            <span style={{ height: (100 * d.count) / maximum + '%' }} />
          </div>
        ))}
      </div>
      <div className="plot-range">
        <small>{days[0]?.label}</small>
        <small>{days.at(-1)?.label}</small>
      </div>
      <details>
        <summary>Valeurs par jour</summary>
        <div className="daily-values">
          {days.map((d) => (
            <p key={d.day}>
              {d.label}
              <strong>{d.count}</strong>
            </p>
          ))}
        </div>
      </details>
      {runners.some((r) => !r.registeredAt) && (
        <small>Les dossiers historiques sans date figurent uniquement dans les totaux.</small>
      )}
    </section>
  );
}
