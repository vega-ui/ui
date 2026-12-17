import { useId, useState } from 'react';
import {
  Heading,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
  VisuallyHidden,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { useStore } from '../../context';
import { firstPhoto, type Product } from '../../data';
import { formatCount, formatPrice } from '../../format';
import { CloseButton } from '../CloseButton';
import { ProductImage } from '../ProductImage';
import { ResponsiveDialog } from '../ResponsiveDialog';

interface CompareDialogProps {
  product: Product
  open: boolean
  onChangeOpen(open: boolean): void
}

const specValue = (product: Product, label: string) => product.specs.find((spec) => spec.label === label)?.value ?? '—';

export function CompareDialog({ product, open, onChangeOpen }: CompareDialogProps) {
  const id = useId();
  const { api } = useStore();
  const candidates = api.similarProducts(product).filter((item) => item.id !== product.id).slice(0, 30);
  const [picked, setPicked] = useState<string[]>(() => candidates.slice(0, 2).map((item) => item.id));
  const others = picked.map((pickedId) => candidates.find((item) => item.id === pickedId)).filter((item) => item !== undefined);
  const columns = [product, ...others];
  const labels = [...new Set(columns.flatMap((item) => item.specs.map((spec) => spec.label)))];

  const change = (index: number, value: string | null) => {
    if (value === null) return;
    setPicked(picked.map((item, itemIndex) => (itemIndex === index ? value : item)));
  };

  return (
    <ResponsiveDialog open={open} onChangeOpen={onChangeOpen} aria-labelledby={`${id}-title`} className='storeModal' dialogClassName='storeDialog storeCompare'>
        <div className='storeDialogHeader'>
          <Heading id={`${id}-title`} as='h2' textStyle='title'>Compare models</Heading>
          <CloseButton aria-label='Close comparison' onClick={() => onChangeOpen(false)} />
        </div>
        {others.length === 0 && <Text textStyle='body-sm' className='storeMuted'>There’s nothing similar to compare with yet.</Text>}
        <div className='storeTableWrap storeCompareScroll'>
          <Table className='storeCompareTable'>
            <TableHead>
              <TableRow>
                <TableHeading scope='col'><VisuallyHidden>Feature</VisuallyHidden></TableHeading>
                {columns.map((item, index) => (
                  <TableHeading key={`${item.id}-${index}`} scope='col' className='storeCompareHead'>
                    <ProductImage photo={firstPhoto(item)} category={item.category} alt='' className='storeCompareImage' />
                    {index === 0 ? (
                      <Text textStyle='label' className='storeClamp'>{item.name}</Text>
                    ) : (
                      <Select<string> size='sm' value={item.id} onChangeValue={(value) => change(index - 1, value)}>
                        <SelectCombobox aria-label={`Model ${index + 1}`} className='storeCompareSelect'>
                          <SelectValue />
                          <SelectIcon><ChevronDownIcon /></SelectIcon>
                        </SelectCombobox>
                        <SelectListbox>
                          {candidates.map((candidate) => (
                            <SelectOption key={candidate.id} value={candidate.id} disabled={picked.includes(candidate.id) && candidate.id !== item.id}>
                              {candidate.name}
                            </SelectOption>
                          ))}
                        </SelectListbox>
                      </Select>
                    )}
                  </TableHeading>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableHeading scope='row'>Price</TableHeading>
                {columns.map((item, index) => <TableData key={`${item.id}-${index}`} className='storeAmount'>{formatPrice(item.price)}</TableData>)}
              </TableRow>
              <TableRow>
                <TableHeading scope='row'>Rating</TableHeading>
                {columns.map((item, index) => (
                  <TableData key={`${item.id}-${index}`} className='storeAmount'>
                    {item.rating === undefined ? 'No reviews' : `${item.rating.toFixed(1)} (${formatCount(item.reviewCount)})`}
                  </TableData>
                ))}
              </TableRow>
              {labels.map((label) => (
                <TableRow key={label}>
                  <TableHeading scope='row'>{label}</TableHeading>
                  {columns.map((item, index) => <TableData key={`${item.id}-${index}`}>{specValue(item, label)}</TableData>)}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
    </ResponsiveDialog>
  );
}
