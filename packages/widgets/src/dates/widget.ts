import { Collection, command, controlled, defineWidget, Entry, Field, GridIntent, handled, IDLE_GESTURE, internal, keep, key, lifecycle, listening, matching, mod, nav, Part, state, Step, watch, Watch } from '@vega-ui/core'
import * as act from '@vega-ui/core/act'
import * as pointer from '@vega-ui/core/pointer'
import { CalendarSystem, gregorianCalendar } from '@vega-ui/i18n'
import { compare as compareStrings, createKeyMatcher, parseISODate } from '@vega-ui/utils'
import { createGridLayouts, createGridLogic, GridBaseOptions, GridCellData, gridInternal, GridKeys, GridLayoutCell, gridOptions, GridSelection, GridValue, keysOf } from '../grid'
import { DateAvailability, isDateAvailable } from './isDateAvailable'
import { CalendarSelection, CalendarValue } from './types'

export type PeriodValue = CalendarValue<CalendarSelection>

export type PeriodIntent = GridIntent | 'yearUp' | 'yearDown'

export interface PeriodCellData extends GridCellData {
  readonly date?: string
}

export type PeriodEntry = Entry<string, PeriodCellData>

export interface PeriodContext extends DateAvailability {
  readonly calendar: CalendarSystem
  readonly weekStartsOn: number
  isCellDisabled(date: string): boolean
}

export interface PeriodRules {
  tabStop(focused: string, candidates: readonly (string | undefined)[], context: PeriodContext): string | undefined
  navigate?(intent: PeriodIntent, from: string, context: PeriodContext): string | undefined
  show?(date: string, active: string | undefined, context: PeriodContext): string | undefined
  resolve?(date: string, context: PeriodContext): string | undefined
  page?(from: string, offset: number, context: PeriodContext): string | undefined
  pageEdge?(from: string, origin: string, period: number, edge: 'start' | 'end', context: PeriodContext): string | undefined
}

export const SHOW = command('show')
export const FOCUS_DATE = command('focusDate')

export const PAGES = 'pages'

export const FOLLOWING = 'following'

const SHIFT_PAGE_UP = key.with(nav.pageBackward, mod.shift)
const SHIFT_PAGE_DOWN = key.with(nav.pageForward, mod.shift)

const isDate = (date: unknown): date is string => typeof date === 'string' && parseISODate(date) !== undefined

const keyLists = new WeakMap<readonly string[], readonly string[]>()

const keysOfValue = (value: PeriodValue): GridValue<string> => {
  if (!Array.isArray(value)) return isDate(value) ? value : null

  const cached = keyLists.get(value)
  if (cached) return cached

  const keys = value.every((key) => isDate(key)) ? value : value.filter(isDate)
  keyLists.set(value, keys)

  return keys
}

export const periodValueOf = (selection: GridSelection | undefined, keys: readonly string[]): PeriodValue => {
  if (selection === 'single') return keys[0] ?? ''
  if (selection === 'range') return [keys[0] ?? '', keys[1] ?? '']

  return [...keys]
}

const available = (date: string, context: PeriodContext) => (isDateAvailable(date, context) ? date : undefined)

interface OutsideDays {
  readonly entries: readonly PeriodEntry[]
  readonly dates: ReadonlyMap<string, string>
  readonly keysByDate: ReadonlyMap<string, readonly string[]>
  readonly shown: ReadonlySet<string>
}

const outsideDaysByEntries = new WeakMap<readonly PeriodEntry[], OutsideDays>()

const outsideDaysOf = (entries: readonly PeriodEntry[]): OutsideDays => {
  const cached = outsideDaysByEntries.get(entries)
  if (cached) return cached

  const keys = new Set(entries.map((entry) => entry.key))
  const shown = new Set(entries.filter((entry) => entry.data.date === undefined).map((entry) => entry.key))
  const dates = new Map<string, string>()
  const keysByDate = new Map<string, string[]>()
  const laid = entries.map((entry) => {
    const { date } = entry.data
    if (date === undefined) return entry

    dates.set(entry.key, date)
    keysByDate.set(date, [...(keysByDate.get(date) ?? []), entry.key])
    if (keys.has(date)) return entry

    keys.add(date)
    return { key: date, data: entry.data }
  })

  const found = { entries: laid, dates, keysByDate, shown }
  outsideDaysByEntries.set(entries, found)

  return found
}

interface PeriodOptionsBase extends GridBaseOptions<string> {
  readonly entries: readonly PeriodEntry[]
  readonly calendar: CalendarSystem
  readonly weekStartsOn: number
  readonly today: string | undefined
  readonly autoFocus: boolean | undefined
  readonly disabledDates: GridKeys<string> | undefined
  readonly period?: number
}

const periodOptions = (): PeriodOptionsBase => ({ ...gridOptions<string>(), calendar: gregorianCalendar, weekStartsOn: 0, today: undefined, autoFocus: undefined, disabledDates: undefined, period: undefined })

