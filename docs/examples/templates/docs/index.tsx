import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Sheet, SheetContent, ToastRegion, createToastQueue } from '@vega-ui/react';
import {
  ancestorsOf,
  createApi,
  createBlock,
  createId,
  descendantsOf,
  pageTitle,
  type PageDoc,
  type PageMeta,
  type Scenario,
  type WorkspaceData,
} from './data';
import { Sidebar } from './parts/Sidebar';
import { QuickFind } from './parts/QuickFind';
import { NoticeToast } from './parts/NoticeToast';
import { useCompact } from './parts/useCompact';
import { useHashRoute } from './parts/useHashRoute';
import { PageScreen } from './pages/PageScreen';
import type { Notice, PageActions } from './parts/types';
import './docs.css';

type Load = 'loading' | 'error' | 'ready';

const SIDEBAR_MIN_WIDTH = 720;

export default function DocsTemplate({ scenario = 'default' }: { scenario?: Scenario }) {
  return <DocsApp key={scenario} scenario={scenario} />;
}

const emptyDoc = (id: string, meId: string): PageDoc => ({
  id,
  status: 'draft',
  ownerId: meId,
  due: '',
  tags: [],
  editedAt: Date.now(),
  editedBy: meId,
  viewers: [],
  blocks: [createBlock('paragraph')],
  threads: [],
});

