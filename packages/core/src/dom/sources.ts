import { normalizationsOf, Orientation, readsCrossAxis } from '../input/normalize'
import type { Input, InputSpec } from '../input/spec'
import type { DomEvent, Source } from './context'

export type { DomEvent } from './context'

export interface Heard {
  readonly events: readonly DomEvent[]
  readonly handlers: ReadonlyMap<DomEvent, Source>
  readonly pages: readonly Source[]
}

const ALWAYS: readonly DomEvent[] = ['focusin', 'focusout']

const heardByListens = new WeakMap<readonly InputSpec[], Heard>()

export const heardFrom = (listens: readonly InputSpec[]): Heard => {
  const known = heardByListens.get(listens)
  if (known) return known

  const sources = new Set(listens.flatMap((spec) => spec.sources?.() ?? []))
  const handlers = new Map<DomEvent, Source>()
  const pages: Source[] = []
  for (const source of sources) {
    if (source.event) handlers.set(source.event, source)
    if (source.page) pages.push(source)
  }
  const heard = { events: [...handlers.keys(), ...ALWAYS], handlers, pages }
  heardByListens.set(listens, heard)

  return heard
}

export const eventsFor = (listens: readonly InputSpec[]) => heardFrom(listens).events

export const spins = (listens: readonly InputSpec[]) => listens.some((spec) => spec.type === 'pointer' && spec.name === 'spin')

export const same = (first: InputSpec, second: InputSpec) => first.type === second.type && first.name === second.name

const sharesSource = (first: InputSpec, second: InputSpec) => {
  const theirs = second.sources?.() ?? []
  return (first.sources?.() ?? []).some((source) => theirs.includes(source))
}

export const delivers = (listens: readonly InputSpec[], spec: InputSpec) => {
  if (!spec.sources) return true

  return listens.some((declared) => same(declared, spec) || sharesSource(declared, spec))
}

export const hears = (listens: readonly InputSpec[], input: Input<unknown>, orientation?: Orientation) => {
  if (input.type !== 'key') return delivers(listens, input)

  const candidates = orientation === undefined ? [input] : normalizationsOf(input, orientation, readsCrossAxis(listens))

  return candidates.some((candidate) => listens.some((declared) => candidate.is(declared)))
}
