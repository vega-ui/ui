'use client';

import { createContext } from '../../../internals/context';
import { WidgetHandle } from '../../../internals/widget';
import { colorShape } from '@vega-ui/widgets/color';
import { ColorSwatchSize } from '../../../ColorSwatch';

export interface ColorSwatchPickerContextState {
  color?: WidgetHandle<typeof colorShape>
  value?: string | readonly string[]
  multiple: boolean
  name?: string
  disabled?: boolean
  required?: boolean
  size: ColorSwatchSize
  defaultValue?: string | readonly string[]
  select(color: string, input: HTMLInputElement): void
}

export const [ColorSwatchPickerProvider, useColorSwatchPickerContext] = createContext<ColorSwatchPickerContextState>('ColorSwatchPickerContext', () => ({
  multiple: false,
  size: 'md',
  select: () => {},
}))
