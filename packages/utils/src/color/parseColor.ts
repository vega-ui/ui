import { clamp } from '../clamp'
import { NAMED_COLORS } from './namedColors'
import { RGBColor } from './types'
import { A98_RGB_TO_XYZ, D50_TO_D65, D50_WHITE, FROM_XYZ, fromLinear, LMS_TO_XYZ, multiply, OKLAB_TO_LMS, PROPHOTO_RGB_TO_XYZ_D50, REC2020_TO_XYZ, TO_XYZ } from './xyz'

const HEX = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i

const CALL = /^([a-z-]+)\((.*)\)$/

const NUMBER = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%|deg|grad|rad|turn)?$/

const DEGREES: Partial<Record<string, number>> = { '': 1, deg: 1, grad: 0.9, rad: 180 / Math.PI, turn: 360 }

const LEGACY = new Set(['rgb', 'rgba', 'hsl', 'hsla'])

const KAPPA = 24389 / 27

const EPSILON = 216 / 24389

const REC2020_ALPHA = 1.09929682680944

const REC2020_BETA = 0.018053968510807

interface Component {
  readonly value: number
  readonly unit: string
}

interface Arguments {
  readonly channels: readonly string[]
  readonly alpha: string | undefined
  readonly legacy: boolean
}

type Convert = (components: readonly Component[], alpha: number, legacy: boolean) => RGBColor | undefined

const expand = (digits: string) => (digits.length > 4 ? digits : Array.from(digits, (digit) => digit + digit).join(''))

const parseHex = (digits: string): RGBColor => {
  const full = expand(digits)
  const [red, green, blue, alpha = 255] = (full.match(/../g) ?? []).map((pair) => parseInt(pair, 16))

  return { space: 'srgb', red: red / 255, green: green / 255, blue: blue / 255, alpha: alpha / 255 }
}

const srgb = ([red, green, blue]: readonly number[], alpha: number): RGBColor => ({ space: 'srgb', red, green, blue, alpha })

const fromXyz = (xyz: readonly number[], alpha: number) => srgb(multiply(FROM_XYZ.srgb, xyz).map(fromLinear), alpha)

const componentOf = (text: string): Component | undefined => {
  if (text === 'none') return { value: 0, unit: 'none' }

  const match = NUMBER.exec(text)
  if (!match) return undefined

  return { value: parseFloat(match[1]), unit: match[2] ?? '' }
}

const componentsOf = (texts: readonly string[]) => {
  const components: Component[] = []
  for (const text of texts) {
    const component = componentOf(text)
    if (!component) return undefined
    components.push(component)
  }

  return components
}

const amountOf = ({ value, unit }: Component, full: number) => {
  if (unit === '%') return (value / 100) * full
  if (unit === '' || unit === 'none') return value

  return undefined
}

const amountsOf = (components: readonly Component[], fulls: readonly number[]) => {
  const amounts: number[] = []
  for (const [index, component] of components.entries()) {
    const amount = amountOf(component, fulls[index])
    if (amount === undefined) return undefined
    amounts.push(amount)
  }

  return amounts
}

const hueOf = ({ value, unit }: Component) => {
  if (unit === 'none') return 0

  const degrees = DEGREES[unit]
  if (degrees === undefined) return undefined

  return (((value * degrees) % 360) + 360) % 360
}

const alphaOf = (text: string | undefined) => {
  if (text === undefined) return 1

  const component = componentOf(text)
  if (!component) return undefined

  const alpha = amountOf(component, 1)
  if (alpha === undefined) return undefined

  return clamp(0, alpha, 1)
}

const argumentsOf = (text: string): Arguments | undefined => {
  if (text.includes(',')) {
    const parts = text.split(',').map((part) => part.trim())
    if (parts.length > 4 || parts.includes('none')) return undefined

    return { channels: parts.slice(0, 3), alpha: parts[3], legacy: true }
  }

  const [channels, alpha, ...rest] = text.split('/')
  if (rest.length > 0) return undefined

  return { channels: channels.trim().split(/\s+/), alpha: alpha?.trim(), legacy: false }
}

