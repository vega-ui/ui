import { isISOTime } from '../date'
import { TimeSegmentType } from './getTemplateSegments'

const UNITS: Record<TimeSegmentType, { readonly length: number, readonly count: number }> = {
  H: { length: 3600, count: 24 },
  M: { length: 60, count: 60 },
  S: { length: 1, count: 60 },
}

const secondsOf = (time?: string) => {
  if (!isISOTime(time)) return 0

  const [hours, minutes, seconds = 0] = time.split(':').map(Number)
  return hours * 3600 + minutes * 60 + seconds
}

/**
 * Step of the hours, minutes or seconds segment of a time whose `step` is in
 * seconds and counts from the `base` time (`HH:mm[:ss]`, midnight when
 * missing), like the segments of a native `<input type="time" step>` in
 * Chromium: a step that is a whole number of the segment's unit and fits a
 * whole number of times into the next unit moves the segment by that many
 * units, a multiple of the next unit keeps the segment at the base, and any
 * other step moves it by one. Returns the segment's step and its value in the
 * base, from which the steps count.
 */
export const getTimeSegmentStep = (type: TimeSegmentType, step: number, base?: string) => {
  const { length, count } = UNITS[type]
  const size = length * count
  const segmentStep = step % size === 0 ? size : step
  if (size % segmentStep !== 0 || segmentStep % length !== 0) return { step: 1, base: 0 }

  return { step: segmentStep / length, base: Math.floor(secondsOf(base) / length) % count }
}
