import type { ReactNode } from 'react';
import {
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  LightbulbIcon,
  ListCollapseIcon,
  ListIcon,
  ListTodoIcon,
  MinusIcon,
  PaperclipIcon,
  PilcrowIcon,
  QuoteIcon,
  SquareCodeIcon,
} from '@vega-ui/icons';
import type { BlockType } from '../data';

export interface BlockKind {
  type: BlockType
  label: string
  hint: string
  keywords: string
  icon: ReactNode
}

export const blockKinds: BlockKind[] = [
  { type: 'paragraph', label: 'Text', hint: 'Plain text', keywords: 'text paragraph plain', icon: <PilcrowIcon /> },
  { type: 'heading1', label: 'Heading 1', hint: 'Large section heading', keywords: 'h1 heading title', icon: <Heading1Icon /> },
  { type: 'heading2', label: 'Heading 2', hint: 'Medium section heading', keywords: 'h2 heading subtitle', icon: <Heading2Icon /> },
  { type: 'heading3', label: 'Heading 3', hint: 'Small section heading', keywords: 'h3 heading', icon: <Heading3Icon /> },
  { type: 'todo', label: 'To-do list', hint: 'Track tasks with a checkbox', keywords: 'todo task checkbox check', icon: <ListTodoIcon /> },
  { type: 'bullet', label: 'Bulleted list', hint: 'A simple list', keywords: 'bullet list unordered', icon: <ListIcon /> },
  { type: 'quote', label: 'Quote', hint: 'Capture a quotation', keywords: 'quote blockquote citation', icon: <QuoteIcon /> },
  { type: 'code', label: 'Code', hint: 'A snippet of code', keywords: 'code snippet monospace', icon: <SquareCodeIcon /> },
  { type: 'callout', label: 'Callout', hint: 'Make a note stand out', keywords: 'callout note info alert', icon: <LightbulbIcon /> },
  { type: 'toggle', label: 'Toggle', hint: 'Hide details under a title', keywords: 'toggle collapse details', icon: <ListCollapseIcon /> },
  { type: 'divider', label: 'Divider', hint: 'Separate sections', keywords: 'divider separator line rule', icon: <MinusIcon /> },
  { type: 'file', label: 'Image or file', hint: 'Upload from your device', keywords: 'file image upload attachment', icon: <PaperclipIcon /> },
];

export const textKinds = blockKinds.filter((kind) => kind.type !== 'divider' && kind.type !== 'file');

export const kindOf = (type: BlockType) => blockKinds.find((kind) => kind.type === type) ?? blockKinds[0];

export const matchKinds = (query: string) => {
  const needle = query.trim().toLowerCase();
  if (needle === '') return blockKinds;

  return blockKinds.filter((kind) => kind.label.toLowerCase().includes(needle) || kind.keywords.includes(needle));
};
