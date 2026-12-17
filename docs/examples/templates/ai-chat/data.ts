import { assistantMessage, userMessage, ago } from './fixtures/common';
import { fixReply, researchReply, researchThread, stressRunThread } from './fixtures/runs';
import { fileTableReply, parseCsv, stressTableThread, tableFromFile, tableReply, tableThread } from './fixtures/tables';
import { branchThread, composerData, memoryList, projectDetails, stressBranchThread } from './fixtures/workspace';

export { csvFile as csvAttachment } from './fixtures/tables';

export type Scenario = 'default' | 'empty' | 'loading' | 'error' | 'stress';

export type ModelId = 'vega-2' | 'vega-2-mini' | 'vega-2-reasoning';

export type Feedback = 'like' | 'dislike' | null;

export type Block =
  | { kind: 'paragraph', text: string }
  | { kind: 'heading', text: string }
  | { kind: 'list', items: string[] }
  | { kind: 'code', language: string, code: string };

export interface Model {
  id: ModelId
  name: string
  description: string
  badge?: string
}

export interface Conversation {
  id: string
  title: string
  updatedAt: Date
  pinned: boolean
  snippet?: string
  projectId?: string
  temporary?: boolean
}

export interface Project {
  id: string
  name: string
  chats: number
}

export interface Account {
  name: string
  email: string
  initials?: string
  plan: string
}

export interface FileInfo {
  id: string
  name: string
  size: number
  type: string
  file?: File
}

export interface Source {
  id: string
  title: string
  site: string
  url: string
  snippet: string
}

export interface Reasoning {
  seconds: number
  steps: string[]
}

export interface TableColumn {
  key: string
  label: string
  numeric: boolean
}

export type TableCell = string | number;

export interface TableData {
  columns: TableColumn[]
  rows: TableCell[][]
}

export interface ArtifactVersion {
  summary: string
  code: string
  blocks?: Block[]
  table?: TableData
}

export interface Artifact {
  id: string
  template: 'usage-meter' | 'launch-plan' | 'stress' | 'table'
  title: string
  kind: 'code' | 'document' | 'table'
  language: string
  versions: ArtifactVersion[]
}

export interface ContextItem {
  id: string
  kind: 'file' | 'project'
  name: string
}

export interface BranchVersion {
  text: string
  files: FileInfo[]
  context: ContextItem[]
  after: Message[]
}

export interface Branch {
  versions: BranchVersion[]
  index: number
}

export interface UserMessage {
  id: string
  role: 'user'
  text: string
  files: FileInfo[]
  context?: ContextItem[]
  branch?: Branch
  failed?: boolean
}

export type StepKind = 'search' | 'read' | 'code' | 'edit' | 'email';

export type StepStatus = 'running' | 'waiting' | 'done' | 'failed' | 'denied' | 'stopped';

export type Decision = 'once' | 'always' | 'auto' | 'denied';

export interface ApprovalRequest {
  action: string
  label: string
  title: string
  target: string
  summary: string
  consequence: string
}

export interface StepPlan {
  id: string
  kind: StepKind
  label: string
  activeLabel: string
  detail?: string
  seconds: number
  error?: string
  approval?: ApprovalRequest
}

export interface Step extends StepPlan {
  status: StepStatus
  decision?: Decision
}

export interface RunPlan {
  steps: StepPlan[]
  deniedBlocks: Block[]
}

export interface AssistantMessage {
  id: string
  role: 'assistant'
  model: ModelId
  status: 'thinking' | 'working' | 'streaming' | 'done' | 'stopped'
  blocks: Block[]
  reasoning?: Reasoning
  steps?: Step[]
  sources: Source[]
  artifactId?: string
  artifactVersion?: number
  followUps?: string[]
  feedback: Feedback
}

export type Message = UserMessage | AssistantMessage;

export interface Thread {
  messages: Message[]
  artifacts: Artifact[]
}

export interface Reply {
  blocks: Block[]
  reasoning?: Reasoning
  sources: Source[]
  artifact?: Artifact
  run?: RunPlan
  followUps?: string[]
}

export interface KnowledgeFile {
  id: string
  name: string
  size: number
  type: string
  status: 'ready' | 'uploading' | 'failed'
  progress: number
  error?: string
  file?: File
}

export interface ProjectDetails {
  instructions: string
  files: KnowledgeFile[]
}

export interface Memory {
  id: string
  text: string
  createdAt: Date
}

export interface SavedPrompt {
  id: string
  command: string
  title: string
  description: string
  text: string
}

export interface ContextSource {
  id: string
  kind: 'file' | 'project'
  name: string
  detail: string
}

