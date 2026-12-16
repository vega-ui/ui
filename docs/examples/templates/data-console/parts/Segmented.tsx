import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  type SegmentedControlProps,
} from '@vega-ui/react';

interface SegmentedProps<Value extends string> extends SegmentedControlProps<Value> {
  options: { value: Value, label: string }[]
}

export function Segmented<Value extends string>({ options, ...props }: SegmentedProps<Value>) {
  return (
    <SegmentedControl size='sm' {...props}>
      {options.map((option) => (
        <SegmentedControlItem key={option.value} value={option.value}>
          <SegmentedControlItemInput />
          {option.label}
        </SegmentedControlItem>
      ))}
      <SegmentedControlIndicator />
    </SegmentedControl>
  );
}
