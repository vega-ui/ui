import { getNumberSeparators } from '@vega-ui/i18n';
import {
  addWorkingDays,
  CATEGORIES,
  FINANCING_MONTHS,
  FREE_SHIPPING_FROM,
  fromIsoDate,
  linePrice,
  type CartLine,
  type CategoryId,
  type DeliveryMethod,
  type Promo,
} from './data';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const wholeMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const count = new Intl.NumberFormat('en-US');
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const weekdayDate = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const longWeekdayDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
const fullDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const formatMoney = (value: number) => money.format(value);

export const formatPrice = (value: number) => {
  if (Number.isInteger(value)) return wholeMoney.format(value);
  return money.format(value);
};

export const formatWholeMoney = (value: number) => wholeMoney.format(value);

export const formatCount = (value: number) => count.format(value);

export const formatShortDate = (date: Date) => shortDate.format(date);

export const formatWeekdayDate = (date: Date) => weekdayDate.format(date);

export const formatFullDate = (date: Date) => fullDate.format(date);

export const formatIsoDate = (iso: string) => weekdayDate.format(fromIsoDate(iso));

export const formatBadgeCount = (value: number) => {
  if (value > 99) return '99+';
  return String(value);
};

export const pluralize = (value: number, one: string, many: string) => {
  if (value === 1) return `${formatCount(value)} ${one}`;
  return `${formatCount(value)} ${many}`;
};

export const categoryName = (id: CategoryId) => CATEGORIES.find((category) => category.id === id)?.name ?? '';

export const monthlyPrice = (price: number) => {
  if (price < 200) return null;
  return `${formatMoney(Math.ceil((price / FINANCING_MONTHS) * 100) / 100)}/mo.`;
};

export const deliveryWindow = (method: DeliveryMethod, from = new Date()) => {
  const first = addWorkingDays(from, method.minDays);
  const last = addWorkingDays(from, method.maxDays);

  if (method.minDays === method.maxDays) return formatWeekdayDate(first);
  return `${formatWeekdayDate(first)} – ${formatWeekdayDate(last)}`;
};

export const promiseDate = (days: number) => longWeekdayDate.format(addWorkingDays(new Date(), days));

export const cartCount = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.quantity, 0);

export const cartSubtotal = (lines: CartLine[]) => Math.round(lines.reduce((sum, line) => sum + linePrice(line) * line.quantity, 0) * 100) / 100;

export const shippingFor = (method: DeliveryMethod, subtotal: number) => {
  if (method.id === 'standard' && subtotal < FREE_SHIPPING_FROM) return 8;
  return method.price;
};

export const discountFor = (subtotal: number, promo: Promo | null) => {
  if (!promo) return 0;
  return Math.round(subtotal * promo.percent) / 100;
};

export const lineDetail = (colorName: string, optionLabel: string, care: boolean) => {
  const parts = [colorName, optionLabel];
  if (care) parts.push('Care+');
  return parts.join(' · ');
};

export const numberSeparators = getNumberSeparators('en-US');
