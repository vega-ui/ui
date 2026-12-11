import { ValidationAttributes } from '@vega-ui/core'
import { createKeyMatcher, getISODatePart } from '@vega-ui/utils'
import { CalendarDatesDisabled } from './types'

export interface DateFieldConstraints {
  type?: 'date' | 'month' | 'datetime-local' | 'time'
  min?: string
  max?: string
  step?: number
  disabledDates?: CalendarDatesDisabled
}

const MISMATCH: ValidationAttributes = { pattern: '\\d', value: '-' }

const withSeconds = (value: string) => (/(^|T)\d{2}:\d{2}$/.test(value) ? `${value}:00` : value)

const daysOf = (date?: string) => {
  if (!date) return 0

  const [year, month, day] = date.split('-').map(Number)
  const utc = new Date(0)
  utc.setUTCFullYear(year, month - 1, day)
  return utc.getTime() / 86_400_000
}

const secondsOf = (value: string) => {
  const [date, time] = value.includes('T') ? value.split('T') : [undefined, value]
  const [hours, minutes, seconds = 0] = time.split(':').map(Number)

  return daysOf(date) * 86_400 + hours * 3600 + minutes * 60 + seconds
}

const isOffStep = (value: string, step: number, min?: string) => {
  const base = min ? secondsOf(min) : 0

  return (secondsOf(value) - base) % step !== 0
}

const stepMismatchOf = (type: string, value: string, step: number, min?: string): ValidationAttributes => {
  if (min) return { type, min, step: String(step), value }

  return { type, step: String(step), value }
}

export const getDateFieldInvalidity = (text: string, values: string[], { type = 'date', min, max, step, disabledDates }: DateFieldConstraints): ValidationAttributes | undefined => {
  if (text === '') return undefined
  if (values.includes('')) return MISMATCH

  const isDisabled = createKeyMatcher(disabledDates)
  const shown = (date: string) => (type === 'month' ? date.slice(0, date.lastIndexOf('-')) : date)

  for (const value of values) {
    if (min && withSeconds(value) < withSeconds(min)) return { type, min: shown(min), value: shown(value) }
    if (max && withSeconds(value) > withSeconds(max)) return { type, max: shown(max), value: shown(value) }
    if (isDisabled(getISODatePart(value) ?? '')) return MISMATCH
    if (step !== undefined && isOffStep(value, step, min)) return stepMismatchOf(type, value, step, min)
  }

  return undefined
}
