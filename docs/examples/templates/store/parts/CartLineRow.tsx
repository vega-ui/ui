import {
  Button,
  Icon,
  NumberField,
  NumberFieldDecrementButton,
  NumberFieldIncrementButton,
  NumberFieldInput,
  Text,
} from '@vega-ui/react';
import { MinusIcon, PlusIcon } from '@vega-ui/icons';
import { linePrice, type CartLine } from '../data';
import { formatMoney, lineDetail, numberSeparators } from '../format';
import { AppLink } from './AppLink';
import { ProductImage } from './ProductImage';

interface CartLineRowProps {
  line: CartLine
  onChangeQuantity(quantity: number): void
  onRemove(): void
}

export function CartLineRow({ line, onChangeQuantity, onRemove }: CartLineRowProps) {
  const changeQuantity = (value: number) => {
    if (Number.isNaN(value)) return;
    onChangeQuantity(value);
  };

  return (
    <li className='storeLine'>
      <AppLink to={{ page: 'product', productId: line.product.id }} className='storeLineThumb' tabIndex={-1} aria-hidden>
        <ProductImage photo={line.color.photos[0]} category={line.product.category} alt='' />
      </AppLink>
      <div className='storeLineInfo'>
        <AppLink to={{ page: 'product', productId: line.product.id }} className='storeLineName'>
          <Text textStyle='title' className='storeClamp'>{line.product.name}</Text>
        </AppLink>
        <Text textStyle='body-sm' className='storeMuted storeTruncate'>{lineDetail(line.color.name, line.option.label, line.care)}</Text>
        <div className='storeLineControls'>
          <NumberField size='sm' min={1} max={99} decimalSeparator={numberSeparators.decimal} groupSeparator={numberSeparators.group} value={line.quantity} onChangeValue={changeQuantity} className='storeQuantity'>
            <NumberFieldDecrementButton square aria-label={`Decrease quantity of ${line.product.name}`}><Icon size='xs'><MinusIcon /></Icon></NumberFieldDecrementButton>
            <NumberFieldInput aria-label={`Quantity of ${line.product.name}`} />
            <NumberFieldIncrementButton square aria-label={`Increase quantity of ${line.product.name}`}><Icon size='xs'><PlusIcon /></Icon></NumberFieldIncrementButton>
          </NumberField>
          <Button size='sm' variant='primary' appearance='transparent' aria-label={`Remove ${line.product.name}`} onClick={onRemove}>
            Remove
          </Button>
        </div>
      </div>
      <Text key={line.quantity} textStyle='title' className='storeAmount storeLineTotal'>{formatMoney(linePrice(line) * line.quantity)}</Text>
    </li>
  );
}
