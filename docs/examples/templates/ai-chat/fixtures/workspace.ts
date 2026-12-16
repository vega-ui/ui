import type { BranchVersion, ComposerData, ContextSource, KnowledgeFile, Memory, ProjectDetails, Reply, SavedPrompt, Thread, UserMessage } from '../data';
import { ago, assistantMessage, userMessage } from './common';

const friendlyReply: Reply = {
  blocks: [
    { kind: 'paragraph', text: 'Here is a friendlier set. Each email opens with what the reader gets, not with what we built.' },
    { kind: 'list', items: ['Day 0: “Welcome aboard, here is your first win in five minutes.”', 'Day 2: “Three shortcuts people wish they had found sooner.”', 'Day 7: “How is it going? Reply and a real person answers.”'] },
  ],
  sources: [],
};

const shortReply: Reply = {
  blocks: [
    { kind: 'paragraph', text: 'Three emails, each under 80 words, one idea per email.' },
    { kind: 'list', items: ['Welcome: one sentence on the first step, one button.', 'Day 2: the single shortcut that saves the most time.', 'Day 7: a short check-in that invites a reply.'] },
  ],
  sources: [],
};

const apiReply: Reply = {
  blocks: [
    { kind: 'paragraph', text: 'Updated the second email. It now walks through creating an API key and points to the quick start.' },
    { kind: 'code', language: 'text', code: 'Subject: Your API key in two minutes\n\nOpen Settings, then API keys, then Create key.\nKeep it secret: anyone with the key can act as you.' },
  ],
  sources: [],
  followUps: ['Make the subject lines shorter', 'Add a fourth email'],
};

const developerReply: Reply = {
  blocks: [
    { kind: 'paragraph', text: 'A plain version for developers. No exclamation marks, links to docs instead of tours.' },
    { kind: 'list', items: ['Welcome: install the CLI and run the first request.', 'Day 2: webhooks and retries, with a code sample.', 'Day 7: rate limits and how to raise them.'] },
  ],
  sources: [],
};

export const branchThread = (): Thread => {
  const versions: BranchVersion[] = [
    { text: 'Rewrite our onboarding emails to sound friendlier.', files: [], context: [], after: [assistantMessage('branch-a', 'vega-2', friendlyReply)] },
    { text: 'Rewrite our onboarding emails to sound friendlier and shorter. Three emails, under 80 words each.', files: [], context: [], after: [] },
    { text: 'Rewrite our onboarding emails for developers: plain, technical, no exclamation marks.', files: [], context: [], after: [assistantMessage('branch-c', 'vega-2', developerReply)] },
  ];
  const first: UserMessage = { ...userMessage('branch-1', versions[1].text), branch: { versions, index: 1 } };

  return {
    messages: [
      first,
      assistantMessage('branch-2', 'vega-2', shortReply, 'like'),
      userMessage('branch-3', 'Make the second one about creating API keys.'),
      assistantMessage('branch-4', 'vega-2', apiReply),
    ],
    artifacts: [],
  };
};

export const stressBranchThread = (): Thread => {
  const versions: BranchVersion[] = Array.from({ length: 12 }, (_, index) => ({
    text: `Version ${index + 1}: ${'Rewrite the whole migration announcement so every region understands it, with dates, owners and the rollback plan. '.repeat(3)}${['ملخص', '要約', 'Итог', '🎉'][index % 4]}`,
    files: [],
    context: [],
    after: [assistantMessage(`stress-branch-reply-${index}`, 'vega-2', { blocks: [{ kind: 'paragraph', text: `Answer to version ${index + 1}.` }], sources: [] })],
  }));
  const current = versions[11];

  return {
    messages: [
      { ...userMessage('stress-branch-1', current.text), branch: { versions, index: 11 } },
      ...current.after,
    ],
    artifacts: [],
  };
};

const file = (id: string, name: string, size: number, type: string, status: KnowledgeFile['status'] = 'ready'): KnowledgeFile => ({
  id,
  name,
  size,
  type,
  status,
  progress: status === 'ready' ? 100 : 35,
  error: status === 'failed' ? 'Upload failed. Check your connection and try again.' : undefined,
});

const details: Record<string, ProjectDetails> = {
  'design-system': {
    instructions: 'Use Vega UI components and tokens only. Prefer TypeScript and keep examples under 40 lines. Mention accessibility trade-offs when there are any.',
    files: [
      file('tokens', 'tokens-reference.pdf', 1_240_000, 'application/pdf'),
      file('guidelines', 'component-guidelines.md', 38_400, 'text/markdown'),
      file('spec', 'usage-spec.pdf', 248_000, 'application/pdf'),
      file('assets', 'brand-assets.zip', 18_400_000, 'application/zip', 'failed'),
    ],
  },
  'mobile-app': {
    instructions: 'The app ships every two weeks. Release notes are short, friendly and list fixes last.',
    files: [file('checklist', 'release-checklist.pdf', 96_000, 'application/pdf')],
  },
};

