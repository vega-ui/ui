import { useId } from 'react';
import { Button, Heading, Table, TableBody, TableData, TableHead, TableHeading, TableRow, Text, VisuallyHidden } from '@vega-ui/react';
import { useStore } from '../context';
import type { Product } from '../data';
import { categoryName } from '../format';
import { AppLink } from './AppLink';
import { fromPrice } from './ProductCard';
import { ProductImage } from './ProductImage';

const ROW_COUNT = 5;

const keySpecs = (products: Product[]) => {
  const counts = new Map<string, number>();
  for (const product of products) {
    for (const spec of product.specs) counts.set(spec.label, (counts.get(spec.label) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((first, second) => second[1] - first[1])
    .slice(0, ROW_COUNT)
    .map(([label]) => label);
};

const specValue = (product: Product, label: string) => product.specs.find((spec) => spec.label === label)?.value ?? '—';

export function CompareMatrix({ products }: { products: Product[] }) {
  const id = useId();
  const { navigate } = useStore();
  const name = categoryName(products[0].category);
  const labels = keySpecs(products);

  return (
    <section aria-labelledby={id} className='storeContainer storeSection storeMatrixSection'>
      <Heading id={id} as='h2' textStyle='heading' className='storeHeadline storeCentered'>
        {`Compare ${name.toLocaleLowerCase()}.`}
        <span className='storeMuted'> Key specs, side by side.</span>
      </Heading>
      <div className='storeMatrixScroll' role='region' aria-labelledby={id} tabIndex={0}>
        <Table className='storeMatrix'>
          <TableHead>
            <TableRow>
              <TableHeading scope='col' className='storeMatrixCorner'><VisuallyHidden>Model</VisuallyHidden></TableHeading>
              {products.map((product) => (
                <TableHeading key={product.id} scope='col' className='storeMatrixHead'>
                  <ProductImage photo={product.colors[0]?.photos[0]} category={product.category} alt='' className='storeMatrixImage' />
                  <AppLink to={{ page: 'product', productId: product.id, preview: product }} className='storeMatrixName'>
                    <Text textStyle='label' className='storeClamp'>{product.name}</Text>
                  </AppLink>
                  <Text textStyle='body-sm' className='storeMuted storeAmount'>{fromPrice(product)}</Text>
                  <Button size='sm' aria-label={`Buy ${product.name}`} onClick={() => navigate({ page: 'product', productId: product.id, preview: product, buy: true })}>
                    Buy
                  </Button>
                </TableHeading>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {labels.map((label) => (
              <TableRow key={label}>
                <TableHeading scope='row' className='storeMatrixLabel'>{label}</TableHeading>
                {products.map((product) => <TableData key={product.id}>{specValue(product, label)}</TableData>)}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
