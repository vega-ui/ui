import { useCallback } from 'react'
import { AnyShape, OptionsOf } from '@vega-ui/core'
import { WidgetHandle } from './useWidget'

export const useChange = <WidgetShape extends AnyShape, Name extends keyof OptionsOf<WidgetShape> & string>(handle: WidgetHandle<WidgetShape, unknown>, name: Name) =>
  useCallback((value: OptionsOf<WidgetShape>[Name]) => handle.change(name, value), [handle, name])
