import { FC, InputHTMLAttributes, Ref, useEffect } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { useFileFieldContext } from '../../contexts';
import { INPUT } from '@vega-ui/widgets/file-field';

export interface FileFieldInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue'> {
  /**
   * Ref forwarded to the input element.
   */
  ref?: Ref<HTMLInputElement>
}

/** FileFieldInput is the native `<input type="file">` of a FileField, visually hidden inside its FileFieldTrigger. It takes `accept`, `multiple`, `capture`, `required` and `name` like the native input, holds the chosen files and submits them with its form. A FileTarget inside the FileField follows its `accept` and `multiple` */
export const FileFieldInput: FC<FileFieldInputProps> = ({ ref, accept = '', multiple = false, disabled, ...props }) => {
  const { handle, disabled: fieldDisabled, constrain } = useFileFieldContext()
  const mergedRef = useMergeRefs([handle.part(INPUT), ref])

  useEffect(() => {
    constrain({ accept, multiple })
  }, [constrain, accept, multiple])

  return (
    <VisuallyHidden asChild>
      <input ref={mergedRef} type='file' accept={accept || undefined} multiple={multiple} disabled={disabled ?? fieldDisabled} {...props} />
    </VisuallyHidden>
  )
}