export interface ComposerData {
  prompts: SavedPrompt[]
  files: ContextSource[]
}

export interface Settings {
  temperature: number
  instructions: string
  memory: boolean
  showReasoning: boolean
  appearance: 'light' | 'dark' | 'system'
}

export interface SendRequest {
  text: string
  files: FileInfo[]
  model: ModelId
  tools: string[]
  attempt: number
}

export const models: Model[] = [
  { id: 'vega-2', name: 'Vega 2', description: 'Balanced for everyday work' },
  { id: 'vega-2-mini', name: 'Vega 2 Mini', description: 'Fastest answers for quick tasks' },
  { id: 'vega-2-reasoning', name: 'Vega 2 Reasoning', description: 'Thinks longer on hard problems', badge: 'New' },
];

export const instructionsLimit = 1500;

export const defaultSettings: Settings = {
  temperature: 0.7,
  instructions: 'Answer briefly first, then add details. Prefer TypeScript in code examples.',
  memory: true,
  showReasoning: true,
  appearance: 'system',
};

export const projectInstructionsLimit = 4000;

export const knowledgeLimit = 20_000_000;

export interface Suggestion {
  id: string
  title: string
  description: string
  prompt: string
  file?: string
}

export const suggestions: Suggestion[] = [
  { id: 'component', title: 'Build a React component', description: 'A usage meter with a warning state', prompt: 'Build a React component that shows API usage against a monthly limit.' },
  { id: 'research', title: 'Research and email', description: 'Competitor pricing, sent to the team', prompt: 'Research how three competitors price their team plans and email a summary to team@example.com.' },
  { id: 'csv', title: 'Analyze a spreadsheet', description: 'Sort and chart regional sales', prompt: 'Analyze this CSV and show which regions and plans bring the most revenue.', file: 'regional-sales.csv' },
  { id: 'compare', title: 'Compare with sources', description: 'Popover API vs. a custom overlay', prompt: 'Compare the Popover API with a custom overlay and search for current browser support.' },
];

const meterV1 = `import { Card, Meter, MeterTrack, Text } from '@vega-ui/react';

interface UsageMeterProps {
  used: number
  limit: number
}

const count = new Intl.NumberFormat('en-US');

export function UsageMeter({ used, limit }: UsageMeterProps) {
  return (
    <Card size='sm'>
      <Text textStyle='label'>API requests</Text>
      <Meter value={used} max={limit} aria-label='API requests'>
        <MeterTrack />
      </Meter>
      <Text textStyle='body-sm'>
        {count.format(used)} of {count.format(limit)}
      </Text>
    </Card>
  );
}
`;

const meterV2 = `import { Badge, Card, Meter, MeterTrack, Text } from '@vega-ui/react';

interface UsageMeterProps {
  used: number
  limit: number
  warnAt?: number
}

const count = new Intl.NumberFormat('en-US');

export function UsageMeter({ used, limit, warnAt = 0.8 }: UsageMeterProps) {
  const share = used / limit;
  const warning = share >= warnAt;

  return (
    <Card size='sm'>
      <div className='header'>
        <Text textStyle='label'>API requests</Text>
        {warning && <Badge variant='warning'>Near limit</Badge>}
      </div>
      <Meter value={used} max={limit} high={limit * warnAt} optimum={0}>
        <MeterTrack />
      </Meter>
      <Text textStyle='body-sm'>
        {count.format(used)} of {count.format(limit)}
      </Text>
    </Card>
  );
}
`;

const meterV3 = `import { Badge, Card, Meter, MeterTrack, Text } from '@vega-ui/react';

interface UsageMeterProps {
  used: number
  limit: number
  warnAt?: number
  compact?: boolean
}

const count = new Intl.NumberFormat('en-US', { notation: 'compact' });
const percent = new Intl.NumberFormat('en-US', { style: 'percent' });

export function UsageMeter({ used, limit, warnAt = 0.8, compact = false }: UsageMeterProps) {
  const share = used / limit;
  const warning = share >= warnAt;
  const meter = (
    <Meter value={used} max={limit} high={limit * warnAt} optimum={0} aria-label='API requests'>
      <MeterTrack />
    </Meter>
  );

  if (compact) {
    return (
      <div className='compact'>
        <Text textStyle='caption'>{percent.format(share)}</Text>
        {meter}
      </div>
    );
  }

  return (
    <Card size='sm'>
      <div className='header'>
        <Text textStyle='label'>API requests</Text>
        {warning && <Badge variant='warning'>Near limit</Badge>}
      </div>
      {meter}
      <Text textStyle='body-sm'>
        {count.format(used)} of {count.format(limit)} this month
      </Text>
    </Card>
  );
}
`;

