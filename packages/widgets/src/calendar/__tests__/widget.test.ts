import { describe, expect, it, vi } from 'vitest'
import { act, browser, key, lifecycle, pointer } from '@vega-ui/core'
import { simulate } from '@vega-ui/core/test'
import { gregorianCalendar } from '@vega-ui/i18n'
import { FOCUS } from '../../grid'
import { SHOW } from '../../dates'
import { SNAP_NEXT, SNAP_PREVIOUS } from '../../snap-scroller'
import { CalendarOptions, CLOSE_VIEW, createCalendar, DAYS, DAYS_SCROLLER, MONTH_VIEW_BUTTON, MONTHS, NEXT, NEXT_BUTTON, PICK, PREVIOUS, PREVIOUS_BUTTON, TOGGLE_VIEW, YEAR_VIEW_BUTTON, YEARS, YEARS_SCROLLER } from '../widget'

const options = (overrides: Partial<CalendarOptions> = {}): CalendarOptions => ({
  calendar: gregorianCalendar,
  today: '2026-03-10',
  min: undefined,
  max: undefined,
  isDisabled: () => false,
  selected: [],
  autoFocus: undefined,
  disabled: false,
  yearsPerPage: 12,
  granularity: 'day',
  selection: 'single',
  ...overrides,
})

