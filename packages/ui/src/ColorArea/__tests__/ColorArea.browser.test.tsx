import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { page, userEvent } from 'vitest/browser';

import { ColorArea, type ColorAreaProps } from '../ColorArea';
import { ColorAreaInput, ColorAreaThumb } from '../components';

afterEach(cleanup);

const AreaTest = (props: Partial<ColorAreaProps>) => (
  <ColorArea data-testid='area' style={{ width: 200, height: 100, position: 'relative' }} {...props}>
    <ColorAreaThumb />
    <ColorAreaInput axis='x' aria-label='Saturation' />
    <ColorAreaInput axis='y' aria-label='Brightness' />
  </ColorArea>
)

describe('ColorArea', () => {
  describe('Critical User Paths', () => {
    it('takes saturation across and brightness upwards from the pressed point and focuses the saturation', async () => {
      const onChangeValue = vi.fn()
      render(<AreaTest defaultValue='#ff0000' onChangeValue={onChangeValue} />)

      await userEvent.click(page.getByTestId('area'), { position: { x: 50, y: 25 } })
      await expect.element(page.getByRole('slider', { name: 'Saturation' })).toHaveValue('25')
      await expect.element(page.getByRole('slider', { name: 'Brightness' })).toHaveValue('75')
      await expect.element(page.getByRole('slider', { name: 'Saturation' })).toHaveFocus()
      expect(onChangeValue).toHaveBeenLastCalledWith('#bf8f8f')
    })

    it('steps with the arrows from either input', async () => {
      const onChangeValue = vi.fn()
      render(<AreaTest defaultValue='#808080' onChangeValue={onChangeValue} />)

      const input = page.getByRole('slider', { name: 'Saturation' }).element() as HTMLInputElement
      input.focus()
      await userEvent.keyboard('{ArrowRight}{ArrowUp}')
      await expect.element(page.getByRole('slider', { name: 'Saturation' })).toHaveValue('1')
      await expect.element(page.getByRole('slider', { name: 'Brightness' })).toHaveValue('51')
    })
  })

  describe('Edge Cases', () => {
    it('fires input on every move of a drag and change once it is released, like a native range', async () => {
      render(<AreaTest defaultValue='#808080' />)
      const area = page.getByTestId('area').element()
      const input = page.getByRole('slider', { name: 'Saturation' }).element()
      const onInput = vi.fn()
      const onChange = vi.fn()
      input.addEventListener('input', onInput)
      input.addEventListener('change', onChange)
      const box = area.getBoundingClientRect()
      const at = (x: number) => ({ bubbles: true, isPrimary: true, pointerId: 7, buttons: 1, clientX: box.left + x, clientY: box.top + 50 })

      area.dispatchEvent(new PointerEvent('pointerdown', at(20)))
      for (const x of [60, 100, 140]) {
        document.dispatchEvent(new PointerEvent('pointermove', at(x)))
        await expect.poll(() => (input as HTMLInputElement).value).toBe(String(x / 2))
      }
      expect(onInput).toHaveBeenCalledTimes(4)
      expect(onChange).not.toHaveBeenCalled()

      document.dispatchEvent(new PointerEvent('pointerup', { ...at(140), buttons: 0 }))
      await expect.poll(() => onChange.mock.calls.length).toBe(1)
    })

    it('keeps the exact brightness when only the saturation moves', async () => {
      const onChangeValue = vi.fn()
      render(<AreaTest defaultValue='#3b82f6' onChangeValue={onChangeValue} />)

      const input = page.getByRole('slider', { name: 'Saturation' }).element() as HTMLInputElement
      input.focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(onChangeValue).toHaveBeenLastCalledWith('#3980f6')
    })

    it('ignores presses while disabled', async () => {
      const onChangeValue = vi.fn()
      render(<AreaTest defaultValue='#ff0000' onChangeValue={onChangeValue} disabled />)

      await userEvent.click(page.getByTestId('area'), { position: { x: 50, y: 25 }, force: true })
      expect(onChangeValue).not.toHaveBeenCalled()
    })
  })
})
