import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { AttachmentImage, AttachmentThumbnail } from '..';

afterEach(cleanup);

const createPhoto = async () => {
  const canvas = document.createElement('canvas')
  canvas.width = 4
  canvas.height = 4
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  return new File([blob ?? ''], 'photo.png', { type: 'image/png' })
}

const report = new File(['report'], 'report.pdf', { type: 'application/pdf' })

describe('Attachment', () => {
  describe('Critical User Paths', () => {
    it('shows the image of an image file once it loads', async () => {
      const view = render(<AttachmentThumbnail><AttachmentImage data-testid='photo' file={await createPhoto()} alt='' /></AttachmentThumbnail>)
      const image = view.getByTestId('photo')

      await expect.element(image).toHaveAttribute('data-status', 'loaded')
      expect(image.getAttribute('src')).toMatch(/^blob:/)
    })

    it('shows no image for a file that is not an image and for an image that fails to load', async () => {
      const view = render(
        <>
          <AttachmentImage data-testid='report' file={report} alt='' />
          <AttachmentImage data-testid='missing' src='/files/missing.png' alt='' />
        </>,
      )

      expect(view.getByTestId('report')).not.toHaveAttribute('src')
      await expect.element(view.getByTestId('missing')).toHaveAttribute('data-status', 'error')
    })
  })
})
