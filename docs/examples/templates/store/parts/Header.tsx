import { Badge, Button, Icon, Kbd, Text } from '@vega-ui/react';
import { HeartIcon, PackageIcon, SearchIcon, ShoppingBagIcon } from '@vega-ui/icons';
import { useStore } from '../context';
import { CATEGORIES, STORE_NAME, type CategoryId } from '../data';
import { cartCount, formatBadgeCount, pluralize } from '../format';
import { AppLink } from './AppLink';

const NAV: CategoryId[] = ['audio', 'desk', 'computing', 'cameras', 'wearables'];

export function Header({ cartBump }: { cartBump: number }) {
  const { route, lines, favourites, openSearch } = useStore();
  const count = cartCount(lines);
  const allActive = route.page === 'shop' && !route.category;

  const isActive = (category: CategoryId) => route.page === 'shop' && route.category === category;

  return (
    <header className='storeHeader'>
      <div className='storeHeaderInner'>
        <AppLink to={{ page: 'home' }} className='storeBrand' aria-label={`${STORE_NAME}, home`}>
          <span className='storeBrandMark' aria-hidden />
          <Text textStyle='label-lg' className='storeBrandName'>{STORE_NAME}</Text>
        </AppLink>
        <nav aria-label='Categories' className='storeNav'>
          <Button asChild size='sm' variant='secondary' appearance='transparent' className='storeNavLink'>
            <AppLink to={{ page: 'shop' }} aria-current={allActive ? 'page' : undefined}>Shop all</AppLink>
          </Button>
          {NAV.map((id) => (
            <Button key={id} asChild size='sm' variant='secondary' appearance='transparent' className='storeNavLink storeNavCategory'>
              <AppLink to={{ page: 'shop', category: id }} aria-current={isActive(id) ? 'page' : undefined}>
                {CATEGORIES.find((category) => category.id === id)?.name}
              </AppLink>
            </Button>
          ))}
        </nav>
        <div className='storeHeaderActions'>
          <Button size='sm' variant='secondary' appearance='ghost' className='storeSearchButton' aria-label='Search' aria-keyshortcuts='Meta+K' onClick={openSearch}>
            <Icon size='xs'><SearchIcon /></Icon>
            <span className='storeSearchButtonLabel'>Search</span>
            <Kbd textStyle='caption' dir='ltr' className='storeSearchKbd' aria-hidden>⌘K</Kbd>
          </Button>
          <Button
            asChild
            square
            size='sm'
            variant='secondary'
            appearance='transparent'
            className='storeIconLink storeHideMobile'
          >
            <AppLink to={{ page: 'wishlist' }} aria-label={`Saved, ${pluralize(favourites.length, 'item', 'items')}`} aria-current={route.page === 'wishlist' ? 'page' : undefined}>
              <Icon size='sm'><HeartIcon /></Icon>
            </AppLink>
          </Button>
          <Button
            asChild
            square
            size='sm'
            variant='secondary'
            appearance='transparent'
            className='storeIconLink storeHideMobile'
          >
            <AppLink to={{ page: 'orders' }} aria-label='Orders' aria-current={route.page === 'orders' || route.page === 'order' ? 'page' : undefined}>
              <Icon size='sm'><PackageIcon /></Icon>
            </AppLink>
          </Button>
          <Button asChild square size='sm' variant='secondary' appearance='transparent' className='storeCartButton'>
            <AppLink to={{ page: 'bag' }} aria-label={`Bag, ${pluralize(count, 'item', 'items')}`} aria-current={route.page === 'bag' ? 'page' : undefined}>
              <Icon size='sm'><ShoppingBagIcon /></Icon>
              {count > 0 && (
                <Badge key={cartBump} variant='info' appearance='fill' className='storeCartBadge' data-bump={cartBump > 0 ? '' : undefined} aria-hidden>
                  <span dir='ltr'>{formatBadgeCount(count)}</span>
                </Badge>
              )}
            </AppLink>
          </Button>
        </div>
      </div>
    </header>
  );
}
