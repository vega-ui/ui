import type { Bound } from '../dom/connect'

export type PaintedSelections = Readonly<Partial<Record<'props' | 'live', { readonly selected: readonly unknown[] }>>>

export type UnpaintedCheck = (bound: Bound<unknown>, painted: PaintedSelections | undefined, state: unknown) => void

let verifying = false
let unpaintedCheck: UnpaintedCheck | undefined

export const verify = (enabled: boolean, check?: UnpaintedCheck) => {
  verifying = enabled
  unpaintedCheck = enabled ? check : undefined
}

export const isVerifying = () => verifying

export const checkUnpainted = (bound: Bound<unknown>, painted: PaintedSelections | undefined, state: unknown) => unpaintedCheck?.(bound, painted, state)
