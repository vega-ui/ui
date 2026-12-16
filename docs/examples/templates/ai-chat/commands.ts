import { useState } from 'react';
import type { Api, ComposerData, ContextItem, ContextSource, Project, SavedPrompt } from './data';

export type TriggerKind = 'prompt' | 'context';

export interface Trigger {
  kind: TriggerKind
  start: number
  end: number
  query: string
}

export const findTrigger = (text: string, caret: number): Trigger | null => {
  const before = text.slice(0, caret);
  const slash = /^\/([^\s/]*)$/.exec(before);
  if (slash) return { kind: 'prompt', start: 0, end: caret, query: slash[1] };

  const mention = /(?:^|\s)@([^\s@]*)$/.exec(before);
  if (!mention) return null;

  return { kind: 'context', start: caret - mention[1].length - 1, end: caret, query: mention[1] };
};

export const triggerKey = (trigger: Trigger) => `${trigger.kind}:${trigger.start}`;

const includes = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase());

export const matchPrompts = (prompts: SavedPrompt[], query: string) => prompts.filter((prompt) => includes(prompt.command, query) || includes(prompt.title, query));

export const contextSources = (data: ComposerData | null, projects: Project[], picked: ContextItem[], query: string): ContextSource[] => {
  const files = data?.files ?? [];
  const projectSources: ContextSource[] = projects.map((project) => ({ id: project.id, kind: 'project', name: project.name, detail: 'Project' }));

  return [...files, ...projectSources].filter((source) => includes(source.name, query) && !picked.some((item) => item.id === source.id));
};

export type ComposerDataStatus = 'idle' | 'loading' | 'error' | 'ready';

export const useComposerData = (api: Api) => {
  const [status, setStatus] = useState<ComposerDataStatus>('idle');
  const [data, setData] = useState<ComposerData | null>(null);

  const load = (retry: boolean) => {
    setStatus('loading');
    api.loadComposerData(retry).then(
      (result) => {
        setData(result);
        setStatus('ready');
      },
      () => setStatus('error'),
    );
  };

  return { status, data, load: () => load(false), retry: () => load(true) };
};

export type ComposerCommands = ReturnType<typeof useComposerData>;
