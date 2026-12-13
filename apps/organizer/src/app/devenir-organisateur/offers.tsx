import { ArrowDown, ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useRef } from 'react';
import { money, percent, planFeatures, plans, type Quote } from './pricing';
import { Simulator } from './simulator';

export function Offers({ quote, update, choose, completed }: {
  quote: Quote; update: (change: Partial<Quote>) => void; choose: () => void; completed: boolean;
}) {
  const plan = plans[quote.plan];
  const touch = useRef<{ x: number; y: number } | null>(null);
  const carousel = useRef<HTMLElement>(null);
  function move(by: number) {
    const index = (quote.plan + by + plans.length) % plans.length;
    update({ plan: index });
    if (document.activeElement?.classList.contains('join-plan')) {
      carousel.current?.querySelector<HTMLButtonElement>('[data-plan="' + index + '"]')?.focus();
    }
  }

  return <>
    <a className="join-back" href="#decouverte"><ArrowLeft size={16} aria-hidden="true" /> Découverte</a>
    <h1 tabIndex={-1}>Offres et simulation</h1>
    <p className="join-lead">Comparez les formules annuelles et estimez les recettes de votre course. Les offres présentées sont fictives.</p>
    <section ref={carousel} className="join-offers" aria-label="Formules annuelles" aria-roledescription="carrousel"
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }}>
      <div className="join-row join-offers-head">
        <h2>Les formules</h2>
        <div>
          <a className="join-text-link" href="#simulateur">Passer au simulateur <ArrowDown size={16} aria-hidden="true" /></a>
          <label className="join-switch"><input type="checkbox" checked={quote.fan} onChange={event => update({ fan: event.target.checked })} /> Vue éventail</label>
        </div>
      </div>
      <div className={'join-deck' + (quote.fan ? ' fan' : '')}
        onTouchStart={event => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={event => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const dx = event.changedTouches[0].clientX - start.x;
          const dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
        }}>
        {plans.map((option, index) => {
          const offset = (index - quote.plan + plans.length) % plans.length;
          const slot = ['active', 'next', 'distant', 'prev'][offset];
          return (
            <button type="button" className={'join-plan ' + slot} key={option.name} data-plan={index}
              tabIndex={slot === 'active' ? 0 : -1} aria-pressed={slot === 'active'}
              aria-labelledby={'join-plan-name-' + index} aria-describedby={'join-plan-details-' + index}
              onClick={() => update({ plan: index })}>
              <span className="join-plan-top"><strong id={'join-plan-name-' + index}>Formule {option.name}</strong><span>{option.use}</span></span>
              <span className="join-plan-details" id={'join-plan-details-' + index}>
                <span className="join-plan-fee">{option.fee === null ? 'Sur devis' : money(option.fee)}</span>
                <span className="join-plan-rate">{option.rate === null ? 'Convention personnalisée' : '/ an · ' + percent(option.rate) + ' par inscription'}</span>
                <span className="join-plan-features">
                  {planFeatures.map((feature, item) => (
                    <span key={feature} className={option.included[item] ? undefined : 'excluded'}>
                      {option.included[item] ? <Check size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />}
                      <span className="join-visually-hidden">{option.included[item] ? 'Inclus · ' : 'Non inclus · '}</span>{feature}
                    </span>
                  ))}
                </span>
              </span>
              <span className="join-plan-action">{slot === 'active' ? 'Formule simulée' : 'Simuler cette formule'}</span>
            </button>
          );
        })}
      </div>
      <div className="join-carousel-nav">
        <button aria-label="Formule précédente" onClick={() => move(-1)}><ChevronLeft size={18} /></button>
        <span aria-live="polite">{plan.name} · {quote.plan + 1} sur {plans.length}</span>
        <button aria-label="Formule suivante" onClick={() => move(1)}><ChevronRight size={18} /></button>
      </div>
    </section>
    <Simulator quote={quote} update={update} />
    <div className="join-actions">
      <a className="join-cta" href={completed ? '#confirmation' : '#structure'} onClick={completed ? undefined : choose}>
        {completed ? 'Revoir mon dossier' : 'Continuer avec la formule ' + plan.name}<ArrowRight size={17} aria-hidden="true" />
      </a>
    </div>
  </>;
}
