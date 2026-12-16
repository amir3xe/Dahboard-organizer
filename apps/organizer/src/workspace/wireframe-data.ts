import type { Race, TrackProfile, Workspace } from './model';
import { eventLink } from './scope';
import type { PublicPreview, PublicSettings } from './wireframe-publication-data';

export type WireWave = { id: string; name: string; time: string; capacity: string; access?: string; price?: string; minTime?: string; maxTime?: string };
export type WireTrack = Pick<NonNullable<Race['track']>, 'name' | 'lines' | 'profile'> & { xml?: string };
export type WireScope = { courseId: string; waveId: string };
export type ScopedItem = WireScope & { id: string; name: string };
export type Condition = ScopedItem & {
  origin: string; kind: string; detail: string; proof: string; check: string; disabled: boolean;
};
export type Rate = ScopedItem & {
  origin: string; amount: string; currency: string; start: string; end: string; quota: string; payment: string;
};
export type Reserve = ScopedItem & { quantity: string; numbers: string; note: string };
export type Invitation = { id: string; name: string; reserve: string; email: string; bib: string; payer: string; status: string };
export type Evidence = { id: string; name: string; file: string; decision: string; note: string; document?: File; chrono?: string };
export type Supply = ScopedItem & { required: string; supplied: string; variants: string; quantity: string; stock?: Record<string, number> };
export type HandoverRecord = WireScope & {
  document?: File;
  id: string; personId: string; name: string; bib: string; slotId: string; desk: string; date: string;
  recipient: string; proxy: boolean; operator: string; proof: string; reason: string; cancelled?: string;
  items: { id: string; name: string; variant: string }[];
};
export type Pack = ScopedItem & { items: string[]; note: string };
export type Station = { id: string; name: string; km: string; location: string; services: string[]; other: string; cutoff: string };
export const allWireCourses: WireScope = { courseId: '', waveId: '' };
export type RewardScope = WireScope & { category: string };
export const allRewards: RewardScope = { ...allWireCourses, category: '' };
export type WireReward = {
  id: string;
  name: string;
  description: string;
  image: string;
  stock: string;
  scopes: RewardScope[];
  lot: string;
  amount: string;
  audience: 'participants' | 'finishers' | 'ranking';
  division: 'general' | 'women' | 'men';
  rankFrom: string;
  rankTo: string;
};

export function rewardScopeKey({ courseId, waveId, category }: RewardScope) {
  return JSON.stringify([courseId, waveId, category]);
}

export function updateRewardScopes(rewards: WireReward[], update: (scope: RewardScope) => RewardScope | undefined) {
  return rewards.flatMap(rule => {
    const scopes = new Map<string, RewardScope>();
    for (const scope of rule.scopes) {
      const next = update(scope);
      if (next) scopes.set(rewardScopeKey(next), next);
    }
    return scopes.size ? [{ ...rule, scopes: [...scopes.values()] }] : [];
  });
}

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
  channel?: string;
  external?: string;
  stations?: Station[];
  access?: string;
};

