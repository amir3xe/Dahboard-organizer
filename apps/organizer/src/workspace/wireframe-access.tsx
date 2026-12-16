import { useState, type ReactNode } from 'react';
import { ArrowUpRight, Pencil } from 'lucide-react';

import { applied, depth, upsertById, wireframeLink, type Condition, type Rate,
  type ScopedItem, type WireCourse, type WireEdition, type WireScope } from './wireframe-data';
import { admission, places } from './wireframe-admission';
import { useScope } from './scope';
import { ConfirmRemoval, EditForm, textField as field } from './wireframe-forms';
import { AddAction, ExampleTable, RowActions, Section, WireButton, useItemEditor } from './wireframe-ui';
import { Checks, Choice, Collection, FieldPair, scopeTitle, values, type WorkspaceProps } from './wireframe-collection';

type Rule = Condition | Rate;

export function ScopeSummary({ edition, scope, prices, select }: Pick<WorkspaceProps, 'edition' | 'scope'> & {
  prices: boolean; select: (next: WireScope) => void;
}) {
  const targets = [{ courseId: '', waveId: '' }, ...edition.courses.flatMap(course => [
    { courseId: course.id, waveId: '' }, ...course.waves.map(wave => ({ courseId: course.id, waveId: wave.id })),
  ])];
  const rules: Rule[] = prices ? edition.rates : edition.conditions;
  return <Section title={prices ? 'Tarifs par départ' : 'Répartition des conditions'}>
    <ExampleTable columns={['Périmètre', 'Héritage', 'Création locale', 'Exceptions', prices ? 'Capacité' : 'Pièces attendues']}
      rows={targets.map(target => {
        const rows = applied(rules, target);
        const local = rows.filter(rule => depth(rule) === depth(target));
        const overrides = local.filter(rule => rule.id !== rule.origin);
        const course = edition.courses.find(item => item.id === target.courseId);
        const wave = course?.waves.find(item => item.id === target.waveId);
        const selected = target.courseId === scope.courseId && target.waveId === scope.waveId;
        return [
          <button type="button" className="core-target" data-depth={depth(target)} aria-pressed={selected}
            onClick={() => select(target)}>{scopeTitle(edition, target)}<ArrowUpRight size={14} aria-hidden="true" /></button>,
          rows.length - local.length, local.length - overrides.length, overrides.length,
          prices ? wave?.capacity || course?.capacity || edition.capacity || 'Sans limite' :
            rows.filter(rule => 'proof' in rule && !rule.disabled && rule.proof !== 'Aucune').length,
        ];
      })} />
  </Section>;
}

function Rules<T extends Rule>({ title, singular, edition, scope, rules, change, steps, read, summary }: {
  title: string; singular: string; edition: WireEdition; scope: WireScope; rules: T[]; change: (rules: T[]) => void;
  steps: (item?: T) => { title: string; fields: ReactNode }[];
  read: (fields: FormData, base: ScopedItem & { origin: string }) => T;
  summary: (rule: T) => string;
}) {
  const editor = useItemEditor<T>();
  const rows = applied(rules, scope);
  const item = editor.dialog?.item;
  const parent = item && depth(item) < depth(scope);
  const source = scopeTitle(edition, scope);
  return <Section title={title} action={<AddAction label={'Ajouter · ' + singular} action={editor.add} />}>
    <div className="core-origin"><strong>{source}</strong>
      <span>{scope.waveId ? 'Ce SAS uniquement' : scope.courseId ? 'Transmis aux SAS' : 'Transmis aux courses et aux SAS'}</span>
    </div>
    {rows.length ? <ul className="core-list">{rows.map(rule => {
      const inherited = depth(rule) < depth(scope);
      return <li key={rule.id}>
        <div><small>{inherited ? 'Hérité de ' + scopeTitle(edition, rule) : rule.origin === rule.id ? 'Défini ici' : 'Exception locale'}</small>
          <strong>{rule.name}</strong><div className="core-summary">{summary(rule)}</div></div>
        {inherited ? <WireButton icon={Pencil} label={'Créer une exception · ' + rule.name} onClick={() => editor.edit(rule)} /> :
          <RowActions name={rule.name} edit={() => editor.edit(rule)} remove={() => editor.remove(rule)} />}
      </li>;
    })}</ul> : <p className="core-empty">Aucune règle pour ce périmètre.</p>}
    {editor.dialog?.action === 'edit' && <EditForm title={(parent ? 'Exception' : item ? 'Modifier' : 'Ajouter') + ' · ' + singular}
      close={editor.close} steps={steps(item)} notice={{ step: 0, content: <p className="core-notice">
        {parent && 'Hérité de ' + scopeTitle(edition, item) + ' → '}{source}</p> }}
      onSave={fields => {
        const id = item && !parent ? item.id : crypto.randomUUID();
        change(upsertById(rules, read(fields, { ...scope, id, origin: item?.origin ?? id, name: field(fields, 'name') || singular })));
        editor.close();
      }} />}
    {editor.dialog?.action === 'remove' && item && <ConfirmRemoval name={item.name} close={editor.close}
      title={item.origin !== item.id ? 'Retirer l’exception' : 'Supprimer la règle'}
      detail={item.origin !== item.id ? 'La règle héritée s’appliquera à nouveau.' : 'Les exceptions liées seront aussi retirées.'}
      remove={() => {
        change(rules.filter(rule => rule.id !== item.id && rule.origin !== item.id));
        editor.close();
      }} />}
  </Section>;
}

