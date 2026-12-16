import { act } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { cleanup, render, type RenderResult } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { Listbox } from '../Listbox';
import { ListboxGroup, ListboxHiddenSelect, ListboxOption } from '../components';
import { useListboxContext } from '../contexts';
import { countComponentRenders } from '../../__tests__';

afterEach(cleanup);

const LISTBOX = 'listbox';
const getListbox = (r: RenderResult) => r.getByTestId(LISTBOX);
const getOption = (r: RenderResult, name: string) => r.getByRole('option', { name });
const toBeActive = async (r: RenderResult, name: string) => {
  await expect.poll(() => getListbox(r).getAttribute('aria-activedescendant')).toBe(getOption(r, name).id);
};

const options = [
  <ListboxOption key='a' value='a'>Alpha</ListboxOption>,
  <ListboxOption key='b' value='b' disabled>Beta</ListboxOption>,
  <ListboxOption key='c' value='c'>Gamma</ListboxOption>,
  <ListboxOption key='d' value='d'>Delta</ListboxOption>,
];

describe('Listbox', () => {
  describe('Critical User Paths', () => {
    it('selects an option by click', async () => {
      const onChangeValue = vi.fn();
      const r = render(<Listbox data-testid={LISTBOX} aria-label='Letters' onChangeValue={onChangeValue}>{options}</Listbox>);

      await userEvent.click(getOption(r, 'Gamma'));

      expect(onChangeValue).toHaveBeenCalledWith('c');
      await expect.element(getOption(r, 'Gamma')).toHaveAttribute('aria-selected', 'true');
    });

    it('does not change a controlled value without an update', async () => {
      const r = render(<Listbox data-testid={LISTBOX} aria-label='Letters' value='a'>{options}</Listbox>);

      await userEvent.click(getOption(r, 'Gamma'));

      await expect.element(getOption(r, 'Alpha')).toHaveAttribute('aria-selected', 'true');
    });

    describe('multiple', () => {
      it('toggles options by click and reports all of them', async () => {
        const onChangeValue = vi.fn();
        const r = render(<Listbox data-testid={LISTBOX} aria-label='Letters' multiple defaultValue={['a']} onChangeValue={onChangeValue}>{options}</Listbox>);

        await userEvent.click(getOption(r, 'Gamma'));
        expect(onChangeValue).toHaveBeenLastCalledWith(['a', 'c']);

        await userEvent.click(getOption(r, 'Alpha'));
        expect(onChangeValue).toHaveBeenLastCalledWith(['c']);
        await expect.element(getOption(r, 'Alpha')).toHaveAttribute('aria-selected', 'false');
        await expect.element(getOption(r, 'Gamma')).toHaveAttribute('aria-selected', 'true');
      });

    });

    describe('form', () => {
      const FORM = 'form';
      const HIDDEN = 'hidden';
      const getHidden = (r: RenderResult) => r.getByTestId(HIDDEN) as HTMLSelectElement;
      const getForm = (r: RenderResult) => r.getByTestId(FORM) as HTMLFormElement;
      const listen = (select: HTMLSelectElement, log: string[]) => {
        for (const type of ['input', 'change']) select.addEventListener(type, () => log.push(`${type}:${Array.from(select.selectedOptions, (option) => option.value)}`));
      };

      it('fires input and change on the hidden select for each option the keyboard selects, like a select with size, and submits the value', async () => {
        const log: string[] = [];
        const r = render(
          <form data-testid={FORM} onChange={(event) => log.push(`form:${(event.target as HTMLSelectElement).value}`)}>
            <Listbox data-testid={LISTBOX} aria-label='Letters' defaultValue='a'>
              <ListboxHiddenSelect data-testid={HIDDEN} name='letter' />
              {options}
            </Listbox>
          </form>
        );
        listen(getHidden(r), log);

        getListbox(r).focus();
        await userEvent.keyboard('{ArrowDown}');
        await toBeActive(r, 'Gamma');
        await userEvent.keyboard('{ArrowDown}');
        await toBeActive(r, 'Delta');

        expect(log).toEqual(['input:c', 'change:c', 'form:c', 'input:d', 'change:d', 'form:d']);
        expect(new FormData(getForm(r)).get('letter')).toBe('d');
      });

      it('follows the values the browser fills into the hidden select, as autofill does, skipping a disabled option it mirrors', async () => {
        const onChangeValue = vi.fn();
        const r = render(
          <Listbox data-testid={LISTBOX} aria-label='Letters' multiple onChangeValue={onChangeValue}>
            <ListboxHiddenSelect data-testid={HIDDEN} name='letters' />
            {options}
          </Listbox>
        );
        const hidden = getHidden(r);
        await expect.poll(() => hidden.options.length).toBe(options.length);

        for (const option of hidden.options) option.selected = option.value === 'c' || option.disabled;
        hidden.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        hidden.dispatchEvent(new Event('change', { bubbles: true }));

        await expect.element(getOption(r, 'Gamma')).toHaveAttribute('aria-selected', 'true');
        expect(onChangeValue).toHaveBeenCalledExactlyOnceWith(['c']);
        await expect.poll(() => Array.from(hidden.selectedOptions, (option) => option.value)).toEqual(['c']);
      });

      it('submits every selected value of a multiple list, restores the default value on a form reset, and fires no events when the context or the reset changes the selection', async () => {
        const log: string[] = [];
        const Pick = () => {
          const { changeValue } = useListboxContext();
          return <button type='button' onClick={() => changeValue(['a', 'd'])}>Pick</button>;
        };
        const r = render(
          <form data-testid={FORM}>
            <Listbox data-testid={LISTBOX} aria-label='Letters' multiple defaultValue={['a']}>
              <ListboxHiddenSelect data-testid={HIDDEN} name='letters' />
              {options}
              <Pick />
            </Listbox>
          </form>
        );
        listen(getHidden(r), log);

        await userEvent.click(getOption(r, 'Gamma'));
        expect(log).toEqual(['input:a,c', 'change:a,c']);
        expect(new FormData(getForm(r)).getAll('letters')).toEqual(['a', 'c']);

        await userEvent.click(r.getByRole('button', { name: 'Pick' }));
        await expect.poll(() => new FormData(getForm(r)).getAll('letters')).toEqual(['a', 'd']);

        getForm(r).reset();
        await expect.poll(() => new FormData(getForm(r)).getAll('letters')).toEqual(['a']);
        await expect.element(getOption(r, 'Delta')).toHaveAttribute('aria-selected', 'false');
        expect(log).toEqual(['input:a,c', 'change:a,c']);
      });
    });

    it('makes the autoFocus option active when the list gets focus, ahead of the selected one, and keeps it off the DOM', async () => {
      const r = render(
        <Listbox data-testid={LISTBOX} aria-label='Letters' defaultValue='a'>
          <ListboxOption value='a'>Alpha</ListboxOption>
          <ListboxOption value='c'>Gamma</ListboxOption>
          <ListboxOption value='d' autoFocus>Delta</ListboxOption>
        </Listbox>
      );
      expect(getOption(r, 'Delta').hasAttribute('autofocus')).toBe(false);

      await userEvent.tab();

      await toBeActive(r, 'Delta');
      expect(document.activeElement).toBe(getListbox(r));
      await expect.element(getOption(r, 'Alpha')).toHaveAttribute('aria-selected', 'true');
    });

    it('follows the DOM order when options are reordered', async () => {
      const r = render(<Listbox data-testid={LISTBOX} aria-label='Letters'>{options}</Listbox>);
      r.rerender(<Listbox data-testid={LISTBOX} aria-label='Letters'>{[...options].reverse()}</Listbox>);
      await act(async () => {});

      getListbox(r).focus();

      await toBeActive(r, 'Delta');
    });
  });

  describe('Edge Cases', () => {
    it('submits a value whose first option is disabled once the user picks an enabled option with the same value', async () => {
      const r = render(
        <form data-testid='plans-form'>
          <Listbox data-testid={LISTBOX} aria-label='Plans'>
            <ListboxHiddenSelect name='plan' />
            <ListboxOption value='pro' disabled>Pro (sold out)</ListboxOption>
            <ListboxOption value='pro'>Pro</ListboxOption>
            <ListboxOption value='free'>Free</ListboxOption>
          </Listbox>
        </form>
      );

      await userEvent.click(getOption(r, 'Pro'));

      await expect.element(getOption(r, 'Pro')).toHaveAttribute('aria-selected', 'true');
      expect(new FormData(r.getByTestId('plans-form') as HTMLFormElement).get('plan')).toBe('pro');
    });

    it('keeps working when an id is passed around the types', async () => {
      const r = render(
        <Listbox data-testid={LISTBOX} aria-label='Letters'>
          <ListboxOption value='a' {...{ id: 'custom' }}>Alpha</ListboxOption>
        </Listbox>,
      );

      getListbox(r).focus();

      await toBeActive(r, 'Alpha');
      await expect.element(getOption(r, 'Alpha')).toHaveAttribute('data-active');
    });

    it('selects and scrolls inside a shadow root', async () => {
      const onChangeValue = vi.fn();
      const host = document.createElement('div');
      document.body.append(host);
      onTestFinished(() => host.remove());
      const container = host.attachShadow({ mode: 'open' }).appendChild(document.createElement('div'));
      const many = Array.from({ length: 50 }, (_, index) => (
        <ListboxOption key={index} value={index}>{`Item ${index}`}</ListboxOption>
      ));

      render(<Listbox aria-label='Items' style={{ height: 100, overflow: 'auto', position: 'relative' }} onChangeValue={onChangeValue}>{many}</Listbox>, { container });

      const listbox = container.querySelector<HTMLElement>('[role="listbox"]')!;
      listbox.focus();
      await userEvent.keyboard('{End}');
      await expect.poll(() => listbox.scrollTop).toBeGreaterThan(0);

      await userEvent.keyboard('{Enter}');
      expect(onChangeValue).toHaveBeenCalledWith(49);
    });

    it('moves the active option to the next enabled one when it is removed', async () => {
      const r = render(<Listbox data-testid={LISTBOX} aria-label='Letters'>{options}</Listbox>);

      getListbox(r).focus();
      await toBeActive(r, 'Alpha');

      r.rerender(<Listbox data-testid={LISTBOX} aria-label='Letters'>{options.slice(1)}</Listbox>);

      await toBeActive(r, 'Gamma');
    });

    it('skips an option disabled after mounting', async () => {
      const renderLetters = (disabled: boolean) => (
        <Listbox data-testid={LISTBOX} aria-label='Letters'>
          <ListboxOption value='a'>Alpha</ListboxOption>
          <ListboxOption value='b' disabled={disabled}>Beta</ListboxOption>
          <ListboxOption value='c'>Gamma</ListboxOption>
        </Listbox>
      );
      const r = render(renderLetters(false));

      r.rerender(renderLetters(true));

      getListbox(r).focus();
      await toBeActive(r, 'Alpha');
      await userEvent.keyboard('{ArrowDown}');

      await toBeActive(r, 'Gamma');
    });

    it('keeps the active option when its props change', async () => {
      const renderLetters = (label: string) => (
        <Listbox data-testid={LISTBOX} aria-label='Letters'>
          <ListboxOption value='a' label={label}>Alpha</ListboxOption>
        </Listbox>
      );
      const r = render(renderLetters('Alpha'));

      getListbox(r).focus();
      await toBeActive(r, 'Alpha');
      r.rerender(renderLetters('First'));

      await toBeActive(r, 'Alpha');
    });

    it('follows the new order after the options are reordered', async () => {
      const letters = ['Alpha', 'Beta', 'Gamma'];
      const renderLetters = (order: string[]) => (
        <Listbox data-testid={LISTBOX} aria-label='Letters'>
          {order.map((name) => <ListboxOption key={name} value={name}>{name}</ListboxOption>)}
        </Listbox>
      );
      const r = render(renderLetters(letters));

      getListbox(r).focus();
      await toBeActive(r, 'Alpha');

      r.rerender(renderLetters([...letters].reverse()));
      await userEvent.keyboard('{ArrowUp}');

      await toBeActive(r, 'Beta');
    });

    it('tells apart options with the same value', async () => {
      const r = render(
        <Listbox data-testid={LISTBOX} aria-label='Letters'>
          <ListboxOption value='a'>Alpha</ListboxOption>
          <ListboxOption value='a'>Aleph</ListboxOption>
        </Listbox>,
      );

      getListbox(r).focus();
      await toBeActive(r, 'Alpha');
      await userEvent.keyboard('{ArrowDown}');

      await toBeActive(r, 'Aleph');
      expect(getOption(r, 'Alpha').id).not.toBe(getOption(r, 'Aleph').id);
      await expect.element(getOption(r, 'Alpha')).not.toHaveAttribute('data-active');
    });

    it('scrolls back up to the active option', async () => {
      const many = Array.from({ length: 50 }, (_, index) => (
        <ListboxOption key={index} value={index}>{`Item ${index}`}</ListboxOption>
      ));
      const r = render(<Listbox data-testid={LISTBOX} aria-label='Items' style={{ height: 100 }}>{many}</Listbox>);

      getListbox(r).focus();
      await userEvent.keyboard('{End}');
      await expect.poll(() => getListbox(r).scrollTop).toBeGreaterThan(0);
      await userEvent.keyboard('{Home}');

      await expect.poll(() => getOption(r, 'Item 0').getBoundingClientRect().top >= getListbox(r).getBoundingClientRect().top).toBe(true);
    });

  });

  describe('Accessibility', () => {
    it('keeps the focus on the list and marks the first enabled option active', async () => {
      const r = render(<Listbox data-testid={LISTBOX} aria-label='Letters'>{options}</Listbox>);

      await userEvent.tab();

      await expect.element(getListbox(r)).toHaveFocus();
      await toBeActive(r, 'Alpha');
      await expect.element(getOption(r, 'Alpha')).toHaveAttribute('data-active');
    });

    it('moves by typeahead, Home and End', async () => {
      const r = render(<Listbox data-testid={LISTBOX} aria-label='Letters'>{options}</Listbox>);

      getListbox(r).focus();
      await userEvent.keyboard('gam');
      await toBeActive(r, 'Gamma');
      await userEvent.keyboard('{End}');
      await toBeActive(r, 'Delta');
      await userEvent.keyboard('{Home}');
      await toBeActive(r, 'Alpha');
    });

    it('moves by the options that fit in its visible height less one with PageDown and PageUp, like a native select with size', async () => {
      const names = Array.from({ length: 30 }, (_, index) => `Option ${index}`);
      const r = render(
        <Listbox data-testid={LISTBOX} aria-label='Numbers' style={{ height: 200 }}>
          {names.map((name) => <ListboxOption key={name} value={name}>{name}</ListboxOption>)}
        </Listbox>
      );
      const listbox = getListbox(r);
      const { paddingTop, paddingBottom } = getComputedStyle(listbox);
      const top = listbox.getBoundingClientRect().top + listbox.clientTop + parseFloat(paddingTop);
      const bottom = top + listbox.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
      const fitting = names.filter((name) => {
        const rect = getOption(r, name).getBoundingClientRect();
        return rect.top >= top - 1 && rect.bottom <= bottom + 1;
      }).length;

      listbox.focus();
      await userEvent.keyboard('{Home}{PageDown}');
      await toBeActive(r, names[fitting - 1]);
      await userEvent.keyboard('{PageDown}{PageUp}');
      await toBeActive(r, names[fitting - 1]);
      expect(fitting).toBeGreaterThan(2);
    });

    it('disables every option of a disabled group, like an optgroup, for the pointer, the arrows, typeahead and Mod+A, while the list stays enabled', async () => {
      const onChangeValue = vi.fn();
      const ListDisabled = () => <span data-testid='list-disabled'>{String(useListboxContext().disabled)}</span>;
      const r = render(
        <Listbox data-testid={LISTBOX} aria-label='Fruits' multiple onChangeValue={onChangeValue}>
          <ListboxOption value='apple'>Apple</ListboxOption>
          <ListboxGroup data-testid='group' aria-label='Stone fruits' disabled>
            <ListboxOption value='cherry'>Cherry</ListboxOption>
            <ListboxOption value='plum'>Plum</ListboxOption>
            <ListDisabled />
          </ListboxGroup>
          <ListboxOption value='pear'>Pear</ListboxOption>
        </Listbox>
      );

      await expect.element(r.getByTestId('group')).toHaveAttribute('aria-disabled', 'true');
      await expect.element(getOption(r, 'Plum')).toHaveAttribute('aria-disabled', 'true');
      await expect.element(r.getByTestId('list-disabled')).toHaveTextContent('false');

      await userEvent.click(getOption(r, 'Cherry'), { force: true });
      expect(onChangeValue).not.toHaveBeenCalled();

      getListbox(r).focus();
      await userEvent.keyboard('{Home}{ArrowDown}');
      await toBeActive(r, 'Pear');
      await userEvent.keyboard('p');
      await toBeActive(r, 'Pear');

      await userEvent.keyboard('{Control>}a{/Control}');
      expect(onChangeValue).toHaveBeenLastCalledWith(['apple', 'pear']);
    });

    it('marks disabled options and leaves the tab order when disabled', async () => {
      const r = render(<Listbox data-testid={LISTBOX} aria-label='Letters' disabled>{options}</Listbox>);

      await expect.element(getOption(r, 'Alpha')).toHaveAttribute('aria-disabled', 'true');
      expect(getListbox(r).hasAttribute('tabindex')).toBe(false);
    });

    it('renders the own disabled and selected state of an option in the first commit and on the server', async () => {
      const element = (
        <Listbox aria-label='Letters' defaultValue='c'>
          <ListboxOption data-testid='b' value='b' disabled>Beta</ListboxOption>
          <ListboxOption data-testid='c' value='c'>Gamma</ListboxOption>
        </Listbox>
      );
      const server = document.createElement('div');
      server.innerHTML = renderToString(element);
      const records: MutationRecord[] = [];
      const observer = new MutationObserver((changes) => records.push(...changes));
      observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['aria-disabled', 'aria-selected'] });
      render(element);
      await act(async () => { await Promise.resolve(); });
      records.push(...observer.takeRecords());
      const changed = records.map((record) => `${(record.target as Element).getAttribute('data-testid')} ${record.attributeName}`);
      observer.disconnect();

      for (const root of [server, document.body]) {
        const attribute = (id: string, name: string) => root.querySelector(`[data-testid="${id}"]`)?.getAttribute(name);
        expect(attribute('b', 'aria-disabled')).toBe('true');
        expect(attribute('c', 'aria-selected')).toBe('true');
      }
      expect(changed).toEqual([]);
    });

    describe('multiple', () => {
      it('selects up to the first option with Ctrl+Shift+Home', async () => {
        const r = render(<Listbox data-testid={LISTBOX} aria-label='Letters' multiple>{options}</Listbox>);

        getListbox(r).focus();
        await userEvent.keyboard('{End}{ArrowUp}{Control>}{Shift>}{Home}{/Shift}{/Control}');

        await expect.element(getOption(r, 'Alpha')).toHaveAttribute('aria-selected', 'true');
        await expect.element(getOption(r, 'Gamma')).toHaveAttribute('aria-selected', 'true');
        await expect.element(getOption(r, 'Delta')).toHaveAttribute('aria-selected', 'false');
      });

    });
  });
  describe('Performance', () => {
    it('renders no option when an arrow moves the selection', async () => {
      const { keysOf, clear } = countComponentRenders();
      const r = render(
        <Listbox data-testid={LISTBOX} aria-label='Letters'>
          {['Alpha', 'Beta', 'Gamma', 'Delta'].map((name) => <ListboxOption key={name} value={name}>{name}</ListboxOption>)}
        </Listbox>,
      );

      getListbox(r).focus();
      await toBeActive(r, 'Alpha');
      clear();

      await userEvent.keyboard('{ArrowDown}');
      await toBeActive(r, 'Beta');

      expect(keysOf('ListboxOption')).toEqual({});
    });
  });
});
