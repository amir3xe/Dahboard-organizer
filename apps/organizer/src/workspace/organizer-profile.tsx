import { Building2, Pencil } from 'lucide-react';
import Image from 'next/image';

import type { Account } from './repository';

export function ProfileAvatar({ account, size }: { account: Account; size: number }) {
  const initials = account.name.trim().split(/\s+/u).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase();
  return <span className="profile-avatar" aria-hidden="true" style={{ width: size, height: size }}>
    {account.avatar ? <Image src={account.avatar} alt="" width={size} height={size} unoptimized /> : initials}
  </span>;
}

export function OrganizerProfilePage({ account, edit }: { account: Account; edit: () => void }) {
  return <div className="organizer-profile-page">
    <header className="organizer-profile-header">
      <div className="organizer-profile-identity">
        <ProfileAvatar account={account} size={80} />
        <div><h1>{account.name}</h1><p><Building2 size={17} aria-hidden="true" />{account.organization}</p></div>
      </div>
      <button className="primary" type="button" onClick={edit}><Pencil size={17} aria-hidden="true" /> Modifier le profil</button>
    </header>
    <div className="organizer-profile-sections">
      <section aria-labelledby="organizer-contact-heading">
        <h2 id="organizer-contact-heading">Coordonnées</h2>
        <dl>
          <div><dt>Adresse e-mail</dt><dd>{account.email || 'Non renseignée'}</dd></div>
          <div><dt>Téléphone</dt><dd>{account.phone || 'Non renseigné'}</dd></div>
        </dl>
      </section>
      <section aria-labelledby="organizer-organization-heading">
        <h2 id="organizer-organization-heading">Organisation</h2>
        <dl>
          <div><dt>Nom de l’organisation</dt><dd>{account.organization}</dd></div>
          <div><dt>Commune du siège</dt><dd>{account.city || 'Non renseignée'}</dd></div>
        </dl>
      </section>
    </div>
  </div>;
}
