import { isSameSwatchColor } from './isSameSwatchColor'

export const includesSwatchColor = (colors: string | string[] | undefined, color: string) => {
  if (colors === undefined) return false
  if (!Array.isArray(colors)) return isSameSwatchColor(colors, color)

  return colors.some((entry) => isSameSwatchColor(entry, color))
}
