import { useId, useRef, useState, type FormEvent } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Heading, Icon, Spinner, Text } from '@vega-ui/react';
import { ChevronLeftIcon, CircleAlertIcon, LockIcon, ShoppingBagIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import { COUNTRIES } from '../data';
import { cartSubtotal, discountFor, formatMoney, shippingFor } from '../format';
import { CheckoutProgress } from '../parts/checkout/CheckoutProgress';
import { ContactStep } from '../parts/checkout/ContactStep';
import { DeliveryStep } from '../parts/checkout/DeliveryStep';
import { emptyForm, methodOf, validateStep, type CheckoutForm, type Errors } from '../parts/checkout/form';
import { OrderSummary, OrderSummaryCollapsible } from '../parts/checkout/OrderSummary';
import { PaymentStep } from '../parts/checkout/PaymentStep';
import { EmptyState } from '../parts/StateViews';

const reachableStep = (form: CheckoutForm, wanted: number) => {
  for (let index = 0; index < wanted; index += 1) {
    if (Object.keys(validateStep(form, index)).length > 0) return index;
  }
  return wanted;
};

export function CheckoutPage({ step: routeStep }: { step: number }) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const { api, lines, changeLines, promo, changePromo, navigate } = useStore();
  const [form, setForm] = useState<CheckoutForm>(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const [placing, setPlacing] = useState(false);
  const [paymentFailed, setPaymentFailed] = useState(false);
  const subtotal = cartSubtotal(lines);
  const discount = discountFor(subtotal, promo);
  const method = methodOf(form);
  const shipping = shippingFor(method, subtotal - discount);
  const total = subtotal - discount + shipping;
  const step = reachableStep(form, routeStep - 1);

  const change = (patch: Partial<CheckoutForm>) => {
    setForm({ ...form, ...patch });
    const cleared = { ...errors };
    for (const key of Object.keys(patch) as (keyof CheckoutForm)[]) delete cleared[key];
    setErrors(cleared);
  };

  const focusFirstError = () => {
    requestAnimationFrame(() => {
      const element = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      element?.focus();
    });
  };

  const goTo = (next: number) => {
    setPaymentFailed(false);
    navigate({ page: 'checkout', step: next + 1 });
  };

  const back = () => {
    if (step === 0) {
      navigate({ page: 'bag' });
      return;
    }
    goTo(step - 1);
  };

  const placeOrder = async () => {
    setPlacing(true);
    setPaymentFailed(false);
    try {
      const country = COUNTRIES.find((item) => item.code === form.country)?.name ?? '';
      const order = await api.placeOrder({
        lines,
        email: form.email,
        address: { name: form.name, line1: form.line1, line2: form.line2, city: form.city, postal: form.postal, country },
        method,
        deliveryDate: form.date,
        discount,
      });
      changeLines([]);
      changePromo(null);
      navigate({ page: 'confirmation', orderId: order.id });
    } catch {
      setPaymentFailed(true);
      formRef.current?.scrollIntoView({ block: 'start' });
    } finally {
      setPlacing(false);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (placing) return;
    const found = validateStep(form, step);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError();
      return;
    }
    if (step < 2) {
      goTo(step + 1);
      return;
    }
    placeOrder();
  };

  if (lines.length === 0) {
    return (
      <div className='storePage'>
        <EmptyState icon={<ShoppingBagIcon />} title='Nothing to check out' description='Your bag is empty. Add a few things first.'>
          <Button size='sm' onClick={() => navigate({ page: 'shop' })}>Browse products</Button>
        </EmptyState>
      </div>
    );
  }

  const summary = { lines, subtotal, discount, shipping, promo };

  return (
    <div className='storePage'>
      <div className='storeCheckout'>
        <form ref={formRef} noValidate aria-labelledby={`${id}-title`} className='storeCheckoutForm' onSubmit={submit}>
          <div className='storeCheckoutHead'>
            <Button size='sm' variant='secondary' appearance='transparent' className='storeBack' onClick={back}>
              <Icon size='xs' className='storeDirectional'><ChevronLeftIcon /></Icon>
              {step === 0 ? 'Back to bag' : 'Back'}
            </Button>
            <Heading id={`${id}-title`} as='h1' textStyle='heading-sm'>Checkout</Heading>
          </div>
          <CheckoutProgress step={step} onChangeStep={goTo} />
          <OrderSummaryCollapsible {...summary} />
          {paymentFailed && (
            <Alert variant='error' role='alert'>
              <AlertIcon><CircleAlertIcon /></AlertIcon>
              <AlertContent>
                <Text>Payment declined</Text>
                <Text textStyle='body-sm'>Your bank didn’t approve the charge and you weren’t billed. Check the card details or try again.</Text>
              </AlertContent>
            </Alert>
          )}
          {step === 0 && <ContactStep id={id} form={form} errors={errors} onChange={change} />}
          {step === 1 && <DeliveryStep id={id} form={form} errors={errors} subtotal={subtotal - discount} onChange={change} />}
          {step === 2 && <PaymentStep id={id} form={form} errors={errors} onChange={change} />}
          <div className='storeCheckoutActions'>
            <Button type='submit' size='sm' className='storeCheckoutSubmit' aria-disabled={placing || undefined}>
              {placing && <Spinner size={3} aria-hidden />}
              {step < 2 ? 'Continue' : `Place order · ${formatMoney(total)}`}
            </Button>
            {step === 2 && (
              <Text textStyle='body-sm' className='storeMuted storeSecure'>
                <Icon size='xs' aria-hidden><LockIcon /></Icon>
                You can cancel within an hour of ordering.
              </Text>
            )}
          </div>
        </form>
        <aside className='storeCheckoutAside' aria-label='Order summary'>
          <OrderSummary {...summary} />
        </aside>
      </div>
    </div>
  );
}
