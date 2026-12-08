import { FC, InputHTMLAttributes, Ref } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { useFileFieldContext } from '../../contexts';
import { INPUT } from '@vega-ui/widgets/file-field';

export interface FileFieldInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'accept' | 'multiple' | 'disabled'> {
  /**
   * Ref forwarded to the input element.
   */
  ref?: Ref<HTMLInputElement>
}

/**
 * FileFieldInput is the native `<input type="file">` of a FileField,
 * visually hidden inside its FileFieldTrigger. It takes `capture`,
 * `required` and `name` like the native input and the `accept`, `multiple`
 * and `disabled` of its FileField, holds the chosen files and submits them
 * with its form.
 */
export const FileFieldInput: FC<FileFieldInputProps> = ({ ref, ...props }) => {
  const { handle, accept, multiple, disabled } = useFileFieldContext()
  const mergedRef = useMergeRefs([handle.part(INPUT), ref])

  return (
    <VisuallyHidden asChild>
      <input ref={mergedRef} type='file' accept={accept} multiple={multiple} disabled={disabled} {...props} />
    </VisuallyHidden>
  )
}
