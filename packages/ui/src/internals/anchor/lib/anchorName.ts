import type { CSSProperties } from 'react'

export const withAnchorName = (anchorName: string | undefined, style?: CSSProperties): CSSProperties | undefined => {
  if (!anchorName) return style
  if (!style?.anchorName) return { ...style, anchorName }

  return { ...style, anchorName: `${style.anchorName}, ${anchorName}` }
}
