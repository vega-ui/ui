import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { KbdShortcut } from '../KbdShortcut';
import { Kbd } from '../../Kbd';

afterEach(cleanup);

describe('KbdShortcut', () => {
  describe('Edge Cases', () => {
    it('keeps the key order of left-to-right text in right-to-left text', async () => {
      const r = render(
        <div dir='rtl'>
          <KbdShortcut>
            <Kbd data-testid='shift'>Shift</Kbd>+<Kbd data-testid='enter'>Enter</Kbd>
          </KbdShortcut>
        </div>
      );

      const shift = r.getByTestId('shift').getBoundingClientRect();
      const enter = r.getByTestId('enter').getBoundingClientRect();

      expect(shift.right).toBeLessThanOrEqual(enter.left);
    });
  });
});