describe('Critical User Paths', () => {
  it('shows the month of the focused day, otherwise of the selected day, otherwise of today', () => {
    const calendar = createCalendar()

    expect(calendar.monthOf(simulate(calendar, options()).state)).toBe('2026-03-01')
    expect(calendar.monthOf(simulate(calendar, options({ selected: ['2026-05-20'] })).state)).toBe('2026-05-01')
    expect(calendar.monthOf(simulate(calendar, options({ selected: ['2026-05-20'], defaultFocusedDate: '2026-07-04' })).state)).toBe('2026-07-01')
  })

  it('pages months in the day view and pages of years in the year view', () => {
    const calendar = createCalendar()
    const onChangeFocusedDate = vi.fn()
    const widget = simulate(calendar, options({ defaultFocusedDate: '2026-01-31', onChangeFocusedDate }))

    widget.send(NEXT)
    expect(widget.state.focusedDate).toBe('2026-02-28')
    expect(onChangeFocusedDate).toHaveBeenLastCalledWith('2026-02-28')

    widget.send(TOGGLE_VIEW, { value: 'year' })
    expect(widget.state.view).toBe('year')
    expect(calendar.focusedYearOf(widget.state)).toBe('2026-01-01')

    widget.send(NEXT).send(NEXT).send(PREVIOUS)
    expect(calendar.focusedYearOf(widget.state)).toBe('2038-01-01')
    expect(widget.state.focusedDate).toBe('2026-02-28')
  })

  it('opens the month and year views with a press of their buttons, and goes back to the days on a second press', () => {
    const calendar = createCalendar()
    const widget = simulate(calendar, options({ defaultFocusedDate: '2026-01-15' }))

    widget.send(pointer.press, { part: MONTH_VIEW_BUTTON })
    expect(widget.state.view).toBe('month')

    widget.send(pointer.press, { part: YEAR_VIEW_BUTTON })
    expect(widget.state.view).toBe('year')

    widget.send(pointer.press, { part: YEAR_VIEW_BUTTON })
    expect(widget.state.view).toBe('day')
  })

  it('pages with a press of the previous and next buttons, and leaves a press elsewhere alone', () => {
    const calendar = createCalendar()
    const widget = simulate(calendar, options({ defaultFocusedDate: '2026-01-15' }))

    widget.send(pointer.press, { part: NEXT_BUTTON }).send(pointer.press, { part: NEXT_BUTTON }).send(pointer.press, { part: PREVIOUS_BUTTON })
    expect(widget.state.focusedDate).toBe('2026-02-15')

    expect(widget.send(pointer.press).answer).toBe('pass')
  })

  it('pages years from the focused day when the calendar opens in the year view', () => {
    const calendar = createCalendar()
    const widget = simulate(calendar, options({ defaultFocusedDate: '2026-01-15', defaultView: 'year' }))

    widget.send(NEXT)

    expect(calendar.focusedYearOf(widget.state)).toBe('2038-01-01')
  })

  it('steps a month to the same day or the nearest available one, within min and max and across the years', () => {
    const stepped = (focused: string, step: typeof NEXT | typeof PREVIOUS, overrides: Partial<CalendarOptions> = {}) =>
      simulate(createCalendar(), options({ defaultFocusedDate: focused, ...overrides })).send(step).state.focusedDate
    const disabling = (...dates: string[]) => ({ isDisabled: (date: string) => dates.includes(date) })

    expect(stepped('2026-01-15', NEXT, disabling('2026-02-15'))).toBe('2026-02-16')
    expect(stepped('2026-01-15', NEXT, disabling('2026-02-15', '2026-02-16'))).toBe('2026-02-14')
    expect(stepped('2026-01-31', NEXT, disabling('2026-02-28'))).toBe('2026-02-27')
    expect(stepped('2026-01-15', NEXT, { max: '2026-02-10' })).toBe('2026-02-10')
    expect(stepped('2026-01-15', PREVIOUS)).toBe('2025-12-15')
    expect(stepped('2026-12-15', NEXT)).toBe('2027-01-15')
  })

  it('focuses today moved inside min and max when no day is focused or selected', () => {
    const calendar = createCalendar()

    expect(calendar.focusedOf(simulate(calendar, options({ today: '2026-03-20', min: '2026-03-25' })).state)).toBe('2026-03-25')
    expect(calendar.focusedOf(simulate(calendar, options({ today: '2026-03-20', max: '2026-03-10' })).state)).toBe('2026-03-10')
  })

  it('picks a month and a year and returns to the days at the same day', () => {
    const onChangeView = vi.fn()
    const widget = simulate(createCalendar(), options({ defaultFocusedDate: '2026-03-15', onChangeView }))

    widget.send(TOGGLE_VIEW, { value: 'month' }).send(PICK, { value: '2026-05-01' })
    expect(widget.state.view).toBe('day')
    expect(widget.state.focusedDate).toBe('2026-05-15')

    widget.send(TOGGLE_VIEW, { value: 'year' }).send(PICK, { value: '2028-01-01' })
    expect(widget.state.view).toBe('day')
    expect(widget.state.focusedDate).toBe('2028-05-15')
    expect(onChangeView.mock.calls.map(([view]) => view)).toEqual(['month', 'day', 'year', 'day'])
  })

  it('closes the month and year views with Escape and leaves Escape alone in the day view', () => {
    const widget = simulate(createCalendar(), options())

    widget.send(key.escape)
    expect(widget.answer).toBe('pass')

    widget.send(TOGGLE_VIEW, { value: 'month' }).send(key.escape)
    expect(widget.state.view).toBe('day')
    expect(widget.answer).toBe('handled')
  })

  it('sends the focus to the focused day of the days when a view closes, also when its toggle is pressed again', () => {
    const widget = simulate(createCalendar(), options({ defaultFocusedDate: '2026-03-15' }))

    widget.send(TOGGLE_VIEW, { value: 'year' })
    expect(widget.actions).toEqual([])

    widget.send(PICK, { value: '2028-01-01' })
    expect(widget.actions).toEqual([act.send(DAYS, FOCUS, { key: '2028-03-15' }), act.awaitAnimations(YEARS)])

    widget.send(TOGGLE_VIEW, { value: 'month' }).send(key.escape)
    expect(widget.actions).toEqual([act.send(DAYS, FOCUS, { key: '2028-03-15' }), act.awaitAnimations(MONTHS)])

    widget.send(TOGGLE_VIEW, { value: 'month' }).send(TOGGLE_VIEW, { value: 'month' })
    expect(widget.state.view).toBe('day')
    expect(widget.actions).toEqual([act.send(DAYS, FOCUS, { key: '2028-03-15' }), act.awaitAnimations(MONTHS)])

    widget.send(CLOSE_VIEW)
    expect(widget.actions).toEqual([])
  })

  it('rests on the months in month granularity: steps years, returns to the months and focuses the month', () => {
    const calendar = createCalendar()
    const widget = simulate(calendar, options({ granularity: 'month', defaultFocusedDate: '2026-03-01' }))

    expect(calendar.requestedOf(widget.state)).toBe('month')
    expect(calendar.mountedOf(widget.state, 'month')).toBe(true)

    widget.send(NEXT)
    expect(widget.state.focusedDate).toBe('2027-03-01')

    widget.send(pointer.press, { part: MONTH_VIEW_BUTTON })
    expect(calendar.viewOf(widget.state)).toBe('month')

    widget.send(TOGGLE_VIEW, { value: 'year' }).send(PICK, { value: '2030-01-01' })
    expect(calendar.viewOf(widget.state)).toBe('month')
    expect(widget.state.focusedDate).toBe('2030-03-01')
    expect(widget.actions).toEqual([act.send(MONTHS, FOCUS, { key: '2030-03-01' }), act.awaitAnimations(YEARS)])

    widget.send(TOGGLE_VIEW, { value: 'year' }).send(key.escape)
    expect(calendar.viewOf(widget.state)).toBe('month')
    expect(widget.send(key.escape).answer).toBe('pass')
  })
})

