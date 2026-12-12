import { ComponentProps, FC } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, type RenderResult } from '@testing-library/react';

import { Progress } from '../Progress';
import { ProgressTrack } from '../components';

afterEach(cleanup);

const TESTID_PROGRESS = 'progress';
const TESTID_TRACK = 'track';

const DEFAULT_MAX = 100;

const VALUE = 40;

const ProgressTest: FC<ComponentProps<typeof Progress>> = (props) => {
  return (
    <Progress data-testid={TESTID_PROGRESS} {...props}>
      <ProgressTrack data-testid={TESTID_TRACK} />
    </Progress>
  );
};

const getProgress = (r: RenderResult) => r.getByTestId(TESTID_PROGRESS);

describe('Progress', () => {
  describe('Critical User Paths', () => {
    it('supports a custom max', async () => {
      const r = render(<ProgressTest max={200} value={VALUE} />);

      await expect.element(getProgress(r)).toHaveAttribute('aria-valuemax', '200');
    });

    it('is indeterminate without a value, like a native progress', async () => {
      const r = render(<ProgressTest />);
      const el = getProgress(r);

      await expect.element(el).not.toHaveAttribute('aria-valuenow');
      await expect.element(el).toHaveAttribute('data-indeterminate');
    });
  });

  describe('Edge Cases', () => {
    it('sets aria-valuenow to 0 when value=0', async () => {
      const r = render(<ProgressTest value={0} />);
      await expect.element(getProgress(r)).toHaveAttribute('aria-valuenow', '0');
    });

    it('reports the value clamped into 0 and max, like a native progress', async () => {
      const r = render(
        <>
          <Progress aria-label='Above' value={150} />
          <Progress aria-label='Below' value={-5} />
        </>
      );

      await expect.element(r.getByRole('progressbar', { name: 'Above' })).toHaveAttribute('aria-valuenow', '100');
      await expect.element(r.getByRole('progressbar', { name: 'Below' })).toHaveAttribute('aria-valuenow', '0');
    });

    it('falls back to the default max when max is not above 0, like a native progress', async () => {
      const r = render(<ProgressTest max={0} value={5} />);
      const el = getProgress(r);

      await expect.element(el).toHaveAttribute('aria-valuemax', '100');
      await expect.element(el).toHaveAttribute('aria-valuenow', '5');
    });
  });

  describe('Accessibility', () => {
    describe('aria', () => {
      let r: RenderResult;

      beforeEach(() => {
        r = render(<ProgressTest value={VALUE} />);
      });

      it('sets default aria range attributes', async () => {
        const el = getProgress(r);

        await expect.element(el).toHaveAttribute('aria-valuemin', '0');
        await expect.element(el).toHaveAttribute('aria-valuemax', String(DEFAULT_MAX));
      });
    });
  });
});
