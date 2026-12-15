import { ColorFormat, isSameColorValue } from '../color'

const FORMAT: ColorFormat = { alpha: true, colorSpace: 'display-p3' }

export const isSameSwatchColor = (first: string, second: string, format = FORMAT) => isSameColorValue(first, second, format)

export const includesSwatchColor = (colors: string | readonly string[] | undefined, color: string, format = FORMAT) => {
  if (colors === undefined) return false
  if (typeof colors === 'string') return isSameSwatchColor(colors, color, format)

  return colors.some((entry) => isSameSwatchColor(entry, color, format))
}
