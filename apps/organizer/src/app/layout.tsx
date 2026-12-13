import type { Metadata, Viewport } from 'next';

import './fonts.css';
import './tokens.css';
import './globals.css';
import './operations.css';

export const metadata: Metadata = {
  title: 'NEJRI · Espace organisateur',
  description: 'Gestion des courses, des inscriptions et des SAS de départ.',
};

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0e0f12' },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
