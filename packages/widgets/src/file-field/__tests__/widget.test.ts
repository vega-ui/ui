import { describe, expect, it } from 'vitest'
import { act, browser, createInput, pointer, text } from '@vega-ui/core'
import { simulate } from '@vega-ui/core/test'
import { ACCEPT_FILES, CLEAR, fileFieldWidget, INPUT } from '..'

type FileFieldOptions = Parameters<typeof simulate<typeof fileFieldWidget.shape>>[1]

const report = new File(['report'], 'report.pdf', { type: 'application/pdf' })
const photo = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' })

const simulateField = (options: Partial<FileFieldOptions> = {}) => simulate(fileFieldWidget, { disabled: false, onChangeFiles: undefined, ...options }, { orientation: 'horizontal' })

const render = (field: ReturnType<typeof simulateField>, part: 'value' | 'clear') => fileFieldWidget.output[part].render(fileFieldWidget.output[part].select(field.state, undefined as never))

describe('Critical User Paths', () => {
  it('reports the files the user chooses in the input', () => {
    const field = simulateField().send(text.change, { part: INPUT, files: [report, photo] })

    expect(field.actions).toEqual([act.emit('changeFiles', [report, photo])])
    expect(render(field, 'value')).toEqual({ 'data-placeholder': undefined, 'data-disabled': undefined })
    expect(render(field, 'clear')).toEqual({ hidden: false })
  })

  it('writes the files a file target inside it accepts into the input and reports them', () => {
    const field = simulateField().send(createInput(ACCEPT_FILES, { files: [report] }))

    expect(field.actions).toEqual([act.setFiles(INPUT, [report]), act.emit('changeFiles', [report])])
  })

  it('clears the input, reports no files and moves the focus to the input', () => {
    const field = simulateField().send(text.change, { part: INPUT, files: [report] })

    field.send(pointer.press, { part: CLEAR })

    expect(field.actions).toEqual([act.setFiles(INPUT, []), act.emit('changeFiles', []), act.focusPart(INPUT)])
    expect(render(field, 'value')).toEqual({ 'data-placeholder': true, 'data-disabled': undefined })
    expect(render(field, 'clear')).toEqual({ hidden: true })
  })
})

describe('Edge Cases', () => {
  it('takes no files from a file target while disabled', () => {
    const field = simulateField({ disabled: true })

    expect(field.send(createInput(ACCEPT_FILES, { files: [report] })).answer).toBe('pass')
    expect(render(field, 'value')).toMatchObject({ 'data-disabled': true })
  })

  it('reports no files after a form reset only when the input held some', () => {
    const field = simulateField()

    expect(field.send(browser.reset).answer).toBe('pass')

    field.send(text.change, { part: INPUT, files: [report] }).send(browser.reset)
    expect(field.actions).toEqual([act.emit('changeFiles', [])])
  })

  it('leaves a change of another element alone', () => {
    expect(simulateField().send(text.change, { value: 'text' }).answer).toBe('pass')
  })
})
