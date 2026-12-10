import { FC, useState } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { ROOT } from '@vega-ui/core';
import { useOutput } from '../../../internals/widget';
import { TextFieldInput, TextFieldInputProps } from '../../../TextField';
import { useMonthFieldContext } from '../../contexts';
import { defaultTextOf, dateFieldWidget } from '@vega-ui/widgets/date-field';

export type MonthFieldInputProps = Omit<TextFieldInputProps, 'value' | 'defaultValue' | 'maxLength' | 'minLength'>

/**
 * MonthFieldInput — a masked month text input used inside MonthField.
 *
 * Applies a month mask based on the current format and calendar
 * system. The month comes from `MonthField`; `onChange` and `onInput` still
 * report each edit of the text.
 *
 * Like a native input, it submits the shown text under `name`. An incomplete
 * month and a month outside `min` and `max` make the input invalid through `setCustomValidity` with the message of the browser, so
 * `:invalid`, `reportValidity()` and the form submit check work natively.
 */
export const MonthFieldInput: FC<MonthFieldInputProps> = ({ ref, ...props }) => {
  const { handle, disabled, readOnly } = useMonthFieldContext()
  const [defaultValue] = useState(() => defaultTextOf(handle.instance.state))
  const attrs = useOutput(handle, dateFieldWidget.output.root)
  const mergedRef = useMergeRefs([handle.rootAt(ROOT, dateFieldWidget.output.root), ref])

  return (
    <TextFieldInput
      type='text'
      inputMode='numeric'
      disabled={disabled}
      readOnly={readOnly}
      defaultValue={defaultValue}
      ref={mergedRef}
      {...handle.listen(attrs, props)}
    />
  )
}
