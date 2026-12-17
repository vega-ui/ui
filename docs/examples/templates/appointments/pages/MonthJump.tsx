import { useId, useState } from 'react';
import { Button, Icon, MonthPicker, MonthPickerCell, MonthPickerLayout, Popover, PopoverContent, PopoverTrigger, Text } from '@vega-ui/react';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import { getToday, startOfMonth } from '../dates';

interface MonthJumpProps {
  title: string
  anchor: string
  onChangeAnchor: (date: string) => void
}

export function MonthJump({ title, anchor, onChangeAnchor }: MonthJumpProps) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(startOfMonth(anchor));
  const year = Number(focused.slice(0, 4));

  const changeOpen = (next: boolean) => {
    if (next) setFocused(startOfMonth(anchor));
    setOpen(next);
  };

  const pick = (month: string) => {
    const today = getToday();
    onChangeAnchor(startOfMonth(today) === month ? today : month);
    setOpen(false);
  };

  return (
    <Popover open={open} onChangeOpen={changeOpen} placement='bottom-start'>
      <PopoverTrigger asChild>
        <Button size='sm' variant='secondary' appearance='transparent' aria-haspopup='dialog' className='appointmentsJump'>
          <span className='appointmentsTruncate appointmentsNumeric'>{title}</span>
          <Icon size='xs'><ChevronDownIcon /></Icon>
        </Button>
      </PopoverTrigger>
      <PopoverContent role='dialog' aria-labelledby={titleId} className='appointmentsJumpPopup'>
        <div className='appointmentsStripHeader'>
          <Button square size='sm' variant='secondary' appearance='ghost' aria-label='Previous year' onClick={() => setFocused(`${year - 1}${focused.slice(4)}`)}>
            <Icon className='appointmentsDirectional'><ChevronLeftIcon /></Icon>
          </Button>
          <Text id={titleId} textStyle='label' aria-live='polite' className='appointmentsNumeric'>Jump to a month in {year}</Text>
          <Button square size='sm' variant='secondary' appearance='ghost' aria-label='Next year' onClick={() => setFocused(`${year + 1}${focused.slice(4)}`)}>
            <Icon className='appointmentsDirectional'><ChevronRightIcon /></Icon>
          </Button>
        </div>
        <MonthPicker
          aria-labelledby={titleId}
          locale='en-US'
          variant='primary'
          focusedDate={focused}
          onChangeFocusedDate={setFocused}
          value={startOfMonth(anchor)}
          onChangeValue={pick}
          className='appointmentsMonthPicker'
        >
          <MonthPickerLayout cols={3} format='short'>
            <MonthPickerCell />
          </MonthPickerLayout>
        </MonthPicker>
      </PopoverContent>
    </Popover>
  );
}
