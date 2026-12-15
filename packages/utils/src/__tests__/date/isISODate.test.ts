import { describe, expect, it } from 'vitest';
import { isISODate, parseISODate } from '../../date';

describe('isISODate', () => {
  it('accepts the dates parseISODate parses and rejects the others', () => {
    const values = ['2025-05-12', '2024-02-29', '2023-02-29', '2100-02-29', '2000-02-29', '0087-01-05', '2025-04-31', '2025-12-31', '2025-13-01', '2025-00-10', '2025-01-00', '2025-5-12', '12.05.2025', '2025-05-12T10:00', '', 'empty-3'];

    for (const value of values) expect(isISODate(value), value).toBe(parseISODate(value) !== undefined);
  });

  it('rejects a missing value', () => {
    expect(isISODate(undefined)).toBe(false);
  });
});
