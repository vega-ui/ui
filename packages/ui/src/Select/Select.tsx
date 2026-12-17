'use client';

import { HTMLAttributes, Ref, useId, useState } from 'react';
import { csx } from '@vega-ui/utils';
import styles from './style.module.css';
import { useMergeRefs } from '@vega-ui/hooks';
import { useWidget } from '../internals/widget';
import { anchorNameOf } from '../internals/anchor';
import { ListboxEntry, ListboxSelected } from '@vega-ui/widgets/listbox'
import { ListboxProvider } from '../Listbox/contexts';
import { ListboxValue } from '../Listbox';
import { selectWidget } from '@vega-ui/widgets/select';
import { SelectProvider, SelectValueElementProvider } from './contexts';
import { SelectSize, SelectVariant } from './types';

export interface SelectProps<Value extends string | number = string, Multiple extends boolean = false> extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  /**
   * Whether the select is disabled.
   * Prevents interaction and applies a disabled style.
   */
  disabled?: boolean

  /**
   * If true, the select cannot be changed but remains focusable.
   */
  readOnly?: boolean

  /**
   * Visual style variant for the select control.
   */
  variant?: SelectVariant

  /**
   * Visual size of the select control and its options. Without it, the select
   * takes the inherited `--select-*` and `--option-*` values of the field it
   * is in, such as a PhoneField, and the `md` size otherwise.
   */
  size?: SelectSize

  /**
   * Allows selecting several options, like a native `select` with `multiple`.
   * Determines the structure of `value`: an array when true.
   */
  multiple?: Multiple

  /**
   * The currently selected value (controlled).
   * Without `multiple`, `null` clears the selection, while `undefined` makes the select uncontrolled.
   */
  value?: Multiple extends true ? Value[] : Value | null

  /**
   * The default selected value (uncontrolled).
   */
  defaultValue?: NoInfer<Multiple extends true ? Value[] : Value>

  /**
   * Callback fired when the selection changes.
   *
   * @param value - The selected value, shaped by `multiple`
   */
  onChangeValue?(value: ListboxValue<Value, Multiple>): void

  /**
   * Ref to the root element.
   */
  ref?: Ref<HTMLDivElement>

  /**
   * Controls the open state of the Select dropdown.
   *
   * When provided, the Select becomes a controlled component
   * and relies on this value to determine whether the listbox
   * is open or closed.
   */
  open?: boolean

  /**
   * Callback fired when the open state changes.
   *
   * Called with the next open state (`true` or `false`)
   * whenever the Select is opened or closed by user interaction.
   *
   * Useful for synchronizing the Select state with external logic.
   */
  onChangeOpen?(open: boolean): void

  /**
   * Sets the initial open state of the Select when used
   * in uncontrolled mode.
   *
   * Applied only on the first render and ignored afterward.
   */
  defaultOpen?: boolean

  /**
   * Enables moving to an option by typing the start of its label.
   *
   * @default true
   */
  typeahead?: boolean
}

/** A Select is a UI component that provides a dropdown menu of options from which users can choose one, or several with `multiple`. It is commonly used for forms and filtering, offering a list of predefined values in a compact, accessible manner */
export const Select = <Value extends string | number, Multiple extends boolean = false>({
  className,
  multiple,
  disabled = false,
  readOnly = false,
  children,
  variant = 'field',
  size,
  value,
  defaultValue,
  onChangeValue,
  open: openProp,
  defaultOpen,
  typeahead = true,
  onChangeOpen,
  ref,
  ...props
}: SelectProps<Value, Multiple>) => {
  const [valueElement, setValueElement] = useState<HTMLSpanElement | null>(null)
  const handle = useWidget(selectWidget, (items: readonly ListboxEntry[]) => ({
    items,
    mode: multiple ? ('multiple' as const) : ('single' as const),
    disabled,
    readOnly,
    typeahead,
    value,
    defaultValue,
    onChangeValue: onChangeValue as ((value: ListboxSelected) => void) | undefined,
    open: openProp,
    defaultOpen,
    onChangeOpen,
  }))
  const mergedRef = useMergeRefs([handle.root, ref])

  const anchorName = anchorNameOf(useId())

  return (
    <SelectProvider
      handle={handle}
      disabled={disabled}
      readOnly={readOnly}
      setValueElement={setValueElement}
      multiple={multiple ?? false}
      anchorName={anchorName}
    >
      <SelectValueElementProvider valueElement={valueElement}>
        <ListboxProvider handle={handle} disabled={disabled} multiple={multiple ?? false}>
          <div
            data-size={size}
            data-variant={variant}
            className={csx(styles.select, className)}
            ref={mergedRef}
            {...handle.listen({}, props)}
          >
            {children}
          </div>
        </ListboxProvider>
      </SelectValueElementProvider>
    </SelectProvider>
  )
}
