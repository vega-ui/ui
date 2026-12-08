import {
  FileField,
  FileFieldClear,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  Icon,
  Label,
  TextField,
  type FileFieldInputProps,
  type FileFieldProps,
} from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';
import { ReactNode, useId } from 'react';

interface MyFileFieldProps extends FileFieldInputProps {
  trigger: ReactNode
  clearLabel: string
  placeholder?: string
  accept?: FileFieldProps['accept']
  multiple?: FileFieldProps['multiple']
  disabled?: FileFieldProps['disabled']
  onChangeFiles?: FileFieldProps['onChangeFiles']
}

export function MyFileField({ trigger, clearLabel, placeholder, accept, multiple, disabled, onChangeFiles, ...props }: MyFileFieldProps) {
  return (
    <FileField accept={accept} multiple={multiple} disabled={disabled} onChangeFiles={onChangeFiles}>
      <TextField>
        <FileFieldTrigger variant='secondary' appearance='ghost'>
          <FileFieldInput {...props} />
          {trigger}
        </FileFieldTrigger>
        <FileFieldValue placeholder={placeholder} />
        <FileFieldClear square aria-label={clearLabel}>
          <Icon size='xs'><XIcon /></Icon>
        </FileFieldClear>
      </TextField>
    </FileField>
  );
}

export default function Recipe() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Portfolio</Label>
      <MyFileField
        id={id}
        name='portfolio'
        accept='.pdf'
        trigger='Choose file'
        placeholder='No file chosen'
        clearLabel='Clear portfolio'
      />
    </div>
  );
}