const usageMeter: Artifact = {
  id: 'usage-meter',
  template: 'usage-meter',
  title: 'UsageMeter.tsx',
  kind: 'code',
  language: 'tsx',
  versions: [
    { summary: 'Basic meter', code: meterV1 },
    { summary: 'Warning state', code: meterV2 },
    { summary: 'Compact variant', code: meterV3 },
  ],
};

const planBlocksV1: Block[] = [
  { kind: 'heading', text: 'Mobile app 4.0 launch' },
  { kind: 'paragraph', text: 'Release the redesigned app to all users in three waves, with a rollback path at every step.' },
  { kind: 'heading', text: 'Timeline' },
  { kind: 'list', items: ['Week 1: internal build for the whole company', 'Week 2: 10% of users, crash-free rate above 99.5%', 'Week 3: everyone, with the release notes in the app'] },
];

const planBlocksV2: Block[] = [
  { kind: 'heading', text: 'Mobile app 4.0 launch' },
  { kind: 'paragraph', text: 'Release the redesigned app to all users in three waves, with a rollback path at every step. Support and marketing start one week before the public release.' },
  { kind: 'heading', text: 'Timeline' },
  { kind: 'list', items: ['Week 1: internal build for the whole company', 'Week 2: 10% of users, crash-free rate above 99.5%', 'Week 3: everyone, with the release notes in the app'] },
  { kind: 'heading', text: 'Owners' },
  { kind: 'list', items: ['Release: Jordan, mobile lead', 'Support articles: Priya, support', 'Announcement: Sam, marketing'] },
  { kind: 'heading', text: 'Risks' },
  { kind: 'paragraph', text: 'Login changes affect every user. Keep the old flow behind a remote flag until week 3 ends.' },
];

export const blocksToMarkdown = (blocks: Block[]) => blocks.map((block) => {
  if (block.kind === 'heading') return `## ${block.text}`;
  if (block.kind === 'list') return block.items.map((item) => `- ${item}`).join('\n');
  if (block.kind === 'code') return `\`\`\`${block.language}\n${block.code}\n\`\`\``;

  return block.text;
}).join('\n\n');

const launchPlan: Artifact = {
  id: 'launch-plan',
  template: 'launch-plan',
  title: 'Launch plan.md',
  kind: 'document',
  language: 'markdown',
  versions: [
    { summary: 'First draft', code: blocksToMarkdown(planBlocksV1), blocks: planBlocksV1 },
    { summary: 'Owners and risks', code: blocksToMarkdown(planBlocksV2), blocks: planBlocksV2 },
  ],
};

const meterSources: Source[] = [
  { id: 's1', title: 'The meter element', site: 'developer.example.org', url: 'https://developer.example.org/docs/html/meter', snippet: 'Represents a scalar value within a known range, or a fractional value.' },
  { id: 's2', title: 'Intl.NumberFormat with compact notation', site: 'docs.example.com', url: 'https://docs.example.com/intl/number-format#compact', snippet: 'Formats 1,284,120 as 1.3M in English and adapts to the locale.' },
  { id: 's3', title: 'Meter and progress, when to use which', site: 'a11y.example.net', url: 'https://a11y.example.net/patterns/meter-vs-progress', snippet: 'A progress bar shows a task moving to completion; a meter shows a measurement.' },
];

const searchSources: Source[] = [
  { id: 's4', title: 'Popover API', site: 'developer.example.org', url: 'https://developer.example.org/docs/web/api/popover-api', snippet: 'Shows content in the top layer with light dismiss, without any script.' },
  { id: 's5', title: 'Browser support tables: popover', site: 'support.example.com', url: 'https://support.example.com/features/popover', snippet: 'Supported in all current desktop and mobile browsers.' },
  { id: 's6', title: 'Building overlays without z-index wars', site: 'blog.example.dev', url: 'https://blog.example.dev/overlays-top-layer', snippet: 'Why the top layer removes the need for portals and stacking hacks.' },
];

const meterReply = (): Reply => ({
  reasoning: {
    seconds: 12,
    steps: [
      'The user needs usage against a limit, so a meter fits better than a progress bar: the value is a measurement, not a task that completes.',
      'The warning should depend on a share of the limit, not a fixed number, so it works for every plan. 80% is a common default; I will make it a prop.',
      'Large numbers need formatting. Intl.NumberFormat keeps it locale aware without a dependency.',
    ],
  },
  blocks: [
    { kind: 'paragraph', text: 'Here is a `UsageMeter` built only from Vega UI parts. It takes `used` and `limit`, formats both with `Intl.NumberFormat`, and switches to a warning once usage passes a share of the limit.' },
    { kind: 'list', items: ['`Meter` reports the value to assistive technology, so the bar reads as a measurement.', 'The warning threshold is the `warnAt` prop, `0.8` by default.', 'Tabular figures keep the label from jumping as the number grows.'] },
    { kind: 'code', language: 'tsx', code: '<UsageMeter used={1284120} limit={2000000} warnAt={0.8} />' },
    { kind: 'paragraph', text: 'The complete file is open in the panel, with a live preview you can drag.' },
  ],
  sources: meterSources,
  artifact: usageMeter,
  followUps: ['Add a loading state', 'Write tests for UsageMeter', 'Show usage per day'],
});

