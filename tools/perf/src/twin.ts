import { createElement, type ReactNode } from 'react'

const PROPS: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  minlength: 'minLength',
  colspan: 'colSpan',
  rowspan: 'rowSpan',
  autocomplete: 'autoComplete',
  inputmode: 'inputMode',
  enterkeyhint: 'enterKeyHint',
  contenteditable: 'contentEditable',
  spellcheck: 'spellCheck',
  value: 'defaultValue',
  checked: 'defaultChecked',
  selected: 'defaultSelected',
  viewbox: 'viewBox',
}

const camel = (name: string) => name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())

const styleOf = (text: string) => {
  const style: Record<string, string> = {}
  for (const declaration of text.split(';')) {
    const colon = declaration.indexOf(':')
    if (colon === -1) continue
    const property = declaration.slice(0, colon).trim()
    style[property.startsWith('--') ? property : camel(property)] = declaration.slice(colon + 1).trim()
  }
  return style
}

const propsOf = (element: Element) => {
  const props: Record<string, unknown> = {}
  for (const { name, value } of element.attributes) {
    if (name === 'style') props.style = styleOf(value)
    else if (name.startsWith('aria-') || name.startsWith('data-')) props[name] = value
    else if (element instanceof SVGElement && name.includes('-')) props[camel(name)] = value
    else props[PROPS[name.toLowerCase()] ?? name] = value
  }
  return props
}

export const twinOf = (node: Node, key?: number): ReactNode => {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent
  if (!(node instanceof Element)) return null
  const children = [...node.childNodes].map((child, index) => twinOf(child, index))
  return createElement(node.localName, { key, ...propsOf(node) }, ...children)
}
