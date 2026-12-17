import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  Button,
  HelperText,
  Icon,
  Label,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Slider,
  SliderRange,
  SliderThumb,
  SliderThumbIndicator,
  SliderThumbInput,
  SliderTrack,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Text,
  TextField,
  TextFieldInput,
  Token,
  TokenGroup,
  TokenList,
  TokenRemove,
} from '@vega-ui/react';
import { GripVerticalIcon, XIcon } from '@vega-ui/icons';

interface SwitchRowProps {
  label: string
  description?: ReactNode
  checked: boolean
  disabled?: boolean
  onChange(checked: boolean): void
}

export function SwitchRow({ label, description, checked, disabled, onChange }: SwitchRowProps) {
  const id = useId();

  return (
    <div className='cloudConsoleSwitchRow'>
      <span className='cloudConsoleStack cloudConsoleShrink'>
        <Label size='sm' htmlFor={id}>{label}</Label>
        {description && <Text id={`${id}-hint`} textStyle='caption' className='cloudConsoleMuted'>{description}</Text>}
      </span>
      <Switch size='sm' className='cloudConsoleNoShrink'>
        <SwitchInput id={id} checked={checked} disabled={disabled} aria-describedby={description ? `${id}-hint` : undefined} onChange={(event) => onChange(event.currentTarget.checked)} />
        <SwitchIndicator />
      </Switch>
    </div>
  );
}

interface SliderFieldProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  disabled?: boolean
  format?(value: number): string
  hint?: ReactNode
  onChange(value: number): void
}

export function SliderField({ label, value, min, max, step = 1, disabled, format = String, hint, onChange }: SliderFieldProps) {
  const id = useId();

  return (
    <div className='cloudConsoleField'>
      <div className='cloudConsoleSpread'>
        <Label size='sm' id={id}>{label}</Label>
        <Text textStyle='label-sm' className='cloudConsoleNumeric'>{format(value)}</Text>
      </div>
      <Slider size='sm' min={min} max={max} step={step} value={value} disabled={disabled} onChangeValue={(next) => onChange(next as number)}>
        <SliderTrack><SliderRange /></SliderTrack>
        <SliderThumb>
          <SliderThumbInput aria-labelledby={id} aria-valuetext={format(value)} aria-describedby={hint ? `${id}-hint` : undefined} />
          <SliderThumbIndicator />
        </SliderThumb>
      </Slider>
      {hint && <HelperText id={`${id}-hint`} size='sm'>{hint}</HelperText>}
    </div>
  );
}

interface SegmentedProps<Value extends string> {
  label: string
  value: Value
  options: { value: Value, label: ReactNode }[]
  visibleLabel?: boolean
  disabled?: boolean
  onChange(value: Value): void
}

export function Segmented<Value extends string>({ label, value, options, visibleLabel = true, disabled, onChange }: SegmentedProps<Value>) {
  const id = useId();

  return (
    <div className='cloudConsoleField'>
      {visibleLabel && <Text id={id} textStyle='label-sm'>{label}</Text>}
      <SegmentedControl<Value>
        size='sm'
        name={id}
        value={value}
        disabled={disabled}
        onChangeValue={onChange}
        aria-labelledby={visibleLabel ? id : undefined}
        aria-label={visibleLabel ? undefined : label}
        className='cloudConsoleSegmented cloudConsoleSegmentedFit'
      >
        {options.map((option) => (
          <SegmentedControlItem key={option.value} value={option.value}>
            <SegmentedControlItemInput />
            {option.label}
          </SegmentedControlItem>
        ))}
        <SegmentedControlIndicator />
      </SegmentedControl>
    </div>
  );
}

interface TokenInputProps {
  label: string
  values: string[]
  placeholder: string
  hint: string
  disabled?: boolean
  validate?(value: string, values: string[]): string
  onChange(values: string[]): void
}

export function TokenInput({ label, values, placeholder, hint, disabled, validate, onChange }: TokenInputProps) {
  const id = useId();
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const add = () => {
    const value = text.trim();
    if (value === '') return;
    if (values.includes(value)) {
      setError(`${value} is already in the list.`);
      return;
    }
    const problem = validate?.(value, values) ?? '';
    if (problem !== '') {
      setError(problem);
      return;
    }
    onChange([...values, value]);
    setText('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    add();
  };

  return (
    <div className='cloudConsoleField'>
      <Label size='sm' htmlFor={id}>{label}</Label>
      {values.length > 0 && (
        <TokenGroup aria-label={label} size='sm'>
          <TokenList className='cloudConsoleTokenList'>
            {values.map((value) => (
              <Token key={value} value={value} className='cloudConsoleToken'>
                <span className='cloudConsoleTruncate'>{value}</span>
                <TokenRemove aria-label={`Remove ${value}`} disabled={disabled} onClick={() => onChange(values.filter((item) => item !== value))}>
                  <Icon><XIcon strokeWidth={2.5} /></Icon>
                </TokenRemove>
              </Token>
            ))}
          </TokenList>
        </TokenGroup>
      )}
      <div className='cloudConsoleInline'>
        <TextField size='sm' className='cloudConsoleGrow'>
          <TextFieldInput
            id={id}
            placeholder={placeholder}
            value={text}
            disabled={disabled}
            spellCheck={false}
            autoComplete='off'
            aria-invalid={error !== '' || undefined}
            aria-describedby={`${id}-hint`}
            onChange={(event) => { setText(event.target.value); setError(''); }}
            onKeyDown={onKeyDown}
          />
        </TextField>
        <Button type='button' size='sm' variant='secondary' appearance='ghost' disabled={disabled || text.trim() === ''} onClick={add}>Add</Button>
      </div>
      <HelperText id={`${id}-hint`} size='sm' invalid={error !== ''}>{error || hint}</HelperText>
    </div>
  );
}

interface ReorderHandleProps {
  label: string
  index: number
  total: number
  onMove(from: number, to: number): void
}

export function ReorderHandle({ label, index, total, onMove }: ReorderHandleProps) {
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowUp' && index > 0) {
      event.preventDefault();
      onMove(index, index - 1);
    }
    if (event.key === 'ArrowDown' && index < total - 1) {
      event.preventDefault();
      onMove(index, index + 1);
    }
  };

  return (
    <Button
      type='button'
      size='sm'
      square
      variant='secondary'
      appearance='transparent'
      aria-label={label}
      aria-description={`Position ${index + 1} of ${total}. Use the arrow keys to move.`}
      className='cloudConsoleHandle'
      onKeyDown={onKeyDown}
    >
      <Icon size='sm'><GripVerticalIcon /></Icon>
    </Button>
  );
}

export const moveItem = <Item,>(items: Item[], from: number, to: number) => {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
};

export function useDragReorder(onMove: (from: number, to: number) => void) {
  const [dragging, setDragging] = useState<number | null>(null);

  const rowProps = (index: number) => ({
    draggable: true,
    'data-dragging': dragging === index || undefined,
    onDragStart: () => setDragging(index),
    onDragEnd: () => setDragging(null),
    onDragOver: (event: { preventDefault(): void }) => {
      event.preventDefault();
      if (dragging === null || dragging === index) return;
      onMove(dragging, index);
      setDragging(index);
    },
  });

  return rowProps;
}
