'use client';

import { FC, HTMLAttributes, Ref } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { useWidget, widgetEnvironment } from '../internals/widget';
import { FileFieldProvider } from './contexts';
import { fileFieldWidget } from '@vega-ui/widgets/file-field';
import style from './style.module.css';

export interface FileFieldProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * The file types the input offers in the picker and a FileFieldTarget inside it takes, like the native `accept`: MIME types such as `image/*` and extensions such as `.pdf`, separated by commas.
   */
  accept?: string

  /**
   * Lets the user choose several files, like the native `multiple`; without it a FileFieldTarget takes one file.
   */
  multiple?: boolean

  /**
   * Disables the input, its trigger, the clear button and a FileFieldTarget inside it, like a native `disabled` file input.
   */
  disabled?: boolean

  /**
   * Called with the files of the input when the user chooses them, and with none when a form reset empties it.
   */
  onChangeFiles?(files: readonly File[]): void

  /**
   * Ref forwarded to the root element.
   */
  ref?: Ref<HTMLDivElement>
}

/**
 * FileField is the native file input with a trigger you style. The
 * FileFieldInput inside a FileFieldTrigger opens the browser picker, holds
 * the files and submits them with its form; FileField only reads them and
 * reports them with `onChangeFiles`. A FileFieldTarget inside it puts the
 * files dropped or pasted on it into the input.
 */
export const FileField: FC<FileFieldProps> = ({ ref, accept, multiple, disabled, onChangeFiles, className, children, ...props }) => {
  const handle = useWidget(fileFieldWidget, { disabled: disabled ?? false, onChangeFiles }, widgetEnvironment)
  const mergedRef = useMergeRefs([handle.root, ref])

  return (
    <FileFieldProvider handle={handle} accept={accept} multiple={multiple} disabled={disabled}>
      <div ref={mergedRef} className={csx(style.fileField, className)} {...handle.listen({}, props)}>
        {children}
      </div>
    </FileFieldProvider>
  )
}