const compactReply = (): Reply => ({
  reasoning: {
    seconds: 6,
    steps: [
      'In a narrow sidebar the title and the card add noise. The bar and one number are enough.',
      'A percentage reads faster than two large numbers, and compact notation keeps the full label short where it is shown.',
    ],
  },
  blocks: [
    { kind: 'paragraph', text: 'Added a `compact` prop. In the sidebar the meter drops the card and the title, and shows the share next to the bar.' },
    { kind: 'list', items: ['`compact` hides the title and the card surface.', 'Numbers switch to `notation: \'compact\'`, so `1,284,120` reads as `1.3M`.'] },
    { kind: 'code', language: 'tsx', code: '<nav className=\'sidebar\'>\n  <UsageMeter used={used} limit={limit} compact />\n</nav>' },
  ],
  sources: [meterSources[1], meterSources[2]],
  artifact: usageMeter,
  followUps: ['Animate the bar when it changes', 'Add a tooltip with exact numbers', 'Write tests for the compact variant'],
});

const planReply = (): Reply => ({
  blocks: [
    { kind: 'paragraph', text: 'Here is a first draft. I kept it to one page so the team can review it in a single pass.' },
    { kind: 'list', items: ['A three-week rollout with a clear exit criterion for each wave', 'Owners for release, support and the announcement', 'One open risk, with the mitigation next to it'] },
    { kind: 'paragraph', text: 'Open the document to read it in full, switch between drafts, or copy it as Markdown.' },
  ],
  sources: [],
  artifact: launchPlan,
  followUps: ['Add a support checklist', 'Shorten it to five lines'],
});

const explainReply = (): Reply => ({
  blocks: [
    { kind: 'paragraph', text: 'CSS anchor positioning lets one element place itself relative to another, with no script measuring either of them.' },
    { kind: 'list', items: ['Name the anchor with `anchor-name: --trigger`.', 'Point the floating element at it with `position-anchor: --trigger`.', 'Place it with `position-area: bottom` or the `anchor()` function in an inset.'] },
    { kind: 'code', language: 'css', code: '.trigger {\n  anchor-name: --trigger;\n}\n\n.tooltip {\n  position: absolute;\n  position-anchor: --trigger;\n  position-area: top;\n  position-try-fallbacks: flip-block;\n}' },
    { kind: 'paragraph', text: '`position-try-fallbacks` flips the tooltip below the trigger when there is no room above, which used to need a resize observer.' },
  ],
  sources: [],
});

const compareReply = (): Reply => ({
  blocks: [
    { kind: 'paragraph', text: 'For most menus, tooltips and pickers, the Popover API is now the better default. A custom overlay still wins when you need full control over focus or a modal backdrop.' },
    { kind: 'list', items: ['Popover: top layer, light dismiss and `Escape` for free, no portal or `z-index`.', 'Custom overlay: any behavior you like, but you own focus return, stacking and scroll locking.', 'Modal flows: use a `dialog` element with `showModal()`, not a popover.'] },
    { kind: 'paragraph', text: 'Current versions of every major browser support `popover`. Anchor positioning is newer, so keep a simple fallback position for older browsers.' },
  ],
  sources: searchSources,
  followUps: ['Show a popover example', 'What about anchor positioning support?'],
});

const genericReplies: Block[][] = [
  [
    { kind: 'paragraph', text: 'Here is how I would approach it.' },
    { kind: 'list', items: ['Start with the smallest version that solves the problem.', 'Write down what "done" means before changing anything.', 'Check the result with someone who will use it.'] },
    { kind: 'paragraph', text: 'If you share more detail, like the audience or a deadline, I can make this more specific.' },
  ],
  [
    { kind: 'paragraph', text: 'Let me take another angle on this.' },
    { kind: 'list', items: ['List the constraints first: time, people and what cannot change.', 'Pick the one outcome that matters most this week.', 'Leave the rest in a short backlog, so nothing gets lost.'] },
    { kind: 'paragraph', text: 'Tell me which part you want to go deeper on.' },
  ],
];

