import { act, FC, FormEvent, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, type RenderResult } from '@testing-library/react';
import { server, userEvent } from 'vitest/browser';

import { Combobox, ComboboxProps } from '../Combobox';
import { ChevronDownIcon } from '@vega-ui/icons';
import { ComboboxIcon, ComboboxInput, ComboboxListbox, ComboboxTrigger } from '../components';
import { ListboxGroup, ListboxOption } from '../../Listbox';
import { TextField } from '../../TextField';
import { Dialog, DialogContent } from '../../Dialog';

afterEach(cleanup);

const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'apricot', label: 'Apricot' },
  { value: 'banana', label: 'Banana' },
];

const manyFruits = Array.from({ length: 12 }, (_, index) => ({ value: `apple-${index}`, label: `Apple ${index}` }));

const ComboboxTest: FC<ComboboxProps & { onText?(text: string): void, options?: typeof fruits, focusFirst?: boolean }> = ({ onText, options = fruits, focusFirst = false, ...props }) => {
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const matches = options.filter((fruit) => fruit.label.toLowerCase().startsWith(query.toLowerCase()));

  return (
    <Combobox {...props}>
      <TextField>
        <ComboboxInput
          aria-label='Fruit'
          value={text}
          onChange={(event) => {
            const { value, selectionStart, selectionEnd } = event.target;
            setText(value);
            setQuery(selectionEnd === value.length ? value.slice(0, selectionStart ?? undefined) : value);
            onText?.(event.target.value);
          }}
        />
        <ComboboxTrigger square aria-label='Show fruits'><ComboboxIcon><ChevronDownIcon /></ComboboxIcon></ComboboxTrigger>
      </TextField>
      <ComboboxListbox aria-label='Fruits'>
        {matches.map((fruit, index) => <ListboxOption key={fruit.value} value={fruit.value} autoFocus={focusFirst && index === 0}>{fruit.label}</ListboxOption>)}
      </ComboboxListbox>
    </Combobox>
  );
};

const commands = [
  { value: 'heading', label: 'Heading' },
  { value: 'quote', label: 'Quote' },
];

const keepOwnText = (element: HTMLTextAreaElement | null) => {
  if (!element) return;

  const keepText = (event: InputEvent) => {
    if (!event.isTrusted) event.preventDefault();
  };
  element.addEventListener('beforeinput', keepText);

  return () => element.removeEventListener('beforeinput', keepText);
};

const CommandsTest: FC<{ onChangeValue?(value: string | null): void }> = ({ onChangeValue }) => {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);

  return (
    <Combobox
      autocomplete='none'
      value={null}
      open={open}
      onChangeOpen={(next) => {
        if (!next) setOpen(false);
      }}
      onChangeValue={onChangeValue}
    >
      <ComboboxInput
        asChild
        aria-label='Message'
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setOpen(event.target.value.endsWith('/'));
        }}
      >
        <textarea ref={keepOwnText} />
      </ComboboxInput>
      <ComboboxListbox aria-label='Commands'>
        {commands.map((command) => <ListboxOption key={command.value} value={command.value}>{command.label}</ListboxOption>)}
      </ComboboxListbox>
    </Combobox>
  );
};

const getInput = (r: RenderResult) => r.getByRole('combobox', { name: 'Fruit' }) as HTMLInputElement;
const getListbox = (r: RenderResult) => r.getByRole('listbox', { hidden: true });
const getOption = (r: RenderResult, name: string) => r.getByRole('option', { name, hidden: true });

const pressTab = () => userEvent.keyboard(server.browser === 'webkit' ? '{Alt>}{Tab}{/Alt}' : '{Tab}');

const typeInto = async (r: RenderResult, text: string) => {
  await userEvent.click(getInput(r));
  await userEvent.keyboard(text);
};

