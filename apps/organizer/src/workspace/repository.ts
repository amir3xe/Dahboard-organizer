import { z } from 'zod';

import { fixtures, workspaceSchema, type Workspace } from './model';
import { checkCapacities } from './race-config';

const accountSchema = z.object({
  name: z.string().min(1),
  organization: z.string().min(1),
  email: z.string(),
  phone: z.string(),
  city: z.string(),
  avatar: z.string().default(''),
});
export type Account = z.infer<typeof accountSchema>;
export interface Catalog {
  events: Workspace[];
  account: Account;
}
const originalAccount: Account = {
  name: 'Salima Lounès',
  organization: 'Alger Running Club',
  email: 'salima@example.org',
  city: 'Alger',
  phone: '',
  avatar: '',
};
const channelName = 'nejri-organizer-catalog';
let database: Promise<IDBDatabase> | undefined;
function connect() {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(channelName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('catalog');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Ouverture de la base impossible.'));
  }).catch((error: unknown) => {
    database = undefined;
    throw error;
  });
  return database;
}

function sampleEdition(id: string, name: string, city: string, day: string, publication: 'draft' | 'published') {
  return workspaceSchema.parse({
    id,
    edition: { name, city, day, publication, description: '' },
    races: [],
    runners: [],
    rules: { Événement: { price: 0, capacity: 100, reserved: 0 } },
    sessions: [],
  });
}

function initial(): Catalog {
  const legacy = localStorage.getItem('nejri:alger-running:casbah-2026:v1');
  return {
    account: originalAccount,
    events: legacy
      ? [workspaceSchema.parse(JSON.parse(legacy))]
      : [
          fixtures(),
          sampleEdition('corniche', '10 km de la Corniche', 'Oran', '2027-03-21', 'draft'),
          sampleEdition('djurdjura', 'Trail des Crêtes du Djurdjura', 'Tikjda', '2027-05-15', 'draft'),
          sampleEdition('mitidja', 'Les Foulées de la Mitidja', 'Blida', '2026-10-17', 'published'),
        ],
  };
}
export async function loadCatalog(change?: (value: Catalog) => void): Promise<Catalog> {
  const db = await connect();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('catalog', change ? 'readwrite' : 'readonly');
    const store = tx.objectStore('catalog');
    const read = store.get('organization');
    let value: Catalog;
    read.onsuccess = () => {
      try {
        const stored: unknown = read.result;
        value =
          stored == null
            ? initial()
            : z.object({ account: accountSchema, events: z.array(workspaceSchema) }).parse(stored);
        if (change) {
          change(value);
          value = {
            account: accountSchema.parse(value.account),
            events: value.events.map((w) => workspaceSchema.parse(w)),
          };
          value.events.forEach(checkCapacities);
          store.put(value, 'organization');
        }
      } catch (error) {
        tx.abort();
        reject(error instanceof Error ? error : new Error('Écriture impossible.'));
      }
    };
    tx.oncomplete = () => {
      if (change) {
        const channel = new BroadcastChannel(channelName);
        channel.postMessage('updated');
        channel.close();
      }
      resolve(value);
    };
    tx.onabort = () => reject(tx.error ?? Error('Écriture interrompue.'));
  });
}
export function subscribeCatalog(refresh: () => void) {
  const channel = new BroadcastChannel(channelName);
  channel.onmessage = refresh;
  return () => channel.close();
}
export function emptyEvent(): Workspace {
  return workspaceSchema.parse({
    id: crypto.randomUUID(),
    edition: {
      name: 'Nouvel événement',
      city: 'À définir',
      day: new Date().toLocaleDateString('en-CA'),
      publication: 'draft',
      description: '',
    },
    races: [],
    runners: [],
    rules: { Événement: { price: 0, capacity: 100, reserved: 0 } },
    sessions: [],
    team: [],
  });
}
