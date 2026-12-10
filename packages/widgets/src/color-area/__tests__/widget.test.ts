import { describe, expect, it, vi } from 'vitest'
import { act, key, measure, nav, pointer, ROOT, text } from '@vega-ui/core'
import { simulate } from '@vega-ui/core/test'
import { AREA_X, AREA_Y, areaValueOf, colorAreaWidget } from '../widget'

type AreaOptions = Parameters<typeof simulate<typeof colorAreaWidget.shape>>[1]

const simulateArea = (options: Partial<AreaOptions> = {}, orientation: 'horizontal' | 'vertical' = 'horizontal', rtl = false) => simulate(colorAreaWidget, { defaultValue: [50, 50], ...options } as AreaOptions, { orientation, rtl })

const area = { measured: { name: 'colorAreaPointed', parts: { [ROOT]: { rect: { x: 100, y: 100, width: 200, height: 100 } } }, items: [] } }

describe('Critical User Paths', () => {
  it('moves to the pressed point and follows the drag, with the top as the largest y, and focuses the x input', () => {
    const onChangeValue = vi.fn()
    const widget = simulateArea({ onChangeValue })

    widget.send(pointer.down, { point: { x: 150, y: 125 }, primary: true })
    expect(widget.actions).toEqual([act.focusPart(AREA_X, { focusVisible: false }), act.measure({ name: 'colorAreaPointed', parts: [ROOT], rect: true })])

    widget.send(measure.done, area)
    expect(onChangeValue).toHaveBeenLastCalledWith([25, 75])

    widget.send(pointer.drag, { point: { x: 500, y: 0 } }).send(measure.done, area)
    expect(areaValueOf(widget.state)).toEqual([100, 100])
  })

  it('only writes the inputs while the pointer drags and commits the moved axes once it is released, like a native range', () => {
    const widget = simulateArea()

    widget.send(pointer.down, { point: { x: 150, y: 150 }, primary: true }).send(measure.done, area)
    expect(widget.actions).toEqual([act.setText(AREA_X, '25'), act.setText(AREA_Y, '50')])

    widget.send(pointer.drag, { point: { x: 170, y: 150 } }).send(measure.done, area)
    expect(widget.actions).toEqual([act.setText(AREA_X, '35'), act.setText(AREA_Y, '50')])

    widget.send(pointer.release, { point: { x: 170, y: 150 } })
    expect(widget.actions).toEqual([act.commit(AREA_X)])
  })

  it('moves x with left and right, y with up and down, and the axis of the input by pages with Page Up and Page Down and to its edges with Home and End', () => {
    const widget = simulateArea()

    widget.send(key.arrowRight, { part: AREA_X }).send(key.arrowUp, { part: AREA_X })
    expect(areaValueOf(widget.state)).toEqual([51, 51])
    expect(widget.actions).toEqual([act.commitText(AREA_X, '51'), act.commitText(AREA_Y, '51')])

    const vertical = simulateArea({}, 'vertical')
    vertical.send(key.arrowUp, { part: AREA_Y }).send(key.arrowRight, { part: AREA_Y })
    expect(areaValueOf(vertical.state)).toEqual([51, 51])

    widget.send(nav.pageForward, { part: AREA_X }).send(nav.first, { part: AREA_X })
    expect(areaValueOf(widget.state)).toEqual([0, 51])

    widget.send(nav.pageBackward, { part: AREA_Y }).send(nav.last, { part: AREA_Y })
    expect(areaValueOf(widget.state)).toEqual([0, 100])

    widget.send(key.arrowLeft, { part: AREA_X })
    expect(widget.actions).toEqual([])
  })
})

describe('Edge Cases', () => {
  it('mirrors x in a right-to-left area, for the pointer and the arrows', () => {
    const widget = simulateArea({}, 'horizontal', true).observe({ rtl: true })

    widget.send(pointer.down, { point: { x: 150, y: 125 }, primary: true })
    widget.send(measure.done, area)
    expect(areaValueOf(widget.state)).toEqual([75, 75])

    widget.send(key.arrowLeft, { part: AREA_X })
    expect(areaValueOf(widget.state)).toEqual([76, 75])
  })

  it('takes the value an assistive technology sets on either input', () => {
    const widget = simulateArea()

    widget.send(text.change, { part: AREA_Y, field: { value: '80', selection: [0, 0] } })
    expect(areaValueOf(widget.state)).toEqual([50, 80])
  })

  it('ignores presses while its inputs are disabled', () => {
    const widget = simulateArea()

    widget.observe({ disabled: true }).send(pointer.down, { point: { x: 150, y: 125 }, primary: true })
    expect(widget.actions).toEqual([])
  })

  it('ignores the press of a secondary button and the drag that follows it', () => {
    const widget = simulateArea()

    widget.send(pointer.down, { point: { x: 150, y: 125 }, primary: false })
    expect(widget.actions).toEqual([])

    widget.send(pointer.drag, { point: { x: 190, y: 105 } })
    expect(widget.actions).toEqual([])
  })

  it('stops following the pointer once the press is released', () => {
    const widget = simulateArea()

    widget.send(pointer.down, { point: { x: 150, y: 125 }, primary: true }).send(pointer.release, { point: { x: 150, y: 125 } })
    widget.send(pointer.drag, { point: { x: 190, y: 105 } })
    expect(widget.actions).toEqual([])
  })
})
