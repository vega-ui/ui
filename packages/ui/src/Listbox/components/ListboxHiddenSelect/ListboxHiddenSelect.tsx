'use client';

import { FC, SelectHTMLAttributes } from 'react';
import { HIDDEN, ListboxItemData, ListboxState, valuesOf } from '@vega-ui/widgets/listbox';
import { useSnapshot } from '../../../internals/widget';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { useListboxInternalContext } from '../../contexts';

export type ListboxHiddenSelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'multiple'>

const readValue = (state: ListboxState) => state.value
const readItems = (state: ListboxState) => state.options.items

/**
 * Hidden native `<select>` for form compatibility.
 *
 * Renders a visually hidden native `select` element holding the current
 * value, so that forms submit it under `name`. A choice of the user fires
 * `input` and `change` on it, like on a native `select`.
 */
export const ListboxHiddenSelect: FC<ListboxHiddenSelectProps> = (props) => {
  const { handle, disabled, multiple = false } = useListboxInternalContext()
  const value = useSnapshot(handle, readValue)
  const items = useSnapshot(handle, readItems)
  const selected = valuesOf(value).map(String)
  const registered = new Map<string, ListboxItemData>()
  for (const { data } of items) {
    const found = registered.get(String(data.value))
    if (!found || (found.disabled && !data.disabled)) registered.set(String(data.value), data)
  }
  const placeholder = multiple || selected.length > 0 ? [] : ['']
  const options = new Set([...placeholder, ...registered.keys(), ...selected])

  return (
    <VisuallyHidden>
      <select
        ref={handle.part(HIDDEN)}
        multiple={multiple}
        value={multiple ? selected : selected[0] ?? ''}
        disabled={disabled}
        onChange={() => {}}
        aria-hidden='true'
        tabIndex={-1}
        {...props}
      >
        {Array.from(options, (option) => (
          <option key={option} value={option} disabled={registered.get(option)?.disabled}>{registered.get(option)?.label}</option>
        ))}
      </select>
    </VisuallyHidden>
  )
}
