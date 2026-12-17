import { useEffect, useId, useState, type ReactNode } from 'react';
import {
  Button,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  Heading,
  Icon,
  NumberField,
  NumberFieldDecrementButton,
  NumberFieldIncrementButton,
  NumberFieldInput,
  Radio,
  Text,
  Toggle,
} from '@vega-ui/react';
import { CheckIcon, ChevronRightIcon, HeartIcon, MinusIcon, PlusIcon, StoreIcon, TruckIcon } from '@vega-ui/icons';
import { useStore } from '../../context';
import { DELIVERY_METHODS, FINANCING_MONTHS, linePrice, type Product, type ProductFinish, type ProductOption } from '../../data';
import { formatPrice, lineDetail, monthlyPrice, numberSeparators, promiseDate } from '../../format';

export interface Selection {
  color: ProductFinish
  option: ProductOption
  care: boolean
  quantity: number
}

interface BuyBoxProps {
  product: Product
  selection: Selection
  added: boolean
  onChange(selection: Selection): void
  onAdd(): void
  onCompare(): void
}

export function useAddedFlash() {
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(timer);
  }, [added]);

  return [added, () => setAdded(true)] as const;
}

export function AddButtonLabel({ soldOut, added }: { soldOut: boolean, added: boolean }) {
  if (soldOut) return <>Sold out</>;
  if (added) {
    return (
      <>
        <Icon size='xs'><CheckIcon strokeWidth={2.5} /></Icon>
        Added to bag
      </>
    );
  }
  return <>Add to Bag</>;
}

interface StepProps {
  title: string
  lead: string
  children: ReactNode
}

function Step({ title, lead, children }: StepProps) {
  const id = useId();

  return (
    <section aria-labelledby={id} className='storeBuyStep'>
      <Heading id={id} as='h2' textStyle='title-lg' className='storeHeadline'>
        {title}
        <span className='storeMuted'>{` ${lead}`}</span>
      </Heading>
      {children}
    </section>
  );
}

interface ChoiceProps {
  name: string
  checked: boolean
  disabled?: boolean
  title: string
  detail?: string
  price: string
  onSelect(): void
}

function Choice({ name, checked, disabled, title, detail, price, onSelect }: ChoiceProps) {
  return (
    <label className='storeChoice' data-disabled={disabled ? '' : undefined}>
      <Radio size='sm' name={name} checked={checked} disabled={disabled} className='storeChoiceInput' onChange={onSelect} />
      <span className='storeChoiceText'>
        <Text textStyle='label-lg'>{title}</Text>
        {detail && <Text textStyle='body-sm' className='storeMuted'>{detail}</Text>}
      </span>
      <Text textStyle='body-sm' dir='ltr' className='storeAmount'>{price}</Text>
    </label>
  );
}

