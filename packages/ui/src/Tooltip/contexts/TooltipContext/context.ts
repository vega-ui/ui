'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { Placement } from '../../../internals/anchor';
import { tooltipShape, tooltipWidget } from '@vega-ui/widgets/tooltip';

export interface TooltipInternalContextState {
  handle: WidgetHandle<typeof tooltipShape>
  contentId?: string
  placement?: Placement
  anchorName?: string
  setContent?: (element: HTMLElement | null) => void
}

export const [TooltipProvider, useTooltipInternalContext] = createContext<TooltipInternalContextState>('TooltipContext', () => ({
  handle: createHandle(tooltipWidget, { delayOpen: 500, delayClose: 250, group: undefined }, { id: 'tooltip' }),
}))

export interface TooltipContextState {
  open: boolean
  placement: Placement
  changeOpen(open: boolean): void
}

const tracked = {
  open: (state: typeof tooltipShape.__snapshot) => state.open,
}

export const useTooltipContext = (): TooltipContextState => {
  const { handle, placement = 'bottom' } = useTooltipInternalContext()
  const changeOpen = useChange(handle, 'open')

  return useTracked(handle, tracked, { placement, changeOpen })
}
