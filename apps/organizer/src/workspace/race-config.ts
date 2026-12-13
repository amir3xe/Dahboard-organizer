import { effectiveRules, type Race, type Rules, type Workspace } from './model';

export type WaveDraft = Race['waves'][number] & {
  originalName: string;
  capacity: string;
  price: string;
};
export type RaceDraft = Omit<Race, 'waves'> & { waves: WaveDraft[] };
function overrides(previous: Partial<Rules>, capacity: string, price: string) {
  const result = { ...previous };
  if (capacity) result.capacity = Number(capacity);
  else delete result.capacity;
  if (price) result.price = Number(price);
  else delete result.price;
  return result;
}
export function applyCourse(
  d: Workspace,
  race: RaceDraft,
  original: Race | undefined,
  capacity: string,
  price: string
) {
  const name = race.name.trim(),
    path = 'Événement/' + name,
    old = 'Événement/' + (original?.name ?? name);
  validateWindow(race.checkInFrom, race.checkInTo, race.start, 'check-in');
  validateWindow(race.signUpFrom, race.signUpTo, race.start, 'inscriptions');
  const previous = d.races.find((r) => r.id === race.id);
  if (JSON.stringify(previous) !== JSON.stringify(original))
    throw Error('La course a changé. Rouvrez sa fiche.');
  if (d.races.some((r) => r.id !== race.id && r.name.toLowerCase() === name.toLowerCase()))
    throw Error('Une course porte déjà ce nom.');
  const previousRules = Object.fromEntries(
    Object.entries(d.rules).filter(([k]) => k === old || k.startsWith(old + '/'))
  );
  for (const k of Object.keys(previousRules)) delete d.rules[k];
  d.rules[path] = overrides(previousRules[old] ?? {}, capacity, price);
  const renamed = new Map(race.waves.map((w) => [w.originalName, w.name.trim()]));
  for (const runner of d.runners.filter((r) => r.race === original?.name)) {
    const wave = renamed.get(runner.wave);
    if (!wave) throw Error('Un SAS utilisé par un participant doit être conservé.');
    runner.race = name;
    runner.wave = wave;
  }
  for (const session of d.sessions)
    if (session.race === original?.name) {
      session.race = name;
      if (session.wave) {
        const wave = renamed.get(session.wave);
        if (!wave) throw Error('Un SAS utilisé par une session de retrait doit être conservé.');
        session.wave = wave;
      }
    }
  const waves = race.waves.map((w) => {
    const waveName = w.name.trim();
    d.rules[path + '/' + waveName] = overrides(
      previousRules[old + '/' + w.originalName] ?? {},
      w.capacity,
      w.price
    );
    return { name: waveName, time: w.time, private: w.private, target: w.target };
  });
  const updated = { ...race, name, waves };
  if (previous) d.races[d.races.indexOf(previous)] = updated;
  else d.races.push(updated);
}
export function checkCapacities(d: Workspace) {
  function check(path: string, count: number) {
    const rule = effectiveRules(d, path);
    if (rule.capacity < Math.max(count, rule.reserved))
      throw Error(
        'Capacité insuffisante pour les inscrits ou les places réservées dans ' + path + '.'
      );
  }
  check('Événement', d.runners.length);
  for (const r of d.races) {
    const runners = d.runners.filter((v) => v.race === r.name);
    const path = 'Événement/' + r.name;
    check(path, runners.length);
    for (const w of r.waves)
      check(path + '/' + w.name, runners.filter((v) => v.wave === w.name).length);
  }
}

function validateWindow(
  start: string | undefined,
  end: string | undefined,
  departure: string,
  label: string
) {
  if (start && end && end <= start)
    throw Error('La fermeture doit suivre l’ouverture du créneau de ' + label + '.');
  if ((end || start || '') > departure)
    throw Error('Le créneau de ' + label + ' doit précéder le départ.');
}
