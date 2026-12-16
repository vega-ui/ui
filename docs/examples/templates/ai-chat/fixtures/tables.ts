import type { Artifact, FileInfo, Reply, TableCell, TableColumn, TableData, Thread } from '../data';
import { assistantMessage, userMessage } from './common';

const quote = (cell: TableCell) => {
  const text = String(cell);
  if (!/[",\n]/.test(text)) return text;

  return `"${text.replaceAll('"', '""')}"`;
};

export const toCsv = (table: TableData) => {
  const lines = [table.columns.map((column) => quote(column.label)).join(',')];
  for (const row of table.rows) lines.push(row.map(quote).join(','));

  return lines.join('\n');
};

const splitLine = (line: string) => {
  const cells: string[] = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < line.length; index++) {
    const character = line[index];
    if (quoted && character === '"' && line[index + 1] === '"') {
      cell += '"';
      index++;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === ',' && !quoted) {
      cells.push(cell);
      cell = '';
    } else {
      cell += character;
    }
  }
  cells.push(cell);

  return cells;
};

const isNumber = (text: string) => text.trim() !== '' && Number.isFinite(Number(text));

export const parseCsv = (text: string): TableData => {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '');
  if (lines.length === 0) return { columns: [], rows: [] };

  const header = splitLine(lines[0]);
  const body = lines.slice(1, 5001).map(splitLine);
  const columns: TableColumn[] = header.map((label, index) => ({
    key: `column-${index}`,
    label: label.trim() === '' ? `Column ${index + 1}` : label.trim(),
    numeric: body.length > 0 && body.every((row) => (row[index] ?? '') === '' || isNumber(row[index] ?? '')),
  }));
  const rows = body.map((row) => columns.map((column, index) => {
    const cell = row[index] ?? '';
    if (column.numeric && cell !== '') return Number(cell);

    return cell;
  }));

  return { columns, rows };
};

const regions = ['North America', 'Latin America', 'Western Europe', 'Northern Europe', 'Middle East', 'Asia Pacific'];
const plans = ['Starter', 'Team', 'Business'];
const months = ['July', 'August', 'September'];
const prices = [9, 11, 24];

const signupColumns: TableColumn[] = [
  { key: 'month', label: 'Month', numeric: false },
  { key: 'region', label: 'Region', numeric: false },
  { key: 'plan', label: 'Plan', numeric: false },
  { key: 'signups', label: 'Signups', numeric: true },
  { key: 'revenue', label: 'Revenue', numeric: true },
];

const signupRows = () => {
  const rows: TableCell[][] = [];
  months.forEach((month, monthIndex) => {
    regions.forEach((region, regionIndex) => {
      plans.forEach((plan, planIndex) => {
        const signups = 40 + ((regionIndex * 37 + planIndex * 53 + monthIndex * 29) % 260) + (regionIndex === 0 ? 180 : 0);
        rows.push([month, region, plan, signups, signups * prices[planIndex]]);
      });
    });
  });

  return rows;
};

const signupTable = (): TableData => ({ columns: signupColumns, rows: signupRows() });

const perSignupTable = (): TableData => ({
  columns: [...signupColumns, { key: 'average', label: 'Revenue per signup', numeric: true }],
  rows: signupRows().map((row) => [...row, Math.round((Number(row[4]) / Number(row[3])) * 100) / 100]),
});

const tableArtifact = (id: string, title: string): Artifact => {
  const first = signupTable();
  const second = perSignupTable();

  return {
    id,
    template: 'table',
    title,
    kind: 'table',
    language: 'csv',
    versions: [
      { summary: 'Cleaned data', code: toCsv(first), table: first },
      { summary: 'Revenue per signup', code: toCsv(second), table: second },
    ],
  };
};

export const csvFile = (name: string): FileInfo => ({ id: `${name}-${Date.now()}`, name, size: 4_812, type: 'text/csv' });

export const tableFromFile = (name: string, table: TableData): Artifact => ({
  id: `table-${Date.now()}`,
  template: 'table',
  title: name,
  kind: 'table',
  language: 'csv',
  versions: [{ summary: table.rows.length === 0 ? 'No rows' : 'As uploaded', code: toCsv(table), table }],
});