const openers = [
  'Here is another take, with the same structure and a different emphasis.',
  'A second version, slightly shorter and more direct.',
];

const matches = (text: string, words: string[]) => {
  const lower = text.toLowerCase();

  return words.some((word) => lower.includes(word));
};

const copyArtifact = (artifact: Artifact): Artifact => ({ ...artifact, id: `${artifact.template}-${Date.now()}` });

export const createReply = ({ text, files, model, tools, attempt }: SendRequest): Reply => {
  let reply: Reply;
  const csv = files.find((file) => file.name.toLowerCase().endsWith('.csv'));
  if (csv) {
    reply = tableReply(csv.name);
  } else if (matches(text, ['email', 'research', 'competitor'])) {
    reply = researchReply();
  } else if (matches(text, ['failing', 'fix the', 'bug'])) {
    reply = fixReply();
  } else if (matches(text, ['compact', 'sidebar variant'])) {
    reply = compactReply();
  } else if (matches(text, ['component', 'react', 'button', 'card', 'tsx', 'hook', 'meter'])) {
    reply = { ...meterReply(), artifact: copyArtifact(usageMeter) };
  } else if (matches(text, ['plan', 'draft', 'write', 'document', 'email', 'notes', 'outline', 'proposal'])) {
    reply = { ...planReply(), artifact: copyArtifact(launchPlan) };
  } else if (matches(text, ['compare', 'search', 'latest', 'support', 'versus', ' vs'])) {
    reply = compareReply();
  } else if (matches(text, ['explain', 'css', 'how does', 'how do', 'what is'])) {
    reply = explainReply();
  } else {
    reply = { blocks: genericReplies[attempt % genericReplies.length], sources: [] };
  }

  if (attempt > 0) {
    const opener: Block = { kind: 'paragraph', text: openers[(attempt - 1) % openers.length] };
    reply = { ...reply, blocks: [opener, ...reply.blocks] };
  }

  if (tools.includes('search') && reply.sources.length === 0) reply = { ...reply, sources: searchSources };

  const thinks = tools.includes('reasoning') || model === 'vega-2-reasoning';
  if (reply.run) return { ...reply, reasoning: undefined };
  if (thinks && !reply.reasoning) {
    reply = {
      ...reply,
      reasoning: {
        seconds: 4 + (text.length % 9),
        steps: ['I should answer the question directly first, then add the details that change the decision.', 'An example will make it concrete, so I will include one short snippet or list.'],
      },
    };
  }
  if (!thinks) reply = { ...reply, reasoning: undefined };

  return reply;
};

export const titleFromPrompt = (text: string) => {
  const words = text.trim().split(/\s+/).slice(0, 6).join(' ');
  if (words === '') return 'New chat';

  return words.replace(/[.,!?;:]+$/, '');
};

const defaultConversations = (): Conversation[] => [
  { id: 'usage-meter', title: 'Usage meter component', updatedAt: ago(0, 0), pinned: false, snippet: 'Added a compact prop. In the sidebar the meter drops the card and the title.', projectId: 'design-system' },
  { id: 'research', title: 'Team plan pricing research', updatedAt: ago(0, 1), pinned: false, snippet: 'Three of the four competitors price the team plan per seat, with a discount from ten seats.', projectId: 'research' },
  { id: 'signups', title: 'Q3 signups by region', updatedAt: ago(0, 2), pinned: false, snippet: 'EMEA grew fastest this quarter, up 18% on Q2, while North America stayed flat.', projectId: 'research' },
  { id: 'roadmap', title: 'Q3 roadmap summary', updatedAt: ago(0, 2), pinned: false, snippet: 'Q3 has three themes: onboarding, usage-based billing and the mobile beta.' },
  { id: 'regex', title: 'Regex for order numbers', updatedAt: ago(0, 5), pinned: false, snippet: 'This pattern matches ORD- followed by six digits and rejects anything longer.' },
  { id: 'brand-voice', title: 'Brand voice guidelines', updatedAt: ago(12), pinned: true, snippet: 'Write like a helpful colleague: short sentences, plain words, no exclamation marks.' },
  { id: 'release-notes', title: 'Release notes template', updatedAt: ago(20), pinned: true, snippet: 'Start with what changed for the user, then link to the details for developers.', projectId: 'mobile-app' },
  { id: 'launch', title: 'Launch plan for the mobile app', updatedAt: ago(1), pinned: false, snippet: 'Here is a first draft. I kept it to one page so the team can review it in a single pass.', projectId: 'mobile-app' },
  { id: 'anchor', title: 'Explain CSS anchor positioning', updatedAt: ago(2), pinned: false, snippet: 'CSS anchor positioning lets one element place itself relative to another.', projectId: 'design-system' },
  { id: 'agenda', title: 'Weekly sync agenda', updatedAt: ago(3), pinned: false, snippet: 'Wins of the week, blockers, then one decision to make before Friday.' },
  { id: 'sql', title: 'SQL for churned accounts', updatedAt: ago(4), pinned: false, snippet: 'Join accounts to subscriptions and keep the ones cancelled in the last 90 days.', projectId: 'research' },
  { id: 'onboarding', title: 'Rewrite onboarding emails', updatedAt: ago(6), pinned: false, snippet: 'The new welcome email leads with one task the user can finish in two minutes.' },
  { id: 'oklch', title: 'Color tokens in oklch', updatedAt: ago(9), pinned: false, snippet: 'oklch keeps lightness even across hues, so tints line up without manual tweaks.', projectId: 'design-system' },
  { id: 'interview', title: 'Interview questions for designers', updatedAt: ago(15), pinned: false, snippet: 'Ask about a decision they changed their mind on, and what made them change it.', projectId: 'research' },
  { id: 'script', title: 'Rename variables in a script', updatedAt: ago(24), pinned: false, snippet: 'Renamed 42 variables to camelCase and kept the public names as they were.' },
  { id: 'itinerary', title: 'Conference trip itinerary', updatedAt: ago(40), pinned: false, snippet: 'Day one is travel and check-in, talks start on day two at nine.' },
];

