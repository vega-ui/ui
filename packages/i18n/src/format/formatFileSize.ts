const UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const

/**
 * Formats a non-negative number of bytes in the largest unit that keeps it
 * at 1 or more once rounded, with decimal prefixes (1 kB is 1000 bytes) and
 * one fraction digit, like `512 bytes` or `1.2 MB` in English and `1,2 МБ`
 * in Russian.
 */
export const formatFileSize = (bytes: number, locale: Intl.LocalesArgument) => {
  let size = bytes
  let unit = 0
  while (Math.round(size * 10) / 10 >= 1000 && unit < UNITS.length - 1) {
    size /= 1000
    unit++
  }

  if (unit === 0) return new Intl.NumberFormat(locale, { style: 'unit', unit: 'byte', unitDisplay: 'long', maximumFractionDigits: 0 }).format(size)

  return new Intl.NumberFormat(locale, { style: 'unit', unit: UNITS[unit], unitDisplay: 'short', maximumFractionDigits: 1 }).format(size)
}
