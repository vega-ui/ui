import { useState, type KeyboardEvent, type MouseEvent } from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Button,
  Icon,
  Text,
} from '@vega-ui/react';
import { ChevronRightIcon, SearchIcon } from '@vega-ui/icons';
import { createApi, type PageId, type Scenario } from './data';
import { shortDate } from './format';
import { CommandPalette, SearchHint } from './parts/CommandPalette';
import { NoticeRegion, createNotices } from './parts/notices';
import { Sidebar, navigation } from './parts/Sidebar';
import { useHashRoute } from './parts/useHashRoute';
import { useLayout } from './parts/useLayout';
import { AccountsPage } from './pages/AccountsPage';
import { DashboardPage } from './pages/DashboardPage';
import { OrdersPage } from './pages/OrdersPage';
import { ReportsPage } from './pages/ReportsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import type { Intent, PageProps } from './pages/types';
import './data-console.css';

interface Visit {
  page: PageId
  intent: Intent
  orderId: string | null
  count: number
}

const SIDEBAR_KEY = 'data-console-sidebar';

const readSidebar = () => {
  try {
    const stored = typeof window === 'undefined' ? null : window.localStorage.getItem(SIDEBAR_KEY);
    return stored === null ? null : stored === 'collapsed';
  } catch {
    return null;
  }
};

const getClosedThrough = (scenario: Scenario) => {
  if (scenario === 'empty') return null;

  const today = new Date();
  return shortDate.format(new Date(today.getFullYear(), today.getMonth(), 0));
};

function Page({ page, ...props }: PageProps & { page: PageId }) {
  if (page === 'transactions') return <TransactionsPage {...props} />;
  if (page === 'orders') return <OrdersPage {...props} />;
  if (page === 'accounts') return <AccountsPage {...props} />;
  if (page === 'reports') return <ReportsPage {...props} />;
  return <DashboardPage {...props} />;
}

function DataConsole({ scenario }: { scenario: Scenario }) {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const layout = useLayout(root);
  const [api] = useState(() => createApi(scenario));
  const [notices] = useState(createNotices);
  const [visit, setVisit] = useState<Visit>({ page: 'dashboard', intent: null, orderId: null, count: 0 });
  const [searching, setSearching] = useState(false);
  const [sidebarChoice, setSidebarChoice] = useState(readSidebar);
  const collapsed = sidebarChoice ?? layout === 'tablet';
  const current = navigation.find((item) => item.id === visit.page) ?? navigation[0];

  const navigate = (page: PageId, intent: Intent = null) => {
    setVisit({ page, intent, orderId: null, count: visit.count + 1 });
  };

  const restore = (path: string) => {
    const [pageId, orderId = null] = path.split('/');
    const page = navigation.find((item) => item.id === pageId)?.id ?? 'dashboard';
    const nextOrderId = page === 'orders' ? orderId : null;

    if (page === visit.page) {
      setVisit({ ...visit, orderId: nextOrderId });
    } else {
      setVisit({ page, intent: null, orderId: nextOrderId, count: visit.count + 1 });
    }

    return nextOrderId === null ? page : `${page}/${nextOrderId}`;
  };

  useHashRoute(visit.orderId === null ? visit.page : `${visit.page}/${visit.orderId}`, restore);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const command = event.metaKey || event.ctrlKey;

    if (command && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      setSearching(true);
      return;
    }

    if (!event.altKey || command) return;

    const item = navigation.find((entry) => event.code === `Digit${entry.digit}`);
    if (item === undefined) return;

    event.preventDefault();
    navigate(item.id);
  };

  const toggleSidebar = () => {
    setSidebarChoice(!collapsed);
    try {
      window.localStorage.setItem(SIDEBAR_KEY, collapsed ? 'expanded' : 'collapsed');
    } catch {
      return;
    }
  };

  const goHome = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate('dashboard');
  };

  return (
    <div ref={setRoot} className='dataConsole' onKeyDown={onKeyDown}>
      <div className='dataConsoleShell' data-sidebar={collapsed ? 'collapsed' : 'expanded'}>
        <Sidebar
          page={visit.page}
          layout={layout}
          collapsed={collapsed}
          counts={api.counts}
          closedThrough={getClosedThrough(scenario)}
          onToggle={toggleSidebar}
          onNavigate={navigate}
        />
        <div className='dataConsoleFrame'>
          <header className='dataConsoleHeader'>
            <Breadcrumb aria-label='Breadcrumb' size='sm' className='dataConsoleBreadcrumb'>
              <BreadcrumbList>
                <BreadcrumbItem className='dataConsoleBreadcrumbRoot'>
                  <BreadcrumbLink href='#dashboard' onClick={goHome}>Arcfield Trading</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className='dataConsoleBreadcrumbRoot'>
                  <Icon width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' className='dataConsoleDirectional' /></Icon>
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbLink current>{current.label}</BreadcrumbLink>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <Button size='sm' variant='secondary' appearance='ghost' className='dataConsoleSearch' aria-keyshortcuts='Meta+K Control+K' onClick={() => setSearching(true)}>
              <Icon size='sm'><SearchIcon /></Icon>
              <Text textStyle='body-sm' className='dataConsoleSearchLabel'>Search</Text>
              <SearchHint />
            </Button>
          </header>
          <main className='dataConsoleMain' aria-label={current.label}>
            <Page
              key={visit.count}
              page={visit.page}
              api={api}
              layout={layout}
              notices={notices}
              container={root}
              intent={visit.intent}
              orderId={visit.orderId}
              onNavigate={navigate}
              onChangeOrder={(orderId) => setVisit({ ...visit, orderId })}
            />
          </main>
        </div>
      </div>
      <CommandPalette container={root} compact={layout === 'mobile'} open={searching} onChangeOpen={setSearching} onRun={navigate} />
      <NoticeRegion queue={notices} container={root} />
    </div>
  );
}

export default function DataConsoleTemplate({ scenario = 'default' }: { scenario?: Scenario }) {
  return <DataConsole key={scenario} scenario={scenario} />;
}
