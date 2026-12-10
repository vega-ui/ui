'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { collapsibleShape, collapsibleWidget } from '@vega-ui/widgets/collapsible';

export interface CollapsibleInternalContextState {
  handle: WidgetHandle<typeof collapsibleShape>
}

export const [CollapsibleProvider, useCollapsibleInternalContext] = createContext<CollapsibleInternalContextState>('CollapsibleContext', {
  handle: createHandle(collapsibleWidget, { contentId: undefined, onChangeHidden: undefined }, { id: 'collapsible' }),
})

export interface CollapsibleContextState {
  open: boolean
  changeOpen(open: boolean): void
}

const tracked = {
  open: (state: typeof collapsibleShape.__snapshot) => state.open,
}

export const useCollapsibleContext = (): CollapsibleContextState => {
  const { handle } = useCollapsibleInternalContext()
  const changeOpen = useChange(handle, 'open')

  return useTracked(handle, tracked, { changeOpen })
}
