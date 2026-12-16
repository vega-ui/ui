'use client';

import { createContext } from '../../../internals/context';
import { SegmentedControlSize, SegmentedControlValue, SegmentedControlVariant } from '../../types';

export interface SegmentedControlInternalContextState {
  size?: SegmentedControlSize
  disabled?: boolean
  variant?: SegmentedControlVariant
  selected?: SegmentedControlValue
  defaultSelected?: SegmentedControlValue
  name?: string
  onChangeValue?(value: SegmentedControlValue): void
}

export const [SegmentedControlProvider, useSegmentedControlInternalContext] = createContext<SegmentedControlInternalContextState>('SegmentedControlContext', () => ({
  size: undefined,
  disabled: undefined,
}))

export interface SegmentedControlContextState {
  name: string | undefined
  disabled: boolean
  size: SegmentedControlSize
  variant: SegmentedControlVariant
}

export const useSegmentedControlContext = (): SegmentedControlContextState => {
  const { name, disabled = false, size = 'md', variant = 'secondary' } = useSegmentedControlInternalContext()

  return { name, disabled, size, variant }
}
