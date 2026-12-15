import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { server, userEvent } from 'vitest/browser';

import { TokenGroup, TokenList, Token, TokenRemove } from '..';

afterEach(cleanup);

const pressTab = (shift = false) => {
  const tab = server.browser === 'webkit' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';
  return userEvent.keyboard(shift ? `{Shift>}${tab}{/Shift}` : tab);
};

const Chosen = ({ initial = ['React', 'Vue', 'Svelte'], onChangeValue }: { initial?: string[], onChangeValue?: (value: string[]) => void }) => {
  const [values, setValues] = useState(initial)

  return (
    <>
      <input aria-label='Framework' />
      <TokenGroup aria-label='Chosen frameworks' selection='multiple' onChangeValue={onChangeValue}>
        <TokenList>
          {values.map((value) => (
            <Token key={value} value={value}>
              {value}
              <TokenRemove aria-label={`Remove ${value}`} onClick={() => setValues((current) => current.filter((item) => item !== value))}>×</TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
      <button type='button' onClick={() => setValues([])}>Clear all</button>
    </>
  )
}

const cell = (result: ReturnType<typeof render>, name: string) => result.queryAllByRole('gridcell').find((element) => element.textContent?.startsWith(name))

describe('Critical User Paths', () => {
  it('enters the group once with Tab, moves with the arrows and selects with Space', async () => {
    const onChangeValue = vi.fn();
    const result = render(<Chosen onChangeValue={onChangeValue} />);
    result.getByRole('textbox', { name: 'Framework' }).focus();

    await pressTab();
    expect(document.activeElement).toBe(cell(result, 'React'));

    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(cell(result, 'Vue'));

    await userEvent.keyboard(' ');
    expect(onChangeValue).toHaveBeenLastCalledWith(['Vue']);
    expect(cell(result, 'Vue')?.getAttribute('aria-selected')).toBe('true');

    await pressTab();
    expect(document.activeElement).toBe(result.getByRole('button', { name: 'Remove Vue' }));

    await pressTab(true);
    expect(document.activeElement).toBe(cell(result, 'Vue'));

    await pressTab();
    await pressTab();
    expect(document.activeElement).toBe(result.getByRole('button', { name: 'Clear all' }));
  });

  it('removes the focused token with Delete or Backspace and moves the focus to the next, the previous, then the element before the group', async () => {
    const result = render(<Chosen />);

    cell(result, 'Vue')?.focus();
    await userEvent.keyboard('{Delete}');
    await expect.poll(() => document.activeElement).toBe(cell(result, 'Svelte'));

    await userEvent.keyboard('{Backspace}');
    await expect.poll(() => document.activeElement).toBe(cell(result, 'React'));

    await userEvent.keyboard('{Delete}');
    await expect.poll(() => document.activeElement).toBe(result.getByRole('textbox', { name: 'Framework' }));
    expect(result.queryAllByRole('gridcell')).toHaveLength(0);
  });

  it('removes a token with a click on its remove button without selecting it', async () => {
    const onChangeValue = vi.fn();
    const result = render(<Chosen onChangeValue={onChangeValue} />);

    await userEvent.click(result.getByRole('button', { name: 'Remove Vue' }));

    await expect.poll(() => result.queryAllByRole('gridcell')).toHaveLength(2);
    expect(onChangeValue).not.toHaveBeenCalled();
  });
});

describe('Edge Cases', () => {
  it('leaves the focus where it is when tokens go while the focus is outside the group', async () => {
    const result = render(<Chosen />);
    const clear = result.getByRole('button', { name: 'Clear all' });

    cell(result, 'Vue')?.focus();
    clear.focus();
    await userEvent.keyboard('{Enter}');

    await expect.poll(() => result.queryAllByRole('gridcell')).toHaveLength(0);
    expect(document.activeElement).toBe(clear);
  });
});

describe('Accessibility', () => {
  it('is a grid of one row whose cells are the tokens, with only the remove button of the tab stop token in the tab order', () => {
    const result = render(<Chosen initial={['React', 'Vue']} />);

    const grid = result.getByRole('grid', { name: 'Chosen frameworks' });
    expect(grid.getAttribute('aria-multiselectable')).toBe('true');
    expect(result.getAllByRole('row')).toHaveLength(1);
    expect(result.getAllByRole('gridcell')).toHaveLength(2);
    expect(result.getByRole('button', { name: 'Remove React' }).tabIndex).toBe(0);
    expect(result.getByRole('button', { name: 'Remove Vue' }).tabIndex).toBe(-1);
  });
});
