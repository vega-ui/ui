'use client';

import { FC } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { comboboxWidget, INPUT } from '@vega-ui/widgets/combobox';
import { useOutput } from '../../../internals/widget';
import { TextFieldInput, TextFieldInputProps } from '../../../TextField';
import { useComboboxInternalContext } from '../../contexts';
import { Slot } from '../../../Slot';

export interface ComboboxInputProps extends TextFieldInputProps {
  /**
   * Renders the child element, such as a `<textarea>` or a `TextArea`, as the input of the
   * combobox, with its role, ARIA attributes and keys. In a textarea the arrows move the
   * caret while the list is closed and `Enter` picks only an active option.
   */
  asChild?: boolean
}

/**
 * The text input of a Combobox, with `role="combobox"`. Put it inside a `TextField`.
 *
 * Its text is a plain input value: leave it uncontrolled or pass `value` and `onChange`.
 * Picking an option writes the option label and fires `input`, so `onChange` receives it.
 * Every write of the text first fires a cancelable `beforeinput`, `insertReplacementText` or
 * `deleteContentBackward`, like a spelling correction: `preventDefault()` keeps the text.
 */
export const ComboboxInput: FC<ComboboxInputProps> = ({ ref, asChild, children, ...props }) => {
  const { handle } = useComboboxInternalContext()
  const attrs = useOutput(handle, comboboxWidget.output.input)
  const mergedRef = useMergeRefs([handle.part(INPUT), ref])

  if (asChild) return <Slot ref={mergedRef} {...handle.merge(attrs, props)}>{children}</Slot>

  return <TextFieldInput ref={mergedRef} {...handle.merge(attrs, props)} />
}
