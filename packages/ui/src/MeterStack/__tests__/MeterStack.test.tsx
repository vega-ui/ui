import { ComponentProps, FC } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, type RenderResult } from '@testing-library/react';

import { MeterStack } from '../MeterStack';
import { MeterStackSegment } from '../components';

afterEach(cleanup);

const TESTID_METER = 'meter';
const TESTID_SEGMENT_1 = 'segment-1';
const TESTID_SEGMENT_2 = 'segment-2';

const DEFAULT_MIN = 0;
const DEFAULT_MAX = 1;

const SEGMENT_1_VALUE = 0.2;
const SEGMENT_2_VALUE = 0.4;

const MeterStackTest: FC<Partial<ComponentProps<typeof MeterStack>>> = ({
 children,
 ...props
}) => {
  return (
    <MeterStack
      data-testid={TESTID_METER}
      min={DEFAULT_MIN}
      max={DEFAULT_MAX}
      {...props}
    >
      {children ?? (
        <>
          <MeterStackSegment data-testid={TESTID_SEGMENT_1} value={SEGMENT_1_VALUE} />
          <MeterStackSegment data-testid={TESTID_SEGMENT_2} value={SEGMENT_2_VALUE} />
        </>
      )}
    </MeterStack>
  );
};

const getMeter = (r: RenderResult) => r.getByTestId(TESTID_METER);
const getSegment1 = (r: RenderResult) => r.getByTestId(TESTID_SEGMENT_1);
const getSegment2 = (r: RenderResult) => r.getByTestId(TESTID_SEGMENT_2);

describe('MeterStack', () => {
  describe('Critical User Paths', () => {
    it('merges style prop with meter css variables', async () => {
      const r = render(<MeterStackTest style={{ opacity: 0.5 }} />);
      const el = getMeter(r);
      
      await expect.element(el).toHaveStyle('opacity: 0.5');
      await expect.element(el).toHaveStyle(`--meter-stack-max: ${DEFAULT_MAX}`);
    });
  });

  describe('Edge Cases', () => {
    it('sizes the segments against the range from min to max', async () => {
      const r = render(
        <MeterStackTest min={50} max={150} style={{ width: 200 }}>
          <MeterStackSegment data-testid={TESTID_SEGMENT_1} value={25} />
        </MeterStackTest>,
      );
      const segment = r.getByTestId(TESTID_SEGMENT_1);

      await expect.poll(() => segment.getBoundingClientRect().width).toBe(50);
    });
  });
  
  describe('Accessibility', () => {
    describe('aria', () => {
      it('segments set aria-valuemin/aria-valuemax from MeterStack context', async () => {
        const min = 10;
        const max = 90;
        
        const r = render(
          <MeterStackTest min={min} max={max}>
            <MeterStackSegment data-testid={TESTID_SEGMENT_1} value={SEGMENT_1_VALUE} />
            <MeterStackSegment data-testid={TESTID_SEGMENT_2} value={SEGMENT_2_VALUE} />
          </MeterStackTest>
        );
        
        await expect.element(getSegment1(r)).toHaveAttribute('aria-valuemin', String(min));
        await expect.element(getSegment1(r)).toHaveAttribute('aria-valuemax', String(max));
        
        await expect.element(getSegment2(r)).toHaveAttribute('aria-valuemin', String(min));
        await expect.element(getSegment2(r)).toHaveAttribute('aria-valuemax', String(max));
      });
      
      it('segments set aria-valuenow from their value', async () => {
        const r = render(<MeterStackTest />);
        await expect.element(getSegment1(r)).toHaveAttribute('aria-valuenow', String(SEGMENT_1_VALUE));
        await expect.element(getSegment2(r)).toHaveAttribute('aria-valuenow', String(SEGMENT_2_VALUE));
      });

      it('segments report their value clamped into min and max, and 0 without a value, like a native meter', async () => {
        const r = render(
          <MeterStackTest>
            <MeterStackSegment aria-label='Above' value={1.5} />
            <MeterStackSegment aria-label='Below' value={-1} />
            <MeterStackSegment aria-label='Empty' />
          </MeterStackTest>
        );

        await expect.element(r.getByRole('meter', { name: 'Above' })).toHaveAttribute('aria-valuenow', '1');
        await expect.element(r.getByRole('meter', { name: 'Below' })).toHaveAttribute('aria-valuenow', '0');
        await expect.element(r.getByRole('meter', { name: 'Empty' })).toHaveAttribute('aria-valuenow', '0');
      });

      it('segments raise a max below min to min, like a native meter', async () => {
        const r = render(<MeterStackTest min={10} max={5} />);

        await expect.element(getSegment1(r)).toHaveAttribute('aria-valuemax', '10');
        await expect.element(getSegment1(r)).toHaveAttribute('aria-valuenow', '10');
      });
    });
  });
});