const createPeriodShape = (collectionOf: (options: PeriodOptionsBase) => Collection<string>) => state({
  options: periodOptions(),
  owns: {
    value: controlled('' as PeriodValue, (options: PeriodOptionsBase & { defaultValue?: PeriodValue }) => options.defaultValue ?? periodValueOf(options.selection, [])),
    focusedDate: controlled(undefined as string | undefined),
  },
  follows: ['today'],
  internal: { ...gridInternal<string>(), origin: internal(undefined as string | undefined) },
  observes: { paged: matching(PAGES, '*'), following: matching(FOLLOWING, '*') },
  collection: collectionOf,
  parts: [PAGES, FOLLOWING],
})

export type PeriodShape = ReturnType<typeof createPeriodShape>

export type PeriodSnapshot = PeriodShape['__snapshot']

export type PeriodOptions = PeriodSnapshot['options']

interface ContextInputs {
  readonly entries: readonly PeriodEntry[]
  readonly cells: readonly GridLayoutCell<string>[] | undefined
  readonly calendar: CalendarSystem
  readonly weekStartsOn: number
  readonly min: string | undefined
  readonly max: string | undefined
  readonly disabledDates: GridKeys<string> | undefined
}

const sameContext = (first: ContextInputs, second: ContextInputs) =>
  first.entries === second.entries && first.cells === second.cells && first.calendar === second.calendar && first.weekStartsOn === second.weekStartsOn && first.min === second.min && first.max === second.max && first.disabledDates === second.disabledDates

