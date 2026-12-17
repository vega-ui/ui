'use client';

import { createContext } from '../../../internals/context';
import { SegmentedControlValue } from '../../types';

export interface SegmentedControlInternalContextState {
  disabled?: boolean
  selected?: SegmentedControlValue
  defaultSelected?: SegmentedControlValue
  name?: string
  onChangeValue?(value: SegmentedControlValue): void
}

export const [SegmentedControlProvider, useSegmentedControlInternalContext] = createContext<SegmentedControlInternalContextState>('SegmentedControlContext', () => ({
  disabled: undefined,
}))

export interface SegmentedControlContextState {
  name: string | undefined
  disabled: boolean
}

export const useSegmentedControlContext = (): SegmentedControlContextState => {
  const { name, disabled = false } = useSegmentedControlInternalContext()

  return { name, disabled }
}
