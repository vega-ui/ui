import { describe, expect, it, vi } from 'vitest'
import { act, browser, createInput, createWidget, focus, key, lifecycle, mod, nav, pointer, timer, TYPEAHEAD } from '@vega-ui/core'
import { simulate } from '@vega-ui/core/test'
import { GROUP, LABEL, TreeEntry, treeShape, treeWidget, TRIGGER } from '../widget'

const node = (value: string, parent: string | null, { branch = false, disabled = false } = {}): TreeEntry => ({
  key: value,
  data: { parent, disabled, label: value },
  ...(branch ? { parts: [GROUP] } : {}),
})

const files: readonly TreeEntry[] = [
  node('src', null, { branch: true }),
  node('components', 'src', { branch: true }),
  node('button', 'components'),
  node('index', 'src'),
  node('docs', null, { branch: true }),
  node('guide', 'docs'),
  node('readme', null),
]

const defaults = { selection: undefined, disabled: false, typeahead: true }

type TreeState = Parameters<typeof treeWidget.output.item.select>[0]

const itemOf = (state: TreeState, value: string) => treeWidget.output.item.render(treeWidget.output.item.select(state, value) as never)

const tabStops = (state: TreeState) => files.map((entry) => entry.key).filter((value) => itemOf(state, value).tabIndex === 0)

