import { useState } from 'react';
import { departureDetails, places } from './wireframe-admission';
import { OutcomeList, type BatchProps } from './wireframe-batch';
import { scopeTitle } from './wireframe-collection';
import { allWireCourses, dossierStatus, isEnrolled, participantName, paymentStatus, recordDecision,
  wireframeLink, type WireParticipant } from './wireframe-data';
import { EditForm, ScopeFields } from './wireframe-forms';

const example = 'Nom;E-mail;Taille\nParticipant 07;p07@example.org;M\nParticipant 08;p08@example.org;S\nParticipant 07;p07@example.org;M\n;contact@example.org;L';

function splitRow(line: string, separator: string) {
  return line.split(new RegExp(separator + '(?=(?:[^"]*"[^"]*")*[^"]*$)'))
    .map(value => value.trim().replace(/^"|"$/g, '').replaceAll('""', '"'));
}

export function RegisterImport({ eventId, edition, scope, update, finish, close }: BatchProps) {
  const [target, setTarget] = useState(scope);
  const [source, setSource] = useState('Exemple CSV');
  const [content, setContent] = useState(example);
  const [problem, setProblem] = useState('');
  const [header, ...lines] = content.trim().split(/\r?\n/);
  const separator = header.includes(';') ? ';' : ',';
  const columns = splitRow(header, separator).map(value => value.toLowerCase());
  const nameIndex = columns.indexOf('nom');
  const emailIndex = columns.findIndex(value => ['email', 'e-mail'].includes(value));
  const details = departureDetails(edition, target);
  const limit = Math.min(details.counts.free, places(edition, allWireCourses).free, places(edition, { ...target, waveId: '' }).free);
  const known = new Map<string, WireParticipant>();
  for (const person of edition.participants.filter(isEnrolled)) {
    if (person.email) known.set(person.email.toLowerCase(), person);
    known.set(participantName(person).trim().toLowerCase(), person);
  }
  const seen = new Set<string>();
  let count = 0;
  const rows = lines.filter(line => line.trim()).map((line, index) => {
    const values = splitRow(line, separator);
    const name = values[nameIndex] || '';
    const email = values[emailIndex] || '';
    const key = (email || name).toLowerCase();
    const person = known.get(key) || known.get(name.toLowerCase());
    const reason = !name ? 'Nom manquant' : email && !/^\S+@\S+\.\S+$/.test(email) ? 'E-mail invalide'
      : person ? 'Doublon possible · registre' : seen.has(key) ? 'Doublon · fichier' : count >= limit ? 'Quota atteint' : '';
    if (!reason) { count++; seen.add(key); }
    return { name: name || 'Ligne ' + (index + 2), email, size: values[columns.indexOf('taille')], person, reason };
  });
  const summary = count + ' à importer · ' + (rows.length - count) + ' écarté(s)';
  const blocked = details.access !== 'Public' || ['Annulées', 'Suspendues'].includes(details.state) || !!edition.closure;
  return <EditForm title="Importer les inscriptions" close={close} saveLabel="Importer la sélection" steps={[
    { title: 'Source', review: [['Source', source]], problem: problem || (nameIndex < 0 || !rows.length ? 'Vérifiez la colonne Nom et les lignes du fichier.' : undefined),
      fields: <>
        <label className="wire-file">Fichier CSV ou Excel<input type="file" accept=".csv,.xlsx" onChange={async event => {
          const input = event.currentTarget;
          const file = input.files?.[0];
          if (!file) { setSource('Exemple CSV'); setContent(example); setProblem(''); return; }
          setSource(file.name);
          if (/\.xlsx$/i.test(file.name)) { setContent(example); setProblem(''); return; }
          setProblem('Lecture en cours…');
          try {
            const data = await file.text();
            if (input.files?.[0] === file) { setContent(data); setProblem(''); }
          } catch { setProblem('Fichier illisible.'); }
        }} /></label>
        <p>{/\.xlsx$/i.test(source) ? 'Aperçu Excel simulé sur des lignes fictives.' : 'Colonnes CSV · Nom, E-mail, Taille'}</p>
        <label>Lignes à contrôler<textarea rows={5} value={content} onChange={event => setContent(event.target.value)} /></label>
        <ScopeFields departure courses={edition.courses} scope={target} change={setTarget} />
      </> },
    { title: 'Aperçu', review: [['Contrôle', summary]], problem: blocked ? 'Choisissez un départ public disponible.' : !count ? 'Aucune ligne à importer.' : undefined,
      fields: <><strong>{scopeTitle(edition, target)} · {summary}</strong>
        <p>Les doublons restent dans le bilan. Les nouveaux dossiers seront à vérifier.</p>
        <OutcomeList rows={rows} /></> },
  ]} onSave={() => {
    const added: WireParticipant[] = [];
    const outcomes = rows.map(row => {
      if (row.reason) return row;
      const person: WireParticipant = { ...target, name: row.name, email: row.email, size: row.size, id: crypto.randomUUID(),
        bib: '', dossier: 'À vérifier', pickedUp: false, checkedIn: false };
      person.history = recordDecision(person, 'Import', source);
      added.push(person);
      return { ...row, person, reason: 'Importé · À vérifier' };
    });
    update(current => ({ ...current, participants: [...current.participants, ...added] }));
    finish({ title: count + ' importé(s) · ' + (rows.length - count) + ' écarté(s)', rows: outcomes,
      link: wireframeLink(eventId, 'inscriptions', target) + '&filtre=dossiers', destination: 'Dossiers à vérifier' });
  }} />;
}

export function RegisterExport({ people, edition, scope, finish, close }: BatchProps & { people: WireParticipant[] }) {
  const [excel, setExcel] = useState(false);
  const [contacts, setContacts] = useState(false);
  const columns = ['Nom', 'Départ', 'Dossard', 'Dossier', 'Paiement', ...(contacts ? ['E-mail', 'Téléphone'] : [])];
  const rows = people.map(person => [participantName(person), scopeTitle(edition, person), person.bib, dossierStatus(edition, person),
    paymentStatus(edition, person) || '', ...(contacts ? [person.email || '', person.phone || ''] : [])]);
  return <EditForm title="Exporter le registre" close={close} saveLabel="Télécharger le registre" steps={[
    { title: 'Périmètre', review: [['Départ', scopeTitle(edition, scope)], ['Participants', String(rows.length)]], fields: <>
      <strong>{scopeTitle(edition, scope)} · {rows.length} participant(s)</strong>
      <label>Format<select name="format" onChange={event => setExcel(event.target.value === 'excel')}>
        <option value="csv">CSV</option><option value="excel">Excel · CSV avec point-virgule</option>
      </select></label>
      <div className="core-checks"><label><input type="checkbox" name="contacts" checked={contacts}
        onChange={event => setContacts(event.target.checked)} />Inclure les coordonnées</label></div>
    </> },
    { title: 'Aperçu', review: [['Colonnes', columns.join(' · ')]], fields: <>
      <strong>{columns.join(' · ')}</strong>
      <OutcomeList rows={rows.slice(0, 5).map(([name, ...data]) => ({ name, reason: data.filter(Boolean).join(' · ') }))} />
    </> },
  ]} onSave={() => {
    const csv = [columns, ...rows].map(row => row.map(value => '"' + (/^\s*[=+\-@]/.test(value) ? "'" : '') +
      value.replaceAll('"', '""') + '"').join(excel ? ';' : ',')).join('\r\n');
    const link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + csv);
    link.download = 'inscriptions.csv';
    link.click();
    finish({ title: 'Export préparé', rows: [{ name: link.download, reason: rows.length + ' participant(s)' }] });
  }} />;
}
