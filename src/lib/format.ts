export const fmt = (n: number): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);

export const short = (x: string, a = 8, b = 4): string =>
  x ? `${x.slice(0, a)}…${x.slice(-b)}` : '—';

export const clip = (s: string): string =>
  s.length > 30 ? `${s.slice(0, 29)}…` : s;

export const sum = <T,>(items: T[], fn: (item: T) => number): number =>
  items.reduce((acc, item) => acc + fn(item), 0);

export const initials = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export const fmtTime = (ts: number): string =>
  new Date(ts).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

export const fmtFull = (ts: number): string =>
  new Date(ts).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
