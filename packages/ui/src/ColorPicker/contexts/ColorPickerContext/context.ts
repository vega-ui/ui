'use client';

import { createContext } from '../../../internals/context';
import { createHandle, WidgetHandle } from '../../../internals/widget';
import { colorShape, colorWidget } from '@vega-ui/widgets/color';

export interface ColorPickerContextState {
  handle: WidgetHandle<typeof colorShape>
}

export const [ColorPickerProvider, useColorPickerContext] = createContext<ColorPickerContextState | null>('ColorPickerContext', null)

/**
 * The color of a part outside any `ColorPicker`: black, never changed.
 */
export const IDLE_COLOR_HANDLE = createHandle(colorWidget, { alpha: false, colorSpace: 'limited-srgb', defaultValue: '#000000', onCommitValue: undefined }, { id: 'color-picker' })
