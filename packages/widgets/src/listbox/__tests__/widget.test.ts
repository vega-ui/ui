import { describe, expect, it, vi } from 'vitest'
import { act, browser, createInput, createWidget, focus, key, measure, mod, nav, pointer, renderPart, ROOT, SelectionMode, text, timer, TYPEAHEAD } from '@vega-ui/core'
import { simulate } from '@vega-ui/core/test'
import { HIDDEN, isSelected, ListboxEntry } from '../items'
import { listboxWidget } from '../widget'

const letters: readonly ListboxEntry[] = [
  { key: 'a', data: { value: 'a', label: 'Alpha' } },
  { key: 'b', data: { value: 'b', label: 'Beta', disabled: true } },
  { key: 'c', data: { value: 'c', label: 'Gamma' } },
  { key: 'd', data: { value: 'd', label: 'Delta' } },
]

const single = { items: letters, mode: 'single' as SelectionMode, disabled: false, typeahead: true }
const multiple = { ...single, mode: 'multiple' as SelectionMode }

const fruits: readonly ListboxEntry[] = [
  { key: 'alpha', data: { value: 'alpha', label: 'Alpha' } },
  { key: 'bravo', data: { value: 'bravo', label: 'Bravo', disabled: true } },
  { key: 'avocado', data: { value: 'avocado', label: 'Avocado' } },
  { key: 'banana', data: { value: 'banana', label: 'Banana' } },
]

