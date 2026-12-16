import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Button,
  Heading,
  Icon,
  Link,
  PageControl,
  PageControlItem,
  SnapScroller,
  SnapScrollerContent,
  Text,
  type SnapScrollerApiRef,
} from '@vega-ui/react';
import {
  CalendarClockIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CreditCardIcon,
  MessageCircleIcon,
  PackageOpenIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TruckIcon,
} from '@vega-ui/icons';
import { useStore } from '../context';
import { CATEGORIES, FINANCING_MONTHS, FREE_SHIPPING_FROM, HERO_PHOTO, STORY_PHOTO, type Product } from '../data';
import { formatWholeMoney, monthlyPrice } from '../format';
import { useRequest } from '../hooks/useRequest';
import { AppLink } from '../parts/AppLink';
import { MoreLink } from '../parts/MoreLink';
import { Newsletter } from '../parts/Newsletter';
import { fromPrice, ProductCard, ProductCardSkeleton } from '../parts/ProductCard';
import { ProductImage } from '../parts/ProductImage';
import { EmptyState, LoadError } from '../parts/StateViews';

function Greeting() {
  const titleId = useId();

  return (
    <section className='storeContainer storeGreeting' aria-labelledby={titleId}>
      <Heading id={titleId} as='h1' textStyle='display' className='storeHeadline storeRise'>
        Store.
        <span className='storeMuted'> The calm way to buy the things you use every day.</span>
      </Heading>
      <div className='storeGreetingHelp storeRise'>
        <Text textStyle='body-sm' className='storeMuted'>Questions before you buy?</Text>
        <Link href='https://halden.example/help/specialist' target='_blank' rel='noreferrer' className='storeMore'>
          Chat with a specialist
          <Icon className='storeDirectional' width='0.5em' height='1em' aria-hidden><ChevronRightIcon viewBox='6 0 12 24' strokeWidth={2.5} /></Icon>
        </Link>
      </div>
    </section>
  );
}

