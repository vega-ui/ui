'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, WidgetHandle } from '../../../internals/widget';
import { ListboxItemData, ListboxSelected } from '@vega-ui/widgets/listbox';
import { selectShape, selectWidget } from '@vega-ui/widgets/select';
import { SelectSize, SelectVariant } from '../../types';

export type SelectHandle = WidgetHandle<typeof selectShape, ListboxItemData>

export interface SelectInternalContextState {
  handle: SelectHandle
  size?: SelectSize
  variant?: SelectVariant
  selected: ListboxSelected
  multiple?: boolean
  open: boolean
  disabled?: boolean
  readOnly?: boolean
  valueElement?: HTMLSpanElement | null
  setValueElement?(element: HTMLSpanElement | null): void
  anchorName?: string
}

export const [SelectProvider, useSelectInternalContext] = createContext<SelectInternalContextState>('SelectContext', () => ({
  handle: createHandle(selectWidget, { items: [], mode: 'single', disabled: false, readOnly: false, typeahead: true }, { id: 'select' }),
  selected: null,
  open: false,
  size: 'md',
}))

export interface SelectContextState {
  value: ListboxSelected
  multiple: boolean
  open: boolean
  disabled: boolean
  readOnly: boolean
  size: SelectSize
  variant: SelectVariant
  changeValue(value: ListboxSelected): void
  changeOpen(open: boolean): void
}

export const useSelectContext = (): SelectContextState => {
  const { handle, selected, multiple = false, open, disabled = false, readOnly = false, size = 'md', variant = 'field' } = useSelectInternalContext()
  const changeValue = useChange(handle, 'value')
  const changeOpen = useChange(handle, 'open')

  return { value: selected, multiple, open, disabled, readOnly, size, variant, changeValue, changeOpen }
}
