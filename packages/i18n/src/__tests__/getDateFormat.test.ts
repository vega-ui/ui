import { describe, it, expect } from 'vitest';
import { createCalendarSystem, getDateFormat, gregorianCalendar } from '..';

describe('getDateFormat', () => {
  it('en-US is month/day/year order', () => {
    const fmt = getDateFormat(gregorianCalendar, 'en-US');
    expect(fmt).toMatch(/^MM.*dd.*yyyy$/);
    expect(fmt.indexOf('MM')).toBeLessThan(fmt.indexOf('dd'));
    expect(fmt.indexOf('dd')).toBeLessThan(fmt.indexOf('yyyy'));
  });
  
  it('ja-JP is year/month/day order', () => {
    const fmt = getDateFormat(gregorianCalendar, 'ja-JP');
    expect(fmt).toMatch(/^yyyy.*MM.*dd$/);
    expect(fmt.indexOf('yyyy')).toBeLessThan(fmt.indexOf('MM'));
    expect(fmt.indexOf('MM')).toBeLessThan(fmt.indexOf('dd'));
  });
  
  it('leaves out the era of the calendar', () => {
    const japanese = createCalendarSystem('japanese');

    expect(getDateFormat(japanese, 'ja-JP')).toBe('yyyy/MM/dd');
    expect(getDateFormat(japanese, 'en-US')).toBe('MM/dd/yyyy');
    expect(getDateFormat(createCalendarSystem('persian'), 'en-US')).toBe('MM/dd/yyyy');
  });

  it('accepts the locales argument of Intl', () => {
    expect(getDateFormat(gregorianCalendar, ['de-DE', 'en-US'])).toBe('dd.MM.yyyy');
    expect(getDateFormat(gregorianCalendar, new Intl.Locale('en-GB'))).toBe('dd/MM/yyyy');
  });

  it('uses the Gregorian order of the locale when the calendar names its months', () => {
    expect(getDateFormat(createCalendarSystem('hebrew'), 'en-US')).toBe('MM/dd/yyyy');
    expect(getDateFormat(createCalendarSystem('hebrew'), 'he-IL')).toBe('dd.MM.yyyy');
    expect(getDateFormat(createCalendarSystem('chinese'), 'en-US')).toBe('MM/dd/yyyy');
  });

  it('keeps the literals of the locale', () => {
    expect(getDateFormat(gregorianCalendar, 'ko-KR')).toBe('yyyy. MM. dd.');
  });

  it('leaves out the bidi marks', () => {
    expect(getDateFormat(createCalendarSystem('islamic-umalqura'), 'ar-SA')).toBe('dd/MM/yyyy');
  });
});
