import { ComponentProps, FC, FormEvent, Profiler, PropsWithChildren, ReactNode, StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { cleanup, fireEvent, render, type RenderResult } from '@testing-library/react';
import { server, userEvent } from 'vitest/browser';

import { Select, SelectProps } from '../Select';
import { ChevronDownIcon } from '@vega-ui/icons';
import {
  SelectCombobox,
  SelectHiddenSelect,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
} from '../components';
import { useSelectContext } from '../contexts';
import { countRenders } from '../../__tests__/performance';
import { ListboxGroup } from '../../Listbox';

afterEach(cleanup);

const FORM_TESTID = 'form';
const SUBMIT_TESTID = 'submit';

const TESTID_ROOT = 'select';
const TESTID_COMBOBOX = 'combobox';
const TESTID_LISTBOX = 'listbox';
const TESTID_HIDDEN_SELECT = 'hidden-select';
const TESTID_VALUE = 'value';

const NAME = 'city';

const VALUE_MOSCOW = 'moscow';
const VALUE_SPB = 'saint-petersburg';
const VALUE_NSK = 'novosibirsk';

const LABEL_MOSCOW = 'Moscow';
const LABEL_SPB = 'Saint Petersburg';
const LABEL_NSK = 'Novosibirsk';

const PLACEHOLDER = 'Choose a city';

const SelectTest: FC<ComponentProps<typeof Select>> = (props) => {
  return (
    <Select data-testid={TESTID_ROOT} {...props}>
      <SelectHiddenSelect data-testid={TESTID_HIDDEN_SELECT} name={NAME} />
      <SelectCombobox data-testid={TESTID_COMBOBOX}>
        <SelectValue data-testid={TESTID_VALUE} placeholder={PLACEHOLDER} />
        <SelectIcon><ChevronDownIcon /></SelectIcon>
      </SelectCombobox>
      
      <SelectListbox data-testid={TESTID_LISTBOX}>
        <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
        <SelectOption value={VALUE_SPB}>{LABEL_SPB}</SelectOption>
        <SelectOption value={VALUE_NSK}>{LABEL_NSK}</SelectOption>
      </SelectListbox>
    </Select>
  );
};

const MultipleTest: FC<SelectProps<string, true> & { required?: boolean; summary?: ReactNode }> = ({ required, summary, ...props }) => (
  <Select data-testid={TESTID_ROOT} multiple {...props}>
    <SelectHiddenSelect data-testid={TESTID_HIDDEN_SELECT} name={NAME} required={required} />
    <SelectCombobox data-testid={TESTID_COMBOBOX} aria-label='Cities'>
      <SelectValue data-testid={TESTID_VALUE} placeholder={PLACEHOLDER}>{summary}</SelectValue>
    </SelectCombobox>
    <SelectListbox data-testid={TESTID_LISTBOX}>
      <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
      <SelectOption value={VALUE_SPB}>{LABEL_SPB}</SelectOption>
      <SelectOption value={VALUE_NSK}>{LABEL_NSK}</SelectOption>
    </SelectListbox>
  </Select>
);

const FormTest: FC<PropsWithChildren<{ onSubmit: (data: Record<string, string>) => void }>> = ({ onSubmit, children }) => {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const fd = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    fd.forEach((v, k) => {
      data[k] = String(v);
    });
    
    onSubmit(data);
  };
  
  return (
    <form data-testid={FORM_TESTID} onSubmit={handleSubmit}>
      {children}
      <button data-testid={SUBMIT_TESTID} type='submit'>
        Submit
      </button>
    </form>
  );
};

const getCombobox = (r: RenderResult) => r.getByTestId(TESTID_COMBOBOX) as HTMLButtonElement;
const getListbox = (r: RenderResult) => r.getByTestId(TESTID_LISTBOX) as HTMLDivElement;
const getHiddenSelect = (r: RenderResult) => r.getByTestId(TESTID_HIDDEN_SELECT) as HTMLSelectElement;
const getValue = (r: RenderResult) => r.getByTestId(TESTID_VALUE)
const getSubmit = (r: RenderResult) => r.getByTestId(SUBMIT_TESTID)
const getOptionByName = (r: RenderResult, name: string) => r.getByRole('option', { name }) as HTMLDivElement;

const queryOptionByName = (r: RenderResult, name: string) =>
  r.queryByRole('option', { name }) as HTMLDivElement | null;

const toBeActive = async (r: RenderResult, name: string) => {
  await expect.element(getCombobox(r)).toHaveFocus();
  await expect.poll(() => getCombobox(r).getAttribute('aria-activedescendant')).toBe(getOptionByName(r, name).id);
};

const toBeOpened = async (r: RenderResult) => {
  await expect.poll(() => getListbox(r).matches(':popover-open')).toBe(true);
};

const toBeClosed = async (r: RenderResult) => {
  await expect.poll(() => getListbox(r).matches(':popover-open')).toBe(false);
};

const openByClick = async (r: RenderResult) => {
  await userEvent.click(getCombobox(r));
  await toBeOpened(r);
};

