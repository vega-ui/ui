import { describe, expect, it, vi } from 'vitest';
import { renderHook } from 'vitest-browser-react';
import { useObjectUrl } from '../useObjectUrl';

const photo = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' })
const report = new File(['report'], 'report.pdf', { type: 'application/pdf' })

describe('useObjectUrl', () => {
  it('returns an object URL of the blob and revokes it when the blob changes and on unmount', async () => {
    const revoke = vi.spyOn(URL, 'revokeObjectURL')
    const { result, rerender, unmount } = await renderHook((props?: { blob: Blob }) => useObjectUrl(props?.blob ?? photo))

    await expect.poll(() => result.current).toMatch(/^blob:/)
    const first = result.current

    await rerender({ blob: report })
    await expect.poll(() => result.current).not.toBe(first)
    expect(revoke).toHaveBeenCalledWith(first)

    const second = result.current
    await unmount()
    expect(revoke).toHaveBeenCalledWith(second)
    revoke.mockRestore()
  })

  it('returns nothing without a blob', async () => {
    const { result } = await renderHook(() => useObjectUrl(undefined))

    expect(result.current).toBeUndefined()
  })
})
