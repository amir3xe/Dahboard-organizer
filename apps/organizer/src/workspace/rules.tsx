import { ArrowRight, ChevronDown, Flag, Plus, Route, SlidersHorizontal } from 'lucide-react';
import { useRef, useState } from 'react';

import { CourseElevation } from './course-elevation';
import { EditorForm } from './dialog';
import { effectiveRules, type Rules, type Save, type Workspace } from './model';
import { RaceEditor, Trace } from './race-editor';
import { paths } from './scope';
const fields = [
  ['price', 'Prix de l’inscription (DZD)'],
  ['capacity', 'Capacité totale'],
  ['reserved', 'Places réservées'],
] as const;
function Editor({ data, path, save }: Readonly<{ data: Workspace; path: string; save: Save }>) {
  const [values, setValues] = useState<Partial<Rules>>({ ...data.rules[path] }),
    [message, setMessage] = useState('');
  const parent = path.split('/').slice(0, -1).join('/');
  const effective = { ...effectiveRules(data, parent || path), ...values };
  return (
    <EditorForm
      className="editor"
      onSave={async () => {
        const ok = await save((d) => {
          d.rules[path] = values;
          if (
            paths(d).some((p) => {
              const r = effectiveRules(d, p);
              return r.reserved > r.capacity;
            })
          )
            throw Error(
              'Les places réservées dépassent la capacité à ce niveau ou dans une règle héritée.'
            );
        });
        if (ok) setMessage('Règles enregistrées.');
      }}
    >
      <div className="course-panel-heading">
        <span className="course-panel-icon"><SlidersHorizontal size={17} aria-hidden="true" /></span>
        <div><h3>Tarif et capacité</h3><p>{path.split('/').join(' › ')}</p></div>
      </div>
      {fields.map(([key, label]) => (
        <div className="rule" key={key}>
          <label>
            {label}
            <input
              disabled={parent !== '' && values[key] === undefined}
              min={key === 'capacity' ? 1 : 0}
              required={true}
              step="1"
              type="number"
              value={values[key] ?? effective[key]}
              onChange={(e) => {
                setMessage('');
                setValues({ ...values, [key]: e.target.valueAsNumber });
              }}
            />
          </label>
          {parent && (
            <label className="check">
              <input
                checked={values[key] !== undefined}
                type="checkbox"
                onChange={(e) => {
                  const v = { ...values };
                  if (e.target.checked) v[key] = effective[key];
                  else delete v[key];
                  setValues(v);
                  setMessage('');
                }}
              />
              {values[key] === undefined
                ? 'Hérité de ' +
                  (path
                    .split('/')
                    .slice(0, -1)
                    .reverse()
                    .find(
                      (_, i) =>
                        data.rules[
                          path
                            .split('/')
                            .slice(0, -1 - i)
                            .join('/')
                        ]?.[key] !== undefined
                    ) ?? 'Événement')
                : 'Valeur spécifique'}
            </label>
          )}
        </div>
      ))}
      <p>
        <strong>{effective.capacity - effective.reserved}</strong> places publiques sur{' '}
        {effective.capacity}
      </p>
      <button className="primary">Enregistrer les règles</button>
      <p role="status">{message}</p>
    </EditorForm>
  );
}
export function RuleScreen({
  data,
  save,
  path,
  select,
}: Readonly<{
  data: Workspace;
  save: Save;
  path: string;
  select: (p: string) => void;
}>) {
  const [edit, setEdit] = useState<'new' | 'edit' | null>(null);
  const courseControl = useRef<HTMLSelectElement>(null);
  const race = data.races.find((r) => path === 'Événement/' + r.name ||
    r.waves.some((w) => path === 'Événement/' + r.name + '/' + w.name));
  const racePath = race ? 'Événement/' + race.name : 'Événement';
  const wave = race?.waves.find((w) => path === racePath + '/' + w.name);
  return (
    <section className="course-workspace" aria-labelledby="course-workspace-title">
      <div className="course-workspace-heading">
        <h2 id="course-workspace-title">Courses et SAS</h2>
        <button type="button" onClick={() => setEdit('new')}><Plus size={17} aria-hidden="true" /> Ajouter une course</button>
      </div>
      <div className="course-controls" role="group" aria-label="Périmètre des réglages">
        <label>
          <span>Course</span>
          <span className="course-select">
            <Flag size={16} aria-hidden="true" />
            <select ref={courseControl} value={racePath} onChange={event => select(event.target.value)}>
              <option value="Événement">Tout l’événement</option>
              {data.races.map((option) => <option value={'Événement/' + option.name} key={option.id}>{option.name}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </span>
        </label>
        {race && (race.waves.length > 0 ? (
          <label>
            <span>SAS de départ</span>
            <span className="course-select">
              <Route size={16} aria-hidden="true" />
              <select value={path} onChange={event => select(event.target.value)}>
                <option value={racePath}>Toute la course</option>
                {race.waves.map(option => <option value={racePath + '/' + option.name} key={option.name}>{option.name}</option>)}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </span>
          </label>
        ) : <span className="course-single-start">Départ unique</span>)}
      </div>
      <div className="course-panels">
        <Editor data={data} key={path} path={path} save={save} />
        {race ? (
          <section className="course-preview" aria-label="Parcours et départ">
            <div className="course-panel-heading">
              <span className="course-panel-icon"><Route size={17} aria-hidden="true" /></span>
              <div><h3>{race.name}</h3><p>{race.km} km · D+ {race.up} m · D− {race.down} m</p></div>
            </div>
            {race.description && <p>{race.description}</p>}
            <p>
              {race.start ? new Date(race.start).toLocaleString('fr-FR') : 'Départ à préciser'} · {race.departure}
              {race.arrival && ' → ' + race.arrival}
            </p>
            {wave && <p className="wave-summary">
              <b>SAS {wave.name}</b> · Départ {wave.time} · {wave.private ? 'Sur invitation' : 'Public'}
              {wave.target && ' · Objectif ' + wave.target}
            </p>}
            <Trace race={race} />
            {race.track && <CourseElevation track={race.track} />}
            <div className="course-preview-actions">
              <button onClick={() => setEdit('edit')}>Modifier le parcours{race.waves.length ? ' et les SAS' : ''}</button>
              {race.track && <a download={race.track.name}
                href={'data:application/gpx+xml;charset=utf-8,' + encodeURIComponent(race.track.xml)}>
                Télécharger le GPX
              </a>}
            </div>
          </section>
        ) : (
          <section className="course-preview" aria-labelledby="course-list-title">
            <div className="course-panel-heading">
              <span className="course-panel-icon"><Flag size={17} aria-hidden="true" /></span>
              <div><h3 id="course-list-title">Courses de l’événement</h3><p>Ouvrir un parcours ou ses réglages de départ.</p></div>
            </div>
            {data.races.length ? <ul className="course-overview-list">
              {data.races.map(course => <li key={course.id}>
                <button type="button" onClick={() => {
                  select('Événement/' + course.name);
                  courseControl.current?.focus();
                }}>
                  <span><strong>{course.name}</strong><small>
                    {course.km ? course.km.toLocaleString('fr-FR') + ' km' : 'Distance à préciser'} · {course.waves.length ? course.waves.length + ' SAS' : 'Départ unique'}
                  </small></span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </li>)}
            </ul> : <div className="course-empty"><p>Aucune course ajoutée.</p><button type="button" onClick={() => setEdit('new')}>Ajouter la première course</button></div>}
          </section>
        )}
      </div>
        {edit && (
          <RaceEditor close={() => setEdit(null)} data={data} original={edit === 'edit' ? race : undefined} save={save} />
        )}
    </section>
  );
}