export function Conditions({ edition, scope, update, eventId }: WorkspaceProps & { eventId: string }) {
  const active = applied(edition.conditions, scope).filter(item => !item.disabled);
  const required = active.filter(item => item.proof !== 'Aucune');
  return <div className="core-split">
    <Rules title="Conditions de participation" singular="Condition" rules={edition.conditions} edition={edition} scope={scope}
      change={conditions => update(current => ({ ...current, conditions }))}
      summary={item => item.disabled ? 'Dispense' : [item.kind, item.detail, item.check].filter(Boolean).join(' · ')}
      steps={item => [
        { title: 'Condition', fields: <>
          <label>Intitulé<input name="name" defaultValue={item?.name} /></label>
          <FieldPair>
            <Choice name="kind" label="Critère" value={item?.kind} options={['Âge et minorité', 'Sexe', 'Résidence', 'Santé', 'Performance', 'Règlement', 'Autre']} />
            <Choice name="mode" label="Application" value={item?.disabled ? 'Dispense' : 'Exigée'} options={['Exigée', 'Dispense']} />
          </FieldPair>
          <label>Critères et exceptions<textarea name="detail" rows={3} defaultValue={item?.detail} /></label>
        </> },
        { title: 'Vérification', fields: <>
          <Choice name="proof" label="Pièce attendue" value={item?.proof} options={['Fichier', 'Lien', 'Document à compléter', 'Accord à donner', 'Aucune']} />
          <Choice name="check" label="Contrôle" value={item?.check} options={['Manuel', 'Automatique']} />
        </> },
      ]}
      read={(fields, base) => ({ ...base, kind: field(fields, 'kind'), detail: field(fields, 'detail'),
        disabled: field(fields, 'mode') === 'Dispense', proof: field(fields, 'proof'), check: field(fields, 'check') })} />
    <Section title="Dossier attendu">
      {required.length ? <dl className="wire-detail-list">{required.map(item =>
        <div key={item.id}><dt>{item.name}</dt><dd>{item.proof}</dd></div>)}</dl> : <p className="core-empty">Aucune pièce demandée à ce niveau.</p>}
      <a className="wire-link" href={wireframeLink(eventId, 'inscriptions', scope)}>Voir les dossiers <ArrowUpRight size={16} /></a>
    </Section>
  </div>;
}

