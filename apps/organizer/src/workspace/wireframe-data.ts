import type { Race, Workspace } from './model';
import { eventLink } from './scope';

export type WireWave = { id: string; name: string; time: string; capacity: string };
export type WireTrack = Pick<NonNullable<Race['track']>, 'name' | 'lines'>;
export type WireScope = { courseId: string; waveId: string };
export const allWireCourses: WireScope = { courseId: '', waveId: '' };

export type WireCourse = {
  id: string;
  name: string;
  description: string;
  start: string;
  departure: string;
  arrival: string;
  distance: string;
  elevationGain: string;
  elevationLoss: string;
  image: string;
  track: WireTrack | null;
  capacity: string;
  price: string;
  signUpFrom: string;
  signUpTo: string;
  checkInFrom: string;
  checkInTo: string;
  waves: WireWave[];
  categories?: string[];
};

export type WirePickup = {
  id: string;
  courseId: string;
  waveId: string;
  desk: string;
  start: string;
  end: string;
  bibs: string;
  address?: string;
  latitude?: string;
  longitude?: string;
  note?: string;
};

export function emptyCourse(id = ''): WireCourse {
  return {
    id, name: '', description: '', start: '', departure: '', arrival: '', distance: '',
    elevationGain: '', elevationLoss: '', image: '', track: null, capacity: '', price: '', signUpFrom: '',
    signUpTo: '', checkInFrom: '', checkInTo: '', waves: [],
  };
}

const exampleCourses: WireCourse[] = [
  {
    ...emptyCourse('a'), name: 'Course A', distance: '10', start: '2027-06-12T08:00', capacity: '265',
    description: 'Un aller-retour sur la corniche, entre la baie et les premières rues de la ville.',
    departure: 'Promenade du front de mer', arrival: 'Promenade du front de mer', elevationGain: '84', elevationLoss: '84',
    track: { name: 'Tracé de démonstration', lines: [
      '25,95 39,92 51,88 65,90 81,80 93,74 110,72 122,63 138,52 153,53 163,42 178,43 191,37 210,28 219,20 240,17 263,20 277,27 277,38 259,43 235,40 215,50 202,59 185,63 172,69 152,70 143,82 119,86 102,94 80,96 58,103 38,100 25,95',
    ] },
    waves: [{ id: 'a1', name: 'SAS A', time: '08:00', capacity: '120' }, { id: 'a2', name: 'SAS B', time: '08:15', capacity: '145' }],
    categories: ['Seniors', 'Masters'],
  },
  {
    ...emptyCourse('b'), name: 'Course B', distance: '21', start: '2027-06-12T09:00', capacity: '170',
    image: '/organizer-course-casbah.webp', description: 'Une boucle entre les hauteurs de la Casbah et le front de mer.',
    departure: 'Place des Martyrs', arrival: 'Front de mer', elevationGain: '216', elevationLoss: '210',
    track: { name: 'Tracé de démonstration', lines: [
      '48,83 43,68 57,62 61,46 76,45 85,59 101,57 106,43 119,30 133,33 139,15 152,12 162,24 180,20 195,30 200,45 220,43 230,57 251,53 259,67 249,77 228,74 215,91 198,87 183,99 164,94 151,104 134,96 117,100 105,87 88,89 81,77 65,83 56,94 40,91',
    ] },
    waves: [{ id: 'b1', name: 'SAS C', time: '09:00', capacity: '80' }, { id: 'b2', name: 'SAS D', time: '09:15', capacity: '90' }],
    categories: ['Espoirs', 'Seniors', 'Masters'],
  },
  { ...emptyCourse('c'), name: 'Course C', distance: '5', start: '2027-06-12T07:15',
    departure: 'Place des Martyrs', categories: ['Juniors', 'Seniors'] },
];

const examplePickups: WirePickup[] = [
  { id: 'p1', courseId: 'a', waveId: 'a1', desk: 'Guichet 01', start: '08:00', end: '09:00', bibs: '120',
    address: 'Point de démonstration · Alger', latitude: '36.784', longitude: '3.061' },
  { id: 'p2', courseId: 'a', waveId: 'a2', desk: 'Guichet 02', start: '09:00', end: '10:00', bibs: '145' },
  { id: 'p3', courseId: 'b', waveId: 'b1', desk: 'Guichet 01', start: '07:30', end: '08:45', bibs: '80',
    address: 'Place des Martyrs, Alger', note: 'Accès côté promenade.' },
  { id: 'p4', courseId: 'b', waveId: 'b2', desk: 'Guichet 03', start: '07:30', end: '09:00', bibs: '90' },
  { id: 'p5', courseId: 'c', waveId: '', desk: 'Guichet commun', start: '06:30', end: '07:00', bibs: '' },
];

export function wireframeScope(courses: WireCourse[], { courseId, waveId }: WireScope): WireScope {
  const course = courses.find(candidate => candidate.id === courseId);
  return course
    ? { courseId, waveId: course.waves.some(wave => wave.id === waveId) ? waveId : '' }
    : allWireCourses;
}

export function wireframeLink(eventId: string, view: string, scope: WireScope = allWireCourses) {
  const hash = eventLink(eventId, view);
  if (!scope.courseId) return hash;
  const params = new URLSearchParams({ course: scope.courseId });
  if (scope.waveId) params.set('sas', scope.waveId);
  return hash + '&' + params;
}

