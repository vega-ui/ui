import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { editBranch, switchBranch } from './branches';
import {
  snippetOf,
  titleFromPrompt,
  type Account,
  type Api,
  type Artifact,
  type AssistantMessage,
  type Block,
  type ContextItem,
  type Conversation,
  type Decision,
  type Feedback,
  type FileInfo,
  type History,
  type Message,
  type ModelId,
  type Project,
  type RunPlan,
  type SendRequest,
  type Step,
} from './data';
import { countTokens, takeTokens } from './stream';

export type Status = 'loading' | 'error' | 'ready';

export interface ThreadState {
  status: Status
  messages: Message[]
  artifacts: Artifact[]
}

export interface Outgoing {
  text: string
  files: FileInfo[]
  context: ContextItem[]
  model: ModelId
  tools: string[]
}

export interface SendOptions {
  projectId?: string | null
  temporary?: boolean
}

interface StreamState {
  conversationId: string
  messageId: string
  shown: number
  total: number
}

interface RunState {
  conversationId: string
  messageId: string
  index: number
  phase: 'reveal' | 'finish'
}

interface RunEntry {
  plan: RunPlan
  blocks: Block[]
}

type Threads = Record<string, ThreadState>;

const emptyThread: ThreadState = { status: 'ready', messages: [], artifacts: [] };

const fetchThread = (api: Api, conversation: Conversation, retry: boolean, setThreads: Dispatch<SetStateAction<Threads>>) => {
  setThreads((current) => ({ ...current, [conversation.id]: { status: 'loading', messages: [], artifacts: [] } }));
  api.loadThread(conversation, retry).then(
    (thread) => setThreads((current) => ({ ...current, [conversation.id]: { status: 'ready', ...thread } })),
    () => setThreads((current) => ({ ...current, [conversation.id]: { status: 'error', messages: [], artifacts: [] } })),
  );
};

const upsertArtifact = (artifacts: Artifact[], artifact: Artifact) => {
  if (artifacts.some((item) => item.id === artifact.id)) {
    return artifacts.map((item) => (item.id === artifact.id ? artifact : item));
  }

  return [...artifacts, artifact];
};

const patchAssistant = (setThreads: Dispatch<SetStateAction<Threads>>, conversationId: string, messageId: string, update: (message: AssistantMessage) => AssistantMessage) => {
  setThreads((current) => {
    const thread = current[conversationId];
    if (!thread) return current;

    const messages = thread.messages.map((message) => {
      if (message.id !== messageId || message.role !== 'assistant') return message;

      return update(message);
    });

    return { ...current, [conversationId]: { ...thread, messages } };
  });
};

const stepDelay = (seconds: number) => Math.min(500 + seconds * 160, 1400);

const stopStep = (step: Step): Step => {
  if (step.status === 'running' || step.status === 'waiting') return { ...step, status: 'stopped' };

  return step;
};

let sequence = 0;

const nextId = (prefix: string) => {
  sequence += 1;

  return `${prefix}-${Date.now()}-${sequence}`;
};

