'use client';

import { createContext } from '../../../internals/context';
import { createHandle, WidgetHandle } from '../../../internals/widget';
import { colorAreaShape, colorAreaWidget } from '@vega-ui/widgets/color-area';

export interface ColorAreaContextState {
  handle: WidgetHandle<typeof colorAreaShape>
  disabled?: boolean
}

export const [ColorAreaProvider, useColorAreaContext] = createContext<ColorAreaContextState>('ColorAreaContext', () => ({
  handle: createHandle(colorAreaWidget, { defaultValue: [0, 0] }, { id: 'color-area' }),
}))
