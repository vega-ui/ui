'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { SliderOrientation } from '../../types';
import { sliderShape, sliderWidget } from '@vega-ui/widgets/slider';

export interface SliderInternalContextState {
  min: number
  max: number
  step: number | 'any'
  gap: number
  orientation: SliderOrientation
  disabled?: boolean
  name?: string
  handle: WidgetHandle<typeof sliderShape>
}

export const [SliderProvider, useSliderInternalContext] = createContext<SliderInternalContextState>('SliderContext', () => ({
  min: 0,
  max: 100,
  step: 1,
  gap: 0,
  orientation: 'horizontal',
  handle: createHandle(sliderWidget, { min: 0, max: 100, step: 1, gap: 0, orientation: 'horizontal' }, { id: 'slider' }),
}))

export interface SliderContextState {
  value: number | number[]
  min: number
  max: number
  step: number | 'any'
  orientation: SliderOrientation
  disabled: boolean
  name: string | undefined
  changeValue(value: number | number[]): void
}

const tracked = {
  value: (state: typeof sliderShape.__snapshot) => state.value,
}

export const useSliderContext = (): SliderContextState => {
  const { handle, min, max, step, orientation, disabled = false, name } = useSliderInternalContext()
  const changeValue = useChange(handle, 'value')

  return useTracked(handle, tracked, { min, max, step, orientation, disabled, name, changeValue })
}
