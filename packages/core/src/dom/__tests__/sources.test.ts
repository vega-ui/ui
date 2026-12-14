import { describe, expect, it } from 'vitest'
import { eventsFor } from '../sources'
import { focus, key, pointer } from '../../input'

describe('Performance', () => {
  it('computes the events of a listens list once', () => {
    const listens = [key.arrowDown, pointer.press, focus.enter]

    expect(eventsFor(listens)).toBe(eventsFor(listens))
    expect(eventsFor(listens)).toEqual(['keydown', 'click', 'focusin', 'focusout'])
  })
})
