import { ArrowLeft, Calculator, RotateCcw } from 'lucide-react';
import { amount, estimate, initialQuote, money, percent, plans, type Quote } from './pricing';

const scenarios = [
  { label: 'Course locale', runners: 250, price: 1500, online: 60 },
  { label: 'Semi-marathon', runners: 1000, price: 2500, online: 80 },
  { label: 'Grand événement', runners: 3000, price: 4000, online: 95 },
];

export function Simulator({ quote, update }: { quote: Quote; update: (change: Partial<Quote>) => void }) {
  const plan = plans[quote.plan];
  const { gross, commission, processing, fees, net } = estimate(quote);
  const share = gross > 0 && net !== null ? Math.max(0, net / gross * 100) : 0;

  return (
    <section id="simulateur" className="join-sim" aria-labelledby="sim-title">
      <header className="join-sim-head">
        <div className="join-sim-heading"><span className="join-sim-icon"><Calculator aria-hidden="true" size={24} /></span>
          <div><h2 id="sim-title" tabIndex={-1}>Simulateur de recettes</h2>
            <p>Estimez ce qu’il reste à votre organisation après les frais simulés.</p>
          </div>
        </div>
        <a className="join-text-link" href="#offres"><ArrowLeft aria-hidden="true" size={16} /> Voir les formules</a>
      </header>
      <div className="join-sim-layout">
        <div className="join-sim-controls">
          <div className="join-row"><h3>Votre événement</h3>
            <button type="button" onClick={() => update({ runners: initialQuote.runners, price: initialQuote.price, online: initialQuote.online })}><RotateCcw aria-hidden="true" size={15} /> Réinitialiser</button>
          </div>
          <fieldset className="join-scenarios">
            <legend>Scénarios d’exemple</legend>
            {scenarios.map(({ label, ...scenario }) => (
              <button type="button" key={label} aria-pressed={Object.entries(scenario).every(([key, value]) => quote[key as keyof typeof scenario] === value)} onClick={() => update(scenario)}>{label}</button>
            ))}
          </fieldset>
          <Slider id="sim-runners" label="Participants payants" value={quote.runners} max={5000} update={runners => update({ runners })} />
          <Slider id="sim-price" label="Prix du dossard" unit="DZD" value={quote.price} max={10000} update={price => update({ price })} />
          <Slider id="sim-online" label="Paiements en ligne" unit="%" value={quote.online} max={100} update={online => update({ online })} />
          <label className="join-sim-select"><span>Formule utilisée</span>
            <select value={quote.plan} onChange={event => update({ plan: Number(event.target.value) })}>
              {plans.map((choice, index) => <option key={choice.name} value={index}>{choice.name}</option>)}
            </select>
          </label>
        </div>
        <div className="join-result">
          <div className="join-result-summary">
            <h3>Recettes nettes estimées · {plan.name}</h3>
            <p className="join-net" aria-live="polite">{net === null ? 'Sur devis' : money(net)}</p>
            <p>{net === null ? 'Le total dépend de votre convention.' : 'Après frais et abonnement annuel.'}</p>
            {gross > 0 && net !== null && fees !== null && (
              <>
                <div className="join-money-bar" aria-hidden="true"><span style={{ width: share + '%' }} /></div>
                <div className="join-money-legend"><span>Recettes · {percent(share)} du brut</span><span>Frais · {money(fees)}</span></div>
              </>
            )}
          </div>
          <dl>
            <div><dt>Inscriptions brutes</dt><dd>{money(gross)}</dd></div>
            <div><dt>Commission NEJRI{plan.rate === null ? '' : ' (' + percent(plan.rate) + ')'}</dt><dd>{commission === null ? 'Sur devis' : money(commission)}</dd></div>
            <div><dt>Frais de paiement en ligne (1,8 %)</dt><dd>{money(processing)}</dd></div>
            <div><dt>Abonnement annuel</dt><dd>{plan.fee === null ? 'Sur devis' : money(plan.fee)}</dd></div>
            {quote.runners > 0 && net !== null && <div><dt>Net par participant</dt><dd>{money(net / quote.runners)}</dd></div>}
          </dl>
          <small>Tarifs fictifs. La simulation impute l’abonnement annuel entier à cette course.</small>
        </div>
      </div>
    </section>
  );
}

function Slider({ id, label, value, unit = '', max, update }: {
  id: string; label: string; value: number; unit?: string; max: number; update: (value: number) => void;
}) {
  return (
    <div className="join-slider">
      <div className="join-slider-head">
        <label htmlFor={id}>{label}</label>
        <div className="join-slider-number">
          <input aria-label={label + ' · valeur exacte'} type="number" min={0} max={max} value={value}
            onChange={event => update(Math.max(0, Math.min(max, Math.trunc(Number(event.target.value)))))} />
          {unit && <span aria-hidden="true">{unit}</span>}
        </div>
      </div>
      <input id={id} type="range" min={0} max={max} value={value}
        aria-valuetext={[amount.format(value), unit].filter(Boolean).join(' ')}
        onChange={event => update(Number(event.target.value))} />
      <div className="join-slider-scale" aria-hidden="true"><span>0{unit && ' ' + unit}</span><span>{amount.format(max)}{unit && ' ' + unit}</span></div>
    </div>
  );
}
