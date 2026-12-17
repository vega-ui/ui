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

  describe('Edge Cases', () => {
    it('stays inside its container when it has inline margins', async () => {
      const r = render(
        <div data-testid='box' style={{ width: 200 }}>
          <SeparatorTest style={{ marginInline: 16 }} />
        </div>
      );
      const box = r.getByTestId('box').getBoundingClientRect();
      const line = getSeparator(r).getBoundingClientRect();

      expect(line.left).toBe(box.left + 16);
      expect(line.right).toBe(box.right - 16);
    });

    it('stretches a vertical separator to the height of its row', async () => {
      const r = render(
        <div data-testid='row' style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ paddingBlock: 12 }}>Bold</span>
          <SeparatorTest orientation='vertical' />
          <span>Italic</span>
        </div>
      );

      expect(getSeparator(r).getBoundingClientRect().height).toBe(r.getByTestId('row').getBoundingClientRect().height);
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
