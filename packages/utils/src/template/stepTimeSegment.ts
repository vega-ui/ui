import { getTemplateSegments, TemplateSegment, TimeSegmentType } from './getTemplateSegments'
import { isTimeSegmentType } from './isTimeSegmentType'
import { getTimeSegmentRange } from './getTimeSegmentRange'
import { getTimeSegmentStep } from './getTimeSegmentStep'

interface SegmentStep {
  readonly step: number
  readonly base: number
}

const roundUp = (number: number, { step, base }: SegmentStep) => base + Math.ceil((number - base) / step) * step

const roundDown = (number: number, { step, base }: SegmentStep) => base + Math.floor((number - base) / step) * step

const stepUp = (number: number, segmentStep: SegmentStep, max: number) => {
  const next = roundUp(number + 1, segmentStep)
  if (next > max) return roundUp(0, segmentStep)

  return next
}

const stepDown = (number: number, segmentStep: SegmentStep, max: number) => {
  const next = roundDown(number - 1, segmentStep)
  if (next < 0) return roundDown(max, segmentStep)

  return next
}

/**
 * Steps the hours, minutes or seconds segment of a string written by a
 * template (see `formatTemplateDate`) at the caret `position` in the
 * `direction`, like the arrows of a native `<input type="time">` with `step`
 * in seconds counted from the `base` time (see `getTimeSegmentStep`): the
 * segment moves to the next value on its step, wrapping around its range,
 * a character other than a digit counting as zero. Returns `undefined` when
 * the caret is not in a time segment.
 */
export const stepTimeSegment = (value: string, template: string, position: number, direction: 1 | -1, step = 60, base?: string) => {
  const segment = getTemplateSegments(template).find((segment): segment is TemplateSegment<TimeSegmentType> =>
    isTimeSegmentType(segment.type) && segment.start <= position && position <= segment.end
  )
  if (!segment) return undefined

  const { type, start, end } = segment
  const [, max] = getTimeSegmentRange(type)
  const number = Number(value.slice(start, end).replace(/\D/g, '0').padEnd(end - start, '0'))
  const segmentStep = getTimeSegmentStep(type, step, base)
  const stepped = direction === 1 ? stepUp(number, segmentStep, max) : stepDown(number, segmentStep, max)

  return value.slice(0, start) + String(stepped).padStart(end - start, '0') + value.slice(end)
}