export type WirePickup = {
  allocation?: Record<string, number>;
  date?: string;
  packs?: string[];
  proxy?: string;
  proof?: string;
  category?: string;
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

export function eventCover(event: Workspace) {
  return event.edition.photo || (event.id === 'casbah' ? '/organizer-corniche.webp' : '');
}

export function emptyCourse(id = ''): WireCourse {
  return {
    id, name: '', description: '', start: '', departure: '', arrival: '', distance: '',
    elevationGain: '', elevationLoss: '', image: '', track: null, capacity: '', price: '', signUpFrom: '',
    signUpTo: '', checkInFrom: '', checkInTo: '', waves: [],
  };
}

function exampleProfile(samples: [distance: number, altitude: number][]): TrackProfile {
  return { distance: samples.at(-1)?.[0] ?? 0, segments: [samples.map(([distance, altitude]) => ({ distance, altitude }))] };
}

const exampleCourses: WireCourse[] = [
  {
    ...emptyCourse('a'), name: 'Course A', distance: '10', start: '08:00', capacity: '265', price: '1800',
    description: 'Un aller-retour sur la corniche, entre la baie et les premières rues de la ville.',
    departure: 'Promenade du front de mer', arrival: 'Promenade du front de mer', elevationGain: '84', elevationLoss: '84',
    track: { name: 'Tracé de démonstration', lines: [
      '25,95 39,92 51,88 65,90 81,80 93,74 110,72 122,63 138,52 153,53 163,42 178,43 191,37 210,28 219,20 240,17 263,20 277,27 277,38 259,43 235,40 215,50 202,59 185,63 172,69 152,70 143,82 119,86 102,94 80,96 58,103 38,100 25,95',
    ], profile: exampleProfile([[0, 22], [800, 38], [1300, 36], [2400, 55], [3100, 47], [3900, 73],
      [4700, 62], [5600, 85], [7100, 63], [8700, 44], [10000, 22]]) },
    waves: [{ id: 'a1', name: 'SAS A', time: '08:00', capacity: '120', maxTime: '00:44:59' },
      { id: 'a2', name: 'SAS B', time: '08:15', capacity: '145', minTime: '00:45:00' }],
    categories: ['Seniors', 'Masters'],
  },
  {
    ...emptyCourse('b'), name: 'Course B', distance: '21', start: '09:00', capacity: '170', price: '2800',
    image: '/organizer-course-casbah.webp', description: 'Une boucle entre les hauteurs de la Casbah et le front de mer.',
    departure: 'Place des Martyrs', arrival: 'Front de mer', elevationGain: '216', elevationLoss: '210',
    track: { name: 'Tracé de démonstration', lines: [
      '48,83 43,68 57,62 61,46 76,45 85,59 101,57 106,43 119,30 133,33 139,15 152,12 162,24 180,20 195,30 200,45 220,43 230,57 251,53 259,67 249,77 228,74 215,91 198,87 183,99 164,94 151,104 134,96 117,100 105,87 88,89 81,77 65,83 56,94 40,91',
    ], profile: exampleProfile([[0, 44], [1200, 70], [2750, 62], [4600, 132], [6150, 102], [9350, 174],
      [11750, 116], [14200, 164], [17200, 88], [21000, 50]]) },
    waves: [{ id: 'b1', name: 'SAS C', time: '09:00', capacity: '80' }, { id: 'b2', name: 'SAS D', time: '09:15', capacity: '90', access: 'Sur invitation' }],
    categories: ['Espoirs', 'Seniors', 'Masters'],
  },
  { ...emptyCourse('c'), name: 'Course C', distance: '5', start: '07:15', price: '0',
    departure: 'Place des Martyrs', categories: ['Juniors', 'Seniors'] },
];

const examplePickups: WirePickup[] = [
  { id: 'p1', courseId: 'a', waveId: 'a1', desk: 'Guichet 01', start: '08:00', end: '09:00', bibs: '120',
    address: 'Point de démonstration · Alger', latitude: '36.784', longitude: '3.061' },
  { id: 'p2', courseId: 'a', waveId: 'a2', desk: 'Guichet 02', start: '06:45', end: '07:45', bibs: '145',
    address: 'Promenade du front de mer · Alger', proxy: 'Mandataire autorisé', proof: 'Pièce du coureur et pièce du mandataire' },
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

export function acceptsWave(view: string, target: string) {
  return view !== 'courses' || (target !== '' && target !== 'Parcours');
}

export function wireframeLink(eventId: string, view: string, scope: WireScope = allWireCourses, target = '') {
  const hash = eventLink(eventId, view);
  const params = new URLSearchParams();
  if (scope.courseId) params.set('course', scope.courseId);
  if (scope.courseId && scope.waveId && acceptsWave(view, target)) params.set('sas', scope.waveId);
  if (target) params.set('cible', target);
  return params.size ? hash + '&' + params : hash;
}

export function rewardsLink(eventId: string, scope: WireScope & { category?: string } = allRewards) {
  const hash = wireframeLink(eventId, 'recompenses', scope);
  return scope.category ? hash + '&' + new URLSearchParams({ categorie: scope.category }) : hash;
}

export function staffLink(eventId = '', postId = '') {
  const params = new URLSearchParams({ vue: 'staff' });
  if (eventId) params.set('event', eventId);
  if (postId) params.set('poste', postId);
  return '#' + params;
}

export type WireParticipant = WireScope & {
  enrollment?: EnrollmentStatus;
  groupId?: string;
  history?: { id: string; label: string; detail: string }[];
  invitationId?: string;
  email?: string;
  phone?: string;
  emergency?: string;
  size?: string;
  evidence?: Evidence[];
  id: string;
  name?: string;
  bib: string;
  category?: string;
  dossier: string;
  payment?: string;
  pickedUp: boolean;
  checkedIn: boolean;
};

export type EnrollmentStatus = 'Inscrite' | 'En liste d’attente' | 'Annulée';
export type WireGroup = { id: string; name: string; contact: string; email: string };
export type WireDiscount = ScopedItem & { code: string; mode: string; value: string; currency: string; until: string; limit: string; state: string };
export type WireTransaction = WireScope & {
  id: string; participantId: string; payer: string; courseLabel: string;
  refundOf?: string; amount: number; currency: string;
  method: string; date: string; reference: string; note: string;
  state: 'En attente' | 'Confirmé' | 'Échoué';
  discountCode?: string;
};

const exampleParticipants: WireParticipant[] = [
  { id: 'Participant 01', bib: '104', courseId: 'a', waveId: 'a1', category: 'Masters', dossier: 'Confirmé', pickedUp: true, checkedIn: true },
  { id: 'Participant 02', bib: '192', courseId: 'a', waveId: 'a2', category: 'Masters', dossier: 'À vérifier', pickedUp: false, checkedIn: false,
    evidence: [{ id: 'rule-performance', name: 'Preuve de performance', file: 'Résultat · 10 km', chrono: '00:42:18', decision: 'À vérifier', note: '' }] },
  { id: 'Participant 03', bib: '307', courseId: 'b', waveId: 'b1', category: 'Seniors', dossier: 'Confirmé', pickedUp: true, checkedIn: false },
  { id: 'Participant 04', invitationId: 'invite-d', bib: '354', courseId: 'b', waveId: 'b2', category: 'Espoirs', dossier: 'Confirmé', pickedUp: false, checkedIn: false },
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
export type WireResult = {
  id: string; courseId: string; participantId?: string; name?: string; position: string; time: string;
  gunTime?: string; waveId?: string; category?: string; bib?: string; note?: string;
  division?: 'women' | 'men'; status?: 'Classé' | 'Abandon' | 'Disqualifié' | 'Non partant';
};
export type TimingPoint = { id: string; courseId: string; name: string; kind: string; km: string; stationId: string };
export type WirePassage = {
  id: string; courseId: string; waveId: string; pointId: string; pointName: string;
  participantId: string; participantLabel: string; time: string; source: string; note: string;
};
export type RewardAssignment = {
  id: string; courseId: string; waveId: string; rewardId: string; recipient: string; rewardName: string;
  state: 'À remettre' | 'Attribuée' | 'Remise'; note: string; basis?: string;
};
export type MessageChannel = 'E-mail' | 'Application' | 'SMS' | 'WhatsApp';
export type WireCampaign = ScopedItem & {
  category: string; audience: string; recipients?: string[]; channels: MessageChannel[]; body: string;
  delivery?: { channel: MessageChannel; reached: number; missing: number }[]; scopeLabel?: string;
};
export type EditionChange = {
  id: string; courseId: string; label: string; phase: string; before: string; after: string;
  fromWaveId?: string; toWaveId?: string;
  starts?: Record<string, string>; reason: string; detail: string; recipients: string[]; refundCount: number; recorded: string;
};
export type Departure = WireScope & {
  state: 'Ouvert' | 'Parti'; time: string; recorded: string; present: number; total: number; note: string;
};
export type Incident = WireScope & {
  id: string; participantId: string; kind: string; recorded: string; note: string; resolution?: string; resolved?: string;
};
export type Standings = {
  courseId: string; version: number; validated: string; published?: string; signature: string;
  rows: { name: string; bib: string; rank: string; status: string; time: string; gunTime: string }[];
};
export type WireEdition = {
  handovers?: HandoverRecord[];
  bibRange?: { first: number; last: number };
  departures?: Departure[];
  incidents?: Incident[];
  standings?: Standings[];
  closure?: { recorded: string; note: string; pending: number };
  schedule?: Partial<Pick<Workspace['edition'], 'day' | 'endDay' | 'registrationDay' | 'checkInDay'>>;
  changes?: EditionChange[];
  publicSettings?: PublicSettings;
  publishedPage?: PublicPreview;
  capacity?: string; price?: string; access?: string;
  phase?: string; courses: WireCourse[]; pickups: WirePickup[]; participants: WireParticipant[];
  posts: WirePost[]; members: WireMember[]; results: WireResult[]; rewards: WireReward[];
  conditions: Condition[]; rates: Rate[]; reserves: Reserve[]; invitations: Invitation[];
  supplies: Supply[]; packs: Pack[];
  groups: WireGroup[]; discounts: WireDiscount[]; transactions: WireTransaction[];
  campaigns: WireCampaign[]; timingPoints: TimingPoint[]; passages: WirePassage[]; assignments: RewardAssignment[];
};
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
    conditions: demo ? [{
      id: 'performance', origin: 'performance', courseId: 'a', waveId: 'a2', name: 'Preuve de performance',
      kind: 'Performance', detail: 'Résultat sur 10 km', proof: 'Fichier', check: 'Manuel', disabled: false,
    }] : [],
    reserves: demo ? [{ id: 'partenaire', courseId: 'b', waveId: 'b2', name: 'Partenaire', quantity: '10', numbers: '350–359', note: '' }] : [],
    invitations: demo ? [{ id: 'invite-d', reserve: 'partenaire', name: 'Participant 04', bib: '354', email: '', payer: 'Sans frais', status: 'Acceptée' }] : [],
    supplies: demo ? [{ ...allWireCourses, id: 'shirt', name: 'T-shirt', supplied: 'Fourni au retrait', required: 'Facultatif',
      variants: 'S, M, L', quantity: '450', stock: { S: 120, M: 190, L: 140 } }] : [],
    packs: demo ? [{ ...allWireCourses, id: 'pack', name: 'Pack coureur', items: ['shirt'], note: '' }] : [],
    rates: [], groups: [], discounts: [], campaigns: [], timingPoints: [], passages: [], assignments: [],
    transactions: demo ? exampleParticipants.slice(0, 3).map(person => ({
      id: 'payment-' + person.id, participantId: person.id, payer: person.id, courseId: person.courseId, waveId: person.waveId,
      courseLabel: person.courseId === 'a' ? 'Course A' : 'Course B', reference: 'INS-' + person.bib,
      amount: person.courseId === 'a' ? 180000 : 280000, currency: 'DZD', method: 'SATIM', date: '', note: '',
      state: person.id === 'Participant 02' ? 'En attente' : 'Confirmé',
    })) : [],
    courses: demo ? exampleCourses.map(course => ({
      ...course, start: event.edition.day ? event.edition.day + 'T' + course.start : '',
    })) : event.races.map(race => ({
      ...emptyCourse(race.id), name: race.name, description: race.description, start: race.start,
      distance: race.km > 0 ? String(race.km) : '', departure: race.departure, arrival: race.arrival,
      track: race.track ?? null, waves: race.waves.map(wave => ({ id: wave.name, name: wave.name, time: wave.time, capacity: '' })),
    })),
    pickups: demo ? examplePickups.map(slot => ({ ...slot, packs: ['pack'],
      allocation: { 'shirt:S': 20, 'shirt:M': 30, 'shirt:L': 24 } })) : [],
    rewards: demo ? [
      { id: 'participant-shirt', scopes: [allRewards], name: 'T-shirt de l’événement', lot: 'T-shirt souvenir', amount: '',
        description: 'À remettre avec le dossard lors du retrait.', image: '', stock: '450',
        audience: 'participants', division: 'general', rankFrom: '', rankTo: '' },
      { id: 'finisher-medal', scopes: [{ ...allRewards, courseId: 'b' }], name: 'Médaille finisher', lot: 'Médaille gravée', amount: '',
        description: 'Médaille remise sur la ligne d’arrivée.', image: '', stock: '170',
        audience: 'finishers', division: 'general', rankFrom: '', rankTo: '' },
      { id: 'masters-podium', scopes: [{ courseId: 'a', waveId: 'a1', category: 'Masters' }], name: 'Podium Masters', lot: 'Trophée', amount: '15000',
        description: '', image: '', stock: '1',
        audience: 'ranking', division: 'general', rankFrom: '1', rankTo: '' },
    ] : [],
    participants: demo ? exampleParticipants.map((person, index) => ({ ...person, size: ['S', 'M', 'L'][index % 3] })) : [],
    handovers: demo ? exampleParticipants.flatMap((person, index) => {
      const slot = examplePickups.find(item => scopeMatches(item, person));
      if (!person.pickedUp || !slot) return [];
      return [{ id: 'initial-' + person.id, personId: person.id, name: person.id, bib: person.bib, slotId: slot.id, desk: slot.desk,
        courseId: person.courseId, waveId: person.waveId,
        date: [event.edition.day, slot.start].join(' · '), recipient: person.id, proxy: false, operator: 'Organisation',
        proof: 'Retrait personnel', reason: '', items: [{ id: 'shirt', name: 'T-shirt', variant: ['S', 'M', 'L'][index % 3] }] }];
    }) : [],
    bibRange: demo ? { first: 101, last: 600 } : undefined,
    departures: demo ? [
      { courseId: 'a', waveId: 'a1', state: 'Parti', time: '08:02', present: 1, total: 1 },
      { courseId: 'a', waveId: 'a2', state: 'Parti', time: '08:16', present: 0, total: 1 },
      { courseId: 'b', waveId: 'b1', state: 'Ouvert', time: '08:30', present: 0, total: 1 },
      { courseId: 'c', waveId: '', state: 'Parti', time: '07:17', present: 2, total: 2 },
    ].map(item => ({ ...item, state: item.state === 'Parti' ? 'Parti' : 'Ouvert', recorded: event.edition.day, note: '' })) : [],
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

export function removeScopeSettings(edition: WireEdition, removed: WireScope) {
  const keep = (target: WireScope) => !scopeMatches(removed, target);
  const reserves = edition.reserves.filter(keep);
  const packs = edition.packs.filter(keep);
  return {
    reserves, packs, rates: edition.rates.filter(keep), conditions: edition.conditions.filter(keep),
    supplies: edition.supplies.filter(keep), discounts: edition.discounts.filter(keep),
    invitations: edition.invitations.filter(item => reserves.some(reserve => reserve.id === item.reserve)),
    pickups: edition.pickups.map(item => ({ ...item, packs: item.packs?.filter(id => packs.some(pack => pack.id === id)) })),
  };
}

export function depth(scope: WireScope) {
  return scope.waveId ? 2 : scope.courseId ? 1 : 0;
}

export function applied<T extends Condition | Rate>(rules: T[], scope: WireScope) {
  const result = new Map<string, T>();
  for (const item of rules.filter(rule => scopeMatches(rule, scope)).sort((a, b) => depth(a) - depth(b))) {
    result.set(item.origin, item);
  }
  return [...result.values()];
}

export function participantEvidence(edition: WireEdition, person: WireParticipant) {
  const conditions = applied(edition.conditions, person).filter(rule => !rule.disabled && rule.proof !== 'Aucune');
  const saved = person.evidence ?? [];
  const required = conditions.map(rule => ({
    file: '', decision: 'À fournir', note: '', ...saved.find(item => item.id === 'rule-' + rule.origin),
    id: 'rule-' + rule.origin, name: rule.name,
  }));
  return { conditions, required, items: [...required, ...saved.filter(item => !item.id.startsWith('rule-'))] };
}

export function dossierStatus(edition: WireEdition, person: WireParticipant) {
  const { required } = participantEvidence(edition, person);
  return required.some(item => item.decision !== 'Validée') ? 'À vérifier' : person.dossier;
}

export function matchesQueue(edition: WireEdition, item: WireParticipant, preset: string) {
  if (preset === 'sans-sas') return !item.waveId;
  if (preset === 'dossiers') return dossierStatus(edition, item) === 'À vérifier';
  if (preset === 'paiements') return paymentStatus(edition, item) === 'En attente';
  return true;
}

export function enrollmentStatus(item: WireParticipant): EnrollmentStatus {
  return item.enrollment ?? 'Inscrite';
}

export function isEnrolled(item: WireParticipant) {
  return enrollmentStatus(item) === 'Inscrite';
}

export function paymentStatus(edition: WireEdition, item: WireParticipant) {
  const entries = edition.transactions.filter(entry => entry.participantId === item.id);
  const payments = entries.filter(entry => !entry.refundOf && entry.state === 'Confirmé');
  if (entries.some(entry => entry.refundOf && entry.state === 'En attente')) return 'Remboursement en attente';
  if (payments.length > 0) {
    const confirmedRefunds = entries.filter(entry => entry.refundOf && entry.state === 'Confirmé');
    if (!confirmedRefunds.length) return 'Réglé';
    return payments.every(payment => confirmedRefunds.filter(refund => refund.refundOf === payment.id)
      .reduce((total, refund) => total + refund.amount, 0) >= payment.amount) ? 'Remboursé' : 'Partiellement remboursé';
  }
  if (entries.length) return entries.some(entry => entry.state === 'En attente') ? 'En attente' : 'Échoué';
  const invitation = edition.invitations.find(invite => invite.id === item.invitationId);
  if (invitation && invitation.payer !== 'Participant') return invitation.payer === 'Sans frais' ? 'Sans frais' : 'Pris en charge';
  const course = edition.courses.find(course => course.id === item.courseId);
  const price = course?.waves.find(wave => wave.id === item.waveId)?.price || course?.price || edition.price;
  return item.payment || (price === '0' ? 'Gratuit' : undefined);
}

export function recordDecision(person: WireParticipant, label: string, detail: string) {
  const date = new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
  return [{ id: crypto.randomUUID(), label, detail: date + ' · ' + detail }, ...(person.history ?? [])];
}

export function participantName(participant: WireParticipant) {
  return participant.name || participant.id;
}

export function upsertById<T extends { id: string }>(items: T[], item: T): T[] {
  return items.some(existing => existing.id === item.id)
    ? items.map(existing => existing.id === item.id ? item : existing)
    : [...items, item];
}
