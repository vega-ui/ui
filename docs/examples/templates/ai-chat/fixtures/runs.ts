import type { Block, Reply, Source, StepPlan, Thread } from '../data';
import { assistantMessage, finishedSteps, userMessage } from './common';

const researchSteps: StepPlan[] = [
  { id: 'search', kind: 'search', label: 'Searched the web', activeLabel: 'Searching the web', detail: '“team plan pricing”, 3 queries', seconds: 3 },
  { id: 'read', kind: 'read', label: 'Read 4 pages', activeLabel: 'Reading 4 pages', detail: 'alpha.example, beta.example, gamma.example, +1', seconds: 6 },
  { id: 'code', kind: 'code', label: 'Ran code', activeLabel: 'Running code', detail: 'compare-prices.py', seconds: 2, error: 'Timed out loading exchange rates. Retrying with cached rates.' },
  { id: 'code-retry', kind: 'code', label: 'Ran code again', activeLabel: 'Running code again', detail: 'compare-prices.py with cached rates', seconds: 3 },
  { id: 'write', kind: 'edit', label: 'Wrote pricing-summary.md', activeLabel: 'Writing pricing-summary.md', detail: '24 lines', seconds: 2 },
  {
    id: 'email',
    kind: 'email',
    label: 'Sent email to team@example.com',
    activeLabel: 'Sending email to team@example.com',
    detail: 'Team plan pricing, three competitors compared',
    seconds: 1,
    approval: {
      action: 'send-email',
      label: 'Send email to team@example.com',
      title: 'Send this email?',
      target: 'To team@example.com',
      summary: 'Subject: Team plan pricing, three competitors compared. The summary and the table from pricing-summary.md.',
      consequence: 'It goes out from alex@example.com and can’t be unsent.',
    },
  },
];

const findings: Block[] = [
  { kind: 'paragraph', text: 'All three charge per seat, and none of them has a free tier for teams anymore. Prices are per seat per month, billed yearly.' },
  { kind: 'list', items: ['Alpha: $12, with SSO only on the $20 plan.', 'Beta: $10, but a five-seat minimum, so $50 at least.', 'Gamma: $15, with SSO and audit logs included.'] },
  { kind: 'paragraph', text: 'Our $11 plan is the cheapest with SSO included. The full table is in `pricing-summary.md`.' },
];

const researchSources: Source[] = [
  { id: 'r1', title: 'Alpha pricing', site: 'alpha.example', url: 'https://alpha.example/pricing', snippet: 'Team: $12 per seat per month, billed yearly.' },
  { id: 'r2', title: 'Plans and pricing', site: 'beta.example', url: 'https://beta.example/pricing', snippet: 'Starts at five seats. $10 per seat.' },
  { id: 'r3', title: 'Gamma for teams', site: 'gamma.example', url: 'https://gamma.example/teams', snippet: 'SSO and audit logs on every team plan.' },
];

export const researchReply = (): Reply => ({
  blocks: [...findings, { kind: 'paragraph', text: 'I emailed the summary to team@example.com.' }],
  sources: researchSources,
  run: {
    steps: researchSteps,
    deniedBlocks: [...findings, { kind: 'paragraph', text: 'I didn’t send the email, as you asked. The summary is ready above, so you can forward it yourself.' }],
  },
  followUps: ['Turn this into a slide', 'Add annual totals for 25 seats', 'Check again next month'],
});

const fixSteps: StepPlan[] = [
  { id: 'read-test', kind: 'read', label: 'Read UsageMeter.test.tsx', activeLabel: 'Reading UsageMeter.test.tsx', detail: '48 lines', seconds: 1 },
  { id: 'test', kind: 'code', label: 'Ran tests', activeLabel: 'Running tests', detail: 'npm test usage-meter', seconds: 4, error: '1 failed: shows a warning at 80% of the limit' },
  { id: 'read-source', kind: 'read', label: 'Read UsageMeter.tsx', activeLabel: 'Reading UsageMeter.tsx', detail: '52 lines', seconds: 1 },
  {
    id: 'overwrite',
    kind: 'edit',
    label: 'Edited UsageMeter.tsx',
    activeLabel: 'Editing UsageMeter.tsx',
    detail: '1 line changed',
    seconds: 2,
    approval: {
      action: 'overwrite-file',
      label: 'Overwrite UsageMeter.tsx',
      title: 'Overwrite this file?',
      target: 'src/components/UsageMeter.tsx',
      summary: 'Changes one line: the warning starts at 80% of the limit instead of above it.',
      consequence: 'The current file is replaced. You can restore it from version history.',
    },
  },
  { id: 'test-again', kind: 'code', label: 'Ran tests again', activeLabel: 'Running tests again', detail: '12 passed', seconds: 3 },
];