const hslToRgb = (hue: number, saturation: number, lightness: number) => {
  const chroma = saturation * Math.min(lightness, 1 - lightness)

  return [0, 8, 4].map((offset) => {
    const position = (offset + hue / 30) % 12

    return lightness - chroma * Math.max(-1, Math.min(position - 3, 9 - position, 1))
  })
}

const fromLab = (lightness: number) => {
  const cubed = lightness ** 3
  if (cubed > EPSILON) return cubed

  return (116 * lightness - 16) / KAPPA
}

const labToXyz = (lightness: number, a: number, b: number) => {
  const y = (lightness + 16) / 116
  const x = a / 500 + y
  const z = y - b / 200
  const relative = [fromLab(x), lightness > KAPPA * EPSILON ? y ** 3 : lightness / KAPPA, fromLab(z)]

  return multiply(D50_TO_D65, relative.map((component, index) => component * D50_WHITE[index]))
}

const oklabToXyz = (lightness: number, a: number, b: number) => multiply(LMS_TO_XYZ, multiply(OKLAB_TO_LMS, [lightness, a, b]).map((component) => component ** 3))

const opposites = (chroma: number, hue: number) => {
  const radians = (hue * Math.PI) / 180

  return [Math.max(0, chroma) * Math.cos(radians), Math.max(0, chroma) * Math.sin(radians)]
}

const rgb: Convert = (components, alpha, legacy) => {
  if (legacy && components.some((component) => component.unit !== components[0].unit)) return undefined

  const amounts = amountsOf(components, [255, 255, 255])
  if (!amounts) return undefined

  return srgb(amounts.map((amount) => clamp(0, amount / 255, 1)), alpha)
}

const hsl: Convert = ([hueComponent, ...rest], alpha, legacy) => {
  if (legacy && rest.some((component) => component.unit !== '%')) return undefined

  const hue = hueOf(hueComponent)
  const amounts = amountsOf(rest, [100, 100])
  if (hue === undefined || !amounts) return undefined

  const [saturation, lightness] = amounts.map((amount) => clamp(0, amount, 100) / 100)

  return srgb(hslToRgb(hue, saturation, lightness), alpha)
}

const hwb: Convert = ([hueComponent, ...rest], alpha) => {
  const hue = hueOf(hueComponent)
  const amounts = amountsOf(rest, [100, 100])
  if (hue === undefined || !amounts) return undefined

  const [white, black] = amounts.map((amount) => clamp(0, amount, 100) / 100)
  if (white + black >= 1) {
    const gray = white / (white + black)

    return srgb([gray, gray, gray], alpha)
  }

  return srgb(hslToRgb(hue, 1, 0.5).map((component) => component * (1 - white - black) + white), alpha)
}

const lab: Convert = (components, alpha) => {
  const amounts = amountsOf(components, [100, 125, 125])
  if (!amounts) return undefined

  const [lightness, a, b] = amounts

  return fromXyz(labToXyz(clamp(0, lightness, 100), a, b), alpha)
}

const lch: Convert = ([lightnessComponent, chromaComponent, hueComponent], alpha) => {
  const hue = hueOf(hueComponent)
  const amounts = amountsOf([lightnessComponent, chromaComponent], [100, 150])
  if (hue === undefined || !amounts) return undefined

  const [lightness, chroma] = amounts
  const [a, b] = opposites(chroma, hue)

  return fromXyz(labToXyz(clamp(0, lightness, 100), a, b), alpha)
}

const oklab: Convert = (components, alpha) => {
  const amounts = amountsOf(components, [1, 0.4, 0.4])
  if (!amounts) return undefined

  const [lightness, a, b] = amounts

  return fromXyz(oklabToXyz(clamp(0, lightness, 1), a, b), alpha)
}

const oklch: Convert = ([lightnessComponent, chromaComponent, hueComponent], alpha) => {
  const hue = hueOf(hueComponent)
  const amounts = amountsOf([lightnessComponent, chromaComponent], [1, 0.4])
  if (hue === undefined || !amounts) return undefined

  const [lightness, chroma] = amounts
  const [a, b] = opposites(chroma, hue)

  return fromXyz(oklabToXyz(clamp(0, lightness, 1), a, b), alpha)
}

