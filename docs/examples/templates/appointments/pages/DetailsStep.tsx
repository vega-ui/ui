import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  CheckboxInput,
  Heading,
  HelperText,
  Label,
  Text,
  TextArea,
  TextField,
  TextFieldInput,
  type PhoneFieldProps,
} from '@vega-ui/react';
import { CheckIcon, CircleAlertIcon } from '@vega-ui/icons';
import { formatLongDay, formatTime } from '../dates';
import { PhoneInput } from '../parts/PhoneInput';
import { ReminderField } from '../parts/ReminderField';

type PhoneCountry = NonNullable<PhoneFieldProps['country']>;

export interface Details {
  name: string
  email: string
  phone: string
  country: PhoneCountry
  notes: string
  reminder: string
  consent: boolean
}

type Errors = Partial<Record<'name' | 'email' | 'phone' | 'reminder' | 'consent', string>>;

interface DetailsStepProps {
  formId: string
  details: Details
  onChangeDetails: (details: Details) => void
  date: string
  time: string
  error: string
  onSubmit: (request: { name: string, email: string, phone: string, notes: string, reminder: string }) => void
}

const nowStamp = () => {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

const validate = (details: Details, startsAt: string): Errors => {
  const errors: Errors = {};
  if (details.name.trim() === '') errors.name = 'Enter your name so the specialist knows who to expect.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) errors.email = 'Enter an email like name@example.com. The confirmation goes there.';
  if (details.phone !== '' && details.phone.length < 9) errors.phone = 'Finish the number or leave the field empty.';
  if (details.reminder !== '' && details.reminder >= startsAt) errors.reminder = 'Pick a time before the session starts.';
  if (details.reminder !== '' && details.reminder <= nowStamp()) errors.reminder = 'Pick a time in the future.';
  if (!details.consent) errors.consent = 'Agree to the cancellation policy to book.';
  return errors;
};

const fieldOrder: (keyof Errors)[] = ['name', 'email', 'phone', 'reminder', 'consent'];

export function DetailsStep({ formId, details, onChangeDetails, date, time, error, onSubmit }: DetailsStepProps) {
  const id = useId();
  const [errors, setErrors] = useState<Errors>({});
  const startsAt = `${date}T${time}`;

  const change = (patch: Partial<Details>) => {
    onChangeDetails({ ...details, ...patch });
    const cleared = { ...errors };
    for (const key of Object.keys(patch)) delete cleared[key as keyof Errors];
    setErrors(cleared);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(details, startsAt);
    setErrors(found);
    const firstInvalid = fieldOrder.find((key) => found[key] !== undefined);

    if (firstInvalid !== undefined) {
      document.getElementById(`${id}-${firstInvalid}`)?.focus();
      return;
    }

    onSubmit({ name: details.name.trim(), email: details.email.trim(), phone: details.phone, notes: details.notes.trim(), reminder: details.reminder });
  };

  return (
    <section aria-labelledby={`${id}-title`} className='appointmentsStep'>
      <div className='appointmentsStepHeader'>
        <Heading id={`${id}-title`} as='h1' textStyle='title-lg'>Your details</Heading>
        <Text textStyle='body' className='appointmentsMuted'>{formatLongDay(date)} at {formatTime(time)}. We send the confirmation and a calendar invite by email.</Text>
      </div>

      {error !== '' && (
        <Alert variant='error' role='alert'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text>Booking failed</Text>
            <Text textStyle='body-sm'>{error} Your details are kept, press Book again.</Text>
          </AlertContent>
        </Alert>
      )}

      <form id={formId} noValidate onSubmit={submit} className='appointmentsForm'>
        <div className='appointmentsFormGrid'>
          <div className='appointmentsField'>
            <Label htmlFor={`${id}-name`}>Full name</Label>
            <TextField size='sm'>
              <TextFieldInput id={`${id}-name`} name='name' autoComplete='name' value={details.name} aria-invalid={errors.name !== undefined} aria-describedby={`${id}-name-error`} onChange={(event) => change({ name: event.currentTarget.value })} />
            </TextField>
            {errors.name && <HelperText id={`${id}-name-error`} invalid>{errors.name}</HelperText>}
          </div>
          <div className='appointmentsField'>
            <Label htmlFor={`${id}-email`}>Email</Label>
            <TextField size='sm'>
              <TextFieldInput id={`${id}-email`} name='email' type='email' autoComplete='email' value={details.email} aria-invalid={errors.email !== undefined} aria-describedby={`${id}-email-error`} onChange={(event) => change({ email: event.currentTarget.value })} />
            </TextField>
            {errors.email && <HelperText id={`${id}-email-error`} invalid>{errors.email}</HelperText>}
          </div>
          <div className='appointmentsField'>
            <Label htmlFor={`${id}-phone`}>Phone <Text textStyle='body-sm' className='appointmentsMuted'>(optional)</Text></Label>
            <PhoneInput
              id={`${id}-phone`}
              name='phone'
              value={details.phone}
              onChangeValue={(phone) => change({ phone })}
              country={details.country}
              onChangeCountry={(country) => change({ country })}
              invalid={errors.phone !== undefined}
              describedBy={`${id}-phone-hint`}
            />
            <HelperText id={`${id}-phone-hint`} invalid={errors.phone !== undefined}>{errors.phone ?? 'For a text if the specialist runs late.'}</HelperText>
          </div>
          <div className='appointmentsField'>
            <Label htmlFor={`${id}-reminder`}>Remind me at</Label>
            <ReminderField
              id={`${id}-reminder`}
              name='reminder'
              value={details.reminder}
              onChangeValue={(reminder) => change({ reminder })}
              min={nowStamp()}
              max={startsAt}
              invalid={errors.reminder !== undefined}
              describedBy={`${id}-reminder-hint`}
            />
            <HelperText id={`${id}-reminder-hint`} invalid={errors.reminder !== undefined}>
              {errors.reminder ?? 'An email and a push before the session.'}
            </HelperText>
          </div>
        </div>
        <div className='appointmentsField'>
          <Label htmlFor={`${id}-notes`}>Notes for the specialist <Text textStyle='body-sm' className='appointmentsMuted'>(optional)</Text></Label>
          <TextArea
            id={`${id}-notes`}
            name='notes'
            size='sm'
            rows={3}
            maxLength={500}
            value={details.notes}
            placeholder='What would you like to focus on?'
            onChange={(event) => change({ notes: event.currentTarget.value })}
            className='appointmentsTextArea'
          />
          <HelperText className='appointmentsNumeric'>{details.notes.length} / 500</HelperText>
        </div>
        <div className='appointmentsField'>
          <Checkbox size='sm'>
            <CheckboxInput id={`${id}-consent`} name='consent' checked={details.consent} aria-invalid={errors.consent !== undefined} aria-describedby={`${id}-consent-error`} onChange={(event) => change({ consent: event.currentTarget.checked })} />
            <CheckboxIndicator>
              <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
            </CheckboxIndicator>
            <Text textStyle='body-sm'>I can cancel for free up to 24 hours before. Later cancellations are charged in full.</Text>
          </Checkbox>
          {errors.consent && <HelperText id={`${id}-consent-error`} invalid className='appointmentsCheckboxHelper'>{errors.consent}</HelperText>}
        </div>
      </form>
    </section>
  );
}