const defaultProjects: Project[] = [
  { id: 'design-system', name: 'Design system', chats: 3 },
  { id: 'mobile-app', name: 'Mobile app', chats: 2 },
  { id: 'research', name: 'Research', chats: 4 },
];

const stressTitles = [
  'A very long conversation title about migrating the whole billing platform to the new event pipeline without any downtime for customers',
  'ملخص اجتماع فريق التصميم الأسبوعي حول نظام الألوان الجديد',
  '新しいデザインシステムのトークン命名規則についての長い議論とその結論',
  'Очень длинное название беседы про миграцию базы данных без простоя и потери данных',
  '🚀 Launch checklist ✅ with emoji everywhere 🎉🎉🎉',
  'Q',
  'Supercalifragilisticexpialidocious_unbreakable_identifier_without_spaces_0123456789',
  '数据库性能优化方案对比',
  'Résumé review — naïve café façade',
];

const stressConversations = (): Conversation[] => {
  const list: Conversation[] = [
    { id: 'stress-thread', title: stressTitles[0], updatedAt: ago(0), pinned: false, snippet: 'I found 1,234 failed partitions out of 9,999,999 rows checked. The key is billing_events_partition_identifier_with_a_very_long_name_0123456789.', projectId: 'stress-project-0' },
    { id: 'stress-run', title: 'Agent run with twenty-four steps across every migration log in every region of the platform', updatedAt: ago(0), pinned: false, projectId: 'stress-project-0' },
    { id: 'stress-table', title: 'every-account-export-with-a-very-long-file-name-2026-12-final-final-v12.csv', updatedAt: ago(0), pinned: false, projectId: 'stress-project-0' },
    { id: 'stress-branches', title: 'Twelve versions of the migration announcement', updatedAt: ago(0), pinned: false },
  ];
  for (let index = 4; index < 300; index++) {
    list.push({
      id: `stress-${index}`,
      title: `${stressTitles[index % stressTitles.length]}${index % 3 === 0 ? ` #${index}` : ''}`,
      updatedAt: ago(Math.floor(index / 6), index % 24),
      pinned: index % 37 === 0,
      snippet: stressTitles[(index + 3) % stressTitles.length],
      projectId: index % 5 === 0 ? `stress-project-${index % 4}` : undefined,
    });
  }

  return list;
};

const stressProjects = (): Project[] => [
  { id: 'stress-project-0', name: 'Enterprise customer onboarding and migration program for the EMEA region', chats: 1234 },
  { id: 'stress-project-1', name: 'تجربة المستخدم', chats: 9999999 },
  { id: 'stress-project-2', name: 'X', chats: 1 },
  { id: 'stress-project-3', name: 'プロジェクト管理と長期的な計画', chats: 48 },
];

const defaultAccount: Account = { name: 'Alex Morgan', email: 'alex@example.com', initials: 'AM', plan: 'Pro' };

const stressAccount: Account = {
  name: 'Maximiliana Alexandrovna Konstantinopolskaya-Featherstonehaugh',
  email: 'maximiliana.alexandrovna.konstantinopolskaya-featherstonehaugh@subdomain.example-enterprise.com',
  plan: 'Enterprise',
};


