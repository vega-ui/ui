import { useId, useRef, useState } from 'react';
import { Button, Drawer, DrawerContent, Icon, Sheet, SheetContent, Text, Toast, ToastClose, ToastRegion, createToastQueue, useToastContext } from '@vega-ui/react';
import { CircleCheckIcon } from '@vega-ui/icons';
import { useComposerData } from './commands';
import { createApi, csvAttachment, defaultSettings, type Artifact, type Conversation, type Scenario, type Settings, type Suggestion } from './data';
import { toMarkdown } from './markdown';
import { NewChatPage } from './pages/NewChatPage';
import { ProjectPage } from './pages/ProjectPage';
import { ThreadPage } from './pages/ThreadPage';
import { ArtifactPanel } from './parts/ArtifactPanel';
import { ChatHeader } from './parts/ChatHeader';
import { Composer, type Draft } from './parts/Composer';
import type { ConversationAction } from './parts/ConversationActions';
import { CloseButton } from './parts/Controls';
import { RenameDialog } from './parts/RenameDialog';
import { SettingsDialog } from './parts/SettingsDialog';
import { ShareDialog } from './parts/ShareDialog';
import { FloatingSidebar, Sidebar } from './parts/Sidebar';
import { useChat } from './useChat';
import { useHashRoute } from './useHashRoute';
import { useLayoutSize } from './useLayoutSize';
import './ai-chat.css';

const SIDEBAR_KEY = 'ai-chat-sidebar';

const readSidebar = () => {
  try {
    const stored = typeof window === 'undefined' ? null : window.localStorage.getItem(SIDEBAR_KEY);
    return stored === null ? null : stored === 'collapsed';
  } catch {
    return null;
  }
};

interface ArtifactView {
  id: string
  version: number
}

interface Notice {
  title: string
  undo?: () => void
}

function NoticeToast() {
  const { content } = useToastContext<Notice>();
  const titleId = useId();

  return (
    <Toast aria-labelledby={titleId} className='aiChatToast'>
      <Icon size='sm' className='aiChatToastIcon'><CircleCheckIcon /></Icon>
      <Text id={titleId} textStyle='label' className='aiChatToastText'>{content.title}</Text>
      {content.undo && (
        <ToastClose asChild onClick={content.undo}>
          <Button size='sm' variant='primary' appearance='ghost'>Undo</Button>
        </ToastClose>
      )}
      <ToastClose asChild>
        <CloseButton label='Dismiss' />
      </ToastClose>
    </Toast>
  );
}

const saveFile = (name: string, text: string, type: string) => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

