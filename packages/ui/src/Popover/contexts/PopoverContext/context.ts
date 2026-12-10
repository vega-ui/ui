'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { Placement } from '../../../internals/anchor';
import { popoverShape, popoverWidget } from '@vega-ui/widgets/popover';

export interface PopoverInternalContextState {
  handle: WidgetHandle<typeof popoverShape>
  close: () => void
  contentId?: string
  placement?: Placement
  role?: 'listbox' | 'dialog'
  anchorName?: string
  anchored?: boolean
  setAnchor?: (element: Element | null) => void
  setContent?: (element: HTMLElement | null) => void
}

export const [PopoverProvider, usePopoverInternalContext] = createContext<PopoverInternalContextState>('PopoverContext', {
  handle: createHandle(popoverWidget, { role: undefined }, { id: 'popover' }),
  close: () => undefined,
  placement: 'bottom',
})

export interface PopoverContextState {
  open: boolean
  placement: Placement
  role: 'listbox' | 'dialog' | undefined
  changeOpen(open: boolean): void
}

const tracked = {
  open: (state: typeof popoverShape.__snapshot) => state.open,
}

export const usePopoverContext = (): PopoverContextState => {
  const { handle, placement = 'bottom', role } = usePopoverInternalContext()
  const changeOpen = useChange(handle, 'open')

  return useTracked(handle, tracked, { placement, role, changeOpen })
}
