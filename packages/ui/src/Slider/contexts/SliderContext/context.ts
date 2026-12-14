'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { SliderOrientation, SliderSize, SliderVariant } from '../../types';
import { sliderShape, sliderWidget } from '@vega-ui/widgets/slider';

export interface SliderInternalContextState {
  min: number
  max: number
  step: number | 'any'
  gap: number
  orientation: SliderOrientation
  size: SliderSize
  variant: SliderVariant
  disabled?: boolean
  name?: string
  values: number[]
  handle: WidgetHandle<typeof sliderShape>
}

export const [SliderProvider, useSliderInternalContext] = createContext<SliderInternalContextState>('SliderContext', () => ({
  min: 0,
  max: 100,
  step: 1,
  gap: 0,
  orientation: 'horizontal',
  values: [],
  size: 'md',
  variant: 'primary',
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
  size: SliderSize
  variant: SliderVariant
  changeValue(value: number | number[]): void
}

const tracked = {
  value: (state: typeof sliderShape.__snapshot) => state.value,
}

export const useSliderContext = (): SliderContextState => {
  const { handle, min, max, step, orientation, disabled = false, name, size, variant } = useSliderInternalContext()
  const changeValue = useChange(handle, 'value')

  return useTracked(handle, tracked, { min, max, step, orientation, disabled, name, size, variant, changeValue })
}