function AiChatApp({ scenario }: { scenario: Scenario }) {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [api] = useState(() => createApi(scenario));
  const [toasts] = useState(() => createToastQueue<Notice>());
  const chat = useChat(api);
  const commands = useComposerData(api);
  const { size: layoutSize, fullSidebar, touch } = useLayoutSize(root);
  const compact = layoutSize === 'compact';
  const [draft, setDraft] = useState<Draft>({ text: '', files: [], context: [], model: 'vega-2-reasoning', tools: [] });
  const [focusComposer, setFocusComposer] = useState(false);
  const [sidebarChoice, setSidebarChoice] = useState(readSidebar);
  const [sidebarAutoCollapsed, setSidebarAutoCollapsed] = useState(false);
  const sidebarCollapsed = sidebarAutoCollapsed || (sidebarChoice ?? !fullSidebar);
  const [chatsOpen, setChatsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [renaming, setRenaming] = useState<Conversation | null>(null);
  const [shareTarget, setShareTarget] = useState<Conversation | null>(null);
  const [artifactView, setArtifactView] = useState<ArtifactView | null>(null);
  const [lastArtifact, setLastArtifact] = useState<Artifact | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [draftProjectId, setDraftProjectId] = useState<string | null>(null);
  const [temporary, setTemporary] = useState(false);

  const thread = chat.activeThread;
  const conversation = chat.conversations.find((item) => item.id === chat.activeId);
  const project = chat.projects.find((item) => item.id === projectId);
  const draftProject = chat.projects.find((item) => item.id === draftProjectId) ?? null;
  const artifact = artifactView && !project ? thread?.artifacts.find((item) => item.id === artifactView.id) : undefined;
  if (artifact && artifact !== lastArtifact) setLastArtifact(artifact);
  const shownArtifact = artifact ?? lastArtifact;
  const busy = thread?.messages.some((message) => message.role === 'assistant' && (message.status === 'thinking' || message.status === 'working' || message.status === 'streaming')) ?? false;

  const notify = (title: string, undo?: () => void) => {
    toasts.add({ title, undo }, { timeout: undo ? 5000 : 2500 });
  };

  const copy = (text: string, done = 'Copied') => {
    if (!navigator.clipboard) {
      notify('Couldn’t copy. Select the text and copy it.');
      return;
    }

    navigator.clipboard.writeText(text).then(() => notify(done), () => notify('Couldn’t copy. Select the text and copy it.'));
  };

  const download = (item: Artifact, version: number) => {
    saveFile(item.title, item.versions[version]?.code ?? '', item.kind === 'table' ? 'text/csv' : 'text/plain');
    notify(`Downloaded ${item.title}`);
  };

  const openArtifact = (id: string, version: number) => {
    setArtifactView({ id, version });
    if (layoutSize !== 'wide' || sidebarCollapsed) return;

    setSidebarAutoCollapsed(true);
  };

  const closeArtifact = () => {
    setArtifactView(null);
    setSidebarAutoCollapsed(false);
  };

  const toggleSidebar = () => {
    setSidebarChoice(!sidebarCollapsed);
    setSidebarAutoCollapsed(false);
    try {
      window.localStorage.setItem(SIDEBAR_KEY, sidebarCollapsed ? 'expanded' : 'collapsed');
    } catch {
      return;
    }
  };

  const leaveTemporary = (nextId: string | null) => {
    if (conversation?.temporary && conversation.id !== nextId) chat.remove(conversation.id);
  };

  const select = (id: string) => {
    leaveTemporary(id);
    if (id !== chat.activeId) closeArtifact();
    chat.select(id);
    setProjectId(null);
    setTemporary(false);
    setChatsOpen(false);
  };

  const newChat = (inProject: string | null = null) => {
    leaveTemporary(null);
    chat.select(null);
    closeArtifact();
    setProjectId(null);
    setDraftProjectId(inProject);
    setTemporary(false);
    setChatsOpen(false);
    setFocusComposer(true);
    inputRef.current?.focus();
  };

  const openProject = (id: string) => {
    leaveTemporary(null);
    closeArtifact();
    chat.select(null);
    setProjectId(id);
    setTemporary(false);
    setChatsOpen(false);
  };

  const routeOf = () => {
    if (chat.historyStatus !== 'ready') return null;
    if (project) return `project/${project.id}`;
    if (chat.activeId !== null) return `chat/${chat.activeId}`;
    return 'new';
  };

  useHashRoute(routeOf(), (path) => {
    const [section, id] = path.split('/');
    if (section === 'project' && chat.projects.some((item) => item.id === id)) {
      if (id !== projectId) openProject(id);
      return path;
    }

    const known = section === 'chat' && chat.conversations.some((item) => item.id === id);
    const target = known ? id : chat.conversations[0]?.id;
    if (section === 'new' || target === undefined) {
      newChat();
      return 'new';
    }

    if (target !== chat.activeId || project) select(target);
    return `chat/${target}`;
  });

  const createProject = () => {
    openProject(chat.createProject());
  };

  const sendOptions = () => ({ projectId: draftProjectId, temporary });

  const send = () => {
    chat.send({ ...draft, text: draft.text.trim() }, sendOptions());
    setDraft({ ...draft, text: '', files: [], context: [] });
  };

  const sendText = (text: string) => {
    chat.send({ text, files: [], context: [], model: draft.model, tools: draft.tools }, sendOptions());
  };

  const sendSuggestion = (suggestion: Suggestion) => {
    const files = suggestion.file ? [csvAttachment(suggestion.file)] : [];
    chat.send({ text: suggestion.prompt, files, context: [], model: draft.model, tools: draft.tools }, sendOptions());
  };

  const exportChat = (target: Conversation) => {
    if (!thread || target.id !== chat.activeId) return;

    const cleaned = target.title.replace(/[\\/:*?"<>|]+/g, '').trim();
    const name = `${cleaned === '' ? 'Chat' : cleaned}.md`;
    saveFile(name, toMarkdown(target.title, thread.messages), 'text/markdown');
    notify(`Exported ${name}`);
  };

  const act = (action: ConversationAction, id: string) => {
    const target = chat.conversations.find((item) => item.id === id);
    if (!target) return;

    if (action === 'pin') {
      chat.togglePin(id);
      notify(target.pinned ? 'Chat unpinned' : 'Chat pinned', () => chat.togglePin(id));
      return;
    }

    if (action === 'export') {
      exportChat(target);
      return;
    }

    if (action === 'delete') {
      remove(target);
      return;
    }

    setChatsOpen(false);
    if (action === 'share') {
      setShareTarget(target);
      return;
    }

    setRenaming(target);
  };

  const remove = (target: Conversation) => {
    const index = chat.conversations.indexOf(target);
    const wasActive = target.id === chat.activeId;
    if (wasActive) closeArtifact();
    chat.remove(target.id);
    notify('Chat deleted', () => {
      chat.restore(target, index);
      if (wasActive) select(target.id);
    });
  };

  const saveSettings = (next: Settings) => {
    setSaving(true);
    api.saveSettings(next, saveFailed).then(
      (saved) => {
        setSettings(saved);
        setSaving(false);
        setSaveFailed(false);
        setSettingsOpen(false);
        notify('Settings saved');
      },
      () => {
        setSaving(false);
        setSaveFailed(true);
      },
    );
  };

  const removeAll = () => {
    chat.removeAll();
    closeArtifact();
    setSettingsOpen(false);
    notify('All chats deleted');
  };

  const openSettings = () => {
    setChatsOpen(false);
    setSettingsOpen(true);
  };

  const showThread = !project && (chat.historyStatus === 'loading' || chat.activeId !== null);
  const lastMessage = thread?.messages.at(-1);
  const followUps = showThread && !busy && lastMessage?.role === 'assistant' && lastMessage.status === 'done' ? lastMessage.followUps ?? [] : [];

  const composer = (
    <Composer
      draft={draft}
      busy={busy}
      inputRef={inputRef}
      autoFocus={focusComposer}
      placeholder={temporary ? 'Ask anything in a temporary chat' : 'Ask anything, @ to mention, / for prompts'}
      commands={commands}
      projects={chat.projects}
      menuPlacement={showThread ? 'top' : 'bottom'}
      suggestions={followUps}
      onSuggestion={sendText}
      onChange={setDraft}
      onSend={send}
      onStop={chat.stop}
    />
  );

  const sidebarProps = {
    status: chat.historyStatus,
    conversations: chat.conversations,
    projects: chat.projects,
    account: chat.account,
    activeId: chat.activeId,
    activeProjectId: project?.id ?? null,
    onRetry: chat.retryHistory,
    onSelect: select,
    onNewChat: () => newChat(),
    onAction: act,
    onOpenProject: openProject,
    onCreateProject: createProject,
    onSettings: openSettings,
    onSignOut: () => notify('Signing out isn’t available in this preview'),
  };

  let title = 'New chat';
  if (conversation) title = conversation.title;
  if (project) title = project.name;
  const onNewChatPage = !project && !showThread;

  let page = (
    <NewChatPage
      name={chat.account?.name ?? null}
      composer={composer}
      temporary={temporary}
      project={draftProject}
      onSuggestion={sendSuggestion}
      onLeaveProject={() => setDraftProjectId(null)}
    />
  );
  if (project) {
    page = (
      <ProjectPage
        key={project.id}
        api={api}
        project={project}
        chats={chat.conversations.filter((item) => item.projectId === project.id && !item.temporary)}
        onOpenChat={select}
        onNewChat={() => newChat(project.id)}
        onNotify={notify}
      />
    );
  }
  if (showThread) {
    page = (
      <ThreadPage
        status={chat.historyStatus === 'loading' ? 'loading' : thread?.status ?? 'loading'}
        thread={thread}
        streamingId={chat.streaming?.messageId ?? null}
        shown={chat.streaming?.shown ?? 0}
        busy={busy}
        showReasoning={settings.showReasoning}
        openArtifactId={artifact?.id ?? null}
        temporary={conversation?.temporary ?? false}
        touch={touch}
        composer={composer}
        onRetry={chat.retryThread}
        onCopy={copy}
        onRegenerate={(id) => chat.regenerate(id, draft.model, draft.tools)}
        onFeedback={chat.setFeedback}
        onEdit={(id, text) => chat.edit(id, text, draft.model, draft.tools)}
        onRetrySend={chat.retrySend}
        onOpenArtifact={openArtifact}
        onShowBranch={chat.showBranch}
        onDecide={chat.decide}
      />
    );
  }

  const artifactPanel = shownArtifact && (
    <ArtifactPanel
      key={shownArtifact.id}
      artifact={shownArtifact}
      version={Math.min(artifactView?.version ?? 0, shownArtifact.versions.length - 1)}
      onVersion={(version) => setArtifactView({ id: shownArtifact.id, version })}
      onCopy={copy}
      onDownload={download}
      onClose={closeArtifact}
    />
  );

  return (
    <div ref={setRoot} className='aiChat'>
      <div className='aiChatLayout' data-sidebar={sidebarCollapsed ? 'collapsed' : 'expanded'} data-artifact={artifact ? 'open' : 'closed'}>
        {!compact && <FloatingSidebar {...sidebarProps} collapsed={sidebarCollapsed} onToggle={toggleSidebar} />}
        <main className='aiChatMain'>
          <ChatHeader
            title={title}
            loading={!project && (chat.historyStatus === 'loading' || thread?.status === 'loading')}
            conversation={!project && thread?.status === 'ready' ? conversation : undefined}
            temporaryDraft={onNewChatPage && chat.historyStatus === 'ready' ? temporary : null}
            onOpenChats={() => setChatsOpen(true)}
            onNewChat={() => newChat()}
            onAction={act}
            onTemporary={setTemporary}
          />
          {page}
        </main>
      </div>
      {!compact && (
        <Drawer modal={false} position='end' open={artifact !== undefined} onChangeOpen={(open) => !open && closeArtifact()}>
          <DrawerContent container={root} aria-label={shownArtifact?.title ?? 'Artifact'} className='aiChatArtifactDrawer'>
            {artifactPanel}
          </DrawerContent>
        </Drawer>
      )}
      {compact && (
        <Sheet open={artifact !== undefined} onChangeOpen={(open) => !open && closeArtifact()}>
          <SheetContent container={root} aria-label={shownArtifact?.title ?? 'Artifact'} className='aiChatSheet aiChatArtifactSheet'>
            {artifactPanel}
          </SheetContent>
        </Sheet>
      )}
      <Sheet open={chatsOpen} onChangeOpen={setChatsOpen}>
        <SheetContent container={root} aria-label='Chats' className='aiChatSheet aiChatSidebarSheet'>
          <Sidebar {...sidebarProps} onHide={() => setChatsOpen(false)} />
        </SheetContent>
      </Sheet>
      <SettingsDialog
        open={settingsOpen}
        container={root}
        compact={compact}
        settings={settings}
        saving={saving}
        failed={saveFailed}
        onChangeOpen={setSettingsOpen}
        onSave={saveSettings}
        onDeleteAll={removeAll}
        onNotify={notify}
        api={api}
      />
      <RenameDialog container={root} compact={compact} conversation={renaming} onClose={() => setRenaming(null)} onRename={chat.rename} />
      <ShareDialog api={api} container={root} compact={compact} conversation={shareTarget} onClose={() => setShareTarget(null)} onCopy={(link) => copy(link, 'Link copied')} />
      <ToastRegion queue={toasts} container={root} placement='top' aria-label='Notifications'>
        <NoticeToast />
      </ToastRegion>
    </div>
  );
}

export default function AiChatTemplate({ scenario = 'default' }: { scenario?: Scenario }) {
  return <AiChatApp key={scenario} scenario={scenario} />;
}
