import { describe, expect, it, vi } from 'vitest'
import { act, browser, text } from '@vega-ui/core'
import { simulate } from '@vega-ui/core/test'
import { ColorFormat, colorOf, colorValueOf, colorWidget, includesColorValue, isSameColorValue, SET_COLOR_CHANNELS, SET_COLOR_VALUE } from '../widget'

type ColorOptions = Parameters<typeof simulate<typeof colorWidget.shape>>[1]

const simulateColor = (options: Partial<ColorOptions> = {}) => simulate(colorWidget, { alpha: false, colorSpace: 'limited-srgb', ...options } as ColorOptions)

describe('Critical User Paths', () => {
  it('sets a color as HSB and reports it as a lowercase hex, like a native color input', () => {
    const onChangeValue = vi.fn()
    const widget = simulateColor({ defaultValue: '#000000', onChangeValue })

    widget.send(SET_COLOR_CHANNELS, { to: { hue: 210, saturation: 76, brightness: 96 } })

    expect(onChangeValue).toHaveBeenLastCalledWith('#3b98f5')
    expect(colorOf(widget.state).hue).toBe(210)
  })

  it('takes a value of any color text and formats it with the alpha only when the widget has alpha', () => {
    const opaque = simulateColor({ defaultValue: '#000000' })
    opaque.send(SET_COLOR_VALUE, { to: 'F80C' })
    expect(opaque.state.value).toBe('#ff8800')

    const translucent = simulateColor({ alpha: true, defaultValue: '#000000' })
    translucent.send(SET_COLOR_VALUE, { to: '#ff880080' })
    expect(translucent.state.value).toBe('#ff880080')
  })

  it('takes any CSS color, like a native color input, and clips one outside the gamut of its space', () => {
    const widget = simulateColor({ defaultValue: 'red' })
    expect(colorValueOf(widget.state)).toBe('#ff0000')

    widget.send(SET_COLOR_VALUE, { to: 'oklch(0.7 0.4 150)' })
    expect(colorValueOf(widget.state)).toBe('#00d600')
    expect(colorOf(widget.state).saturation).toBe(100)
  })
})

describe('Error handling', () => {
  it('ignores a text that is not a color and shows black for a value that is not one', () => {
    const widget = simulateColor({ defaultValue: 'not a color' })

    expect(widget.send(SET_COLOR_VALUE, { to: 'nope' }).answer).not.toBe('handled')
    expect(colorValueOf(widget.state)).toBe('#000000')
  })
})