export function Prices({ edition, scope, update, eventId }: WorkspaceProps & { eventId: string }) {
  const [edit, setEdit] = useState(false);
  const course = edition.courses.find(item => item.id === scope.courseId);
  const wave = course?.waves.find(item => item.id === scope.waveId);
  const base = wave ?? course ?? edition;
  const access = wave?.access || course?.access || edition.access || 'Public';
  const quota = wave?.capacity || course?.capacity || edition.capacity;
  const amount = wave?.price || course?.price || edition.price;
  const [channel, setChannel] = useState(course?.channel ?? 'Intégrées');
  const { data } = useScope();
  const program = edition.courses.filter(item => !course || course.id === item.id).flatMap(item =>
    item.waves.length ? item.waves.filter(entry => !wave || wave.id === entry.id)
      .map(entry => ({ courseId: item.id, waveId: entry.id })) : [{ courseId: item.id, waveId: '' }]);
  return <div className="core-split">
    {program.length > 0 && <div className="core-stations">
      <Section title="Inscriptions par départ" action={<a className="wire-link" href={wireframeLink(eventId, 'publication', scope)}>
        Page publique <ArrowUpRight size={16} />
      </a>}>
        <ExampleTable columns={['Départ', 'Accès', 'État', 'Tarif', 'Inscrits', 'Réservées', 'Places publiques restantes']}
          rows={program.map(target => {
            const info = admission(edition, target, data.edition.registrationDay);
            const counts = places(edition, target);
            return [<a className="wire-link" href={wireframeLink(eventId, 'inscriptions', target)}>{scopeTitle(edition, target)}</a>,
              info.access, info.state, info.tariff, counts.active,
              <a className="wire-link" href={wireframeLink(eventId, 'inscriptions', target, 'reservations')}>{counts.reserved}</a>,
              info.free ?? '—'];
          })} />
      </Section>
    </div>}
    <Rules title="Périodes tarifaires" singular="Tarif" rules={edition.rates} edition={edition} scope={scope}
      change={rates => update(current => ({ ...current, rates }))}
      summary={item => [item.amount && item.amount + ' ' + item.currency, item.quota && item.quota + ' places',
        item.start.replace('T', ' '), item.end.replace('T', ' '), item.payment].filter(Boolean).join(' · ')}
      steps={item => [
        { title: 'Période', fields: <>
          <label>Intitulé<input name="name" defaultValue={item?.name} /></label>
          <FieldPair>
            <label>Ouverture<input type="datetime-local" name="start" defaultValue={item?.start ?? course?.signUpFrom} /></label>
            <label>Clôture<input type="datetime-local" name="end" defaultValue={item?.end ?? course?.signUpTo} /></label>
          </FieldPair>
        </> },
        { title: 'Tarif et quota', fields: <>
          <FieldPair>
            <label>Montant<input type="number" name="amount" defaultValue={item?.amount ?? amount} /></label>
            <Choice label="Devise" name="currency" value={item?.currency} options={['DZD', 'EUR']} />
          </FieldPair>
          <label>Places sur la période<input type="number" name="quota" defaultValue={item?.quota} placeholder="Sans limite" /></label>
          <Choice label="Encaissement" name="payment" value={item?.payment} options={['Plateforme', 'Organisateur', 'Sur justificatif', 'Gratuit']} />
        </> },
      ]}
      read={(fields, common) => ({ ...common, amount: field(fields, 'amount'), currency: field(fields, 'currency'),
        quota: field(fields, 'quota'), payment: field(fields, 'payment'), start: field(fields, 'start'), end: field(fields, 'end') })} />
    <Section title="Accès et quotas" action={<WireButton icon={Pencil} label="Modifier les accès et quotas"
      onClick={() => { setChannel(course?.channel ?? 'Intégrées'); setEdit(true); }} />}>
      <dl className="wire-detail-list">
        <div><dt>Accès</dt><dd>{access}{!base.access && course && ' · hérité'}</dd></div>
        {course && <div><dt>Inscriptions</dt><dd>{course.channel ?? 'Intégrées'}</dd></div>}
        <div><dt>Capacité</dt><dd>{quota || 'Sans limite'}{!base.capacity && course && ' · héritée'}</dd></div>
        <div><dt>Tarif de base</dt><dd>{amount ? amount + ' DZD' : 'À définir'}{!base.price && course && ' · hérité'}</dd></div>
      </dl>
      <a className="wire-link" href={wireframeLink(eventId, 'inscriptions', scope) + '&cible=reservations'}>
        Réservations et invitations <ArrowUpRight size={16} /></a>
    </Section>
    {edit && <EditForm title={'Accès · ' + scopeTitle(edition, scope)} close={() => setEdit(false)} steps={[
      { title: 'Accès', fields: <>
        <Choice label="Visibilité" name="access" value={base.access || undefined}
          options={[...(course ? ['Hériter'] : []), 'Public', 'Sur invitation', 'Manuel']} />
        {course && !wave && <>
          <label>Inscriptions<select name="channel" value={channel} onChange={event => setChannel(event.target.value)}>
            <option>Intégrées</option><option>Externes</option><option>Hybrides</option>
          </select></label>
          {channel !== 'Intégrées' && <label>Lien externe<input name="external" defaultValue={course.external} /></label>}
        </>}
      </> },
      { title: 'Valeurs par défaut', fields: <>
        <label>Capacité<input type="number" name="capacity" defaultValue={base.capacity}
          placeholder={course ? 'Hériter' : 'Sans limite'} /></label>
        <label>Tarif en DZD<input type="number" name="price" defaultValue={base.price} placeholder={course ? 'Hériter' : 'À définir'} /></label>
      </> },
    ]} onSave={fields => {
      const values = { capacity: field(fields, 'capacity'), price: field(fields, 'price'),
        access: field(fields, 'access') === 'Hériter' ? '' : field(fields, 'access') };
      update(current => course ? { ...current, courses: current.courses.map(item => item.id !== course.id ? item :
        wave ? { ...item, waves: item.waves.map(entry => entry.id === wave.id ? { ...entry, ...values } : entry) } :
          { ...item, ...values, channel, external: field(fields, 'external') }) } : { ...current, ...values });
      setEdit(false);
    }} />}
  </div>;
}

