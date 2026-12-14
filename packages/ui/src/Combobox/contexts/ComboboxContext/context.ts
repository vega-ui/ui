'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { ListboxItemData, ListboxValue } from '@vega-ui/widgets/listbox';
import { ComboboxAutocomplete, comboboxShape, comboboxWidget } from '@vega-ui/widgets/combobox';
import { ComboboxSize } from '../../types';

export type ComboboxHandle = WidgetHandle<typeof comboboxShape, ListboxItemData>

export interface ComboboxInternalContextState {
  handle: ComboboxHandle
  anchorName?: string
  disabled: boolean
  readOnly: boolean
  size: ComboboxSize
  autocomplete: ComboboxAutocomplete
}

export const [ComboboxProvider, useComboboxInternalContext] = createContext<ComboboxInternalContextState>('ComboboxContext', () => ({
  handle: createHandle(comboboxWidget, { items: [], disabled: false, readOnly: false, autocomplete: 'list' }, { id: 'combobox' }),
  disabled: false,
  readOnly: false,
  size: 'md',
  autocomplete: 'list',
}))

export interface ComboboxContextState {
  value: ListboxValue | null
  open: boolean
  disabled: boolean
  readOnly: boolean
  size: ComboboxSize
  autocomplete: ComboboxAutocomplete
  changeValue(value: ListboxValue | null): void
  changeOpen(open: boolean): void
}

const tracked = {
  value: (state: typeof comboboxShape.__snapshot) => state.value,
  open: (state: typeof comboboxShape.__snapshot) => state.open,
}

export const useComboboxContext = (): ComboboxContextState => {
  const { handle, disabled, readOnly, size, autocomplete } = useComboboxInternalContext()
  const changeValue = useChange(handle, 'value')
  const changeOpen = useChange(handle, 'open')

  return useTracked(handle, tracked, { disabled, readOnly, size, autocomplete, changeValue, changeOpen })
}