const meterThread = (): Thread => {
  const first = { ...meterReply(), artifact: { ...usageMeter, versions: usageMeter.versions.slice(0, 2) } };

  return {
    messages: [
      userMessage('m1', 'Build a React component that shows API usage against a monthly limit. It should warn when usage passes 80%.', [
        { id: 'f1', name: 'usage-spec.pdf', size: 248_000, type: 'application/pdf' },
      ]),
      assistantMessage('m2', 'vega-2-reasoning', first, 'like'),
      userMessage('m3', 'Nice. Can you add a compact variant for the sidebar?'),
      { ...assistantMessage('m4', 'vega-2-reasoning', compactReply()), artifactVersion: 2 },
    ],
    artifacts: [usageMeter],
  };
};

const shortThread = (conversation: Conversation): Thread => ({
  messages: [
    userMessage(`${conversation.id}-1`, conversation.title),
    assistantMessage(`${conversation.id}-2`, 'vega-2', { blocks: genericReplies[0], sources: [] }),
  ],
  artifacts: [],
});

const hugeCode = () => {
  const lines = ['export const migrationSteps = ['];
  for (let index = 0; index < 160; index++) {
    lines.push(`  { step: ${index}, table: 'billing_events_partition_${index}', query: 'INSERT INTO billing_events_v2 SELECT * FROM billing_events WHERE partition_key = ${index} AND created_at < NOW() - INTERVAL 30 DAY ORDER BY created_at ASC LIMIT 500000', retries: 3 },`);
  }
  lines.push('];');

  return lines.join('\n');
};

const stressArtifact = (): Artifact => ({
  id: 'stress-artifact',
  template: 'stress',
  title: 'billing-events-partition-migration-plan-with-a-very-long-file-name-v12-final-final.ts',
  kind: 'code',
  language: 'ts',
  versions: Array.from({ length: 12 }, (_, index) => ({ summary: `Revision ${index + 1}`, code: hugeCode() })),
});

const stressThread = (): Thread => {
  const files: FileInfo[] = Array.from({ length: 14 }, (_, index) => ({
    id: `stress-file-${index}`,
    name: index % 2 === 0
      ? `quarterly-financial-report-for-the-board-of-directors-final-version-${index}-with-comments.pdf`
      : `تقرير-${index}-スクリーンショット-${index}.png`,
    size: 9_999_999 * (index + 1),
    type: index % 2 === 0 ? 'application/pdf' : 'image/png',
  }));
  const artifact = stressArtifact();

  return {
    messages: [
      userMessage(
        'stress-1',
        `Please review the migration log at https://storage.example.com/exports/2026/12/billing-events-partition-migration-log-with-an-extremely-long-path-and-no-breaks-0123456789abcdef0123456789abcdef0123456789abcdef.json and tell me which partitions failed. ${'The job ran overnight across every region and I need a summary for the incident review, including counts and the time each step took. '.repeat(6)}Спасибо! 谢谢! شكرا! 🙏`,
        files,
      ),
      assistantMessage('stress-2', 'vega-2-reasoning', {
        reasoning: { seconds: 9999, steps: Array.from({ length: 8 }, (_, index) => `Step ${index + 1}: checking partition group ${index} against the expected row counts in billing_events_v2 and the source table, then comparing durations.`) },
        blocks: [
          { kind: 'paragraph', text: 'I found 1,234 failed partitions out of 9,999,999 rows checked. The key is `billing_events_partition_identifier_with_a_very_long_name_0123456789`. Here is the full plan:' },
          { kind: 'code', language: 'ts', code: hugeCode() },
          { kind: 'list', items: Array.from({ length: 6 }, (_, index) => `Partition ${index * 1000 + 17}: timed out after 9,999 s on https://db-replica-${index}.internal.example.com/very/long/unbreakable/path/segment/0123456789`) },
        ],
        sources: Array.from({ length: 9 }, (_, index) => ({
          id: `stress-source-${index}`,
          title: index % 2 === 0 ? 'An extremely long source title that goes on and on about database partition migrations at scale' : 'مصدر عربي طويل جدا',
          site: `very-long-subdomain-name-${index}.documentation.example.com`,
          url: `https://very-long-subdomain-name-${index}.documentation.example.com/articles/partition-migrations/${'segment/'.repeat(8)}`,
          snippet: 'A snippet of the source that explains how partitions are migrated without downtime.',
        })),
        artifact,
      }),
    ],
    artifacts: [artifact],
  };
};

const formatTime = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

const formatWeekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' });

const formatShortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

const formatFullDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const daysAgo = (date: Date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);

  return Math.round((today.getTime() - day.getTime()) / (24 * 60 * 60 * 1000));
};

