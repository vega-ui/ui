import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  HelperText,
  Icon,
  Label,
  MonthField,
  MonthFieldInput,
  Skeleton,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CircleAlertIcon, CreditCardIcon, LockIcon } from '@vega-ui/icons';
import { isoDate, type Billing } from '../../data';
import { useWorkspace } from '../../lib/context';
import { Panel } from '../../parts/common';

interface CardErrors {
  number?: string
  expiry?: string
  cvc?: string
}

const digitsOf = (value: string) => value.replace(/\D/g, '');

const formatCardNumber = (value: string) => digitsOf(value).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');

const passesLuhn = (digits: string) => {
  let sum = 0;
  Array.from(digits).reverse().forEach((character, index) => {
    let digit = Number(character);
    if (index % 2 === 1) digit *= 2;
    if (digit > 9) digit -= 9;
    sum += digit;
  });
  return sum % 10 === 0;
};

const validateCard = (number: string, expiry: string, cvc: string): CardErrors => {
  const digits = digitsOf(number);
  const errors: CardErrors = {};
  if (digits.length < 13 || !passesLuhn(digits)) errors.number = 'Check the card number. Try 4242 4242 4242 4242.';
  if (expiry === '') errors.expiry = 'Enter the expiry month.';
  if (!/^\d{3,4}$/.test(cvc)) errors.cvc = 'Enter the 3 or 4 digits from the back.';
  return errors;
};

const formatExpiry = (expiry: string) => {
  const [year, month] = expiry.split('-');
  return `${month}/${year.slice(2)}`;
};

const thisMonth = () => {
  const today = new Date();
  today.setDate(1);
  return isoDate(today);
};

interface CardFormProps {
  onSaved(billing: Billing): void
  onCancel?(): void
}

function CardForm({ onSaved, onCancel }: CardFormProps) {
  const { api, notify } = useWorkspace();
  const id = useId();
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [errors, setErrors] = useState<CardErrors>({});
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validateCard(number, expiry, cvc);
    setErrors(next);
    const invalid = Object.keys(next)[0];
    if (invalid) {
      const element = event.currentTarget.elements.namedItem(invalid);
      if (element instanceof HTMLElement) element.focus();
      return;
    }

    setSaving(true);
    setFailure('');
    try {
      const billing = await api.saveCard(digitsOf(number), expiry);
      onSaved(billing);
      notify({ tone: 'success', title: 'Card saved', description: `Future invoices are charged to the card ending in ${digitsOf(number).slice(-4)}.` });
    } catch (error) {
      setSaving(false);
      setFailure(error instanceof Error ? error.message : 'The card was not saved.');
    }
  };

  return (
    <form noValidate onSubmit={submit} className='workspaceForm'>
      {failure && (
        <Alert variant='error' role='alert'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text>Card not saved</Text>
            <Text textStyle='body-sm'>{failure}</Text>
          </AlertContent>
        </Alert>
      )}
      <div className='workspaceCardGrid'>
        <div className='workspaceField workspaceCardNumber'>
          <Label size='sm' htmlFor={`${id}-number`}>Card number</Label>
          <TextField size='sm'>
            <TextFieldInput
              id={`${id}-number`}
              name='number'
              inputMode='numeric'
              autoComplete='cc-number'
              placeholder='1234 1234 1234 1234'
              className='workspaceNumeric'
              value={number}
              aria-invalid={errors.number !== undefined || undefined}
              aria-describedby={errors.number ? `${id}-number-error` : undefined}
              onChange={(event) => {
                setNumber(formatCardNumber(event.target.value));
                setErrors({ ...errors, number: undefined });
              }}
            />
          </TextField>
          {errors.number && <HelperText id={`${id}-number-error`} invalid>{errors.number}</HelperText>}
        </div>
        <div className='workspaceField'>
          <Label size='sm' htmlFor={`${id}-expiry`}>Expiry</Label>
          <MonthField
            size='sm'
            format='MM/yy'
            min={thisMonth()}
            value={expiry}
            onChangeValue={(value) => {
              setExpiry(value);
              setErrors({ ...errors, expiry: undefined });
            }}
          >
            <MonthFieldInput
              id={`${id}-expiry`}
              name='expiry'
              autoComplete='cc-exp'
              placeholder='MM/YY'
              aria-invalid={errors.expiry !== undefined || undefined}
              aria-describedby={errors.expiry ? `${id}-expiry-error` : undefined}
            />
          </MonthField>
          {errors.expiry && <HelperText id={`${id}-expiry-error`} invalid>{errors.expiry}</HelperText>}
        </div>
        <div className='workspaceField'>
          <Label size='sm' htmlFor={`${id}-cvc`}>CVC</Label>
          <TextField size='sm'>
            <TextFieldInput
              id={`${id}-cvc`}
              name='cvc'
              inputMode='numeric'
              autoComplete='cc-csc'
              maxLength={4}
              placeholder='123'
              value={cvc}
              aria-invalid={errors.cvc !== undefined || undefined}
              aria-describedby={errors.cvc ? `${id}-cvc-error` : undefined}
              onChange={(event) => {
                setCvc(digitsOf(event.target.value));
                setErrors({ ...errors, cvc: undefined });
              }}
            />
          </TextField>
          {errors.cvc && <HelperText id={`${id}-cvc-error`} invalid>{errors.cvc}</HelperText>}
        </div>
      </div>
      <div className='workspaceSplit workspaceSplitWrap'>
        <Text textStyle='caption' className='workspaceMuted workspaceInline'>
          <Icon size='xs'><LockIcon /></Icon>
          Card details are encrypted and never stored on our servers.
        </Text>
        <div className='workspaceActions'>
          {onCancel && <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={onCancel}>Cancel</Button>}
          <Button type='submit' size='sm' disabled={saving}>{saving ? 'Saving…' : 'Save card'}</Button>
        </div>
      </div>
    </form>
  );
}

interface PaymentPanelProps {
  billing: Billing
  loading: boolean
  onSaved(billing: Billing): void
}

export function PaymentPanel({ billing, loading, onSaved }: PaymentPanelProps) {
  const [replacing, setReplacing] = useState(false);
  const card = billing.card;

  const saved = (next: Billing) => {
    setReplacing(false);
    onSaved(next);
  };

  if (card === null && !loading) {
    return (
      <Panel title='Payment method' description='Add a card before your trial ends to keep your workspace running.'>
        <CardForm onSaved={saved} />
      </Panel>
    );
  }

  return (
    <Panel
      title='Payment method'
      description='Invoices are charged to this card on the renewal date.'
      busy={loading}
      actions={!replacing && <Button size='sm' variant='secondary' appearance='ghost' disabled={loading} onClick={() => setReplacing(true)}>Replace card</Button>}
    >
      {replacing ? (
        <CardForm onSaved={saved} onCancel={() => setReplacing(false)} />
      ) : (
        <div className='workspaceCardRow'>
          <span className='workspaceCardIcon' aria-hidden='true'><Icon size='sm'><CreditCardIcon /></Icon></span>
          <div className='workspaceStack'>
            <Skeleton loading={loading}>
              <Text textStyle='label'>{card?.brand} ending in {card?.last4}</Text>
            </Skeleton>
            <Skeleton loading={loading}>
              <Text textStyle='caption' className='workspaceMuted workspaceNumeric'>Expires {card ? formatExpiry(card.expiry) : '00/00'}</Text>
            </Skeleton>
          </div>
        </div>
      )}
    </Panel>
  );
}
