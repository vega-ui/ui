'use client';

import { createContext } from '../../../internals/context';
import { createHandle, WidgetHandle } from '../../../internals/widget';
import { colorShape, colorWidget } from '@vega-ui/widgets/color';

export interface ColorPickerContextState {
  handle: WidgetHandle<typeof colorShape>
}

export const [ColorPickerProvider, useColorPickerContext] = createContext<ColorPickerContextState | null>('ColorPickerContext', () => null)

/**
 * The color of a part outside any `ColorPicker`: black, never changed.
 */
let idleHandle: WidgetHandle<typeof colorShape> | undefined

export const idleColorHandle = () => {
  idleHandle ??= createHandle(colorWidget, { alpha: false, colorSpace: 'limited-srgb', defaultValue: '#000000', onCommitValue: undefined }, { id: 'color-picker' })

  return idleHandle
}
