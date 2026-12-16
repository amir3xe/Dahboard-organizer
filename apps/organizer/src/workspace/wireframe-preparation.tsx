import { ArrowUpRight } from 'lucide-react';
import { CopySettings } from './wireframe-closure';
import { Decisions } from './wireframe-decisions';

import { isEnrolled, scopeMatches, wireframeLink, type ChangeWireEdition, type WireEdition, type WireScope } from './wireframe-data';
import { editionDate } from './model';
import { useScope } from './scope';

import { Section } from './wireframe-ui';

export function Preparation({ edition, eventId, scope, update, duplicate }: {
  edition: WireEdition; eventId: string; scope: WireScope; update: ChangeWireEdition; duplicate: (source: WireEdition) => void;
}) {
  const { data } = useScope();
  const milestones = [
    ['Ouverture des inscriptions', data.edition.registrationDay],
    ['Check-in', data.edition.checkInDay],
    ['Événement', data.edition.day],
  ];
  const course = edition.courses.find(item => item.id === scope.courseId);
  const wave = course?.waves.find(item => item.id === scope.waveId);
  const title = [course?.name ?? 'Tout l’événement', wave?.name].filter(Boolean).join(' · ');
  const groups = [
    ['inscriptions', 'Inscriptions', edition.participants.filter(item => isEnrolled(item) && scopeMatches(scope, item)).length, 'participants'],
    ['retraits', 'Dossards', edition.pickups.filter(item => scopeMatches(scope, item, true)).length, 'créneaux'],
    ['equipe', 'Équipe', edition.posts.filter(item => scopeMatches(scope, item, true)).length, 'postes'],
    ['terrain', 'Jour J', edition.participants.filter(item => item.checkedIn && scopeMatches(scope, item)).length, 'présences'],
  ] as const;

  return <>
    <Section title={'Suivi · ' + title}>
      <div className="wire-breakdown">{groups.map(([view, name, count, unit]) =>
        <a key={view} href={wireframeLink(eventId, view, scope)}>
          <strong>{name}</strong><span>{unit} · {count}</span><ArrowUpRight size={17} aria-hidden="true" />
        </a>)}</div>
    </Section>
    <div id="preparation" tabIndex={-1}>
      <Section title="Préparation de l’événement" action={<CopySettings edition={edition} duplicate={duplicate} />}>
        <dl className="wire-milestones">
          {milestones.map(([label, day]) => <div key={label}><dt>{label}</dt><dd>{day ? editionDate(day) : 'À compléter'}</dd></div>)}
        </dl>
      </Section>
      <Decisions edition={edition} update={update} />
    </div>
  </>;
}
