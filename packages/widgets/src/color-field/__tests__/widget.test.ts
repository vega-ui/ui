import { describe, expect, it, vi } from 'vitest'
import { act, createInput, focus, lifecycle, ROOT, text } from '@vega-ui/core'
import { simulate } from '@vega-ui/core/test'
import { COMMIT_PREVIEWED_COLOR, colorFieldValueOf, colorFieldWidget, defaultTextOf, PICK_COLOR, PREVIEW_COLOR } from '../widget'

type ColorFieldOptions = Parameters<typeof simulate<typeof colorFieldWidget.shape>>[1]

const simulateField = (overrides: Partial<ColorFieldOptions> = {}) => simulate(colorFieldWidget, { alpha: false, ...overrides } as ColorFieldOptions, { orientation: 'horizontal' })

type Simulation = ReturnType<typeof simulateField>

const typeInto = (field: Simulation, data: string, type = 'insertText') => {
  const end = field.state.text.length

  return field.send(text.edit, { field: { value: field.state.text, selection: [end, end] }, edit: { type, data } })
}

const invalidityOf = (state: Simulation['state']) => colorFieldWidget.output.root.props.render(colorFieldWidget.output.root.props.select(state, undefined as never))

describe('Critical User Paths', () => {
  it('prefixes #, keeps only hex digits in lowercase and reports the color once all six are typed', () => {
    const onChangeValue = vi.fn()
    const field = simulateField({ onChangeValue })

    for (const char of '3B8z2F6') typeInto(field, char)

    expect(field.state.text).toBe('#3b82f6')
    expect(onChangeValue).toHaveBeenCalledTimes(1)
    expect(onChangeValue).toHaveBeenLastCalledWith('#3b82f6')
  })

  it('takes a pasted color with or without # and cuts the extra digits', () => {
    const field = simulateField()

    typeInto(field, '#FF8000AA', 'insertFromPaste')
    expect(field.state.text).toBe('#ff8000')
    expect(field.state.value).toBe('#ff8000')
  })

  it('takes a pasted color() text as the whole color and ignores one that is not a color', () => {
    const field = simulateField()

    typeInto(field, 'color(srgb 1 0.5 0)', 'insertFromPaste')
    expect(field.state.text).toBe('#ff8000')

    typeInto(field, 'color(display-p3 nope)', 'insertFromPaste')
    expect(field.state.text).toBe('#ff8000')
  })

  it('takes any other pasted CSS color as the whole color and keeps a pasted text of hex digits as digits', () => {
    const field = simulateField()

    typeInto(field, 'rgb(0 128 255)', 'insertFromPaste')
    expect(field.state.text).toBe('#0080ff')

    typeInto(field, ' Tomato ', 'insertFromPaste')
    expect(field.state.text).toBe('#ff6347')

    const digits = simulateField()
    typeInto(digits, 'bad', 'insertFromPaste')
    expect(digits.state.text).toBe('#bad')
  })

  it('writes a previewed color with input only and commits it once, like a picker that is still open', () => {
    const onChangeValue = vi.fn()
    const field = simulateField({ defaultValue: '#000000', onChangeValue }).send(lifecycle.connect)

    field.send(PREVIEW_COLOR, { to: '#ff0000' })
    expect(field.actions).toEqual([act.setText(ROOT, '#ff0000', [7, 7])])
    expect(onChangeValue).toHaveBeenLastCalledWith('#ff0000')

    field.send(COMMIT_PREVIEWED_COLOR)
    expect(field.actions).toEqual([act.commit(ROOT)])

    field.send(COMMIT_PREVIEWED_COLOR)
    expect(field.actions).toEqual([])
  })

  it('writes a picked color into the text', () => {
    const field = simulateField().send(lifecycle.connect)

    field.send(createInput(PICK_COLOR, { to: '#00ff00' }))
    expect(field.state.text).toBe('#00ff00')
  })
})

describe('Error handling', () => {
  it('marks a text that is not a whole color as a format mismatch and reports no color', () => {
    const field = simulateField()

    typeInto(field, '12')
    expect(field.state.value).toBe('')
    expect(invalidityOf(field.state)).toEqual({ invalidAs: { pattern: '\\d', value: '-' } })
  })
})

describe('Edge Cases', () => {
  it('expands a short color when the focus leaves', () => {
    const field = simulateField()

    typeInto(field, 'f80').send(focus.leave)
    expect(field.state.text).toBe('#ff8800')
    expect(field.state.value).toBe('#ff8800')
  })

  it('takes eight digits with alpha, reading six as opaque', () => {
    const field = simulateField({ alpha: true })

    typeInto(field, 'ff8000')
    expect(field.state.value).toBe('#ff8000ff')

    typeInto(field, '80')
    expect(field.state.value).toBe('#ff800080')
  })

  it('shows the default value as text', () => {
    const field = simulateField({ defaultValue: '#ABCDEF' })

    expect(defaultTextOf(field.state)).toBe('#abcdef')
    expect(colorFieldValueOf(field.state)).toBe('#abcdef')
  })

  it('reports nothing on connecting a value written in another format', () => {
    for (const options of [{ alpha: true, defaultValue: '#3b82f6' }, { defaultValue: '#ABC' }, { defaultValue: 'color(srgb 1 0 0)' }, { value: '#3B82F6' }]) {
      const onChangeValue = vi.fn()
      simulateField({ ...options, onChangeValue }).send(lifecycle.connect)

      expect(onChangeValue).not.toHaveBeenCalled()
    }
  })

  it('takes a value that is not a color as no color without reporting it', () => {
    const onChangeValue = vi.fn()
    const field = simulateField({ defaultValue: '#12', onChangeValue })

    expect(defaultTextOf(field.state)).toBe('')
    expect(colorFieldValueOf(field.state)).toBe('')
    expect(onChangeValue).not.toHaveBeenCalled()
  })
})
