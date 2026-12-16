import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createToastQueue } from '@vega-ui/react';
import { StoreContext, type AddToCartInput, type Route, type StoreContextValue } from './context';
import { createApi, type CartLine, type Promo, type Scenario } from './data';
import { lineDetail } from './format';
import { useCompact } from './hooks/useCompact';
import { useHashRoute } from './hooks/useHashRoute';
import { useRequest } from './hooks/useRequest';
import { BagPage } from './pages/BagPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { HomePage } from './pages/HomePage';
import { OrderPage } from './pages/OrderPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductPage } from './pages/ProductPage';
import { SearchPage } from './pages/SearchPage';
import { ShopPage } from './pages/ShopPage';
import { WishlistPage } from './pages/WishlistPage';
import { CartToastRegion, type CartNotice } from './parts/CartToast';
import { Footer } from './parts/Footer';
import { Header } from './parts/Header';
import { SearchDialog } from './parts/SearchDialog';
import { TabBar } from './parts/TabBar';
import './store.css';

function Page({ route }: { route: Route }) {
  if (route.page === 'home') return <HomePage />;
  if (route.page === 'shop') return <ShopPage category={route.category} />;
  if (route.page === 'search') return <SearchPage text={route.text} />;
  if (route.page === 'product') return <ProductPage productId={route.productId} preview={route.preview} buy={route.buy} />;
  if (route.page === 'bag') return <BagPage />;
  if (route.page === 'checkout') return <CheckoutPage step={route.step} />;
  if (route.page === 'confirmation') return <ConfirmationPage orderId={route.orderId} />;
  if (route.page === 'orders') return <OrdersPage />;
  if (route.page === 'order') return <OrderPage key={route.orderId} orderId={route.orderId} />;
  return <WishlistPage />;
}

const MORPH_NAME = 'store-product-media';

const canMorph = () => {
  if (typeof document.startViewTransition !== 'function') return false;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

const removeQuantity = (current: CartLine[], lineId: string, quantity: number) => {
  const result: CartLine[] = [];
  for (const line of current) {
    if (line.id !== lineId) {
      result.push(line);
      continue;
    }
    if (line.quantity > quantity) result.push({ ...line, quantity: line.quantity - quantity });
  }
  return result;
};

function StoreApp({ scenario }: { scenario: Scenario }) {
  const [api] = useState(() => createApi(scenario));
  const [toasts] = useState(() => createToastQueue<CartNotice>());
  const scrollRef = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const compact = useCompact(root);
  const morphDone = useRef<(() => void) | null>(null);
  const { hash, route, navigate: pushRoute, rememberScroll } = useHashRoute(scrollRef);
  const [searchOpen, setSearchOpen] = useState(false);
  const [promo, setPromo] = useState<Promo | null>(null);
  const [cartBump, setCartBump] = useState(0);
  const cartRequest = useRequest('cart', api.getCart);
  const [editedLines, setEditedLines] = useState<CartLine[] | null>(null);
  const lines = editedLines ?? cartRequest.data ?? [];
  const wishlistRequest = useRequest('wishlist', api.getWishlist);
  const [editedFavourites, setEditedFavourites] = useState<string[] | null>(null);
  const favourites = editedFavourites ?? wishlistRequest.data ?? [];

  useEffect(() => () => {
    for (const toast of toasts.toasts) toasts.close(toast.key);
  }, [toasts]);

  useLayoutEffect(() => {
    morphDone.current?.();
    morphDone.current = null;
  }, [hash]);

  const go = (next: Route) => {
    setSearchOpen(false);
    pushRoute(next);
  };

  const navigate = (next: Route, morphFrom?: HTMLElement | null) => {
    if (!morphFrom || route.page === 'product' || !canMorph()) {
      go(next);
      return;
    }
    morphFrom.style.viewTransitionName = MORPH_NAME;
    document.startViewTransition(() => new Promise<void>((resolve) => {
      morphFrom.style.viewTransitionName = '';
      morphDone.current = resolve;
      go(next);
    }));
  };

  const addToCart = ({ product, color, option, care, quantity }: AddToCartInput) => {
    const existing = lines.find((line) => line.product.id === product.id && line.color.value === color.value && line.option.value === option.value && line.care === care);
    const lineId = existing ? existing.id : `c-${product.id}-${color.name}-${option.value}-${care ? 'care' : 'plain'}`;
    const next = existing
      ? lines.map((line) => (line.id === existing.id ? { ...line, quantity: line.quantity + quantity } : line))
      : [...lines, { id: lineId, product, color, option, care, quantity }];

    setEditedLines(next);
    setCartBump((current) => current + 1);
    toasts.add(
      {
        product,
        photo: color.photos[0],
        detail: `${product.name} · ${lineDetail(color.name, option.label, care)}`,
        undo: () => setEditedLines((current) => removeQuantity(current ?? [], lineId, quantity)),
        view: () => go({ page: 'bag' }),
      },
      { timeout: 6000 },
    );
  };

  const toggleFavourite = (productId: string) => {
    if (favourites.includes(productId)) {
      setEditedFavourites(favourites.filter((item) => item !== productId));
      return;
    }
    setEditedFavourites([productId, ...favourites]);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key.toLowerCase() !== 'k') return;
    if (!event.metaKey && !event.ctrlKey) return;
    event.preventDefault();
    setSearchOpen(true);
  };

  const value: StoreContextValue = {
    api,
    scenario,
    route,
    navigate,
    lines,
    linesStatus: editedLines ? 'ready' : cartRequest.status,
    retryLines: cartRequest.retry,
    changeLines: setEditedLines,
    addToCart,
    promo,
    changePromo: setPromo,
    openSearch: () => setSearchOpen(true),
    favourites,
    favouritesStatus: editedFavourites ? 'ready' : wishlistRequest.status,
    retryFavourites: wishlistRequest.retry,
    toggleFavourite,
    container: root,
    compact,
  };

  const focused = route.page === 'checkout' || route.page === 'product';

  return (
    <StoreContext.Provider value={value}>
      <div ref={setRoot} className='store' data-page={route.page} data-focused={focused ? '' : undefined} onKeyDown={handleKeyDown}>
        <div ref={scrollRef} className='storeScroll' onScroll={rememberScroll}>
          <Header cartBump={cartBump} />
          <main key={route.page === 'checkout' ? route.page : hash} className='storeMain'>
            <Page route={route} />
          </main>
          <Footer />
        </div>
        <TabBar />
        <SearchDialog open={searchOpen} onChangeOpen={setSearchOpen} />
        <CartToastRegion queue={toasts} />
      </div>
    </StoreContext.Provider>
  );
}

export default function StoreTemplate({ scenario = 'default' }: { scenario?: Scenario }) {
  return <StoreApp key={scenario} scenario={scenario} />;
}
