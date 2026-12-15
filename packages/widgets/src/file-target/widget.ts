import { clipboard, defineWidget, fileDrag, handled, internal, keep, listening, ROOT, state } from '@vega-ui/core'
import * as act from '@vega-ui/core/act'
import { acceptsFile, rejectsDraggedTypes } from './accept'

const fileTargetShape = state({
  options: {
    accept: '' as string,
    multiple: false as boolean,
    disabled: false as boolean,
    onAcceptFiles: undefined as ((files: readonly File[]) => void) | undefined,
    onRejectFiles: undefined as ((files: readonly File[]) => void) | undefined,
  },
  owns: {},
  internal: {
    dragging: internal(false),
    rejecting: internal(false),
  },
  parts: [ROOT],
})

type FileTargetSnapshot = typeof fileTargetShape.__snapshot

const rejectsTypes = (state: FileTargetSnapshot, types: readonly string[]) => {
  if (!state.options.multiple && types.length > 1) return true

  return rejectsDraggedTypes(state.options.accept, types)
}

const split = (state: FileTargetSnapshot, files: readonly File[]) => {
  if (!state.options.multiple && files.length > 1) return { accepted: [], rejected: files }

  return {
    accepted: files.filter((file) => acceptsFile(state.options.accept, file)),
    rejected: files.filter((file) => !acceptsFile(state.options.accept, file)),
  }
}

const received = (state: FileTargetSnapshot, files: readonly File[]) => {
  const { accepted, rejected } = split(state, files)
  const actions = []
  if (accepted.length > 0) actions.push(act.emit('acceptFiles', accepted))
  if (rejected.length > 0) actions.push(act.emit('rejectFiles', rejected))

  return handled(state, actions)
}

const idle = (state: FileTargetSnapshot) => fileTargetShape.rejecting.set(fileTargetShape.dragging.set(state, false), false)

const entering = listening<FileTargetSnapshot>([fileDrag.enter], (state, input) => {
  if (!input.is(fileDrag.enter) || state.options.disabled) return undefined

  const rejecting = rejectsTypes(state, input.fileTypes ?? [])
  const next = fileTargetShape.rejecting.set(fileTargetShape.dragging.set(state, !rejecting), rejecting)

  return handled(next)
})

const hovering = listening<FileTargetSnapshot>([fileDrag.over], (state, input) => {
  if (!input.is(fileDrag.over) || state.options.disabled) return undefined
  if (state.rejecting) return keep(state)

  return handled(state)
})

const leaving = listening<FileTargetSnapshot>([fileDrag.leave], (state, input) => {
  if (!input.is(fileDrag.leave)) return undefined
  if (!state.dragging && !state.rejecting) return undefined

  return keep(idle(state))
})

const dropping = listening<FileTargetSnapshot>([fileDrag.drop], (state, input) => {
  if (!input.is(fileDrag.drop) || state.options.disabled) return undefined

  return received(idle(state), input.files ?? [])
})

const pasting = listening<FileTargetSnapshot>([clipboard.paste], (state, input) => {
  if (!input.is(clipboard.paste) || state.options.disabled) return undefined

  return received(state, input.files ?? [])
})

export const fileTargetWidget = defineWidget({
  state: fileTargetShape,

  step: [entering, hovering, leaving, dropping, pasting],

  output: {
    root: fileTargetShape.part(
      (state) => [state.dragging, state.rejecting, state.options.disabled] as const,
      ([dragging, rejecting, disabled]) => ({ 'data-dragging': dragging || undefined, 'data-rejecting': rejecting || undefined, 'data-disabled': disabled || undefined }),
    ),
  },
})
