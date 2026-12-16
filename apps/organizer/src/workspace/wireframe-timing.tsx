import { useState } from 'react';
import { Upload } from 'lucide-react';

import { Choice, Collection, FieldPair, type WorkspaceProps } from './wireframe-collection';
import { isEnrolled, participantName, scopeMatches, upsertById, type TimingPoint, type WireCourse, type WirePassage } from './wireframe-data';
import { EditForm, textField as field } from './wireframe-forms';
import { Section, WireButton } from './wireframe-ui';

const pointTypes = ['Départ', 'Intermédiaire', 'Ravitaillement', 'Arrivée'];
const sources = ['Saisie manuelle', 'Puce', 'Chronométreur externe'];

export function TimingBoard({ edition, course, scope, update }: WorkspaceProps & { course: WireCourse }) {
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState('');
  const points = edition.timingPoints.filter(point => point.courseId === course.id)
    .sort((left, right) => Number(left.km) - Number(right.km));
  const participants = edition.participants.filter(person => person.courseId === course.id && isEnrolled(person));
  const passages = edition.passages.filter(item => scopeMatches(scope, item));
  const stations = course.stations ?? [];
  return <>
    <div className="core-split">
      <Collection<TimingPoint> title="Points de passage" singular="Point de passage" items={points}
        empty="Aucun point de passage défini."
        removal="Les passages déjà saisis restent dans le journal avec le nom du point."
        summary={item => [item.kind, item.km && 'km ' + item.km, stations.find(station => station.id === item.stationId)?.name].filter(Boolean).join(' · ')}
        steps={item => [
          { title: 'Point', fields: <>
            <label>Nom du point<input name="name" defaultValue={item?.name} /></label>
            <FieldPair><Choice label="Type" name="kind" options={pointTypes} value={item?.kind} />
              <label>Kilomètre<input name="km" type="number" min="0" step="0.01" defaultValue={item?.km} /></label></FieldPair>
          </> },
          { title: 'Lien au parcours', fields: <label>Ravitaillement associé<select name="station" defaultValue={item?.stationId ?? ''}>
            <option value="">Aucun ravitaillement associé</option>
            {stations.map(station => <option key={station.id} value={station.id}>{station.name} · km {station.km}</option>)}
          </select></label> },
        ]} read={fields => {
          const station = stations.find(item => item.id === field(fields, 'station'));
          const name = field(fields, 'name') || station?.name;
          const km = field(fields, 'km') || station?.km || '';
          if (!name) throw Error('Renseignez le nom du point ou choisissez un ravitaillement.');
          if (Number(km) < 0) throw Error('Renseignez un kilomètre positif.');
          return { courseId: course.id, name, kind: field(fields, 'kind'), km, stationId: station?.id ?? '' };
        }}
        save={item => update(current => ({ ...current, timingPoints: upsertById(current.timingPoints, item) }))}
        remove={item => update(current => ({ ...current, timingPoints: current.timingPoints.filter(point => point.id !== item.id) }))} />
      <Section title="Fichier de chronométrage" action={<WireButton icon={Upload} label="Préparer l’import des temps"
        onClick={() => setImporting(true)} />}>
        {imported && <p className="wire-muted">{imported}</p>}
        {!!points.length && <ol className="core-track" aria-label="Points le long du parcours">
          {points.map(point => <li key={point.id}><strong>{point.name}</strong><span>{point.km ? 'km ' + point.km : point.kind}</span></li>)}
        </ol>}
      </Section>
    </div>
    <Collection<WirePassage & { name: string }> title="Journal des passages" singular="Passage"
      empty="Aucun passage saisi pour ce départ." items={passages.map(item => ({ ...item, name: item.pointName }))}
      summary={item => {
        const person = edition.participants.find(entry => entry.id === item.participantId);
        return [item.participantLabel || (person && participantName(person)), item.time, item.source, item.note].filter(Boolean).join(' · ');
      }}
      steps={item => [
        { title: 'Participant et point', fields: <>
          <label>Participant<select name="participant" defaultValue={item?.participantId}>
            <option value="">Sélectionner</option>
            {item?.participantId && !participants.some(person => person.id === item.participantId) &&
              <option value={item.participantId}>{item.participantLabel}</option>}
            {participants.filter(person => person.id === item?.participantId || scopeMatches(scope, person)).map(person =>
              <option key={person.id} value={person.id}>{participantName(person)}{person.bib && ' · #' + person.bib}</option>)}
          </select></label>
          <label>Point de passage<select name="point" defaultValue={item?.pointId}>
            <option value="">Sélectionner</option>
            {item && !points.some(point => point.id === item.pointId) && <option value={item.pointId}>{item.pointName}</option>}
            {points.map(point => <option key={point.id} value={point.id}>{point.name}</option>)}
          </select></label>
        </> },
        { title: 'Temps relevé', fields: <>
          <FieldPair><label>Heure de passage<input name="time" type="time" step="1" defaultValue={item?.time} /></label>
            <Choice label="Source" name="source" options={sources} value={item?.source} /></FieldPair>
          <label>Note<textarea name="note" rows={3} defaultValue={item?.note} /></label>
        </> },
      ]} read={(fields, original) => {
        const pointId = field(fields, 'point');
        const participantId = field(fields, 'participant');
        const point = points.find(item => item.id === pointId);
        const person = participants.find(item => item.id === participantId);
        const pointName = point?.name || (pointId === original?.pointId ? original?.pointName : '');
        const participantLabel = person ? participantName(person) : (participantId === original?.participantId ? original?.participantLabel : '');
        const time = field(fields, 'time');
        if (!pointName || !participantLabel || !time) throw Error('Renseignez le participant, le point et l’heure du passage.');
        return { name: pointName, pointName, participantLabel, courseId: course.id, pointId,
          waveId: person?.waveId ?? original?.waveId ?? '', participantId, time, source: field(fields, 'source'), note: field(fields, 'note') };
      }}
      save={({ name: _name, ...item }) => update(current => ({ ...current, passages: upsertById(current.passages, item) }))}
      remove={item => update(current => ({ ...current, passages: current.passages.filter(entry => entry.id !== item.id) }))} />
    {importing && <EditForm title="Préparer l’import des temps" close={() => setImporting(false)} steps={[
      { title: 'Fichier', fields: <label className="wire-file">Fichier de chronométrage<input name="file" type="file" accept=".csv,.xlsx" /></label> },
      { title: 'Correspondance', fields: <>
        <Choice label="Contenu" name="content" options={['Temps de passage', 'Résultats d’arrivée']} />
        <Choice label="Identifiant du coureur" name="key" options={['N° de dossard', 'Identifiant participant']} />
        <p className="wire-muted">Import simulé pour {course.name}.</p>
      </> },
    ]} onSave={fields => {
      const file = fields.get('file');
      if (!(file instanceof File) || !file.name) throw Error('Sélectionnez un fichier de chronométrage.');
      setImported([file.name, field(fields, 'content'), field(fields, 'key')].join(' · '));
      setImporting(false);
    }} />}
  </>;
}