const services = ['Eau', 'Alimentation', 'Soins'].map(name => ({ id: name, name }));

export function Stations({ course, save }: { course: WireCourse; save: (course: WireCourse) => void }) {
  const stations = [...course.stations ?? []].sort((a, b) => Number(a.km) - Number(b.km));
  return <div className="core-stations">
    <Collection title="Points de ravitaillement" singular="Point de ravitaillement" items={stations}
      empty="Aucun point sur ce parcours."
      summary={item => [item.km && 'Km ' + item.km, item.location, ...item.services, item.other, item.cutoff && 'Barrière à ' + item.cutoff].filter(Boolean).join(' · ')}
      steps={item => [
        { title: 'Emplacement', fields: <>
          <label>Nom du point<input name="name" defaultValue={item?.name} /></label>
          <label>Lieu ou repère<input name="location" defaultValue={item?.location} /></label>
          <FieldPair>
            <label>Distance en km<input type="number" step="any" name="km" defaultValue={item?.km} /></label>
            <label>Barrière horaire<input type="time" name="cutoff" defaultValue={item?.cutoff} /></label>
          </FieldPair>
        </> },
        { title: 'Services', fields: <>
          <strong>Services disponibles</strong>
          <Checks name="services" choices={services} selected={item?.services} />
          <label>Autres services et précisions<textarea name="other" rows={3} defaultValue={item?.other} /></label>
        </> },
      ]}
      read={fields => ({ name: field(fields, 'name') || 'Ravitaillement', location: field(fields, 'location'),
        km: field(fields, 'km'), cutoff: field(fields, 'cutoff'), services: values(fields, 'services'), other: field(fields, 'other') })}
      save={item => save({ ...course, stations: upsertById(stations, item) })}
      remove={item => save({ ...course, stations: stations.filter(point => point.id !== item.id) })}>
      <ol className="core-track" aria-label="Ordre des ravitaillements">
        <li>Départ</li>{stations.map(item => <li key={item.id}>{item.km ? item.km + ' km' : item.name}</li>)}
        <li>Arrivée{course.distance && ' · ' + course.distance + ' km'}</li>
      </ol>
    </Collection>
  </div>;
}