describe('Critical User Paths', () => {
  it('starts from the first enabled autoFocus option when the focus enters, ahead of the selected value', () => {
    const marked = letters.map((entry) => (entry.key === 'b' || entry.key === 'd' ? { ...entry, data: { ...entry.data, autoFocus: true } } : entry))
    const listbox = simulate(listboxWidget, { ...single, items: marked, value: 'c' })

    listbox.send(focus.enter)

    expect(listbox.state.active).toBe('d')
    expect(listbox.state.value).toBe('c')
    expect(listbox.actions).toEqual([act.reveal('d')])
  })

  it('starts from the selected value when the focus enters and reveals it', () => {
    const listbox = simulate(listboxWidget, { ...single, value: 'c' })

    listbox.send(focus.enter)

    expect(listbox.state.active).toBe('c')
    expect(listbox.actions).toEqual([act.reveal('c')])
  })

  it('selects the active option by value with Space and Enter', () => {
    const listbox = simulate(listboxWidget, single)

    listbox.send(focus.enter).send(key.space)
    expect(listbox.state.value).toBe('a')

    listbox.send(key.arrowDown).send(key.enter)
    expect(listbox.state.active).toBe('c')
    expect(listbox.state.value).toBe('c')
  })

  it('collects values in multiple mode and reports them to the parent', () => {
    const onChangeValue = vi.fn()
    const listbox = simulate(listboxWidget, { ...multiple, onChangeValue })

    listbox.send(focus.enter).send(key.space).send(key.arrowDown).send(key.space)
    expect(listbox.state.value).toEqual(['a', 'c'])
    expect(onChangeValue).toHaveBeenLastCalledWith(['a', 'c'])

    listbox.send(key.space)
    expect(listbox.state.value).toEqual(['a'])
  })

  it('tells the hidden select about each value the user selects, by every move in single mode, but never about one the parent sets', () => {
    const selectsValues = (values: string[]) => expect.arrayContaining([act.selectValues(HIDDEN, values)])
    const numbers: readonly ListboxEntry[] = [{ key: 'one', data: { value: 1, label: 'One' } }, { key: 'two', data: { value: 2, label: 'Two' } }]
    const listbox = simulate(listboxWidget, { ...single, items: numbers, value: 1 })

    listbox.send(focus.enter).send(key.arrowDown)
    expect(listbox.actions).toEqual(selectsValues(['2']))

    listbox.setOptions({ ...single, items: numbers, value: 1 })
    expect(listbox.actions).toEqual([])

    listbox.type('t')
    expect(listbox.actions).toEqual(selectsValues(['2']))

    listbox.pressAt('one')
    expect(listbox.actions).toEqual(selectsValues(['1']))

    const several = simulate(listboxWidget, multiple)
    several.send(focus.enter).send(key.space).send(key.arrowDown)
    expect(several.actions).not.toEqual(selectsValues(['a']))

    several.send(key.space)
    expect(several.actions).toEqual(selectsValues(['a', 'c']))
  })

  it('restores the default value on a form reset and puts it quietly back into the hidden select the reset cleared, leaving a value the parent controls to the parent', () => {
    const listbox = simulate(listboxWidget, { ...multiple, defaultValue: ['a'] })

    listbox.pressAt('c').send(browser.reset)
    expect(listbox.state.value).toEqual(['a'])
    expect(listbox.actions).toEqual([act.restoreValues(HIDDEN, ['a'])])

    const empty = simulate(listboxWidget, single)
    empty.pressAt('c').send(browser.reset)
    expect(empty.state.value).toBeNull()

    const onChangeValue = vi.fn()
    const controlled = simulate(listboxWidget, { ...multiple, value: ['c'], onChangeValue })
    controlled.send(browser.reset)
    expect(controlled.state.value).toEqual(['c'])
    expect(onChangeValue).not.toHaveBeenCalled()
    expect(controlled.actions).toEqual([act.restoreValues(HIDDEN, ['c'])])
  })

  it('selects every enabled option with Mod+A and clears the selection with Mod+A when all of them are selected', () => {
    const listbox = simulate(listboxWidget, { ...multiple, defaultValue: ['a'] })

    listbox.send(key.with(key.a, mod.mod))
    expect(listbox.state.value).toEqual(['a', 'c', 'd'])

    listbox.send(key.with(key.a, mod.mod))
    expect(listbox.state.value).toEqual([])
  })

  it('follows the values the browser fills into the hidden select, keeping only those of enabled options, without telling the hidden select back', () => {
    const onChangeValue = vi.fn()
    const listbox = simulate(listboxWidget, { ...multiple, onChangeValue })

    listbox.send(text.change, { part: HIDDEN, values: ['c', 'b', 'x', 'a'] })
    expect(listbox.state.value).toEqual(['c', 'a'])
    expect(onChangeValue).toHaveBeenCalledExactlyOnceWith(['c', 'a'])
    expect(listbox.actions).toEqual([])

    const one = simulate(listboxWidget, { ...single, defaultValue: 'a' })
    one.send(text.change, { part: HIDDEN, values: ['d'] })
    expect(one.state.value).toBe('d')

    one.send(text.change, { part: HIDDEN, values: [''] })
    expect(one.state.value).toBe('d')
  })

  it('passes the focus the hidden select gets, as an invalid form reports it, to the list', () => {
    const listbox = simulate(listboxWidget, single)

    listbox.send(focus.enter, { part: HIDDEN })
    expect(listbox.actions).toEqual([act.focusPart(ROOT)])
    expect(listbox.state.active).toBeNull()
  })

  it('keeps a controlled value until the parent updates it', () => {
    const onChangeValue = vi.fn()
    const listbox = simulate(listboxWidget, { ...single, value: 'a', onChangeValue })

    listbox.pressAt('c')
    expect(onChangeValue).toHaveBeenCalledExactlyOnceWith('c')
    expect(listbox.state.value).toBe('c')

    listbox.setOptions({ ...single, value: 'a', onChangeValue })
    expect(listbox.state.value).toBe('a')

    listbox.setOptions({ ...single, value: null, onChangeValue })
    expect(listbox.state.value).toBeNull()
    expect(isSelected(listbox.state, 'a')).toBe(false)
  })

  it('selects the option the keyboard moves to, like a native select with size, skipping disabled options and stopping at the ends', () => {
    const onChangeValue = vi.fn()
    const listbox = simulate(listboxWidget, { ...single, items: [{ key: 'z', data: { value: 'z', label: 'Zeta', disabled: true } }, ...letters], onChangeValue })

    listbox.send(focus.enter)
    expect(listbox.state.active).toBe('a')
    expect(listbox.state.value).toBeNull()

    listbox.send(key.arrowDown)
    expect(listbox.state).toMatchObject({ active: 'c', value: 'c' })

    listbox.send(key.arrowDown).send(key.arrowDown)
    expect(listbox.state).toMatchObject({ active: 'd', value: 'd' })

    listbox.send(key.arrowUp).send(key.arrowUp).send(key.arrowUp)
    expect(listbox.state).toMatchObject({ active: 'a', value: 'a' })

    listbox.send(key.end)
    expect(listbox.state).toMatchObject({ active: 'd', value: 'd' })

    listbox.send(key.home)
    expect(listbox.state).toMatchObject({ active: 'a', value: 'a' })

    listbox.send(key.pageDown).send(measure.done, { measured: { name: 'roving.pageForward', parts: {}, items: [] } })
    expect(listbox.state).toMatchObject({ active: 'd', value: 'd' })

    expect(onChangeValue.mock.calls).toEqual([['c'], ['d'], ['c'], ['a'], ['d'], ['a'], ['d']])
  })

  it('selects the first option with Home while the focus rests on it unselected', () => {
    const listbox = simulate(listboxWidget, single).send(focus.enter).send(key.home)

    expect(listbox.state).toMatchObject({ active: 'a', value: 'a' })
  })

  it('moves the active option without selecting it on hover, like a native select with size', () => {
    const onChangeValue = vi.fn()
    const listbox = simulate(listboxWidget, { ...single, onChangeValue })

    listbox.send(pointer.hover, { key: 'c' })

    expect(listbox.state.active).toBe('c')
    expect(onChangeValue).not.toHaveBeenCalled()
  })

  it('starts from the first selected option in list order in multiple mode and toggles with Space and Enter without losing the others', () => {
    const onChangeValue = vi.fn()
    const listbox = simulate(listboxWidget, { ...multiple, defaultValue: ['d', 'c'], onChangeValue })

    expect(renderPart(listboxWidget.output.root, listbox.state, undefined as never).attrs['aria-multiselectable']).toBe(true)

    listbox.send(focus.enter)
    expect(listbox.state.active).toBe('c')

    listbox.send(key.home)
    expect(onChangeValue).not.toHaveBeenCalled()

    listbox.send(key.space)
    expect(onChangeValue).toHaveBeenLastCalledWith(['d', 'c', 'a'])

    listbox.send(key.enter)
    expect(onChangeValue).toHaveBeenLastCalledWith(['d', 'c'])
  })

  it('extends the selection with Shift and the arrows, Space or Mod+End, and selects every enabled option with Mod+A', () => {
    const extended = (...inputs: Parameters<typeof key.with>[]) => {
      const listbox = simulate(listboxWidget, multiple).send(focus.enter)
      for (const [spec, ...mods] of inputs) listbox.send(key.with(spec, ...mods))
      return listbox.state
    }

    expect(extended([key.arrowDown, mod.shift])).toMatchObject({ active: 'c', value: ['c'] })
    expect(extended([key.end], [key.arrowUp, mod.shift])).toMatchObject({ active: 'c', value: ['c'] })
    expect(extended([key.space], [key.end], [key.space, mod.shift]).value).toEqual(['a', 'c', 'd'])
    expect(extended([key.arrowDown], [key.end, mod.shift, mod.mod]).value).toEqual(['c', 'd'])
    expect(extended([key.a, mod.mod]).value).toEqual(['a', 'c', 'd'])
  })

  it('selects an option found by typed letters, cycles on a repeated letter, skips disabled options and starts a new search once the timer fires', () => {
    const listbox = simulate(listboxWidget, { ...single, items: fruits }).send(focus.enter)

    listbox.type('a')
    expect(listbox.state).toMatchObject({ active: 'avocado', value: 'avocado' })

    listbox.type('a')
    expect(listbox.state).toMatchObject({ active: 'alpha', value: 'alpha' })

    listbox.type('b')
    expect(listbox.state).toMatchObject({ active: 'alpha', value: 'alpha' })

    listbox.send(timer(TYPEAHEAD)).type('b')
    expect(listbox.state).toMatchObject({ active: 'banana', value: 'banana' })
  })

  it('moves the active option with the keyboard and typing without selecting it in multiple mode', () => {
    const onChangeValue = vi.fn()
    const listbox = simulate(listboxWidget, { ...multiple, onChangeValue }).send(focus.enter)

    listbox.send(key.arrowDown).send(key.end).send(key.home).type('g')

    expect(listbox.state.active).toBe('c')
    expect(onChangeValue).not.toHaveBeenCalled()
  })
})

