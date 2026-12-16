import { useId, useState, type FormEvent } from 'react';
import { Badge, Button, Icon, Spinner, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { TagIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import { CloseButton } from './CloseButton';
import { Field, FieldControl } from './Field';

export function PromoCode() {
  const id = useId();
  const { api, promo, changePromo } = useStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const apply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (code.trim() === '') {
      setError('Enter a promo code.');
      return;
    }

    setChecking(true);
    try {
      const found = await api.applyPromo(code);
      if (!found) {
        setError('This code isn’t valid or has expired.');
        return;
      }
      changePromo(found);
      setCode('');
      setError('');
    } catch {
      setError('We couldn’t check the code. Try again.');
    } finally {
      setChecking(false);
    }
  };

  if (promo) {
    return (
      <div className='storePromoApplied'>
        <Icon size='xs' className='storeMuted' aria-hidden><TagIcon /></Icon>
        <Text textStyle='body-sm' className='storeTruncate'>{promo.label}</Text>
        <Badge variant='success'>{promo.code}</Badge>
        <CloseButton aria-label={`Remove promo code ${promo.code}`} onClick={() => changePromo(null)} />
      </div>
    );
  }

  return (
    <form noValidate className='storePromo' onSubmit={apply}>
      <Field id={`${id}-code`} label='Promo code' error={error} hint='Try WELCOME10'>
        <div className='storeInline'>
          <TextField size='sm' className='storeGrow'>
            <FieldControl>
              <TextFieldInput
                autoComplete='off'
                spellCheck={false}
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setError('');
                }}
              />
            </FieldControl>
          </TextField>
          <Button type='submit' size='sm' variant='secondary' appearance='transparent' aria-disabled={checking || undefined}>
            {checking && <Spinner size={3} aria-hidden />}
            Apply
          </Button>
        </div>
      </Field>
    </form>
  );
}