describe('Critical User Paths', () => {
  it('walks over the visible nodes only and jumps to the first and the last', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, defaultExpanded: ['src'] })

    widget.send(key.arrowDown)
    expect(widget.actions).toEqual([act.focus('components')])

    widget.send(key.arrowDown).send(key.arrowDown)
    expect(widget.actions).toEqual([act.focus('docs')])

    widget.send(key.end)
    expect(widget.actions).toEqual([act.focus('readme')])

    widget.send(key.home)
    expect(widget.actions).toEqual([act.focus('src')])
  })

  it('opens a closed node with Right, then moves to its first child, and goes back with Left', () => {
    const onChangeExpanded = vi.fn()
    const widget = simulate(treeWidget, { ...defaults, items: files, onChangeExpanded })

    widget.send(key.arrowRight)
    expect(widget.state.expanded).toEqual(['src'])
    expect(onChangeExpanded).toHaveBeenLastCalledWith(['src'])
    expect(widget.actions).toEqual([act.animateHeight(GROUP, true, 'src')])

    widget.send(key.arrowRight)
    expect(widget.actions).toEqual([act.focus('components')])

    widget.send(key.arrowLeft)
    expect(widget.actions).toEqual([act.focus('src')])

    widget.send(key.arrowLeft)
    expect(widget.state.expanded).toEqual([])
    expect(onChangeExpanded).toHaveBeenLastCalledWith([])
  })

  it('expands every sibling branch with *', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files })

    widget.send(key.asterisk)
    expect(widget.state.expanded).toEqual(['src', 'docs'])
  })

  it('toggles a node from its trigger and moves the focus stop out of a closed subtree', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, defaultExpanded: ['src', 'components'] })

    widget.send(pointer.down, { key: 'button' })
    widget.send(pointer.press, { key: 'src', part: TRIGGER })
    expect(widget.state.expanded).toEqual(['components'])
    expect(tabStops(widget.state)).toEqual(['src'])

    widget.send(pointer.press, { key: 'src', part: TRIGGER })
    expect(widget.state.expanded).toEqual(['components', 'src'])
  })

  it('opens and closes a branch pressed anywhere on its row when the tree has no selection', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files })

    widget.send(pointer.press, { key: 'src', part: LABEL })
    expect(widget.state.expanded).toEqual(['src'])

    widget.send(pointer.press, { key: 'src', part: LABEL })
    expect(widget.state.expanded).toEqual([])

    widget.send(pointer.press, { key: 'readme', part: LABEL })
    expect(widget.state.expanded).toEqual([])
  })

  it('selects a branch pressed on its row and leaves opening to the trigger when the tree has a selection', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, selection: 'single' })

    widget.send(pointer.press, { key: 'src', part: LABEL })
    expect(widget.state.value).toBe('src')
    expect(widget.state.expanded).toEqual([])

    widget.send(pointer.press, { key: 'src', part: TRIGGER })
    expect(widget.state.expanded).toEqual(['src'])
    expect(widget.state.value).toBe('src')
  })

  it('selects one node with Space or a click and starts the tab stop on it', () => {
    const onChangeValue = vi.fn()
    const widget = simulate(treeWidget, { ...defaults, items: files, selection: 'single', onChangeValue })

    widget.send(key.arrowDown).send(key.space)
    expect(onChangeValue).toHaveBeenLastCalledWith('docs')

    widget.send(pointer.press, { key: 'readme', part: LABEL })
    expect(widget.state.value).toBe('readme')

    widget.send(focus.leave)
    expect(tabStops(widget.state)).toEqual(['readme'])
    expect(itemOf(widget.state, 'readme')['aria-selected']).toBe(true)
    expect(itemOf(widget.state, 'src')['aria-selected']).toBe(false)
  })

  it('extends a multiple selection over the visible nodes with Shift and an arrow', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, selection: 'multiple', defaultValue: [], defaultExpanded: ['src'] })

    widget.send(key.space)
    widget.send(key.with(key.arrowDown, { mod: 'shift' }))
    widget.send(key.with(key.arrowDown, { mod: 'shift' }))
    expect(widget.state.value).toEqual(['src', 'components', 'index'])
  })

  it('finds a visible node by its first letters', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files })

    widget.send(key.printable, { char: 'g' })
    expect(widget.actions).toEqual([act.timer(TYPEAHEAD, 500)])

    widget.send(timer(TYPEAHEAD)).send(key.printable, { char: 'r' })
    expect(widget.actions).toContainEqual(act.focus('readme'))
  })

  it('ignores typed letters with typeahead turned off', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, typeahead: false })

    widget.send(key.printable, { char: 'r' })
    expect(widget.actions).toEqual([])
    expect(widget.state.typed).toBe('')
  })

  it('follows the focus that moves to a node from outside the arrow keys', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, defaultExpanded: ['src'] })

    widget.send(focus.enter, { key: 'index' })
    expect(tabStops(widget.state)).toEqual(['index'])

    widget.send(focus.move, { key: 'guide' })
    expect(tabStops(widget.state)).toEqual(['index'])
  })

  it('clicks the row of the focused node on Enter', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files })

    widget.send(key.arrowDown).send(key.enter)
    expect(widget.actions).toEqual([act.clickPart(LABEL, 'docs')])
  })

  it('animates the height of a group and keeps a closing group shown until its animation ends', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files })
    const group = (value: string) => treeWidget.output.group.render(treeWidget.output.group.select(widget.state, value) as never)

    widget.send(key.arrowRight)
    expect(widget.actions).toEqual([act.animateHeight(GROUP, true, 'src')])

    widget.send(key.arrowLeft)
    expect(widget.actions).toEqual([act.animateHeight(GROUP, false, 'src'), act.awaitAnimations(GROUP, 'src')])
    expect(group('src').hidden).toBeUndefined()

    widget.send(browser.animationEnd, { part: GROUP, key: 'src' })
    expect(group('src').hidden).toBe('until-found')
  })

  it('animates only what a controlled parent accepts', () => {
    const group = (widget: ReturnType<typeof simulate<typeof treeShape>>, value: string) => treeWidget.output.group.render(treeWidget.output.group.select(widget.state, value) as never)
    const onChangeExpanded = vi.fn()
    const widget = simulate(treeWidget, { ...defaults, items: files, expanded: ['src'], onChangeExpanded })
    widget.send(lifecycle.connect)

    widget.send(key.arrowLeft)
    expect(onChangeExpanded).toHaveBeenLastCalledWith([])
    expect(widget.actions).toEqual([])
    expect(group(widget, 'src').hidden).toBeUndefined()

    widget.setOptions({ ...defaults, items: files, expanded: ['src'], onChangeExpanded })
    expect(group(widget, 'src')['data-expanded']).toBe(true)

    widget.setOptions({ ...defaults, items: files, expanded: ['src', 'docs'], onChangeExpanded })
    expect(widget.actions).toEqual([act.animateHeight(GROUP, true, 'docs')])
  })
})

