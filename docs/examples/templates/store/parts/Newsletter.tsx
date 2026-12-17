import { useId, useState, type FormEvent } from 'react';
import { Button, Heading, Icon, Spinner, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { CircleCheckIcon, MailIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import { Field, FieldControl } from './Field';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Newsletter() {
  const id = useId();
  const { api } = useStore();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [subscribed, setSubscribed] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    if (email.trim() === '') {
      setError('Enter your email to subscribe.');
      return;
    }
    if (!EMAIL.test(email.trim())) {
      setError('Use the full address, like name@mail.example.');
      return;
    }

    setSending(true);
    try {
      const saved = await api.subscribe(email);
      setSubscribed(saved);
      setEmail('');
      setError('');
    } catch {
      setError('We couldn’t subscribe you just now. Try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section aria-labelledby={`${id}-title`} className='storeContainer storeSection'>
      <div className='storeNewsletter storeReveal'>
        <span className='storeNewsletterIcon' aria-hidden><Icon size='md'><MailIcon /></Icon></span>
        <div className='storeNewsletterText'>
          <Heading id={`${id}-title`} as='h2' textStyle='title-lg'>First to know</Heading>
          <Text textStyle='body-sm' className='storeMuted'>New devices, restocks and the occasional deep dive. Twice a month, no spam.</Text>
        </div>
        {subscribed ? (
          <div className='storeSubscribed' role='status'>
            <Icon size='sm' aria-hidden><CircleCheckIcon /></Icon>
            <Text textStyle='body-sm' className='storeBreakAnywhere'>{`You’re on the list. We sent a confirmation to ${subscribed}.`}</Text>
          </div>
        ) : (
          <form noValidate className='storeNewsletterForm' onSubmit={submit}>
            <Field id={`${id}-email`} label='Email' error={error}>
              <div className='storeInline'>
                <TextField size='sm' className='storeGrow'>
                  <FieldControl>
                    <TextFieldInput
                      type='email'
                      autoComplete='email'
                      inputMode='email'
                      placeholder='name@mail.example'
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setError('');
                      }}
                    />
                  </FieldControl>
                </TextField>
                <Button type='submit' size='sm' aria-disabled={sending || undefined}>
                  {sending && <Spinner size={3} aria-hidden />}
                  Subscribe
                </Button>
              </div>
            </Field>
          </form>
        )}
      </div>
    </section>
  );
}
