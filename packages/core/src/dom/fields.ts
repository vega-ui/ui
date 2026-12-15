import type { TextState } from '../input'

type TextField = HTMLInputElement | HTMLTextAreaElement

export const isTextField = (target: EventTarget | null): target is TextField => target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement

export const fieldOf = (target: EventTarget | null): TextState | undefined => {
  if (!isTextField(target)) return undefined

  const { value } = target
  return { value, selection: [target.selectionStart ?? value.length, target.selectionEnd ?? value.length] }
}

export const filesOf = (target: EventTarget | null) => {
  if (!(target instanceof HTMLInputElement) || target.type !== 'file' || !target.files) return undefined

  return Array.from(target.files)
}

export const selectedValuesOf = (target: EventTarget | null) => {
  if (!(target instanceof HTMLSelectElement)) return undefined

  return Array.from(target.selectedOptions, (option) => option.value)
}

export const writeValue = (field: TextField, value: string) => {
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')?.set
  if (setter) setter.call(field, value)
  else field.value = value
}
