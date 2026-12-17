import { getNumberSeparators } from '@vega-ui/i18n';

const currencyFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const numberFormat = new Intl.NumberFormat('en-US');
const compactFormat = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const relativeFormat = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

export const formatMoney = (amount: number) => currencyFormat.format(amount);

export const formatNumber = (value: number) => numberFormat.format(value);

export const formatCompact = (value: number) => compactFormat.format(value);

export const formatDate = (date: Date) => dateFormat.format(date);

export const formatStorage = (gigabytes: number) => {
  if (gigabytes >= 1000) return `${compactFormat.format(gigabytes / 1000)} TB`;
  return `${numberFormat.format(gigabytes)} GB`;
};

export const formatRelative = (date: Date | null) => {
  if (date === null) return 'Never';

  const minutes = Math.round((date.getTime() - Date.now()) / 60_000);
  if (Math.abs(minutes) < 2) return 'Just now';
  if (Math.abs(minutes) < 60) return relativeFormat.format(minutes, 'minute');

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relativeFormat.format(hours, 'hour');

  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return relativeFormat.format(days, 'day');

  return formatDate(date);
};

export const initialsOf = (name: string, email = '') => {
  const words = name.trim().split(/\s+/).filter((word) => word !== '');
  if (words.length === 0) return email.slice(0, 1).toUpperCase();

  const letters = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]];
  return letters.map((word) => Array.from(word)[0]).join('').toUpperCase();
};

export const pluralize = (count: number, one: string, many: string) => `${formatNumber(count)} ${count === 1 ? one : many}`;

export const numberSeparators = getNumberSeparators('en-US');
