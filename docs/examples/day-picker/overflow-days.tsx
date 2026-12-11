import { DayPicker, DayPickerCell, DayPickerLayout } from '@vega-ui/react';

export default function OverflowDays() {
  return (
    <DayPicker aria-label='Days' locale='en-US' selection='range' defaultFocusedDate='2026-02-01' defaultValue={['2026-02-23', '2026-03-04']}>
      <DayPickerLayout includeOverflowDays>
        <DayPickerCell />
      </DayPickerLayout>
    </DayPicker>
  );
}
