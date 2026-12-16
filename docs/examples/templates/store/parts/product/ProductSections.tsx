import { useId, type ReactNode } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionIcon,
  AccordionItem,
  AccordionTrigger,
  Heading,
  Icon,
  Table,
  TableBody,
  TableData,
  TableHeading,
  TableRow,
  Text,
} from '@vega-ui/react';
import { BoxIcon, CheckIcon, ChevronDownIcon, PlugZapIcon } from '@vega-ui/icons';
import { FREE_SHIPPING_FROM, type Product, type ProductFinish } from '../../data';
import { formatWholeMoney } from '../../format';
import { ProductImage } from '../ProductImage';

export function ProductStory({ product, color }: { product: Product, color: ProductFinish }) {
  const titleId = useId();
  const photo = color.photos[1] ?? color.photos[0];

  return (
    <section aria-labelledby={titleId} className='storeStory storeBand'>
      <div className='storeStoryMedia'>
        <ProductImage photo={photo} category={product.category} alt='' className='storeStoryImage storeParallax' />
      </div>
      <div className='storeStoryText storeReveal'>
        <Text textStyle='label-sm' className='storeEyebrow'>Why it’s different</Text>
        <Heading id={titleId} as='h2' textStyle='heading-lg' className='storeDisplay'>{product.tagline ?? product.name}</Heading>
        <ul className='storeHighlights'>
          {product.highlights.map((highlight) => (
            <li key={highlight}>
              <Icon size='xs' aria-hidden><CheckIcon strokeWidth={2.5} /></Icon>
              <Text textStyle='body'>{highlight}</Text>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Section({ value, title, children }: { value: string, title: string, children: ReactNode }) {
  return (
    <AccordionItem value={value} className='storeDetailItem'>
      <AccordionHeader>
        <AccordionTrigger>
          {title}
          <AccordionIcon><ChevronDownIcon /></AccordionIcon>
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionContent>
        <div className='storeDetailBody'>{children}</div>
      </AccordionContent>
    </AccordionItem>
  );
}

export function ProductDetails({ product }: { product: Product }) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className='storeDetails'>
      <div className='storeDetailsAside storeReveal'>
        <Heading id={titleId} as='h2' textStyle='title-lg'>Details</Heading>
        <div className='storeBoxCard'>
          <Text textStyle='label' className='storeBoxTitle'>
            <Icon size='xs' aria-hidden><BoxIcon /></Icon>
            What’s in the box
          </Text>
          <ul className='storeBoxList'>
            {product.inBox.map((item) => <li key={item}><Text textStyle='body-sm'>{item}</Text></li>)}
          </ul>
        </div>
        <div className='storeBoxCard'>
          <Text textStyle='label' className='storeBoxTitle'>
            <Icon size='xs' aria-hidden><PlugZapIcon /></Icon>
            Compatibility
          </Text>
          <Text textStyle='body-sm' className='storeMuted'>{product.compatibility}</Text>
        </div>
      </div>
      <Accordion multiple size='sm' defaultExpanded={['overview', 'specs']} className='storeDetailList'>
        <Section value='overview' title='Overview'>
          <Text textStyle='body' className='storeProse'>
            {product.description ?? 'The maker hasn’t written an overview for this product yet. See the tech specs for dimensions and materials.'}
          </Text>
        </Section>
        <Section value='specs' title='Tech specs'>
          <div className='storeTableWrap'>
            <Table className='storeSpecs'>
              <TableBody>
                {product.specs.map((spec) => (
                  <TableRow key={spec.label}>
                    <TableHeading scope='row'>{spec.label}</TableHeading>
                    <TableData>{spec.value}</TableData>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Section>
        <Section value='shipping' title='Shipping and returns'>
          <Text textStyle='body' className='storeProse'>
            {`Free standard shipping on orders over ${formatWholeMoney(FREE_SHIPPING_FROM)}, express and next-day options at checkout. Return anything within 30 days in its original packaging and we refund the full price, postage included.`}
          </Text>
        </Section>
        <Section value='warranty' title='Warranty'>
          <Text textStyle='body' className='storeProse'>
            Every Halden device has a two-year warranty against defects. Care+ adds accidental damage, a battery service and next-day replacement for another two years.
          </Text>
        </Section>
      </Accordion>
    </section>
  );
}
