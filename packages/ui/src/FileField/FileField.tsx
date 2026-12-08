'use client';

import { FC, HTMLAttributes, Ref, useState } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { useWidget, widgetEnvironment } from '../internals/widget';
import { FileFieldInputConstraints, FileFieldProvider } from './contexts';
import { fileFieldWidget } from '@vega-ui/widgets/file-field';
import style from './style.module.css';

export interface FileFieldProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Disables the input, its trigger, the clear button and a FileTarget inside it, like a native `disabled` file input.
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

/** FileField is the native file input with a trigger you style. The FileFieldInput inside a FileFieldTrigger opens the browser picker, holds the files and submits them with its form; FileField only reads them and reports them with `onChangeFiles`. A FileTarget inside it puts the files dropped or pasted on it into the input */
export const FileField: FC<FileFieldProps> = ({ ref, disabled, onChangeFiles, className, children, ...props }) => {
  const [constraints, constrain] = useState<FileFieldInputConstraints>({ accept: '', multiple: false })
  const handle = useWidget(fileFieldWidget, { disabled: disabled ?? false, onChangeFiles }, widgetEnvironment)
  const mergedRef = useMergeRefs([handle.root, ref])

  return (
    <FileFieldProvider handle={handle} disabled={disabled} constraints={constraints} constrain={constrain}>
      <div ref={mergedRef} className={csx(style.fileField, className)} {...handle.listen({}, props)}>
        {children}
      </div>
    </FileFieldProvider>
  )
}
