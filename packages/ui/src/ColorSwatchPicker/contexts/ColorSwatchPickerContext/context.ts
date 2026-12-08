'use client';

import { createContext } from '../../../internals/context';
import { ColorSwatchSize } from '../../../ColorSwatch';

export interface ColorSwatchPickerContextState {
  multiple: boolean
  name?: string
  disabled?: boolean
  required?: boolean
  size: ColorSwatchSize
  isSelected(color: string): boolean | undefined
  isDefaultSelected(color: string): boolean
  select(color: string, input: HTMLInputElement): void
}

export const [ColorSwatchPickerProvider, useColorSwatchPickerContext] = createContext<ColorSwatchPickerContextState>('ColorSwatchPickerContext', {
  multiple: false,
  size: 'md',
  isSelected: () => undefined,
  isDefaultSelected: () => false,
  select: () => {},
})
