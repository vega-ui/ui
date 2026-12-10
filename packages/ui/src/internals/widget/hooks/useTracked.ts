import { useEffect, useReducer, useState } from 'react'
import { AnyShape, SnapshotOf } from '@vega-ui/core'
import { WidgetHandle } from './useWidget'

type Readers<WidgetShape extends AnyShape> = Readonly<Record<string, (state: SnapshotOf<WidgetShape>) => unknown>>

type Read<Fields> = { readonly [Name in keyof Fields]: Fields[Name] extends (state: never) => infer Value ? Value : never }

export const useTracked = <WidgetShape extends AnyShape, Fields extends Readers<WidgetShape>, Base extends object>(handle: WidgetHandle<WidgetShape, unknown>, fields: Fields, base: Base): Base & Read<Fields> => {
  const [, rerender] = useReducer((count: number) => count + 1, 0)
  const [seen] = useState(() => new Map<string, unknown>())
  seen.clear()

  useEffect(() => {
    const check = () => {
      for (const [name, value] of seen) {
        if (!Object.is(fields[name](handle.instance.state), value)) return rerender()
      }
    }

    check()
    return handle.subscribe(check)
  }, [handle, fields, seen])

  const tracked = { ...base } as Base & Read<Fields>
  for (const name of Object.keys(fields)) {
    Object.defineProperty(tracked, name, {
      enumerable: true,
      get: () => {
        const value = fields[name](handle.instance.state)
        seen.set(name, value)
        return value
      },
    })
  }

  return tracked
}