describe('Edge Cases', () => {
  it('starts with the empty value of its selection mode, or with the default value', () => {
    const calendar = createCalendar()

    expect(calendar.valueOf(simulate(calendar, options()).state)).toBe('')
    expect(calendar.valueOf(simulate(calendar, options({ selection: 'range' })).state)).toEqual(['', ''])
    expect(calendar.valueOf(simulate(calendar, options({ selection: 'multiple' })).state)).toEqual([])
    expect(calendar.valueOf(simulate(calendar, options({ selection: 'range', defaultValue: ['2026-03-01', ''] })).state)).toEqual(['2026-03-01', ''])
  })

  it('waits again for a leaving view the connection lost', () => {
    const calendar = createCalendar()
    const widget = simulate(calendar, options()).send(lifecycle.connect)
    widget.send(pointer.press, { part: MONTH_VIEW_BUTTON }).send(pointer.press, { part: MONTH_VIEW_BUTTON })

    widget.send(lifecycle.connect)
    expect(widget.actions).toEqual([act.awaitAnimations(MONTHS)])
    widget.send(browser.animationEnd, { part: MONTHS })
    expect(calendar.mountedOf(widget.state, 'month')).toBe(false)
  })

  it('keeps a closed view mounted until its exit animations end, also when the parent closes it', () => {
    const calendar = createCalendar()
    const widget = simulate(calendar, options({ view: 'month' })).send(lifecycle.connect)
    expect(calendar.mountedOf(widget.state, 'month')).toBe(true)

    widget.setOptions(options({ view: 'year' }))
    expect(widget.actions).toEqual([act.awaitAnimations(MONTHS)])
    expect(calendar.mountedOf(widget.state, 'month')).toBe(true)
    expect(calendar.mountedOf(widget.state, 'year')).toBe(true)

    widget.send(browser.animationEnd, { part: MONTHS })
    expect(calendar.mountedOf(widget.state, 'month')).toBe(false)

    widget.setOptions(options({ view: 'day' })).setOptions(options({ view: 'year' }))
    widget.send(browser.animationEnd, { part: YEARS })
    expect(calendar.mountedOf(widget.state, 'year')).toBe(true)
  })

  it('scrolls the scroller of the shown view along with the page, when there is one', () => {
    const widget = simulate(createCalendar(), options())

    widget.send(PREVIOUS)
    expect(widget.actions).toEqual([act.send(DAYS, SHOW, { key: widget.state.focusedDate })])

    widget.observe({ daysScrolled: true }).send(PREVIOUS)
    expect(widget.actions).toEqual([act.send(DAYS_SCROLLER, SNAP_PREVIOUS), act.send(DAYS, SHOW, { key: widget.state.focusedDate })])

    widget.send(TOGGLE_VIEW, { value: 'year' }).observe({ yearsScrolled: true }).send(NEXT)
    expect(widget.actions).toEqual([act.send(YEARS_SCROLLER, SNAP_NEXT)])
  })

  it('hides the step buttons in the months, past min and max, and disables them with the calendar', () => {
    const calendar = createCalendar()
    const render = (state: typeof widget.state, step: 'previous' | 'next') => calendar.output[step].render(calendar.output[step].select(state, undefined as never))
    const widget = simulate(calendar, options({ min: '2026-03-01', max: '2026-04-01' }))

    expect(render(widget.state, 'previous')).toEqual({ disabled: true, 'data-visible': undefined })
    expect(render(widget.state, 'next')).toEqual({ disabled: false, 'data-visible': true })

    widget.send(NEXT)
    expect(render(widget.state, 'previous')).toEqual({ disabled: false, 'data-visible': true })
    expect(render(widget.state, 'next')).toEqual({ disabled: true, 'data-visible': undefined })

    widget.send(TOGGLE_VIEW, { value: 'month' })
    expect(render(widget.state, 'previous')).toEqual({ disabled: true, 'data-visible': undefined })

    widget.send(TOGGLE_VIEW, { value: 'year' })
    expect(render(widget.state, 'next')).toEqual({ disabled: false, 'data-visible': true })

    widget.setOptions(options({ min: '2026-03-01', max: '2026-04-01', disabled: true }))
    expect(render(widget.state, 'next')).toEqual({ disabled: true, 'data-visible': true })
  })

  it('reads the days of a controlled view as the months in month granularity', () => {
    const onChangeView = vi.fn()
    const calendar = createCalendar()
    const widget = simulate(calendar, options({ granularity: 'month', view: 'day', onChangeView, defaultFocusedDate: '2026-03-01' })).send(lifecycle.connect)

    expect(calendar.viewOf(widget.state)).toBe('month')

    widget.send(NEXT)
    expect(widget.state.focusedDate).toBe('2027-03-01')
    expect(onChangeView).not.toHaveBeenCalled()
  })

  it('goes back to the new base view when the granularity changes', () => {
    const calendar = createCalendar()
    const onChangeView = vi.fn()
    const widget = simulate(calendar, options({ granularity: 'month', onChangeView, defaultFocusedDate: '2026-03-01' })).send(lifecycle.connect)
    expect(calendar.viewOf(widget.state)).toBe('month')

    widget.setOptions(options({ granularity: 'day', onChangeView, defaultFocusedDate: '2026-03-01' }))
    expect(calendar.viewOf(widget.state)).toBe('day')
    expect(onChangeView).not.toHaveBeenCalled()
  })

  it('steps years in the months of month granularity within min and max', () => {
    const calendar = createCalendar()
    const render = (state: typeof widget.state, step: 'previous' | 'next') => calendar.output[step].render(calendar.output[step].select(state, undefined as never))
    const widget = simulate(calendar, options({ granularity: 'month', defaultView: 'month', defaultFocusedDate: '2026-11-01', min: '2025-06-15', max: '2027-02-10' }))

    expect(render(widget.state, 'previous')).toEqual({ disabled: false, 'data-visible': true })

    widget.send(NEXT)
    expect(widget.state.focusedDate).toBe('2027-02-01')
    expect(render(widget.state, 'next')).toEqual({ disabled: true, 'data-visible': undefined })

    widget.send(PREVIOUS).send(PREVIOUS)
    expect(widget.state.focusedDate).toBe('2025-06-01')
    expect(render(widget.state, 'previous')).toEqual({ disabled: true, 'data-visible': undefined })
  })

  it('clamps the picked day to min and max', () => {
    const widget = simulate(createCalendar(), options({ defaultFocusedDate: '2026-03-15', max: '2026-04-10' }))

    widget.send(TOGGLE_VIEW, { value: 'month' }).send(PICK, { value: '2026-04-01' })

    expect(widget.state.focusedDate).toBe('2026-04-10')
  })

  it('requests the focus of the view that opens and of the days when it closes', () => {
    const calendar = createCalendar()

    expect(calendar.requestedOf(simulate(calendar, options({ defaultView: 'month' })).state)).toBe('day')
    expect(calendar.requestedOf(simulate(calendar, options({ defaultView: 'month', autoFocus: true })).state)).toBe('month')

    const widget = simulate(calendar, options())
    widget.send(TOGGLE_VIEW, { value: 'year' })
    expect(calendar.requestedOf(widget.state)).toBe('year')

    widget.send(CLOSE_VIEW)
    expect(calendar.requestedOf(widget.state)).toBe('day')
    expect(widget.state.view).toBe('day')
  })
})