export const createPeriodPicker = (rules: PeriodRules) => {
  const layouts = createGridLayouts<string>()

  let contextFor: { inputs: ContextInputs; context: PeriodContext } | undefined

  const contextOf = (inputs: ContextInputs): PeriodContext => {
    if (contextFor && sameContext(contextFor.inputs, inputs)) return contextFor.context

    const { entries, cells = [], calendar, weekStartsOn, min, max, disabledDates } = inputs
    const disabledCells = new Set([...outsideDaysOf(entries).entries.filter((entry) => entry.data.disabled).map((entry) => entry.key), ...cells.filter((cell) => cell.disabled).map((cell) => cell.key)])
    contextFor = { inputs, context: { calendar, weekStartsOn, from: min, to: max, isDisabled: createKeyMatcher(disabledDates), isCellDisabled: (date) => disabledCells.has(date) } }

    return contextFor.context
  }

  let unavailableFor: { context: PeriodContext; matches: (key: string, disabled: boolean) => boolean } | undefined

  const unavailableOf = (context: PeriodContext) => {
    if (unavailableFor && unavailableFor.context === context) return unavailableFor.matches

    unavailableFor = { context, matches: (key, disabled) => disabled || !isDate(key) || !isDateAvailable(key, context) }

    return unavailableFor.matches
  }

  const shape = createPeriodShape((options) => {
    const isExcluded = unavailableOf(contextOf(options))

    return layouts.layoutFor({ entries: outsideDaysOf(options.entries).entries, cells: options.cells, compare: options.compare ?? compareStrings, isExcluded }).layout.collection
  })

  type State = PeriodSnapshot

  const context = (state: State) => contextOf(state.options)

  const navigationContext = (state: State): PeriodContext => {
    const found = context(state)
    if (state.following) return found

    const { shown } = outsideDaysOf(state.options.entries)
    return { ...found, isCellDisabled: (date) => found.isCellDisabled(date) || !shown.has(date) }
  }

  const keyed: Field<State, GridValue<string>> = {
    name: 'value',
    get: (state) => keysOfValue(state.value),
    set: (state, keys) => shape.value.set(state, periodValueOf(state.options.selection, keysOf(keys))),
  }

  const selectedOf = (state: State) => keysOf(keyed.get(state))

  const focusedOf = (state: State) => state.focusedDate ?? selectedOf(state)[0] ?? state.options.today

  const originOf = (state: State) => state.origin ?? focusedOf(state)

  const originated = (state: State) => (state.origin === undefined ? shape.origin.set(state, focusedOf(state)) : state)

  const actives = new WeakMap<object, string | undefined>()

  const activeOf = (state: State) => {
    if (actives.has(state)) return actives.get(state)

    const focused = focusedOf(state)
    const found = focused === undefined ? undefined : rules.tabStop(focused, [...selectedOf(state), state.options.today], context(state))
    actives.set(state, found)

    return found
  }

  const active: Field<State, string | undefined> = {
    name: 'active',
    get: activeOf,
    set: (state, date) => (date === undefined ? state : shape.focusedDate.set(state, date)),
  }

  const pageEdgeOf = (state: State, intent: PeriodIntent, from: string) => {
    const { period } = state.options
    if (intent !== 'gridStart' && intent !== 'gridEnd') return undefined
    if (!state.paged || !rules.pageEdge || period === undefined) return undefined

    const origin = originOf(state)
    if (origin === undefined) return undefined

    return rules.pageEdge(from, origin, period, intent === 'gridStart' ? 'start' : 'end', context(state))
  }

  const logic = createGridLogic<State, string>({
    active,
    value: keyed,
    anchor: shape.anchor,
    extension: shape.extension,
    gesture: shape.gesture,
    layouts,
    isDisabled: (state, date) => context(state).isDisabled(date),
    isEmpty: (_state, key) => !isDate(key),
    next: (state, intent, from, found) => {
      const target = pageEdgeOf(state, intent, from) ?? (rules.navigate ? rules.navigate(intent, from, navigationContext(state)) : found)
      return state.options.getNextKey ? state.options.getNextKey(intent, from, target) : target
    },
  })

  const outsideDateOf = (state: State, target: string | undefined) => (target === undefined ? undefined : outsideDaysOf(state.options.entries).dates.get(target))

  const outside = listening<State>([pointer.down, pointer.dragOver, pointer.press], (state, input) => {
    const date = outsideDateOf(state, input.key)
    if (date === undefined || !logic.navigable(state, date)) return undefined

    if (input.is(pointer.down)) return keep(logic.selection.press(shape.gesture.set(state, IDLE_GESTURE), date))
    if (input.is(pointer.dragOver)) return keep(logic.selection.drag(state, date))
    if (!input.is(pointer.press) || input.inside || shape.gesture.get(state).phase === 'dragged') return undefined

    return keep(logic.selection.toggle(logic.activate(state, date), date), [act.focus(date)])
  })

  const withOutsideKeys = (state: State, dates: Iterable<string>) => {
    const { keysByDate } = outsideDaysOf(state.options.entries)
    return [...dates].flatMap((date) => [date, ...(keysByDate.get(date) ?? [])])
  }

  const outsideWatch = (watched: Watch<State, string>): Watch<State, string> => {
    if (watched.kind === 'shared') return watched
    if (watched.kind === 'keys') return watch.keys((state: State) => withOutsideKeys(state, watched.read(state)))

    return watch.keys((state: State) => {
      const date = watched.read(state)
      return date == null ? [] : withOutsideKeys(state, [date])
    })
  }

  const cell: Part<State, string, PeriodCellData> = {
    select: (state, target, data) => {
      const date = data?.date ?? outsideDateOf(state, target)
      if (date === undefined) return logic.output.cell.select(state, target, data)

      const [tabIndex, ...shown] = logic.output.cell.select(state, date, data)
      return [tabIndex === 0 ? -1 : tabIndex, ...shown]
    },
    render: logic.output.cell.render,
    watch: logic.output.cell.watch?.map(outsideWatch),
  }

  const show = rules.show ?? ((date, _active, current) => available(date, current))
  const resolve = rules.resolve ?? available

  const focusing = (state: State, target: string | undefined) => (target === undefined ? handled(state) : handled(logic.activate(state, target), [act.focus(target)]))

  const commands: Step<State> = (state, input) => {
    if (input.is(SHOW) && input.key !== undefined) {
      const target = show(input.key, activeOf(state), context(state))
      return keep(target === undefined ? logic.activateWithin(state, input.keys ?? []) : logic.activate(state, target))
    }

    if (input.is(FOCUS_DATE) && input.key !== undefined) return focusing(state, resolve(input.key, context(state)))

    if (input.is(lifecycle.connect)) {
      const target = state.options.autoFocus ? logic.tabStop(state) : undefined
      return keep(originated(state), target === undefined ? [] : [act.focus(target)])
    }

    if (input.is(lifecycle.options)) return keep(originated(state))

    return undefined
  }

  const moveFrom = (state: State, target: (from: string) => string | undefined) => {
    const from = activeOf(state)
    if (from === undefined) return handled(state)

    const to = target(from)
    return focusing(state, to === from ? undefined : to)
  }

  const paging = listening<State>([SHIFT_PAGE_UP, SHIFT_PAGE_DOWN, nav.pageBackward, nav.pageForward], (state, input) => {
    const up = input.is(SHIFT_PAGE_UP)
    if ((up || input.is(SHIFT_PAGE_DOWN)) && rules.navigate) {
      const navigate = rules.navigate
      return moveFrom(state, (from) => navigate(up ? 'yearUp' : 'yearDown', from, navigationContext(state)))
    }

    const { period } = state.options
    const backward = input.is(nav.pageBackward)
    if ((!backward && !input.is(nav.pageForward)) || !state.paged || !rules.page || period === undefined) return undefined

    const page = rules.page
    return moveFrom(state, (from) => page(from, backward ? -period : period, context(state)))
  })

  const { steps, invariants, output, ...view } = logic

  return {
    ...defineWidget({ state: shape, step: [commands, paging, outside, ...steps], output: { ...output, cell }, invariants }),
    ...view,
    activeOf,
    focusedOf,
    originOf,
    emptyOptions: periodOptions(),
  }
}