const FUNCTIONS: Partial<Record<string, Convert>> = { rgb, rgba: rgb, hsl, hsla: hsl, hwb, lab, lch, oklab, oklch }

const prophotoToLinear = (component: number) => {
  const magnitude = Math.abs(component)
  if (magnitude <= 16 / 512) return component / 16

  return Math.sign(component) * magnitude ** 1.8
}

const rec2020ToLinear = (component: number) => {
  const magnitude = Math.abs(component)
  if (magnitude < REC2020_BETA * 4.5) return component / 4.5

  return Math.sign(component) * ((magnitude + REC2020_ALPHA - 1) / REC2020_ALPHA) ** (1 / 0.45)
}

const XYZ_OF_SPACE: Partial<Record<string, (components: readonly number[]) => readonly number[]>> = {
  'srgb-linear': (components) => multiply(TO_XYZ.srgb, components),
  'a98-rgb': (components) => multiply(A98_RGB_TO_XYZ, components.map((component) => Math.sign(component) * Math.abs(component) ** (563 / 256))),
  'prophoto-rgb': (components) => multiply(D50_TO_D65, multiply(PROPHOTO_RGB_TO_XYZ_D50, components.map(prophotoToLinear))),
  'rec2020': (components) => multiply(REC2020_TO_XYZ, components.map(rec2020ToLinear)),
  'xyz': (components) => components,
  'xyz-d65': (components) => components,
  'xyz-d50': (components) => multiply(D50_TO_D65, components),
}

const parseColorFunction = ([space, ...texts]: readonly string[], alpha: number): RGBColor | undefined => {
  if (texts.length !== 3) return undefined

  const components = componentsOf(texts)
  if (!components) return undefined

  const amounts = amountsOf(components, [1, 1, 1])
  if (!amounts) return undefined

  if (space === 'srgb' || space === 'display-p3') {
    const [red, green, blue] = amounts.map((amount) => clamp(0, amount, 1))

    return { space, red, green, blue, alpha }
  }

  const toXyz = XYZ_OF_SPACE[space]
  if (!toXyz) return undefined

  return fromXyz(toXyz(amounts), alpha)
}

const parseCall = (name: string, text: string): RGBColor | undefined => {
  const args = argumentsOf(text)
  if (!args) return undefined
  if (args.legacy && !LEGACY.has(name)) return undefined

  const alpha = alphaOf(args.alpha)
  if (alpha === undefined) return undefined
  if (name === 'color') return parseColorFunction(args.channels, alpha)

  const convert = FUNCTIONS[name]
  if (!convert || args.channels.length !== 3) return undefined

  const components = componentsOf(args.channels)
  if (!components) return undefined

  return convert(components, alpha, args.legacy)
}

const parseName = (name: string): RGBColor | undefined => {
  if (name === 'transparent') return srgb([0, 0, 0], 0)

  const hex = NAMED_COLORS.get(name)
  if (hex === undefined) return undefined

  return parseHex(hex)
}

/**
 * Parses a CSS color like a native `<input type="color">`: a hex color,
 * `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`, also without `#`; a named
 * color or `transparent`; `rgb()`, `rgba()`, `hsl()` and `hsla()` in the
 * modern and the legacy comma syntax; `hwb()`, `lab()`, `lch()`, `oklab()`,
 * `oklch()` and `color()` in every predefined color space, with an optional
 * alpha after `/` and `none` for a missing component. `color(srgb …)` and
 * `color(display-p3 …)` keep their space, every other color is in sRGB: a
 * color outside the sRGB gamut, like a vivid `oklch()`, gets components
 * outside `0` to `1` that `convertColor` keeps and `formatColor` clamps.
 * Returns `undefined` for any other text, also for `calc()`, relative colors
 * and `color-mix()`.
 */
export const parseColor = (value: string): RGBColor | undefined => {
  const text = value.trim().toLowerCase()
  const hex = HEX.exec(text)
  if (hex) return parseHex(hex[1])

  const call = CALL.exec(text)
  if (call) return parseCall(call[1], call[2])

  return parseName(text)
}
