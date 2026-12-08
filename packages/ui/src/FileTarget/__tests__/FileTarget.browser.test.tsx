import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { FileTarget } from '..';

afterEach(cleanup);

const report = new File(['report'], 'report.pdf', { type: 'application/pdf' })
const photo = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' })

const namesOf = (files: readonly File[] | undefined) => files?.map((file) => file.name)

const drag = (target: Element, type: string, files: readonly File[]) => {
  const transfer = new DataTransfer()
  for (const file of files) transfer.items.add(file)
  const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: transfer })
  target.dispatchEvent(event)
  return event
}

const paste = (target: Element, files: readonly File[]) => {
  const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', { value: { files } })
  target.dispatchEvent(event)
  return event
}

describe('FileTarget', () => {
  describe('Critical User Paths', () => {
    it('accepts the files dropped on it, marking itself while they are over it', async () => {
      const onAcceptFiles = vi.fn()
      const view = render(<FileTarget data-testid='target' multiple onAcceptFiles={onAcceptFiles}><p>Chat</p></FileTarget>)
      const target = view.getByTestId('target')

      drag(view.getByText('Chat'), 'dragenter', [photo])
      await expect.element(target).toHaveAttribute('data-dragging')
      expect(drag(target, 'dragover', [photo]).defaultPrevented).toBe(true)

      expect(drag(target, 'drop', [photo, report]).defaultPrevented).toBe(true)

      expect(namesOf(onAcceptFiles.mock.lastCall?.[0])).toEqual(['photo.jpg', 'report.pdf'])
      await expect.element(target).not.toHaveAttribute('data-dragging')
    })

    it('accepts the files pasted while the focus is inside it and leaves a paste of text alone', () => {
      const onAcceptFiles = vi.fn()
      const view = render(<FileTarget onAcceptFiles={onAcceptFiles}><textarea aria-label='Message' /></FileTarget>)
      const message = view.getByLabelText('Message')

      expect(paste(message, []).defaultPrevented).toBe(false)
      expect(paste(message, [photo]).defaultPrevented).toBe(true)

      expect(namesOf(onAcceptFiles.mock.lastCall?.[0])).toEqual(['photo.jpg'])
      expect(onAcceptFiles).toHaveBeenCalledOnce()
    })

    it('makes its child the target with asChild', async () => {
      const view = render(<FileTarget asChild><section aria-label='Chat' /></FileTarget>)
      const target = view.getByRole('region', { name: 'Chat' })

      drag(target, 'dragenter', [photo])
      await expect.element(target).toHaveAttribute('data-dragging')
    })
  })

  describe('Error handling', () => {
    it('marks itself rejecting while the dragged files cannot match accept and rejects the files it does not accept', async () => {
      const onAcceptFiles = vi.fn()
      const onRejectFiles = vi.fn()
      const view = render(<FileTarget data-testid='target' accept='image/*' multiple onAcceptFiles={onAcceptFiles} onRejectFiles={onRejectFiles} />)
      const target = view.getByTestId('target')

      drag(target, 'dragenter', [report])
      await expect.element(target).toHaveAttribute('data-rejecting')
      expect(drag(target, 'dragover', [report]).defaultPrevented).toBe(true)
      drag(target, 'dragleave', [report])

      drag(target, 'dragenter', [report, photo])
      drag(target, 'drop', [report, photo])

      expect(namesOf(onAcceptFiles.mock.lastCall?.[0])).toEqual(['photo.jpg'])
      expect(namesOf(onRejectFiles.mock.lastCall?.[0])).toEqual(['report.pdf'])
    })
  })

  describe('Edge Cases', () => {
    it('unmarks itself when a drag leaves it after the element under the pointer was removed', async () => {
      const view = render(
        <FileTarget data-testid='target'>
          <p>Hint</p>
        </FileTarget>,
      )
      const target = view.getByTestId('target')
      const hint = view.getByText('Hint')

      drag(target, 'dragenter', [photo])
      drag(hint, 'dragenter', [photo])
      drag(target, 'dragleave', [photo])
      hint.remove()
      drag(target, 'dragenter', [photo])
      drag(hint, 'dragleave', [photo])
      await expect.element(target).toHaveAttribute('data-dragging')

      drag(target, 'dragleave', [photo])

      await expect.element(target).not.toHaveAttribute('data-dragging')
    })

    it('lets a drag and a paste pass while disabled', () => {
      const onAcceptFiles = vi.fn()
      const view = render(<FileTarget data-testid='target' disabled onAcceptFiles={onAcceptFiles} />)
      const target = view.getByTestId('target')

      drag(target, 'dragenter', [photo])
      expect(drag(target, 'dragover', [photo]).defaultPrevented).toBe(false)
      expect(paste(target, [photo]).defaultPrevented).toBe(false)
      expect(target).not.toHaveAttribute('data-dragging')
      expect(onAcceptFiles).not.toHaveBeenCalled()
    })

    it('unmarks a target when a drag leaves it across a disabled target inside it', async () => {
      const view = render(
        <FileTarget data-testid='outer'>
          <p>Outside</p>
          <FileTarget disabled>
            <p>Inside</p>
          </FileTarget>
        </FileTarget>,
      )
      const outer = view.getByTestId('outer')
      const outside = view.getByText('Outside')
      const inside = view.getByText('Inside')

      drag(outside, 'dragenter', [photo])
      drag(inside, 'dragenter', [photo])
      drag(outside, 'dragleave', [photo])
      drag(outside, 'dragenter', [photo])
      drag(inside, 'dragleave', [photo])
      await expect.element(outer).toHaveAttribute('data-dragging')

      drag(outside, 'dragleave', [photo])

      await expect.element(outer).not.toHaveAttribute('data-dragging')
    })
  })
})
