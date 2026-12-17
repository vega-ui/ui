const pad = (value: number) => String(value).padStart(2, '0');

export const toIsoDate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseIsoDate = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const getToday = () => toIsoDate(new Date());

export const addDays = (iso: string, amount: number) => {
  const date = parseIsoDate(iso);
  date.setDate(date.getDate() + amount);
  return toIsoDate(date);
};

export const getWeekday = (iso: string) => (parseIsoDate(iso).getDay() + 6) % 7;

export const startOfWeek = (iso: string) => addDays(iso, -getWeekday(iso));

export const startOfMonth = (iso: string) => `${iso.slice(0, 7)}-01`;

export const countDays = (start: string, end: string) => Math.round((parseIsoDate(end).getTime() - parseIsoDate(start).getTime()) / 86_400_000);

export const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export const fromMinutes = (total: number) => `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;

export const getNowMinutes = () => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};

const weekdayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
const longWeekdayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'long' });
const dayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const longDayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const shortDateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const fullDateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
const hourFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', timeZone: 'UTC' });
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const count = new Intl.NumberFormat('en-US');

export const formatWeekday = (iso: string) => weekdayFormat.format(parseIsoDate(iso));
export const formatLongWeekday = (iso: string) => longWeekdayFormat.format(parseIsoDate(iso));
export const formatDay = (iso: string) => dayFormat.format(parseIsoDate(iso));
export const formatLongDay = (iso: string) => longDayFormat.format(parseIsoDate(iso));
export const formatShortDate = (iso: string) => shortDateFormat.format(parseIsoDate(iso));
export const formatFullDate = (iso: string) => fullDateFormat.format(parseIsoDate(iso));
export const formatMonth = (iso: string) => monthFormat.format(parseIsoDate(iso));
export const formatTime = (time: string) => timeFormat.format(Date.UTC(2026, 0, 1, 0, toMinutes(time)));
export const formatClockRange = (start: string, end: string) => {
  const parts = timeFormat.formatRangeToParts(Date.UTC(2026, 0, 1, 0, toMinutes(start)), Date.UTC(2026, 0, 1, 0, toMinutes(end)));
  const text = parts.filter((part) => part.type !== 'dayPeriod').map((part) => part.value).join('');
  return text.replace(/\s+/g, ' ').trim();
};
export const formatHour = (hour: number) => hourFormat.format(Date.UTC(2026, 0, 1, hour));
export const formatMoney = (value: number) => money.format(value);
export const formatCount = (value: number) => count.format(value);

export const formatDateRange = (start: string, end: string) => {
  if (start === end) return formatFullDate(start);
  return fullDateFormat.formatRange(parseIsoDate(start), parseIsoDate(end));
};

export const formatWeekRange = (weekStart: string) => shortDateFormat.formatRange(parseIsoDate(weekStart), parseIsoDate(addDays(weekStart, 6)));

export const formatDuration = (minutes: number) => {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (rest === 0) return `${hours} h`;
  return `${hours} h ${rest} min`;
};

export const plural = (amount: number, one: string, many: string) => `${formatCount(amount)} ${amount === 1 ? one : many}`;

const zoneOffset = (zone: string, iso: string) => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' }).formatToParts(new Date(`${iso}T12:00:00Z`));
  const name = parts.find((part) => part.type === 'timeZoneName')?.value ?? 'GMT';
  const match = /GMT([+-])(\d{2}):(\d{2})/.exec(name);
  if (match === null) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === '-' ? -minutes : minutes;
};

export const formatZoneOffset = (zone: string, iso: string) => {
  const offset = zoneOffset(zone, iso);
  const sign = offset < 0 ? '−' : '+';
  const absolute = Math.abs(offset);
  return `GMT${sign}${pad(Math.floor(absolute / 60))}:${pad(absolute % 60)}`;
};

export interface ShiftedTime {
  time: string
  dayShift: number
}

export const shiftTime = (time: string, iso: string, fromZone: string, toZone: string): ShiftedTime => {
  const total = toMinutes(time) + zoneOffset(toZone, iso) - zoneOffset(fromZone, iso);
  const dayShift = Math.floor(total / 1440);
  return { time: fromMinutes(total - dayShift * 1440), dayShift };
};