function CategoryRow() {
  return (
    <nav aria-label='Categories' className='storeContainer'>
      <ul className='storeCategoryRow'>
        {CATEGORIES.map((category, index) => (
          <li key={category.id} className='storeRise' style={{ '--store-index': index } as CSSProperties}>
            <AppLink to={{ page: 'shop', category: category.id }} className='storeCategory'>
              <ProductImage photo={category.photo} category={category.id} alt='' className='storeCategoryImage' />
              <Text textStyle='label-sm'>{category.name}</Text>
            </AppLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

interface SectionHeadProps {
  id: string
  title: string
  lead: string
  children?: ReactNode
}

function SectionHead({ id, title, lead, children }: SectionHeadProps) {
  return (
    <div className='storeSectionHead'>
      <Heading id={id} as='h2' textStyle='heading' className='storeHeadline'>
        {title}
        <span className='storeMuted'>{` ${lead}`}</span>
      </Heading>
      {children}
    </div>
  );
}

function RailButtons({ active, count, onShow }: { active: number, count: number, onShow(index: number): void }) {
  return (
    <div className='storeRailActions'>
      <Button square size='sm' variant='secondary' appearance='ghost' aria-label='Previous products' disabled={active === 0} onClick={() => onShow(Math.max(0, active - 1))}>
        <Icon size='xs' className='storeDirectional'><ChevronLeftIcon /></Icon>
      </Button>
      <Button square size='sm' variant='secondary' appearance='ghost' aria-label='Next products' disabled={active >= count - 1} onClick={() => onShow(Math.min(count - 1, active + 1))}>
        <Icon size='xs' className='storeDirectional'><ChevronRightIcon /></Icon>
      </Button>
    </div>
  );
}

function Latest() {
  const titleId = useId();
  const { api } = useStore();
  const request = useRequest('home', api.getHome);
  const scroller = useRef<SnapScrollerApiRef>(null);
  const [active, setActive] = useState(0);
  const data = request.data;
  const products = data ? data.arrivals : [];

  const show = (index: number) => {
    setActive(index);
    scroller.current?.scrollToElementByKey(index);
  };

  let content;
  if (request.status === 'error' && !data) {
    content = <LoadError title='The latest products didn’t load' description='Check your connection and try again.' onRetry={request.retry} />;
  } else if (!data) {
    content = (
      <div className='storeRail' aria-label='Loading the latest products'>
        {[0, 1, 2, 3].map((index) => <div key={index} className='storeRailItem'><ProductCardSkeleton /></div>)}
      </div>
    );
  } else if (products.length === 0) {
    content = (
      <EmptyState icon={<PackageOpenIcon />} title='The first collection is on its way' description='We’re finishing the last tests. Join the list below and we’ll email you on launch day.' />
    );
  } else {
    content = (
      <>
        <SnapScroller apiRef={scroller} tabIndex={0} aria-label='The latest' className='storeRail' onScrollSnapChange={(_, index) => setActive(index)}>
          {products.map((product, index) => (
            <SnapScrollerContent key={product.id} index={index} className='storeRailItem'>
              <ProductCard product={product} index={index} />
            </SnapScrollerContent>
          ))}
        </SnapScroller>
        <PageControl size='sm' active={active} aria-label='The latest, pages' className='storeRailDots' onChangeActive={show}>
          {products.map((product, index) => <PageControlItem key={product.id} index={index} aria-label={product.name} />)}
        </PageControl>
      </>
    );
  }

  return (
    <section aria-labelledby={titleId} className='storeContainer storeSection'>
      <SectionHead id={titleId} title='The latest.' lead='New this season, ready to ship.'>
        {products.length > 1 && <RailButtons active={active} count={products.length} onShow={show} />}
      </SectionHead>
      {content}
    </section>
  );
}

function Feature({ product }: { product?: Product }) {
  const titleId = useId();
  const { navigate } = useStore();
  const monthly = product ? monthlyPrice(product.price) : null;

  return (
    <section aria-labelledby={titleId} className='storeFeature storeBand'>
      <div className='storeFeatureText storeReveal'>
        <Text textStyle='label' className='storeNew'>New</Text>
        <Heading id={titleId} as='h2' textStyle='display' className='storeFeatureTitle'>{product ? product.name : 'Aura Over-Ear'}</Heading>
        <Text textStyle='title' className='storeFeatureLead storeMuted'>Silence, tuned by hand.</Text>
        {product && (
          <>
            <div className='storeFeatureActions'>
              <Button size='md' onClick={() => navigate({ page: 'product', productId: product.id, preview: product, buy: true })}>Buy</Button>
              <MoreLink to={{ page: 'product', productId: product.id, preview: product }}>Learn more</MoreLink>
            </div>
            <Text textStyle='body-sm' className='storeMuted storeAmount'>
              {monthly ? `${fromPrice(product)} or ${monthly} for ${FINANCING_MONTHS} mo.` : fromPrice(product)}
            </Text>
          </>
        )}
      </div>
      <div className='storeFeatureMedia'>
        <ProductImage photo={HERO_PHOTO} category='audio' eager alt='Aura Over-Ear headphones in graphite' className='storeFeatureImage storeParallax' />
      </div>
    </section>
  );
}

const HELP = [
  {
    icon: <MessageCircleIcon />,
    title: 'Talk to a specialist',
    text: 'Chat or call. Someone who uses the products answers within minutes.',
    href: 'https://halden.example/help/specialist',
    link: 'Start a chat',
  },
  {
    icon: <CalendarClockIcon />,
    title: 'Set it up together',
    text: 'Book a free thirty-minute video session for any new device.',
    href: 'https://halden.example/help/setup',
    link: 'Book a session',
  },
  {
    icon: <SparklesIcon />,
    title: 'Find your fit',
    text: 'Not sure which model? Compare every one of them side by side.',
    href: null,
    link: 'Compare models',
  },
];

function Help() {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className='storeContainer storeSection'>
      <SectionHead id={titleId} title='Help, whenever you ask.' lead='Real people who know every product.' />
      <ul className='storeTiles'>
        {HELP.map((item, index) => (
          <li key={item.title} className='storeTile storeReveal' style={{ '--store-index': index } as CSSProperties}>
            <span className='storeTileIcon' aria-hidden><Icon size='sm'>{item.icon}</Icon></span>
            <Heading as='h3' textStyle='title'>{item.title}</Heading>
            <Text textStyle='body-sm' className='storeMuted'>{item.text}</Text>
            {item.href ? (
              <Link href={item.href} target='_blank' rel='noreferrer' className='storeMore'>
                {item.link}
                <Icon className='storeDirectional' width='0.5em' height='1em' aria-hidden><ChevronRightIcon viewBox='6 0 12 24' strokeWidth={2.5} /></Icon>
              </Link>
            ) : (
              <MoreLink to={{ page: 'shop', category: 'audio' }}>{item.link}</MoreLink>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Editorial() {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className='storeEditorial dark'>
      <div className='storeEditorialText storeReveal'>
        <Text textStyle='label' className='storeNew'>Desk setup</Text>
        <Heading id={titleId} as='h2' textStyle='display' className='storeEditorialTitle'>A desk that goes quiet when you do.</Heading>
        <Text textStyle='body' className='storeMuted storeEditorialLead'>
          A glare-free lamp, a keyboard that whispers and one cable to the display.
        </Text>
        <MoreLink to={{ page: 'shop', category: 'desk' }}>Shop the desk</MoreLink>
      </div>
      <div className='storeEditorialMedia'>
        <ProductImage photo={STORY_PHOTO} category='desk' alt='Beam desk lamp' className='storeEditorialImage storeParallax' />
      </div>
    </section>
  );
}

const DIFFERENCE = [
  { icon: <TruckIcon />, title: 'Free delivery', text: `On every order over ${formatWholeMoney(FREE_SHIPPING_FROM)}, usually in two days.` },
  { icon: <RotateCcwIcon />, title: 'Thirty days to decide', text: 'Send it back for free, no questions asked.' },
  { icon: <ShieldCheckIcon />, title: 'Two-year warranty', text: 'Repairs or a replacement, whichever is faster.' },
  { icon: <CreditCardIcon />, title: 'Pay over time', text: `Spread the cost over ${FINANCING_MONTHS} months at 0% APR.` },
];

function Difference() {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className='storeContainer storeSection'>
      <SectionHead id={titleId} title='The Halden difference.' lead='More reasons to shop with us.' />
      <ul className='storeTiles storeTilesFour'>
        {DIFFERENCE.map((item, index) => (
          <li key={item.title} className='storeTile storeReveal' style={{ '--store-index': index } as CSSProperties}>
            <span className='storeTileIcon' aria-hidden><Icon size='sm'>{item.icon}</Icon></span>
            <Heading as='h3' textStyle='title'>{item.title}</Heading>
            <Text textStyle='body-sm' className='storeMuted'>{item.text}</Text>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HomePage() {
  const { api } = useStore();

  return (
    <>
      <Greeting />
      <CategoryRow />
      <Latest />
      <Feature product={api.featured()} />
      <Help />
      <Editorial />
      <Difference />
      <Newsletter />
    </>
  );
}
