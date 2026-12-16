'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { drawerShape, drawerWidget } from '@vega-ui/widgets/drawer';
import { DrawerPosition } from '../../types';

export interface DrawerInternalContextState {
  handle: WidgetHandle<typeof drawerShape>
  position?: DrawerPosition
}

export const [DrawerProvider, useDrawerInternalContext] = createContext<DrawerInternalContextState>('DrawerContext', () => ({
  handle: createHandle(drawerWidget, { position: 'end', modal: true }, { id: 'drawer' }),
}))

export interface DrawerContextState {
  open: boolean
  position: DrawerPosition
  changeOpen(open: boolean): void
}

const tracked = {
  open: (state: typeof drawerShape.__snapshot) => state.open,
}

export const useDrawerContext = (): DrawerContextState => {
  const { handle, position = 'end' } = useDrawerInternalContext()
  const changeOpen = useChange(handle, 'open')

  return useTracked(handle, tracked, { position, changeOpen })
}