describe('Edge Cases', () => {
  it('moves the focus out of a subtree that a controlled parent closes', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, expanded: ['src'] })
    widget.send(lifecycle.connect).observe({ focused: true }).send(focus.enter, { key: 'index' })

    widget.setOptions({ ...defaults, items: files, expanded: [] })
    expect(widget.actions).toContainEqual(act.focus('src'))
    expect(tabStops(widget.state)).toEqual(['src'])
  })

  it('hides a group that was closing when the tree connects again', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, defaultExpanded: ['src'] })
    const group = () => treeWidget.output.group.render(treeWidget.output.group.select(widget.state, 'src') as never)

    widget.send(lifecycle.connect).send(key.arrowLeft)
    widget.send(lifecycle.connect)
    expect(group().hidden).toBe('until-found')
  })

  it('opens a group revealed by find-in-page without animating it', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files })
    widget.send(lifecycle.connect)

    widget.send(browser.reveal, { part: GROUP, key: 'components' })
    expect(widget.actions).toEqual([])
  })

  it('keeps what find in page reveals open even when a controlled parent keeps its value, until the parent changes it', () => {
    const closed: string[] = []
    const widget = simulate(treeWidget, { ...defaults, items: files, expanded: closed })
    const hidden = () => treeWidget.output.group.render(treeWidget.output.group.select(widget.state, 'src') as never).hidden
    widget.send(lifecycle.connect)

    widget.send(browser.reveal, { part: GROUP, key: 'components' })
    widget.setOptions({ ...defaults, items: files, expanded: closed })
    expect(hidden()).toBeUndefined()
    expect(widget.actions).toEqual([])

    widget.setOptions({ ...defaults, items: files, expanded: [] })
    expect(widget.actions).toContainEqual(act.animateHeight(GROUP, false, 'src'))
  })

  it('moves the focus to a node whose click closes the focused child', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, defaultExpanded: ['src'] })
    widget.send(lifecycle.connect).observe({ focused: true }).send(focus.enter, { key: 'index' })

    widget.send(pointer.press, { key: 'src', part: LABEL })
    expect(widget.actions).toContainEqual(act.focus('src'))
  })

  it('opens an ancestor that is still closing when find-in-page reveals its child', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, defaultExpanded: ['src'] })
    widget.send(lifecycle.connect).send(key.arrowLeft)

    widget.send(browser.reveal, { part: GROUP, key: 'components' })
    expect(widget.actions).toEqual([act.animateHeight(GROUP, true, 'src')])
  })

  it('does not click the row of a disabled node on Enter', () => {
    const items = files.map((entry) => (entry.key === 'src' ? node('src', null, { branch: true, disabled: true }) : entry))
    const widget = simulate(treeWidget, { ...defaults, items })

    widget.send(key.enter)
    expect(widget.actions).toEqual([])
  })

  it('ignores a press inside a group outside the rows of its items', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, defaultExpanded: ['src'] })

    widget.send(pointer.press, { key: 'src', part: GROUP })
    expect(widget.state.expanded).toEqual(['src'])
  })

  it('forgets the typed letters when the focus leaves the tree', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files })

    widget.send(key.printable, { char: 'd' }).send(focus.leave)
    expect(widget.state.typed).toBe('')
    expect(widget.actions).toContainEqual(act.cancelTimer(TYPEAHEAD))
  })

  it('selects every node with Control+A, also the ones in closed groups', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, selection: 'multiple', defaultValue: ['button'] })

    widget.send(key.with(key.a, mod.mod))
    expect(widget.state.value).toEqual(files.map((entry) => entry.key))
  })

  it('moves into an open disabled branch with Right', () => {
    const items = files.map((entry) => (entry.key === 'src' ? node('src', null, { branch: true, disabled: true }) : entry))
    const widget = simulate(treeWidget, { ...defaults, items, defaultExpanded: ['src'] })

    widget.send(key.arrowRight)
    expect(widget.actions).toEqual([act.focus('components')])
  })

  it('keeps a disabled node focusable but never opens or selects it', () => {
    const items = files.map((entry) => (entry.key === 'docs' ? node('docs', null, { branch: true, disabled: true }) : entry))
    const widget = simulate(treeWidget, { ...defaults, items, selection: 'single' })

    widget.send(key.arrowDown)
    expect(widget.actions).toEqual([act.focus('docs')])

    widget.send(key.arrowRight).send(key.space)
    expect(widget.state.expanded).toEqual([])
    expect(widget.state.value).toBeNull()
  })

  it('takes a disabled tree out of the tab order and never opens or selects its nodes', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, selection: 'single', disabled: true })
    const { root, label } = treeWidget.output

    expect(root.render(root.select(widget.state, undefined as never))['aria-disabled']).toBe(true)
    expect(itemOf(widget.state, 'src')).toMatchObject({ tabIndex: undefined, 'aria-disabled': true })
    expect(label.render(label.select(widget.state, 'src') as never)['data-disabled']).toBe(true)

    widget.send(pointer.press, { key: 'src', part: TRIGGER })
    widget.send(pointer.press, { key: 'readme', part: LABEL })
    expect(widget.state.expanded).toEqual([])
    expect(widget.state.value).toBeNull()
  })

  it('opens every ancestor of a group the browser reveals for find-in-page', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files })

    widget.send(browser.reveal, { part: GROUP, key: 'components' })
    expect(widget.state.expanded).toEqual(['components', 'src'])
  })

  it('moves the focus stop to the nearest visible ancestor when a controlled parent closes the subtree', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, expanded: ['src', 'components'] })

    widget.send(pointer.down, { key: 'button' })
    widget.setOptions({ ...defaults, items: files, expanded: [] })
    expect(tabStops(widget.state)).toEqual(['src'])
  })

  it('treats a branch with an empty group as a closed node that still opens', () => {
    const items = [node('lazy', null, { branch: true })]
    const widget = simulate(treeWidget, { ...defaults, items })

    widget.send(key.arrowRight)
    expect(widget.state.expanded).toEqual(['lazy'])

    widget.send(key.arrowRight)
    expect(widget.actions).toEqual([])
  })
})

