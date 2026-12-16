export type Scenario = 'default' | 'empty' | 'loading' | 'error' | 'stress';

export type PageIcon = 'doc' | 'map' | 'book' | 'notes' | 'pen' | 'gear' | 'users' | 'flag' | 'calendar' | 'spark';

export type PageStatus = 'draft' | 'review' | 'published' | 'archived';

export type Role = 'owner' | 'edit' | 'comment' | 'view';

export type BlockType =
  | 'paragraph'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'todo'
  | 'bullet'
  | 'quote'
  | 'code'
  | 'callout'
  | 'toggle'
  | 'file'
  | 'divider';

export interface Person {
  id: string
  name: string
  email: string
  avatar: string | null
}

export interface Workspace {
  id: string
  name: string
  members: number
}

export interface PageMeta {
  id: string
  title: string
  icon: PageIcon
  parentId: string | null
  favorite: boolean
  trashedAt: number | null
}

export interface Marks {
  bold: boolean
  italic: boolean
  code: boolean
}

export interface FileInfo {
  name: string
  size: number
  kind: 'image' | 'file'
  src: string | null
  blob: File | null
  progress: number
  failed: boolean
  failAt: number | null
}

export interface Block {
  id: string
  type: BlockType
  text: string
  detail: string
  checked: boolean
  marks: Marks
  file: FileInfo | null
}

export interface Comment {
  id: string
  authorId: string
  text: string
  at: number
}

export interface Thread {
  id: string
  blockId: string
  comments: Comment[]
}

export interface PageDoc {
  id: string
  status: PageStatus
  ownerId: string | null
  due: string
  tags: string[]
  editedAt: number
  editedBy: string
  viewers: string[]
  blocks: Block[]
  threads: Thread[]
}

export interface Version {
  id: string
  authorId: string
  at: number
  note: string
  blocks: Block[]
}

export interface Access {
  personId: string
  role: Role
}

export interface WorkspaceData {
  workspaces: Workspace[]
  meId: string
  people: Person[]
  pages: PageMeta[]
  recent: string[]
  startPageId: string
  tagSuggestions: string[]
}

