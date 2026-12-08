import { useEffect, useState } from 'react';

interface ObjectUrl {
  readonly blob: Blob
  readonly url: string
}

/**
 * Returns an object URL of a file or a blob, such as a `File` the user chose,
 * for an image or a link to it. The URL is created after the render, so the
 * server and the first client render return `undefined`, and it is revoked
 * when the blob changes or the component unmounts.
 */
export const useObjectUrl = (blob: Blob | null | undefined): string | undefined => {
  const [current, setCurrent] = useState<ObjectUrl>()

  useEffect(() => {
    if (!blob) return

    const url = URL.createObjectURL(blob)
    setCurrent({ blob, url })

    return () => URL.revokeObjectURL(url)
  }, [blob])

  if (!blob || current?.blob !== blob) return undefined

  return current.url
}
