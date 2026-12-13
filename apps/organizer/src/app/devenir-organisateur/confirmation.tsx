import { ArrowRight, Check } from 'lucide-react';
import type { Proofs } from './proofs';
import { FormHeading, type Contact } from './structure';

export function Confirmation({
  contact,
  proofs,
  receipt,
  plan,
  restart,
}: {
  contact: Contact;
  proofs: Proofs;
  receipt: string;
  plan: string;
  restart: () => void;
}) {
  return (
    <div className="join-form-page">
      <FormHeading
        step={3}
        title="Dossier simulé terminé"
        text="Votre récapitulatif de démonstration reste disponible dans cet onglet."
      />
      <section className="join-confirmation" aria-labelledby="join-summary">
        <div className="join-row">
          <h2 id="join-summary">Récapitulatif du dossier</h2>
          <span className="join-receipt"><Check size={16} aria-hidden="true" />{receipt}</span>
        </div>
        <dl>
          <div><dt>Organisation</dt><dd>{[contact.org.trim(), contact.wilaya.trim()].filter(Boolean).join(' · ') || 'Non renseignée'}</dd></div>
          <div><dt>Type de structure</dt><dd>{contact.kind || 'Non renseigné'}</dd></div>
          <div><dt>Responsable</dt><dd>{contact.name.trim() || 'Non renseigné'}</dd></div>
          <div><dt>Formule envisagée</dt><dd>{plan}</dd></div>
          <div><dt>Pièce d’identité</dt><dd>{proofs.front || proofs.back ? proofs.identity : 'Aucun exemple ajouté'}</dd></div>
          <div><dt>Habilitation</dt><dd>{proofs.authority ? proofs.mandate : 'Aucun exemple ajouté'}</dd></div>
        </dl>
      </section>
      <div className="join-actions">
        <a href="#simulateur" className="join-text-link">Revoir la simulation</a>
        <button type="button" className="join-secondary" onClick={restart}>Recommencer la démonstration</button>
        <a href="/organisateur" className="join-cta">Ouvrir mes événements <ArrowRight size={17} /></a>
      </div>
    </div>
  );
}
