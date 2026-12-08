import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { server, userEvent } from 'vitest/browser';

import { FileField, FileFieldClear, FileFieldInput, FileFieldProps, FileFieldTrigger, FileFieldValue } from '..';
import { FileTarget } from '../../FileTarget';
import { TextField } from '../../TextField';
import { Toolbar } from '../../Toolbar';

afterEach(cleanup);

const report = new File(['report'], 'report.pdf', { type: 'application/pdf' })
const photo = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' })

const Attachments = ({ required, ...props }: FileFieldProps & { required?: boolean }) => (
  <FileField {...props}>
    <FileFieldTrigger>
      <FileFieldInput name='attachments' multiple required={required} />
      Attach files
    </FileFieldTrigger>
  </FileField>
)

const namesOf = (files: readonly File[] | undefined) => files?.map((file) => file.name)

const Photos = ({ onRejectFiles, ...props }: FileFieldProps & { onRejectFiles?(files: readonly File[]): void }) => (
  <FileField {...props}>
    <FileTarget data-testid='zone' onRejectFiles={onRejectFiles}>
      <FileFieldTrigger>
        <FileFieldInput name='photos' accept='image/*' multiple />
        Browse
      </FileFieldTrigger>
    </FileTarget>
  </FileField>
)

const Resume = (props: FileFieldProps) => (
  <FileField {...props}>
    <TextField>
      <FileFieldTrigger>
        <FileFieldInput accept='.pdf' />
        Choose file
      </FileFieldTrigger>
      <FileFieldValue placeholder='No file chosen' />
      <FileFieldClear aria-label='Clear'>×</FileFieldClear>
    </TextField>
  </FileField>
)

const drag = (target: Element, type: string, files: readonly File[]) => {
  const transfer = new DataTransfer()
  for (const file of files) transfer.items.add(file)
  const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: transfer })
  target.dispatchEvent(event)
  return event
}

