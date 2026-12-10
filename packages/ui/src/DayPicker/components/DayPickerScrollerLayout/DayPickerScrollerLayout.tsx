'use client';

import { FC } from 'react';
import { addCalendarMonths } from '@vega-ui/i18n';
import { DayPickerLayout, type DayPickerLayoutProps } from '../DayPickerLayout';
import { useDayPickerInternalContext, useDayPickerScrollerInternalContext } from '../../contexts';
import { useIndexedSnapScrollerContext } from '../../../IndexedSnapScroller';

export type DayPickerScrollerLayoutProps = Omit<DayPickerLayoutProps, 'month' | 'offset'>

/**
 * DayPickerScrollerLayout renders the month of the current scroller page:
 * the scroller's reference month shifted by the page index in the
 * DayPicker's calendar system.
 */
export const DayPickerScrollerLayout: FC<DayPickerScrollerLayoutProps> = (props) => {
  const { index } = useIndexedSnapScrollerContext()
  const { referenceMonth } = useDayPickerScrollerInternalContext()
  const { calendar } = useDayPickerInternalContext()
  
  return <DayPickerLayout month={addCalendarMonths(calendar, referenceMonth, index)} offset={index} {...props} />
}
