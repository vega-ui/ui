import { ColorSpace } from './types'

type Matrix = readonly (readonly [number, number, number])[]

export const TO_XYZ: Record<ColorSpace, Matrix> = {
  'srgb': [
    [0.41239079926595934, 0.357584339383878, 0.1804807884018343],
    [0.21263900587151027, 0.715168678767756, 0.07219231536073371],
    [0.01933081871559182, 0.11919477979462598, 0.9505321522496607],
  ],
  'display-p3': [
    [0.4865709486482162, 0.26566769316909306, 0.1982172852343625],
    [0.2289745640697488, 0.6917385218365064, 0.079286914093745],
    [0, 0.04511338185890264, 1.043944368900976],
  ],
}

export const FROM_XYZ: Record<ColorSpace, Matrix> = {
  'srgb': [
    [3.2409699419045226, -1.537383177570094, -0.4986107602930034],
    [-0.9692436362808796, 1.8759675015077202, 0.04155505740717559],
    [0.05563007969699366, -0.20397695888897652, 1.0569715142428786],
  ],
  'display-p3': [
    [2.493496911941425, -0.9313836179191239, -0.40271078445071684],
    [-0.8294889695615747, 1.7626640603183463, 0.023624685841943577],
    [0.03584583024378447, -0.07617238926804182, 0.9568845240076872],
  ],
}

export const toLinear = (component: number) => {
  const magnitude = Math.abs(component)
  if (magnitude <= 0.04045) return component / 12.92

  return Math.sign(component) * ((magnitude + 0.055) / 1.055) ** 2.4
}

export const fromLinear = (component: number) => {
  const magnitude = Math.abs(component)
  if (magnitude <= 0.0031308) return component * 12.92

  return Math.sign(component) * (1.055 * magnitude ** (1 / 2.4) - 0.055)
}

export const multiply = (matrix: Matrix, vector: readonly number[]) => matrix.map((row) => row[0] * vector[0] + row[1] * vector[1] + row[2] * vector[2])
