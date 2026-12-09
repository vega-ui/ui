import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { server, userEvent } from 'vitest/browser';

import { Skeleton } from '../Skeleton';
import { Button } from '../../Button';
import { TextField, TextFieldInput } from '../../TextField';

afterEach(cleanup);

const pressTab = () => userEvent.keyboard(server.browser === 'webkit' ? '{Alt>}{Tab}{/Alt}' : '{Tab}');

const Form = ({ loading }: { loading: boolean }) => (
  <>
    <button type='button'>Before</button>
    <Skeleton asChild loading={loading}>
      <TextField>
        <TextFieldInput aria-label='Name' defaultValue='Dana' />
      </TextField>
    </Skeleton>
    <Skeleton asChild loading={loading}>
      <Button>Save</Button>
    </Skeleton>
    <button type='button'>After</button>
  </>
);

describe('Skeleton', () => {
  describe('Critical User Paths', () => {
    it('keeps a loading control out of the tab order and the accessibility tree', async () => {
      const r = render(<Form loading />);

      r.getByRole('button', { name: 'Before' }).focus();
      await pressTab();

      await expect.element(r.getByRole('button', { name: 'After' })).toHaveFocus();
      expect(r.queryByRole('button', { name: 'Save' })).toBeNull();
      expect(r.queryByRole('textbox', { name: 'Name' })).toBeNull();
    });

    it('gives the content back once loading ends', async () => {
      const r = render(<Form loading />);
      r.rerender(<Form loading={false} />);

      r.getByRole('button', { name: 'Before' }).focus();
      await pressTab();

      await expect.element(r.getByRole('textbox', { name: 'Name' })).toHaveFocus();
      await expect.element(r.getByRole('button', { name: 'Save' })).not.toHaveAttribute('aria-hidden');
    });
  });
});