export function BuyBox({ product, selection, added, onChange, onAdd, onCompare }: BuyBoxProps) {
  const id = useId();
  const { favourites, toggleFavourite } = useStore();
  const { color, option, care, quantity } = selection;
  const soldOut = product.stock === 0;
  const total = linePrice({ product, option, care }) * quantity;
  const monthly = monthlyPrice(total);
  const saved = favourites.includes(product.id);
  const maxQuantity = Math.max(1, Math.min(product.stock, 10));

  const changeColor = (value: string) => {
    const next = product.colors.find((item) => item.value === value);
    if (next) onChange({ ...selection, color: next });
  };

  const changeQuantity = (value: number) => {
    if (Number.isNaN(value)) return;
    onChange({ ...selection, quantity: value });
  };

  return (
    <div className='storeBuyBox'>
      {product.colors.length > 0 && (
        <Step title='Finish.' lead='Pick the one you like.'>
          <ColorSwatchPicker size='md' aria-label='Finish' value={color.value} className='storeSwatches' onChangeValue={changeColor}>
            {product.colors.map((item) => <ColorSwatchPickerItem key={item.value} value={item.value} aria-label={item.name} />)}
          </ColorSwatchPicker>
          <Text textStyle='body-sm' className='storeMuted' aria-live='polite'>{color.name}</Text>
        </Step>
      )}

      <Step title={`${product.optionLabel}.`} lead='Which one is right for you?'>
        <div role='radiogroup' aria-label={product.optionLabel} className='storeChoices'>
          {product.options.map((item) => (
            <Choice
              key={item.value}
              name={`${id}-option`}
              checked={option.value === item.value}
              disabled={item.soldOut}
              title={item.label}
              detail={item.soldOut ? 'Back soon' : undefined}
              price={formatPrice(product.price + item.priceDelta)}
              onSelect={() => onChange({ ...selection, option: item })}
            />
          ))}
        </div>
      </Step>

      {product.carePrice > 0 && (
        <Step title='Coverage.' lead='Two calm years, whatever happens.'>
          <div role='radiogroup' aria-label='Coverage' className='storeChoices'>
            <Choice
              name={`${id}-care`}
              checked={care}
              title='Care+'
              detail='Accidental damage, battery service and next-day replacement for two years.'
              price={`+ ${formatPrice(product.carePrice)}`}
              onSelect={() => onChange({ ...selection, care: true })}
            />
            <Choice
              name={`${id}-care`}
              checked={!care}
              title='No Care+ coverage'
              detail='The standard two-year warranty still applies.'
              price='Included'
              onSelect={() => onChange({ ...selection, care: false })}
            />
          </div>
        </Step>
      )}

      <section aria-labelledby={`${id}-summary`} className='storeBuySummary'>
        <div className='storeBuySummaryHead'>
          <Heading id={`${id}-summary`} as='h2' textStyle='title-lg' className='storeHeadline'>{`Your new ${product.name}.`}</Heading>
          <Text textStyle='body-sm' className='storeMuted'>{lineDetail(color.name, option.label, care)}</Text>
        </div>
        <div className='storeBuyTotal'>
          <Text key={total} textStyle='heading-sm' className='storeAmount storePriceValue'>{formatPrice(total)}</Text>
          {monthly && <Text textStyle='body-sm' className='storeMuted storeAmount'>{`or ${monthly} for ${FINANCING_MONTHS} mo. at 0% APR`}</Text>}
        </div>
        <div className='storeBuyRow'>
          <NumberField size='md' min={1} max={maxQuantity} decimalSeparator={numberSeparators.decimal} groupSeparator={numberSeparators.group} value={quantity} disabled={soldOut} onChangeValue={changeQuantity} className='storeQuantity'>
            <NumberFieldDecrementButton square aria-label='Decrease quantity'><Icon size='xs'><MinusIcon /></Icon></NumberFieldDecrementButton>
            <NumberFieldInput aria-label='Quantity' />
            <NumberFieldIncrementButton square aria-label='Increase quantity'><Icon size='xs'><PlusIcon /></Icon></NumberFieldIncrementButton>
          </NumberField>
          <Button size='md' className='storeAddButton' data-added={added ? '' : undefined} aria-disabled={soldOut || undefined} onClick={onAdd}>
            <AddButtonLabel soldOut={soldOut} added={added} />
          </Button>
          <Toggle square size='md' pressed={saved} aria-label='Save for later' onChangePressed={() => toggleFavourite(product.id)}>
            <Icon size='xs'><HeartIcon fill={saved ? 'currentColor' : 'none'} /></Icon>
          </Toggle>
        </div>
        {!soldOut && product.stock < 5 && <Text textStyle='body-sm' className='storeLowStock'>{`Only ${product.stock} left`}</Text>}
        <ul className='storePromises'>
          <li>
            <Icon size='sm' className='storeMuted' aria-hidden><TruckIcon /></Icon>
            <span>
              <Text textStyle='label' className='storeBlock'>{soldOut ? 'Restocking soon' : `Delivers ${promiseDate(DELIVERY_METHODS[0].minDays)}`}</Text>
              <Text textStyle='body-sm' className='storeMuted'>{soldOut ? 'Save it and we’ll tell you when it’s back.' : `Free. Or ${promiseDate(1)} with Express.`}</Text>
            </span>
          </li>
          <li>
            <Icon size='sm' className='storeMuted' aria-hidden><StoreIcon /></Icon>
            <span>
              <Text textStyle='label' className='storeBlock'>{soldOut ? 'Pickup unavailable' : 'Pick up today'}</Text>
              <Text textStyle='body-sm' className='storeMuted'>{soldOut ? 'Not in stock at any store right now.' : 'Ready in two hours at Pearl District, Portland.'}</Text>
            </span>
          </li>
        </ul>
        <Button size='sm' variant='primary' appearance='transparent' className='storeTextButton' onClick={onCompare}>
          Compare models
          <Icon className='storeDirectional' width='0.5em' height='1em' aria-hidden><ChevronRightIcon viewBox='6 0 12 24' strokeWidth={2.5} /></Icon>
        </Button>
      </section>
    </div>
  );
}
