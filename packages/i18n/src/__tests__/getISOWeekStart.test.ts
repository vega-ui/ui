import { describe, expect, it } from 'vitest';
import { getISOWeekStart } from '..';

describe('getISOWeekStart', () => {
  it('returns the first day of the week for the given first weekday', () => {
    expect(getISOWeekStart('2026-10-21', 0)).toBe('2026-10-18');
    expect(getISOWeekStart('2026-10-21', 1)).toBe('2026-10-19');
    expect(getISOWeekStart('2026-10-18', 1)).toBe('2026-10-12');
  });

  it('crosses months and years', () => {
    expect(getISOWeekStart('2027-01-01', 1)).toBe('2026-12-28');
  });
});
