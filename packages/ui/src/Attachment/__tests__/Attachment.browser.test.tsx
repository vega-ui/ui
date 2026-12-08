import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { Attachment, AttachmentThumbnail } from '..';

afterEach(cleanup);

const photo = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' })
const report = new File(['report'], 'report.pdf', { type: 'application/pdf' })

describe('Attachment', () => {
  describe('Critical User Paths', () => {
    it('shows an image file and the children for any other file', async () => {
      const view = render(
        <>
          <AttachmentThumbnail data-testid='photo' file={photo}>icon</AttachmentThumbnail>
          <AttachmentThumbnail data-testid='report' file={report}>icon</AttachmentThumbnail>
        </>,
      )
      const thumbnail = view.getByTestId('photo')

      await expect.poll(() => thumbnail.style.getPropertyValue('--attachment-thumbnail-image')).toMatch(/^url\("blob:/)
      expect(thumbnail).toHaveAttribute('data-image')
      expect(thumbnail).toHaveTextContent('')
      expect(view.getByTestId('report')).toHaveTextContent('icon')
    })

    it('shows a stored file by its URL', () => {
      const view = render(<AttachmentThumbnail data-testid='thumbnail' src='/files/photo.jpg'>icon</AttachmentThumbnail>)

      expect(view.getByTestId('thumbnail').style.getPropertyValue('--attachment-thumbnail-image')).toBe('url("/files/photo.jpg")')
    })

    it('becomes its child with asChild, such as a link that downloads the file', () => {
      const view = render(<Attachment asChild><a href='/files/report.pdf' download>report.pdf</a></Attachment>)

      expect(view.getByRole('link', { name: 'report.pdf' })).toHaveAttribute('download')
    })
  })
})
