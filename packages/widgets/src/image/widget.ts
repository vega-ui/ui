import { defineWidget, internal, keep, lifecycle, listening, state, Step } from '@vega-ui/core'
import * as browser from '@vega-ui/core/browser'

export enum ImageStatus {
  INITIAL = 'initial',
  ERROR = 'error',
  LOADED = 'loaded'
}

const imageShape = state({
  options: { src: undefined as string | undefined, fallbackSrc: undefined as string | undefined },
  owns: {},
  follows: ['src'],
  internal: { status: internal(ImageStatus.INITIAL), failed: internal(false) },
})

type ImageSnapshot = typeof imageShape.__snapshot

const loading = listening<ImageSnapshot>([browser.load, browser.error], (state, input) => {
  if (input.is(browser.load)) return keep(imageShape.status.set(state, ImageStatus.LOADED))
  if (!input.is(browser.error)) return undefined

  return keep(imageShape.failed.set(imageShape.status.set(state, ImageStatus.ERROR), true))
})

const following: Step<ImageSnapshot> = (state, input) => {
  if (!input.is(lifecycle.options)) return undefined

  return keep(imageShape.failed.set(imageShape.status.set(state, ImageStatus.INITIAL), false))
}

export const imageWidget = defineWidget({
  state: imageShape,

  step: [loading, following],

  output: {
    root: imageShape.part(
      (state) => [state.status, state.failed, state.options.src, state.options.fallbackSrc] as const,
      ([status, failed, src, fallbackSrc]) => ({ 'data-status': status, src: failed && fallbackSrc !== undefined ? fallbackSrc : src }),
    ),
  },
})
