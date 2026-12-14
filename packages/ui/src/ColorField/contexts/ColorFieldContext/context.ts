'use client';

import { createContext } from '../../../internals/context';
import { createHandle, WidgetHandle } from '../../../internals/widget';
import { colorFieldShape, colorFieldWidget } from '@vega-ui/widgets/color-field';

export interface ColorFieldContextState {
  handle: WidgetHandle<typeof colorFieldShape>
  disabled?: boolean
  readOnly?: boolean
}

export const [ColorFieldProvider, useColorFieldContext] = createContext<ColorFieldContextState>('ColorFieldContext', () => ({
  handle: createHandle(colorFieldWidget, { alpha: false }, { id: 'color-field' }),
}))
