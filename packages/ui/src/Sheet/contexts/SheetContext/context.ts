'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { sheetShape, sheetWidget } from '@vega-ui/widgets/sheet';

export interface SheetInternalContextState {
  handle: WidgetHandle<typeof sheetShape>
}

export const [SheetProvider, useSheetInternalContext] = createContext<SheetInternalContextState>('SheetContext', () => ({
  handle: createHandle(sheetWidget, { snapPoints: undefined, steppedSnapPoints: false, modal: true }, { id: 'sheet' }),
}))

export interface SheetContextState {
  open: boolean
  activeSnapPoint: number | undefined
  changeOpen(open: boolean): void
  changeActiveSnapPoint(index: number): void
}

const tracked = {
  open: (state: typeof sheetShape.__snapshot) => state.open,
  activeSnapPoint: (state: typeof sheetShape.__snapshot) => state.activeSnapPoint,
}

export const useSheetContext = (): SheetContextState => {
  const { handle } = useSheetInternalContext()
  const changeOpen = useChange(handle, 'open')
  const changeActiveSnapPoint = useChange(handle, 'activeSnapPoint')

  return useTracked(handle, tracked, { changeOpen, changeActiveSnapPoint })
}
