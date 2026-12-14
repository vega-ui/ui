'use client';

import { createContext } from '../../../internals/context';

export interface SliderThumbInternalContextState {
  index: number
  value: number
  low: number
  high: number
}

export interface SliderThumbContextState {
  index: number
  value: number
}

export const [SliderThumbProvider, useSliderThumbInternalContext] = createContext<SliderThumbInternalContextState>('SliderThumbContext', () => ({
  index: 0,
  value: 0,
  low: 0,
  high: 100,
}))

export const useSliderThumbContext = (): SliderThumbContextState => {
  const { index, value } = useSliderThumbInternalContext()

  return { index, value }
}
