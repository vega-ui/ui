import { useCallback } from 'react'
import { AnyShape, KeyOf, Part, SnapshotOf } from '@vega-ui/core'
import { WidgetHandle } from './useWidget'
import { useStable } from './useStable'

export const useItem = <WidgetShape extends AnyShape, Data = undefined, ElementType extends Element = HTMLElement>(handle: WidgetHandle<WidgetShape, Data>, key: KeyOf<WidgetShape>, data?: Data, output?: Part<SnapshotOf<WidgetShape>, KeyOf<WidgetShape>>) => {
  const stable = useStable(data)

  return useCallback((element: ElementType | null) => handle.elements.setItem(key, element, stable, output), [handle, key, stable, output])
}
