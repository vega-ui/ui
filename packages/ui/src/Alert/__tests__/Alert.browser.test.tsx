import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { Alert } from '../Alert';

afterEach(cleanup);

describe('Alert', () => {
  describe('Accessibility', () => {
    describe('aria', () => {
      it('is not a live region by default', async () => {
        const r = render(<Alert data-testid='alert' variant='error'>Payment declined</Alert>);
        await expect.element(r.getByTestId('alert')).not.toHaveAttribute('role');
        await expect.element(r.getByTestId('alert')).not.toHaveAttribute('aria-live');
      });
    });
  });
});