describe('Accessibility', () => {
  it('focuses an opened view, and the base view only with autoFocus', () => {
    const calendar = createCalendar()
    const focuses = (state: typeof widget.state) => (['day', 'month', 'year'] as const).filter((view) => calendar.focusesOf(state, view))
    const widget = simulate(calendar, options({ granularity: 'month' }))

    expect(focuses(widget.state)).toEqual([])
    expect(focuses(simulate(calendar, options({ granularity: 'month', autoFocus: true })).state)).toEqual(['month'])
    expect(focuses(widget.send(TOGGLE_VIEW, { value: 'year' }).state)).toEqual(['year'])
    expect(focuses(simulate(calendar, options()).send(TOGGLE_VIEW, { value: 'month' }).state)).toEqual(['month'])
  })

  it('disables the button of the base view in month granularity', () => {
    const calendar = createCalendar()
    const disabled = (state: typeof widget.state) => [calendar.output.monthView, calendar.output.yearView].map((part) => part.render(part.select(state, undefined as never)).disabled)
    const widget = simulate(calendar, options({ granularity: 'month' }))

    expect(disabled(widget.state)).toEqual([true, false])
    expect(disabled(simulate(calendar, options()).state)).toEqual([false, false])
  })

  it('presses the button of the shown view and releases it when the days come back', () => {
    const calendar = createCalendar()
    const pressed = (state: typeof widget.state) => [calendar.output.monthView, calendar.output.yearView].map((part) => part.render(part.select(state, undefined as never))['aria-pressed'])
    const widget = simulate(calendar, options())

    expect(pressed(widget.state)).toEqual([false, false])

    widget.send(TOGGLE_VIEW, { value: 'month' })
    expect(pressed(widget.state)).toEqual([true, false])

    widget.send(TOGGLE_VIEW, { value: 'year' })
    expect(pressed(widget.state)).toEqual([false, true])

    widget.send(CLOSE_VIEW)
    expect(pressed(widget.state)).toEqual([false, false])
  })
})
