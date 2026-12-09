import { act, controlled, defineWidget, idOf, internal, keep, listening, pointer, presence, Result, state } from '@vega-ui/core'

export const TRIGGER = 'trigger'
export const CONTENT = 'content'

const CHANGE_HIDDEN = 'changeHidden'

export const collapsibleShape = state({
  options: {
    contentId: undefined as string | undefined,
    onChangeHidden: undefined as ((hidden: boolean) => void) | undefined,
  },
  owns: { open: controlled(false) },
  internal: { shown: internal(null as readonly undefined[] | null), closing: internal([] as readonly undefined[]), reported: internal(undefined as boolean | undefined) },
  parts: [TRIGGER, CONTENT],
})

type CollapsibleSnapshot = typeof collapsibleShape.__snapshot

const OPEN: readonly undefined[] = [undefined]
const CLOSED: readonly undefined[] = []

const openOf = (state: CollapsibleSnapshot) => (state.open ? OPEN : CLOSED)

const isExpanded = (state: CollapsibleSnapshot) => (state.shown ?? openOf(state)).length > 0

export const isHidden = (state: CollapsibleSnapshot) => !isExpanded(state) && state.closing.length === 0

const contentIdOf = (state: CollapsibleSnapshot) => state.options.contentId ?? idOf(state, CONTENT)

const pressing = listening<CollapsibleSnapshot>([pointer.press], (state, input) => {
  if (!input.is(pointer.press) || input.part !== TRIGGER) return undefined

  return keep(collapsibleShape.open.set(state, !isExpanded(state)))
})

const content = presence<CollapsibleSnapshot>({
  part: CONTENT,
  open: { get: openOf },
  shown: collapsibleShape.shown,
  closing: collapsibleShape.closing,
  controlled: { get: (state) => collapsibleShape.open.controlled(state) },
  reveal: (state) => ({ keys: OPEN, state: collapsibleShape.open.set(state, true) }),
})

const animating = content([pressing])

const reported = (result: Result<CollapsibleSnapshot>) => {
  const hidden = isHidden(result.state)
  if (hidden === result.state.reported) return result

  return { ...result, state: collapsibleShape.reported.set(result.state, hidden), actions: [...result.actions, act.emit(CHANGE_HIDDEN, hidden)] }
}

const reporting = listening<CollapsibleSnapshot>(animating.listens ?? [], (state, input) => {
  const result = animating(state, input)
  if (!result) return undefined

  return reported(result)
})

export const collapsibleWidget = defineWidget({
  state: collapsibleShape,

  step: [reporting],

  output: {
    trigger: collapsibleShape.part(
      (state) => [isExpanded(state), contentIdOf(state)] as const,
      ([expanded, contentId]) => ({ 'aria-expanded': expanded, 'aria-controls': contentId, 'data-open': expanded }),
    ),
    content: {
      ...collapsibleShape.part(
        (state) => [isHidden(state), isExpanded(state), contentIdOf(state)] as const,
        ([hidden, expanded, contentId]) => ({ id: contentId, hidden: hidden ? 'until-found' : undefined, 'data-open': expanded }),
      ),
      live: collapsibleShape.part(
        (state) => [isHidden(state), isExpanded(state)] as const,
        ([hidden, expanded]) => ({ hidden: hidden ? 'until-found' : undefined, 'data-open': expanded ? 'true' : 'false' }),
      ),
    },
  },
})