describe('Edge Cases', () => {
  it('reports the color a part commits only to a commit callback and leaves the change to others without one', () => {
    const onCommitValue = vi.fn()
    const committed = simulateColor({ defaultValue: '#ff0000', onCommitValue })
    committed.send(text.commit)
    expect(committed.actions).toEqual([act.emit('commitValue', '#ff0000')])

    const plain = simulateColor({ defaultValue: '#ff0000' })
    expect(plain.send(text.commit).answer).toBe('pass')
  })

  it('takes an empty value as no color, keeping the hue for the next color, and matches it only with another empty value', () => {
    const onChangeValue = vi.fn()
    const widget = simulateColor({ defaultValue: '#3b82f6', onChangeValue })

    widget.send(SET_COLOR_VALUE, { to: '' })
    expect(onChangeValue).toHaveBeenLastCalledWith('')
    expect(Math.round(colorOf(widget.state).hue)).toBe(217)

    const format = { alpha: false, colorSpace: 'limited-srgb' } as const
    expect(isSameColorValue('', '', format)).toBe(true)
    expect(isSameColorValue('', '#000000', format)).toBe(false)
  })

  it('tells close display-p3 colors apart and matches a text that is not a color only with itself', () => {
    const format = { alpha: true, colorSpace: 'display-p3' } as const

    expect(isSameColorValue('color(display-p3 1 0 0)', 'color(display-p3 0.95 0.1 0.1)', format)).toBe(false)
    expect(isSameColorValue('color(display-p3 1 0 0)', '#ff0000', format)).toBe(false)
    expect(isSameColorValue('#F00', '#ff0000', format)).toBe(true)
    expect(isSameColorValue('var(--brand)', 'var(--brand)', format)).toBe(true)
    expect(isSameColorValue('var(--brand)', 'var(--accent)', format)).toBe(false)
  })

  it('matches a color among the colors in any format, in full precision without a format', () => {
    expect(includesColorValue('#0000FF', '#0000ff')).toBe(true)
    expect(includesColorValue('#0000ff', '#ff0000')).toBe(false)
    expect(includesColorValue(['#ff0000', '#0000ff'], '#ff0000')).toBe(true)
  })

  it('matches a color in the format of a widget, so a color outside its hex matches the hex the widget rounds it to', () => {
    const srgb: ColorFormat = { alpha: false, colorSpace: 'limited-srgb' }

    expect(isSameColorValue('#88492d', 'color(display-p3 0.5 0.3 0.2)', srgb)).toBe(true)
    expect(isSameColorValue('#88492d', 'color(display-p3 0.5 0.3 0.2)')).toBe(false)
  })

  it('shows black for a value the parent sets that is not a color, also after a change', () => {
    const widget = simulateColor({ value: '#ff0000' })

    widget.send(SET_COLOR_CHANNELS, { to: { hue: 217 } }).setOptions({ alpha: false, colorSpace: 'limited-srgb', onCommitValue: undefined, value: 'nope' })
    expect(colorValueOf(widget.state)).toBe('#000000')
  })

  it('returns an uncontrolled color to its default on a form reset, like a native color input, and leaves a controlled one to the parent', () => {
    const uncontrolled = simulateColor({ defaultValue: '#ff0000' })
    uncontrolled.send(SET_COLOR_VALUE, { to: '#0000ff' }).send(browser.reset)
    expect(colorValueOf(uncontrolled.state)).toBe('#ff0000')
    expect(colorOf(uncontrolled.state).hue).toBe(0)

    const controlled = simulateColor({ value: '#0000ff' })
    controlled.send(browser.reset)
    expect(colorValueOf(controlled.state)).toBe('#0000ff')
  })

  it('changes the given channels and keeps the exact value of a channel given as it is shown', () => {
    const widget = simulateColor({ defaultValue: '#3b82f6' })
    const { brightness } = colorOf(widget.state)

    widget.send(SET_COLOR_CHANNELS, { to: { saturation: 50, brightness: Math.round(brightness) } })
    expect(colorOf(widget.state)).toMatchObject({ saturation: 50, brightness })
  })

  it('keeps the hue of a display-p3 color through a gray given as a hex', () => {
    const widget = simulateColor({ colorSpace: 'display-p3', defaultValue: '#3b82f6' })
    const hue = colorOf(widget.state).hue

    widget.send(SET_COLOR_VALUE, { to: '#ffffff' })
    expect(colorOf(widget.state).hue).toBeCloseTo(hue)
    widget.send(SET_COLOR_VALUE, { to: '#808080' })
    expect(colorOf(widget.state).hue).toBeCloseTo(hue)
  })

  it('keeps the hue and saturation through gray and black, which have none of their own', () => {
    const widget = simulateColor({ defaultValue: '#ff0000' })

    widget.send(SET_COLOR_CHANNELS, { to: { hue: 200, brightness: 0 } })
    expect(widget.state.value).toBe('#000000')
    expect(colorOf(widget.state)).toMatchObject({ hue: 200, saturation: 100 })

    widget.send(SET_COLOR_VALUE, { to: '#808080' })
    expect(colorOf(widget.state)).toMatchObject({ hue: 200, saturation: 0 })
  })

  it('follows a value the parent sets instead of the color last set', () => {
    const widget = simulateColor({ value: '#ff0000' })

    widget.send(SET_COLOR_CHANNELS, { to: { hue: 120 } }).setOptions({ alpha: false, colorSpace: 'limited-srgb', onCommitValue: undefined, value: '#ff0000' })
    expect(colorOf(widget.state).hue).toBe(0)
  })

  it('writes the value in Display P3 and converts an sRGB text into it', () => {
    const widget = simulateColor({ colorSpace: 'display-p3', defaultValue: '' })

    widget.send(SET_COLOR_VALUE, { to: '#ff0000' })
    expect(widget.state.value).toBe('color(display-p3 0.917488 0.200287 0.138561)')
  })
})
