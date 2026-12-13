import type { Workspace } from './model';

const dateInAlgeria = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Algiers', dateStyle: 'short' });

export const todayInAlgeria = () => dateInAlgeria.format(new Date());

export function hasEnded({ edition }: Workspace, today: string) {
  const end = edition.endDay || edition.day;
  return end !== '' && end < today;
}

export function byEventDate(a: Workspace, b: Workspace) {
  return (a.edition.day || '9999-12-31').localeCompare(b.edition.day || '9999-12-31');
}
