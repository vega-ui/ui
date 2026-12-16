import { describe, expect, it } from 'vitest'
import { TextState } from '@vega-ui/core'
import { applyNumberEdit, blurredNumber, calibrateNumberField, formatMaskedNumber, NumberMask, parseMaskedNumber } from '../numberMask'

const defaults: NumberMask = {
  min: Number.MIN_SAFE_INTEGER,
  max: Number.MAX_SAFE_INTEGER,
  fractionDigits: 2,
  minimumFractionDigits: 0,
  decimalSeparator: '.',
  groupSeparator: '\u00a0',
}

const english = { ...defaults, decimalSeparator: '.', groupSeparator: ',' }
const german = { ...defaults, decimalSeparator: ',', groupSeparator: '.' }
const russian = { ...defaults, decimalSeparator: ',', groupSeparator: '\u00a0' }
const swiss = { ...defaults, decimalSeparator: '.', groupSeparator: '’' }
const ungrouped = { ...defaults, groupSeparator: '' }

const field = (shown: string): TextState => {
  const caret = shown.indexOf('|')

  return { value: shown.replace('|', ''), selection: [caret, caret] }
}

const shown = ({ value, selection: [start] }: TextState) => `${value.slice(0, start)}|${value.slice(start)}`

const typed = (before: string, data: string, mask: NumberMask) => {
  let current = field(before)
  for (const char of data) current = applyNumberEdit(current, { type: 'insertText', data: char }, mask) ?? current

  return shown(current)
}

const pasted = (data: string, mask: NumberMask) => shown(applyNumberEdit(field('|'), { type: 'insertFromPaste', data }, mask)!)

const deleted = (before: string, mask: NumberMask) => shown(applyNumberEdit(field(before), { type: 'deleteContentBackward', data: '' }, mask)!)

describe('Critical User Paths', () => {
  it('groups the digits with the group separator and starts the fraction with the decimal separator', () => {
    expect(typed('|', '1234567,89', german)).toBe('1.234.567,89|')
    expect(typed('|', '1234567.89', english)).toBe('1,234,567.89|')
    expect(typed('|', '1234567.89', swiss)).toBe('1’234’567.89|')
  })

  it('takes a dot or a comma as the decimal separator unless it groups the digits', () => {
    expect(typed('|', '12.5', russian)).toBe('12,5|')
    expect(typed('|', '12,5', russian)).toBe('12,5|')
    expect(typed('|', '12,5', swiss)).toBe('12.5|')
    expect(typed('|', '12,5', english)).toBe('125|')
    expect(typed('|', '12.5', german)).toBe('125|')
  })

  it('reads a pasted number written with the separators of the field', () => {
    expect(pasted('1,234,567.89', english)).toBe('1,234,567.89|')
    expect(pasted('1.234.567,89', german)).toBe('1.234.567,89|')
    expect(pasted('1\u00a0234,5', russian)).toBe('1\u00a0234,5|')
  })

  it('parses and formats a number with the separators of the field', () => {
    expect(parseMaskedNumber('1.234.567,89', german)).toBe(1234567.89)
    expect(parseMaskedNumber('-1,234.5', english)).toBe(-1234.5)
    expect(formatMaskedNumber(1234567.89, german)).toBe('1.234.567,89')
    expect(formatMaskedNumber(1234.5, english)).toBe('1,234.5')
  })

  it('leaves the digits ungrouped with an empty group separator', () => {
    expect(typed('|', '2026', ungrouped)).toBe('2026|')
    expect(formatMaskedNumber(1234567, ungrouped)).toBe('1234567')
    expect(calibrateNumberField(field('1 234|'), ungrouped).value).toBe('1234')
  })

  it('pads the fraction to minimumFractionDigits once the focus leaves', () => {
    const cents = { ...english, minimumFractionDigits: 2 }

    expect(blurredNumber('12.5', cents)).toBe('12.50')
    expect(blurredNumber('1,234', cents)).toBe('1,234.00')
    expect(blurredNumber('12,5', { ...german, minimumFractionDigits: 2 })).toBe('12,50')
    expect(formatMaskedNumber(3, cents)).toBe('3.00')
    expect(typed('|', '12.5', cents)).toBe('12.5|')
  })
})

describe('Edge Cases', () => {
  it('only moves the caret when deleting a group separator of any character', () => {
    expect(deleted('1,|234', english)).toBe('1|,234')
    expect(deleted('1.|234', german)).toBe('1|.234')
  })

  it('pads the fraction no further than maximumFractionDigits and leaves an empty field empty', () => {
    expect(blurredNumber('12.5', { ...defaults, minimumFractionDigits: 4 })).toBe('12.50')
    expect(blurredNumber('', { ...defaults, minimumFractionDigits: 2 })).toBe('')
    expect(blurredNumber('-', { ...defaults, minimumFractionDigits: 2 })).toBe('-')
  })

  it('clamps a number on blur with the separators of the field', () => {
    expect(blurredNumber('1.234,5', { ...german, max: 1000, minimumFractionDigits: 2 })).toBe('1.000,00')
  })
})
