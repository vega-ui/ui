import { describe, expect, it } from 'vitest';
import { getTimeSegmentStep } from '../../template';

describe('getTimeSegmentStep', () => {
  it('moves a segment by the units of a step that divides the next unit', () => {
    expect(getTimeSegmentStep('M', 900)).toEqual({ step: 15, base: 0 });
    expect(getTimeSegmentStep('S', 5)).toEqual({ step: 5, base: 0 });
    expect(getTimeSegmentStep('H', 7200)).toEqual({ step: 2, base: 0 });
  });

  it('keeps a segment at the base with a multiple of the next unit', () => {
    expect(getTimeSegmentStep('S', 60)).toEqual({ step: 60, base: 0 });
    expect(getTimeSegmentStep('M', 7200)).toEqual({ step: 60, base: 0 });
    expect(getTimeSegmentStep('H', 86400)).toEqual({ step: 24, base: 0 });
  });

  it('moves by one with any other step', () => {
    expect(getTimeSegmentStep('H', 900)).toEqual({ step: 1, base: 0 });
    expect(getTimeSegmentStep('M', 30)).toEqual({ step: 1, base: 0 });
    expect(getTimeSegmentStep('M', 90)).toEqual({ step: 1, base: 0 });
    expect(getTimeSegmentStep('S', 90)).toEqual({ step: 1, base: 0 });
    expect(getTimeSegmentStep('S', 0.5)).toEqual({ step: 1, base: 0 });
  });

  it('takes the segment of the base time', () => {
    expect(getTimeSegmentStep('M', 900, '10:02:03')).toEqual({ step: 15, base: 2 });
    expect(getTimeSegmentStep('S', 60, '10:02:03')).toEqual({ step: 60, base: 3 });
    expect(getTimeSegmentStep('H', 7200, '09:00')).toEqual({ step: 2, base: 9 });
    expect(getTimeSegmentStep('M', 900, 'later')).toEqual({ step: 15, base: 0 });
  });
});
