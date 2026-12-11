import { ComponentProps, FC } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, type RenderResult } from '@testing-library/react';

import { Separator } from '../Separator';

afterEach(cleanup);

const TESTID = 'separator';

const SeparatorTest: FC<ComponentProps<typeof Separator>> = (props) => {
  return <Separator data-testid={TESTID} {...props} />;
};

const getSeparator = (r: RenderResult) => r.getByTestId(TESTID);

describe('Separator', () => {
  describe('Critical User Paths', () => {
    it('exposes its vertical orientation', async () => {
      const r = render(<SeparatorTest orientation='vertical' />);
      await expect.element(getSeparator(r)).toHaveAttribute('aria-orientation', 'vertical');
    });
  });

  describe('Accessibility', () => {
    it('renders a native hr with an implicit horizontal orientation', async () => {
      const r = render(<SeparatorTest />);
      expect(getSeparator(r).tagName).toBe('HR');
      expect(r.getByRole('separator')).toBe(getSeparator(r));
      await expect.element(getSeparator(r)).not.toHaveAttribute('aria-orientation');
    });
  });
});
