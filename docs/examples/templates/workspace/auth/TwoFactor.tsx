import { useEffect, useId, useRef, useState } from 'react';
import {
  Button,
  Code,
  HelperText,
  Label,
  Link,
  PinField,
  PinFieldInput,
  PinFieldSlot,
  Text,
} from '@vega-ui/react';
import { DEMO_CODE } from '../data';
import { useWorkspace } from '../lib/context';
import { AuthLayout } from './AuthLayout';

const RESEND_SECONDS = 30;
const slots = [0, 1, 2, 3, 4, 5];

interface TwoFactorProps {
  email: string
  onVerified(): void
  onBack(): void
}

export function TwoFactor({ email, onVerified, onBack }: TwoFactorProps) {
  const { api } = useWorkspace();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    if (error === '') return;
    inputRef.current?.focus();
    inputRef.current?.setSelectionRange(0, 0);
  }, [error]);

  useEffect(() => {
    if (secondsLeft === 0) return;

    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const verify = async (value: string) => {
    setChecking(true);
    try {
      await api.verifyCode(value);
      onVerified();
    } catch (failure) {
      setChecking(false);
      setCode('');
      setError(failure instanceof Error ? `${failure.message} Enter the latest code.` : 'Verification failed.');
    }
  };

  const changeCode = (value: string) => {
    setCode(value);
    setError('');
    if (value.length === slots.length) verify(value);
  };

  const resend = async () => {
    setSecondsLeft(RESEND_SECONDS);
    setResent(true);
    setError('');
    await api.resendCode();
  };

  const describedBy = error === '' ? `${id}-hint` : `${id}-error`;
  let hint = 'The code is checked as soon as you type the last digit.';
  if (resent && secondsLeft > 0) hint = 'A new code is on its way. It replaces the old one.';
  if (checking) hint = 'Checking the code…';

  return (
    <AuthLayout
      titleId={`${id}-title`}
      title='Two-step verification'
      description={<>Enter the 6-digit code we sent to <span className='workspaceBreak'>{email}</span>.</>}
      footer={(
        <Text textStyle='caption' className='workspaceMuted'>
          Demo code <Code>{DEMO_CODE}</Code>
        </Text>
      )}
    >
      <div className='workspaceForm'>
        <div className='workspaceField'>
          <Label size='sm' htmlFor={`${id}-code`}>Verification code</Label>
          <PinField size='sm' maxLength={slots.length} value={code} onChangeValue={changeCode} className='workspacePin'>
            <PinFieldInput
              ref={inputRef}
              id={`${id}-code`}
              autoComplete='one-time-code'
              autoFocus
              aria-invalid={error !== '' || undefined}
              aria-describedby={describedBy}
            />
            {slots.map((index) => <PinFieldSlot key={index} index={index} />)}
          </PinField>
          {error === '' ? (
            <HelperText id={`${id}-hint`} role='status'>{hint}</HelperText>
          ) : (
            <HelperText id={`${id}-error`} invalid role='alert'>{error}</HelperText>
          )}
        </div>
        <div className='workspaceSplit'>
          <Link href='#sign-in' className='workspaceSmallLink' onClick={(event) => { event.preventDefault(); onBack(); }}>Use another account</Link>
          <Button size='sm' variant='secondary' appearance='ghost' disabled={secondsLeft > 0} onClick={resend} className='workspaceNumeric'>
            {secondsLeft > 0 ? `Resend code in 0:${String(secondsLeft).padStart(2, '0')}` : 'Resend code'}
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
}
