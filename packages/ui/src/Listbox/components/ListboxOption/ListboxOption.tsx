'use client';

import { useCallback, useId } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { Option, OptionProps } from '../../../Option';
import { useListboxGroupContext, useListboxInternalContext } from '../../contexts'
import { optionPart } from '@vega-ui/widgets/listbox';

export interface ListboxOptionProps<Value> extends Omit<OptionProps, 'id' | 'selected' | 'active'> {
  /**
   * The value of this option, passed to the change callback when it is selected.
   */
  value: Value

  /**
   * Plain text of this option, used instead of the text of its content for typeahead and as the text a Combobox writes into its input.
   */
  label?: string

  /**
   * Makes this option the active one when the list shows or gets focus without one, like the
   * `autofocus` element of a dialog: the first enabled option with it wins. In a Combobox it
   * replaces an active option that left the list, never one the user moved to, so `Enter`
   * right after typing picks it. The focus stays in the field.
   */
  autoFocus?: boolean
}

/** A ListboxOption is a single choice of a Listbox, a Select or a Combobox: it registers in the list, which owns selection and keyboard navigation */
export const ListboxOption = <Value extends string | number>({
  value,
  label,
  autoFocus,
  size,
  disabled,
  ref,
  ...props
}: ListboxOptionProps<Value>) => {
  const { handle, size: listSize, disabled: listDisabled, option = optionPart } = useListboxInternalContext()
  const { disabled: groupDisabled } = useListboxGroupContext()
  const key = useId()
  const optionDisabled = disabled || groupDisabled || listDisabled
  const register = useCallback(
    (element: HTMLElement | null) => handle.elements.setItem(key, element, element ? { value, disabled: optionDisabled, label: label ?? element.textContent ?? '', autoFocus } : undefined, option),
    [handle, key, value, optionDisabled, label, autoFocus, option],
  )
  const attrs = handle.instance.render(option, key, { value, disabled: optionDisabled })
  const optionRef = useMergeRefs([register, ref])

  return <Option size={size ?? listSize} disabled={optionDisabled} ref={optionRef} {...handle.merge(attrs, props)} />
}
