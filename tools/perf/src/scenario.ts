import type { ReactNode } from 'react'

export interface Scenario {
  vega: (count: number) => ReactNode
  native?: (count: number) => ReactNode
}

export type Scenarios = Record<string, Scenario>

export const range = (count: number) => Array.from({ length: count }, (_, index) => index)

export const options = (count: number) => range(count).map((index) => `Option ${index + 1}`)
