import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { page, userEvent } from 'vitest/browser';

import { ColorSwatchPicker, type ColorSwatchPickerProps } from '../ColorSwatchPicker';
import { ColorSwatchPickerItem } from '../components';
import { ColorPicker } from '../../ColorPicker';
import { countComponentRenders } from '../../__tests__';

afterEach(cleanup);

const COLORS = [['#ff3b30', 'Red'], ['#34c759', 'Green'], ['#007aff', 'Blue']] as const

const PaletteTest = <Multiple extends boolean = false>(props: Partial<ColorSwatchPickerProps<Multiple>>) => (
  <form aria-label='Profile'>
    <ColorSwatchPicker<Multiple> aria-label='Accent color' name='accent' {...props}>
      {COLORS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
    </ColorSwatchPicker>
  </form>
)

const submitted = () => new FormData(page.getByRole('form').element() as HTMLFormElement).getAll('accent')

const ControlledTest = ({ resetTo }: { resetTo?: string }) => {
  const [value, setValue] = useState('#ff3b30')

  return (
    <form aria-label='Profile' onReset={() => resetTo && setValue(resetTo)}>
      <ColorSwatchPicker aria-label='Accent color' name='accent' value={value} onChangeValue={setValue}>
        {COLORS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
      </ColorSwatchPicker>
      <output>{value}</output>
      <button type='reset'>Reset</button>
    </form>
  )
}

describe('ColorSwatchPicker', () => {
  describe('Critical User Paths', () => {
    it('picks one color with a click and the arrows, as a native radio group submitted with the form', async () => {
      const onChangeValue = vi.fn()
      render(<PaletteTest defaultValue='#34C759' onChangeValue={onChangeValue} />)

      await expect.element(page.getByRole('radiogroup', { name: 'Accent color' })).toBeVisible()
      await expect.element(page.getByRole('radio', { name: 'Green' })).toBeChecked()

      await userEvent.click(page.getByRole('radio', { name: 'Red' }))
      ;(page.getByRole('radio', { name: 'Red' }).element() as HTMLInputElement).focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(onChangeValue).toHaveBeenLastCalledWith('#34c759')
      expect(submitted()).toEqual(['#34c759'])
    })

    it('picks several colors as checkboxes with multiple', async () => {
      const onChangeValue = vi.fn()
      render(<PaletteTest multiple defaultValue={['#ff3b30']} onChangeValue={onChangeValue} />)

      await expect.element(page.getByRole('group', { name: 'Accent color' })).toBeVisible()
      await userEvent.click(page.getByRole('checkbox', { name: 'Blue' }))
      expect(onChangeValue).toHaveBeenLastCalledWith(['#ff3b30', '#007aff'])

      await userEvent.click(page.getByRole('checkbox', { name: 'Red' }))
      expect(onChangeValue).toHaveBeenLastCalledWith(['#007aff'])
      expect(submitted()).toEqual(['#007aff'])
    })
  })

  describe('Edge Cases', () => {
    it('keeps the controlled color checked after a form reset the parent ignores', async () => {
      render(<ControlledTest />)

      await userEvent.click(page.getByRole('radio', { name: 'Blue' }))
      await userEvent.click(page.getByRole('button', { name: 'Reset' }))

      await expect.element(page.getByRole('radio', { name: 'Blue' })).toBeChecked()
      expect(submitted()).toEqual(['#007aff'])
    })

    it('checks the color a parent sets in onReset', async () => {
      render(<ControlledTest resetTo='#34c759' />)

      await userEvent.click(page.getByRole('radio', { name: 'Blue' }))
      await userEvent.click(page.getByRole('button', { name: 'Reset' }))

      await expect.element(page.getByRole('status')).toHaveTextContent('#34c759')
      await expect.element(page.getByRole('radio', { name: 'Green' })).toBeChecked()
      expect(submitted()).toEqual(['#34c759'])
    })

    it('checks the default color of a ColorPicker again after a form reset', async () => {
      render(
        <form aria-label='Profile'>
          <ColorPicker defaultValue='#ff3b30'>
            <ColorSwatchPicker aria-label='Accent color' name='accent'>
              {COLORS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
            </ColorSwatchPicker>
          </ColorPicker>
          <button type='reset'>Reset</button>
        </form>
      )

      await userEvent.click(page.getByRole('radio', { name: 'Blue' }))
      await userEvent.click(page.getByRole('button', { name: 'Reset' }))

      await expect.element(page.getByRole('radio', { name: 'Red' })).toBeChecked()
      expect(submitted()).toEqual(['#ff3b30'])
    })

    it('takes an empty value as a no-color swatch', async () => {
      const onChangeValue = vi.fn()
      render(
        <ColorSwatchPicker aria-label='Label color' name='label' defaultValue='#ff3b30' onChangeValue={onChangeValue}>
          <ColorSwatchPickerItem value='' aria-label='No color' />
          <ColorSwatchPickerItem value='#ff3b30' aria-label='Red' />
        </ColorSwatchPicker>
      )

      await userEvent.click(page.getByRole('radio', { name: 'No color' }))
      expect(onChangeValue).toHaveBeenLastCalledWith('')
      await expect.element(page.getByRole('radio', { name: 'Red' })).not.toBeChecked()
    })

    it('follows a controlled color written in another format', async () => {
      const { rerender } = render(<PaletteTest value='#F00' />)
      await expect.element(page.getByRole('radio', { name: 'Red' })).not.toBeChecked()

      rerender(<PaletteTest value='#007AFF' />)
      await expect.element(page.getByRole('radio', { name: 'Blue' })).toBeChecked()
    })
  })

  describe('Performance', () => {
    it('renders only the swatches whose checked state changes when the color of a ColorPicker changes', async () => {
      const { keysOf, clear } = countComponentRenders()
      const palette = <PaletteTest />
      const r = render(<ColorPicker value='#123456'>{palette}</ColorPicker>)
      clear()

      r.rerender(<ColorPicker value='#123457'>{palette}</ColorPicker>)
      expect(keysOf('ColorSwatchPickerItem')).toEqual({})

      r.rerender(<ColorPicker value='#34c759'>{palette}</ColorPicker>)
      await expect.element(page.getByRole('radio', { name: 'Green' })).toBeChecked()
      expect(keysOf('ColorSwatchPickerItem')).toEqual({ '#34c759': 1 })
    })
  })
})
