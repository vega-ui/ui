import { useId, type ReactNode } from 'react';
import { Heading, Link, Text } from '@vega-ui/react';
import type { Route } from '../context';
import { CATEGORIES, STORE_NAME } from '../data';
import { AppLink } from './AppLink';

const HELP = [
  { label: 'Shipping & delivery', href: 'https://halden.example/help/shipping' },
  { label: 'Returns', href: 'https://halden.example/help/returns' },
  { label: 'Warranty & Care+', href: 'https://halden.example/help/warranty' },
  { label: 'Contact us', href: 'https://halden.example/contact' },
];

function FooterLink({ to, children }: { to: Route, children: ReactNode }) {
  return (
    <li>
      <Link asChild className='storeFooterLink'>
        <AppLink to={to}>{children}</AppLink>
      </Link>
    </li>
  );
}

export function Footer() {
  const titleId = useId();
  const year = new Date().getFullYear();

  return (
    <footer className='storeFooter' aria-labelledby={titleId}>
      <div className='storeFooterInner'>
        <div className='storeFooterBrand'>
          <Heading id={titleId} as='h2' textStyle='label' className='storeBrandName'>{STORE_NAME}</Heading>
          <Text textStyle='caption' className='storeMuted'>Quiet, repairable electronics. Designed in Portland, built to last a decade.</Text>
        </div>
        <nav aria-label='Explore' className='storeFooterColumn'>
          <Text textStyle='caption' className='storeFooterHeading'>Explore</Text>
          <ul>
            <FooterLink to={{ page: 'home' }}>Store home</FooterLink>
            <FooterLink to={{ page: 'shop' }}>Shop all</FooterLink>
            <FooterLink to={{ page: 'shop', category: 'audio' }}>Compare models</FooterLink>
          </ul>
        </nav>
        <nav aria-label='Shop' className='storeFooterColumn'>
          <Text textStyle='caption' className='storeFooterHeading'>Shop</Text>
          <ul>
            {CATEGORIES.map((category) => <FooterLink key={category.id} to={{ page: 'shop', category: category.id }}>{category.name}</FooterLink>)}
          </ul>
        </nav>
        <nav aria-label='Account' className='storeFooterColumn'>
          <Text textStyle='caption' className='storeFooterHeading'>Account</Text>
          <ul>
            <FooterLink to={{ page: 'bag' }}>Bag</FooterLink>
            <FooterLink to={{ page: 'orders' }}>Orders</FooterLink>
            <FooterLink to={{ page: 'wishlist' }}>Saved items</FooterLink>
          </ul>
        </nav>
        <nav aria-label='Help' className='storeFooterColumn'>
          <Text textStyle='caption' className='storeFooterHeading'>Help</Text>
          <ul>
            {HELP.map((item) => (
              <li key={item.label}>
                <Link href={item.href} target='_blank' rel='noreferrer' className='storeFooterLink'>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className='storeFooterBottom'>
        <Text textStyle='caption' className='storeMuted'>{`© ${year} ${STORE_NAME}. A demo store, nothing is for sale.`}</Text>
      </div>
    </footer>
  );
}
