import { FC } from 'react';
import { createInput } from '@vega-ui/core';
import { FileTarget, FileTargetProps } from '../../../FileTarget';
import { useFileFieldContext } from '../../contexts';
import { ACCEPT_FILES } from '@vega-ui/widgets/file-field';

export interface FileFieldTargetProps extends Omit<FileTargetProps, 'accept' | 'multiple' | 'disabled'> {
  /**
   * Stops taking files: a drag passes over the target, and a paste inside it
   * pastes as usual. Defaults to the `disabled` of the FileField.
   */
  disabled?: boolean
}

/**
 * FileFieldTarget is a FileTarget that puts the files dropped or pasted on
 * it into the FileFieldInput of its FileField. It takes the `accept`,
 * `multiple` and `disabled` of the FileField.
 */
export const FileFieldTarget: FC<FileFieldTargetProps> = ({ disabled, onAcceptFiles, ...props }) => {
  const { handle, accept, multiple, disabled: fieldDisabled } = useFileFieldContext()
  const acceptFiles = (files: readonly File[]) => {
    onAcceptFiles?.(files)
    handle.send(createInput(ACCEPT_FILES, { files }))
  }

  return <FileTarget accept={accept} multiple={multiple} disabled={disabled ?? fieldDisabled} onAcceptFiles={acceptFiles} {...props} />
}
