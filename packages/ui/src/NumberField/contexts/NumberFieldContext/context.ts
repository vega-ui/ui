'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { numberFieldShape, numberFieldWidget } from '@vega-ui/widgets/number-field';

export interface NumberFieldInternalContextState {
  handle: WidgetHandle<typeof numberFieldShape>
  isMin?: boolean
  isMax?: boolean
  disabled?: boolean
  max?: number
  min?: number
  step?: number
}

export const [NumberFieldProvider, useNumberFieldInternalContext] = createContext<NumberFieldInternalContextState>('NumberFieldContext', () => ({
  handle: createHandle(numberFieldWidget, {
    min: Number.MIN_SAFE_INTEGER,
    max: Number.MAX_SAFE_INTEGER,
    step: 1,
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
    decimalSeparator: '.',
    groupSeparator: '\u00a0',
    allowEmpty: true,
    changeOnWheel: true,
  }, { id: 'number-field' }),
}))

export interface NumberFieldContextState {
  value: number
  min: number
  max: number
  step: number
  disabled: boolean
  changeValue(value: number): void
}

const tracked = {
  value: (state: typeof numberFieldShape.__snapshot) => state.value,
}

export const useNumberFieldContext = (): NumberFieldContextState => {
  const { handle, min = Number.MIN_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER, step = 1, disabled = false } = useNumberFieldInternalContext()
  const changeValue = useChange(handle, 'value')

  return useTracked(handle, tracked, { min, max, step, disabled, changeValue })
}
