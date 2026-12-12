import { controlled, defineWidget, focus, internal, listening, matching, ROOT, state, Step, TextState, ValidationAttributes } from '@vega-ui/core'
import { convertColor, formatColor, parseColor } from '@vega-ui/utils'
import { applyEdit, maskedField, PendingText } from '../mask'

export const colorFieldShape = state({
  options: { alpha: false },
  owns: { value: controlled('') },
  internal: { text: internal(''), pending: internal(undefined as PendingText | undefined), committed: internal(''), touched: internal(false) },
  observes: { readOnly: matching(ROOT, '[readonly]') },
  parts: [ROOT],
})

type ColorFieldSnapshot = typeof colorFieldShape.__snapshot

const MISMATCH: ValidationAttributes = { pattern: '\\d', value: '-' }

const HEX_TEXT = /^#?[\da-f]*$/i

const isColorText = (text: string) => {
  const trimmed = text.trim()
  if (trimmed.startsWith('color(')) return true
  if (HEX_TEXT.test(trimmed)) return false

  return parseColor(trimmed) !== undefined
}

const hexDigitsOf = (text: string) => text.replace(/[^\da-f]/gi, '').toLowerCase()

const lengthOf = (state: ColorFieldSnapshot) => (state.options.alpha ? 8 : 6)

const masked = (state: ColorFieldSnapshot, field: TextState): TextState => {
  const digits = hexDigitsOf(field.value).slice(0, lengthOf(state))
  if (digits === '') return { value: '', selection: [0, 0] }

  const caret = 1 + Math.min(hexDigitsOf(field.value.slice(0, field.selection[1])).length, digits.length)

  return { value: `#${digits}`, selection: [caret, caret] }
}

const isComplete = (state: ColorFieldSnapshot, digits: string) => digits.length === 6 || (state.options.alpha && digits.length === 8)

const formatted = (state: ColorFieldSnapshot, value: string) => {
  const color = parseColor(value)
  if (!color) return ''

  return formatColor(convertColor(color, 'srgb'), { alpha: state.options.alpha })
}

const canonical = (value: string) => {
  const color = parseColor(value)
  if (!color) return ''

  return formatColor(convertColor(color, 'srgb'), { alpha: true })
}

const colorField = maskedField<ColorFieldSnapshot, string, string>({
  text: colorFieldShape.text,
  value: colorFieldShape.value,
  pending: colorFieldShape.pending,
  committed: colorFieldShape.committed,
  touched: colorFieldShape.touched,
  edit: (state, field, edit) => {
    if (isColorText(edit.data)) {
      const value = formatted(state, edit.data)
      if (value === '') return undefined

      return { value, selection: [value.length, value.length] }
    }

    const edited = applyEdit(field, edit)
    if (!edited) return undefined

    return masked(state, edited)
  },
  calibrate: masked,
  parse: (state, shown) => {
    const digits = hexDigitsOf(shown)
    if (!isComplete(state, digits)) return ''

    return formatted(state, digits)
  },
  format: formatted,
  picked: formatted,
  same: (first, second) => canonical(first) === canonical(second),
})

export const { defaultTextOf, pick: PICK_COLOR, preview: PREVIEW_COLOR, commitPreview: COMMIT_PREVIEWED_COLOR } = colorField

/**
 * Returns the color of the field in its canonical format, `''` for a value
 * that is not a color, like a native input sanitizes its value.
 */
export const colorFieldValueOf = (state: ColorFieldSnapshot) => formatted(state, state.value)

const expanded = (state: ColorFieldSnapshot, text: string) => {
  const digits = hexDigitsOf(text)
  const short = digits.length === 3 || (state.options.alpha && digits.length === 4)
  if (!short) return text

  return formatted(state, digits)
}

const leaving: Step<ColorFieldSnapshot> = listening<ColorFieldSnapshot>([focus.leave], (state, input) => {
  if (!input.is(focus.leave)) return undefined

  const full = expanded(state, state.text)
  if (full === state.text) return colorField.left(state)

  const answer = colorField.shown(state, { value: full, selection: [full.length, full.length] })

  return colorField.left(answer.state, answer.actions)
})

/**
 * Returns the validation of a typed text: a text that is not a whole color
 * mismatches the format, like an incomplete date.
 */
const getColorFieldInvalidity = (text: string, value: string): ValidationAttributes | undefined => {
  if (text === '' || value !== '') return undefined

  return MISMATCH
}

export const colorFieldWidget = defineWidget({
  state: colorFieldShape,

  step: [leaving, ...colorField.steps],

  output: {
    root: {
      ...colorFieldShape.part((state) => [state.touched] as const, ([touched]) => ({ 'data-user-edited': touched || undefined })),
      props: colorFieldShape.part(
        (state) => [state.text, state.value] as const,
        ([text, value]) => ({ invalidAs: getColorFieldInvalidity(text, value) }),
      ),
    },
  },
})
