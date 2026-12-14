import { dragenterSource, dragleaveSource, dragoverSource, dropSource, keydownSource, pasteSource, resizeSource, scrollendSource, scrollSource, viewportSource } from '../dom/handlers'
import { defineInput, InputSpec, Mod, NONE, PRINTABLE } from './spec'

const withMods = (target: InputSpec, ...mods: Mod[]): InputSpec => ({ ...defineInput(target.type, target.name, new Set([...target.mods, ...mods.map((modifier) => modifier.mod)])), sources: target.sources })

const typing = () => [keydownSource]

export const key = {
  arrowUp: { type: 'key', name: 'ArrowUp', mods: NONE, sources: typing },
  arrowDown: { type: 'key', name: 'ArrowDown', mods: NONE, sources: typing },
  arrowLeft: { type: 'key', name: 'ArrowLeft', mods: NONE, sources: typing },
  arrowRight: { type: 'key', name: 'ArrowRight', mods: NONE, sources: typing },
  home: { type: 'key', name: 'Home', mods: NONE, sources: typing },
  end: { type: 'key', name: 'End', mods: NONE, sources: typing },
  pageUp: { type: 'key', name: 'PageUp', mods: NONE, sources: typing },
  pageDown: { type: 'key', name: 'PageDown', mods: NONE, sources: typing },
  enter: { type: 'key', name: 'Enter', mods: NONE, sources: typing },
  space: { type: 'key', name: ' ', mods: NONE, sources: typing },
  escape: { type: 'key', name: 'Escape', mods: NONE, sources: typing },
  tab: { type: 'key', name: 'Tab', mods: NONE, sources: typing },
  backspace: { type: 'key', name: 'Backspace', mods: NONE, sources: typing },
  delete: { type: 'key', name: 'Delete', mods: NONE, sources: typing },
  f2: { type: 'key', name: 'F2', mods: NONE, sources: typing },
  a: { type: 'key', name: 'a', mods: NONE, sources: typing },
  asterisk: { type: 'key', name: '*', mods: NONE, sources: typing },
  printable: { type: 'key', name: PRINTABLE, mods: NONE, sources: typing },
  of: (name: string): InputSpec => ({ type: 'key', name, mods: NONE, sources: typing }),
  with: withMods,
}

export const nav = {
  forward: { type: 'nav', name: 'forward', mods: NONE, sources: typing },
  backward: { type: 'nav', name: 'backward', mods: NONE, sources: typing },
  crossForward: { type: 'nav', name: 'crossForward', mods: NONE, sources: typing },
  crossBackward: { type: 'nav', name: 'crossBackward', mods: NONE, sources: typing },
  up: { type: 'nav', name: 'up', mods: NONE, sources: typing },
  down: { type: 'nav', name: 'down', mods: NONE, sources: typing },
  first: { type: 'nav', name: 'first', mods: NONE, sources: typing },
  last: { type: 'nav', name: 'last', mods: NONE, sources: typing },
  pageForward: { type: 'nav', name: 'pageForward', mods: NONE, sources: typing },
  pageBackward: { type: 'nav', name: 'pageBackward', mods: NONE, sources: typing },
}

export const scroll = {
  move: { type: 'scroll', name: 'move', mods: NONE, sources: () => [scrollSource] },
  end: { type: 'scroll', name: 'end', mods: NONE, sources: () => [scrollSource, scrollendSource] },
}

export const fileDrag = {
  enter: { type: 'fileDrag', name: 'enter', mods: NONE, sources: () => [dragenterSource, dragleaveSource, dropSource] },
  over: { type: 'fileDrag', name: 'over', mods: NONE, sources: () => [dragoverSource] },
  leave: { type: 'fileDrag', name: 'leave', mods: NONE, sources: () => [dragenterSource, dragleaveSource, dropSource] },
  drop: { type: 'fileDrag', name: 'drop', mods: NONE, sources: () => [dropSource] },
}

export const clipboard = {
  paste: { type: 'clipboard', name: 'paste', mods: NONE, sources: () => [pasteSource] },
}

export const layout = {
  resize: { type: 'layout', name: 'resize', mods: NONE, sources: () => [resizeSource] },
  viewport: { type: 'layout', name: 'viewport', mods: NONE, sources: () => [viewportSource] },
}
