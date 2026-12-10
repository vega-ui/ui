import { describe, expect, it } from 'vitest'
import { convertColor, formatColor, parseColor } from '../../color'

const hexOf = (text: string) => {
  const color = parseColor(text)
  if (!color) return undefined

  return formatColor(convertColor(color, 'srgb'), { alpha: true })
}

describe('parseColor', () => {
  it('reads hex colors of every length, with or without #, in any case', () => {
    expect(parseColor('#ff8000')).toEqual({ space: 'srgb', red: 1, green: 128 / 255, blue: 0, alpha: 1 })
    expect(parseColor('F80')).toEqual({ space: 'srgb', red: 1, green: 136 / 255, blue: 0, alpha: 1 })
    expect(parseColor('#ff000080')?.alpha).toBe(128 / 255)
    expect(parseColor('#f008')?.alpha).toBe(136 / 255)
  })

  it('reads color() in sRGB and Display P3 with numbers, percentages and alpha', () => {
    expect(parseColor('color(display-p3 1 0.5 0)')).toEqual({ space: 'display-p3', red: 1, green: 0.5, blue: 0, alpha: 1 })
    expect(parseColor('color(srgb 100% 50% 0% / 25%)')).toEqual({ space: 'srgb', red: 1, green: 0.5, blue: 0, alpha: 0.25 })
  })

  it.each([
    ['RebeccaPurple', '#663399ff'],
    ['transparent', '#00000000'],
    ['rgb(255 128 0)', '#ff8000ff'],
    ['rgb(100% 50% 0% / 50%)', '#ff800080'],
    ['rgba(255, 128, 0, 0.5)', '#ff800080'],
    ['rgb(none 128 0)', '#008000ff'],
    ['rgb(300 -10 0 / 2)', '#ff0000ff'],
    ['hsl(120 100% 50%)', '#00ff00ff'],
    ['hsla(0.5turn, 100%, 50%, 0.3)', '#00ffff4d'],
    ['hsl(-120deg 150 50)', '#0000ffff'],
    ['hwb(120 20 30)', '#33b333ff'],
    ['hwb(120 60% 60%)', '#808080ff'],
    ['lab(50% 40 30)', '#bb5846ff'],
    ['lch(50 30 none)', '#a66278ff'],
    ['oklab(60% 25% -25%)', '#9f63baff'],
    ['oklch(0.7 0.1 200)', '#40b1b7ff'],
    ['oklch(0.7 0.4 150)', '#00d600ff'],
    ['color(srgb-linear 0.5 0.5 0.5)', '#bcbcbcff'],
    ['color(xyz-d50 0.5 0.5 0.5)', '#beb9cfff'],
    ['color(xyz 0.5 0.5 0.5)', '#ccb7b4ff'],
    ['color(a98-rgb 1 0 0)', '#ff0000ff'],
    ['color(prophoto-rgb 1 0 0)', '#ff0000ff'],
    ['color(rec2020 1 0 0)', '#ff0000ff'],
  ])('reads %s as %s, like a native color input', (text, hex) => {
    expect(hexOf(text)).toBe(hex)
  })

  it('keeps a color outside the sRGB gamut for Display P3, like a native color input with colorspace', () => {
    const color = parseColor('oklch(0.7 0.2 150)')
    expect(color?.red).toBeLessThan(0)
    expect(hexOf('oklch(0.7 0.2 150)')).toBe('#00bf54ff')
    expect(color && formatColor(convertColor(color, 'display-p3'))).toBe('color(display-p3 0.317813 0.736696 0.379141)')
  })

  it('rejects any other text, like a native color input', () => {
    expect(parseColor('')).toBeUndefined()
    expect(parseColor('#ff00')).toBeDefined()
    expect(parseColor('#ff000')).toBeUndefined()
    expect(parseColor('constructor')).toBeUndefined()
    expect(parseColor('rgb(255, 0 0)')).toBeUndefined()
    expect(parseColor('rgb(100%, 0, 0)')).toBeUndefined()
    expect(parseColor('rgb(255, none, 0)')).toBeUndefined()
    expect(parseColor('hsl(120, 100, 50)')).toBeUndefined()
    expect(parseColor('lab(50, 40, 30)')).toBeUndefined()
    expect(parseColor('rgb(255 0 0 / 1 / 1)')).toBeUndefined()
    expect(parseColor('hsl(120% 100% 50%)')).toBeUndefined()
    expect(parseColor('color(srgb 1 x 0)')).toBeUndefined()
    expect(parseColor('color(cmyk 1 0 0)')).toBeUndefined()
    expect(parseColor('rgb(calc(255) 0 0)')).toBeUndefined()
    expect(parseColor('color-mix(in srgb, red, blue)')).toBeUndefined()
  })
})
