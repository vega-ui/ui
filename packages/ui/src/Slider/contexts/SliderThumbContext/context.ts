'use client';

import { createContext } from '../../../internals/context';
import { useSnapshot } from '../../../internals/widget';
import { valuesOf } from '@vega-ui/widgets/slider';
import { useSliderInternalContext } from '../SliderContext';

export interface SliderThumbInternalContextState {
  index: number
}

export interface SliderThumbContextState {
  index: number
  value: number
}

export const [SliderThumbProvider, useSliderThumbInternalContext] = createContext<SliderThumbInternalContextState>('SliderThumbContext', () => ({
  index: 0,
}))

export const useSliderThumbContext = (): SliderThumbContextState => {
  const { handle } = useSliderInternalContext()
  const { index } = useSliderThumbInternalContext()
  const value = useSnapshot(handle, (state) => valuesOf(state.value, state.settings)[index])

  return { index, value }
}
