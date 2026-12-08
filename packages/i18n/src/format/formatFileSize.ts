const UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const

/**
 * Formats a number of bytes in the largest unit that keeps it at 1 or more,
 * with decimal prefixes (1 kB is 1000 bytes) and one fraction digit, like
 * `1.2 MB` in English or `1,2 МБ` in Russian.
 */
export const formatFileSize = (bytes: number, locale: Intl.LocalesArgument) => {
  let size = bytes
  let unit = 0
  while (size >= 1000 && unit < UNITS.length - 1) {
    size /= 1000
    unit++
  }

  return new Intl.NumberFormat(locale, { style: 'unit', unit: UNITS[unit], unitDisplay: 'short', maximumFractionDigits: unit === 0 ? 0 : 1 }).format(size)
}
