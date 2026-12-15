import { describe, expect, it } from 'vitest';
import { isISODate } from '../../date';

describe('isISODate', () => {
  it('accepts existing dates', () => {
    for (const value of ['2025-05-12', '2024-02-29', '2000-02-29', '0087-01-05', '2025-12-31', '12025-01-01']) expect(isISODate(value), value).toBe(true);
  });

  it('rejects malformed and non-existent dates', () => {
    for (const value of ['2023-02-29', '2100-02-29', '2025-04-31', '2025-13-01', '2025-00-10', '2025-01-00', '2025-5-12', '12.05.2025', '2025-05-12T10:00', '', 'empty-3']) expect(isISODate(value), value).toBe(false);
  });

  it('rejects a missing value', () => {
    expect(isISODate(undefined)).toBe(false);
  });
});
