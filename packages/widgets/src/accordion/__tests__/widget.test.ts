import { describe, expect, it, vi } from 'vitest'
import { simulate } from '@vega-ui/core/test'
import { accordionWidget, isOpen, TOGGLE_ITEM } from '../widget'

const itemsOf = (...values: string[]) => values.map((value) => ({ key: value, data: undefined }))

describe('Critical User Paths', () => {
  it('keeps one item open, or several in order of opening when multiple', () => {
    const single = simulate(accordionWidget, { multiple: false, items: itemsOf('one', 'two') })
    single.send(TOGGLE_ITEM, { value: 'one', to: true }).send(TOGGLE_ITEM, { value: 'two', to: true })
    expect(single.state.expanded).toEqual(['two'])

    const multiple = simulate(accordionWidget, { multiple: true, items: itemsOf('one', 'two') })
    multiple.send(TOGGLE_ITEM, { value: 'two', to: true }).send(TOGGLE_ITEM, { value: 'one', to: true }).send(TOGGLE_ITEM, { value: 'two', to: true })
    expect(multiple.state.expanded).toEqual(['two', 'one'])

    multiple.send(TOGGLE_ITEM, { value: 'two', to: false })
    expect(multiple.state.expanded).toEqual(['one'])
  })
})

describe('Edge Cases', () => {
  it('shows only the first given item in the order of the items open without multiple, like details with a name, and reports no change for it', () => {
    const onChangeExpanded = vi.fn()
    const widget = simulate(accordionWidget, { multiple: false, items: itemsOf('one', 'two', 'three'), expanded: ['three', 'two'], onChangeExpanded })

    expect(['one', 'two', 'three'].map((value) => isOpen(widget.state, value))).toEqual([false, true, false])
    expect(widget.state.expanded).toEqual(['three', 'two'])
    expect(onChangeExpanded).not.toHaveBeenCalled()

    widget.send(TOGGLE_ITEM, { value: 'three', to: false })
    expect(onChangeExpanded).not.toHaveBeenCalled()

    widget.send(TOGGLE_ITEM, { value: 'two', to: false })
    expect(onChangeExpanded).toHaveBeenCalledExactlyOnceWith([])

    const unregistered = simulate(accordionWidget, { multiple: false, items: [], defaultExpanded: ['three', 'two'] })
    expect(['two', 'three'].map((value) => isOpen(unregistered.state, value))).toEqual([false, true])

    const multiple = simulate(accordionWidget, { multiple: true, items: itemsOf('one', 'two', 'three'), defaultExpanded: ['three', 'two'] })
    expect(['one', 'two', 'three'].map((value) => isOpen(multiple.state, value))).toEqual([false, true, true])
  })
})
