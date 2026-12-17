'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { pinFieldShape, pinFieldWidget } from '@vega-ui/widgets/pin-field';

export interface PinFieldInternalContextState {
  handle: WidgetHandle<typeof pinFieldShape>
  placeholder?: string
  disabled?: boolean
  maxLength: number
  minLength?: number
}

export const [PinFieldProvider, usePinFieldInternalContext] = createContext<PinFieldInternalContextState>('PinFieldContext', () => ({
  handle: createHandle(pinFieldWidget, { maxLength: 4, minLength: undefined, mask: undefined, disabled: false }, { id: 'pin-field' }),
  disabled: false,
  maxLength: 4,
}))

export interface PinFieldContextState {
  value: string
  maxLength: number
  minLength: number | undefined
  placeholder: string | undefined
  disabled: boolean
  changeValue(value: string): void
}

const tracked = {
  value: (state: typeof pinFieldShape.__snapshot) => state.value,
}

export const usePinFieldContext = (): PinFieldContextState => {
  const { handle, maxLength, minLength, placeholder, disabled = false } = usePinFieldInternalContext()
  const changeValue = useChange(handle, 'value')

  return useTracked(handle, tracked, { maxLength, minLength, placeholder, disabled, changeValue })
}
