'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { ListboxItemData, ListboxSelected } from '@vega-ui/widgets/listbox';
import { isShown, selectShape, selectWidget } from '@vega-ui/widgets/select';

export type SelectHandle = WidgetHandle<typeof selectShape, ListboxItemData>

export interface SelectInternalContextState {
  handle: SelectHandle
  multiple?: boolean
  disabled?: boolean
  readOnly?: boolean
  setValueElement?(element: HTMLSpanElement | null): void
  anchorName?: string
}

export const [SelectProvider, useSelectInternalContext] = createContext<SelectInternalContextState>('SelectContext', () => ({
  handle: createHandle(selectWidget, { items: [], mode: 'single', disabled: false, readOnly: false, typeahead: true }, { id: 'select' }),
}))

export interface SelectValueElementContextState {
  valueElement: HTMLSpanElement | null
}

export const [SelectValueElementProvider, useSelectValueElementContext] = createContext<SelectValueElementContextState>('SelectValueElementContext', () => ({
  valueElement: null,
}))

export interface SelectContextState {
  value: ListboxSelected
  multiple: boolean
  open: boolean
  disabled: boolean
  readOnly: boolean
  changeValue(value: ListboxSelected): void
  changeOpen(open: boolean): void
}

const tracked = {
  value: (state: typeof selectShape.__snapshot) => state.value,
  open: isShown,
}

export const useSelectContext = (): SelectContextState => {
  const { handle, multiple = false, disabled = false, readOnly = false } = useSelectInternalContext()
  const changeValue = useChange(handle, 'value')
  const changeOpen = useChange(handle, 'open')

  return useTracked(handle, tracked, { multiple, disabled, readOnly, changeValue, changeOpen })
}
