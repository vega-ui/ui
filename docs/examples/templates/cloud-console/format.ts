import { getNumberSeparators } from '@vega-ui/i18n';

const isolate = (formatter: Intl.NumberFormat) => ({
  format: (value: number) => `⁦${formatter.format(value)}⁩`,
});

export const money = isolate(new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }));

export const compactMoney = isolate(new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }));

export const count = new Intl.NumberFormat('en-US');

export const compactCount = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 0 });

export const decimal = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const clockTime = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });

export const shortTime = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

export const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

export const mediumDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const dateTime = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export const monthName = new Intl.DateTimeFormat('en-US', { month: 'short' });

const relative = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

export const ago = (time: number | null) => {
  if (time === null) return 'Never';

  const seconds = Math.round((time - Date.now()) / 1000);
  if (Math.abs(seconds) < 45) return 'just now';

  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return relative.format(minutes, 'minute');

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relative.format(hours, 'hour');

  return relative.format(Math.round(hours / 24), 'day');
};

export const duration = (milliseconds: number) => {
  const minutes = Math.max(1, Math.round(milliseconds / 60_000));
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours} h ${minutes % 60} min`;
  return `${Math.floor(hours / 24)} days`;
};

export const plural = (value: number, word: string, many = `${word}s`) => `${count.format(value)} ${value === 1 ? word : many}`;

export const initialsOf = (name: string) => {
  const parts = name.trim().split(/\s+/).filter((part) => part !== '');
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const numberSeparators = getNumberSeparators('en-US');
