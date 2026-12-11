export type CalendarDatesDisabled = string | string[] | ((date: string) => boolean)
export type CalendarSelection = 'single' | 'multiple' | 'range'
export type CalendarValue<SelectionMode extends CalendarSelection> = SelectionMode extends 'single' ? string : SelectionMode extends 'range' ? [start: string, end: string] : string[]
