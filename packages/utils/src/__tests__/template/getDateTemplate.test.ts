import { describe, expect, it } from 'vitest';
import { getDateTemplate } from '../../template';

describe('getDateTemplate', () => {
  it('turns the date fields into segments and keeps the literals of the format', () => {
    expect(getDateTemplate('dd.MM.yyyy')).toBe('dd.mm.yyyy');
    expect(getDateTemplate('MM/dd/yyyy')).toBe('mm/dd/yyyy');
    expect(getDateTemplate('yyyy-MM-dd')).toBe('yyyy-mm-dd');
    expect(getDateTemplate('MM.yyyy')).toBe('mm.yyyy');
    expect(getDateTemplate('dd.MM.yy')).toBe('dd.mm.yy');
  });

  it('turns the time fields into segments', () => {
    expect(getDateTemplate('HH:mm')).toBe('HH:MM');
    expect(getDateTemplate('HH:mm:ss')).toBe('HH:MM:SS');
    expect(getDateTemplate('dd.MM.yyyy, HH:mm')).toBe('dd.mm.yyyy, HH:MM');
    expect(getDateTemplate('yyyy-MM-dd HH:mm:ss')).toBe('yyyy-mm-dd HH:MM:SS');
  });

  it('keeps literals that are not Latin letters', () => {
    expect(getDateTemplate('yyyy年MM月dd日')).toBe('yyyy年mm月dd日');
    expect(getDateTemplate('dd.MM.yyyy г.')).toBe('dd.mm.yyyy г.');
  });

  it('leaves out the Latin letters of fields it does not support', () => {
    expect(getDateTemplate('EEE dd.MM.yyyy')).toBe(' dd.mm.yyyy');
    expect(getDateTemplate('HH:mm:ss.SSS')).toBe('HH:MM:SS.');
  });
});
