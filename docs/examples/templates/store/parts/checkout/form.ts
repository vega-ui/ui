import { DELIVERY_METHODS, type CountryCode, type DeliveryMethod } from '../../data';

export interface CheckoutForm {
  email: string
  phone: string
  phoneCountry: CountryCode
  country: CountryCode | null
  name: string
  line1: string
  line2: string
  city: string
  postal: string
  billingSame: boolean
  billing: string
  method: string
  giftWrap: boolean
  leaveAtDoor: boolean
  date: string
  cardNumber: string
  cardName: string
  expiry: string
  cvc: string
}

export type Errors = Partial<Record<keyof CheckoutForm, string>>;

export interface StepProps {
  id: string
  form: CheckoutForm
  errors: Errors
  onChange(patch: Partial<CheckoutForm>): void
}

export const STEPS = ['Contact', 'Delivery', 'Payment'];

export const STEP_FIELDS: (keyof CheckoutForm)[][] = [
  ['email', 'phone'],
  ['country', 'name', 'line1', 'city', 'postal', 'billing', 'date'],
  ['cardNumber', 'cardName', 'expiry', 'cvc'],
];

export const emptyForm = (): CheckoutForm => ({
  email: '',
  phone: '',
  phoneCountry: 'US',
  country: 'US',
  name: '',
  line1: '',
  line2: '',
  city: '',
  postal: '',
  billingSame: true,
  billing: '',
  method: 'standard',
  giftWrap: false,
  leaveAtDoor: false,
  date: '',
  cardNumber: '',
  cardName: '',
  expiry: '',
  cvc: '',
});

export const methodOf = (form: CheckoutForm): DeliveryMethod => DELIVERY_METHODS.find((method) => method.id === form.method) ?? DELIVERY_METHODS[0];

const digits = (value: string) => value.replace(/\D/g, '');

const expiryError = (value: string) => {
  const match = /^(\d{2}) \/ (\d{2})$/.exec(value);
  if (!match) return 'Enter the date as MM / YY.';
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return 'Use a month from 01 to 12.';
  const today = new Date();
  const lastDay = new Date(year, month, 0);
  if (lastDay < today) return 'This card has expired.';
  return '';
};

const checks: Partial<Record<keyof CheckoutForm, (form: CheckoutForm) => string>> = {
  email: (form) => {
    if (form.email.trim() === '') return 'Enter an email for the receipt.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Use the full address, like name@example.com.';
    return '';
  },
  phone: (form) => (digits(form.phone).length < 8 ? 'Enter a phone number so the courier can call you.' : ''),
  country: (form) => (form.country === null ? 'Choose a country from the list.' : ''),
  name: (form) => (form.name.trim() === '' ? 'Enter the name of the person receiving the order.' : ''),
  line1: (form) => (form.line1.trim() === '' ? 'Enter a street address.' : ''),
  city: (form) => (form.city.trim() === '' ? 'Enter a city.' : ''),
  postal: (form) => (form.postal.trim() === '' ? 'Enter a postal code.' : ''),
  billing: (form) => (!form.billingSame && form.billing.trim() === '' ? 'Enter the billing address of the card.' : ''),
  cardNumber: (form) => (digits(form.cardNumber).length < 15 ? 'Enter the 15 or 16 digits on the front of the card.' : ''),
  cardName: (form) => (form.cardName.trim() === '' ? 'Enter the name as it appears on the card.' : ''),
  expiry: (form) => expiryError(form.expiry),
  cvc: (form) => (digits(form.cvc).length < 3 ? 'Enter the 3 or 4 digits on the back.' : ''),
};

export const validateStep = (form: CheckoutForm, step: number) => {
  const errors: Errors = {};
  for (const field of STEP_FIELDS[step]) {
    const check = checks[field];
    if (!check) continue;
    const message = check(form);
    if (message !== '') errors[field] = message;
  }
  return errors;
};

export const formatCardNumber = (value: string) => {
  const groups = digits(value).slice(0, 16).match(/.{1,4}/g);
  if (!groups) return '';
  return groups.join(' ');
};

export const formatExpiry = (value: string) => {
  const numbers = digits(value).slice(0, 4);
  if (numbers.length <= 2) return numbers;
  return `${numbers.slice(0, 2)} / ${numbers.slice(2)}`;
};

export const formatCvc = (value: string) => digits(value).slice(0, 4);
