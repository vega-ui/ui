'use client';

import { createContext } from '../../../internals/context';

export interface DayPickerScrollerContextData {
  referenceMonth: string
}

export const [DayPickerScrollerProvider, useDayPickerScrollerInternalContext] = createContext<DayPickerScrollerContextData>('DayPickerScrollerContext', () => ({
  referenceMonth: '',
}))

export const useDayPickerScrollerContext = (): DayPickerScrollerContextData => useDayPickerScrollerInternalContext()