describe('FileField', () => {
  describe('Critical User Paths', () => {
    it('reports the files the user chooses', async () => {
      const onChangeFiles = vi.fn()
      const view = render(<Attachments onChangeFiles={onChangeFiles} />)

      await userEvent.upload(view.getByLabelText('Attach files'), [report, photo])

      await expect.poll(() => namesOf(onChangeFiles.mock.lastCall?.[0])).toEqual(['report.pdf', 'photo.jpg'])
    })

    it('submits the files with the form and reports none when the form resets', async () => {
      const onChangeFiles = vi.fn()
      const view = render(<form aria-label='Message'><Attachments onChangeFiles={onChangeFiles} /><button type='reset'>Reset</button></form>)
      const form = view.getByRole('form') as HTMLFormElement
      await userEvent.upload(view.getByLabelText('Attach files'), [photo])

      expect(namesOf(new FormData(form).getAll('attachments') as File[])).toEqual(['photo.jpg'])

      await userEvent.click(view.getByRole('button', { name: 'Reset' }))

      await expect.poll(() => onChangeFiles.mock.lastCall?.[0]).toEqual([])
    })

    it('writes the files dropped on a file target inside it into the input, marking the target while they are over it', async () => {
      const onChangeFiles = vi.fn()
      const view = render(<Photos onChangeFiles={onChangeFiles} />)
      const zone = view.getByTestId('zone')
      const input = view.getByLabelText('Browse') as HTMLInputElement
      const onChange = vi.fn()
      input.addEventListener('change', onChange)

      drag(zone, 'dragenter', [photo])
      await expect.element(zone).toHaveAttribute('data-dragging')
      expect(drag(zone, 'dragover', [photo]).defaultPrevented).toBe(true)

      expect(drag(zone, 'drop', [photo]).defaultPrevented).toBe(true)

      await expect.element(zone).not.toHaveAttribute('data-dragging')
      expect(namesOf(Array.from(input.files ?? []))).toEqual(['photo.jpg'])
      expect(onChange).toHaveBeenCalledOnce()
      expect(onChangeFiles).toHaveBeenCalledOnce()
      expect(namesOf(onChangeFiles.mock.lastCall?.[0])).toEqual(['photo.jpg'])
    })

    it('shows the names of the chosen files and empties the input with the clear button, moving the focus to the input', async () => {
      const onChangeFiles = vi.fn()
      const view = render(<Resume onChangeFiles={onChangeFiles} />)
      const input = view.getByLabelText('Choose file') as HTMLInputElement
      expect(view.getByText('No file chosen')).toBeInTheDocument()
      expect(view.queryByRole('button', { name: 'Clear' })).toBeNull()

      await userEvent.upload(input, [report])
      await expect.element(view.getByText('report.pdf')).toBeInTheDocument()

      await userEvent.click(view.getByRole('button', { name: 'Clear' }))

      expect(input.files).toHaveLength(0)
      expect(onChangeFiles).toHaveBeenCalledTimes(2)
      expect(onChangeFiles).toHaveBeenLastCalledWith([])
      expect(input).toHaveFocus()
      await expect.element(view.getByText('No file chosen')).toBeInTheDocument()
    })
  })

  describe('Error handling', () => {
    it('rejects the dropped files the input does not accept and keeps the rest', async () => {
      const onChangeFiles = vi.fn()
      const onRejectFiles = vi.fn()
      const view = render(<Photos onChangeFiles={onChangeFiles} onRejectFiles={onRejectFiles} />)
      const zone = view.getByTestId('zone')

      drag(zone, 'dragenter', [report])
      await expect.element(zone).toHaveAttribute('data-rejecting')

      drag(zone, 'drop', [report, photo])

      expect(namesOf(onRejectFiles.mock.lastCall?.[0])).toEqual(['report.pdf'])
      expect(namesOf(onChangeFiles.mock.lastCall?.[0])).toEqual(['photo.jpg'])
      await expect.element(zone).not.toHaveAttribute('data-rejecting')
    })

    it('moves the focus to the input in its trigger when a required field blocks the submit', async () => {
      const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault())
      const view = render(<form><Attachments required /><button>Send</button></form>)
      view.container.querySelector('form')!.addEventListener('submit', onSubmit)

      await userEvent.click(view.getByRole('button', { name: 'Send' }))

      expect(onSubmit).not.toHaveBeenCalled()
      expect(view.getByLabelText('Attach files')).toHaveFocus()
    })
  })

  describe('Edge Cases', () => {
    it('writes the files dropped on a file target into its input through another widget between them', () => {
      const onChangeFiles = vi.fn()
      const view = render(
        <FileField onChangeFiles={onChangeFiles}>
          <Toolbar aria-label='Composer'>
            <FileTarget data-testid='zone'>
              <FileFieldTrigger>
                <FileFieldInput accept='image/*' />
                Browse
              </FileFieldTrigger>
            </FileTarget>
          </Toolbar>
        </FileField>,
      )
      const input = view.getByLabelText('Browse') as HTMLInputElement

      drag(view.getByTestId('zone'), 'drop', [photo])

      expect(namesOf(Array.from(input.files ?? []))).toEqual(['photo.jpg'])
      expect(onChangeFiles).toHaveBeenCalledOnce()
    })
  })

  describe('Accessibility', () => {
    it('is one tab stop, the input named by its trigger, and disables the input while disabled', async () => {
      const view = render(<><button>Before</button><Attachments /><button>After</button></>)
      const input = view.getByLabelText('Attach files')
      const tab = server.browser === 'webkit' ? '{Alt>}{Tab}{/Alt}' : '{Tab}'

      view.getByRole('button', { name: 'Before' }).focus()
      await userEvent.keyboard(tab)
      expect(input).toHaveFocus()

      await userEvent.keyboard(tab)
      expect(view.getByRole('button', { name: 'After' })).toHaveFocus()

      view.rerender(<><button>Before</button><Attachments disabled /><button>After</button></>)
      expect(input).toBeDisabled()
    })

    it('lets a file target inside it take no drop while disabled, so the browser handles it', () => {
      const onChangeFiles = vi.fn()
      const view = render(<Photos disabled onChangeFiles={onChangeFiles} />)
      const zone = view.getByTestId('zone')

      drag(zone, 'dragenter', [photo])
      expect(drag(zone, 'dragover', [photo]).defaultPrevented).toBe(false)
      expect(zone).not.toHaveAttribute('data-dragging')
      expect(onChangeFiles).not.toHaveBeenCalled()
    })
  })
})
