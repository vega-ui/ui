import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  CheckboxInput,
  Code,
  HelperText,
  Label,
  Link,
  PasswordField,
  PasswordFieldHiddenIcon,
  PasswordFieldInput,
  PasswordFieldShownIcon,
  PasswordFieldToggle,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CheckIcon, CircleAlertIcon, CircleCheckIcon, EyeIcon, EyeOffIcon } from '@vega-ui/icons';
import { DEMO_PASSWORD, isEmail } from '../data';
import { useWorkspace } from '../lib/context';
import { AuthLayout } from './AuthLayout';

interface FieldErrors {
  email?: string
  password?: string
}

const validateEmail = (email: string) => {
  if (email.trim() === '') return 'Enter the email you signed up with.';
  if (!isEmail(email.trim())) return 'Enter a full address, like name@company.com.';
  return undefined;
};

function ResetPassword({ initialEmail, onBack }: { initialEmail: string, onBack(): void }) {
  const { api } = useWorkspace();
  const id = useId();
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState<string | undefined>();
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = validateEmail(email);
    setError(problem);
    if (problem) return;

    setSending(true);
    setSentTo(await api.requestPasswordReset(email.trim()));
    setSending(false);
  };

  return (
    <AuthLayout
      titleId={`${id}-title`}
      title='Reset your password'
      description='We will email you a link to choose a new password.'
      footer={<Link href='#sign-in' onClick={(event) => { event.preventDefault(); onBack(); }}>Back to sign in</Link>}
    >
      {sentTo === '' ? (
        <form noValidate onSubmit={submit} className='workspaceForm'>
          <div className='workspaceField'>
            <Label size='sm' htmlFor={`${id}-email`}>Email</Label>
            <TextField size='sm'>
              <TextFieldInput
                id={`${id}-email`}
                type='email'
                autoComplete='email'
                value={email}
                aria-invalid={error !== undefined || undefined}
                aria-describedby={error ? `${id}-email-error` : undefined}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError(undefined);
                }}
              />
            </TextField>
            {error && <HelperText id={`${id}-email-error`} invalid>{error}</HelperText>}
          </div>
          <Button type='submit' size='sm' disabled={sending}>{sending ? 'Sending…' : 'Send reset link'}</Button>
        </form>
      ) : (
        <Alert variant='success' role='status'>
          <AlertIcon><CircleCheckIcon /></AlertIcon>
          <AlertContent>
            <Text>Check your inbox</Text>
            <Text textStyle='body-sm' className='workspaceBreak'>If {sentTo} has an account, a reset link is on its way. It expires in 30 minutes.</Text>
          </AlertContent>
        </Alert>
      )}
    </AuthLayout>
  );
}

export function SignIn({ onSignedIn }: { onSignedIn(): void }) {
  const { api } = useWorkspace();
  const id = useId();
  const [email, setEmail] = useState(api.account.email);
  const [password, setPassword] = useState('');
  const [shown, setShown] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [pending, setPending] = useState(false);
  const [resetting, setResetting] = useState(false);

  if (resetting) return <ResetPassword initialEmail={email} onBack={() => setResetting(false)} />;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const next: FieldErrors = {
      email: validateEmail(email),
      password: password === '' ? 'Enter your password.' : undefined,
    };
    setErrors(next);
    setFormError('');

    const invalid = Object.entries(next).find(([, message]) => message !== undefined);
    if (invalid) {
      const element = form.elements.namedItem(invalid[0]);
      if (element instanceof HTMLElement) element.focus();
      return;
    }

    setPending(true);
    setShown(false);
    try {
      await api.signIn(email.trim(), password);
      onSignedIn();
    } catch (error) {
      setPending(false);
      setFormError(error instanceof Error ? error.message : 'Sign-in failed. Try again.');
    }
  };

  return (
    <AuthLayout
      titleId={`${id}-title`}
      title='Sign in to Workspace'
      description='Use your work email to continue.'
      footer={(
        <Text textStyle='caption' className='workspaceMuted'>
          Demo password <Code>{DEMO_PASSWORD}</Code>
        </Text>
      )}
    >
      <form noValidate onSubmit={submit} className='workspaceForm' aria-describedby={formError ? `${id}-form-error` : undefined}>
        {formError && (
          <Alert id={`${id}-form-error`} variant='error' role='alert'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>Could not sign in</Text>
              <Text textStyle='body-sm'>{formError}</Text>
            </AlertContent>
          </Alert>
        )}
        <div className='workspaceField'>
          <Label size='sm' htmlFor={`${id}-email`}>Email</Label>
          <TextField size='sm'>
            <TextFieldInput
              id={`${id}-email`}
              name='email'
              type='email'
              autoComplete='username'
              placeholder='name@company.com'
              value={email}
              aria-invalid={errors.email !== undefined || undefined}
              aria-describedby={errors.email ? `${id}-email-error` : undefined}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors({ ...errors, email: undefined });
              }}
            />
          </TextField>
          {errors.email && <HelperText id={`${id}-email-error`} invalid>{errors.email}</HelperText>}
        </div>
        <div className='workspaceField'>
          <div className='workspaceFieldTop'>
            <Label size='sm' htmlFor={`${id}-password`}>Password</Label>
            <Link href='#reset-password' className='workspaceSmallLink' onClick={(event) => { event.preventDefault(); setResetting(true); }}>
              Forgot password?
            </Link>
          </div>
          <PasswordField size='sm' shown={shown} onChangeShown={setShown}>
            <PasswordFieldInput
              id={`${id}-password`}
              name='password'
              autoComplete='current-password'
              value={password}
              aria-invalid={errors.password !== undefined || undefined}
              aria-describedby={errors.password ? `${id}-password-error` : undefined}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors({ ...errors, password: undefined });
              }}
            />
            <PasswordFieldToggle square aria-label='Show password'>
              <PasswordFieldShownIcon><EyeIcon /></PasswordFieldShownIcon>
              <PasswordFieldHiddenIcon><EyeOffIcon /></PasswordFieldHiddenIcon>
            </PasswordFieldToggle>
          </PasswordField>
          {errors.password && <HelperText id={`${id}-password-error`} invalid>{errors.password}</HelperText>}
        </div>
        <Checkbox size='sm'>
          <CheckboxInput name='remember' defaultChecked />
          <CheckboxIndicator>
            <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
          </CheckboxIndicator>
          <Text textStyle='body-sm'>Remember me</Text>
        </Checkbox>
        <Button type='submit' size='sm' disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</Button>
      </form>
    </AuthLayout>
  );
}
