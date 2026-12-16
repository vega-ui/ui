'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { accordionShape, accordionWidget } from '@vega-ui/widgets/accordion';
import { AccordionSize } from '../../types';

export interface AccordionInternalContextState {
  handle: WidgetHandle<typeof accordionShape>
  size: AccordionSize
  multiple: boolean
}

export interface AccordionContextState {
  expanded: readonly string[]
  multiple: boolean
  size: AccordionSize
  changeExpanded(expanded: readonly string[]): void
}

export const [AccordionProvider, useAccordionInternalContext] = createContext<AccordionInternalContextState>('AccordionContext', () => ({
  handle: createHandle(accordionWidget, { multiple: false, items: [] }, { id: 'accordion' }),
  size: 'md',
  multiple: false,
}))

const tracked = {
  expanded: (state: typeof accordionShape.__snapshot) => state.expanded,
}

export const useAccordionContext = (): AccordionContextState => {
  const { handle, size, multiple } = useAccordionInternalContext()
  const changeExpanded = useChange(handle, 'expanded')

  return useTracked(handle, tracked, { multiple, size, changeExpanded })
}
