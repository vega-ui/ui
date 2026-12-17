import { useId, useState, type FormEvent } from 'react';
import { Button, HelperText, Icon, Label, Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@vega-ui/react';
import { CalendarRangeIcon } from '@vega-ui/icons';
import { fromIsoDate, startOfToday, toIsoDate, type Period } from '../../data';
import { shortDate } from '../../format';
import { DateRangeInput } from '../../parts/fields';
import { Segmented } from '../../parts/Segmented';

export type Range = [string, string];

const periods: { value: Period, label: string }[] = [
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
  { value: '90d', label: '90d' },
  { value: 'custom', label: 'Custom' },
];

const lengths: Record<Exclude<Period, 'custom'>, number> = { '7d': 7, '30d': 30, '90d': 90 };

export const getRange = (period: Period, custom: Range): Range => {
  if (period === 'custom') return custom;

  const today = startOfToday();
  return [toIsoDate(today - (lengths[period] - 1) * 86_400_000), toIsoDate(today)];
};

export const formatRange = ([start, end]: Range) => shortDate.formatRange(fromIsoDate(start), fromIsoDate(end));

interface PeriodPickerProps {
  period: Period
  range: Range
  onChange(period: Period, range: Range): void
}

export function PeriodPicker({ period, range, onChange }: PeriodPickerProps) {
  const fieldId = useId();
  const hintId = useId();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Range>(range);
  const [invalid, setInvalid] = useState(false);
  const today = toIsoDate(startOfToday());

  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (!next) return;

    setDraft(range);
    setInvalid(false);
  };

  const choose = (next: Period) => {
    if (next === 'custom') {
      changeOpen(true);
      return;
    }
    onChange(next, getRange(next, range));
  };

  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const [start, end] = draft;

    if (start === '' || end === '' || start > end) {
      setInvalid(true);
      return;
    }

    onChange('custom', draft);
    setOpen(false);
  };

  return (
    <div className='dataConsolePeriod'>
      <Segmented name='dashboard-period' aria-label='Period' value={period} onChangeValue={choose} options={periods} />
      <Popover open={open} onChangeOpen={changeOpen} placement='bottom-end'>
        <PopoverTrigger asChild>
          <Button size='sm' variant='secondary' appearance='ghost' className='dataConsoleNumeric'>
            <Icon size='sm'><CalendarRangeIcon /></Icon>
            {formatRange(range)}
          </Button>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label='Custom period'>
          <form onSubmit={apply} noValidate className='dataConsolePopoverForm'>
            <div className='dataConsoleField'>
              <Label htmlFor={fieldId} size='sm'>Custom period</Label>
              <DateRangeInput
                id={fieldId}
                label='Custom period'
                value={draft}
                max={today}
                aria-invalid={invalid || undefined}
                aria-describedby={hintId}
                onChangeValue={(next) => {
                  setDraft(next);
                  setInvalid(false);
                }}
              />
              <HelperText id={hintId} size='sm' invalid={invalid}>
                {invalid ? 'Enter both dates, the first one not after the last.' : 'Up to today. Compared with the same number of days before.'}
              </HelperText>
            </div>
            <div className='dataConsoleActions'>
              <PopoverClose asChild>
                <Button size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
              </PopoverClose>
              <Button size='sm' type='submit'>Apply</Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>
    </div>
  );
}
