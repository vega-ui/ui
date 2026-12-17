import { useRef, useState, type KeyboardEvent } from 'react';
import type { AiData } from './ai';
import type { Distribution } from './cdn';
import { createAiApi } from './ai';
import { createCdnApi } from './cdn';
import { createApi, type Scenario } from './data';
import { ConsoleContext, type CreateKind, type Notice, type Route, type Scope } from './lib/context';
import { ScopeContext } from './lib/scope';
import { LiveProvider } from './lib/store';
import { useHashRoute } from './lib/useHashRoute';
import { useLayout } from './lib/useLayout';
import { useLoader } from './lib/useResource';
import { CommandPalette, ShortcutsDialog } from './parts/CommandPalette';
import { MobileNavigation, Sidebar, navigation } from './parts/Navigation';
import { NoticeRegion, createNotices } from './parts/notices';
import { TopBar } from './parts/TopBar';
import { ActivityPage } from './pages/ActivityPage';
import { CreateDistributionDialog } from './pages/cdn/CreateDistribution';
import { NewClusterPage } from './pages/create/NewClusterPage';
import { NewServicePage } from './pages/create/NewServicePage';
import { DeployModelSheet } from './pages/ai/DeployModelSheet';
import { FineTuneSheet } from './pages/ai/FineTuneSheet';
import { LaunchSheet } from './pages/ai/LaunchSheet';
import { BillingPage } from './pages/BillingPage';
import { IncidentPage } from './pages/IncidentPage';
import { OverviewPage } from './pages/OverviewPage';
import { ServicePage } from './pages/ServicePage';
import { ServicesPage } from './pages/ServicesPage';
import { SettingsPage } from './pages/SettingsPage';
import './cloud-console.css';

const SIDEBAR_KEY = 'cloud-console-sidebar';

const readSidebar = () => {
  try {
    const stored = typeof window === 'undefined' ? null : window.localStorage.getItem(SIDEBAR_KEY);
    return stored === null ? null : stored === 'collapsed';
  } catch {
    return null;
  }
};

const typingTargets = ['INPUT', 'TEXTAREA', 'SELECT'];

const isTyping = (target: EventTarget) => {
  if (!(target instanceof HTMLElement)) return false;
  return typingTargets.includes(target.tagName) || target.isContentEditable;
};

function Page({ route, onChangeTab }: { route: Route, onChangeTab(tab: string): void }) {
  if (route.page === 'services') return <ServicesPage route={route} />;
  if (route.page === 'new-service') return <NewServicePage />;
  if (route.page === 'new-cluster') return <NewClusterPage />;
  if (route.page === 'service' && route.serviceId) return <ServicePage serviceId={route.serviceId} tab={route.tab} onChangeTab={onChangeTab} />;
  if (route.page === 'activity') return <ActivityPage />;
  if (route.page === 'incident' && route.incidentId) return <IncidentPage incidentId={route.incidentId} />;
  if (route.page === 'billing') return <BillingPage />;
  if (route.page === 'settings') return <SettingsPage tab={route.tab} intent={route.intent} onChangeTab={onChangeTab} />;
  return <OverviewPage />;
}