export function staffLink(eventId = '', postId = '') {
  const params = new URLSearchParams({ vue: 'staff' });
  if (eventId) params.set('event', eventId);
  if (postId) params.set('poste', postId);
  return '#' + params;
}

export type WireParticipant = WireScope & {
  id: string;
  name?: string;
  bib: string;
  category?: string;
  dossier: string;
  payment?: string;
  pickedUp: boolean;
  checkedIn: boolean;
};

const exampleParticipants: WireParticipant[] = [
  { id: 'Participant 01', bib: '104', courseId: 'a', waveId: 'a1', category: 'Masters', dossier: 'Confirmé', payment: 'Réglé', pickedUp: true, checkedIn: true },
  { id: 'Participant 02', bib: '192', courseId: 'a', waveId: 'a2', category: 'Masters', dossier: 'À vérifier', pickedUp: true, checkedIn: false },
  { id: 'Participant 03', bib: '307', courseId: 'b', waveId: 'b1', category: 'Seniors', dossier: 'Confirmé', payment: 'Réglé', pickedUp: true, checkedIn: false },
  { id: 'Participant 04', bib: '354', courseId: 'b', waveId: 'b2', category: 'Espoirs', dossier: 'Confirmé', pickedUp: false, checkedIn: false },
  { id: 'Participant 05', bib: '507', courseId: 'c', waveId: '', category: 'Juniors', dossier: 'Confirmé', pickedUp: true, checkedIn: true },
  { id: 'Participant 06', bib: '502', courseId: 'c', waveId: '', dossier: 'Confirmé', pickedUp: true, checkedIn: true },
];

export type WirePost = WireScope & {
  id: string;
  eventId: string;
  name: string;
  kind: 'pickup' | 'start';
  slot?: string;
  memberId?: string;
  requests?: WireRequest[];
};

export type WireRequest = { id: string; name: string; email?: string; status: 'À examiner' | 'Retenue' | 'Écartée' };
export type WireMember = { id: string; name: string; email?: string; role: string; access: 'Actif' | 'Invitation en attente' };
export type WireResult = { id: string; courseId: string; participantId?: string; name?: string; position: string; time: string };
export type WireEdition = { courses: WireCourse[]; pickups: WirePickup[]; participants: WireParticipant[]; posts: WirePost[]; members: WireMember[]; results: WireResult[] };
export type ChangeWireEdition = (change: (edition: WireEdition) => WireEdition) => void;

const examplePosts: WirePost[] = [
  { id: 'casbah-retrait', eventId: 'casbah', ...allWireCourses, kind: 'pickup', name: 'Remise · Guichet 01', slot: '07:30 – 08:45', memberId: 'lina' },
  { id: 'casbah-sas-c', eventId: 'casbah', courseId: 'b', waveId: 'b1', kind: 'start', name: 'Contrôle · SAS C', slot: '08:30 – 09:00', memberId: 'lina' },
  { id: 'casbah-sas-d', eventId: 'casbah', courseId: 'b', waveId: 'b2', kind: 'start', name: 'Contrôle · SAS D', memberId: 'm02',
    requests: [{ id: 'r02', name: 'Membre 02', status: 'Retenue' }] },
  { id: 'casbah-orientation', eventId: 'casbah', ...allWireCourses, kind: 'start', name: 'Orientation au départ',
    requests: [{ id: 'r03', name: 'Membre 03', status: 'À examiner' }] },
  { id: 'corniche-accueil', eventId: 'corniche', ...allWireCourses, kind: 'start', name: 'Accueil des participants' },
];

export function seedWireEdition(event: Workspace): WireEdition {
  const demo = event.id === 'casbah';
  return {
    courses: demo ? exampleCourses : event.races.map(race => ({
      ...emptyCourse(race.id), name: race.name, description: race.description, start: race.start,
      distance: race.km > 0 ? String(race.km) : '', departure: race.departure, arrival: race.arrival,
      track: race.track ?? null, waves: race.waves.map(wave => ({ id: wave.name, name: wave.name, time: wave.time, capacity: '' })),
    })),
    pickups: demo ? examplePickups : [],
    participants: demo ? exampleParticipants : [],
    posts: examplePosts.filter(post => post.eventId === event.id),
    members: demo ? [
      { id: 'lina', name: 'Lina', role: 'Terrain', access: 'Actif' },
      { id: 'm02', name: 'Membre 02', role: 'Terrain', access: 'Invitation en attente' },
    ] : [],
    results: demo ? [
      { id: 'result-1', courseId: 'c', participantId: 'Participant 05', position: '1', time: '00:20:18' },
      { id: 'result-2', courseId: 'c', participantId: 'Participant 06', position: '2', time: '00:21:42' },
    ] : [],
  };
}

export function scopeMatches(scope: WireScope, item: WireScope, includeShared = false) {
  return (!scope.courseId || item.courseId === scope.courseId || (includeShared && !item.courseId)) &&
    (!scope.waveId || item.waveId === scope.waveId || (includeShared && !item.waveId));
}

export function participantName(participant: WireParticipant) {
  return participant.name || participant.id;
}

export function upsertById<T extends { id: string }>(items: T[], item: T): T[] {
  return items.some(existing => existing.id === item.id)
    ? items.map(existing => existing.id === item.id ? item : existing)
    : [...items, item];
}
