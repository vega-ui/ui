import { describe, expect, it, vi } from 'vitest'
import { browser, createInput, key, layout, lifecycle, nav, pointer, text } from '../input'
import { controlled, internal, state } from '../state'
import { simulate } from '../test'
import { createWidget, defineWidget, InvariantError } from '../widget'
import { act, handled, keep, listening } from '../step'
import { watch } from '../output'
import { fruits, listbox, shape } from './fixtures/listbox'

const forward = createInput<string>(nav.forward)

type ListboxState = typeof listbox.shape.__snapshot

const watchedOption = {
  ...listbox.output.option,
  watch: [watch.key((state: ListboxState) => state.active), watch.keys((state: ListboxState) => state.value), watch.shared((state: ListboxState) => state.collection)],
}

const subscribeAll = (widget: ReturnType<typeof createWidget<typeof listbox.shape>>, part: typeof listbox.output.option) => {
  const notified: string[] = []
  for (const fruit of fruits) {
    widget.render(part, fruit.id)
    widget.subscribePart(part, fruit.id, () => {
      widget.render(part, fruit.id)
      notified.push(fruit.id)
    })
  }
  return notified
}

describe('Critical User Paths', () => {
  it('reports a changed owned value through onChangeX once per transaction and ignores unchanged ones', () => {
    const onChangeActive = vi.fn()
    const onChangeValue = vi.fn()
    const widget = createWidget(listbox, { items: fruits, mode: 'single', onChangeActive, onChangeValue }, { id: 'widget' })

    widget.dispatch(forward)

    expect(onChangeActive).toHaveBeenCalledExactlyOnceWith('apple')
    expect(onChangeValue).not.toHaveBeenCalled()

    widget.setOptions({ items: fruits, mode: 'single', active: 'fig', onChangeActive, onChangeValue })

    expect(widget.state.active).toBe('fig')
    expect(onChangeActive).toHaveBeenCalledOnce()
  })

  it('keeps a reported controlled value until the parent answers with setOptions', () => {
    const onChangeActive = vi.fn()
    const widget = createWidget(listbox, { items: fruits, mode: 'single', active: 'banana', onChangeActive }, { id: 'widget' })
    const before = widget.state.collection

    widget.dispatch(forward)
    expect(onChangeActive).toHaveBeenCalledExactlyOnceWith('date')
    expect(widget.state.active).toBe('date')

    widget.setOptions({ items: fruits, mode: 'single', active: 'banana', onChangeActive })
    expect(widget.state.active).toBe('banana')

    widget.setOptions({ items: fruits, mode: 'single', active: 'date', onChangeActive })
    expect(widget.state.active).toBe('date')
    expect(widget.state.collection).toBe(before)
    expect(onChangeActive).toHaveBeenCalledOnce()
  })

  it('renders a part again only when its selected inputs change', () => {
    const widget = createWidget(listbox, { items: fruits, mode: 'single' }, { id: 'widget' })
    const apple = widget.render(listbox.output.option, 'apple')
    const fig = widget.render(listbox.output.option, 'fig')

    widget.dispatch(forward)

    expect(widget.render(listbox.output.option, 'fig')).toBe(fig)
    expect(widget.render(listbox.output.option, 'apple')).not.toBe(apple)
    expect(widget.render(listbox.output.option, 'apple')).toMatchObject({ 'data-active': true })
  })

  it('renders a part for a key from the item data the caller passes in place of the registered one', () => {
    const flagged = defineWidget({
      state: shape,
      step: [],
      output: { option: shape.part((state, key, data?: { disabled: boolean }) => [data ? data.disabled : state.collection.disabled.has(key)] as const, ([disabled]) => ({ 'aria-disabled': disabled || undefined })) },
    })
    const widget = createWidget(flagged, { items: fruits, mode: 'single' }, { id: 'widget' })
    const enabled = widget.render(flagged.output.option, 'cherry', { disabled: false })

    expect(enabled).toEqual({ 'aria-disabled': undefined })
    expect(widget.render(flagged.output.option, 'cherry', { disabled: false })).toBe(enabled)
    expect(widget.render(flagged.output.option, 'kiwi', { disabled: true })).toEqual({ 'aria-disabled': true })
    expect(widget.render(flagged.output.option, 'cherry')).toEqual({ 'aria-disabled': true })
  })

  it('hands a changed followed option to the steps, names the changed options, and keeps other option changes silent', () => {
    const followed = state({ options: { page: 0, label: '' }, owns: { count: controlled(0) }, follows: ['page'], internal: { seen: internal([] as (readonly string[] | undefined)[]) } })
    const pager = defineWidget({
      state: followed,
      step: [(current, input) => (input.is(lifecycle.options) ? keep(followed.seen.set(current, [...current.seen, input.changed])) : undefined)],
      output: {},
    })
    const widget = createWidget(pager, { page: 0, label: '' }, { id: 'pager' })

    widget.setOptions({ page: 0, label: 'next' })
    widget.setOptions({ page: 2, label: 'next' })
    widget.setOptions({ page: 3, label: 'next', count: 1 })

    expect(widget.state.seen).toEqual([['page'], ['count', 'page']])
  })

  it('changes an owned value from outside as a parent would: sets and reports it when uncontrolled, only reports it when controlled, and hands the change to the steps', () => {
    const counted = state({ options: {}, owns: { count: controlled(0) }, internal: { seen: internal([] as (readonly string[] | undefined)[]) } })
    const counter = defineWidget({
      state: counted,
      step: [(current, input) => (input.is(lifecycle.options) ? keep(counted.seen.set(current, [...current.seen, input.changed]), [act.restoreFocus()]) : undefined)],
      output: {},
    })
    const onChangeCount = vi.fn()
    const free = createWidget(counter, { onChangeCount }, { id: 'free' })

    expect(free.change('count', 2).actions).toEqual([act.restoreFocus()])
    expect(free.change('count', 2)).toMatchObject({ answer: 'pass' })
    expect(free.state).toMatchObject({ count: 2, seen: [['count']] })
    expect(onChangeCount).toHaveBeenCalledExactlyOnceWith(2)

    const held = createWidget(counter, { count: 1, onChangeCount }, { id: 'held' })
    held.change('count', 3)

    expect(held.state).toMatchObject({ count: 1, seen: [] })
    expect(onChangeCount).toHaveBeenLastCalledWith(3)
  })
})

