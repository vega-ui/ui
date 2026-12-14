import { Collection, collection } from '../collection'
import { focus, measure, Measured, nav } from '../input'
import * as pointer from '../input/pointer'
import { Field, PartOfState, Reader } from '../state'
import { FocusStrategy, handled, keep, listening, show, Step } from '../step'
import * as act from '../step/act'

export interface RovingOptions<State, Key> {
  readonly active: Field<State, Key | null>
  readonly strategy: FocusStrategy
  readonly hover?: boolean
  readonly page?: number
  readonly pageIn?: PartOfState<State>
  readonly wrap?: boolean
  readonly collection?: Reader<State, Collection<Key>>
}

const PAGE_FORWARD = 'roving.pageForward'
const PAGE_BACKWARD = 'roving.pageBackward'

const PADDINGS = ['padding-top', 'padding-bottom']

const fittingIn = <Key>(measured: Measured<Key>, part: string) => {
  const metrics = measured.parts[part]
  const padding = PADDINGS.reduce((sum, name) => sum + (parseFloat(metrics?.styles?.[name] ?? '') || 0), 0)
  const height = (metrics?.scroll?.clientHeight ?? 0) - padding
  const [first, second] = measured.items.map(([, metrics]) => metrics.rect)
  if (!first || first.height <= 0 || height <= 0) return 0

  const pitch = second ? Math.abs(second.y - first.y) : first.height
  if (pitch <= 0) return 0

  return Math.floor((height + pitch - first.height) / pitch)
}

const pageSizeOf = <Key>(measured: Measured<Key>, part: string, fallback: number) => {
  const fitting = fittingIn(measured, part)
  if (fitting === 0) return fallback

  return Math.max(1, fitting - 1)
}

export const roving = <State extends { collection: Collection<Key> }, Key>({ active, strategy, hover = false, page, pageIn, wrap = false, collection: listed }: RovingOptions<State, Key>): Step<State, Key> => {
  const collectionOf = (state: State) => listed?.get(state) ?? state.collection
  const move = (state: State, key: Key | null) => (key == null ? handled(state) : handled(active.set(state, key), [show(strategy, key)]))

  const paged = (items: Collection<Key>, current: Key | null, distance: number) => {
    const position = collection.has(items, current) ? items.index.get(current)! : -1

    return collection.nearest(items, position + distance)
  }

  const measuring = (state: State, items: Collection<Key>, current: Key | null, name: string, part: PartOfState<State>) => {
    const from = collection.has(items, current) ? current : collection.first(items)
    const neighbour = from == null ? null : (collection.next(items, from) ?? collection.previous(items, from))
    const measured = [from, neighbour].filter((key): key is Key => key != null)

    return handled(state, [act.measure<Key, PartOfState<State>>({ name, parts: [part], items: measured, rect: true, scroll: true, styles: PADDINGS })])
  }

  const listens = [nav.forward, nav.backward, nav.first, nav.last, nav.pageForward, nav.pageBackward, focus.enter, pointer.down, ...(hover ? [pointer.hover] : []), ...(pageIn === undefined ? [] : [measure.done])]

  return listening<State, Key>(listens, (state, input) => {
    const items = collectionOf(state)
    const current = active.get(state)

    if (input.is(nav.forward)) return move(state, collection.next(items, current) ?? (wrap ? collection.first(items) : null))
    if (input.is(nav.backward)) return move(state, collection.previous(items, current) ?? (wrap ? collection.last(items) : null))
    if (input.is(nav.first)) return move(state, collection.first(items))
    if (input.is(nav.last)) return move(state, collection.last(items))

    const backward = input.is(nav.pageBackward)
    if (page !== undefined && (backward || input.is(nav.pageForward))) {
      if (pageIn !== undefined) return measuring(state, items, current, backward ? PAGE_BACKWARD : PAGE_FORWARD, pageIn)

      return move(state, paged(items, current, backward ? -page : page))
    }

    const measured = input.is(measure.done) ? input.measured : undefined
    if (page !== undefined && pageIn !== undefined && measured && (measured.name === PAGE_FORWARD || measured.name === PAGE_BACKWARD)) {
      const size = pageSizeOf(measured, pageIn, page)
      return move(state, paged(items, current, measured.name === PAGE_BACKWARD ? -size : size))
    }

    if (input.is(focus.enter) && current == null) return move(state, collection.first(items))

    const pointed = input.is(pointer.down) || (hover && input.is(pointer.hover))
    if (!pointed || !collection.has(items, input.key) || !collection.isNavigable(items, input.key)) return undefined

    return keep(active.set(state, input.key))
  })
}