describe('Select', () => {
  describe('Critical User Paths', () => {
    describe('listbox', () => {
      describe('open/close', () => {
        describe('uncontrolled', () => {
          describe('defaultOpen=false', () => {
            let r: RenderResult;
            
            beforeEach(() => {
              r = render(<SelectTest defaultOpen={false} onChangeOpen={vi.fn()} onChangeValue={vi.fn()} />);
            });
            
            it('closes on outside click when opened', async () => {
              await userEvent.click(getCombobox(r));
              await toBeOpened(r);
              
              await userEvent.click(document.body);
              await toBeClosed(r);
            });
          });
        })
        
        describe('controlled', () => {
          describe('open=false', () => {
            let r: RenderResult;
            const onChangeOpen = vi.fn();
            
            beforeEach(() => {
              onChangeOpen.mockReset();
              r = render(<SelectTest open={false} onChangeOpen={onChangeOpen} onChangeValue={vi.fn()} />);
            });
            
            it('click requests open via onChangeOpen(true)', async () => {
              await userEvent.click(getCombobox(r));
              expect(onChangeOpen).toHaveBeenCalledWith(true);
            });
            
          });
          
          describe('open=true', () => {
            let r: RenderResult;
            const onChangeOpen = vi.fn();
            
            beforeEach(() => {
              r = render(<SelectTest open onChangeOpen={onChangeOpen} onChangeValue={vi.fn()} />)
            })
            
            it('Escape requests close via onChangeOpen(false)', async () => {
              r.rerender(<SelectTest open onChangeOpen={onChangeOpen} onChangeValue={vi.fn()} />)
              await userEvent.keyboard('{Escape}');
              expect(onChangeOpen).toHaveBeenCalledWith(false);
            });
          })
        })
      })
      
      describe('selection', () => {
        describe('uncontrolled', () => {
          let r: RenderResult;
          
          beforeEach(() => {
            r = render(<SelectTest defaultValue='' onChangeOpen={vi.fn()} onChangeValue={vi.fn()} />);
          });
          
          it('selects option by click: calls onChangeValue and closes', async () => {
            const onChangeValue = vi.fn();
            r.rerender(<SelectTest defaultValue='' onChangeOpen={vi.fn()} onChangeValue={onChangeValue} />);
            
            await openByClick(r);
            await userEvent.click(getOptionByName(r, LABEL_SPB));
            
            expect(onChangeValue).toHaveBeenCalledWith(VALUE_SPB);
            await toBeClosed(r);
          });
          
          it('switches value when selecting another option', async () => {
            await openByClick(r);
            await userEvent.click(getOptionByName(r, LABEL_MOSCOW));
            await toBeClosed(r);
            
            expect(getHiddenSelect(r).value).toBe(VALUE_MOSCOW);
            
            await openByClick(r);
            await userEvent.click(getOptionByName(r, LABEL_SPB));
            await toBeClosed(r);
            
            expect(getHiddenSelect(r).value).toBe(VALUE_SPB);
          });
        });
        
        describe('controlled', () => {
          let r: RenderResult;
          
          beforeEach(() => {
            r = render(<SelectTest value={VALUE_MOSCOW} onChangeOpen={vi.fn()} onChangeValue={vi.fn()} />);
          });
          
          it('reflects external value update into hidden native select', async () => {
            r.rerender(<SelectTest value={VALUE_SPB} onChangeOpen={vi.fn()} onChangeValue={vi.fn()} />);
            expect(getHiddenSelect(r).value).toBe(VALUE_SPB);
          });
        });
      })
    })
    
    describe('native events', () => {
      const listen = (select: HTMLSelectElement, log: string[]) => {
        for (const type of ['input', 'change']) select.addEventListener(type, (event) => log.push(`${type}:${select.value}:${event.bubbles}`));
      };

      it('fires input and then change on the hidden select once after onChangeValue when the user picks, with the new value, reaching onChange of the root and the form', async () => {
        const log: string[] = [];
        const r = render(
          <form data-testid={FORM_TESTID} onChange={(event) => log.push(`form:${(event.target as HTMLSelectElement).value}`)}>
            <SelectTest
              defaultValue={VALUE_MOSCOW}
              onChangeValue={(value) => log.push(`value:${value}`)}
              onChange={(event) => log.push(`root:${(event.target as HTMLSelectElement).value}`)}
            />
          </form>
        );
        listen(getHiddenSelect(r), log);

        await openByClick(r);
        await userEvent.click(getOptionByName(r, LABEL_SPB));
        await toBeClosed(r);

        expect(log).toEqual([`value:${VALUE_SPB}`, `input:${VALUE_SPB}:true`, `change:${VALUE_SPB}:true`, `root:${VALUE_SPB}`, `form:${VALUE_SPB}`]);
        expect(new FormData(r.getByTestId(FORM_TESTID) as HTMLFormElement).get(NAME)).toBe(VALUE_SPB);
      });

      it('fires no events when the parent, a form reset or the context changes the value, like a script', async () => {
        const log: string[] = [];
        const Pick = () => {
          const { changeValue } = useSelectContext();
          return <button type='button' onClick={() => changeValue(VALUE_NSK)}>Pick</button>;
        };
        const EventsTest: FC<ComponentProps<typeof Select>> = (props) => (
          <form data-testid={FORM_TESTID}>
            <Select {...props}>
              <SelectHiddenSelect data-testid={TESTID_HIDDEN_SELECT} name={NAME} />
              <SelectCombobox data-testid={TESTID_COMBOBOX} aria-label='City'><SelectValue /></SelectCombobox>
              <Pick />
              <SelectListbox data-testid={TESTID_LISTBOX}>
                <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
                <SelectOption value={VALUE_SPB}>{LABEL_SPB}</SelectOption>
                <SelectOption value={VALUE_NSK}>{LABEL_NSK}</SelectOption>
              </SelectListbox>
            </Select>
          </form>
        );
        const r = render(<EventsTest defaultValue={VALUE_MOSCOW} />);
        listen(getHiddenSelect(r), log);

        await userEvent.click(r.getByRole('button', { name: 'Pick' }));
        await expect.poll(() => getHiddenSelect(r).value).toBe(VALUE_NSK);

        (r.getByTestId(FORM_TESTID) as HTMLFormElement).reset();
        await expect.poll(() => getHiddenSelect(r).value).toBe(VALUE_MOSCOW);

        cleanup();
        const controlled = render(<EventsTest value={VALUE_MOSCOW} />);
        listen(getHiddenSelect(controlled), log);
        controlled.rerender(<EventsTest value={VALUE_SPB} />);
        await expect.poll(() => getHiddenSelect(controlled).value).toBe(VALUE_SPB);

        expect(log).toEqual([]);
      });

      it('follows a value the browser fills into the hidden select, as autofill does, matching the labels it mirrors and calling onChangeValue once', async () => {
        const onChangeValue = vi.fn();
        const r = render(<SelectTest onChangeValue={onChangeValue} />);
        const hidden = getHiddenSelect(r);
        await expect.poll(() => Array.from(hidden.options, (option) => option.text)).toEqual(['', LABEL_MOSCOW, LABEL_SPB, LABEL_NSK]);

        hidden.value = VALUE_NSK;
        hidden.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        hidden.dispatchEvent(new Event('change', { bubbles: true }));

        await expect.element(getValue(r)).toHaveTextContent(LABEL_NSK);
        expect(onChangeValue).toHaveBeenCalledExactlyOnceWith(VALUE_NSK);
        expect(hidden.value).toBe(VALUE_NSK);
      });

      it('fires the events for a parent that keeps its value and then returns the hidden select to it, like a controlled native select', async () => {
        const log: string[] = [];
        const r = render(<SelectTest value={VALUE_MOSCOW} onChangeValue={vi.fn()} />);
        listen(getHiddenSelect(r), log);

        await openByClick(r);
        await userEvent.click(getOptionByName(r, LABEL_SPB));
        await toBeClosed(r);

        expect(log).toEqual([`input:${VALUE_SPB}:true`, `change:${VALUE_SPB}:true`]);
        expect(getHiddenSelect(r).value).toBe(VALUE_MOSCOW);
      });
    });

    describe('multiple', () => {
      const selectedOf = (r: RenderResult) => Array.from(getHiddenSelect(r).selectedOptions, (option) => option.value);

      it('toggles options with the pointer and Space, staying open, and closes on Escape and Tab without toggling', async () => {
        const changes: string[][] = [];
        const r = render(<><MultipleTest onChangeValue={(value) => changes.push(value)} /><button tabIndex={0}>after</button></>);

        await openByClick(r);
        await expect.element(getListbox(r)).toHaveAttribute('aria-multiselectable', 'true');
        await userEvent.click(getOptionByName(r, LABEL_MOSCOW));
        await userEvent.click(getOptionByName(r, LABEL_NSK));
        await toBeActive(r, LABEL_NSK);
        await userEvent.keyboard('{ArrowUp} ');
        await toBeOpened(r);

        expect(changes).toEqual([[VALUE_MOSCOW], [VALUE_MOSCOW, VALUE_NSK], [VALUE_MOSCOW, VALUE_NSK, VALUE_SPB]]);
        await expect.element(getOptionByName(r, LABEL_SPB)).toHaveAttribute('aria-selected', 'true');

        await userEvent.keyboard('{Escape}');
        await toBeClosed(r);
        await userEvent.keyboard('{ArrowDown}');
        await toBeActive(r, LABEL_MOSCOW);
        await userEvent.keyboard('{Tab}');
        await toBeClosed(r);
        await expect.element(r.getByRole('button', { name: 'after' })).toHaveFocus();

        expect(changes).toHaveLength(3);
        expect(selectedOf(r)).toEqual([VALUE_MOSCOW, VALUE_SPB, VALUE_NSK]);
      });

      it('submits every selected value, is invalid while required and empty, and restores the default value on a form reset', async () => {
        const r = render(
          <form data-testid={FORM_TESTID}>
            <MultipleTest required defaultValue={[VALUE_SPB]} />
          </form>
        );
        const form = () => r.getByTestId(FORM_TESTID) as HTMLFormElement;

        await openByClick(r);
        await userEvent.click(getOptionByName(r, LABEL_NSK));
        await expect.poll(() => new FormData(form()).getAll(NAME)).toEqual([VALUE_SPB, VALUE_NSK]);
        expect(getHiddenSelect(r).validity.valueMissing).toBe(false);

        await userEvent.click(getOptionByName(r, LABEL_SPB));
        await userEvent.click(getOptionByName(r, LABEL_NSK));
        await expect.poll(() => new FormData(form()).getAll(NAME)).toEqual([]);
        expect(getHiddenSelect(r).validity.valueMissing).toBe(true);

        form().reset();
        await expect.element(getOptionByName(r, LABEL_SPB)).toHaveAttribute('aria-selected', 'true');
        await expect.poll(() => new FormData(form()).getAll(NAME)).toEqual([VALUE_SPB]);
      });

      it('fires onChangeValue and then one input and change pair per toggle, per Shift step and for Mod+A', async () => {
        const log: string[] = [];
        const r = render(
          <form onChange={() => log.push('form')}>
            <MultipleTest onChangeValue={(value) => log.push(`value:${value}`)} />
          </form>
        );
        for (const type of ['input', 'change']) getHiddenSelect(r).addEventListener(type, () => log.push(`${type}:${selectedOf(r)}`));

        await openByClick(r);
        await userEvent.keyboard(' ');
        await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
        await userEvent.keyboard('{Control>}a{/Control}');

        const all = [VALUE_MOSCOW, VALUE_SPB, VALUE_NSK].join(',');
        expect(log).toEqual([
          `value:${VALUE_MOSCOW}`, `input:${VALUE_MOSCOW}`, `change:${VALUE_MOSCOW}`, 'form',
          `value:${VALUE_MOSCOW},${VALUE_SPB}`, `input:${VALUE_MOSCOW},${VALUE_SPB}`, `change:${VALUE_MOSCOW},${VALUE_SPB}`, 'form',
          `value:${all}`, `input:${all}`, `change:${all}`, 'form',
        ]);
      });

      it('shows the summary the user passes to SelectValue once something is selected, and the placeholder before', async () => {
        const Summary = () => {
          const { value } = useSelectContext();
          return <>{`${Array.isArray(value) ? value.length : 0} selected`}</>;
        };
        const r = render(<MultipleTest summary={<Summary />} />);

        await expect.element(getValue(r)).toHaveTextContent(PLACEHOLDER);

        await openByClick(r);
        await userEvent.click(getOptionByName(r, LABEL_MOSCOW));
        await userEvent.click(getOptionByName(r, LABEL_NSK));

        await expect.element(getValue(r)).toHaveTextContent('2 selected');
      });
    });

    describe('disabled', () => {
      let r: RenderResult;
      
      beforeEach(() => {
        r = render(<SelectTest disabled defaultValue='' onChangeOpen={vi.fn()} onChangeValue={vi.fn()} />);
      });
      
      it('renders combobox as disabled button', async () => {
        await expect.element(getCombobox(r)).toBeDisabled();
      });
      
    });
    
    describe('readOnly', () => {
      let r: RenderResult;
      
      beforeEach(() => {
        r = render(<SelectTest readOnly defaultValue='' onChangeOpen={vi.fn()} onChangeValue={vi.fn()} />);
      });
      
      it('keeps combobox enabled but exposes aria-readonly=true', async () => {
        await expect.element(getCombobox(r)).not.toBeDisabled();
        await expect.element(getCombobox(r)).toHaveAttribute('aria-readonly', 'true');
      });
      
      it('does not render options as interactive content after interaction attempts', async () => {
        fireEvent.click(getCombobox(r));
        expect(queryOptionByName(r, LABEL_MOSCOW)).toBeNull();
      });
    });
  });
  
  describe('Edge Cases', () => {
    it('skips and never picks the options of a disabled group', async () => {
      const onChangeValue = vi.fn();
      const r = render(
        <Select onChangeValue={onChangeValue}>
          <SelectCombobox data-testid={TESTID_COMBOBOX} aria-label='City'><SelectValue /></SelectCombobox>
          <SelectListbox data-testid={TESTID_LISTBOX}>
            <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
            <ListboxGroup aria-label='North' disabled>
              <SelectOption value={VALUE_SPB}>{LABEL_SPB}</SelectOption>
            </ListboxGroup>
            <SelectOption value={VALUE_NSK}>{LABEL_NSK}</SelectOption>
          </SelectListbox>
        </Select>
      );

      await openByClick(r);
      await userEvent.click(getOptionByName(r, LABEL_SPB), { force: true });
      expect(onChangeValue).not.toHaveBeenCalled();

      await userEvent.keyboard('{Home}{ArrowDown}');
      await toBeActive(r, LABEL_NSK);
    });

    it('shows the label of a picked option with an empty value instead of the placeholder, like a native select', async () => {
      const r = render(
        <Select defaultValue=''>
          <SelectCombobox data-testid={TESTID_COMBOBOX}>
            <SelectValue data-testid={TESTID_VALUE} placeholder={PLACEHOLDER} />
          </SelectCombobox>
          <SelectListbox data-testid={TESTID_LISTBOX}>
            <SelectOption value=''>None</SelectOption>
            <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
          </SelectListbox>
        </Select>,
      );

      await expect.element(getValue(r)).toHaveTextContent(/^None$/);
      await expect.element(getValue(r)).not.toHaveAttribute('data-placeholder');
    });

    it('clears the value from a part of the user through the context and leaves it to a controlling parent', async () => {
      const onChangeValue = vi.fn();
      const Clear = () => {
        const { value, changeValue } = useSelectContext();
        return <button onClick={() => changeValue(null)}>{`Clear ${value}`}</button>;
      };
      const ClearableSelect: FC<ComponentProps<typeof Select>> = (props) => (
        <Select {...props} onChangeValue={onChangeValue}>
          <SelectCombobox data-testid={TESTID_COMBOBOX}>
            <SelectValue data-testid={TESTID_VALUE} placeholder={PLACEHOLDER} />
          </SelectCombobox>
          <Clear />
          <SelectListbox data-testid={TESTID_LISTBOX}>
            <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
          </SelectListbox>
        </Select>
      );
      const r = render(<ClearableSelect defaultValue={VALUE_MOSCOW} />);

      await userEvent.click(r.getByRole('button', { name: `Clear ${VALUE_MOSCOW}` }));

      await expect.element(getValue(r)).toHaveTextContent(PLACEHOLDER);
      expect(onChangeValue).toHaveBeenCalledExactlyOnceWith(null);

      r.rerender(<ClearableSelect value={VALUE_MOSCOW} />);
      await userEvent.click(r.getByRole('button', { name: `Clear ${VALUE_MOSCOW}` }));

      expect(onChangeValue).toHaveBeenLastCalledWith(null);
      await expect.element(getValue(r)).toHaveTextContent(LABEL_MOSCOW);
    });

    it('hides a closing list at once where the browser cannot keep it in the top layer for the fade', async () => {
      document.documentElement.dataset.motion = '';
      onTestFinished(() => {
        delete document.documentElement.dataset.motion;
      });
      const r = render(<SelectTest />);
      await userEvent.click(getCombobox(r));
      await toBeOpened(r);

      await userEvent.keyboard('{Escape}');
      await toBeClosed(r);

      expect(getComputedStyle(getListbox(r)).visibility === 'visible').toBe(CSS.supports('overlay', 'auto'));
    });

    it('lets a form field in the list take the focus and closes when the focus leaves it', async () => {
      const r = render(
        <>
          <Select>
            <SelectCombobox data-testid={TESTID_COMBOBOX}><SelectValue /></SelectCombobox>
            <SelectListbox>
              <input data-testid='search' />
              <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
            </SelectListbox>
          </Select>
          <button type='button' data-testid='after' />
        </>
      );
      const combobox = r.getByTestId(TESTID_COMBOBOX);
      const search = r.getByTestId('search');

      await userEvent.click(combobox);
      await expect.poll(() => getComputedStyle(search).visibility).toBe('visible');
      await userEvent.click(search);

      expect(document.activeElement).toBe(search);
      expect(combobox.getAttribute('aria-expanded')).toBe('true');

      r.getByTestId('after').focus();

      await expect.poll(() => combobox.getAttribute('aria-expanded')).toBe('false');
    });

    it('stays closed on an arrow with Meta or Ctrl', () => {
      const r = render(<SelectTest />);
      const combobox = r.getByTestId(TESTID_COMBOBOX);

      fireEvent.keyDown(combobox, { key: 'ArrowDown', metaKey: true });
      fireEvent.keyDown(combobox, { key: 'ArrowDown', ctrlKey: true });

      expect(combobox.getAttribute('aria-expanded')).toBe('false');
    });

    it('clears a controlled value with null', async () => {
      const r = render(<SelectTest value={VALUE_MOSCOW} />);

      await expect.poll(() => r.getByTestId(TESTID_VALUE).textContent).toBe(LABEL_MOSCOW);

      r.rerender(<SelectTest value={null} />);

      await expect.poll(() => r.getByTestId(TESTID_VALUE).textContent).toBe(PLACEHOLDER);
    });

    it('uses label for typeahead and shows the option content in the value', async () => {
      const r = render(
        <Select>
          <SelectCombobox data-testid={TESTID_COMBOBOX}><SelectValue data-testid={TESTID_VALUE} /></SelectCombobox>
          <SelectListbox data-testid={TESTID_LISTBOX}>
            <SelectOption value='a' label='Anna'><b>New</b> Anna</SelectOption>
            <SelectOption value='b' label='Boris'><b>New</b> Boris</SelectOption>
          </SelectListbox>
        </Select>
      );

      getCombobox(r).focus();
      await userEvent.keyboard('b');
      await toBeOpened(r);
      await userEvent.keyboard('{Enter}');

      await toBeClosed(r);
      await expect.element(getValue(r)).toHaveTextContent('New Boris');
    });

    it('keeps the label of the selected option when SelectValue has a ref', async () => {
      const ref = vi.fn();
      const r = render(
        <Select defaultValue={VALUE_MOSCOW}>
          <SelectCombobox><SelectValue data-testid={TESTID_VALUE} ref={ref} /></SelectCombobox>
          <SelectListbox>
            <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
          </SelectListbox>
        </Select>
      );

      await expect.element(getValue(r)).toHaveTextContent(LABEL_MOSCOW);
      expect(ref).toHaveBeenCalledExactlyOnceWith(getValue(r));
    });

    it('activates an option under StrictMode', async () => {
      const r = render(<StrictMode><SelectTest defaultOpen /></StrictMode>);

      await toBeOpened(r);
      await expect.poll(() => getCombobox(r).getAttribute('aria-activedescendant')).toBe(getOptionByName(r, LABEL_MOSCOW).id);
    });

    it('activates an option after the parent rejected opening without one', async () => {
      const r = render(<SelectTest open={false} />);

      getCombobox(r).focus();
      await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
      r.rerender(<SelectTest open />);

      await toBeOpened(r);
      await expect.poll(() => getCombobox(r).getAttribute('aria-activedescendant')).toBe(getOptionByName(r, LABEL_MOSCOW).id);
    });

    it('scrolls to the selected option when opened', async () => {
      const r = render(
        <Select defaultValue={49}>
          <SelectCombobox data-testid={TESTID_COMBOBOX}><SelectValue /></SelectCombobox>
          <SelectListbox data-testid={TESTID_LISTBOX}>
            {Array.from({ length: 50 }, (_, index) => <SelectOption key={index} value={index}>{`Item ${index}`}</SelectOption>)}
          </SelectListbox>
        </Select>,
      );

      await openByClick(r);

      await expect.poll(() => getListbox(r).scrollTop).toBeGreaterThan(0);
    });

    it('handles option values with spaces and same-looking values of different types', async () => {
      const r = render(
        <Select>
          <SelectCombobox data-testid={TESTID_COMBOBOX}><SelectValue /></SelectCombobox>
          <SelectListbox data-testid={TESTID_LISTBOX}>
            <SelectOption value='a b'>Spaced</SelectOption>
            <SelectOption value={1}>Number</SelectOption>
            <SelectOption value='1'>String</SelectOption>
          </SelectListbox>
        </Select>,
      );

      await openByClick(r);
      await toBeActive(r, 'Spaced');
      expect(getOptionByName(r, 'Spaced').id).not.toMatch(/\s/);
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      await toBeActive(r, 'String');
    });

    it('scales the listbox in place, wherever the select is on the page', async () => {
      const r = render(<div style={{ padding: '300px 0 0 100px' }}><SelectTest /></div>);

      await openByClick(r);
      const listbox = getListbox(r);
      listbox.style.transition = 'none';
      const full = listbox.getBoundingClientRect();
      listbox.style.scale = '0.5';
      const scaled = listbox.getBoundingClientRect();

      expect(scaled.left).toBeGreaterThanOrEqual(full.left);
      expect(scaled.top).toBeGreaterThanOrEqual(full.top);
      expect(scaled.right).toBeLessThanOrEqual(full.right);
      expect(scaled.bottom).toBeLessThanOrEqual(full.bottom);
    });

    it('stays open after the press on the combobox is released', async () => {
      const r = render(<SelectTest />);

      await openByClick(r);
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(getListbox(r).matches(':popover-open')).toBe(true);
      await expect.poll(() => getListbox(r).matches(':popover-open')).toBe(true);
    });

    it('closes a controlled list for good on an outside click, as a native popover does', async () => {
      const onChangeOpen = vi.fn();
      const r = render(<SelectTest open onChangeOpen={onChangeOpen} />);

      await toBeOpened(r);
      await userEvent.click(document.body);

      await toBeClosed(r);
      expect(onChangeOpen).toHaveBeenCalledExactlyOnceWith(false);
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(getListbox(r).matches(':popover-open')).toBe(false);
    });

    it('does not loop between two lists their parents keep open', async () => {
      let toggles = 0;
      const countToggle = () => {
        toggles += 1;
      };
      document.addEventListener('toggle', countToggle, true);
      onTestFinished(() => document.removeEventListener('toggle', countToggle, true));

      render(
        <>
          <SelectTest open />
          <SelectTest open />
        </>
      );
      await new Promise((resolve) => setTimeout(resolve, 300));

      expect(toggles).toBeLessThan(5);
    });

    it('stays closed after Escape pressed right after opening', async () => {
      const r = render(<SelectTest />);

      getCombobox(r).focus();
      await userEvent.keyboard('{ArrowDown}{Escape}');

      await toBeClosed(r);
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(getListbox(r).matches(':popover-open')).toBe(false);
      expect(getCombobox(r).getAttribute('aria-expanded')).toBe('false');
    });

    it('submits empty string when nothing selected (defaultValue="")', async () => {
      let submitted: Record<string, string> | null = null;
      
      const r = render(
        <FormTest onSubmit={(d) => (submitted = d)}>
          <SelectTest defaultValue='' onChangeOpen={vi.fn()} onChangeValue={vi.fn()} />
        </FormTest>
      );
      
      await userEvent.click(getSubmit(r));
      
      expect(submitted).toEqual({
        [NAME]: '',
      });
    });
    
    it('submits defaultValue when user did not interact', async () => {
      let submitted: Record<string, string> | null = null;
      
      const r = render(
        <FormTest onSubmit={(d) => (submitted = d)}>
          <SelectTest defaultValue={VALUE_MOSCOW} onChangeOpen={vi.fn()} onChangeValue={vi.fn()} />
        </FormTest>
      );
      
      await userEvent.click(getSubmit(r));
      
      expect(submitted).toEqual({
        [NAME]: VALUE_MOSCOW,
      });
    });
    
    it('controlled value: submits controlled value even if user attempted to select another option', async () => {
      let submitted: Record<string, string> | null = null;
      
      const r = render(
        <FormTest onSubmit={(d) => (submitted = d)}>
          <SelectTest value={VALUE_MOSCOW} defaultValue='' onChangeOpen={vi.fn()} onChangeValue={vi.fn()} />
        </FormTest>
      );
      
      await userEvent.click(getCombobox(r));
      await userEvent.click(r.getByRole('option', { name: LABEL_SPB }));
      await userEvent.click(getSubmit(r));
      
      expect(getHiddenSelect(r).value).toBe(VALUE_MOSCOW);
      expect(submitted).toEqual({
        [NAME]: VALUE_MOSCOW,
      });
    });
    
    it('disabled: does not submit value via form', async () => {
      let submitted: Record<string, string> | null = null;
      
      const r = render(
        <FormTest onSubmit={(d) => (submitted = d)}>
          <SelectTest
            disabled
            defaultValue={VALUE_MOSCOW}
            onChangeOpen={vi.fn()}
            onChangeValue={vi.fn()}
          />
        </FormTest>
      );
      
      await userEvent.click(getSubmit(r));
      
      expect(submitted).toEqual({});
    });
    
    it('submits the option selected by keyboard', async () => {
      let submitted: Record<string, string> | null = null;

      const r = render(
        <FormTest onSubmit={(d) => (submitted = d)}>
          <SelectTest defaultValue='' />
        </FormTest>
      );

      getCombobox(r).focus();
      await userEvent.keyboard('{ArrowDown}');
      await toBeOpened(r);
      await userEvent.keyboard('{End}{Enter}');
      await toBeClosed(r);
      await userEvent.click(getSubmit(r));

      expect(submitted).toEqual({ [NAME]: VALUE_NSK });
    });

    it('is invalid while required and empty', async () => {
      const onSubmit = vi.fn();

      const r = render(
        <FormTest onSubmit={onSubmit}>
          <Select>
            <SelectHiddenSelect data-testid={TESTID_HIDDEN_SELECT} name={NAME} required />
            <SelectCombobox data-testid={TESTID_COMBOBOX} aria-label='City'><SelectValue /></SelectCombobox>
            <SelectListbox data-testid={TESTID_LISTBOX}>
              <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
            </SelectListbox>
          </Select>
        </FormTest>
      );

      expect((r.getByTestId(FORM_TESTID) as HTMLFormElement).checkValidity()).toBe(false);
      expect(getHiddenSelect(r).validity.valueMissing).toBe(true);
    });

    it('submits a required select once an option is chosen', async () => {
      const onSubmit = vi.fn();

      const r = render(
        <FormTest onSubmit={onSubmit}>
          <Select>
            <SelectHiddenSelect data-testid={TESTID_HIDDEN_SELECT} name={NAME} required />
            <SelectCombobox data-testid={TESTID_COMBOBOX} aria-label='City'><SelectValue /></SelectCombobox>
            <SelectListbox data-testid={TESTID_LISTBOX}>
              <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
            </SelectListbox>
          </Select>
        </FormTest>
      );

      await openByClick(r);
      await userEvent.click(getOptionByName(r, LABEL_MOSCOW));
      await userEvent.click(getSubmit(r));

      expect(onSubmit).toHaveBeenCalledWith({ [NAME]: VALUE_MOSCOW });
    });

    it.skipIf(server.browser === 'firefox')('moves the focus to the combobox when an invalid submit reports the required select', async () => {
      const r = render(
        <FormTest onSubmit={vi.fn()}>
          <Select>
            <SelectHiddenSelect data-testid={TESTID_HIDDEN_SELECT} name={NAME} required />
            <SelectCombobox data-testid={TESTID_COMBOBOX} aria-label='City'><SelectValue /></SelectCombobox>
            <SelectListbox data-testid={TESTID_LISTBOX}>
              <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
            </SelectListbox>
          </Select>
        </FormTest>
      );

      await userEvent.click(getSubmit(r));
      await expect.poll(() => [document.body, getSubmit(r)].includes(document.activeElement as HTMLElement)).toBe(false);
      const focused = document.activeElement;

      await openByClick(r);
      await userEvent.click(getOptionByName(r, LABEL_MOSCOW));
      await userEvent.click(getSubmit(r));

      expect(focused).toBe(getCombobox(r));
    });

    it('restores the default value in the combobox on form reset', async () => {
      const r = render(
        <FormTest onSubmit={vi.fn()}>
          <SelectTest defaultValue={VALUE_MOSCOW} />
        </FormTest>
      );

      await openByClick(r);
      await userEvent.click(getOptionByName(r, LABEL_SPB));
      await expect.element(getValue(r)).toHaveTextContent(LABEL_SPB);

      (r.getByTestId(FORM_TESTID) as HTMLFormElement).reset();

      await expect.poll(() => getValue(r).textContent).toBe(LABEL_MOSCOW);
      expect(getHiddenSelect(r).value).toBe(VALUE_MOSCOW);
    });

  });
  
  describe('Accessibility', () => {
    describe('aria', () => {
      let r: RenderResult;
      
      beforeEach(() => {
        r = render(<SelectTest defaultValue='' onChangeOpen={vi.fn()} onChangeValue={vi.fn()} />);
      });

      it('combobox exposes the popup state and the list it controls', async () => {
        const combobox = getCombobox(r);

        await expect.element(combobox).toHaveAttribute('aria-haspopup', 'listbox');
        await expect.element(combobox).toHaveAttribute('aria-expanded', 'false');
        await expect.element(combobox).toHaveAttribute('aria-controls', getListbox(r).id);

        await openByClick(r);
        await expect.element(combobox).toHaveAttribute('aria-expanded', 'true');
      });
      
      it('marks only the selected option with aria-selected=true', async () => {
        r.unmount();
        r = render(<SelectTest defaultValue={VALUE_SPB} />);

        await openByClick(r);

        expect(getOptionByName(r, LABEL_SPB).getAttribute('aria-selected')).toBe('true');
        expect(getOptionByName(r, LABEL_MOSCOW).getAttribute('aria-selected')).not.toBe('true');
        expect(getOptionByName(r, LABEL_NSK).getAttribute('aria-selected')).not.toBe('true');
      });

      it('moves by the options that fit in the open list less one with PageDown and PageUp, like a native select with size', async () => {
        r.unmount();
        const names = Array.from({ length: 30 }, (_, index) => `Option ${index}`);
        r = render(
          <Select>
            <SelectCombobox data-testid={TESTID_COMBOBOX}>
              <SelectValue placeholder={PLACEHOLDER} />
            </SelectCombobox>
            <SelectListbox data-testid={TESTID_LISTBOX}>
              {names.map((name) => <SelectOption key={name} value={name}>{name}</SelectOption>)}
            </SelectListbox>
          </Select>
        );

        getCombobox(r).focus();
        await userEvent.keyboard('{ArrowDown}');
        await toBeOpened(r);
        const listbox = getListbox(r);
        const { paddingTop, paddingBottom } = getComputedStyle(listbox);
        const top = listbox.getBoundingClientRect().top + listbox.clientTop + parseFloat(paddingTop);
        const bottom = top + listbox.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
        const fitting = names.filter((name) => {
          const rect = getOptionByName(r, name).getBoundingClientRect();
          return rect.top >= top - 1 && rect.bottom <= bottom + 1;
        }).length;

        await userEvent.keyboard('{Home}');
        await toBeActive(r, names[0]);
        await userEvent.keyboard('{PageDown}');
        await toBeActive(r, names[fitting - 1]);
        await userEvent.keyboard('{PageDown}{PageUp}');
        await toBeActive(r, names[fitting - 1]);
        expect(fitting).toBeGreaterThan(2);
      });

      it('drops aria-activedescendant when closed', async () => {
        getCombobox(r).focus();
        await userEvent.keyboard('{ArrowDown}');
        await toBeActive(r, LABEL_MOSCOW);

        await userEvent.keyboard('{Escape}');
        await toBeClosed(r);

        expect(getCombobox(r).hasAttribute('aria-activedescendant')).toBe(false);
      });

      it('takes the accessible names passed by the user', async () => {
        r.unmount();
        r = render(
          <>
            <span id='city-label'>City</span>
            <Select>
              <SelectCombobox data-testid={TESTID_COMBOBOX} aria-labelledby='city-label'><SelectValue /></SelectCombobox>
              <SelectListbox data-testid={TESTID_LISTBOX} aria-labelledby='city-label'>
                <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
              </SelectListbox>
            </Select>
          </>
        );

        await openByClick(r);

        expect(r.getByRole('combobox', { name: 'City' })).toBe(getCombobox(r));
        expect(r.getByRole('listbox', { name: 'City' })).toBe(getListbox(r));
      });

      it('is labelled by a native label', async () => {
        r.unmount();
        r = render(
          <>
            <label htmlFor='city'>City</label>
            <Select>
              <SelectCombobox id='city' data-testid={TESTID_COMBOBOX}><SelectValue /></SelectCombobox>
              <SelectListbox data-testid={TESTID_LISTBOX}>
                <SelectOption value={VALUE_MOSCOW}>{LABEL_MOSCOW}</SelectOption>
              </SelectListbox>
            </Select>
          </>
        );

        expect(r.getByRole('combobox', { name: 'City' })).toBe(getCombobox(r));
      });
    });
    
    describe('focus', () => {
      it('keeps the focus on the combobox when an option is clicked', async () => {
        const r = render(<SelectTest defaultValue='' />);

        await openByClick(r);
        await userEvent.click(getOptionByName(r, LABEL_SPB));
        await toBeClosed(r);

        await expect.element(getCombobox(r)).toHaveFocus();
      });

    });
    
    describe('keyboard', () => {
      it('Space selects focused option and closes (uncontrolled)', async () => {
        const r = render(<SelectTest defaultValue='' onChangeOpen={vi.fn()} onChangeValue={vi.fn()} />);
        
        getCombobox(r).focus();
        await userEvent.keyboard('{ArrowDown}');
        await toBeOpened(r);
        
        await toBeActive(r, LABEL_MOSCOW);
        
        await userEvent.keyboard(' ');
        await toBeClosed(r);
        
        expect(getHiddenSelect(r).value).toBe(VALUE_MOSCOW);
        await expect.element(getValue(r)).toHaveTextContent(LABEL_MOSCOW);
      });
      
      it('Tab selects the active option, closes and leaves the combobox', async () => {
        const r = render(<><SelectTest defaultValue='' /><button>after</button></>);

        getCombobox(r).focus();
        await userEvent.keyboard('{ArrowDown}');
        await toBeOpened(r);
        await userEvent.keyboard('{ArrowDown}');
        await toBeActive(r, LABEL_SPB);

        await userEvent.keyboard('{Tab}');

        await toBeClosed(r);
        expect(getHiddenSelect(r).value).toBe(VALUE_SPB);
      });

      it.each([
        ['{Enter}', 'Enter'],
        [' ', 'Space'],
      ])('%s opens a closed list on the first option without selecting it (%s)', async (key) => {
        const onChangeValue = vi.fn();
        const r = render(<SelectTest defaultValue='' onChangeValue={onChangeValue} />);

        getCombobox(r).focus();
        await userEvent.keyboard(key);

        await toBeOpened(r);
        await toBeActive(r, LABEL_MOSCOW);
        expect(onChangeValue).not.toHaveBeenCalled();
        expect(getHiddenSelect(r).value).toBe('');
      });

      it('Escape closes without changing value', async () => {
        const r = render(<SelectTest defaultValue={VALUE_SPB} onChangeOpen={vi.fn()} onChangeValue={vi.fn()} />);
        
        expect(getHiddenSelect(r).value).toBe(VALUE_SPB);
        
        await openByClick(r);
        await userEvent.keyboard('{ArrowDown}');
        await userEvent.keyboard('{ArrowDown}');
        
        await userEvent.keyboard('{Escape}');
        await toBeClosed(r);
        
        expect(getHiddenSelect(r).value).toBe(VALUE_SPB);
        await expect.element(getValue(r)).toHaveTextContent(LABEL_SPB);
      });
    });
  });
  describe('Performance', () => {
    it('renders no option when an arrow moves the active option', async () => {
      const rendered = new Set<string>();
      const r = render(
        <Select defaultOpen>
          <SelectCombobox data-testid={TESTID_COMBOBOX}><SelectValue /></SelectCombobox>
          <SelectListbox data-testid={TESTID_LISTBOX}>
            {[LABEL_MOSCOW, LABEL_SPB, LABEL_NSK].map((name) => (
              <Profiler key={name} id={name} onRender={(id) => rendered.add(id)}>
                <SelectOption value={name}>{name}</SelectOption>
              </Profiler>
            ))}
          </SelectListbox>
        </Select>,
      );

      getCombobox(r).focus();
      await toBeActive(r, LABEL_MOSCOW);
      rendered.clear();

      await userEvent.keyboard('{ArrowDown}');
      await toBeActive(r, LABEL_SPB);

      expect([...rendered]).toEqual([]);
    });

    it('renders the options once on mount, none on opening and only the left and the picked option on picking', async () => {
      const { onRender, counts, clear } = countRenders();
      const r = render(
        <Select defaultValue={LABEL_MOSCOW}>
          <SelectCombobox data-testid={TESTID_COMBOBOX}><SelectValue /></SelectCombobox>
          <SelectListbox data-testid={TESTID_LISTBOX}>
            {[LABEL_MOSCOW, LABEL_SPB, LABEL_NSK].map((name) => (
              <Profiler key={name} id={name} onRender={onRender}>
                <SelectOption value={name}>{name}</SelectOption>
              </Profiler>
            ))}
          </SelectListbox>
        </Select>,
      );

      await expect.element(getCombobox(r)).toHaveTextContent(LABEL_MOSCOW);
      expect(counts()).toEqual({ [LABEL_MOSCOW]: 2, [LABEL_SPB]: 1, [LABEL_NSK]: 1 });
      clear();

      await userEvent.click(getCombobox(r));
      await toBeOpened(r);
      expect(counts()).toEqual({});

      await userEvent.click(getOptionByName(r, LABEL_SPB));
      await expect.element(getCombobox(r)).toHaveTextContent(LABEL_SPB);
      expect(Object.keys(counts()).sort()).toEqual([LABEL_MOSCOW, LABEL_SPB].sort());
    });
  });
});
