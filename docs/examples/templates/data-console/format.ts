import { getNumberSeparators } from '@vega-ui/i18n';
import type { KpiFormat } from './data';

const isolate = (formatter: Intl.NumberFormat) => ({
  format: (value: number) => `\u2066${formatter.format(value)}\u2069`,
});

export const money = isolate(new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }));

export const compactMoney = isolate(new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }));

export const count = new Intl.NumberFormat('en-US');

export const compactCount = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export const percent = new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const signedPercent = isolate(new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' }));

export const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

export const mediumDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const dateTime = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export const weekdayDate = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

export const fileSize = new Intl.NumberFormat('en-US', { style: 'unit', unit: 'megabyte', maximumFractionDigits: 1 });

export const formatValue = (value: number, format: KpiFormat) => {
  if (format === 'money') return money.format(value);
  if (format === 'percent') return percent.format(value);
  return count.format(value);
};

export const formatCompact = (value: number, format: KpiFormat) => {
  if (format === 'money') return compactMoney.format(value);
  if (format === 'percent') return percent.format(value);
  return compactCount.format(value);
};

export const getChange = (value: number, previous: number) => {
  if (previous === 0) return 0;
  return (value - previous) / Math.abs(previous);
};

export const plural = (value: number, word: string, many = `${word}s`) => `${count.format(value)} ${value === 1 ? word : many}`;

export const numberSeparators = getNumberSeparators('en-US');
