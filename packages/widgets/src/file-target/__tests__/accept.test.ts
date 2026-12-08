import { describe, expect, it } from 'vitest'
import { acceptsFile, rejectsDraggedTypes } from '../accept'

const report = { name: 'report.pdf', type: 'application/pdf' }
const photo = { name: 'photo.jpg', type: 'image/jpeg' }

describe('Critical User Paths', () => {
  it('matches accept by extension, exact type and type group, ignoring case and spaces', () => {
    expect(acceptsFile('', report)).toBe(true)
    expect(acceptsFile(' .PDF , image/png', report)).toBe(true)
    expect(acceptsFile('image/*', photo)).toBe(true)
    expect(acceptsFile('image/png', photo)).toBe(false)
    expect(acceptsFile('.pdf', { name: 'archive.pdf.zip', type: 'application/zip' })).toBe(false)
  })
})

describe('Edge Cases', () => {
  it('rejects dragged types only when every type is known and none can match', () => {
    expect(rejectsDraggedTypes('image/*', ['application/pdf'])).toBe(true)
    expect(rejectsDraggedTypes('image/*', ['application/pdf', 'image/png'])).toBe(false)
    expect(rejectsDraggedTypes('image/*', [''])).toBe(false)
    expect(rejectsDraggedTypes('.pdf', ['text/plain'])).toBe(false)
  })
})
