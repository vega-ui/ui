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
  opened: readonly string[]
  multiple: boolean
  size: AccordionSize
  changeOpened(opened: readonly string[]): void
}

export const [AccordionProvider, useAccordionInternalContext] = createContext<AccordionInternalContextState>('AccordionContext', {
  handle: createHandle(accordionWidget, { multiple: false }, { id: 'accordion' }),
  size: 'md',
  multiple: false,
})

const tracked = {
  opened: (state: typeof accordionShape.__snapshot) => state.opened,
}

export const useAccordionContext = (): AccordionContextState => {
  const { handle, size, multiple } = useAccordionInternalContext()
  const changeOpened = useChange(handle, 'opened')

  return useTracked(handle, tracked, { multiple, size, changeOpened })
}
