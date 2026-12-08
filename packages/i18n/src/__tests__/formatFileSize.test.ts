import { describe, expect, it } from 'vitest';
import { formatFileSize } from '..';

const spaced = (text: string) => text.replace(/\s/g, ' ')

describe('formatFileSize', () => {
  it('names the size in the largest unit that keeps it at 1 or more, with decimal prefixes', () => {
    expect(spaced(formatFileSize(512, 'en-US'))).toBe('512 bytes');
    expect(spaced(formatFileSize(1000, 'en-US'))).toBe('1 kB');
    expect(spaced(formatFileSize(1_234_567, 'en-US'))).toBe('1.2 MB');
    expect(spaced(formatFileSize(5_000_000_000_000_000, 'en-US'))).toBe('5,000 TB');
  });

  it('follows the locale', () => {
    expect(spaced(formatFileSize(1_234_567, 'ru-RU'))).toBe('1,2 МБ');
    expect(spaced(formatFileSize(512, 'ru-RU'))).toBe('512 байт');
  });

  it('names bytes in the plural form of the locale', () => {
    expect(spaced(formatFileSize(1, 'en-US'))).toBe('1 byte');
    expect(spaced(formatFileSize(0, 'en-US'))).toBe('0 bytes');
  });

  it('takes the next unit when the size rounds up to 1000', () => {
    expect(spaced(formatFileSize(999_949, 'en-US'))).toBe('999.9 kB');
    expect(spaced(formatFileSize(999_950, 'en-US'))).toBe('1 MB');
    expect(spaced(formatFileSize(999_950_000, 'en-US'))).toBe('1 GB');
  });
});
