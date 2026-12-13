import { createContext, useContext } from 'react';

import type { Workspace } from './model';
import type { Account } from './repository';
export const Scope = createContext<{ data: Workspace; account: Account } | null>(null);
export function useScope() {
  const scope = useContext(Scope);
  if (!scope) throw Error('Événement indisponible.');
  return scope;
}
export type RegistrationPreset = 'dossiers' | 'paiements' | '';
export const eventLink = (
  event: string,
  view = 'accueil',
  item = '',
  preset: RegistrationPreset = ''
) =>
  '#' +
  new URLSearchParams({
    event,
    vue: view,
    ...(item ? { id: item } : {}),
    ...(preset ? { filtre: preset } : {}),
  }).toString();
export function paths(data: Workspace) {
  return [
    'Événement',
    ...data.races.flatMap((r) => [
      'Événement/' + r.name,
      ...r.waves.map((w) => 'Événement/' + r.name + '/' + w.name),
    ]),
  ];
}