describe('Edge Cases', () => {
  it('renders an option from the data its caller passes in place of the registered one, also before the option registers', () => {
    const listbox = simulate(listboxWidget, { ...single, defaultValue: 'c' })
    const option = (key: string, data: { value: string, disabled?: boolean }) => renderPart(listboxWidget.output.option, listbox.state, key, undefined, data).attrs

    expect(option('new', { value: 'c', disabled: true })).toMatchObject({ 'aria-selected': true, 'aria-disabled': true })
    expect(option('c', { value: 'a' })).toMatchObject({ 'aria-selected': false, 'aria-disabled': undefined })
  })

  it('points the active descendant only at an option that exists, while the parent controls an active key the list lacks', () => {
    const listbox = simulate(listboxWidget, { ...single, active: 'gone' })
    expect(renderPart(listboxWidget.output.root.live, listbox.state, undefined as never).attrs['aria-activedescendant']).toBeUndefined()

    listbox.setOptions({ ...single, active: 'c' })
    expect(renderPart(listboxWidget.output.root.live, listbox.state, undefined as never).attrs['aria-activedescendant']).toBeDefined()
  })

  it('drops the typed letters once the timer fires, even after the list became disabled', () => {
    const listbox = simulate(listboxWidget, single).send(focus.enter)
    listbox.type('g')

    listbox.setOptions({ ...single, disabled: true })
    listbox.send(timer(TYPEAHEAD))
    expect(listbox.state.typed).toBe('')
  })

  it('marks every option sharing a value as selected', () => {
    const twins: readonly ListboxEntry[] = [...letters, { key: 'e', data: { value: 'a', label: 'Alpha again' } }]
    const listbox = simulate(listboxWidget, { ...single, items: twins, value: 'a' })

    expect(isSelected(listbox.state, 'a')).toBe(true)
    expect(isSelected(listbox.state, 'e')).toBe(true)
    expect(isSelected(listbox.state, 'c')).toBe(false)
  })

  it('ignores presses on disabled options', () => {
    const listbox = simulate(listboxWidget, single)

    listbox.pressAt('b')

    expect(listbox.state.value).toBeNull()
    expect(listbox.state.active).toBeNull()
  })

  it('does nothing while disabled', () => {
    const listbox = simulate(listboxWidget, { ...single, disabled: true })

    listbox.send(focus.enter).send(key.arrowDown).send(key.space).pressAt('a')

    expect(listbox.state.active).toBeNull()
    expect(listbox.state.value).toBeNull()
  })

  it('moves the active option to the nearest enabled one once it is disabled, without reporting it', () => {
    const onChangeValue = vi.fn()
    const widget = createWidget(listboxWidget, { ...single, onChangeValue }, { id: 'listbox' })
    const withAlphaDisabled = letters.map((entry) => (entry.key === 'a' ? { ...entry, data: { ...entry.data, disabled: true } } : entry))

    widget.dispatch(createInput(focus.enter))
    expect(widget.state.active).toBe('a')

    widget.setOptions({ ...single, items: withAlphaDisabled, onChangeValue })

    expect(widget.state.active).toBe('c')
    expect(onChangeValue).not.toHaveBeenCalled()
  })

  it('moves the active option to the next one once it is removed, or to the previous one when it was last, in strict mode too', () => {
    const middle = simulate(listboxWidget, { ...single, defaultActive: 'c' })
    middle.setOptions({ ...single, items: letters.filter((entry) => entry.key !== 'c') })
    expect(middle.state.active).toBe('d')

    const last = simulate(listboxWidget, { ...single, defaultActive: 'd' })
    last.setOptions({ ...single, items: letters.filter((entry) => entry.key !== 'd') })
    expect(last.state.active).toBe('c')
  })
})

describe('Performance', () => {
  it('notifies only the option that was active and the one that becomes active on an arrow key', () => {
    const widget = createWidget(listboxWidget, { ...multiple, defaultValue: ['a'] }, { id: 'listbox' })
    widget.change('active', 'c')
    const notified: string[] = []
    for (const letter of letters) widget.subscribePart(listboxWidget.output.option, letter.key, () => notified.push(letter.key))

    widget.dispatch(createInput(nav.forward))

    expect(notified.sort()).toEqual(['c', 'd'])
  })
})
