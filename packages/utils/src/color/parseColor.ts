import { clamp } from '../clamp'
import { ColorSpace, RGBColor } from './types'

const HEX = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i

const FUNCTION = /^color\(\s*(srgb|display-p3)\s+([^\s/]+)\s+([^\s/]+)\s+([^\s/]+)\s*(?:\/\s*([^\s/]+)\s*)?\)$/i

const NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?(%?)$/i

const expand = (digits: string) => (digits.length > 4 ? digits : Array.from(digits, (digit) => digit + digit).join(''))

const parseHex = (digits: string): RGBColor => {
  const full = expand(digits)
  const [red, green, blue, alpha = 255] = (full.match(/../g) ?? []).map((pair) => parseInt(pair, 16))

  return { space: 'srgb', red: red / 255, green: green / 255, blue: blue / 255, alpha: alpha / 255 }
}

const parseComponent = (text: string) => {
  const match = NUMBER.exec(text)
  if (!match) return undefined

  const number = parseFloat(text)
  const value = match[3] === '%' ? number / 100 : number

  return clamp(0, value, 1)
}

const parseFunction = ([, space, ...texts]: RegExpExecArray): RGBColor | undefined => {
  const [red, green, blue, alpha] = texts.map((text) => (text === undefined ? 1 : parseComponent(text)))
  if (red === undefined || green === undefined || blue === undefined || alpha === undefined) return undefined

  return { space: space.toLowerCase() as ColorSpace, red, green, blue, alpha }
}

/**
 * Parses a hex color, `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa` with or
 * without `#`, or a CSS `color(srgb …)` or `color(display-p3 …)` with an
 * optional alpha after `/`. Returns `undefined` for any other text.
 */
export const parseColor = (value: string): RGBColor | undefined => {
  const text = value.trim()
  const hex = HEX.exec(text)
  if (hex) return parseHex(hex[1])

  const call = FUNCTION.exec(text)
  if (call) return parseFunction(call)

  return undefined
}
