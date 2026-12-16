import { z } from 'zod';

export const event = {
  name: 'Les Foulées de la Casbah',
  date: '12 décembre 2026',
  city: 'Alger',
  organization: 'Alger Running Club',
};
const defaultEdition = {
  address: '',
  region: '',
  contact: '',
  access: '',
  photo: '',
  name: event.name,
  city: event.city,
  day: '2026-12-12',
  description: 'Trois courses sur route au départ de la Casbah.',
};
export const editionDate = (day: string) =>
  day ? new Date(day + 'T12:00:00').toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }) : 'Date à annoncer';
export const courses = ['Semi-marathon', '10 km', '5 km'] as const;
export const waves = ['Performance', 'Découverte'] as const;
const trackProfileSchema = z.object({
  distance: z.number().nonnegative(),
  segments: z.array(z.array(z.object({ distance: z.number().nonnegative(), altitude: z.number() }))),
});
export type TrackProfile = z.infer<typeof trackProfileSchema>;
export const raceSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string(),
  checkInFrom: z.string().optional(),
  checkInTo: z.string().optional(),
  signUpFrom: z.string().optional(),
  signUpTo: z.string().optional(),
  start: z.string(),
  departure: z.string(),
  arrival: z.string(),
  km: z.number().nonnegative(),
  up: z.number().nonnegative(),
  down: z.number().nonnegative(),
  track: z.object({ name: z.string(), xml: z.string(), lines: z.array(z.string()), profile: trackProfileSchema.optional() }).nullable(),
  waves: z.array(
    z.object({
      name: z.string().min(1),
      time: z.string(),
      private: z.boolean(),
      target: z.string(),
    })
  ),
});
export type Race = z.infer<typeof raceSchema>;
export function sampleRaces(): Race[] {
  return courses.map((name, i) => ({
    id: 'race-' + i,
    name,
    description: '',
    start: '2026-12-12T08:00',
    departure: 'Casbah',
    arrival: 'Alger',
    km: [21.1, 10, 5][i] ?? 5,
    up: 0,
    down: 0,
    track: null,
    waves: waves.map((w) => ({ name: w, time: '08:00', private: false, target: '' })),
  }));
}
const decisionSchema = z.enum(['À examiner', 'Accepté', 'Refusé']);
const runnerSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  race: z.string(),
  wave: z.string(),
  category: z.string(),
  bib: z.number().int().positive(),
  paid: z.enum(['SATIM', 'En attente', 'Organisation']),
  decision: decisionSchema,
  registeredAt: z.iso.datetime().optional(),
  receipt: z.number().nonnegative().optional(),
  passages: z
    .array(
      z.object({
        action: z.enum(['Entrée', 'Sortie', 'Retrait', 'Refus']),
        at: z.string(),
        note: z.string(),
        agent: z.string(),
      })
    )
    .default([]),
  proof: z.string(),
  history: z.array(z.string()),
});
const rulesSchema = z.object({
  price: z.number().nonnegative(),
  capacity: z.number().int().positive(),
  reserved: z.number().int().nonnegative(),
});
const sessionSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  place: z.string().min(1),
  latitude: z.string().optional(),
  longitude: z.string().optional(),
  start: z.string(),
  end: z.string(),
  race: z.string(),
  wave: z.string().default(''),
  proxy: z.boolean(),
  gear: z.array(z.string()),
  identity: z.boolean(),
});
export const workspaceSchema = z.object({
  id: z.string().default('casbah'),
  races: z.array(raceSchema).default(sampleRaces),
  edition: z
    .object({
      name: z.string().min(1),
      city: z.string().min(1),
      endDay: z.iso.date().or(z.literal('')).optional(),
      registrationDay: z.iso.date().or(z.literal('')).optional(),
      checkInDay: z.iso.date().or(z.literal('')).optional(),
      eventSize: z.string().optional(),
      address: z.string().default(''),
      region: z.string().default(''),
      contact: z.string().default(''),
      access: z.string().default(''),
      photo: z.string().default(''),
      publication: z.enum(['draft', 'published']).optional(),
      registrationPending: z.boolean().optional(),
      day: z.iso.date().or(z.literal('')),
      description: z.string(),
    })
    .default(defaultEdition),
  runners: z.array(runnerSchema),
  rules: z.record(z.string(), rulesSchema.partial()),
  sessions: z.array(sessionSchema),
  team: z.array(z.object({ email: z.email(), role: z.string() })).default([]),
});
export type Workspace = z.infer<typeof workspaceSchema>;
export type Runner = z.infer<typeof runnerSchema>;
export type Rules = z.infer<typeof rulesSchema>;
export type Pickup = z.infer<typeof sessionSchema>;
export type Save = (edit: (draft: Workspace) => void) => Promise<boolean>;
export function status(r: Runner) {
  if (r.decision === 'Refusé') return 'Refusée';
  if (r.decision === 'À examiner') return 'À examiner';
  return r.paid === 'En attente' ? 'Paiement attendu' : 'Confirmée';
}
export function effectiveRules(data: Workspace, path: string): Rules {
  const merged = { price: 0, capacity: 1, reserved: 0 };
  const parts = path.split('/');
  parts.forEach((_, i) => Object.assign(merged, data.rules[parts.slice(0, i + 1).join('/')]));
  return merged;
}
export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
export const matches = (r: Runner, q: string) =>
  normalize([r.name, r.email, r.bib, r.id].join(' ')).includes(normalize(q));
