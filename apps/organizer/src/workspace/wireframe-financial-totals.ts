import type { WireTransaction } from './wireframe-data';

export function refundable(entries: WireTransaction[], source: WireTransaction, except = '') {
  const committed = entries.filter(entry => entry.refundOf === source.id && entry.id !== except && entry.state !== 'Échoué')
    .reduce((sum, entry) => sum + entry.amount, 0);
  return Math.max(0, source.amount - committed);
}

export function money(cents: number, currency: string) {
  return new Intl.NumberFormat('fr-DZ', { style: 'currency', currency, maximumFractionDigits: 2 }).format(cents / 100);
}

export function financialTotals(entries: WireTransaction[]) {
  const currencies = [...new Set(entries.map(item => item.currency))];
  return currencies.map(currency => {
    const rows = entries.filter(item => item.currency === currency);
    const total = (refund: boolean, state: WireTransaction['state']) => rows
      .filter(item => Boolean(item.refundOf) === refund && item.state === state)
      .reduce((sum, item) => sum + item.amount, 0);
    const received = total(false, 'Confirmé');
    const refunded = total(true, 'Confirmé');
    return { currency, received, refunded, net: received - refunded, pendingRefunds: total(true, 'En attente') };
  });
}
