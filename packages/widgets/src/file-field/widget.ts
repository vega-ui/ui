import { command, defineWidget, internal, keep, listening, state, Step } from '@vega-ui/core'
import * as act from '@vega-ui/core/act'
import * as browser from '@vega-ui/core/browser'
import * as pointer from '@vega-ui/core/pointer'
import * as text from '@vega-ui/core/text'

export const INPUT = 'input'

export const CLEAR = 'clear'

export const ACCEPT_FILES = command<{ readonly files: readonly File[] }>()('acceptFiles')

export const fileFieldShape = state({
  options: {
    disabled: false as boolean,
    onChangeFiles: undefined as ((files: readonly File[]) => void) | undefined,
  },
  owns: {},
  internal: { files: internal([] as readonly File[]) },
  parts: [INPUT, CLEAR],
})

type FileFieldSnapshot = typeof fileFieldShape.__snapshot

const changed = (state: FileFieldSnapshot, files: readonly File[]) => fileFieldShape.files.set(state, files)

const choosing = listening<FileFieldSnapshot>([text.change], (state, input) => {
  if (!input.is(text.change) || input.part !== INPUT || !input.files) return undefined

  return keep(changed(state, input.files), [act.emit('changeFiles', input.files)])
})

const receiving: Step<FileFieldSnapshot> = (state, input) => {
  if (!input.is(ACCEPT_FILES) || state.options.disabled) return undefined

  return keep(changed(state, input.files), [act.setFiles(INPUT, input.files), act.emit('changeFiles', input.files)])
}

const clearing = listening<FileFieldSnapshot>([pointer.press], (state, input) => {
  if (!input.is(pointer.press) || input.part !== CLEAR) return undefined

  return keep(changed(state, []), [act.setFiles(INPUT, []), act.emit('changeFiles', []), act.focusPart(INPUT)])
})

const resetting = listening<FileFieldSnapshot>([browser.reset], (state, input) => {
  if (!input.is(browser.reset) || state.files.length === 0) return undefined

  return keep(changed(state, []), [act.emit('changeFiles', [])])
})

export const fileFieldWidget = defineWidget({
  state: fileFieldShape,

  step: [choosing, receiving, clearing, resetting],

  output: {
    value: fileFieldShape.part(
      (state) => [state.files.length === 0, state.options.disabled] as const,
      ([empty, disabled]) => ({ 'data-placeholder': empty || undefined, 'data-disabled': disabled || undefined }),
    ),
    clear: fileFieldShape.part(
      (state) => [state.files.length === 0] as const,
      ([empty]) => ({ hidden: empty }),
    ),
  },
})
