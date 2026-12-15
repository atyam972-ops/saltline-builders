/** Small display helpers shared by the dashboard screens. */

export const money = (value: number, currency = 'EUR') => {
  try {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value || 0);
  } catch {
    return `${Math.round(value || 0).toLocaleString('en-GB')} ${currency}`;
  }
};

export const shortMoney = (value: number, currency = 'EUR') => {
  const abs = Math.abs(value);
  const unit = abs >= 1_000_000 ? 1_000_000 : abs >= 1_000 ? 1_000 : 1;
  const suffix = unit === 1_000_000 ? 'M' : unit === 1_000 ? 'k' : '';
  const symbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : currency === 'USD' ? '$' : `${currency} `;
  const scaled = value / unit;
  return `${symbol}${scaled % 1 === 0 ? scaled : scaled.toFixed(1)}${suffix}`;
};

export const today = () =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date());

export const dateOnly = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }).format(d);
};

export const statusLabel: Record<string, string> = {
  'for-sale': 'For sale',
  reserved: 'Reserved',
  sold: 'Sold',
};

export const stageLabel: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  won: 'Won',
  lost: 'Lost',
};
