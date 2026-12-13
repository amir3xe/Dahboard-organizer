import type { Metadata } from 'next';
import Dashboard from '../../workspace/dashboard';
import './workspace.css';
import './home.css';
import './wireframe.css';

export const metadata: Metadata = {
  title: 'Mes événements · NEJRI',
  description: 'Retrouvez les événements de votre organisation.',
};

export default function OrganizerWorkspace() {
  return <Dashboard />;
}