export interface DocsApi {
  loadWorkspace: (attempt: number) => Promise<WorkspaceData>
  loadPage: (id: string, attempt: number) => Promise<PageDoc>
  savePage: (doc: PageDoc) => Promise<number>
  loadVersions: (id: string, attempt: number) => Promise<Version[]>
  loadAccess: (id: string, attempt: number) => Promise<Access[]>
  copyPage: (fromId: string, toId: string) => void
  invite: (emails: string[]) => Promise<void>
  uploadFails: () => boolean
  startPageId: string
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const statusLabels: Record<PageStatus, string> = {
  draft: 'Draft',
  review: 'In review',
  published: 'Published',
  archived: 'Archived',
};

export const roleLabels: Record<Role, string> = {
  owner: 'Owner',
  edit: 'Can edit',
  comment: 'Can comment',
  view: 'Can view',
};

const portrait = (hue: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='hsl(${hue} 60% 82%)'/><circle cx='32' cy='25' r='11' fill='hsl(${hue} 35% 42%)'/><path d='M12 64c1-13 9-21 20-21s19 8 20 21z' fill='hsl(${hue} 35% 42%)'/></svg>`)}`;

const diagram = (hue: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 72'><rect width='96' height='72' fill='hsl(${hue} 70% 92%)'/><rect x='10' y='14' width='30' height='18' rx='4' fill='hsl(${hue} 60% 62%)'/><rect x='56' y='14' width='30' height='18' rx='4' fill='hsl(${hue + 40} 60% 66%)'/><rect x='33' y='44' width='30' height='18' rx='4' fill='hsl(${hue + 80} 55% 64%)'/><path d='M25 32v6h48v-6M48 38v6' stroke='hsl(${hue} 30% 40%)' stroke-width='2' fill='none'/></svg>`)}`;

export const createId = () => crypto.randomUUID();

const noMarks: Marks = { bold: false, italic: false, code: false };

export const createBlock = (type: BlockType, text = '', extra: Partial<Block> = {}): Block => ({
  id: createId(),
  type,
  text,
  detail: '',
  checked: false,
  marks: noMarks,
  file: null,
  ...extra,
});

const storedFile = (name: string, size: number, kind: 'image' | 'file', src: string | null = null): FileInfo => ({
  name,
  size,
  kind,
  src,
  blob: null,
  progress: 100,
  failed: false,
  failAt: null,
});

const people: Person[] = [
  { id: 'maya', name: 'Maya Chen', email: 'maya@orbitlabs.example', avatar: portrait(210) },
  { id: 'omar', name: 'Omar Haddad', email: 'omar@orbitlabs.example', avatar: portrait(28) },
  { id: 'lena', name: 'Lena Fischer', email: 'lena@orbitlabs.example', avatar: null },
  { id: 'kenji', name: 'Kenji Watanabe', email: 'kenji@orbitlabs.example', avatar: portrait(150) },
  { id: 'sofia', name: 'Sofia Rossi', email: 'sofia@orbitlabs.example', avatar: portrait(330) },
  { id: 'daniel', name: 'Daniel Park', email: 'daniel@orbitlabs.example', avatar: null },
  { id: 'amara', name: 'Amara Okafor', email: 'amara@orbitlabs.example', avatar: portrait(265) },
  { id: 'ivan', name: 'Ivan Petrov', email: 'ivan@orbitlabs.example', avatar: null },
];

const page = (id: string, title: string, icon: PageIcon, parentId: string | null = null, favorite = false): PageMeta => ({
  id,
  title,
  icon,
  parentId,
  favorite,
  trashedAt: null,
});

const defaultPages = (now: number): PageMeta[] => [
  page('roadmap', 'Product roadmap', 'map', null, true),
  page('q1-themes', 'Q1 themes', 'flag', 'roadmap'),
  page('q2-themes', 'Q2 themes', 'flag', 'roadmap'),
  page('research', 'Research backlog', 'spark', 'roadmap'),
  page('onboarding', 'Onboarding guide', 'book', null, true),
  page('first-week', 'Your first week', 'calendar', 'onboarding'),
  page('tools', 'Tools and access', 'gear', 'onboarding'),
  page('who-to-ask', 'Who to ask', 'users', 'onboarding'),
  page('meetings', 'Meeting notes', 'notes'),
  page('sync-dec-9', 'Weekly sync', 'notes', 'meetings', true),
  page('sync-dec-2', 'Weekly sync, previous', 'notes', 'meetings'),
  page('design-review', 'Design review', 'notes', 'meetings'),
  page('principles', 'Design principles', 'pen'),
  page('voice', 'Voice and tone', 'pen', 'principles'),
  page('a11y', 'Accessibility checklist', 'doc', 'principles'),
  page('engineering', 'Engineering', 'gear'),
  page('release', 'Release process', 'doc', 'engineering'),
  page('on-call', 'On-call handbook', 'doc', 'engineering'),
  page('decisions', 'Architecture decisions', 'doc', 'engineering'),
  page('adr-storage', 'ADR 001: Local storage', 'doc', 'decisions'),
  page('adr-sync', 'ADR 002: Sync protocol', 'doc', 'decisions'),
  page('rituals', 'Team rituals', 'users'),
  { ...page('old-offsite', 'Offsite ideas', 'spark'), trashedAt: now - 3 * DAY },
  { ...page('draft-okrs', 'OKR draft', 'flag'), trashedAt: now - 9 * DAY },
];

const roadmapBlocks = (): Block[] => [
  createBlock('paragraph', 'This page tracks what we are building over the next two quarters and why. If it is not here, it is not planned.'),
  createBlock('callout', 'Dates below are targets, not promises. We check them again in every weekly sync.'),
  createBlock('heading1', 'Themes'),
  createBlock('heading2', 'Faster search'),
  createBlock('paragraph', 'Search should feel instant in workspaces with more than 10,000 pages. We move the title index to the client and keep the server for ranking.'),
  createBlock('bullet', 'Client-side index for titles and recent pages'),
  createBlock('bullet', 'Typo-tolerant matching'),
  createBlock('bullet', 'Search inside attached files'),
  createBlock('heading2', 'Shared views'),
  createBlock('paragraph', 'A view keeps its filters, sorting and layout, and anyone with access opens it with one link.'),
  createBlock('todo', 'Write the shared views brief', { checked: true }),
  createBlock('todo', 'Review the permissions model with the platform team'),
  createBlock('todo', 'Prototype view links in the sidebar'),
  createBlock('quote', 'Make the common case fast and the rare case possible.'),
  createBlock('heading3', 'Sync protocol'),
  createBlock('code', 'type Change = {\n  page: string\n  block: string\n  version: number\n  ops: Operation[]\n}\n\nexport const merge = (local: Change, remote: Change) =>\n  local.version >= remote.version ? local : rebase(local, remote);'),
  createBlock('toggle', 'Open questions', { detail: 'Do we keep offline edits longer than 30 days? Who resolves a conflict when two people edit the same block?' }),
  createBlock('file', '', { file: storedFile('search-flow.png', 482_000, 'image', diagram(212)) }),
  createBlock('file', '', { file: storedFile('Q1 planning deck.pdf', 3_840_000, 'file') }),
  createBlock('divider'),
  createBlock('paragraph', 'Questions? Leave a comment on any block or bring them to the weekly sync.'),
];

const genericBlocks = (title: string): Block[] => [
  createBlock('paragraph', `${title} is maintained by the team. Keep it short, current and easy to scan.`),
  createBlock('heading2', 'Summary'),
  createBlock('bullet', 'What this page covers'),
  createBlock('bullet', 'Who owns it and how often it changes'),
  createBlock('todo', 'Review this page at the end of the quarter'),
];

const syncBlocks = (): Block[] => [
  createBlock('callout', 'Agenda closes at 10:00 on the day of the meeting. Add topics below.'),
  createBlock('heading2', 'Updates'),
  createBlock('bullet', 'Search index shipped to 10% of workspaces'),
  createBlock('bullet', 'Shared views brief ready for review'),
  createBlock('heading2', 'Action items'),
  createBlock('todo', 'Send the beta invite to the research panel', { checked: true }),
  createBlock('todo', 'Book the design review for next Thursday'),
  createBlock('todo', 'Update the roadmap dates'),
];

const roadmapDoc = (blocks: Block[], now: number): PageDoc => ({
  id: 'roadmap',
  status: 'review',
  ownerId: 'maya',
  due: isoDate(now + 18 * DAY),
  tags: ['Planning', 'Q1', 'Search'],
  editedAt: now - 2 * HOUR,
  editedBy: 'omar',
  viewers: ['omar', 'lena', 'kenji', 'sofia', 'daniel'],
  blocks,
  threads: [
    {
      id: 'thread-search',
      blockId: blocks[4].id,
      comments: [
        { id: 'c1', authorId: 'kenji', text: 'Do we have numbers for the 10,000 page case? I would like to see the current p95 before we commit.', at: now - 5 * HOUR },
        { id: 'c2', authorId: 'maya', text: 'p95 is 1.8 s today. The prototype gets it under 120 ms on the same workspace.', at: now - 3 * HOUR },
      ],
    },
    {
      id: 'thread-permissions',
      blockId: blocks[11].id,
      comments: [
        { id: 'c3', authorId: 'sofia', text: 'I can join this one. Thursday afternoon works for me.', at: now - 40 * MINUTE },
      ],
    },
  ],
});

const simpleDoc = (id: string, blocks: Block[], now: number, index: number): PageDoc => ({
  id,
  status: index % 3 === 0 ? 'published' : 'draft',
  ownerId: people[index % people.length].id,
  due: index % 2 === 0 ? isoDate(now + (index + 3) * DAY) : '',
  tags: index % 2 === 0 ? ['Process'] : [],
  editedAt: now - (index + 1) * 3 * HOUR,
  editedBy: people[(index + 2) % people.length].id,
  viewers: index % 2 === 0 ? ['lena'] : [],
  blocks,
  threads: [],
});

export function isoDate(time: number) {
  const date = new Date(time);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
}

const stressPeople = (): Person[] => {
  const names = [
    'Maximilian Alexander von Hohenzollern-Sigmaringen',
    'Ö',
    'محمد عبد الرحمن الهاشمي',
    '王小明',
    'Анастасия Кузнецова-Добровольская',
    'X',
    '佐藤 健太郎',
    'Zoë 🌈 Martínez',
  ];

  return Array.from({ length: 40 }, (_, index) => {
    const name = names[index % names.length];
    const suffix = index < names.length ? '' : ` ${index}`;
    const email = index === 0
      ? 'maximilian.alexander.von.hohenzollern-sigmaringen@extremely-long-department-subdomain.orbitlabs.example'
      : `member${index}@orbitlabs.example`;

    return {
      id: index === 0 ? 'maya' : `person-${index}`,
      name: `${name}${suffix}`,
      email,
      avatar: index % 3 === 1 ? portrait(index * 37) : null,
    };
  });
};

const stressTitles = [
  'Quarterly planning retrospective and cross-functional alignment notes for the platform, growth and infrastructure teams',
  'ملاحظات اجتماع فريق المنتج الأسبوعي',
  '製品ロードマップと四半期ごとの計画メモ',
  'Онбординг новых сотрудников и доступы к инструментам',
  '🚀 Launch checklist ✅🔥',
  'Q',
  'Supercalifragilisticexpialidocious-internationalization-configuration-reference',
  '产品设计原则与可访问性检查清单',
  '주간 동기화 회의록',
  'A',
];

const stressIcons: PageIcon[] = ['doc', 'map', 'book', 'notes', 'pen', 'gear', 'users', 'flag', 'calendar', 'spark'];

const stressPages = (now: number): PageMeta[] => {
  const pages: PageMeta[] = [];
  const depth = new Map<string, number>();

  for (let level = 1; level <= 12; level += 1) {
    const id = `deep-${level}`;
    const title = level === 12
      ? 'Архитектура синхронизации и разрешение конфликтов при одновременном редактировании одного блока'
      : stressTitles[level % stressTitles.length];
    pages.push(page(id, title, stressIcons[level % stressIcons.length], level === 1 ? null : `deep-${level - 1}`, level === 12));
    depth.set(id, level);
  }

  for (let index = 0; pages.length < 500; index += 1) {
    const candidate = pages[(index * 7919) % pages.length];
    const parentDepth = depth.get(candidate.id) ?? 1;
    const parentId = index % 6 === 0 || parentDepth >= 11 ? null : candidate.id;
    const id = `stress-${index}`;
    const base = stressTitles[index % stressTitles.length];
    const title = base.length === 1 ? base : `${base} ${index}`;
    pages.push(page(id, title, stressIcons[index % stressIcons.length], parentId, index % 45 === 0));
    depth.set(id, parentId === null ? 1 : parentDepth + 1);
  }

  pages.push({ ...page('stress-trash', stressTitles[0], 'doc'), trashedAt: now - DAY });

  return pages;
};

const hugeCode = () => {
  const lines = ['export const migrations = ['];
  for (let index = 0; index < 120; index += 1) {
    lines.push(`  { id: ${index}, name: 'migration_${index}_add_index_on_blocks_page_id_version', up: (db) => db.exec('CREATE INDEX IF NOT EXISTS blocks_${index} ON blocks (page_id, version, updated_at, author_id, workspace_id)') },`);
  }
  lines.push('];');

  return lines.join('\n');
};

const stressBlocks = (): Block[] => {
  const types: BlockType[] = ['paragraph', 'heading2', 'bullet', 'bullet', 'todo', 'todo', 'quote', 'paragraph', 'callout', 'heading3', 'toggle', 'divider'];
  const texts = [
    'Конфликты разрешаются на уровне блока: побеждает последняя версия, но локальные правки сохраняются в истории.',
    'تتم مزامنة التغييرات كل ثانيتين عندما يكون الاتصال متاحًا',
    '同時編集の競合はブロック単位で解決されます。',
    'A very long paragraph that keeps going to check wrapping in narrow columns: offline edits are queued, merged on reconnect, and every merge writes a version so nothing is ever lost, even when twelve people edit the same block at the same moment from three continents. 🌍🔁✅',
    'Q',
  ];
  const blocks: Block[] = [
    createBlock('paragraph', 'Export link: https://files.orbitlabs.example/exports/2026/workspace-7f3a9c2e1b4d/pages/architecture-sync-conflict-resolution/attachments/very-long-unbroken-path-segment-without-any-spaces-or-hyphenation-opportunities-0123456789abcdefghijklmnopqrstuvwxyz.pdf'),
    createBlock('code', hugeCode()),
    createBlock('file', '', { file: storedFile('a-very-long-file-name-for-the-sync-protocol-diagram-final-final-v12-approved-by-everyone.png', 9_999_999_999, 'image', diagram(140)) }),
  ];

  for (let index = 0; blocks.length < 300; index += 1) {
    const type = types[index % types.length];
    const text = type === 'divider' ? '' : `${texts[index % texts.length]}${type === 'heading2' ? ` ${index}` : ''}`;
    blocks.push(createBlock(type, text, { checked: index % 4 === 0, detail: type === 'toggle' ? texts[3] : '' }));
  }

  return blocks;
};

const stressDoc = (now: number, persons: Person[]): PageDoc => {
  const blocks = stressBlocks();
  const longThread = Array.from({ length: 25 }, (_, index) => ({
    id: `long-${index}`,
    authorId: persons[index % persons.length].id,
    text: index % 2 === 0
      ? 'Can we double-check https://review.orbitlabs.example/threads/very-long-identifier-0123456789abcdefghijklmnopqrstuvwxyz-0123456789 before merging?'
      : 'Согласен. 同意します。 موافق 👍',
    at: now - (25 - index) * 7 * MINUTE,
  }));

  return {
    id: 'deep-12',
    status: 'review',
    ownerId: 'maya',
    due: isoDate(now - 2 * DAY),
    tags: [
      'Synchronization', 'Conflict resolution', 'Очень длинный тег для проверки переноса', '同期', 'مزامنة', 'Q', '🔥',
      'Supercalifragilisticexpialidocious-tag-without-spaces', 'Infrastructure', 'Offline', 'Realtime', 'Performance', 'P0', 'Customer escalation',
    ],
    editedAt: now - 12 * MINUTE,
    editedBy: persons[2].id,
    viewers: persons.map((person) => person.id).slice(1),
    blocks,
    threads: [
      { id: 'stress-thread-1', blockId: blocks[0].id, comments: longThread },
      { id: 'stress-thread-2', blockId: blocks[4].id, comments: [{ id: 'single', authorId: persons[5].id, text: 'X', at: now - HOUR }] },
    ],
  };
};

const emptyWorkspace = (): WorkspaceData => ({
  workspaces: [{ id: 'mine', name: 'My workspace', members: 1 }],
  meId: 'maya',
  people: [people[0]],
  pages: [page('untitled', '', 'doc')],
  recent: [],
  startPageId: 'untitled',
  tagSuggestions: [],
});

const buildWorkspace = (scenario: Scenario, now: number): WorkspaceData => {
  if (scenario === 'empty') return emptyWorkspace();

  if (scenario === 'stress') {
    const persons = stressPeople();
    const pages = stressPages(now);

    return {
      workspaces: [
        { id: 'orbit', name: 'Orbit Labs — Research, Platform & Infrastructure (EMEA, APAC, Americas)', members: 9_999_999 },
        { id: 'personal', name: 'ل', members: 1 },
      ],
      meId: 'maya',
      people: persons,
      pages,
      recent: pages.slice(0, 40).map((item) => item.id),
      startPageId: 'deep-12',
      tagSuggestions: ['Synchronization', 'Infrastructure', 'مزامنة', '同期'],
    };
  }

  return {
    workspaces: [
      { id: 'orbit', name: 'Orbit Labs', members: 24 },
      { id: 'personal', name: 'Personal', members: 1 },
    ],
    meId: 'maya',
    people,
    pages: defaultPages(now),
    recent: ['roadmap', 'sync-dec-9', 'onboarding', 'principles', 'release'],
    startPageId: 'roadmap',
    tagSuggestions: ['Planning', 'Q1', 'Q2', 'Search', 'Design', 'Engineering', 'Research', 'Onboarding', 'Process'],
  };
};

const buildDocs = (scenario: Scenario, data: WorkspaceData, now: number) => {
  const docs = new Map<string, PageDoc>();

  if (scenario === 'empty') {
    docs.set('untitled', {
      id: 'untitled',
      status: 'draft',
      ownerId: 'maya',
      due: '',
      tags: [],
      editedAt: now,
      editedBy: 'maya',
      viewers: [],
      blocks: [createBlock('paragraph')],
      threads: [],
    });

    return docs;
  }

  if (scenario === 'stress') docs.set('deep-12', stressDoc(now, data.people));
  if (scenario !== 'stress') docs.set('roadmap', roadmapDoc(roadmapBlocks(), now));

  data.pages.forEach((item, index) => {
    if (docs.has(item.id)) return;
    const title = item.title === '' ? 'This page' : item.title;
    const blocks = item.id.startsWith('sync') ? syncBlocks() : genericBlocks(title);
    docs.set(item.id, simpleDoc(item.id, blocks, now, index));
  });

  return docs;
};

const versionNotes = ['Restructured the themes', 'Added the sync protocol', 'Updated target dates', 'Added open questions', 'Fixed typos', 'Created the page'];

const buildVersions = (scenario: Scenario, doc: PageDoc, persons: Person[], now: number): Version[] => {
  if (scenario === 'empty') return [];

  const count = scenario === 'stress' ? 150 : 6;

  return Array.from({ length: count }, (_, index) => {
    const blocks = doc.blocks.slice(0, Math.max(1, doc.blocks.length - index * 2)).map((block) => ({ ...block }));
    if (index > 0 && blocks[0]) blocks[0] = { ...blocks[0], text: `${blocks[0].text}${index % 2 === 0 ? '' : ' (earlier draft)'}` };

    return {
      id: `${doc.id}-v${count - index}`,
      authorId: persons[(index + 1) % persons.length].id,
      at: now - (index + 1) * (index + 2) * 5 * HOUR,
      note: versionNotes[Math.min(index, versionNotes.length - 1)],
      blocks,
    };
  });
};

const buildAccess = (scenario: Scenario, data: WorkspaceData): Access[] => {
  if (scenario === 'empty') return [{ personId: data.meId, role: 'owner' }];

  const roles: Role[] = ['edit', 'comment', 'view', 'edit'];

  return data.people.map((person, index) => ({
    personId: person.id,
    role: index === 0 ? 'owner' : roles[index % roles.length],
  }));
};

const wait = (ms: number) => new Promise<void>((resolve) => {
  setTimeout(resolve, ms);
});

const never = <Value>() => new Promise<Value>(() => {});

const clone = <Value>(value: Value): Value => structuredClone(value);

export function createApi(scenario: Scenario): DocsApi {
  const now = Date.now();
  const workspace = buildWorkspace(scenario, now);
  const docs = buildDocs(scenario, workspace, now);
  let saves = 0;
  let uploads = 0;
  let invites = 0;

  const respond = async <Value>(value: () => Value, fails: boolean, latency = 450): Promise<Value> => {
    if (scenario === 'loading') return never<Value>();
    await wait(latency);
    if (fails) throw new Error('Request failed');

    return value();
  };

  const firstFails = (attempt: number) => scenario === 'error' && attempt === 0;

  return {
    loadWorkspace: (attempt) => respond(() => clone(workspace), firstFails(attempt), 380),
    loadPage: (id, attempt) => respond(() => {
      const doc = docs.get(id);
      if (doc) return clone(doc);

      return {
        id,
        status: 'draft',
        ownerId: workspace.meId,
        due: '',
        tags: [],
        editedAt: Date.now(),
        editedBy: workspace.meId,
        viewers: [],
        blocks: [createBlock('paragraph')],
        threads: [],
      } satisfies PageDoc;
    }, firstFails(attempt) && id === workspace.startPageId, 520),
    savePage: async (doc) => {
      saves += 1;
      const fails = scenario === 'error' && saves === 1;
      const savedAt = await respond(() => Date.now(), fails, 600);
      docs.set(doc.id, clone({ ...doc, editedAt: savedAt }));

      return savedAt;
    },
    loadVersions: (id, attempt) => respond(() => {
      const doc = docs.get(id);
      if (!doc) return [];

      return buildVersions(scenario, doc, workspace.people, Date.now());
    }, firstFails(attempt), 500),
    loadAccess: (id, attempt) => respond(() => buildAccess(scenario, workspace), firstFails(attempt) && id !== '', 350),
    copyPage: (fromId, toId) => {
      const doc = docs.get(fromId);
      if (doc) docs.set(toId, clone({ ...doc, id: toId, threads: [] }));
    },
    invite: (emails) => {
      invites += 1;

      return respond(() => {
        if (emails.length === 0) throw new Error('Nobody to invite');
      }, scenario === 'error' && invites === 1, 500);
    },
    uploadFails: () => {
      uploads += 1;

      return scenario === 'error' && uploads === 1;
    },
    startPageId: workspace.startPageId,
  };
}

const relative = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const fullDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const fileSize = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
export const count = new Intl.NumberFormat('en-US');

export function formatRelative(time: number) {
  const elapsed = Date.now() - time;
  if (elapsed < MINUTE) return 'just now';
  if (elapsed < HOUR) return relative.format(-Math.round(elapsed / MINUTE), 'minute');
  if (elapsed < DAY) return relative.format(-Math.round(elapsed / HOUR), 'hour');
  if (elapsed < 7 * DAY) return relative.format(-Math.round(elapsed / DAY), 'day');

  return shortDate.format(time);
}

export function formatDateTime(time: number) {
  return fullDate.format(time);
}

export function formatFileSize(bytes: number) {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${fileSize.format(bytes / 1000)} kB`;
  if (bytes < 1_000_000_000) return `${fileSize.format(bytes / 1_000_000)} MB`;

  return `${fileSize.format(bytes / 1_000_000_000)} GB`;
}

export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter((word) => word !== '');
  if (words.length === 0) return '?';
  const first = Array.from(words[0])[0] ?? '';
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] ?? '' : '';

  return `${first}${last}`.toUpperCase();
}

export function pageTitle(meta: PageMeta | undefined) {
  if (!meta || meta.title.trim() === '') return 'Untitled';

  return meta.title;
}

export function ancestorsOf(pages: PageMeta[], id: string) {
  const byId = new Map(pages.map((item) => [item.id, item]));
  const path: PageMeta[] = [];
  let current = byId.get(id);

  while (current) {
    path.unshift(current);
    current = current.parentId === null ? undefined : byId.get(current.parentId);
  }

  return path;
}

export const isTextBlock = (type: BlockType) => type !== 'divider' && type !== 'file';

export function childrenByParent(pages: PageMeta[]) {
  const map = new Map<string | null, PageMeta[]>();
  const alive = new Set(pages.filter((item) => item.trashedAt === null).map((item) => item.id));

  pages.forEach((item) => {
    if (item.trashedAt !== null) return;
    const parentId = item.parentId !== null && alive.has(item.parentId) ? item.parentId : null;
    if (item.parentId !== null && parentId === null) return;
    const siblings = map.get(parentId) ?? [];
    siblings.push(item);
    map.set(parentId, siblings);
  });

  return map;
}

export function descendantsOf(pages: PageMeta[], id: string) {
  const found = new Set<string>([id]);
  let grew = true;

  while (grew) {
    grew = false;
    pages.forEach((item) => {
      if (item.parentId === null || found.has(item.id) || !found.has(item.parentId)) return;
      found.add(item.id);
      grew = true;
    });
  }

  return found;
}
