import { controlled, defineWidget, handled, Input, internal, keep, listening, matching, measure, nav, Point, Rect, ROOT, state } from '@vega-ui/core'
import * as act from '@vega-ui/core/act'
import * as pointer from '@vega-ui/core/pointer'
import * as text from '@vega-ui/core/text'
import { clamp } from '@vega-ui/utils'

export const AREA_X = 'x'

export const AREA_Y = 'y'

const POINTED = 'colorAreaPointed'

const MAX = 100

const PAGE = 10

export const colorAreaShape = state({
  options: {},
  owns: { value: controlled([0, 0] as readonly [x: number, y: number]) },
  internal: { pointedAt: internal(null as Point | null), pressedAt: internal(null as readonly [x: number, y: number] | null) },
  observes: { disabled: matching(AREA_X, ':disabled'), rtl: matching(ROOT, ':dir(rtl)') },
  parts: [ROOT, AREA_X, AREA_Y],
})

type ColorAreaSnapshot = typeof colorAreaShape.__snapshot

type Axis = typeof AREA_X | typeof AREA_Y

const AXES: readonly Axis[] = [AREA_X, AREA_Y]

const snapped = (value: number) => clamp(0, Math.round(value), MAX)

/**
 * Returns the value of the area as whole numbers from `0` to `100`.
 */
export const areaValueOf = (state: ColorAreaSnapshot): readonly [x: number, y: number] => {
  const [x, y] = state.value

  return [snapped(x), snapped(y)]
}

const changed = (state: ColorAreaSnapshot, x: number, y: number, commit = true) => {
  const [currentX, currentY] = areaValueOf(state)
  const nextX = snapped(x)
  const nextY = snapped(y)
  if (nextX === currentX && nextY === currentY) return { state, actions: [] }

  const next = colorAreaShape.value.set(state, [nextX, nextY])
  const write = commit ? act.commitText : act.setText

  return { state: next, actions: [write(AREA_X, String(nextX)), write(AREA_Y, String(nextY))] }
}

const pointedValue = (point: Point, rect: Rect, rtl: boolean) => {
  const fromLeft = rect.width === 0 ? 0 : clamp(0, (point.x - rect.x) / rect.width, 1)
  const across = rtl ? 1 - fromLeft : fromLeft
  const up = rect.height === 0 ? 0 : clamp(0, 1 - (point.y - rect.y) / rect.height, 1)

  return [across * MAX, up * MAX] as const
}

const measuring = [act.measure<never, typeof ROOT>({ name: POINTED, parts: [ROOT], rect: true })]

const pressing = listening<ColorAreaSnapshot>([pointer.down, pointer.drag], (state, input) => {
  if (!input.point || state.disabled) return undefined
  if (input.is(pointer.drag)) {
    if (!state.pressedAt) return undefined

    return keep(colorAreaShape.pointedAt.set(state, input.point), measuring)
  }
  if (!input.is(pointer.down) || !input.primary) return undefined

  const focused = input.part === AREA_Y ? AREA_Y : AREA_X
  const pressed = colorAreaShape.pressedAt.set(state, areaValueOf(state))

  return handled(colorAreaShape.pointedAt.set(pressed, input.point), [act.focusPart(focused, { focusVisible: false }), ...measuring])
})

const releasing = listening<ColorAreaSnapshot>([pointer.release, pointer.cancel], (state, input) => {
  if (!input.is(pointer.release) && !input.is(pointer.cancel)) return undefined
  const { pressedAt } = state
  if (!pressedAt) return undefined

  const value = areaValueOf(state)
  const moved = AXES.filter((_, index) => value[index] !== pressedAt[index])

  return keep(colorAreaShape.pressedAt.set(state, null), moved.map((axis) => act.commit(axis)))
})

const pointed = listening<ColorAreaSnapshot>([measure.done], (state, input) => {
  if (!input.is(measure.done) || input.measured?.name !== POINTED) return undefined

  const root = input.measured.parts[ROOT]
  const { pointedAt } = state
  if (!root?.rect || !pointedAt) return keep(state)

  const [x, y] = pointedValue(pointedAt, root.rect, state.rtl)
  const answer = changed(colorAreaShape.pointedAt.set(state, null), x, y, !state.pressedAt)

  return keep(answer.state, answer.actions)
})

const deltaOf = (state: ColorAreaSnapshot, input: Input): readonly [x: number, y: number] | undefined => {
  const onX = input.part === AREA_X
  const current = areaValueOf(state)[onX ? 0 : 1]
  const along = (delta: number) => (onX ? [delta, 0] as const : [0, delta] as const)

  const forward = onX ? nav.forward : nav.crossForward
  const backward = onX ? nav.backward : nav.crossBackward
  const up = onX ? nav.crossBackward : nav.backward
  const down = onX ? nav.crossForward : nav.forward

  if (input.is(forward)) return [1, 0]
  if (input.is(backward)) return [-1, 0]
  if (input.is(up)) return [0, 1]
  if (input.is(down)) return [0, -1]
  if (input.is(nav.pageBackward)) return along(PAGE)
  if (input.is(nav.pageForward)) return along(-PAGE)
  if (input.is(nav.first)) return along(-current)
  if (input.is(nav.last)) return along(MAX - current)

  return undefined
}

const stepping = listening<ColorAreaSnapshot>([nav.forward, nav.backward, nav.crossForward, nav.crossBackward, nav.pageBackward, nav.pageForward, nav.first, nav.last], (state, input) => {
  if (input.part !== AREA_X && input.part !== AREA_Y) return undefined

  const delta = deltaOf(state, input)
  if (!delta) return undefined

  const [x, y] = areaValueOf(state)
  const answer = changed(state, x + delta[0], y + delta[1])

  return handled(answer.state, answer.actions)
})

const changing = listening<ColorAreaSnapshot>([text.change], (state, input) => {
  if (!input.is(text.change) || !input.field) return undefined
  if (input.part !== AREA_X && input.part !== AREA_Y) return undefined

  const [x, y] = areaValueOf(state)
  const typed = Number(input.field.value)

  return keep(changed(state, input.part === AREA_X ? typed : x, input.part === AREA_Y ? typed : y).state)
})

const inputOf = (axis: Axis) => colorAreaShape.part(
  (state) => [areaValueOf(state)[axis === AREA_X ? 0 : 1]] as const,
  ([value]) => ({ min: 0, max: MAX, step: 1, value, 'aria-orientation': axis === AREA_X ? 'horizontal' : 'vertical' }),
)

export const colorAreaWidget = defineWidget({
  state: colorAreaShape,

  step: [pressing, releasing, pointed, stepping, changing],

  output: {
    root: colorAreaShape.part(
      (state) => areaValueOf(state),
      ([x, y]) => ({ style: { '--color-area-x': x / MAX, '--color-area-y': y / MAX } }),
    ),
    x: inputOf(AREA_X),
    y: inputOf(AREA_Y),
  },
})
