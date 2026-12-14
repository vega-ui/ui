'use client';

import { createContext } from '../../../internals/context';
import { createHandle, WidgetHandle } from '../../../internals/widget';
import { colorSwatchPickerShape, colorSwatchPickerWidget } from '@vega-ui/widgets/color-swatch-picker';
import { ColorSwatchSize } from '../../../ColorSwatch';

export interface ColorSwatchPickerContextState {
  handle: WidgetHandle<typeof colorSwatchPickerShape>
  multiple: boolean
  name?: string
  disabled?: boolean
  required?: boolean
  size: ColorSwatchSize
  isSelected(color: string): boolean | undefined
  isDefaultSelected(color: string): boolean
  select(color: string, input: HTMLInputElement): void
}

export const [ColorSwatchPickerProvider, useColorSwatchPickerContext] = createContext<ColorSwatchPickerContextState>('ColorSwatchPickerContext', () => ({
  handle: createHandle(colorSwatchPickerWidget, { items: [], value: undefined, format: undefined }, { id: 'color-swatch-picker' }),
  multiple: false,
  size: 'md',
  isSelected: () => undefined,
  isDefaultSelected: () => false,
  select: () => {},
}))
