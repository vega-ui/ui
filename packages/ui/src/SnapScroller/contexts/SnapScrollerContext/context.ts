'use client';

import { createContext } from '../../../internals/context';
import { createHandle, WidgetHandle } from '../../../internals/widget';
import { SnapScrollerOrientation, snapScrollerShape, snapScrollerWidget } from '@vega-ui/widgets/snap-scroller';

export interface SnapScrollerInternalContextState {
  handle: WidgetHandle<typeof snapScrollerShape>
  orientation: SnapScrollerOrientation
}

export const [SnapScrollerProvider, useSnapScrollerInternalContext] = createContext<SnapScrollerInternalContextState>('SnapScrollerContext', () => ({
  handle: createHandle(snapScrollerWidget, { items: [], defaultIndex: undefined, pages: undefined, index: undefined, preserveScroll: true, orientation: 'horizontal', onSnapChanging: undefined, onSnapChange: undefined, onOffset: undefined }, { id: 'snap-scroller' }),
  orientation: 'horizontal',
}))

export interface SnapScrollerContextState {
  orientation: SnapScrollerOrientation
}

export const useSnapScrollerContext = (): SnapScrollerContextState => {
  const { orientation } = useSnapScrollerInternalContext()

  return { orientation }
}
