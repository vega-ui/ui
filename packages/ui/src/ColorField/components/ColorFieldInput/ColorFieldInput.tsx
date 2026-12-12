'use client';

import { FC, useState } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { ROOT } from '@vega-ui/core';
import { useOutput } from '../../../internals/widget';
import { TextFieldInput, TextFieldInputProps } from '../../../TextField';
import { useColorFieldContext } from '../../contexts';
import { colorFieldWidget, defaultTextOf } from '@vega-ui/widgets/color-field';

export type ColorFieldInputProps = Omit<TextFieldInputProps, 'value' | 'defaultValue' | 'maxLength' | 'minLength'>

/**
 * ColorFieldInput is the native text input of a `ColorField`, where the hex
 * color is typed, pasted or shown after a pick. It submits the shown text
 * under its `name`.
 */
export const ColorFieldInput: FC<ColorFieldInputProps> = ({ ref, ...props }) => {
  const { handle, disabled, readOnly } = useColorFieldContext()
  const [defaultValue] = useState(() => defaultTextOf(handle.instance.state))
  const attrs = useOutput(handle, colorFieldWidget.output.root)
  const mergedRef = useMergeRefs([handle.rootAt(ROOT, colorFieldWidget.output.root), ref])

  return (
    <TextFieldInput
      type='text'
      autoComplete='off'
      spellCheck={false}
      disabled={disabled}
      readOnly={readOnly}
      defaultValue={defaultValue}
      ref={mergedRef}
      {...handle.listen(attrs, props)}
    />
  )
}