const stressDetails = (): ProjectDetails => ({
  instructions: `${'Always answer in the format of the enterprise onboarding program, with the region, the owner and the due date first. '.repeat(34)}`.slice(0, 3990),
  files: Array.from({ length: 200 }, (_, index) => file(
    `stress-knowledge-${index}`,
    index % 3 === 0 ? `enterprise-customer-onboarding-and-migration-program-emea-region-quarterly-review-${index}-final.pdf` : `${['تقرير', '報告書', 'отчёт', 'Q'][index % 4]}-${index}.md`,
    9_999_999 * ((index % 9) + 1),
    'application/pdf',
    index === 1 ? 'failed' : 'ready',
  )),
});

export const projectDetails = (id: string, stress: boolean): ProjectDetails => {
  if (stress && id === 'stress-project-0') return stressDetails();

  return details[id] ?? { instructions: '', files: [] };
};

const prompts: SavedPrompt[] = [
  { id: 'summarize', command: 'summarize', title: 'Summarize', description: 'Five bullet points with the decisions first', text: 'Summarize the text below in five bullet points. Put decisions and owners first.\n\n' },
  { id: 'translate', command: 'translate', title: 'Translate', description: 'Into another language, keeping the tone', text: 'Translate the text below into Spanish. Keep the tone and the formatting.\n\n' },
  { id: 'explain-code', command: 'explain-code', title: 'Explain code', description: 'What it does, line by line', text: 'Explain what this code does, step by step, and point out anything risky.\n\n' },
  { id: 'write-tests', command: 'write-tests', title: 'Write tests', description: 'Unit tests for the edge cases', text: 'Write unit tests for the code below. Cover the edge cases and name each test after the behavior.\n\n' },
  { id: 'rewrite', command: 'rewrite', title: 'Rewrite', description: 'Shorter and clearer, same meaning', text: 'Rewrite the text below so it is shorter and clearer. Keep the meaning.\n\n' },
  { id: 'brainstorm', command: 'brainstorm', title: 'Brainstorm', description: 'Ten ideas, from safe to bold', text: 'Brainstorm ten ideas for the topic below, ordered from safe to bold.\n\n' },
];

const files: ContextSource[] = [
  { id: 'file-spec', kind: 'file', name: 'usage-spec.pdf', detail: 'PDF · 248 kB' },
  { id: 'file-signups', kind: 'file', name: 'signups-q3.csv', detail: 'CSV · 4.8 kB' },
  { id: 'file-plan', kind: 'file', name: 'launch-plan.md', detail: 'Markdown · 3 kB' },
  { id: 'file-brand', kind: 'file', name: 'brand-guidelines.pdf', detail: 'PDF · 2.1 MB' },
  { id: 'file-api', kind: 'file', name: 'api-reference.md', detail: 'Markdown · 61 kB' },
];

const stressPrompts = (): SavedPrompt[] => Array.from({ length: 300 }, (_, index) => {
  const names = ['summarize-the-entire-quarterly-board-report-with-every-appendix', 'ترجمة', '要約する', 'перевести', 'q', 'emoji-🎉'];
  const name = names[index % names.length];

  return { id: `stress-prompt-${index}`, command: `${name}-${index}`, title: `${name} ${index}`, description: 'A very long description of a saved prompt that explains in detail what it does and when to use it', text: `${name}\n\n` };
});

const stressFiles = (): ContextSource[] => Array.from({ length: 120 }, (_, index) => ({
  id: `stress-source-${index}`,
  kind: 'file',
  name: index % 2 === 0 ? `quarterly-financial-report-for-the-board-of-directors-final-version-${index}.pdf` : `تقرير-${index}.md`,
  detail: 'PDF · 9.9 MB',
}));

export const composerData = (scenario: string): ComposerData => {
  if (scenario === 'empty') return { prompts: [], files: [] };
  if (scenario === 'stress') return { prompts: stressPrompts(), files: stressFiles() };

  return { prompts, files };
};

const memories = (): Memory[] => [
  { id: 'memory-1', text: 'Works on the design system team and writes most components in TypeScript.', createdAt: ago(2) },
  { id: 'memory-2', text: 'Prefers short answers first, details after.', createdAt: ago(5) },
  { id: 'memory-3', text: 'The mobile app ships every two weeks, on Tuesdays.', createdAt: ago(9) },
  { id: 'memory-4', text: 'Uses metric units and 24-hour time.', createdAt: ago(14) },
  { id: 'memory-5', text: 'Team plan pricing is $11 per seat per month.', createdAt: ago(21) },
];

const stressMemories = (): Memory[] => Array.from({ length: 120 }, (_, index) => ({
  id: `stress-memory-${index}`,
  text: [
    'Is responsible for the enterprise customer onboarding and migration program for the EMEA region, which includes quarterly reviews with every regional lead and the board.',
    'يفضل الإجابات القصيرة باللغة العربية',
    '日本語での回答を好む',
    'maximiliana.alexandrovna.konstantinopolskaya-featherstonehaugh@subdomain.example-enterprise.com',
    'Q',
  ][index % 5],
  createdAt: ago(index),
}));

export const memoryList = (scenario: string): Memory[] => {
  if (scenario === 'empty') return [];
  if (scenario === 'stress') return stressMemories();

  return memories();
};