const names = [
  'Inès Belkacem',
  'Yacine Amrani',
  'Lina Haddad',
  'Sofiane Meziane',
  'Sarah Benali',
  'Nadir Aït Saïd',
  'Meriem Cherif',
  'Rayan Bouzid',
  'Amel Mansouri',
  'Anis Rahmani',
  'Nesrine Abbès',
  'Idir Hamidi',
  'Célia Saadi',
  'Walid Benamar',
  'Dalia Mohammedi',
  'Karim Ziani',
  'Samia Ferhat',
  'Salim Djeradi',
];
export function fixtures(): Workspace {
  return {
    id: 'casbah',
    races: sampleRaces(),
    edition: { ...defaultEdition },
    team: [],
    runners: names.map((name, i) => ({
      id: 'INS-' + (26081 + i),
      name,
      email: normalize(name).replaceAll(' ', '.') + '@example.org',
      race: courses[i % courses.length] ?? courses[0],
      wave: waves[i % waves.length] ?? waves[0],
      category: i % 4 === 0 ? 'Master' : 'Senior',
      bib: 301 + i,
      passages: [],
      registeredAt: new Date(Date.UTC(2026, 10, 8 + Math.floor(i / 1.5), 9)).toISOString(),
      receipt: i % 5 === 2 ? undefined : [2800, 1800, 1000][i % 3],
      paid: i % 5 === 2 ? 'En attente' : 'SATIM',
      decision: i < 6 ? 'À examiner' : 'Accepté',
      proof: i % 2 ? 'Licence sportive' : 'Certificat médical',
      history: ['Dossier soumis par le coureur'],
    })),
    rules: {
      Événement: { price: 1800, capacity: 48, reserved: 3 },
      'Événement/Semi-marathon': { price: 2800, capacity: 20 },
      'Événement/10 km': { capacity: 16 },
      'Événement/5 km': { price: 1000, capacity: 12 },
    },
    sessions: [
      {
        id: 'village',
        name: 'Village de la course',
        place: 'Esplanade de la Grande Poste, Alger',
        start: '2026-12-11T09:00',
        end: '2026-12-11T18:00',
        race: 'Toutes les courses',
        wave: '',
        proxy: true,
        gear: ['Dossard', 'T-shirt'],
        identity: true,
      },
      {
        id: 'depart',
        name: 'Retrait avant départ',
        place: 'Parvis de la Casbah, Alger',
        start: '2026-12-12T06:00',
        end: '2026-12-12T07:30',
        race: 'Semi-marathon',
        wave: 'Performance',
        proxy: false,
        gear: ['Dossard'],
        identity: true,
      },
    ],
  };
}
