'use client';
import { selectedOptionPart } from '@vega-ui/widgets/select';
import { useSelectInternalContext } from '../../contexts';
import { useOutput } from '../../../internals/widget';
import { ListboxOption, ListboxOptionProps } from '../../../Listbox';
import { SelectOptionPortal } from '../SelectOptionPortal';

export type SelectOptionProps<Value> = Omit<ListboxOptionProps<Value>, 'autoFocus'>

/** The SelectOption component represents a single selectable item within a Select dropdown, supporting optional selection state, custom content, and ARIA roles for accessibility compliance */
export const SelectOption = <Value extends string | number>({ children, ...props }: SelectOptionProps<Value>) => {
  const { handle } = useSelectInternalContext()
  const { selected } = useOutput(handle, selectedOptionPart, String(props.value), props.value)

  return (
    <>
      <ListboxOption {...props}>{children}</ListboxOption>
      {selected === true ? <SelectOptionPortal>{children}</SelectOptionPortal> : null}
    </>
  )
}
