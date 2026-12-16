import { useId } from 'react';
import { Card, Meter, MeterTrack, Skeleton, Table, TableBody, TableData, TableHead, TableHeading, TableRow, Text } from '@vega-ui/react';
import { PackageIcon } from '@vega-ui/icons';
import type { TopProduct } from '../../data';
import { count, money, percent } from '../../format';
import { CardHeader } from '../../parts/CardHeader';
import { EmptyState } from '../../parts/States';

const placeholderRows = [0, 1, 2, 3, 4];

function ProductsHead() {
  return (
    <TableHead>
      <TableRow>
        <TableHeading scope='col'>Product</TableHeading>
        <TableHeading scope='col' className='dataConsoleEnd'>Units</TableHeading>
        <TableHeading scope='col' className='dataConsoleEnd'>Revenue</TableHeading>
        <TableHeading scope='col' className='dataConsoleShareColumn'>Share</TableHeading>
      </TableRow>
    </TableHead>
  );
}

export function ProductsCard({ products }: { products: TopProduct[] | null }) {
  const titleId = useId();

  if (products !== null && products.length === 0) {
    return (
      <Card size='sm' appearance='outline' aria-labelledby={titleId} className='dataConsoleCard dataConsoleProducts'>
        <CardHeader id={titleId} title='Top products' />
        <EmptyState icon={<PackageIcon />} title='No products sold yet' description='Best sellers of the period show up here with units and revenue.' />
      </Card>
    );
  }

  const total = products === null ? 0 : products.reduce((sum, product) => sum + product.revenue, 0);

  return (
    <Card size='sm' appearance='outline' aria-labelledby={titleId} aria-busy={products === null || undefined} className='dataConsoleCard dataConsoleProducts'>
      <CardHeader id={titleId} title='Top products' description='By revenue in this period' />
      <div className='dataConsoleTableScroll' role='region' aria-labelledby={titleId} tabIndex={0}>
        <Table aria-labelledby={titleId} className='dataConsoleTable'>
          <ProductsHead />
          <TableBody>
            {products === null && placeholderRows.map((row) => (
              <TableRow key={row}>
                <TableData><Text textStyle='body-sm'><Skeleton>Product name placeholder</Skeleton></Text></TableData>
                <TableData className='dataConsoleEnd'><Skeleton>0,000</Skeleton></TableData>
                <TableData className='dataConsoleEnd'><Skeleton>$00,000.00</Skeleton></TableData>
                <TableData className='dataConsoleShareColumn'><Skeleton className='dataConsoleMeterSkeleton' /></TableData>
              </TableRow>
            ))}
            {products !== null && products.map((product) => {
              const share = total === 0 ? 0 : product.revenue / total;

              return (
                <TableRow key={product.id}>
                  <TableData>
                    <div className='dataConsoleCellStack'>
                      <Text textStyle='body-sm' className='dataConsoleClamp'>{product.name}</Text>
                      <Text textStyle='caption' className='dataConsoleMuted dataConsoleTruncate'>{product.sku}</Text>
                    </div>
                  </TableData>
                  <TableData className='dataConsoleEnd dataConsoleNumeric'>{count.format(product.units)}</TableData>
                  <TableData className='dataConsoleEnd dataConsoleNumeric dataConsoleNoWrap'>{money.format(product.revenue)}</TableData>
                  <TableData className='dataConsoleShareColumn'>
                    <div className='dataConsoleShare'>
                      <Meter aria-label={`${product.name} share of revenue`} aria-valuetext={percent.format(share)} size='sm' value={share} max={1}>
                        <MeterTrack />
                      </Meter>
                      <Text textStyle='caption' className='dataConsoleNumeric dataConsoleMuted'>{percent.format(share)}</Text>
                    </div>
                  </TableData>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