describe('Performance', () => {
  it('notifies only the item that held the tab stop and the one that takes it on an arrow key', () => {
    const widget = createWidget(treeWidget, { ...defaults, items: files }, { id: 'tree' })
    const notified: string[] = []
    for (const entry of files) widget.subscribePart(treeWidget.output.item, entry.key, () => notified.push(entry.key))

    widget.dispatch(createInput(nav.forward))

    expect(notified.sort()).toEqual(['docs', 'src'])
  })
})

describe('Accessibility', () => {
  it('gives every node its level, position and set size, and aria-expanded only to branches', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, defaultExpanded: ['src'] })

    expect(itemOf(widget.state, 'index')).toMatchObject({ role: 'treeitem', 'aria-level': 2, 'aria-posinset': 2, 'aria-setsize': 2 })
    expect(itemOf(widget.state, 'src')['aria-expanded']).toBe(true)
    expect(itemOf(widget.state, 'docs')['aria-expanded']).toBe(false)
    expect(itemOf(widget.state, 'readme')).not.toHaveProperty('aria-expanded', expect.anything())
    expect(itemOf(widget.state, 'readme')['aria-selected']).toBeUndefined()
  })

  it('renders a node and its label disabled from the data their caller passes, also before the node registers', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files })
    const { item, label } = treeWidget.output

    expect(item.render(item.select(widget.state, 'unknown', { disabled: true, ancestors: [] }) as never)['aria-disabled']).toBe(true)
    expect(label.render(label.select(widget.state, 'unknown', { disabled: true }) as never)['data-disabled']).toBe(true)
  })

  it('renders the level of a node from the ancestors its caller passes and an open node as expanded before it registers, and leaves position and set size until then', () => {
    const widget = simulate(treeWidget, { ...defaults, items: [], defaultExpanded: ['src'] })
    const { item, label } = treeWidget.output

    expect(item.render(item.select(widget.state, 'src', { disabled: false, ancestors: [] }))).toMatchObject({ 'aria-level': 1, 'aria-expanded': true, 'aria-setsize': undefined, 'aria-posinset': undefined })
    expect(item.render(item.select(widget.state, 'button', { disabled: false, ancestors: ['src', 'components'] }))).toMatchObject({ 'aria-level': 3, 'aria-expanded': undefined })
    expect(label.render(label.select(widget.state, 'src'))['data-expanded']).toBe(true)
    expect(itemOf(widget.state, 'unknown')).toMatchObject({ 'aria-level': undefined, 'aria-setsize': undefined, 'aria-posinset': undefined })
  })

  it('gives the tab stop before any node registers only to the node of the first selected value when its groups are open, and to none without a value', () => {
    const { item } = treeWidget.output
    const rendered = [['src', []], ['components', ['src']], ['button', ['src', 'components']], ['index', ['src']], ['readme', []]] as const
    const tabStopsOf = (options: Partial<Parameters<typeof treeWidget.shape.create>[0]>) => {
      const { state } = simulate(treeWidget, { ...defaults, items: [], defaultExpanded: ['src'], ...options })
      return rendered.filter(([value, ancestors]) => item.render(item.select(state, value, { disabled: value === 'index', ancestors })).tabIndex === 0).map(([value]) => value)
    }

    expect(tabStopsOf({})).toEqual([])
    expect(tabStopsOf({ selection: 'single', defaultValue: 'index' })).toEqual(['index'])
    expect(tabStopsOf({ selection: 'multiple', defaultValue: ['readme', 'index'] })).toEqual(['readme'])
    expect(tabStopsOf({ selection: 'multiple', defaultValue: ['button', 'index'] })).toEqual([])
  })

  it('marks only an open branch as expanded, even when a leaf is listed in expanded', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, defaultExpanded: ['src', 'readme'] })
    const label = (value: string) => treeWidget.output.label.render(treeWidget.output.label.select(widget.state, value) as never)

    expect(label('src')['data-expanded']).toBeTruthy()
    expect(label('readme')['data-expanded']).toBeFalsy()
  })

  it('hides a closed group until find-in-page reveals it', () => {
    const widget = simulate(treeWidget, { ...defaults, items: files, defaultExpanded: ['src'] })
    const group = (value: string) => treeWidget.output.group.render(treeWidget.output.group.select(widget.state, value) as never)

    expect(group('src')).toMatchObject({ role: 'group', hidden: undefined })
    expect(group('docs')).toMatchObject({ role: 'group', hidden: 'until-found' })
  })
})
