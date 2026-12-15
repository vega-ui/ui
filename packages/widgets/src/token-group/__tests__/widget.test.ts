import { describe, expect, it } from 'vitest'
import { act, focus, key, nav, pointer, ROOT } from '@vega-ui/core'
import { simulate } from '@vega-ui/core/test'
import { REMOVE, TokenGroupEntry, tokenGroupWidget } from '../widget'

const items = (keys: readonly string[], disabled: readonly string[] = []): readonly TokenGroupEntry[] => keys.map((token) => ({ key: token, data: { disabled: disabled.includes(token) }, parts: [REMOVE] }))

const frameworks = ['react', 'vue', 'svelte']

const defaults = { selection: undefined, disabled: false }

const removePart = tokenGroupWidget.output[REMOVE]

const removeOf = (state: Parameters<typeof removePart.select>[0], token: string) => removePart.render(removePart.select(state, token) as never)

describe('Critical User Paths', () => {
  it('moves the focus with the arrows and removes the focused token with Delete or Backspace through its remove button', () => {
    const widget = simulate(tokenGroupWidget, { ...defaults, items: items(frameworks) })

    widget.send(focus.enter, { key: 'react' })
    widget.send(nav.forward, { key: 'react' })
    expect(widget.actions).toEqual([act.focus('vue')])

    widget.send(key.delete, { key: 'vue' })
    expect(widget.actions).toEqual([act.clickPart(REMOVE, 'vue')])

    widget.send(key.backspace, { key: 'vue' })
    expect(widget.actions).toEqual([act.clickPart(REMOVE, 'vue')])
  })

  it('selects tokens with Space and a press only when a selection mode is set', () => {
    const widget = simulate(tokenGroupWidget, { ...defaults, items: items(frameworks) })

    widget.send(focus.enter, { key: 'react' })
    widget.send(key.space, { key: 'react' })
    expect(widget.state.value).toBeNull()

    widget.setOptions({ ...defaults, items: items(frameworks), selection: 'multiple' })
    widget.send(key.space, { key: 'react' })
    widget.send(pointer.press, { key: 'svelte' })
    expect(widget.state.value).toEqual(['react', 'svelte'])

    widget.send(key.space, { key: 'react' })
    expect(widget.state.value).toEqual(['svelte'])
  })

  it('moves the focus into the next token when the token holding it is removed', () => {
    const widget = simulate(tokenGroupWidget, { ...defaults, items: items(frameworks) })

    widget.send(focus.enter, { key: 'vue' })
    widget.setOptions({ ...defaults, items: items(['react', 'svelte']) })
    widget.send(focus.lost, { key: 'vue' })

    expect(widget.actions).toEqual([act.focus('svelte')])
  })

  it('moves the focus into the previous token when the last one held it', () => {
    const widget = simulate(tokenGroupWidget, { ...defaults, items: items(frameworks) })

    widget.send(focus.enter, { key: 'svelte' })
    widget.setOptions({ ...defaults, items: items(['react', 'vue']) })
    widget.send(focus.lost, { key: 'svelte' })

    expect(widget.actions).toEqual([act.focus('vue')])
  })

  it('moves the focus to the element before the group when the only token is removed', () => {
    const widget = simulate(tokenGroupWidget, { ...defaults, items: items(['react']) })

    widget.send(focus.enter, { key: 'react' })
    widget.setOptions({ ...defaults, items: items([]) })
    widget.send(focus.lost, { key: 'react' })

    expect(widget.actions).toEqual([act.focusBefore(ROOT)])
  })
})

describe('Edge Cases', () => {
  it('neither selects nor removes a disabled token', () => {
    const widget = simulate(tokenGroupWidget, { ...defaults, items: items(frameworks, ['vue']), selection: 'multiple' })

    widget.send(pointer.press, { key: 'vue' })
    widget.send(key.delete, { key: 'vue' })

    expect(widget.actions).toEqual([])
    expect(widget.state.value).toBeNull()
  })

  it('leaves the arrows, Space and Enter on the remove button to the button', () => {
    const widget = simulate(tokenGroupWidget, { ...defaults, items: items(frameworks), selection: 'multiple' })

    widget.send(focus.enter, { key: 'react', inside: true })
    widget.send(nav.forward, { key: 'react', inside: true })
    widget.send(key.space, { key: 'react', inside: true })
    widget.send(key.enter, { key: 'react', inside: true })

    expect(widget.actions).toEqual([])
    expect(widget.state.value).toBeNull()
  })

  it('puts only the remove button of the token holding the tab stop in the tab order', () => {
    const widget = simulate(tokenGroupWidget, { ...defaults, items: items(frameworks) })

    widget.send(focus.enter, { key: 'vue' })

    expect(removeOf(widget.state, 'vue')).toEqual({ tabIndex: 0 })
    expect(removeOf(widget.state, 'react')).toEqual({ tabIndex: -1 })
  })

  it('leaves a press on the remove button to the button', () => {
    const widget = simulate(tokenGroupWidget, { ...defaults, items: items(frameworks), selection: 'single' })

    widget.send(pointer.press, { key: 'vue', inside: true })

    expect(widget.state.value).toBeNull()
  })

  it('follows the token it moved the focus into to the next removal', () => {
    const widget = simulate(tokenGroupWidget, { ...defaults, items: items(frameworks) })

    widget.send(focus.enter, { key: 'vue' })
    widget.setOptions({ ...defaults, items: items(['react', 'svelte']) })
    widget.send(focus.lost, { key: 'vue' })
    widget.setOptions({ ...defaults, items: items(['react']) })
    widget.send(focus.lost, { key: 'svelte' })

    expect(widget.actions).toEqual([act.focus('react')])
  })

  it('finds the neighbour when the focus is lost before the token leaves the collection, or after the focus left', () => {
    const widget = simulate(tokenGroupWidget, { ...defaults, items: items(frameworks) })

    widget.send(focus.enter, { key: 'react' })
    widget.send(focus.leave)
    widget.send(focus.lost, { key: 'react' })

    expect(widget.actions).toEqual([act.focus('vue')])
  })

  it('keeps the place of the focused token when tokens before it are removed while it holds the focus', () => {
    const widget = simulate(tokenGroupWidget, { ...defaults, items: items(frameworks) })

    widget.send(focus.enter, { key: 'svelte' })
    widget.setOptions({ ...defaults, items: items(['vue', 'svelte']) })
    widget.setOptions({ ...defaults, items: items(['vue']) })
    widget.send(focus.lost, { key: 'svelte' })

    expect(widget.actions).toEqual([act.focus('vue')])
  })
})