const tableFollowUps = ['Which region grew fastest?', 'Chart revenue by plan', 'Find outliers'];

export const tableReply = (title: string): Reply => ({
  blocks: [
    { kind: 'paragraph', text: 'I loaded the file and cleaned it up: 54 rows, one per month, region and plan. North America brings the most signups every month, and Business brings the most revenue per signup.' },
    { kind: 'list', items: ['Version 1 is the cleaned data, sortable by any column.', 'Version 2 adds revenue per signup, so plans compare fairly.', 'The Chart tab sums any numeric column by region.'] },
  ],
  sources: [],
  artifact: tableArtifact(`table-${Date.now()}`, title),
  followUps: tableFollowUps,
});

export const fileTableReply = (artifact: Artifact): Reply => {
  const table = artifact.versions[0]?.table;
  if (!table || table.rows.length === 0) {
    return {
      blocks: [{ kind: 'paragraph', text: `\`${artifact.title}\` has no rows to analyze. Check that the file has a header and at least one line of data, then attach it again.` }],
      sources: [],
      artifact,
    };
  }

  return {
    blocks: [{ kind: 'paragraph', text: `I loaded \`${artifact.title}\`: ${table.rows.length} rows and ${table.columns.length} columns. Open the table to sort it, or switch to the chart.` }],
    sources: [],
    artifact,
    followUps: tableFollowUps,
  };
};

export const tableThread = (): Thread => {
  const reply = tableReply('signups-q3.csv');
  const artifact = reply.artifact as Artifact;

  return {
    messages: [
      userMessage('table-1', 'Clean this up and tell me which regions and plans bring the most revenue.', [{ id: 'table-file', name: 'signups-q3.csv', size: 4_812, type: 'text/csv' }]),
      assistantMessage('table-2', 'vega-2', reply),
    ],
    artifacts: [artifact],
  };
};

const stressNames = [
  'Maximiliana Alexandrovna Konstantinopolskaya-Featherstonehaugh Holdings International',
  'شركة الحلول الرقمية المتقدمة للتجارة الإلكترونية',
  '株式会社グローバルテクノロジーソリューションズ',
  'ООО «Северо-Западная торговая компания»',
  'Q',
  '🚀 Rocket Labs ✨',
];

const stressTable = (): TableData => {
  const columns: TableColumn[] = [
    { key: 'account', label: 'Account name with a very long column label that does not fit', numeric: false },
    { key: 'email', label: 'Email', numeric: false },
    { key: 'country', label: 'Country', numeric: false },
    { key: 'events', label: 'Events', numeric: true },
    { key: 'revenue', label: 'Revenue', numeric: true },
  ];
  const rows: TableCell[][] = Array.from({ length: 5000 }, (_, index) => [
    `${stressNames[index % stressNames.length]} ${index + 1}`,
    index % 7 === 0 ? `maximiliana.alexandrovna.konstantinopolskaya-featherstonehaugh.${index}@subdomain.example-enterprise.com` : `user${index}@example.com`,
    ['Brazil', 'مصر', '日本', 'Россия', 'Canada', 'Deutschland'][index % 6],
    (index * 7919) % 9_999_999,
    ((index * 104_729) % 99_999_999) / 100,
  ]);

  return { columns, rows };
};

export const stressTableThread = (): Thread => {
  const table = stressTable();
  const artifact: Artifact = {
    id: 'stress-table',
    template: 'table',
    title: 'every-account-export-with-a-very-long-file-name-2026-12-final-final-v12.csv',
    kind: 'table',
    language: 'csv',
    versions: Array.from({ length: 12 }, (_, index) => ({ summary: `Revision ${index + 1}`, code: toCsv(table), table })),
  };

  return {
    messages: [
      userMessage('stress-table-1', 'Load the whole export, all 5,000 accounts.', [{ id: 'stress-csv', name: artifact.title, size: 9_999_999, type: 'text/csv' }]),
      assistantMessage('stress-table-2', 'vega-2', {
        blocks: [{ kind: 'paragraph', text: 'Loaded 5,000 rows. Some account names and emails are very long, and a few are in Arabic, Japanese and Russian.' }],
        sources: [],
        artifact,
      }),
    ],
    artifacts: [artifact],
  };
};
