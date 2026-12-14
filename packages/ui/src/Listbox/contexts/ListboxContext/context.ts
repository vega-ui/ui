'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { OptionSize } from '../../../Option';
import { Part } from '@vega-ui/core';
import { ListboxItemData, ListboxOptionData, ListboxSelected, ListboxShape, ListboxState } from '@vega-ui/widgets/listbox';
import { listboxWidget } from '@vega-ui/widgets/listbox';

export type ListboxHandle = WidgetHandle<ListboxShape, ListboxItemData>

export interface ListboxInternalContextState {
  handle: ListboxHandle
  size?: OptionSize
  disabled?: boolean
  multiple?: boolean
  option?: Part<ListboxState, string, ListboxOptionData>
}

export const [ListboxProvider, useListboxInternalContext] = createContext<ListboxInternalContextState>('ListboxContext', () => ({
  handle: createHandle(listboxWidget, { items: [], mode: 'single', disabled: false, typeahead: true }, { id: 'listbox' }),
}))

export interface ListboxContextState {
  value: ListboxSelected
  multiple: boolean
  disabled: boolean
  size: OptionSize
  changeValue(value: ListboxSelected): void
}

const tracked = {
  value: (state: ListboxState) => state.value,
}

export const useListboxContext = (): ListboxContextState => {
  const { handle, multiple = false, disabled = false, size = 'md' } = useListboxInternalContext()
  const changeValue = useChange(handle, 'value')

  return useTracked(handle, tracked, { multiple, disabled, size, changeValue })
}