function CloudConsole({ scenario }: { scenario: Scenario }) {
  const { root, setRoot, layout, wide } = useLayout();
  const [sidebarChoice, setSidebarChoice] = useState(readSidebar);
  const collapsed = sidebarChoice ?? !wide;
  const [api] = useState(() => createApi(scenario));
  const [cdn] = useState(() => createCdnApi(scenario));
  const [ai] = useState(() => createAiApi(scenario));
  const [notices] = useState(createNotices);
  const { visit, navigate, goBack, changeTab } = useHashRoute();
  const [scope, setScope] = useState<Scope>('all');
  const [searching, setSearching] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [creating, setCreating] = useState<{ kind: CreateKind, round: number, open: boolean } | null>(null);
  const aiData = useLoader(() => ai.load(), 'ai');
  const distributions = useLoader(() => cdn.loadDistributions(), 'cdn');
  const leaderRef = useRef(0);

  const create = (kind: CreateKind) => {
    if (kind === 'cluster') {
      navigate({ page: 'new-cluster' });
      return;
    }
    setCreating({ kind, round: (creating?.round ?? 0) + 1, open: true });
  };

  const createdAi = (data: AiData) => aiData.update(data);

  const createdDistribution = (distribution: Distribution) => {
    const list = distributions.state.status === 'ready' ? distributions.state.data : [];
    distributions.update([distribution, ...list.filter((item) => item.id !== distribution.id)]);
    navigate({ page: 'services', filter: 'cdn', serviceId: distribution.id });
  };

  const sheetKey = creating?.round ?? 0;

  const sheetProps = (kind: CreateKind) => ({
    open: creating?.kind === kind && creating.open,
    onChangeOpen: (open: boolean) => setCreating({ kind, round: creating?.round ?? 0, open }),
  });

  const toggleSidebar = () => {
    setSidebarChoice(!collapsed);
    try {
      window.localStorage.setItem(SIDEBAR_KEY, collapsed ? 'expanded' : 'collapsed');
    } catch {
      return;
    }
  };

  const notify = (notice: Notice) => {
    notices.add(notice, { timeout: notice.tone === 'error' ? 8000 : 4000 });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const command = event.metaKey || event.ctrlKey;

    if (command && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      setSearching(true);
      return;
    }

    if (command || event.altKey || event.defaultPrevented || isTyping(event.target)) return;

    if (event.key === '?') {
      event.preventDefault();
      setShortcutsOpen(true);
      return;
    }

    if (event.key.toLowerCase() === 'g') {
      leaderRef.current = event.timeStamp;
      return;
    }

    if (event.timeStamp - leaderRef.current > 1200) return;

    const item = navigation.find((entry) => entry.key === event.key.toLowerCase());
    leaderRef.current = 0;
    if (item === undefined) return;

    event.preventDefault();
    navigate({ page: item.id });
  };

  return (
    <ConsoleContext.Provider value={{ api, cdn, ai, layout, root, notify, navigate, goBack, create, aiData, distributions }}>
      <ScopeContext.Provider value={{ scope, setScope }}>
        <LiveProvider api={api}>
          <div ref={setRoot} className='cloudConsole' onKeyDown={onKeyDown}>
            <div className='cloudConsoleShell' data-sidebar={collapsed ? 'collapsed' : 'expanded'}>
              {layout !== 'mobile' && <Sidebar page={visit.route.page} collapsed={collapsed} onToggle={toggleSidebar} />}
              <div className='cloudConsoleFrame'>
                <TopBar route={visit.route} onSearch={() => setSearching(true)} onShortcuts={() => setShortcutsOpen(true)} />
                <main className='cloudConsoleMain' key={visit.count}>
                  <Page route={visit.route} onChangeTab={changeTab} />
                </main>
              </div>
            </div>
            {layout === 'mobile' && <MobileNavigation page={visit.route.page} />}
            <CommandPalette open={searching} onChangeOpen={setSearching} />
            {creating?.kind === 'distribution' && <CreateDistributionDialog key={sheetKey} {...sheetProps('distribution')} onCreated={createdDistribution} />}
            {creating?.kind === 'gpu' && <LaunchSheet key={sheetKey} {...sheetProps('gpu')} onLaunched={createdAi} />}
            {creating?.kind === 'model' && <DeployModelSheet key={sheetKey} {...sheetProps('model')} onDeployed={createdAi} />}
            {creating?.kind === 'fine-tune' && <FineTuneSheet key={sheetKey} {...sheetProps('fine-tune')} onCreated={createdAi} />}
            <ShortcutsDialog open={shortcutsOpen} onChangeOpen={setShortcutsOpen} />
            <NoticeRegion queue={notices} />
          </div>
        </LiveProvider>
      </ScopeContext.Provider>
    </ConsoleContext.Provider>
  );
}

export default function CloudConsoleTemplate({ scenario = 'default' }: { scenario?: Scenario }) {
  return <CloudConsole key={scenario} scenario={scenario} />;
}
