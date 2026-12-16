import type { ReactNode } from 'react';
import { Icon, Text } from '@vega-ui/react';
import { HeartIcon, HouseIcon, LayoutGridIcon, PackageIcon } from '@vega-ui/icons';
import { useStore, type Route } from '../context';
import { AppLink } from './AppLink';

interface TabProps {
  to: Route
  label: string
  icon: ReactNode
  current: boolean
}

function Tab({ to, label, icon, current }: TabProps) {
  return (
    <AppLink to={to} className='storeTab' aria-current={current ? 'page' : undefined}>
      <Icon size='sm'>{icon}</Icon>
      <Text textStyle='caption'>{label}</Text>
    </AppLink>
  );
}

export function TabBar() {
  const { route } = useStore();

  return (
    <nav aria-label='Main' className='storeTabBar'>
      <Tab to={{ page: 'home' }} label='Home' icon={<HouseIcon />} current={route.page === 'home'} />
      <Tab to={{ page: 'shop' }} label='Shop' icon={<LayoutGridIcon />} current={route.page === 'shop' || route.page === 'search' || route.page === 'product'} />
      <Tab to={{ page: 'wishlist' }} label='Saved' icon={<HeartIcon />} current={route.page === 'wishlist'} />
      <Tab to={{ page: 'orders' }} label='Orders' icon={<PackageIcon />} current={route.page === 'orders' || route.page === 'order'} />
    </nav>
  );
}
