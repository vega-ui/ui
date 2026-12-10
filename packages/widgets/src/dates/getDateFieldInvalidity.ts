import { ValidationAttributes } from '@vega-ui/core'
import { createKeyMatcher, getISODatePart } from '@vega-ui/utils'
import { CalendarDatesDisabled } from './types'

export interface DateFieldConstraints {
  type?: 'date' | 'month' | 'datetime-local' | 'time'
  min?: string
  max?: string
  disabledDates?: CalendarDatesDisabled
}

const MISMATCH: ValidationAttributes = { pattern: '\\d', value: '-' }

const withSeconds = (value: string) => (/(^|T)\d{2}:\d{2}$/.test(value) ? `${value}:00` : value)

export const getDateFieldInvalidity = (text: string, values: string[], { type = 'date', min, max, disabledDates }: DateFieldConstraints): ValidationAttributes | undefined => {
  if (text === '') return undefined
  if (values.includes('')) return MISMATCH

  const isDisabled = createKeyMatcher(disabledDates)
  const shown = (date: string) => (type === 'month' ? date.slice(0, date.lastIndexOf('-')) : date)

  for (const value of values) {
    if (min && withSeconds(value) < withSeconds(min)) return { type, min: shown(min), value: shown(value) }
    if (max && withSeconds(value) > withSeconds(max)) return { type, max: shown(max), value: shown(value) }
    if (isDisabled(getISODatePart(value) ?? '')) return MISMATCH
  }

  return undefined
}
