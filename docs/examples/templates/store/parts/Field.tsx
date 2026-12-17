import { createContext, useContext, type ReactNode } from 'react';
import { HelperText, Label, Slot } from '@vega-ui/react';

interface FieldContextValue {
  id: string
  invalid: boolean
  describedBy?: string
}

const FieldContext = createContext<FieldContextValue>({ id: '', invalid: false });

interface FieldProps {
  id: string
  label: ReactNode
  error?: string
  hint?: ReactNode
  className?: string
  children: ReactNode
}

export function Field({ id, label, error, hint, className, children }: FieldProps) {
  const invalid = error !== undefined && error !== '';
  let describedBy: string | undefined;
  if (hint) describedBy = `${id}-hint`;
  if (invalid) describedBy = `${id}-error`;

  return (
    <div className={className ? `storeField ${className}` : 'storeField'}>
      <Label htmlFor={id} size='sm'>{label}</Label>
      <FieldContext.Provider value={{ id, invalid, describedBy }}>
        {children}
      </FieldContext.Provider>
      {invalid && <HelperText id={`${id}-error`} size='sm' invalid>{error}</HelperText>}
      {!invalid && hint && <HelperText id={`${id}-hint`} size='sm'>{hint}</HelperText>}
    </div>
  );
}

export function FieldControl({ children }: { children: ReactNode }) {
  const { id, invalid, describedBy } = useContext(FieldContext);

  return (
    <Slot id={id} aria-invalid={invalid || undefined} aria-describedby={describedBy}>
      {children}
    </Slot>
  );
}
