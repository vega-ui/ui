import { useRef, useState } from 'react';
import {
  Button,
  DayPicker,
  DayPickerItem,
  DayPickerRow,
  DayPickerRowGroup,
  Icon,
  IndexedSnapScroller,
  IndexedSnapScrollerContent,
  Text,
  useIndexedSnapScrollerContext,
  type IndexedSnapScrollerApiRef,
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import { addDays, countDays, formatMonth, formatWeekday, parseIsoDate, startOfWeek } from '../dates';

interface WeekStripProps {
  label: string
  value: string
  onChangeValue: (date: string) => void
  min: string
  isDisabled: (date: string) => boolean
}

interface WeekPageProps extends WeekStripProps {
  firstWeek: string
  current: number
}

const weekOf = (firstWeek: string, index: number) => addDays(firstWeek, index * 7);

const indexOf = (firstWeek: string, date: string) => Math.round(countDays(firstWeek, startOfWeek(date)) / 7);

const focusInWeek = (weekStart: string, value: string) => {
  if (value >= weekStart && value <= addDays(weekStart, 6)) return value;
  return weekStart;
};

function WeekPage({ label, value, onChangeValue, min, isDisabled, firstWeek, current }: WeekPageProps) {
  const { index } = useIndexedSnapScrollerContext();
  const weekStart = weekOf(firstWeek, index);
  const days = Array.from({ length: 7 }, (_, day) => addDays(weekStart, day));

  return (
    <IndexedSnapScrollerContent className='appointmentsStripPage' inert={index !== current}>
      <DayPicker
        aria-label={label}
        locale='en-US'
        selection='single'
        variant='primary'
        min={min}
        disabledDates={isDisabled}
        defaultFocusedDate={focusInWeek(weekStart, value)}
        value={value}
        onChangeValue={onChangeValue}
        className='appointmentsStripDays'
      >
        <DayPickerRowGroup>
          <DayPickerRow row={0}>
            {days.map((date, col) => (
              <DayPickerItem key={date} col={col} value={date} className='appointmentsStripDay'>
                <span className='appointmentsStripWeekday'>{formatWeekday(date)}</span>
                <span>{parseIsoDate(date).getDate()}</span>
              </DayPickerItem>
            ))}
          </DayPickerRow>
        </DayPickerRowGroup>
      </DayPicker>
    </IndexedSnapScrollerContent>
  );
}

export function WeekStrip(props: WeekStripProps) {
  const { value, min } = props;
  const api = useRef<IndexedSnapScrollerApiRef>(null);
  const firstWeek = startOfWeek(min);
  const initial = value === '' ? 0 : indexOf(firstWeek, value);
  const [current, setCurrent] = useState(initial);

  return (
    <div className='appointmentsStrip'>
      <div className='appointmentsStripHeader'>
        <Text textStyle='label' aria-live='polite'>{formatMonth(addDays(weekOf(firstWeek, current), 3))}</Text>
        <div className='appointmentsRow'>
          <Button square size='sm' variant='secondary' appearance='ghost' aria-label='Previous week' disabled={current <= 0} onClick={() => api.current?.prev()}>
            <Icon className='appointmentsDirectional'><ChevronLeftIcon /></Icon>
          </Button>
          <Button square size='sm' variant='secondary' appearance='ghost' aria-label='Next week' onClick={() => api.current?.next()}>
            <Icon className='appointmentsDirectional'><ChevronRightIcon /></Icon>
          </Button>
        </div>
      </div>
      <IndexedSnapScroller
        apiRef={api}
        defaultIndex={initial}
        start={initial - 2}
        onScrollSnapChange={(_, index) => setCurrent(index)}
        className='appointmentsStripScroller'
      >
        <WeekPage {...props} firstWeek={firstWeek} current={current} />
      </IndexedSnapScroller>
    </div>
  );
}