describe('Error handling', () => {
  it('never reports an owned value from setOptions, and a strict widget refuses a step that changes one on lifecycle.options', () => {
    const counted = state({ options: { page: 0 }, owns: { count: controlled(0) }, follows: ['page'] })
    const counter = defineWidget({
      state: counted,
      step: [(current, input) => (input.is(lifecycle.options) ? keep(counted.count.set(current, current.count + 1)) : undefined)],
      output: {},
    })
    const onChangeCount = vi.fn()
    const widget = createWidget(counter, { page: 0, onChangeCount }, { id: 'counter' })

    widget.setOptions({ page: 1, onChangeCount })

    expect(onChangeCount).not.toHaveBeenCalled()
    expect(() => createWidget(counter, { page: 0 }, { id: 'counter', strict: true }).setOptions({ page: 1 })).toThrow('count')
  })

  it('refuses in a simulation an input the DOM adapter would not deliver, because no step declares it', () => {
    const onlyKeys = defineWidget({ state: shape, step: [listening([key.escape], (state) => handled(state))] })
    const simulation = simulate(onlyKeys, { items: fruits, mode: 'single' })

    expect(() => simulation.send(pointer.press, { key: 'apple' })).toThrow(/does not listen to pointer press/)
    expect(() => simulation.send(key.tab)).toThrow(/does not listen to key Tab/)
    expect(() => simulation.send(key.escape)).not.toThrow()
  })

  it('presses an item in a simulation of a widget that only listens to the press, like the adapter does', () => {
    const onlyPress = defineWidget({ state: shape, step: [listening([pointer.press], (state, input) => handled(shape.active.set(state, input.key as string)))] })

    expect(simulate(onlyPress, { items: fruits, mode: 'single' }).pressAt('fig').state.active).toBe('fig')
  })

  it('refuses in a simulation an input the adapter listens for on the page when no step declares it, like a form reset', () => {
    const onlyKeys = defineWidget({ state: shape, step: [listening([key.escape, browser.reset], (state) => handled(state))] })
    const simulation = simulate(onlyKeys, { items: fruits, mode: 'single' })

    expect(() => simulation.send(layout.resize)).toThrow(/does not listen to layout resize/)
    expect(() => simulation.send(layout.viewport)).toThrow(/does not listen to layout viewport/)
    expect(() => simulation.send(text.select)).toThrow(/does not listen to text select/)
    expect(() => simulation.send(browser.reset)).not.toThrow()
  })

  it('keeps the previous state when a step throws and reports the error outside strict mode', () => {
    const onError = vi.fn()
    const broken = defineWidget({
      state: shape,
      step: [() => { throw new Error('boom') }],
      output: {},
    })
    const widget = createWidget(broken, { items: fruits, mode: 'single', defaultActive: 'apple' }, { id: 'widget', onError })

    const dispatched = widget.dispatch(forward)

    expect(dispatched).toEqual({ answer: 'pass', actions: [] })
    expect(widget.state.active).toBe('apple')
    expect(onError).toHaveBeenCalledOnce()
  })

  it('hands an error a change callback throws to onError, and still notifies the rest and returns the actions', () => {
    const error = new Error('boom')
    const onError = vi.fn()

    const pair = state({ options: {}, owns: { first: controlled(0), second: controlled(0) } })
    const both = defineWidget({
      state: pair,
      step: [(current) => handled(pair.second.set(pair.first.set(current, 1), 1), [act.focusPart('end')])],
      output: {},
    })
    const onChangeSecond = vi.fn()
    const listener = vi.fn()
    const widget = createWidget(both, { onChangeFirst: () => { throw error }, onChangeSecond }, { id: 'pair', onError })
    widget.subscribe(listener)

    expect(widget.dispatch(createInput(nav.forward))).toEqual({ answer: 'handled', actions: [act.focusPart('end')] })
    expect(onError).toHaveBeenCalledExactlyOnceWith(error, undefined)
    expect(onChangeSecond).toHaveBeenCalledExactlyOnceWith(1)
    expect(listener).toHaveBeenCalledOnce()
    expect(createWidget(both, { onChangeFirst: () => { throw error } }, { id: 'pair' }).dispatch(createInput(nav.forward)).answer).toBe('handled')
    expect(() => createWidget(both, { onChangeFirst: () => { throw error } }, { id: 'pair', strict: true }).dispatch(createInput(nav.forward))).toThrow(error)
  })

  it('hands to onError what an invariant, the options or a part throws, and keeps the previous state and attributes outside strict mode', () => {
    const error = new Error('boom')
    const onError = vi.fn()
    const throwing = defineWidget({
      state: shape,
      step: [(current, input) => (input.is(nav.forward) ? handled(shape.active.set(current, 'banana'), [act.focusPart('end')]) : undefined)],
      invariants: { broken: { check: (current) => { if (current.active === 'banana') throw error; return true }, repair: (current) => current } },
    })
    const selecting = { select: (current: typeof shape.__snapshot) => { if (current.active === 'cherry') throw error; return [current.active] }, render: ([active]: readonly unknown[]) => ({ 'data-active': active }) }
    const widget = createWidget(throwing, { items: fruits, mode: 'single', defaultActive: 'apple' }, { id: 'widget', onError })

    expect(widget.dispatch(forward)).toEqual({ answer: 'pass', actions: [] })
    expect(widget.state.active).toBe('apple')
    expect(widget.setOptions({ items: null as never, mode: 'single' })).toEqual({ answer: 'pass', actions: [] })
    expect(widget.state.options.items).toBe(fruits)
    expect(widget.render(selecting)).toEqual({ 'data-active': 'apple' })
    widget.setOptions({ items: fruits, mode: 'single', active: 'cherry' })
    expect(widget.render(selecting)).toEqual({ 'data-active': 'apple' })
    expect(onError).toHaveBeenCalledTimes(3)
    expect(() => createWidget(throwing, { items: fruits, mode: 'single' }, { id: 'widget', strict: true }).dispatch(forward)).toThrow(error)
  })

  it('throws in strict mode on an invariant a step breaks and repairs it otherwise', () => {
    const breaking = defineWidget({ state: shape, step: [(current) => handled(shape.active.set(current, 'cherry'))], invariants: listbox.invariants })

    expect(() => createWidget(breaking, { items: fruits, mode: 'single' }, { id: 'widget', strict: true }).dispatch(forward)).toThrow(InvariantError)

    const lenient = createWidget(breaking, { items: fruits, mode: 'single' }, { id: 'widget', onRepair: vi.fn() })
    lenient.dispatch(forward)
    expect(lenient.state.active).toBe('apple')
  })

  it('repairs an invariant the options break, in strict mode too, and hands the repair the snapshot before', () => {
    const onRepair = vi.fn()
    const widget = createWidget(listbox, { items: fruits, mode: 'single', defaultActive: 'cherry' }, { id: 'widget', strict: true, onRepair })
    expect(widget.state.active).toBe('apple')
    expect(onRepair).toHaveBeenCalledWith(expect.objectContaining({ invariant: 'activeExists' }))

    widget.setOptions({ items: fruits.filter((fruit) => fruit.id !== 'apple'), mode: 'single' })
    expect(widget.state.active).toBe('banana')

    const repair = vi.fn((current: typeof shape.__snapshot) => shape.active.set(current, null))
    const watched = defineWidget({ state: shape, invariants: { activeExists: { check: listbox.invariants.activeExists.check, repair } } })
    const previous = createWidget(watched, { items: fruits, mode: 'single', defaultActive: 'apple' }, { id: 'widget', strict: true })
    const before = previous.state
    previous.setOptions({ items: fruits.filter((fruit) => fruit.id !== 'apple'), mode: 'single' })
    expect(repair).toHaveBeenCalledWith(expect.anything(), before)
  })

  it('never repairs a value the parent controls, and a strict widget does not blame a later step for it', () => {
    const onRepair = vi.fn()
    const widget = createWidget(listbox, { items: fruits, mode: 'multiple', value: ['cherry'] }, { id: 'widget', onRepair })

    expect(widget.state.value).toEqual(['cherry'])
    expect(onRepair).toHaveBeenCalledWith(expect.objectContaining({ invariant: 'valueSelectable' }))

    const strict = createWidget(listbox, { items: fruits, mode: 'multiple', value: ['cherry'], defaultActive: 'apple' }, { id: 'widget', strict: true })
    strict.dispatch(forward)
    expect(strict.state.active).toBe('banana')
  })

  it('keeps the change a step made to a controlled value when another value is repaired in the same commit', () => {
    const flagged = state({ options: {}, owns: { active: controlled('a') }, internal: { broken: internal(false) } })
    const moving = defineWidget({
      state: flagged,
      step: [(current) => keep(flagged.broken.set(flagged.active.set(current, 'b'), true))],
      invariants: { neverBroken: { check: (current) => !current.broken, repair: (current) => flagged.broken.set(current, false) } },
    })
    const onChangeActive = vi.fn()
    const widget = createWidget(moving, { active: 'a', onChangeActive }, { id: 'moving', onRepair: vi.fn() })

    widget.dispatch(createInput(nav.forward))

    expect(widget.state.broken).toBe(false)
    expect(onChangeActive).toHaveBeenCalledExactlyOnceWith('b')
  })
})

