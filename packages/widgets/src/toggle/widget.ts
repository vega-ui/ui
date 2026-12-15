import { controlled, defineWidget, keep, listening, state } from '@vega-ui/core'
import * as pointer from '@vega-ui/core/pointer'

const toggleShape = state({
  options: {},
  owns: { pressed: controlled(false) },
})

const pressing = listening<typeof toggleShape.__snapshot>([pointer.press], (state, input) => {
  if (!input.is(pointer.press)) return undefined

  return keep(toggleShape.pressed.set(state, !state.pressed))
})

export const toggleWidget = defineWidget({
  state: toggleShape,

  step: [pressing],

  output: {
    root: toggleShape.part((state) => [state.pressed] as const, ([pressed]) => ({ 'aria-pressed': pressed, 'data-pressed': pressed || undefined })),
  },
})