function DocsApp({ scenario }: { scenario: Scenario }) {
  const [api] = useState(() => createApi(scenario));
  const [toasts] = useState(() => createToastQueue<Notice>());
  const [cache] = useState(() => new Map<string, PageDoc>());
  const [load, setLoad] = useState<Load>('loading');
  const [attempt, setAttempt] = useState(0);
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);
  const [workspaceId, setWorkspaceId] = useState('');
  const [pages, setPages] = useState<PageMeta[]>([]);
  const [currentId, setCurrentId] = useState(api.startPageId);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [findOpen, setFindOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const sidebarToggled = useRef(false);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const compact = useCompact(root);

  useEffect(() => {
    if (!sidebarToggled.current) return;
    sidebarToggled.current = false;
    root?.querySelector<HTMLElement>(sidebarCollapsed ? '.docsNavButton' : '.docsSidebarToggle')?.focus();
  }, [root, sidebarCollapsed]);

  useEffect(() => {
    let active = true;

    api.loadWorkspace(attempt).then(
      (data) => {
        if (!active) return;
        setWorkspace(data);
        setWorkspaceId(data.workspaces[0].id);
        setPages(data.pages);
        setRecent(data.recent);
        setExpanded(ancestorsOf(data.pages, data.startPageId).map((item) => item.id));
        setLoad('ready');
      },
      () => {
        if (active) setLoad('error');
      },
    );

    return () => {
      active = false;
    };
  }, [api, attempt]);

  useEffect(() => () => {
    for (const toast of toasts.toasts) toasts.close(toast.key);
  }, [toasts]);

  const notify = (notice: Notice) => {
    toasts.add(notice, { timeout: notice.action ? 6000 : 3000 });
  };

  const changeSidebar = (collapsed: boolean) => {
    sidebarToggled.current = true;
    setSidebarCollapsed(collapsed);
  };

  const showNav = () => {
    if (root !== null && root.clientWidth >= SIDEBAR_MIN_WIDTH) {
      changeSidebar(false);
      return;
    }
    setNavOpen(true);
  };

  const retry = () => {
    setLoad('loading');
    setAttempt((current) => current + 1);
  };

  const meId = workspace?.meId ?? '';

  const open = (id: string) => {
    setCurrentId(id);
    setNavOpen(false);
    setRecent((current) => [id, ...current.filter((item) => item !== id)].slice(0, 8));
    const path = ancestorsOf(pages, id).slice(0, -1).map((item) => item.id);
    setExpanded((current) => [...current, ...path.filter((item) => !current.includes(item))]);
  };

  useHashRoute(load === 'ready' ? currentId : null, (path) => {
    const known = pages.some((item) => item.id === path && item.trashedAt === null);
    const target = known ? path : api.startPageId;
    if (target !== currentId) open(target);
    return target;
  });

  const patchPage = (id: string, patch: Partial<PageMeta>) => {
    setPages((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const firstAlive = (excluded: Set<string>) => pages.find((item) => item.trashedAt === null && item.parentId === null && !excluded.has(item.id));

  const actions: PageActions = {
    open,
    add: (parentId) => {
      const id = createId();
      cache.set(id, emptyDoc(id, meId));
      setPages((current) => [...current, { id, title: '', icon: 'doc', parentId, favorite: false, trashedAt: null }]);
      if (parentId !== null) setExpanded((current) => (current.includes(parentId) ? current : [...current, parentId]));
      setCurrentId(id);
      setNavOpen(false);
    },
    rename: (id, title) => patchPage(id, { title }),
    duplicate: (id) => {
      const source = pages.find((item) => item.id === id);
      if (!source) return;
      const copyId = createId();
      const cached = cache.get(id);
      if (cached) cache.set(copyId, structuredClone({ ...cached, id: copyId, threads: [] }));
      api.copyPage(id, copyId);
      const copy = { ...source, id: copyId, title: `${pageTitle(source)} (copy)`, favorite: false };
      setPages((current) => {
        const index = current.findIndex((item) => item.id === id);

        return [...current.slice(0, index + 1), copy, ...current.slice(index + 1)];
      });
      notify({ text: `Duplicated “${pageTitle(source)}”`, actionLabel: 'Open', action: () => open(copyId) });
    },
    move: (id, parentId) => {
      patchPage(id, { parentId });
      if (parentId !== null) setExpanded((current) => (current.includes(parentId) ? current : [...current, parentId]));
      const target = pages.find((item) => item.id === parentId);
      notify({ text: `Moved to ${target ? pageTitle(target) : 'the top level'}` });
    },
    trash: (id) => {
      const source = pages.find((item) => item.id === id);
      if (!source) return;
      patchPage(id, { trashedAt: Date.now() });
      const removed = descendantsOf(pages, id);
      if (removed.has(currentId)) {
        const fallback = source.parentId ?? firstAlive(removed)?.id;
        if (fallback) setCurrentId(fallback);
      }
      notify({ text: `Moved “${pageTitle(source)}” to trash`, actionLabel: 'Undo', action: () => patchPage(id, { trashedAt: null }) });
    },
    restore: (id) => {
      setPages((current) => current.map((item) => {
        if (item.id !== id) return item;
        const parent = current.find((other) => other.id === item.parentId);
        const parentAlive = parent !== undefined && parent.trashedAt === null;

        return { ...item, trashedAt: null, parentId: parentAlive ? item.parentId : null };
      }));
      notify({ text: 'Page restored', actionLabel: 'Open', action: () => open(id) });
    },
    destroy: (id) => {
      const removed = descendantsOf(pages, id);
      setPages((current) => current.filter((item) => !removed.has(item.id)));
      removed.forEach((item) => cache.delete(item));
    },
    toggleFavorite: (id) => {
      const source = pages.find((item) => item.id === id);
      if (!source) return;
      patchPage(id, { favorite: !source.favorite });
      if (!source.favorite) return;
      notify({ text: `Removed “${pageTitle(source)}” from favorites`, actionLabel: 'Undo', action: () => patchPage(id, { favorite: true }) });
    },
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const command = event.metaKey || event.ctrlKey;
    if (!command || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key !== 'k' && key !== 'p') return;
    event.preventDefault();
    setFindOpen(true);
  };

  const sidebar = (inSheet: boolean) => (
    <Sidebar
      load={load}
      data={workspace}
      pages={pages}
      currentId={currentId}
      expanded={expanded}
      onChangeExpanded={setExpanded}
      actions={actions}
      container={root}
      compact={compact}
      workspaceId={workspaceId}
      onChangeWorkspace={setWorkspaceId}
      onOpenFind={() => {
        setNavOpen(false);
        setFindOpen(true);
      }}
      onRetry={retry}
      onClose={inSheet ? () => setNavOpen(false) : undefined}
      onCollapse={inSheet ? undefined : () => changeSidebar(true)}
    />
  );

  return (
    <div ref={setRoot} className='docs' onKeyDown={onKeyDown}>
      <div className='docsShell' data-sidebar={sidebarCollapsed ? 'collapsed' : 'expanded'}>
        <div className='docsAside' inert={sidebarCollapsed}>{sidebar(false)}</div>
        <PageScreen
          key={currentId}
          api={api}
          cache={cache}
          pageId={currentId}
          pages={pages}
          people={workspace?.people ?? []}
          meId={meId}
          actions={actions}
          notify={notify}
          container={root}
          compact={compact}
          onOpenNav={showNav}
        />
      </div>
      <Sheet open={navOpen} onChangeOpen={setNavOpen}>
        <SheetContent container={root} aria-label='Navigation' className='docsNavSheet'>
          {navOpen && sidebar(true)}
        </SheetContent>
      </Sheet>
      <QuickFind
        open={findOpen}
        onChangeOpen={setFindOpen}
        pages={pages}
        recent={recent}
        onOpenPage={open}
        container={root}
        compact={compact}
      />
      <ToastRegion queue={toasts} container={root} aria-label='Notifications' placement='bottom'>
        <NoticeToast />
      </ToastRegion>
    </div>
  );
}
