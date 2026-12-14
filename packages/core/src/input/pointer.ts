import { clickSource, pointerdownSource, pointermoveSource, pointeroutSource, pointeroverSource, pointerTrackingSource, touchmoveSource, wheelSource } from '../dom/handlers'
import { InputSpec, NONE } from './spec'

export const down: InputSpec = { type: 'pointer', name: 'down', mods: NONE, sources: () => [pointerdownSource] }
export const press: InputSpec = { type: 'pointer', name: 'press', mods: NONE, sources: () => [clickSource] }
export const drag: InputSpec = { type: 'pointer', name: 'drag', mods: NONE, sources: () => [pointerdownSource, touchmoveSource] }
export const dragOver: InputSpec = { type: 'pointer', name: 'dragOver', mods: NONE, sources: () => [pointerdownSource] }
export const release: InputSpec = { type: 'pointer', name: 'release', mods: NONE, sources: () => [pointerdownSource] }
export const cancel: InputSpec = { type: 'pointer', name: 'cancel', mods: NONE, sources: () => [pointerdownSource] }
export const hover: InputSpec = { type: 'pointer', name: 'hover', mods: NONE, sources: () => [pointermoveSource, pointerTrackingSource] }
export const enter: InputSpec = { type: 'pointer', name: 'enter', mods: NONE, sources: () => [pointeroverSource] }
export const leave: InputSpec = { type: 'pointer', name: 'leave', mods: NONE, sources: () => [pointeroutSource] }
export const wheel: InputSpec = { type: 'pointer', name: 'wheel', mods: NONE, sources: () => [wheelSource] }
export const spin: InputSpec = { type: 'pointer', name: 'spin', mods: NONE, sources: () => [wheelSource] }
