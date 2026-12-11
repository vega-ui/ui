import { describe, expect, it } from 'vitest';
import { stepTimeSegment } from '../../template';

describe('stepTimeSegment', () => {
  const template = 'dd.mm.yyyy, HH:MM';
  const withSeconds = 'dd.mm.yyyy, HH:MM:SS';

  it('steps the segment at the caret', () => {
    expect(stepTimeSegment('15.01.2026, 12:30', template, 13, 1)).toBe('15.01.2026, 13:30');
    expect(stepTimeSegment('15.01.2026, 12:30', template, 16, 1, 900)).toBe('15.01.2026, 12:45');
    expect(stepTimeSegment('15.01.2026, 12:30', template, 16, -1, 900)).toBe('15.01.2026, 12:15');
  });

  it('steps each segment by its part of the step in seconds', () => {
    expect(stepTimeSegment('15.01.2026, 12:30', template, 13, 1, 900)).toBe('15.01.2026, 13:30');
    expect(stepTimeSegment('15.01.2026, 12:30', template, 13, 1, 7200)).toBe('15.01.2026, 14:30');
    expect(stepTimeSegment('15.01.2026, 12:30:00', withSeconds, 19, 1, 15)).toBe('15.01.2026, 12:30:15');
    expect(stepTimeSegment('15.01.2026, 12:30:00', withSeconds, 16, 1, 15)).toBe('15.01.2026, 12:31:00');
  });

  it('keeps a segment at the base when the step is a multiple of the next unit', () => {
    expect(stepTimeSegment('15.01.2026, 12:30:13', withSeconds, 19, 1)).toBe('15.01.2026, 12:30:00');
    expect(stepTimeSegment('15.01.2026, 12:30:13', withSeconds, 19, -1, 60, '00:02:03')).toBe('15.01.2026, 12:30:03');
    expect(stepTimeSegment('15.01.2026, 12:30', template, 16, 1, 7200)).toBe('15.01.2026, 12:00');
  });

  it('moves by one when the step does not divide the next unit', () => {
    expect(stepTimeSegment('15.01.2026, 12:07:13', withSeconds, 16, 1, 90)).toBe('15.01.2026, 12:08:13');
    expect(stepTimeSegment('15.01.2026, 12:07:13', withSeconds, 19, 1, 90)).toBe('15.01.2026, 12:07:14');
  });

  it('rounds a value off the step to the next one in the direction', () => {
    expect(stepTimeSegment('15.01.2026, 12:07', template, 16, 1, 900)).toBe('15.01.2026, 12:15');
    expect(stepTimeSegment('15.01.2026, 12:07', template, 16, -1, 900)).toBe('15.01.2026, 12:00');
  });

  it('counts the steps from the base', () => {
    expect(stepTimeSegment('15.01.2026, 12:07', template, 16, 1, 900, '00:02:03')).toBe('15.01.2026, 12:17');
    expect(stepTimeSegment('15.01.2026, 12:07', template, 16, -1, 900, '00:02:03')).toBe('15.01.2026, 12:02');
  });

  it('wraps around the range', () => {
    expect(stepTimeSegment('15.01.2026, 23:30', template, 12, 1)).toBe('15.01.2026, 00:30');
    expect(stepTimeSegment('15.01.2026, 12:00', template, 16, -1)).toBe('15.01.2026, 12:59');
    expect(stepTimeSegment('15.01.2026, 12:59', template, 16, 1, 900)).toBe('15.01.2026, 12:00');
    expect(stepTimeSegment('15.01.2026, 12:59', template, 16, 1, 900, '00:02')).toBe('15.01.2026, 12:02');
    expect(stepTimeSegment('15.01.2026, 12:00', template, 16, -1, 900)).toBe('15.01.2026, 12:45');
  });

  it('returns undefined outside a time segment', () => {
    expect(stepTimeSegment('15.01.2026, 12:30', template, 2, 1)).toBeUndefined();
  });
});
