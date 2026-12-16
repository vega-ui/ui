/**
 * Decimal and group separators of a locale, as `Intl.NumberFormat` writes
 * them, ready for the `decimalSeparator` and `groupSeparator` of the number
 * fields: `{ decimal: ',', group: '\u00a0' }` in `ru-RU`, `{ decimal: '.',
 * group: ',' }` in `en-US`, `{ decimal: ',', group: '.' }` in `de-DE`.
 * Without a locale the runtime locale is used.
 */
export const getNumberSeparators = (locale?: Intl.LocalesArgument) => {
  const parts = new Intl.NumberFormat(locale).formatToParts(1000000.5)
  const decimal = parts.find((part) => part.type === 'decimal')?.value ?? '.'
  const group = parts.find((part) => part.type === 'group')?.value ?? ''

  return { decimal, group }
}
