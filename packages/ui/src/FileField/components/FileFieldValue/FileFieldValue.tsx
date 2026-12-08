import { FC, HTMLAttributes, Ref } from 'react';
import { csx } from '@vega-ui/utils';
import { useOutput, useSnapshot } from '../../../internals/widget';
import { useTextFieldContext } from '../../../TextField/contexts';
import { useFileFieldContext } from '../../contexts';
import { fileFieldWidget } from '@vega-ui/widgets/file-field';
import style from './style.module.css';

export interface FileFieldValueProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Text shown while the input holds no files, like "No file chosen". It is marked with `data-placeholder`.
   */
  placeholder?: string

  /**
   * Ref forwarded to the value element.
   */
  ref?: Ref<HTMLSpanElement>
}

/**
 * FileFieldValue shows the names of the files in the input, as a native file
 * input does next to its button, or its `placeholder` while there are none.
 * It takes the padding and the text size of the `size` of a TextField around
 * it, `md` outside one.
 */
export const FileFieldValue: FC<FileFieldValueProps> = ({ placeholder, className, ...props }) => {
  const { size } = useTextFieldContext()
  const { handle } = useFileFieldContext()
  const files = useSnapshot(handle, (state) => state.files)
  const attrs = useOutput(handle, fileFieldWidget.output.value)
  const text = files.length === 0 ? placeholder : files.map((file) => file.name).join(', ')

  return <span data-size={size} className={csx(style.value, className)} {...attrs} {...props}>{text}</span>
}
