import { changeLabel, decision } from './wireframe-lifecycle';
import { admission } from './wireframe-admission';
import type { Workspace } from './model';
import { applied, eventCover, type WireCourse, type WireEdition } from './wireframe-data';

export type PublicSettings = {
  visibility: 'listed' | 'link';
  courseIds?: string[];
  showRoutes: boolean;
  practical: string;
  contact?: string;
};

type PublicCourse = Pick<WireCourse, 'id' | 'name' | 'description' | 'distance' | 'start' | 'departure' | 'arrival' |
  'image' | 'elevationGain' | 'track' | 'stations' | 'channel' | 'signUpFrom' | 'signUpTo'> & {
    entries: { name: string; tariff: string; state: string; free?: number; conditions: string[] }[];
    external?: string;
  };

export type PublicPreview = {
  notices: string[];
  name: string; photo: string; city: string; region: string; day: string; endDay?: string; registrationDay?: string;
  description: string; settings: PublicSettings; courses: PublicCourse[];
};

export const defaultPublicSettings: PublicSettings = { visibility: 'listed', showRoutes: true, practical: '' };

export function publicPreview(event: Workspace, edition: WireEdition): PublicPreview {
  const { name, city, region, day, endDay, registrationDay, description, contact, access } = event.edition;
  const settings = edition.publicSettings ?? defaultPublicSettings;
  return {
    notices: edition.closure ? ['Édition clôturée'] : [...new Set(['', ...edition.courses.filter(course => !settings.courseIds || settings.courseIds.includes(course.id)).map(course => course.id)]
      .flatMap(id => {
        const item = decision(edition, id);
        return item ? [changeLabel(item)] : [];
      }))],
    name, photo: eventCover(event), city, region, day, endDay, registrationDay,
    description, settings: {
      visibility: settings.visibility, courseIds: settings.courseIds, showRoutes: settings.showRoutes,
      practical: edition.publicSettings?.practical ?? access, contact: settings.contact ?? contact,
    },
    courses: edition.courses.filter(course => !settings.courseIds || settings.courseIds.includes(course.id))
      .map(({ id, name, description, distance, start, departure, arrival, image, elevationGain, track, stations,
        waves, channel, external, signUpFrom, signUpTo }) => ({
        id, name, description, distance, start, departure, arrival, image, elevationGain, channel, signUpFrom, signUpTo,
        external: channel && channel !== 'Intégrées' ? external : undefined,
        entries: (waves.length ? waves : [{ id: '', name: '' }]).flatMap(wave => {
          const scope = { courseId: id, waveId: wave.id };
          const { access, tariff, state, free } = admission(edition, scope, registrationDay);
          if (access !== 'Public') return [];
          const conditions = applied(edition.conditions, scope).filter(rule => !rule.disabled).map(rule => rule.name);
          return [{ name: wave.name, tariff, state, free, conditions }];
        }),
        track: settings.showRoutes && track ? { name: track.name, lines: track.lines, profile: track.profile } : null,
        stations: settings.showRoutes ? stations : undefined,
      })),
  };
}

export function publicationChecks(preview: PublicPreview, editionHasCourses: boolean) {
  const withoutDistance = preview.courses.filter(course => !(Number(course.distance) > 0));
  const outsideDates = preview.courses.filter(course => {
    const day = course.start.slice(0, 10);
    return !day || (preview.day && (day < preview.day || day > (preview.endDay || preview.day)));
  });
  return [
    { label: 'Nom, date et lieu', detail: 'Compléter les informations de l’événement.',
      ready: !!(preview.name.trim() && preview.day && preview.city.trim() && preview.city !== 'À définir'), view: 'accueil', required: true },
    { label: 'Programme visible', detail: editionHasCourses ? 'Sélectionner au moins une course.' : 'Ajouter la première course.',
      ready: !!preview.courses.length, view: 'publication', required: true },
    ...(preview.courses.length ? [{ label: 'Distances', courseId: withoutDistance[0]?.id, detail: 'Compléter les distances de ' + withoutDistance.map(course => course.name).join(', ') + '.',
      ready: !withoutDistance.length, view: 'courses', required: true },
    { label: 'Dates des courses', courseId: outsideDates[0]?.id, detail: 'Vérifier les dates de départ de ' + outsideDates.map(course => course.name).join(', ') + '.',
      ready: !outsideDates.length, view: 'courses', required: false }] : []),
    { label: 'Affiche', detail: 'Ajouter une image principale à l’événement.',
      ready: !!preview.photo, view: 'accueil', required: false },
    { label: 'Ouverture des inscriptions', detail: 'Indiquer la date dès qu’elle est connue.',
      ready: !!preview.registrationDay || preview.courses.some(course => course.signUpFrom), view: 'accueil', required: false },
  ];
}

export function visibilityLabel(visibility: PublicSettings['visibility']) {
  return visibility === 'listed' ? 'Dans l’annuaire' : 'Via le lien uniquement';
}
