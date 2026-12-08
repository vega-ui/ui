import { describe, expect, it } from 'vitest';
import { formatFileSize } from '..';

const spaced = (text: string) => text.replace(/\s/g, ' ')

describe('formatFileSize', () => {
  it('names the size in the largest unit that keeps it at 1 or more, with decimal prefixes', () => {
    expect(spaced(formatFileSize(512, 'en-US'))).toBe('512 byte');
    expect(spaced(formatFileSize(1000, 'en-US'))).toBe('1 kB');
    expect(spaced(formatFileSize(1_234_567, 'en-US'))).toBe('1.2 MB');
    expect(spaced(formatFileSize(5_000_000_000_000_000, 'en-US'))).toBe('5,000 TB');
  });

  it('follows the locale', () => {
    expect(spaced(formatFileSize(1_234_567, 'ru-RU'))).toBe('1,2 МБ');
  });
});
