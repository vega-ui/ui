import { controlled, defineWidget, internal, matching, ROOT, state } from '@vega-ui/core'
import { formatTemplateTime, getDateTemplate, isISOTime, normalizeTemplateTime, parseTemplateTime, stepTimeSegment } from '@vega-ui/utils'
import { getTemplateMask, maskedField, PendingText, templateEditing } from '../mask'
import { getDateFieldInvalidity, getTimeStep, TimeStep } from '../dates'

export const timeFieldShape = state({
  options: {
    format: 'HH:mm' as 'HH:mm' | 'HH:mm:ss',
    min: undefined as string | undefined,
    max: undefined as string | undefined,
    step: undefined as TimeStep | undefined,
  },
  owns: { value: controlled('') },
  follows: ['format'],
  internal: { text: internal(''), pending: internal(undefined as PendingText | undefined), committed: internal(''), touched: internal(false) },
  observes: { readOnly: matching(ROOT, '[readonly]') },
  parts: [ROOT],
})

type TimeFieldSnapshot = typeof timeFieldShape.__snapshot

const templateOf = (state: TimeFieldSnapshot) => getDateTemplate(state.options.format)

const stepOf = ({ step, format }: TimeFieldSnapshot['options']) => getTimeStep(step, format === 'HH:mm:ss')

const boundsOf = ({ min, max }: TimeFieldSnapshot['options']) => ({ min: isISOTime(min) ? min : undefined, max: isISOTime(max) ? max : undefined })

const timeField = maskedField<TimeFieldSnapshot, string, string>({
  text: timeFieldShape.text,
  value: timeFieldShape.value,
  pending: timeFieldShape.pending,
  committed: timeFieldShape.committed,
  touched: timeFieldShape.touched,
  ...templateEditing<TimeFieldSnapshot>((state) => getTemplateMask(templateOf(state), /[HMS]/), (state, shown) => normalizeTemplateTime(shown, templateOf(state))),
  parse: (state, shown) => parseTemplateTime(shown, templateOf(state)) ?? '',
  format: (state, time) => (time ? formatTemplateTime(time, templateOf(state)) : ''),
  stepped: (state, field, direction) => {
    const [position] = field.selection
    const { min, max } = boundsOf(state.options)
    const value = stepTimeSegment(field.value, templateOf(state), position, direction, stepOf(state.options), min)
    if (value === undefined) return undefined

    const time = parseTemplateTime(value, templateOf(state))
    if (time && min && time < min) return { value: formatTemplateTime(min, templateOf(state)), selection: [position, position] }
    if (time && max && time > max) return { value: formatTemplateTime(max, templateOf(state)), selection: [position, position] }

    return { value, selection: [position, position] }
  },
  picked: (state, time) => formatTemplateTime(time, templateOf(state)),
})

export const { defaultTextOf, pick: PICK_VALUE } = timeField

export const timeFieldWidget = defineWidget({
  state: timeFieldShape,

  step: timeField.steps,

  output: {
    root: {
      ...timeFieldShape.part((state) => [state.touched] as const, ([touched]) => ({ 'data-user-edited': touched || undefined })),
      props: timeFieldShape.part(
        (state) => [state.text, state.value, state.options] as const,
        ([text, value, options]) => ({ invalidAs: getDateFieldInvalidity(text, [value], { ...boundsOf(options), step: stepOf(options), type: 'time' }) }),
      ),
    },
  },
})
