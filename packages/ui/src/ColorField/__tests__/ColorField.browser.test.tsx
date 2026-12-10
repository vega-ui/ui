import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { page, userEvent } from 'vitest/browser';

import { ColorField, type ColorFieldProps } from '../ColorField';
import { ColorFieldInput, ColorFieldTrigger } from '../components';
import { ColorSwatch } from '../../ColorSwatch';
import { ColorSwatchPicker, ColorSwatchPickerItem } from '../../ColorSwatchPicker';
import { Popover, PopoverContent, PopoverTrigger } from '../../Popover';

afterEach(cleanup);

const FieldTest = (props: Partial<ColorFieldProps>) => (
  <form aria-label='Brand'>
    <ColorField {...props}>
      <Popover>
        <PopoverTrigger asChild>
          <ColorFieldTrigger square aria-label='Choose brand color'>
            <ColorSwatch data-testid='swatch' size='xs' />
          </ColorFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label='Brand colors'>
          <ColorSwatchPicker name='presets' aria-label='Presets'>
            <ColorSwatchPickerItem value='' aria-label='No color' />
            <ColorSwatchPickerItem value='#007aff' aria-label='Blue' />
          </ColorSwatchPicker>
        </PopoverContent>
      </Popover>
      <ColorFieldInput aria-label='Brand color' name='brand' />
    </ColorField>
  </form>
)

describe('ColorField', () => {
  describe('Critical User Paths', () => {
    it('types a hex color behind # and reports it once whole', async () => {
      const onChangeValue = vi.fn()
      render(<FieldTest onChangeValue={onChangeValue} />)

      await userEvent.type(page.getByRole('textbox', { name: 'Brand color' }), '3B82F6')
      await expect.element(page.getByRole('textbox', { name: 'Brand color' })).toHaveValue('#3b82f6')
      expect(onChangeValue).toHaveBeenLastCalledWith('#3b82f6')
      expect(page.getByTestId('swatch').element().getAttribute('style')).toContain('#3b82f6')
    })

    it('takes a color picked in the popover', async () => {
      const onChangeValue = vi.fn()
      render(<FieldTest defaultValue='#ff0000' onChangeValue={onChangeValue} />)

      await userEvent.click(page.getByRole('button', { name: 'Choose brand color' }))
      await userEvent.click(page.getByRole('radio', { name: 'Blue' }))
      await expect.element(page.getByRole('textbox', { name: 'Brand color' })).toHaveValue('#007aff')
      expect(onChangeValue).toHaveBeenLastCalledWith('#007aff')
    })
  })

  describe('Error handling', () => {
    it('is invalid while the text is not a whole color', async () => {
      render(<FieldTest />)

      await userEvent.type(page.getByRole('textbox', { name: 'Brand color' }), '12')
      expect((page.getByRole('textbox', { name: 'Brand color' }).element() as HTMLInputElement).validity.customError).toBe(true)
    })
  })

  describe('Edge Cases', () => {
    it('clears the field with a no-color swatch', async () => {
      const onChangeValue = vi.fn()
      render(<FieldTest defaultValue='#ff0000' onChangeValue={onChangeValue} />)

      await userEvent.click(page.getByRole('button', { name: 'Choose brand color' }))
      await userEvent.click(page.getByRole('radio', { name: 'No color' }))
      await expect.element(page.getByRole('textbox', { name: 'Brand color' })).toHaveValue('')
      expect(onChangeValue).toHaveBeenLastCalledWith('')
      expect(page.getByTestId('swatch').element().hasAttribute('data-empty')).toBe(true)
    })

    it('replaces the text with the hex of a pasted CSS color', async () => {
      const onChangeValue = vi.fn()
      render(<FieldTest onChangeValue={onChangeValue} />)
      const source = document.createElement('textarea')
      source.value = 'oklch(0.7 0.1 200)'
      document.body.append(source)
      source.select()
      await userEvent.copy()
      source.remove()

      await userEvent.click(page.getByRole('textbox', { name: 'Brand color' }))
      await userEvent.paste()

      await expect.element(page.getByRole('textbox', { name: 'Brand color' })).toHaveValue('#40b1b7')
      expect(onChangeValue).toHaveBeenLastCalledWith('#40b1b7')
    })

    it('takes a default value that is not a color as no color', async () => {
      const onChangeValue = vi.fn()
      render(<FieldTest defaultValue='#12' onChangeValue={onChangeValue} />)

      await expect.element(page.getByRole('textbox', { name: 'Brand color' })).toHaveValue('')
      expect(page.getByTestId('swatch').element().hasAttribute('data-empty')).toBe(true)
      expect(onChangeValue).not.toHaveBeenCalled()
    })

    it('expands a short color when the focus leaves', async () => {
      render(<FieldTest />)

      await userEvent.type(page.getByRole('textbox', { name: 'Brand color' }), 'f80')
      await userEvent.tab()
      await expect.element(page.getByRole('textbox', { name: 'Brand color' })).toHaveValue('#ff8800')
    })
  })
})
