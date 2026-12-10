import { describe, expect, it } from 'vitest'
import { simulate } from '@vega-ui/core/test'
import { ColorFormat } from '../../color'
import { colorSwatchPickerWidget, itemPart } from '../widget'

const items = ['#ff0000', '#0000ff'].map((color) => ({ key: color, data: undefined }))

const defaultCheckedOf = (value: string | readonly string[] | undefined, color: string, format?: ColorFormat) => {
  const { state } = simulate(colorSwatchPickerWidget, { items, value, format })

  return itemPart.props.render(itemPart.props.select(state, color))
}

describe('Edge Cases', () => {
  it('keeps the default of each swatch at the controlled value in any color format, so a form reset keeps it', () => {
    expect(defaultCheckedOf('#0000FF', '#0000ff')).toEqual({ defaultChecked: true })
    expect(defaultCheckedOf('#0000ff', '#ff0000')).toEqual({ defaultChecked: false })
    expect(defaultCheckedOf(['#ff0000', '#0000ff'], '#ff0000')).toEqual({ defaultChecked: true })
  })

  it('matches a swatch in the format of the enclosing color, so a swatch outside its hex is checked once picked', () => {
    const srgb: ColorFormat = { alpha: false, colorSpace: 'limited-srgb' }

    expect(defaultCheckedOf('#88492d', 'color(display-p3 0.5 0.3 0.2)', srgb)).toEqual({ defaultChecked: true })
    expect(defaultCheckedOf('#88492d', 'color(display-p3 0.5 0.3 0.2)')).toEqual({ defaultChecked: false })
  })

  it('leaves the default of an uncontrolled swatch to the browser', () => {
    expect(defaultCheckedOf(undefined, '#ff0000')).toEqual({})
  })
})
