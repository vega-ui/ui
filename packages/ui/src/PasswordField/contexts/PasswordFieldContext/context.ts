'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { passwordFieldShape, passwordFieldWidget } from '@vega-ui/widgets/password-field';

export interface PasswordFieldInternalContextState {
  handle: WidgetHandle<typeof passwordFieldShape>
  disabled?: boolean
}

export const [PasswordFieldProvider, usePasswordFieldInternalContext] = createContext<PasswordFieldInternalContextState>('PasswordFieldContext', () => ({
  handle: createHandle(passwordFieldWidget, {}, { id: 'password-field' }),
}))

export interface PasswordFieldContextState {
  shown: boolean
  disabled: boolean
  changeShown(shown: boolean): void
}

const tracked = {
  shown: (state: typeof passwordFieldShape.__snapshot) => state.shown,
}

export const usePasswordFieldContext = (): PasswordFieldContextState => {
  const { handle, disabled = false } = usePasswordFieldInternalContext()
  const changeShown = useChange(handle, 'shown')

  return useTracked(handle, tracked, { disabled, changeShown })
}