describe('Edge Cases', () => {
  it('throws in strict mode when a part output changes for a key its watch does not name', () => {
    const partial = { ...listbox.output.option, watch: [watch.key((state: ListboxState) => state.active)] }
    const widget = createWidget(listbox, { items: fruits, mode: 'multiple' }, { id: 'widget', strict: true })
    subscribeAll(widget, partial)
    widget.dispatch(forward)

    expect(() => widget.dispatch(createInput(key.space))).toThrow('The output for "apple" changed without a notification')
  })

  it('keeps the snapshot and notifies nobody when new options have the same content', () => {
    const listener = vi.fn()
    const widget = createWidget(listbox, { items: fruits, mode: 'single' }, { id: 'widget' })
    const before = widget.state
    widget.subscribe(listener)

    widget.setOptions({ items: fruits, mode: 'single' })

    expect(widget.state).toBe(before)
    expect(listener).not.toHaveBeenCalled()
  })

  it('starts an owned value from its initial function of the options unless the parent controls it', () => {
    const counted = state({ options: { items: [] as string[] }, owns: { count: controlled(0, ({ items }: { items: string[] }) => (items.length > 0 ? items.length : undefined)) } })
    const counter = defineWidget({ state: counted, step: [], output: {} })

    expect(createWidget(counter, { items: ['a', 'b'] }, { id: 'counter' }).state.count).toBe(2)
    expect(createWidget(counter, { items: ['a', 'b'], count: 5 }, { id: 'counter' }).state.count).toBe(5)
    expect(createWidget(counter, { items: [] }, { id: 'counter' }).state.count).toBe(0)
  })

  it('does not notify or rerun invariants when a step returns the same state', () => {
    const listener = vi.fn()
    const widget = createWidget(defineWidget({ state: shape, step: [(state) => handled(state)], output: {} }), { items: fruits, mode: 'single' }, { id: 'widget' })
    widget.subscribe(listener)

    widget.dispatch(forward)

    expect(listener).not.toHaveBeenCalled()
  })

  it('forgets what it rendered for an item once the item leaves the collection', () => {
    const widget = createWidget(listbox, { items: fruits, mode: 'single' }, { id: 'widget' })
    const apple = widget.render(listbox.output.option, 'apple')
    const fig = widget.render(listbox.output.option, 'fig')
    const root = widget.render(listbox.output.root)

    widget.setOptions({ items: fruits.filter((fruit) => fruit.id !== 'apple'), mode: 'single' })
    widget.setOptions({ items: fruits, mode: 'single' })

    expect(widget.render(listbox.output.option, 'apple')).not.toBe(apple)
    expect(widget.render(listbox.output.option, 'fig')).toBe(fig)
    expect(widget.render(listbox.output.root)).toBe(root)
  })
})

describe('Performance', () => {
  it('notifies only the keys whose watched values changed', () => {
    const widget = createWidget(listbox, { items: fruits, mode: 'multiple' }, { id: 'widget' })
    const notified = subscribeAll(widget, watchedOption)

    widget.dispatch(forward)
    expect(notified).toEqual(['apple'])

    notified.length = 0
    widget.dispatch(forward)
    expect(notified.sort()).toEqual(['apple', 'banana'])

    notified.length = 0
    widget.dispatch(createInput(key.space))
    expect(notified).toEqual(['banana'])
  })

  it('notifies every key when a shared value changes and every key of a part without a watch', () => {
    const widget = createWidget(listbox, { items: fruits, mode: 'single' }, { id: 'widget' })
    const watched = subscribeAll(widget, watchedOption)
    const unwatched = subscribeAll(widget, listbox.output.option)

    widget.dispatch(forward)
    expect(watched).toEqual(['apple'])
    expect(unwatched).toHaveLength(fruits.length)

    watched.length = 0
    widget.setOptions({ items: fruits.slice(1), mode: 'single' })
    expect(watched).toHaveLength(fruits.length)
  })
})
