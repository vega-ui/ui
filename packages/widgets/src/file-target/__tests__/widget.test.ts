import { describe, expect, it } from 'vitest'
import { act, clipboard, fileDrag } from '@vega-ui/core'
import { simulate } from '@vega-ui/core/test'
import { fileTargetWidget } from '..'

type FileTargetOptions = Parameters<typeof simulate<typeof fileTargetWidget.shape>>[1]

const report = new File(['report'], 'report.pdf', { type: 'application/pdf' })
const photo = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' })
const notes = new File(['notes'], 'notes.txt', { type: 'text/plain' })

const simulateTarget = (options: Partial<FileTargetOptions> = {}) => simulate(fileTargetWidget, { accept: '', multiple: false, disabled: false, onAcceptFiles: undefined, onRejectFiles: undefined, ...options }, { orientation: 'horizontal' })

const render = (target: ReturnType<typeof simulateTarget>) => fileTargetWidget.output.root.render(fileTargetWidget.output.root.select(target.state, undefined as never))

const accepted = (files: readonly File[]) => [act.emit('acceptFiles', files)]

describe('Critical User Paths', () => {
  it('marks itself while acceptable files are dragged over it and accepts the dropped files', () => {
    const target = simulateTarget({ multiple: true })

    expect(target.send(fileDrag.enter, { fileTypes: ['application/pdf'] }).answer).toBe('handled')
    expect(target.send(fileDrag.over).answer).toBe('handled')
    expect(render(target)).toEqual({ 'data-dragging': true, 'data-rejecting': undefined, 'data-disabled': undefined })

    target.send(fileDrag.drop, { files: [report, photo] })

    expect(target.answer).toBe('handled')
    expect(target.actions).toEqual(accepted([report, photo]))
    expect(render(target)).toEqual({ 'data-dragging': undefined, 'data-rejecting': undefined, 'data-disabled': undefined })
  })

  it('accepts files pasted while the focus is inside it', () => {
    const target = simulateTarget().send(clipboard.paste, { files: [photo] })

    expect(target.answer).toBe('handled')
    expect(target.actions).toEqual(accepted([photo]))
  })
})

describe('Error handling', () => {
  it('accepts the files that match accept and rejects the rest', () => {
    const target = simulateTarget({ accept: 'image/*,.pdf', multiple: true })

    target.send(fileDrag.drop, { files: [report, notes, photo] })

    expect(target.actions).toEqual([...accepted([report, photo]), act.emit('rejectFiles', [notes])])
  })

  it('rejects every file of several without multiple', () => {
    const target = simulateTarget()

    target.send(fileDrag.drop, { files: [report, photo] })

    expect(target.actions).toEqual([act.emit('rejectFiles', [report, photo])])
  })

  it('marks itself rejecting and refuses the drop while the dragged types cannot match accept, and not while they are unknown', () => {
    const target = simulateTarget({ accept: 'image/*' })

    target.send(fileDrag.enter, { fileTypes: ['application/pdf'] })
    expect(render(target)).toMatchObject({ 'data-dragging': undefined, 'data-rejecting': true })
    expect(target.send(fileDrag.over).answer).toBe('keep')

    target.send(fileDrag.leave).send(fileDrag.enter, { fileTypes: [''] })
    expect(render(target)).toMatchObject({ 'data-dragging': true, 'data-rejecting': undefined })
    expect(target.send(fileDrag.over).answer).toBe('handled')
  })
})

describe('Edge Cases', () => {
  it('lets a drag and a paste pass while disabled', () => {
    const target = simulateTarget({ disabled: true })

    expect(target.send(fileDrag.enter, { fileTypes: [] }).answer).toBe('pass')
    expect(target.send(fileDrag.over).answer).toBe('pass')
    expect(target.send(fileDrag.leave).answer).toBe('pass')
    expect(target.send(fileDrag.drop, { files: [report] }).answer).toBe('pass')
    expect(target.send(clipboard.paste, { files: [report] }).answer).toBe('pass')
    expect(render(target)).toEqual({ 'data-dragging': undefined, 'data-rejecting': undefined, 'data-disabled': true })
  })
})