describe('Combobox', () => {
  describe('Critical User Paths', () => {
    it('opens on typing, picks the active option with Enter and writes its label through onChange', async () => {
      const onChangeValue = vi.fn();
      const onText = vi.fn();
      const r = render(<ComboboxTest onChangeValue={onChangeValue} onText={onText} />);

      await typeInto(r, 'ap');
      await expect.element(getListbox(r)).toBeVisible();
      await expect.element(getInput(r)).toHaveAttribute('aria-expanded', 'true');
      expect(r.queryByRole('option', { name: 'Banana' })).toBeNull();

      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      await expect.element(getInput(r)).toHaveAttribute('aria-activedescendant', getOption(r, 'Apricot').id);

      await userEvent.keyboard('{Enter}');
      await expect.element(getInput(r)).toHaveValue('Apricot');
      await expect.element(getListbox(r)).not.toBeVisible();
      await expect.element(getInput(r)).toHaveAttribute('aria-expanded', 'false');
      expect(onChangeValue).toHaveBeenLastCalledWith('apricot');
      expect(onText).toHaveBeenLastCalledWith('Apricot');
      expect(document.activeElement).toBe(getInput(r));
    });

    it('picks an option with a click and keeps the focus in the input', async () => {
      const onChangeValue = vi.fn();
      const r = render(<ComboboxTest onChangeValue={onChangeValue} />);

      await typeInto(r, 'b');
      await userEvent.click(getOption(r, 'Banana'));

      await expect.element(getInput(r)).toHaveValue('Banana');
      await expect.element(getListbox(r)).not.toBeVisible();
      expect(onChangeValue).toHaveBeenLastCalledWith('banana');
      expect(document.activeElement).toBe(getInput(r));
    });

    it('closes on Escape, then clears the text on a second Escape', async () => {
      const r = render(<ComboboxTest />);

      await typeInto(r, 'ap');
      await userEvent.keyboard('{Escape}');
      await expect.element(getListbox(r)).not.toBeVisible();
      await expect.element(getInput(r)).toHaveValue('ap');

      await userEvent.keyboard('{Escape}');
      await expect.element(getInput(r)).toHaveValue('');
    });

    it('closes when the focus leaves', async () => {
      const r = render(<><ComboboxTest /><button type='button'>Next</button></>);

      await typeInto(r, 'a');
      await pressTab();
      await expect.element(r.getByRole('button', { name: 'Next' })).toHaveFocus();

      await expect.element(getListbox(r)).not.toBeVisible();
      await expect.element(getInput(r)).toHaveAttribute('aria-expanded', 'false');
    });

    it('completes the typed text with the first matching option, its rest selected, and typing goes over the rest', async () => {
      const onChangeValue = vi.fn();
      const r = render(<ComboboxTest autocomplete='both' onChangeValue={onChangeValue} />);

      await typeInto(r, 'a');
      await expect.element(getInput(r)).toHaveValue('Apple');
      expect([getInput(r).selectionStart, getInput(r).selectionEnd]).toEqual([1, 5]);
      await expect.element(getInput(r)).toHaveAttribute('aria-activedescendant', getOption(r, 'Apple').id);

      await userEvent.keyboard('p');
      await userEvent.keyboard('r');
      await expect.element(getInput(r)).toHaveValue('Apricot');
      expect([getInput(r).selectionStart, getInput(r).selectionEnd]).toEqual([3, 7]);

      await userEvent.keyboard('{Enter}');
      await expect.element(getInput(r)).toHaveValue('Apricot');
      expect(onChangeValue).toHaveBeenLastCalledWith('apricot');
    });

    it('keeps every option the typed text matches while it completes, and writes the label the arrows reach', async () => {
      const r = render(<ComboboxTest autocomplete='both' />);

      await typeInto(r, 'ap');
      await expect.element(getInput(r)).toHaveValue('Apple');
      expect(r.getAllByRole('option').map((option) => option.textContent)).toEqual(['Apple', 'Apricot']);

      await userEvent.keyboard('{ArrowDown}');
      await expect.element(getInput(r)).toHaveValue('Apricot');
      expect([getInput(r).selectionStart, getInput(r).selectionEnd]).toEqual([2, 7]);
      await expect.element(getInput(r)).toHaveAttribute('aria-activedescendant', getOption(r, 'Apricot').id);
      expect(r.getAllByRole('option')).toHaveLength(2);
    });

    it('drives a textarea through asChild: the app opens the list, ArrowDown and Enter pick and leave the text to the app', async () => {
      const onChangeValue = vi.fn();
      const r = render(<CommandsTest onChangeValue={onChangeValue} />);
      const message = r.getByRole('combobox', { name: 'Message' }) as HTMLTextAreaElement;

      await userEvent.click(message);
      await userEvent.keyboard('Hi /');
      await expect.element(getListbox(r)).toBeVisible();
      await expect.element(message).toHaveAttribute('aria-expanded', 'true');

      await userEvent.keyboard('{ArrowDown}');
      await expect.element(message).toHaveAttribute('aria-activedescendant', getOption(r, 'Heading').id);

      await userEvent.keyboard('{Enter}');
      expect(onChangeValue).toHaveBeenCalledExactlyOnceWith('heading');
      await expect.element(getListbox(r)).not.toBeVisible();
      await expect.element(message).toHaveValue('Hi /');

      await userEvent.keyboard(' /');
      await expect.element(getListbox(r)).toBeVisible();
      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(onChangeValue).toHaveBeenLastCalledWith('heading');
      expect(onChangeValue).toHaveBeenCalledTimes(2);
      await expect.element(message).toHaveValue('Hi / /');
    });

    it('closes the list of a textarea on Escape and keeps the text on the next one', async () => {
      const onChangeValue = vi.fn();
      const r = render(<CommandsTest onChangeValue={onChangeValue} />);
      const message = r.getByRole('combobox', { name: 'Message' }) as HTMLTextAreaElement;

      await userEvent.click(message);
      await userEvent.keyboard('Hi /');
      await expect.element(getListbox(r)).toBeVisible();

      await userEvent.keyboard('{Escape}');
      await expect.element(getListbox(r)).not.toBeVisible();

      await userEvent.keyboard('{Escape}');
      await expect.element(message).toHaveValue('Hi /');
      expect(onChangeValue).not.toHaveBeenCalled();
    });

    it('offers every text write as a cancelable beforeinput: completion, Escape and pick', async () => {
      const edits: string[] = [];
      const r = render(<ComboboxTest autocomplete='both' />);
      getInput(r).addEventListener('beforeinput', (event) => {
        if (!event.isTrusted) edits.push(`${event.inputType}:${event.data}:${event.cancelable}`);
      });

      await typeInto(r, 'ap');
      await expect.element(getInput(r)).toHaveValue('Apple');
      await userEvent.keyboard('{Escape}');
      await expect.element(getInput(r)).toHaveValue('Ap');
      await userEvent.keyboard('{Escape}');
      await expect.element(getInput(r)).toHaveValue('');
      await userEvent.keyboard('{ArrowDown}{Enter}');
      await expect.element(getInput(r)).toHaveValue('Apple');

      expect(edits).toEqual([
        'insertReplacementText:Apple:true',
        'insertReplacementText:Apple:true',
        'deleteContentBackward:null:true',
        'deleteContentBackward:null:true',
        'insertReplacementText:Apple:true',
      ]);
    });

    it('keeps the text when the page cancels the write of a pick, and still reports the value and closes the list', async () => {
      const onChangeValue = vi.fn();
      const r = render(<ComboboxTest onChangeValue={onChangeValue} />);
      getInput(r).addEventListener('beforeinput', (event) => {
        if (event.inputType === 'insertReplacementText') event.preventDefault();
      });

      await typeInto(r, 'ap');
      await userEvent.keyboard('{ArrowDown}{Enter}');

      expect(onChangeValue).toHaveBeenCalledExactlyOnceWith('apple');
      await expect.element(getListbox(r)).not.toBeVisible();
      await expect.element(getInput(r)).toHaveValue('ap');
    });

    it('leaves Enter and the arrows to a textarea while the list is closed', async () => {
      const onChangeValue = vi.fn();
      const r = render(<CommandsTest onChangeValue={onChangeValue} />);
      const message = r.getByRole('combobox', { name: 'Message' }) as HTMLTextAreaElement;

      await userEvent.click(message);
      await userEvent.keyboard('one{Enter}two');
      await expect.element(message).toHaveValue('one\ntwo');

      await userEvent.keyboard('{ArrowUp}');
      expect(message.selectionStart).toBeLessThanOrEqual(3);

      await userEvent.keyboard('{ArrowDown}');
      expect(message.selectionStart).toBeGreaterThan(3);
      await expect.element(message).toHaveAttribute('aria-expanded', 'false');
      expect(onChangeValue).not.toHaveBeenCalled();
    });

    it('makes the autoFocus option active when the list shows, so Enter picks it, and keeps the focus in the input', async () => {
      const onChangeValue = vi.fn();
      const r = render(<ComboboxTest focusFirst onChangeValue={onChangeValue} />);

      await typeInto(r, 'ap');
      await expect.element(getInput(r)).toHaveAttribute('aria-activedescendant', getOption(r, 'Apple').id);
      expect(document.activeElement).toBe(getInput(r));
      expect(getOption(r, 'Apple').hasAttribute('autofocus')).toBe(false);

      await userEvent.keyboard('{Enter}');
      expect(onChangeValue).toHaveBeenCalledExactlyOnceWith('apple');
      await expect.element(getInput(r)).toHaveValue('Apple');
    });

    it('keeps the option the user moved to while typing, and marks the new first match once it is filtered out', async () => {
      const r = render(<ComboboxTest focusFirst />);

      await typeInto(r, 'a');
      await expect.element(getInput(r)).toHaveAttribute('aria-activedescendant', getOption(r, 'Apple').id);

      await userEvent.keyboard('{ArrowDown}');
      await expect.element(getInput(r)).toHaveAttribute('aria-activedescendant', getOption(r, 'Apricot').id);

      await userEvent.keyboard('p');
      await expect.element(getInput(r)).toHaveAttribute('aria-activedescendant', getOption(r, 'Apricot').id);

      await userEvent.keyboard('p');
      await expect.element(getInput(r)).toHaveAttribute('aria-activedescendant', getOption(r, 'Apple').id);
    });

    it('opens and closes the list from the trigger and keeps the focus in the input', async () => {
      const r = render(<ComboboxTest />);
      const trigger = r.getByRole('button', { name: 'Show fruits' });

      await userEvent.click(trigger);
      await expect.element(getListbox(r)).toBeVisible();
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(r.getAllByRole('option')).toHaveLength(3);
      expect(document.activeElement).toBe(getInput(r));

      await userEvent.click(trigger);
      await expect.element(getListbox(r)).not.toBeVisible();
      expect(document.activeElement).toBe(getInput(r));
    });
  });

  describe('Edge Cases', () => {
    it('completes past the options of a disabled group and never moves to them', async () => {
      const r = render(
        <Combobox autocomplete='both'>
          <TextField><ComboboxInput aria-label='Fruit' /></TextField>
          <ComboboxListbox aria-label='Fruits'>
            <ListboxGroup aria-label='Apples' disabled>
              <ListboxOption value='apple'>Apple</ListboxOption>
            </ListboxGroup>
            <ListboxOption value='apricot'>Apricot</ListboxOption>
            <ListboxOption value='avocado'>Avocado</ListboxOption>
          </ComboboxListbox>
        </Combobox>
      );

      await typeInto(r, 'a');
      await expect.element(getInput(r)).toHaveValue('Apricot');

      await userEvent.keyboard('{ArrowUp}');
      await expect.element(getInput(r)).toHaveAttribute('aria-activedescendant', getOption(r, 'Apricot').id);
    });

    it('removes the completed rest on Backspace without completing again', async () => {
      const r = render(<ComboboxTest autocomplete='both' />);

      await typeInto(r, 'ap');
      await expect.element(getInput(r)).toHaveValue('Apple');

      await userEvent.keyboard('{Backspace}');
      await expect.element(getInput(r)).toHaveValue('Ap');
      await expect.element(getInput(r)).not.toHaveAttribute('aria-activedescendant');
    });

    it('completes inline without showing the list and accepts the completion on Enter', async () => {
      const onChangeValue = vi.fn();
      const r = render(<ComboboxTest autocomplete='inline' onChangeValue={onChangeValue} />);

      await typeInto(r, 'ap');
      await expect.element(getInput(r)).toHaveValue('Apple');
      await expect.element(getListbox(r)).not.toBeVisible();

      await userEvent.keyboard('{Enter}');
      await expect.element(getInput(r)).toHaveValue('Apple');
      expect(onChangeValue).toHaveBeenLastCalledWith('apple');
    });

    it('keeps the active option on ArrowDown pressed right after typing', async () => {
      const r = render(<ComboboxTest />);

      await userEvent.click(getInput(r));
      await userEvent.keyboard('ap{ArrowDown}');
      await expect.element(getInput(r)).toHaveAttribute('aria-activedescendant', getOption(r, 'Apple').id);
    });

    it('moves the focus out on Tab past a list long enough to scroll', async () => {
      const r = render(<ComboboxTest options={manyFruits} />);

      await typeInto(r, 'a');
      await expect.element(getListbox(r)).toBeVisible();

      await pressTab();
      await expect.element(getListbox(r)).not.toBeVisible();
      expect(document.activeElement).not.toBe(getListbox(r));
    });

    it('returns to the text on ArrowRight at the end of the text without closing, and Space types a space', async () => {
      const r = render(<ComboboxTest />);

      await typeInto(r, 'ap');
      await userEvent.keyboard('{ArrowDown}{ArrowRight}');
      await expect.element(getInput(r)).not.toHaveAttribute('aria-activedescendant');
      await expect.element(getListbox(r)).toBeVisible();

      await userEvent.keyboard(' r');
      await expect.element(getInput(r)).toHaveValue('ap r');
    });

    it('hides the list while no option matches and shows it again when one does', async () => {
      const r = render(<ComboboxTest />);

      await typeInto(r, 'x');
      await expect.element(getListbox(r)).not.toBeVisible();
      await expect.element(getInput(r)).toHaveAttribute('aria-expanded', 'false');

      await userEvent.keyboard('{Backspace}');
      await expect.element(getListbox(r)).toBeVisible();
    });

    it('leaves Escape to the dialog around a list the parent keeps open', async () => {
      const r = render(
        <Dialog defaultOpen>
          <DialogContent aria-label='Search' data-testid='dialog'>
            <ComboboxTest open />
          </DialogContent>
        </Dialog>
      );

      await typeInto(r, 'ap');
      await expect.element(getListbox(r)).toBeVisible();

      await userEvent.keyboard('{Escape}');
      await expect.element(r.getByTestId('dialog')).not.toHaveAttribute('data-status', 'open');
    });

    it('closes only the list on the first Escape inside a dialog', async () => {
      const r = render(
        <Dialog defaultOpen>
          <DialogContent aria-label='Search' data-testid='dialog'>
            <ComboboxTest />
          </DialogContent>
        </Dialog>
      );

      await typeInto(r, 'ap');
      await expect.element(getListbox(r)).toBeVisible();

      await userEvent.keyboard('{Escape}');
      await expect.element(getListbox(r)).not.toBeVisible();
      await expect.element(r.getByTestId('dialog')).toHaveAttribute('data-status', 'open');
    });

    it('lets Enter submit the form when no option is active', async () => {
      const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
      const r = render(<form onSubmit={onSubmit}><ComboboxTest /></form>);

      await typeInto(r, 'b');
      await userEvent.keyboard('{Enter}');
      expect(onSubmit).toHaveBeenCalledOnce();

      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(onSubmit).toHaveBeenCalledOnce();
    });
  });

  describe('Accessibility', () => {
    it('renders the own disabled and selected state of an option in the first commit and on the server', async () => {
      const element = (
        <Combobox defaultValue='banana'>
          <ComboboxInput aria-label='Fruit' />
          <ComboboxListbox aria-label='Fruits'>
            <ListboxOption data-testid='apple' value='apple' disabled>Apple</ListboxOption>
            <ListboxOption data-testid='banana' value='banana'>Banana</ListboxOption>
          </ComboboxListbox>
        </Combobox>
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
        expect(attribute('apple', 'aria-disabled')).toBe('true');
        expect(attribute('banana', 'aria-selected')).toBe('true');
      }
      expect(changed).toEqual([]);
    });

    it('connects the input to the list', async () => {
      const r = render(<ComboboxTest />);

      await expect.element(getInput(r)).toHaveAttribute('aria-autocomplete', 'list');
      await expect.element(getInput(r)).toHaveAttribute('aria-controls', getListbox(r).id);
    });
  });
});
