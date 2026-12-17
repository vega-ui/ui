import { Fragment, useState, type ReactNode } from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Button,
  Icon,
  createToastQueue,
} from '@vega-ui/react';
import { ChevronRightIcon, MenuIcon } from '@vega-ui/icons';
import { createApi, type PageId, type Scenario } from './data';
import { WorkspaceContext, type Notice } from './lib/context';
import { useCompact } from './lib/useCompact';
import { useHashRoute } from './lib/useHashRoute';
import { NoticeRegion } from './parts/NoticeRegion';
import { MobileNav, Sidebar, pages } from './parts/Navigation';
import { SignIn } from './auth/SignIn';
import { TwoFactor } from './auth/TwoFactor';
import { Onboarding } from './auth/Onboarding';
import { ProfilePage } from './pages/Profile';
import { TeamPage } from './pages/Team';
import { BillingPage } from './pages/Billing';
import { SecurityPage } from './pages/Security';
import { NotificationsPage } from './pages/Notifications';
import { AppearancePage } from './pages/Appearance';
import './workspace.css';

type Stage = 'sign-in' | 'two-factor' | 'onboarding' | 'app';

const pageViews: Record<PageId, ReactNode> = {
  profile: <ProfilePage />,
  team: <TeamPage />,
  billing: <BillingPage />,
  security: <SecurityPage />,
  notifications: <NotificationsPage />,
  appearance: <AppearancePage />,
};

interface TrailProps {
  workspace: string
  page: PageId
  onNavigate(page: PageId): void
}

function Trail({ workspace, page, onNavigate }: TrailProps) {
  const current = pages.find((item) => item.id === page);
  const crumbs = [
    { key: 'workspace', label: workspace },
    { key: 'settings', label: 'Settings' },
  ];

  return (
    <Breadcrumb aria-label='Breadcrumb' size='sm' className='workspaceTrail'>
      <BreadcrumbList>
        {crumbs.map((crumb) => (
          <Fragment key={crumb.key}>
            <BreadcrumbItem className='workspaceTrailParent'>
              <BreadcrumbLink asChild>
                <button type='button' className='workspaceCrumb' onClick={() => onNavigate('profile')}>{crumb.label}</button>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className='workspaceTrailParent'>
              <Icon className='workspaceDirectional' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
            </BreadcrumbSeparator>
          </Fragment>
        ))}
        <BreadcrumbItem>
          <BreadcrumbLink current asChild>
            <span>{current?.label}</span>
          </BreadcrumbLink>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function WorkspaceApp({ scenario, root }: { scenario: Scenario, root: HTMLElement | null }) {
  const [api] = useState(() => createApi(scenario));
  const [queue] = useState(() => createToastQueue<Notice>());
  const [stage, setStage] = useState<Stage>(scenario === 'empty' ? 'sign-in' : 'app');
  const initialPage: PageId = scenario === 'empty' ? 'team' : 'profile';
  const [page, setPage] = useState<PageId>(initialPage);
  const [navOpen, setNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const compact = useCompact(root);

  useHashRoute(page, (path) => {
    const next = pages.find((item) => item.id === path)?.id ?? initialPage;
    setPage(next);
    return next;
  });

  const notify = (notice: Notice) => {
    queue.add(notice, { timeout: notice.tone === 'error' ? 8000 : 4000 });
  };

  const navigate = (next: PageId) => {
    setStage('app');
    setPage(next);
  };

  const signOut = () => {
    setNavOpen(false);
    setStage('sign-in');
  };

  const verified = () => {
    if (api.onboarded) {
      setStage('app');
      return;
    }
    setStage('onboarding');
  };

  const renderStage = () => {
    if (stage === 'sign-in') return <SignIn onSignedIn={() => setStage('two-factor')} />;
    if (stage === 'two-factor') return <TwoFactor email={api.account.email} onVerified={verified} onBack={() => setStage('sign-in')} />;
    if (stage === 'onboarding') return <Onboarding email={api.account.email} onDone={() => navigate('team')} />;

    return (
      <div className='workspaceShell' data-sidebar={collapsed ? 'collapsed' : 'expanded'}>
        <Sidebar account={api.account} page={page} collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} onNavigate={navigate} onSignOut={signOut} />
        <div className='workspaceMain'>
          <div className='workspaceTopbar'>
            <Button square size='sm' variant='secondary' appearance='ghost' aria-label='Open navigation' className='workspaceMenuButton' onClick={() => setNavOpen(true)}>
              <Icon size='sm'><MenuIcon /></Icon>
            </Button>
            <Trail workspace={api.account.workspace} page={page} onNavigate={navigate} />
          </div>
          <main className='workspaceScroll' key={page}>
            <div className='workspacePage'>{pageViews[page]}</div>
          </main>
        </div>
        <MobileNav account={api.account} page={page} onNavigate={navigate} onSignOut={signOut} open={navOpen} onChangeOpen={setNavOpen} container={root} />
      </div>
    );
  };

  return (
    <WorkspaceContext.Provider value={{ api, root, compact, notify, navigate }}>
      {renderStage()}
      <NoticeRegion queue={queue} container={root} />
    </WorkspaceContext.Provider>
  );
}

export default function WorkspaceTemplate({ scenario = 'default' }: { scenario?: Scenario }) {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);

  return (
    <div ref={setRoot} className='workspace'>
      <WorkspaceApp key={scenario} scenario={scenario} root={root} />
    </div>
  );
}
