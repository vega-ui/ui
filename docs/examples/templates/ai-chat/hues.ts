import type { Artifact, StepKind } from './data';

export type Hue = 'blue' | 'purple' | 'green' | 'orange' | 'pink' | 'ruby' | 'beryl' | 'amber' | 'gray';

const projectHues: Hue[] = ['green', 'orange', 'pink', 'amber'];

export const stepHues: Record<StepKind, Hue> = {
  search: 'blue',
  read: 'beryl',
  code: 'purple',
  edit: 'orange',
  email: 'pink',
};

export const artifactHues: Record<Artifact['kind'], Hue> = {
  code: 'purple',
  document: 'blue',
  table: 'green',
};

export const promptHue: Hue = 'purple';

export const contextFileHue: Hue = 'blue';

export const projectHue = (id: string): Hue => {
  let sum = 0;
  for (const char of id) sum += char.charCodeAt(0);

  return projectHues[sum % projectHues.length];
};

export const contextHue = (item: { id: string, kind: 'file' | 'project' }) => {
  if (item.kind === 'project') return projectHue(item.id);

  return contextFileHue;
};

export const fileHue = (name: string, type: string): Hue => {
  const lower = name.toLowerCase();
  if (type.startsWith('image/')) return 'pink';
  if (type === 'application/pdf' || lower.endsWith('.pdf')) return 'ruby';
  if (lower.endsWith('.csv') || lower.endsWith('.xlsx')) return 'green';
  if (lower.endsWith('.zip')) return 'orange';
  if (type.startsWith('text/') || lower.endsWith('.md') || lower.endsWith('.txt')) return 'blue';
  if (lower.endsWith('.tsx') || lower.endsWith('.ts') || lower.endsWith('.json')) return 'purple';

  return 'gray';
};
