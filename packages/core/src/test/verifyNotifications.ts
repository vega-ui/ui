import { sameSelection } from '../output'
import { PaintedSelections, verify } from '../widget/verify'
import type { Bound } from '../dom/connect'

const CHANNELS = ['props', 'live'] as const

const verifyUnpainted = ({ key, output, data }: Bound<unknown>, painted: PaintedSelections | undefined, state: unknown) => {
  for (const channel of CHANNELS) {
    const previous = painted?.[channel]
    const definition = output[channel]
    if (!previous || !definition) continue

    if (!sameSelection(previous.selected, definition.select(state, key, data))) throw new Error(`The ${channel} output for "${String(key)}" changed without a notification: the part's watch misses what it selects`)
  }
}

export const verifyNotifications = (enabled: boolean) => verify(enabled, verifyUnpainted)
