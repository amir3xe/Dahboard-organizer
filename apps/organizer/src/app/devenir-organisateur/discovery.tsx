import { ArrowDown, ArrowRight, Calculator, Check, ClipboardList, Flag, Layers, Ticket } from 'lucide-react';
import { amount, estimate, initialQuote, money, percent, plans } from './pricing';

const features = [
  {
    icon: ClipboardList,
    title: 'Inscriptions et paiements',
    detail: 'Ouvrez les inscriptions, suivez les paiements et retrouvez les dossiers à vérifier.',
  },
  {
    icon: Layers,
    title: 'Courses et SAS',
    detail: 'Préparez plusieurs distances sous un même événement et créez des SAS quand la course en a besoin.',
  },
  {
    icon: Ticket,
    title: 'Remise des dossards',
    detail: 'Préparez les points de retrait et répartissez les agents selon les besoins de chaque course.',
  },
];

export function Discovery({ completed }: { completed: boolean }) {
  const dossier = completed ? '#confirmation' : '#structure';
  const action = completed ? 'Revoir mon dossier' : 'Devenir organisateur';
  const preview = estimate(initialQuote);

  return (
    <>
      <section className="join-hero" aria-labelledby="join-hero-title">
        <div className="join-landing-wrap join-hero-inner">
          <div className="join-hero-copy">
            <p className="join-hero-eyebrow">Courses sur route et trails</p>
            <h1 id="join-hero-title" tabIndex={-1}>Organisez votre course<span> du départ à l’arrivée.</span></h1>
            <p className="join-hero-description">
              Préparez vos courses, gérez les inscriptions et la remise des dossards au même endroit,
              pour garder le fil jusqu’au jour J.
            </p>
            <div className="join-hero-actions">
              <a className="join-cta" href={dossier}>{action}<ArrowRight aria-hidden="true" size={19} /></a>
              <a className="join-secondary" href="#offres">Tarifs et simulateur</a>
            </div>
          </div>
          <section className="join-race-preview" aria-labelledby="join-preview-title">
            <div className="join-preview-head">
              <Flag aria-hidden="true" size={20} />
              <div>
                <p>Exemple d’événement</p>
                <h2 id="join-preview-title">Course de la Corniche</h2>
              </div>
            </div>
            <ul>
              <li><ClipboardList aria-hidden="true" size={17} /> Inscriptions <span>Ouvertes</span></li>
              <li><Layers aria-hidden="true" size={17} /> Courses <span>5 km et 10 km</span></li>
              <li><Ticket aria-hidden="true" size={17} /> Retrait des dossards <span><Check aria-hidden="true" size={15} /> Préparé</span></li>
            </ul>
          </section>
          <a href="#fonctionnalites" className="join-hero-down"><ArrowDown aria-hidden="true" size={17} /> Découvrir NEJRI</a>
        </div>
      </section>
      <section className="join-landing-wrap join-features" id="fonctionnalites" aria-labelledby="join-features-title">
        <div className="join-features-heading">
          <h2 id="join-features-title">Une course se prépare bien avant le départ.</h2>
          <p>Retrouvez les tâches principales de votre organisation, de l’ouverture des inscriptions au dernier dossard remis.</p>
        </div>
        <ul>
          {features.map(({ icon: Icon, title, detail }) => (
            <li key={title}>
              <Icon size={24} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="join-landing-wrap join-landing-end" aria-labelledby="join-end-title">
        <div>
          <Calculator size={27} aria-hidden="true" />
          <h2 id="join-end-title">Simulateur de recettes</h2>
          <p>Renseignez vos inscriptions prévues et le prix du dossard pour voir ce qu’il reste après les frais.</p>
          <a className="join-cta" href="#simulateur">Essayer le simulateur <ArrowRight aria-hidden="true" size={18} /></a>
        </div>
        <div className="join-landing-estimate">
          <h3>Exemple · Formule {plans[initialQuote.plan].name}</h3>
          <dl>
            <div><dt>Participants</dt><dd>{amount.format(initialQuote.runners)}</dd></div>
            <div><dt>Prix du dossard</dt><dd>{money(initialQuote.price)}</dd></div>
            <div><dt>Paiements en ligne</dt><dd>{percent(initialQuote.online)}</dd></div>
          </dl>
          <p>Recettes nettes estimées<strong>{money(preview.net ?? 0)}</strong></p>
        </div>
      </section>
      <footer className="join-landing-wrap join-landing-footer">
        <a className="join-brand" href="#decouverte">NEJRI</a>
        <p>Parcours de démonstration · Utilisez des informations fictives.</p>
      </footer>
    </>
  );
}
