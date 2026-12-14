import { beforeinputSource, changeSource, inputSource, keydownSource, selectionSource } from '../dom/handlers'
import { InputSpec, NONE } from './spec'

export const edit: InputSpec = { type: 'text', name: 'edit', mods: NONE, sources: () => [beforeinputSource] }
export const change: InputSpec = { type: 'text', name: 'change', mods: NONE, sources: () => [inputSource] }
export const commit: InputSpec = { type: 'text', name: 'commit', mods: NONE, sources: () => [changeSource] }
export const select: InputSpec = { type: 'text', name: 'select', mods: NONE, sources: () => [selectionSource] }
export const key: InputSpec = { type: 'text', name: 'key', mods: NONE, sources: () => [keydownSource] }
