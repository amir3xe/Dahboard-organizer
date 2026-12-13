import type { Workspace } from './model';

export function announcementIssue(
  edition: Pick<Workspace['edition'], 'name' | 'region' | 'photo'>,
  distances: number[]
) {
  if (!edition.name.trim() || !edition.region.trim()) return 'Renseignez le nom de l’événement et la wilaya.';
  if (!distances.length || distances.some(km => !Number.isFinite(km) || km <= 0)) return 'Ajoutez une distance à chaque course renseignée.';
  if (!edition.photo) return 'Ajoutez l’affiche de l’événement.';
  return '';
}
