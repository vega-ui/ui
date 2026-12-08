import { isSameColorValue } from '@vega-ui/widgets/color'

const FORMAT = { alpha: true, colorSpace: 'display-p3' } as const

export const isSameSwatchColor = (first: string, second: string) => isSameColorValue(first, second, FORMAT)
