import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { page, userEvent } from 'vitest/browser';

import { ColorPicker, type ColorPickerProps } from '../ColorPicker';
import { ColorSlider, ColorSliderThumb, ColorSliderTrack } from '../../ColorSlider';
import { ColorArea, ColorAreaInput, ColorAreaThumb } from '../../ColorArea';
import { SliderThumb, SliderThumbInput } from '../../Slider';
import { ColorSwatch } from '../../ColorSwatch';
import { ColorSwatchPicker, ColorSwatchPickerItem } from '../../ColorSwatchPicker';

afterEach(cleanup);

const swatchColor = () => page.getByTestId('swatch').element().style.getPropertyValue('--color-swatch-color')

const PickerTest = (props: Partial<ColorPickerProps>) => (
  <ColorPicker {...props}>
    <ColorSwatch data-testid='swatch' />
    <ColorArea>
      <ColorAreaThumb />
      <ColorAreaInput axis='x' aria-label='saturation' />
      <ColorAreaInput axis='y' aria-label='brightness' />
    </ColorArea>
    <ColorSlider channel='hue'>
      <ColorSliderTrack />
      <SliderThumb>
        <SliderThumbInput aria-label='hue' />
        <ColorSliderThumb />
      </SliderThumb>
    </ColorSlider>
    <ColorSwatchPicker name='presets' aria-label='Presets'>
      <ColorSwatchPickerItem value='#ff0000' aria-label='Red preset' />
      <ColorSwatchPickerItem value='#0000ff' aria-label='Blue preset' />
    </ColorSwatchPicker>
  </ColorPicker>
)

describe('ColorPicker', () => {
  describe('Critical User Paths', () => {
    it('changes one color from every part and reports it in the format of a color input', async () => {
      const onChangeValue = vi.fn()
      render(<PickerTest defaultValue='#ff0000' onChangeValue={onChangeValue} />)

      await userEvent.click(page.getByRole('radio', { name: 'Blue preset' }))
      expect(onChangeValue).toHaveBeenLastCalledWith('#0000ff')
      await expect.element(page.getByRole('slider', { name: 'hue' })).toHaveValue('240')
      await expect.element(page.getByRole('radio', { name: 'Blue preset' })).toBeChecked();

      (page.getByRole('slider', { name: 'hue' }).element() as HTMLInputElement).focus()
      await userEvent.keyboard('{End}')
      expect(onChangeValue).toHaveBeenLastCalledWith('#ff0000')
      await expect.element(page.getByRole('radio', { name: 'Red preset' })).toBeChecked()
      expect(swatchColor()).toBe('#ff0000')
    })

    it('returns to the same hue after the brightness goes to black and back', async () => {
      render(<PickerTest defaultValue='#3b82f6' />)

      ;(page.getByRole('slider', { name: 'brightness' }).element() as HTMLInputElement).focus()
      await userEvent.keyboard('{Home}')
      await vi.waitFor(() => expect(swatchColor()).toBe('#000000'))

      await userEvent.keyboard('{End}')
      await expect.element(page.getByRole('slider', { name: 'hue' })).toHaveValue('217')
    })
  })

  describe('Edge Cases', () => {
    it('takes named colors for the value and the swatches, like a native color input', async () => {
      const onChangeValue = vi.fn()
      render(
        <ColorPicker defaultValue='red' onChangeValue={onChangeValue}>
          <ColorSwatch data-testid='swatch' />
          <ColorSwatchPicker aria-label='Presets'>
            <ColorSwatchPickerItem value='red' aria-label='Red preset' />
            <ColorSwatchPickerItem value='blue' aria-label='Blue preset' />
          </ColorSwatchPicker>
        </ColorPicker>
      )
      expect(swatchColor()).toBe('#ff0000')
      await expect.element(page.getByRole('radio', { name: 'Red preset' })).toBeChecked()

      await userEvent.click(page.getByRole('radio', { name: 'Blue preset' }))

      expect(onChangeValue).toHaveBeenLastCalledWith('#0000ff')
      await expect.element(page.getByRole('radio', { name: 'Blue preset' })).toBeChecked()
    })

    it('checks a picked swatch whose color the picker rounds to its own format', async () => {
      const onChangeValue = vi.fn()
      render(
        <ColorPicker defaultValue='#000000' onChangeValue={onChangeValue}>
          <ColorSwatchPicker aria-label='Presets'>
            <ColorSwatchPickerItem value='color(display-p3 0.5 0.3 0.2)' aria-label='Brown preset' />
          </ColorSwatchPicker>
        </ColorPicker>
      )

      await userEvent.click(page.getByRole('radio', { name: 'Brown preset' }))

      expect(onChangeValue).toHaveBeenLastCalledWith('#88492d')
      await expect.element(page.getByRole('radio', { name: 'Brown preset' })).toBeChecked()
    })

    const pressOn = async (name: string, key: string) => {
      (page.getByRole('slider', { name }).element() as HTMLInputElement).focus()
      await userEvent.keyboard(key)
    }

    it.each([
      ['a ColorArea', <ColorArea key='area'><ColorAreaInput axis='x' aria-label='saturation' /><ColorAreaInput axis='y' aria-label='brightness' /></ColorArea>, () => pressOn('brightness', '{Home}')],
      ['a ColorSlider', <ColorSlider key='slider' channel='hue'><SliderThumb><SliderThumbInput aria-label='hue' /></SliderThumb></ColorSlider>, () => pressOn('hue', '{ArrowRight}')],
      ['a ColorSwatchPicker', <ColorSwatchPicker key='swatches' aria-label='Presets'><ColorSwatchPickerItem value='#ff0000' aria-label='Red preset' /><ColorSwatchPickerItem value='#0000ff' aria-label='Blue preset' /></ColorSwatchPicker>, () => userEvent.click(page.getByRole('radio', { name: 'Blue preset' }))],
    ])('returns to its default color when the form of %s inside it resets, like a native color input', async (_, part, change) => {
      const onChangeValue = vi.fn()
      render(
        <form>
          <ColorPicker defaultValue='#ff0000' onChangeValue={onChangeValue}>{part}</ColorPicker>
          <button type='reset'>Reset</button>
        </form>
      )

      await change()
      expect(onChangeValue).toHaveBeenCalled()
      expect(onChangeValue).not.toHaveBeenLastCalledWith('#ff0000')

      await userEvent.click(page.getByRole('button', { name: 'Reset' }))
      expect(onChangeValue).toHaveBeenLastCalledWith('#ff0000')
    })

    it('writes the display-p3 format with colorSpace, without the alpha of an opaque color, like a native color input', async () => {
      const onChangeValue = vi.fn()
      render(<PickerTest alpha colorSpace='display-p3' defaultValue='#ff0000' onChangeValue={onChangeValue} />)

      await userEvent.click(page.getByRole('radio', { name: 'Blue preset' }))
      expect(onChangeValue.mock.lastCall?.[0]).toMatch(/^color\(display-p3 [\d.]+ [\d.]+ [\d.]+\)$/)
    })
  })
})
