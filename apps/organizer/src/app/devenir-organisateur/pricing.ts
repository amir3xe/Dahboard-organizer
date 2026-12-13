export const planFeatures = [
  'Inscriptions en ligne',
  'Remise des dossards',
  'Gestion multi-SAS',
  'Exports chronométrage',
  'Gestion multi-clubs',
];

export const plans = [
  { name: 'Club', use: 'Courses locales et premières éditions', fee: 0, rate: 4.5, included: [true, true, false, false, false] },
  { name: 'Pro', use: 'Semi-marathons et circuits régionaux', fee: 18000, rate: 3.2, included: [true, true, true, true, false] },
  { name: 'Élite', use: 'Grands marathons et épreuves nationales', fee: 42000, rate: 2.2, included: [true, true, true, true, false] },
  { name: 'Ligue', use: 'Calendriers multi-clubs et fédérations', fee: null, rate: null, included: [true, true, true, true, true] },
] as const;

export const initialQuote = { plan: 1, fan: false, runners: 500, price: 2500, online: 80 };
export type Quote = typeof initialQuote;
export const amount = new Intl.NumberFormat('fr-DZ', { maximumFractionDigits: 0 });
export const money = (value: number) => amount.format(value) + ' DZD';
export const percent = (value: number) => value.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' %';

export function estimate(quote: Quote) {
  const plan = plans[quote.plan];
  const gross = quote.runners * quote.price;
  const processing = Math.round(gross * quote.online / 100 * .018);
  const commission = plan.rate === null ? null : Math.round(gross * plan.rate / 100);
  const fees = commission === null || plan.fee === null ? null : commission + processing + plan.fee;
  return { gross, processing, commission, fees, net: fees === null ? null : gross - fees };
}
