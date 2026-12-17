import { useId, useState, type FormEvent } from 'react';
import {
  Button,
  HelperText,
  Label,
  Meter,
  MeterTrack,
  PasswordField,
  PasswordFieldHiddenIcon,
  PasswordFieldInput,
  PasswordFieldShownIcon,
  PasswordFieldToggle,
  Text,
} from '@vega-ui/react';
import { EyeIcon, EyeOffIcon } from '@vega-ui/icons';
import type { Security } from '../../data';
import { useWorkspace } from '../../lib/context';
import { formatRelative } from '../../lib/format';
import { Panel } from '../../parts/common';

const strengthLabels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

const strengthOf = (password: string) => {
  if (password.length < 8) return 0;
  let score = 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
};

interface SecretFieldProps {
  id: string
  name: string
  value: string
  autoComplete: string
  invalid: boolean
  describedBy?: string
  onChange(value: string): void
}

function SecretField({ id, name, value, autoComplete, invalid, describedBy, onChange }: SecretFieldProps) {
  return (
    <PasswordField size='sm'>
      <PasswordFieldInput
        id={id}
        name={name}
        autoComplete={autoComplete}
        value={value}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
      />
      <PasswordFieldToggle square aria-label='Show password'>
        <PasswordFieldShownIcon><EyeIcon /></PasswordFieldShownIcon>
        <PasswordFieldHiddenIcon><EyeOffIcon /></PasswordFieldHiddenIcon>
      </PasswordFieldToggle>
    </PasswordField>
  );
}

interface PasswordPanelProps {
  security: Security
  onSaved(security: Security): void
}

export function PasswordPanel({ security, onSaved }: PasswordPanelProps) {
  const { api, notify } = useWorkspace();
  const id = useId();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [errors, setErrors] = useState<{ current?: string, next?: string }>({});
  const [saving, setSaving] = useState(false);
  const strength = strengthOf(next);
  const strengthText = next === '' ? 'Not set' : strengthLabels[strength];
  const changed = formatRelative(security.passwordChangedAt);
  const changedText = changed === 'Just now' ? 'Changed just now.' : `Last changed ${changed}.`;

  const save = async () => {
    setSaving(true);
    try {
      onSaved(await api.changePassword());
      setCurrent('');
      setNext('');
      notify({ tone: 'success', title: 'Password changed', description: 'Other sessions stay signed in. Revoke them below if needed.' });
    } catch (error) {
      notify({ tone: 'error', title: 'Password not changed', description: error instanceof Error ? error.message : undefined, action: { label: 'Try again', onAction: save } });
    }
    setSaving(false);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = {
      current: current === '' ? 'Enter your current password.' : undefined,
      next: strength < 2 ? 'Use at least 8 characters with a mix of letters, digits and symbols.' : undefined,
    };
    setErrors(found);
    const invalid = Object.entries(found).find(([, message]) => message !== undefined);
    if (invalid) {
      const element = event.currentTarget.elements.namedItem(invalid[0]);
      if (element instanceof HTMLElement) element.focus();
      return;
    }
    save();
  };

  return (
    <Panel title='Password' description={changedText}>
      <form noValidate onSubmit={submit} className='workspaceForm'>
        <div className='workspaceFormGrid'>
          <div className='workspaceField'>
            <Label size='sm' htmlFor={`${id}-current`}>Current password</Label>
            <SecretField
              id={`${id}-current`}
              name='current'
              autoComplete='current-password'
              value={current}
              invalid={errors.current !== undefined}
              describedBy={errors.current ? `${id}-current-error` : undefined}
              onChange={(value) => {
                setCurrent(value);
                setErrors({ ...errors, current: undefined });
              }}
            />
            {errors.current && <HelperText id={`${id}-current-error`} invalid>{errors.current}</HelperText>}
          </div>
          <div className='workspaceField'>
            <Label size='sm' htmlFor={`${id}-next`}>New password</Label>
            <SecretField
              id={`${id}-next`}
              name='next'
              autoComplete='new-password'
              value={next}
              invalid={errors.next !== undefined}
              describedBy={errors.next ? `${id}-strength ${id}-next-error` : `${id}-strength`}
              onChange={(value) => {
                setNext(value);
                setErrors({ ...errors, next: undefined });
              }}
            />
            <div className='workspaceStrength'>
              <Meter
                size='sm'
                value={strength}
                max={4}
                low={1.5}
                high={2.5}
                optimum={4}
                aria-labelledby={`${id}-strength-label`}
                aria-valuetext={strengthText}
              >
                <MeterTrack />
              </Meter>
              <Text id={`${id}-strength`} textStyle='caption' className='workspaceMuted workspaceNoWrap'>
                <span id={`${id}-strength-label`}>Strength</span>: {strengthText}
              </Text>
            </div>
            {errors.next && <HelperText id={`${id}-next-error`} invalid>{errors.next}</HelperText>}
          </div>
        </div>
        <div className='workspaceDialogFooter'>
          <Button type='submit' size='sm' disabled={saving}>{saving ? 'Changing…' : 'Change password'}</Button>
        </div>
      </form>
    </Panel>
  );
}
