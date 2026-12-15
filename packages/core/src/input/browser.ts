import { activitySource, cancelSource, closeSource, contextmenuSource, errorSource, loadReplaySource, loadSource, resetSource, revealSource, submitSource, toggleSource } from '../dom/handlers'
import { InputSpec, NONE } from './spec'

export const toggle: InputSpec = { type: 'browser', name: 'toggle', mods: NONE, sources: () => [toggleSource] }
export const contextMenu: InputSpec = { type: 'browser', name: 'contextMenu', mods: NONE, sources: () => [contextmenuSource] }
export const load: InputSpec = { type: 'browser', name: 'load', mods: NONE, sources: () => [loadSource, loadReplaySource] }
export const error: InputSpec = { type: 'browser', name: 'error', mods: NONE, sources: () => [errorSource] }
export const cancel: InputSpec = { type: 'browser', name: 'cancel', mods: NONE, sources: () => [cancelSource] }
export const close: InputSpec = { type: 'browser', name: 'close', mods: NONE, sources: () => [closeSource] }
export const submit: InputSpec = { type: 'browser', name: 'submit', mods: NONE, sources: () => [submitSource] }
export const reset: InputSpec = { type: 'browser', name: 'reset', mods: NONE, sources: () => [resetSource] }
export const reveal: InputSpec = { type: 'browser', name: 'reveal', mods: NONE, sources: () => [revealSource] }
export const animationEnd: InputSpec = { type: 'browser', name: 'animationEnd', mods: NONE }
export const flushed: InputSpec = { type: 'browser', name: 'flushed', mods: NONE }
export const closeRequested: InputSpec = { type: 'browser', name: 'closeRequested', mods: NONE }
export const active: InputSpec = { type: 'browser', name: 'active', mods: NONE, sources: () => [activitySource] }
export const inactive: InputSpec = { type: 'browser', name: 'inactive', mods: NONE, sources: () => [activitySource] }
