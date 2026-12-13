import type { Metadata } from 'next';
import { Journey } from './journey';
import './journey.css';
import './discovery.css';
import './pricing.css';

export const metadata: Metadata = {
  title: 'Devenir organisateur · NEJRI',
  description: 'Découvrir les offres, estimer ses recettes et préparer un dossier organisateur.',
};

export default function OrganizerEntry() {
  return <Journey />;
}