const fixCode = '- const warning = share > warnAt;\n+ const warning = share >= warnAt;';

export const fixReply = (): Reply => ({
  blocks: [
    { kind: 'paragraph', text: 'Fixed. The warning compared with `>` instead of `>=`, so exactly 80% didn’t warn, and the test checks that case.' },
    { kind: 'code', language: 'diff', code: fixCode },
    { kind: 'paragraph', text: 'All 12 tests pass now.' },
  ],
  sources: [],
  run: {
    steps: fixSteps,
    deniedBlocks: [
      { kind: 'paragraph', text: 'I left `UsageMeter.tsx` as it is. The test fails because the warning compares with `>` instead of `>=`. Here is the change to apply yourself:' },
      { kind: 'code', language: 'diff', code: fixCode },
    ],
  },
  followUps: ['Add a test for 100%', 'Explain the fix'],
});

export const researchThread = (): Thread => {
  const reply = researchReply();

  return {
    messages: [
      userMessage('research-1', 'Research how three competitors price their team plans and email a summary to team@example.com.'),
      { ...assistantMessage('research-2', 'vega-2', reply), steps: finishedSteps(researchSteps) },
    ],
    artifacts: [],
  };
};

const longPath = 'exports/2026/12/billing-events-partition-migration-log-with-an-extremely-long-name-0123456789abcdef0123456789abcdef.json';

const stressSteps = (): StepPlan[] => Array.from({ length: 24 }, (_, index) => {
  const kinds = ['search', 'read', 'code', 'edit'] as const;
  const kind = kinds[index % kinds.length];
  const labels = [
    `Read ${longPath}`,
    'قراءة سجل الترحيل الكامل لجميع المناطق',
    '移行ログを地域ごとに集計して比較する',
    'Проверил контрольные суммы всех партиций',
    `Searched ${index + 1} sources 🔎`,
    'Q',
  ];
  const step: StepPlan = {
    id: `stress-step-${index}`,
    kind,
    label: labels[index % labels.length],
    activeLabel: labels[index % labels.length],
    detail: index % 3 === 0 ? `https://very-long-subdomain-name-${index}.documentation.example.com/${'segment/'.repeat(6)}` : undefined,
    seconds: index === 7 ? 9999 : index + 1,
  };
  if (index === 5) return { ...step, error: `Partition billing_events_partition_identifier_with_a_very_long_name_${index} timed out after 9,999 s. Retrying the whole group from the last checkpoint.` };

  return step;
});

export const stressRunThread = (): Thread => {
  const steps = stressSteps();

  return {
    messages: [
      userMessage('stress-run-1', 'Go through every migration log, compare partition counts, and fix anything that failed. Spare no detail. 🙏'),
      {
        ...assistantMessage('stress-run-2', 'vega-2-reasoning', {
          blocks: [{ kind: 'paragraph', text: 'Checked 9,999,999 rows across 1,234 partitions. Two groups needed a second pass; both match now.' }],
          sources: [],
          followUps: [
            'Write a very long incident summary for the review board with every partition and its timing in a table',
            'لخص النتائج',
            '要約して',
          ],
        }),
        steps: [
          ...steps.map((step) => ({ ...step, status: step.error ? 'failed' as const : 'done' as const })),
          {
            id: 'stress-approval',
            kind: 'email',
            label: 'Sent email',
            activeLabel: 'Sending email',
            seconds: 1,
            status: 'denied',
            decision: 'denied',
            approval: {
              action: 'send-email',
              label: 'Send email to maximiliana.alexandrovna.konstantinopolskaya-featherstonehaugh@subdomain.example-enterprise.com',
              title: 'Send this email?',
              target: 'maximiliana.alexandrovna.konstantinopolskaya-featherstonehaugh@subdomain.example-enterprise.com',
              summary: 'Subject: Migration finished',
              consequence: 'It can’t be unsent.',
            },
          },
        ],
      },
    ],
    artifacts: [],
  };
};
