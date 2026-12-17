import {
  Select,
  SelectCombobox,
  SelectHiddenSelect,
  SelectIcon,
  SelectListbox,
  SelectValue,
  type SelectProps,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';

interface SelectFieldProps<Value extends string | number = string> extends SelectProps<Value> {
  name?: string
  placeholder?: string
  invalid?: boolean
  describedBy?: string
  label?: string
}

export function SelectField<Value extends string | number = string>({ id, name, placeholder, invalid, describedBy, label, children, ...props }: SelectFieldProps<Value>) {
  return (
    <Select size='sm' {...props}>
      <SelectHiddenSelect name={name} />
      <SelectCombobox id={id} aria-label={label} aria-invalid={invalid} aria-describedby={describedBy}>
        <SelectValue placeholder={placeholder} />
        <SelectIcon><ChevronDownIcon /></SelectIcon>
      </SelectCombobox>
      <SelectListbox>{children}</SelectListbox>
    </Select>
  );
}
