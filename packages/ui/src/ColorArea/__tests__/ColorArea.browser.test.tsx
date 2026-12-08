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