export const dateLabel = (date: Date) => {
  const days = daysAgo(date);
  if (days === 0) return formatTime.format(date);
  if (days === 1) return 'Yesterday';
  if (days < 7) return formatWeekday.format(date);
  if (date.getFullYear() === new Date().getFullYear()) return formatShortDate.format(date);

  return formatFullDate.format(date);
};

export const formatCount = new Intl.NumberFormat('en-US');

export const snippetOf = (blocks: Block[]) => {
  const first = blocks.find((block) => block.kind === 'paragraph');

  return first?.kind === 'paragraph' ? first.text.replaceAll('`', '') : undefined;
};

export const blocksToText = (blocks: Block[]) => blocks.map((block) => {
  if (block.kind === 'list') return block.items.map((item) => `• ${item}`).join('\n');
  if (block.kind === 'code') return block.code;

  return block.text;
}).join('\n\n');

const wait = (milliseconds: number) => new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

const never = () => new Promise<never>(() => undefined);

type RequestKind = 'history' | 'thread' | 'send' | 'settings' | 'project' | 'instructions' | 'upload' | 'share' | 'memories' | 'forget' | 'composer';

const requestKinds: RequestKind[] = ['history', 'thread', 'send', 'settings', 'project', 'instructions', 'upload', 'share', 'memories', 'forget', 'composer'];

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

const tableFromAttachment = async (files: FileInfo[]) => {
  const csv = files.find((file) => file.file && file.name.toLowerCase().endsWith('.csv'));
  if (!csv?.file) return null;

  const text = await csv.file.text();

  return tableFromFile(csv.name, parseCsv(text));
};

export interface History {
  conversations: Conversation[]
  projects: Project[]
  account: Account
}

export const createApi = (scenario: Scenario) => {
  const failing = new Set<RequestKind>(scenario === 'error' ? requestKinds : []);

  const request = async <T>(kind: RequestKind, latency: number, retry: boolean, value: () => T): Promise<T> => {
    if (scenario === 'loading' && kind !== 'settings') return never();

    await wait(latency);
    if (retry) failing.delete(kind);
    if (failing.has(kind)) throw new Error(`The ${kind} request failed`);

    return value();
  };

  const history = (): History => {
    if (scenario === 'empty') return { conversations: [], projects: [], account: defaultAccount };
    if (scenario === 'stress') return { conversations: stressConversations(), projects: stressProjects(), account: stressAccount };

    return { conversations: defaultConversations(), projects: defaultProjects, account: defaultAccount };
  };

  const thread = (conversation: Conversation): Thread => {
    if (conversation.id === 'usage-meter') return meterThread();
    if (conversation.id === 'research') return researchThread();
    if (conversation.id === 'signups') return tableThread();
    if (conversation.id === 'onboarding') return branchThread();
    if (conversation.id === 'stress-thread') return stressThread();
    if (conversation.id === 'stress-run') return stressRunThread();
    if (conversation.id === 'stress-table') return stressTableThread();
    if (conversation.id === 'stress-branches') return stressBranchThread();

    return shortThread(conversation);
  };

  const send = async (sendRequest: SendRequest, retry = false) => {
    const fileTable = await tableFromAttachment(sendRequest.files);

    return request('send', 900, retry, () => (fileTable ? fileTableReply(fileTable) : createReply(sendRequest)));
  };

  return {
    loadHistory: (retry = false) => request('history', 500, retry, history),
    loadThread: (conversation: Conversation, retry = false) => request('thread', 400, retry, () => thread(conversation)),
    send,
    saveSettings: (settings: Settings, retry = false) => request('settings', 600, retry, () => settings),
    loadProject: (projectId: string, retry = false) => request('project', 500, retry, () => projectDetails(projectId, scenario === 'stress')),
    saveInstructions: (instructions: string, retry = false) => request('instructions', 600, retry, () => instructions),
    upload: (retry = false) => request('upload', 300, retry, () => true),
    createShareLink: (conversation: Conversation, retry = false) => request('share', 700, retry, () => {
      if (scenario === 'stress') return `https://chat.example.com/share/${slugify(conversation.title)}-0123456789abcdef0123456789abcdef0123456789abcdef`;

      return `https://chat.example.com/share/${slugify(conversation.title)}-7f3a9c`;
    }),
    loadMemories: (retry = false) => request('memories', 500, retry, () => memoryList(scenario)),
    forgetAll: (retry = false) => request('forget', 600, retry, () => true),
    loadComposerData: (retry = false) => request('composer', 400, retry, () => composerData(scenario)),
  };
};

export type Api = ReturnType<typeof createApi>;
