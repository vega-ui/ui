import { FC, MouseEvent } from 'react';
import { createInput } from '@vega-ui/core';
import { csx } from '@vega-ui/utils';
import { Button, ButtonProps, ButtonShape } from '../../../Button';
import { useOutput } from '../../../internals/widget';
import { useTextFieldContext } from '../../../TextField/contexts';
import { useFileFieldContext } from '../../contexts';
import { CLEAR, fileFieldWidget } from '@vega-ui/widgets/file-field';
import style from './style.module.css';

export type FileFieldClearProps = ButtonProps & ButtonShape

/** FileFieldClear is the button that empties the input of its FileField, like setting the value of a native file input to an empty string: it reports no files with `input` and `change` events and moves the focus to the input. It is `hidden` while the input holds no files. Pass its glyph as children, with `square` and a name for an icon alone */
export const FileFieldClear: FC<FileFieldClearProps> = ({ size, disabled, className, onClick, type = 'button', ...props }) => {
  const { size: fieldSize } = useTextFieldContext()
  const { handle, disabled: fieldDisabled } = useFileFieldContext()
  const attrs = useOutput(handle, fileFieldWidget.output.clear)

  const clear = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return

    handle.send(createInput(CLEAR))
  }

  return (
    <Button
      type={type}
      size={size ?? fieldSize}
      disabled={disabled ?? fieldDisabled}
      variant='secondary'
      appearance='transparent'
      className={csx(style.button, className)}
      onClick={clear}
      {...attrs}
      {...props}
    />
  )
}