export const useChat = (api: Api) => {
  const [historyStatus, setHistoryStatus] = useState<Status>('loading');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [account, setAccount] = useState<Account | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [threads, setThreads] = useState<Threads>({});
  const [stream, setStream] = useState<StreamState | null>(null);
  const [run, setRun] = useState<RunState | null>(null);
  const [alwaysAllowed, setAlwaysAllowed] = useState<string[]>([]);
  const pending = useRef<string | null>(null);
  const requests = useRef(new Map<string, SendRequest>());
  const plans = useRef(new Map<string, RunEntry>());

  const applyHistory = (history: History, open: boolean) => {
    setConversations(history.conversations);
    setProjects(history.projects);
    setAccount(history.account);
    setHistoryStatus('ready');
    const first = history.conversations[0];
    if (!first || !open) return;

    setActiveId(first.id);
    fetchThread(api, first, false, setThreads);
  };

  useEffect(() => {
    let active = true;
    api.loadHistory().then(
      (history) => {
        if (!active) return;

        setConversations(history.conversations);
        setProjects(history.projects);
        setAccount(history.account);
        setHistoryStatus('ready');
        const first = history.conversations[0];
        if (!first) return;

        setActiveId(first.id);
        fetchThread(api, first, false, setThreads);
      },
      () => {
        if (active) setHistoryStatus('error');
      },
    );

    return () => {
      active = false;
    };
  }, [api]);

  const updateThread = (conversationId: string, update: (thread: ThreadState) => ThreadState) => {
    setThreads((current) => ({ ...current, [conversationId]: update(current[conversationId] ?? emptyThread) }));
  };

  const updateMessages = (conversationId: string, update: (messages: Message[]) => Message[]) => {
    updateThread(conversationId, (thread) => ({ ...thread, messages: update(thread.messages) }));
  };

  const updateAssistant = (conversationId: string, messageId: string, update: (message: AssistantMessage) => AssistantMessage) => {
    patchAssistant(setThreads, conversationId, messageId, update);
  };

  useEffect(() => {
    if (!stream) return;

    const timer = window.setTimeout(() => {
      if (stream.shown < stream.total) {
        setStream({ ...stream, shown: stream.shown + 2 });
        return;
      }

      patchAssistant(setThreads, stream.conversationId, stream.messageId, (message) => ({ ...message, status: 'done' }));
      setStream(null);
    }, 36);

    return () => window.clearTimeout(timer);
  }, [stream]);

  useEffect(() => {
    if (!run) return;

    const entry = plans.current.get(run.messageId);
    if (!entry) return;

    const step = entry.plan.steps[run.index];
    const delay = run.phase === 'finish' && step ? stepDelay(step.seconds) : 380;
    const timer = window.setTimeout(() => {
      if (!step) {
        plans.current.delete(run.messageId);
        patchAssistant(setThreads, run.conversationId, run.messageId, (message) => ({ ...message, status: 'streaming', blocks: entry.blocks }));
        setStream({ conversationId: run.conversationId, messageId: run.messageId, shown: 0, total: countTokens(entry.blocks) });
        setRun(null);
        return;
      }

      if (run.phase === 'finish') {
        patchAssistant(setThreads, run.conversationId, run.messageId, (message) => ({
          ...message,
          steps: (message.steps ?? []).map((item) => {
            if (item.id !== step.id) return item;

            return { ...item, status: item.error ? 'failed' : 'done' };
          }),
        }));
        setRun({ ...run, index: run.index + 1, phase: 'reveal' });
        return;
      }

      if (step.approval && !alwaysAllowed.includes(step.approval.action)) {
        patchAssistant(setThreads, run.conversationId, run.messageId, (message) => ({ ...message, steps: [...(message.steps ?? []), { ...step, status: 'waiting' }] }));
        setRun(null);
        return;
      }

      const decision: Decision | undefined = step.approval ? 'auto' : undefined;
      patchAssistant(setThreads, run.conversationId, run.messageId, (message) => ({ ...message, steps: [...(message.steps ?? []), { ...step, status: 'running', decision }] }));
      setRun({ ...run, phase: 'finish' });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [run, alwaysAllowed]);

  const retryHistory = () => {
    setHistoryStatus('loading');
    api.loadHistory(true).then((history) => applyHistory(history, activeId === null), () => setHistoryStatus('error'));
  };

  const select = (id: string | null) => {
    setActiveId(id);
    if (id === null || threads[id]) return;

    const conversation = conversations.find((item) => item.id === id);
    if (conversation) fetchThread(api, conversation, false, setThreads);
  };

  const retryThread = () => {
    const conversation = conversations.find((item) => item.id === activeId);
    if (conversation) fetchThread(api, conversation, true, setThreads);
  };

  const touch = (conversationId: string) => {
    setConversations((current) => current.map((item) => (item.id === conversationId ? { ...item, updatedAt: new Date() } : item)));
  };

  const request = (conversationId: string, userId: string, sendRequest: SendRequest, retry: boolean) => {
    const assistantId = nextId('assistant');
    const placeholder: AssistantMessage = { id: assistantId, role: 'assistant', model: sendRequest.model, status: 'thinking', blocks: [], sources: [], feedback: null };
    requests.current.set(userId, sendRequest);
    pending.current = assistantId;
    updateMessages(conversationId, (messages) => [...messages, placeholder]);

    api.send(sendRequest, retry).then(
      (reply) => {
        if (pending.current !== assistantId) return;

        pending.current = null;
        const working = reply.run !== undefined;
        setConversations((current) => current.map((item) => (item.id === conversationId ? { ...item, snippet: snippetOf(reply.blocks) ?? item.snippet } : item)));
        updateThread(conversationId, (thread) => ({
          ...thread,
          artifacts: reply.artifact ? upsertArtifact(thread.artifacts, reply.artifact) : thread.artifacts,
          messages: thread.messages.map((message) => {
            if (message.id !== assistantId) return message;

            return {
              ...placeholder,
              status: working ? 'working' : 'streaming',
              blocks: working ? [] : reply.blocks,
              steps: working ? [] : undefined,
              reasoning: reply.reasoning,
              sources: reply.sources,
              artifactId: reply.artifact?.id,
              artifactVersion: reply.artifact ? reply.artifact.versions.length - 1 : undefined,
              followUps: reply.followUps,
            };
          }),
        }));
        if (reply.run) {
          plans.current.set(assistantId, { plan: reply.run, blocks: reply.blocks });
          setRun({ conversationId, messageId: assistantId, index: 0, phase: 'reveal' });
          return;
        }

        setStream({ conversationId, messageId: assistantId, shown: 0, total: countTokens(reply.blocks) });
      },
      () => {
        if (pending.current !== assistantId) return;

        pending.current = null;
        updateMessages(conversationId, (messages) => messages
          .filter((message) => message.id !== assistantId)
          .map((message) => (message.id === userId ? { ...message, failed: true } : message)));
      },
    );
  };

  const send = (outgoing: Outgoing, options: SendOptions = {}) => {
    const { text, files, context, model, tools } = outgoing;
    let conversationId = activeId;
    if (conversationId === null) {
      conversationId = nextId('chat');
      const projectId = options.projectId ?? undefined;
      const conversation: Conversation = {
        id: conversationId,
        title: titleFromPrompt(text === '' ? files[0]?.name ?? '' : text),
        updatedAt: new Date(),
        pinned: false,
        projectId,
        temporary: options.temporary || undefined,
      };
      setConversations((current) => [conversation, ...current]);
      if (projectId) setProjects((current) => current.map((project) => (project.id === projectId ? { ...project, chats: project.chats + 1 } : project)));
      setThreads((current) => ({ ...current, [conversation.id]: emptyThread }));
      setActiveId(conversation.id);
    } else {
      touch(conversationId);
    }

    const userId = nextId('user');
    updateMessages(conversationId, (messages) => [...messages, { id: userId, role: 'user', text, files, context }]);
    request(conversationId, userId, { text, files, model, tools, attempt: 0 }, false);
  };

  const retrySend = (userId: string) => {
    const sendRequest = requests.current.get(userId);
    if (activeId === null || !sendRequest) return;

    updateMessages(activeId, (messages) => messages.map((message) => (message.id === userId ? { ...message, failed: false } : message)));
    request(activeId, userId, sendRequest, true);
  };

  const stop = () => {
    if (activeId === null) return;

    if (stream && stream.conversationId === activeId) {
      const shown = stream.shown;
      updateAssistant(activeId, stream.messageId, (message) => ({ ...message, status: 'stopped', blocks: takeTokens(message.blocks, shown) }));
      setStream(null);
      return;
    }

    const working = threads[activeId]?.messages.find((message) => message.role === 'assistant' && message.status === 'working');
    if (working) {
      plans.current.delete(working.id);
      setRun(null);
      updateAssistant(activeId, working.id, (message) => ({ ...message, status: 'stopped', blocks: [], followUps: undefined, steps: (message.steps ?? []).map(stopStep) }));
      return;
    }

    const thinking = pending.current;
    pending.current = null;
    if (thinking) updateAssistant(activeId, thinking, (message) => ({ ...message, status: 'stopped' }));
  };

  const decide = (messageId: string, decision: Decision) => {
    const entry = plans.current.get(messageId);
    const message = activeId === null ? undefined : threads[activeId]?.messages.find((item) => item.id === messageId);
    if (activeId === null || !entry || !message || message.role !== 'assistant') return;

    const steps = message.steps ?? [];
    const index = steps.length - 1;
    const waiting = steps[index];
    if (!waiting || waiting.status !== 'waiting') return;

    if (decision === 'denied') {
      plans.current.set(messageId, { ...entry, blocks: entry.plan.deniedBlocks });
      updateAssistant(activeId, messageId, (current) => ({
        ...current,
        steps: (current.steps ?? []).map((step) => (step.id === waiting.id ? { ...step, status: 'denied', decision } : step)),
      }));
      setRun({ conversationId: activeId, messageId, index: entry.plan.steps.length, phase: 'reveal' });
      return;
    }

    const action = waiting.approval?.action;
    if (decision === 'always' && action) setAlwaysAllowed((current) => [...current, action]);
    updateAssistant(activeId, messageId, (current) => ({
      ...current,
      steps: (current.steps ?? []).map((step) => (step.id === waiting.id ? { ...step, status: 'running', decision } : step)),
    }));
    setRun({ conversationId: activeId, messageId, index, phase: 'finish' });
  };

  const regenerate = (assistantId: string, model: ModelId, tools: string[]) => {
    if (activeId === null) return;

    const messages = threads[activeId]?.messages ?? [];
    const index = messages.findIndex((message) => message.id === assistantId);
    const user = messages.slice(0, index).reverse().find((message) => message.role === 'user');
    if (index === -1 || !user) return;

    const previous = requests.current.get(user.id);
    const attempt = previous ? previous.attempt + 1 : 1;
    updateMessages(activeId, (current) => current.slice(0, index));
    request(activeId, user.id, { text: user.text, files: user.files, model, tools, attempt }, false);
  };

  const edit = (userId: string, text: string, model: ModelId, tools: string[]) => {
    if (activeId === null) return;

    const messages = threads[activeId]?.messages ?? [];
    const index = messages.findIndex((message) => message.id === userId);
    const user = messages[index];
    if (!user || user.role !== 'user') return;

    updateMessages(activeId, () => editBranch(messages, index, user, text));
    request(activeId, userId, { text, files: user.files, model, tools, attempt: 0 }, false);
  };

  const showBranch = (userId: string, target: number) => {
    if (activeId === null) return;

    const messages = threads[activeId]?.messages ?? [];
    const index = messages.findIndex((message) => message.id === userId);
    const user = messages[index];
    if (!user || user.role !== 'user') return;

    updateMessages(activeId, () => switchBranch(messages, index, user, target));
  };

  const setFeedback = (messageId: string, feedback: Feedback) => {
    if (activeId === null) return;

    updateAssistant(activeId, messageId, (message) => ({ ...message, feedback }));
  };

  const rename = (id: string, title: string) => {
    setConversations((current) => current.map((item) => (item.id === id ? { ...item, title } : item)));
  };

  const togglePin = (id: string) => {
    setConversations((current) => current.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item)));
  };

  const remove = (id: string) => {
    setConversations((current) => current.filter((item) => item.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const restore = (conversation: Conversation, index: number) => {
    setConversations((current) => [...current.slice(0, index), conversation, ...current.slice(index)]);
  };

  const createProject = () => {
    const project: Project = { id: nextId('project'), name: 'Untitled project', chats: 0 };
    setProjects((current) => [...current, project]);

    return project.id;
  };

  const removeAll = () => {
    setConversations([]);
    setProjects((current) => current.map((project) => ({ ...project, chats: 0 })));
    setThreads({});
    setActiveId(null);
    setStream(null);
    setRun(null);
    plans.current.clear();
    pending.current = null;
  };

  const activeThread = activeId === null ? undefined : threads[activeId];
  const streaming = stream !== null && stream.conversationId === activeId ? stream : null;

  return {
    historyStatus,
    conversations,
    projects,
    account,
    activeId,
    activeThread,
    streaming,
    retryHistory,
    select,
    retryThread,
    send,
    retrySend,
    stop,
    decide,
    regenerate,
    edit,
    showBranch,
    setFeedback,
    rename,
    togglePin,
    remove,
    restore,
    removeAll,
    createProject,
  };
};

export type Chat = ReturnType<typeof useChat>;
