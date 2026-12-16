'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { modalDialogShape, modalDialogWidget } from '@vega-ui/widgets/modal-dialog';

export interface DialogInternalContextState {
  handle: WidgetHandle<typeof modalDialogShape>
}

export const [DialogProvider, useDialogInternalContext] = createContext<DialogInternalContextState>('DialogContext', () => ({
  handle: createHandle(modalDialogWidget, { modal: true }, { id: 'dialog' }),
}))

export interface DialogContextState {
  open: boolean
  changeOpen(open: boolean): void
}

const tracked = {
  open: (state: typeof modalDialogShape.__snapshot) => state.open,
}

export const useDialogContext = (): DialogContextState => {
  const { handle } = useDialogInternalContext()
  const changeOpen = useChange(handle, 'open')

  return useTracked(handle, tracked, { changeOpen })
}
