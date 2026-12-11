const SEGMENTS: Record<string, string> = { d: 'd', M: 'm', y: 'y', H: 'H', m: 'M', s: 'S' }

/**
 * Turns a format in the notation of Unicode date patterns into the template
 * of the date and time fields: `dd.MM.yyyy` gives `dd.mm.yyyy`,
 * `dd.MM.yyyy, HH:mm:ss` gives `dd.mm.yyyy, HH:MM:SS`.
 *
 * The fields are `dd` (day), `MM` (month), `yyyy` or `yy` (year), `HH`
 * (hours 00–23), `mm` (minutes) and `ss` (seconds). Every other character is
 * kept as typed text, except the other Latin letters: they are reserved for
 * fields of Unicode patterns the template does not support and are left out.
 */
export const getDateTemplate = (format: string) => format.replace(/[a-z]/gi, (letter) => SEGMENTS[letter] ?? '')
