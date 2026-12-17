export type Scenario = 'default' | 'empty' | 'loading' | 'error' | 'stress';

export type PageId = 'dashboard' | 'transactions' | 'orders' | 'accounts' | 'reports';

export type Period = '7d' | '30d' | '90d' | 'custom';

export type KpiFormat = 'money' | 'count' | 'percent';

export interface Kpi {
  id: string
  label: string
  value: number
  previous: number
  format: KpiFormat
  lowerIsBetter?: boolean
}

export interface DayPoint {
  date: string
  revenue: number
  previous: number
}

export interface ChannelShare {
  id: string
  label: string
  value: number
  color: string
}

export interface Target {
  id: string
  label: string
  value: number
  goal: number
  format: KpiFormat
}

export interface ActivityDay {
  date: string
  orders: number
}

export interface TopProduct {
  id: string
  name: string
  sku: string
  units: number
  revenue: number
}

export interface Dashboard {
  kpis: Kpi[]
  series: DayPoint[]
  channels: ChannelShare[]
  targets: Target[]
  activity: ActivityDay[]
  products: TopProduct[]
}

export type TransactionType = 'income' | 'expense' | 'transfer';

export type TransactionFilter = TransactionType | 'all';

export interface Transaction {
  id: string
  date: number
  counterparty: string
  category: string
  type: TransactionType
  pending: boolean
  amount: number
}

export interface TransactionSource {
  count: number
  getTransaction(index: number): Transaction
  select(query: string, filter: TransactionFilter): Int32Array | null
}

export type OrderStatus = 'pending' | 'paid' | 'fulfilled' | 'refunded' | 'cancelled';

export interface OrderItem {
  name: string
  sku: string
  quantity: number
  price: number
}

export interface OrderEvent {
  label: string
  date: string
  done: boolean
}

export interface Order {
  id: string
  number: number
  customer: string
  email: string
  date: string
  status: OrderStatus
  flagged: boolean
  items: OrderItem[]
  total: number
  refunded: number
}

export interface Account {
  id: string
  code: string
  name: string
  balance: number
  archived?: boolean
  children?: Account[]
}

export interface Entry {
  id: string
  date: string
  description: string
  amount: number
}

export interface ReportTemplate {
  id: string
  name: string
  description: string
  lastRun?: string
}

export type ReportFormat = 'csv' | 'xlsx' | 'pdf';

export type ReportStatus = 'ready' | 'scheduled' | 'failed';

export interface ReportRun {
  id: string
  name: string
  period: string
  format: ReportFormat
  createdAt: string
  size: number
  status: ReportStatus
}

export interface ReportRequest {
  templateId: string
  period: string
  columns: string[]
  format: ReportFormat
  schedule: string | null
}

const DAY = 86_400_000;

export const ACTIVITY_WEEKS = 24;

const noise = (seed: number) => {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
};

const pick = <Item>(list: Item[], seed: number) => list[Math.floor(noise(seed) * list.length)];

const round = (value: number) => Math.round(value * 100) / 100;

export const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today.getTime();
};

export const toIsoDate = (time: number) => {
  const date = new Date(time);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

export const fromIsoDate = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day).getTime();
};

export const daysBetween = (start: string, end: string) => Math.round((fromIsoDate(end) - fromIsoDate(start)) / DAY) + 1;

interface LedgerKind {
  type: TransactionType
  category: string
  counterparties: string[]
}

const ledgerKinds: LedgerKind[] = [
  { type: 'income', category: 'Sales', counterparties: ['Atlas Card Settlement', 'Online store payout'] },
  { type: 'income', category: 'Marketplace payout', counterparties: ['Harbor Market payouts', 'Lantern Bazaar payouts'] },
  { type: 'income', category: 'Wholesale', counterparties: ['Orchid Home Goods', 'Bluefield Retail Co-op', 'Kestrel Department Stores'] },
  { type: 'income', category: 'Interest', counterparties: ['Meridian Savings Bank'] },
  { type: 'expense', category: 'Inventory', counterparties: ['Copperline Manufacturing', 'Granite Textile Mills'] },
  { type: 'expense', category: 'Shipping', counterparties: ['Northbeam Logistics', 'Swiftway Freight'] },
  { type: 'expense', category: 'Payroll', counterparties: ['Mosaic Payroll'] },
  { type: 'expense', category: 'Rent', counterparties: ['Quarry Lane Rentals'] },
  { type: 'expense', category: 'Software', counterparties: ['Juniper Cloud Hosting', 'Lantern Software'] },
  { type: 'expense', category: 'Marketing', counterparties: ['Sable Marketing Group'] },
  { type: 'expense', category: 'Utilities', counterparties: ['Tidewater Utilities'] },
  { type: 'expense', category: 'Insurance', counterparties: ['Meridian Insurance'] },
  { type: 'expense', category: 'Office supplies', counterparties: ['Fernway Office Supply'] },
  { type: 'expense', category: 'Taxes', counterparties: ['State Revenue Office'] },
  { type: 'transfer', category: 'Internal transfer', counterparties: ['Arcfield Payroll account'] },
  { type: 'transfer', category: 'Savings', counterparties: ['Arcfield Reserve account'] },
];

const stressCounterparties = [
  'Международная логистическая компания «Северный путь» — филиал по Дальнему Востоку и Сибири',
  'شركة الخليج للتجارة والتوزيع والخدمات اللوجستية المحدودة',
  '株式会社グローバル・サプライチェーン・ソリューションズ東京本社経理部',
  'X',
  'Unbrokenaccountsreceivablesettlementclearinghouseinternationalwithoutanyspaces',
  '🚚 Express Freight & Warehousing Cooperative of the Northern Territories 📦',
];

const PENDING_TRANSACTIONS = 6;

const createTransactionSource = (scenario: Scenario): TransactionSource => {
  const today = startOfToday();
  const stress = scenario === 'stress';
  const count = stress ? 1_000_000 : scenario === 'empty' ? 0 : 100_000;
  const perDay = stress ? 400 : 40;
  const getKind = (index: number) => pick(ledgerKinds, index + 3);

  const getCounterparty = (index: number, kind: LedgerKind) => {
    if (stress && index % 5 === 2) return pick(stressCounterparties, index + 1);
    return pick(kind.counterparties, index + 1);
  };

  const getTransaction = (index: number): Transaction => {
    const kind = getKind(index);
    let size = kind.type === 'income' ? 40 + noise(index + 11) * 4200 : 8 + noise(index + 17) * 1800;
    if (stress && index % 7 === 0) size = 9_999_999_999.99;

    let direction = kind.type === 'expense' ? -1 : 1;
    if (kind.type === 'transfer' && noise(index + 5) > 0.5) direction = -1;

    return {
      id: `TX-${String(count - index).padStart(7, '0')}`,
      date: today - Math.floor(index / perDay) * DAY,
      counterparty: getCounterparty(index, kind),
      category: kind.category,
      type: kind.type,
      pending: index < PENDING_TRANSACTIONS,
      amount: round(size) * direction,
    };
  };

  const select = (query: string, filter: TransactionFilter) => {
    const needle = query.trim().toLowerCase();
    if (needle === '' && filter === 'all') return null;

    const names = [...ledgerKinds.flatMap((kind) => kind.counterparties), ...(stress ? stressCounterparties : [])];
    const nameMatches = new Set(names.filter((name) => name.toLowerCase().includes(needle)));
    const categoryMatches = new Set(ledgerKinds.filter((kind) => kind.category.toLowerCase().includes(needle)).map((kind) => kind.category));
    const matches = new Int32Array(count);
    let length = 0;

    for (let index = 0; index < count; index += 1) {
      const kind = getKind(index);
      if (filter !== 'all' && kind.type !== filter) continue;

      const found = needle === ''
        || categoryMatches.has(kind.category)
        || nameMatches.has(getCounterparty(index, kind));
      if (!found) continue;

      matches[length] = index;
      length += 1;
    }

    return matches.slice(0, length);
  };

  return { count, getTransaction, select };
};

const products = [
  { name: 'Linen field jacket', sku: 'APP-1042', price: 168 },
  { name: 'Ceramic pour-over set', sku: 'HOM-2210', price: 54 },
  { name: 'Merino crew socks, 3 pack', sku: 'APP-0381', price: 36 },
  { name: 'Walnut desk organizer', sku: 'OFF-3307', price: 89 },
  { name: 'Canvas weekender bag', sku: 'BAG-5120', price: 142 },
  { name: 'Stoneware dinner plates, set of 4', sku: 'HOM-2284', price: 72 },
  { name: 'Brass reading lamp', sku: 'LGT-7731', price: 214 },
  { name: 'Wool throw blanket', sku: 'HOM-2019', price: 118 },
  { name: 'Cast iron skillet', sku: 'KIT-4410', price: 64 },
  { name: 'Recycled notebook set', sku: 'OFF-3150', price: 24 },
];

const stressProducts = [
  { name: 'Extraordinarily long product name for a limited-edition hand-stitched heavyweight canvas weekender travel bag with leather trim', sku: 'BAG-5120-LIMITED-EDITION-2026', price: 9_999_999.99 },
  { name: 'Кофейный набор из керамики ручной работы', sku: 'HOM-2210-RU', price: 54 },
  { name: 'طقم أطباق عشاء من الخزف', sku: 'HOM-2284-AR', price: 72 },
  { name: '真鍮製の読書灯', sku: 'LGT-7731-JP', price: 214 },
  { name: 'Q', sku: 'Q', price: 1 },
];

const customers = [
  { name: 'Maya Lindqvist', email: 'maya@lindqvist.example' },
  { name: 'Omar Haddad', email: 'omar.haddad@example.com' },
  { name: 'Priya Natarajan', email: 'priya@example.org' },
  { name: 'Tomás Herrera', email: 'tomas@harborpine.example' },
  { name: 'Aiko Tanaka', email: 'aiko.tanaka@example.net' },
  { name: 'Lena Fischer', email: 'lena@bluefield.example' },
  { name: 'Daniel Okafor', email: 'daniel@example.com' },
  { name: 'Sofia Romano', email: 'sofia.romano@example.org' },
  { name: 'Jonas Berg', email: 'jonas@quarrylane.example' },
  { name: 'Grace Mbeki', email: 'grace@example.net' },
];

const stressCustomers = [
  { name: 'Alexandria Montgomery-Vandersloot-Rasmussen-Okonkwo the Third', email: 'alexandria.montgomery.vandersloot.rasmussen.okonkwo@extremely-long-company-domain-name.example' },
  { name: 'محمد عبد الرحمن الفلاسي', email: 'mohammed@alfalasi.example' },
  { name: '王小明', email: 'xiaoming.wang@example.com' },
  { name: 'Ёжиков Святослав Владимирович', email: 'svyatoslav@ezhikov.example' },
  { name: 'J', email: 'j@example.net' },
];

const orderStatuses: OrderStatus[] = ['paid', 'fulfilled', 'fulfilled', 'fulfilled', 'pending', 'paid', 'refunded', 'cancelled', 'fulfilled'];

const createOrders = (scenario: Scenario): Order[] => {
  if (scenario === 'empty') return [];

  const stress = scenario === 'stress';
  const total = stress ? 1200 : 248;
  const now = Date.now();
  const people = stress ? [...stressCustomers, ...customers] : customers;
  const catalog = stress ? [...stressProducts, ...products] : products;

  return Array.from({ length: total }, (_, index) => {
    const customer = pick(people, index + 2);
    const itemCount = 1 + Math.floor(noise(index + 9) * 3);
    const items = Array.from({ length: itemCount }, (_, line) => {
      const product = pick(catalog, index * 7 + line);
      return { ...product, quantity: 1 + Math.floor(noise(index + line + 31) * 3) };
    });
    const sum = round(items.reduce((result, item) => result + item.price * item.quantity, 0));
    const status = index < 4 ? 'pending' : pick(orderStatuses, index + 13);
    const placed = now - index * 3.7 * 3_600_000 - noise(index) * 3_000_000;

    return {
      id: `order-${10482 - index}`,
      number: 10482 - index,
      customer: customer.name,
      email: customer.email,
      date: new Date(placed).toISOString(),
      status,
      flagged: index % 9 === 4,
      items,
      total: stress && index % 5 === 0 ? 9_999_999_999.99 : sum,
      refunded: status === 'refunded' ? sum : 0,
    };
  });
};

export const createSampleOrder = (number: number): Order => ({
  id: `order-${number}`,
  number,
  customer: 'Test customer',
  email: 'test@arcfield.example',
  date: new Date().toISOString(),
  status: 'paid',
  flagged: false,
  items: [{ ...products[0], quantity: 1 }],
  total: products[0].price,
  refunded: 0,
});

export const getOrderTimeline = (order: Order): OrderEvent[] => {
  const placed = new Date(order.date).getTime();
  const at = (hours: number) => new Date(placed + hours * 3_600_000).toISOString();
  const events: OrderEvent[] = [{ label: 'Order placed', date: order.date, done: true }];

  if (order.status === 'cancelled') {
    events.push({ label: 'Cancelled by customer', date: at(2), done: true });
    return events;
  }

  events.push({ label: 'Payment captured', date: at(0.1), done: order.status !== 'pending' });
  events.push({ label: 'Fulfilled', date: at(20), done: order.status === 'fulfilled' || order.status === 'refunded' });

  if (order.refunded > 0) events.push({ label: 'Refund issued', date: at(52), done: true });

  return events;
};

const account = (code: string, name: string, balance: number, children?: Account[]): Account => {
  if (children === undefined) return { id: code, code, name, balance };

  return { id: code, code, name, children, balance: children.reduce((sum, child) => sum + child.balance, 0) };
};

const deepNames = [
  'Restricted cash held in escrow for long-term supplier agreements across all regions',
  'Региональные резервы денежных средств',
  'الاحتياطيات النقدية الإقليمية',
  '地域別の現金準備金',
  'Escrow sub-ledger for the northern distribution and fulfilment network',
  'Z',
  'Unbrokenaccountnamewithoutanyspacesforedgecasetesting',
  'Reserve tranche',
  'Deepest level account with a very long name that keeps on going and going',
  'Level ten',
];

const createDeepChain = (level: number): Account => {
  const code = `19${String(level).padStart(2, '0')}`;

  if (level === deepNames.length) return account(code, deepNames[level - 1], 9_999_999_999.99);

  return account(code, deepNames[level - 1], 0, [createDeepChain(level + 1)]);
};

const createAccounts = (scenario: Scenario): Account[] => {
  if (scenario === 'empty') {
    return [
      account('1000', 'Assets', 0),
      account('2000', 'Liabilities', 0),
      account('3000', 'Equity', 0),
      account('4000', 'Revenue', 0),
      account('5000', 'Expenses', 0),
    ];
  }

  const currentAssets = [
    account('1110', 'Cash and equivalents', 0, [
      account('1111', 'Operating account', 184_220.45),
      account('1112', 'Payroll account', 42_600),
      account('1113', 'Petty cash', 860.2),
    ]),
    account('1200', 'Accounts receivable', 61_904.12),
    account('1300', 'Inventory', 0, [
      account('1310', 'Finished goods', 128_400),
      account('1320', 'Raw materials', 37_215.5),
    ]),
  ];

  if (scenario === 'stress') currentAssets.push(createDeepChain(1));

  return [
    account('1000', 'Assets', 0, [
      account('1100', 'Current assets', 0, currentAssets),
      account('1500', 'Fixed assets', 0, [
        account('1510', 'Equipment', 86_000),
        account('1590', 'Accumulated depreciation', -21_480),
      ]),
    ]),
    account('2000', 'Liabilities', 0, [
      account('2100', 'Accounts payable', 48_310.77),
      account('2200', 'Accrued expenses', 12_045),
      account('2300', 'Sales tax payable', 9_870.4),
      account('2500', 'Long-term loan', 150_000),
    ]),
    account('3000', 'Equity', 0, [
      account('3100', 'Owner capital', 200_000),
      account('3200', 'Retained earnings', 98_614.1),
    ]),
    account('4000', 'Revenue', 0, [
      account('4100', 'Online store', 612_480.9),
      account('4200', 'Marketplace', 248_120),
      account('4300', 'Wholesale', 131_775.25),
    ]),
    account('5000', 'Expenses', 0, [
      account('5100', 'Cost of goods sold', 402_310),
      account('5200', 'Payroll', 214_800),
      account('5300', 'Rent and utilities', 48_200),
      account('5400', 'Marketing', 61_450.8),
      account('5500', 'Software', 18_904.3),
    ]),
  ];
};

const entryKinds = [
  { description: 'Customer payment', direction: 1 },
  { description: 'Card settlement', direction: 1 },
  { description: 'Marketplace payout', direction: 1 },
  { description: 'Transfer in', direction: 1 },
  { description: 'Supplier invoice', direction: -1 },
  { description: 'Payroll run', direction: -1 },
  { description: 'Rent', direction: -1 },
  { description: 'Bank fee', direction: -1 },
  { description: 'Customer refund', direction: -1 },
  { description: 'Transfer out', direction: -1 },
];

const getEntryKinds = (target: Account) => {
  if (target.code.startsWith('4')) return entryKinds.filter((kind) => kind.direction > 0);
  if (target.code.startsWith('5')) return entryKinds.filter((kind) => kind.direction < 0);
  return entryKinds;
};

export const getEntries = (target: Account): Entry[] => {
  if (target.balance === 0) return [];

  const seed = Number(target.code) || 1;
  const today = startOfToday();

  return Array.from({ length: 8 }, (_, index) => {
    const magnitude = Math.abs(target.balance) * (0.01 + noise(seed + index) * 0.05);
    const kind = pick(getEntryKinds(target), seed + index * 13);

    return {
      id: `${target.id}-${index}`,
      date: toIsoDate(today - (index * 3 + Math.floor(noise(seed + index * 5) * 3)) * DAY),
      description: kind.description,
      amount: round(magnitude) * kind.direction,
    };
  });
};

const reportTemplates: ReportTemplate[] = [
  { id: 'profit-loss', name: 'Profit and loss', description: 'Revenue, cost of goods and operating expenses for a period.' },
  { id: 'balance-sheet', name: 'Balance sheet', description: 'Assets, liabilities and equity at the end of a period.' },
  { id: 'cash-flow', name: 'Cash flow', description: 'Cash in and out by operating, investing and financing.' },
  { id: 'sales-channel', name: 'Sales by channel', description: 'Orders, revenue and refunds for each sales channel.' },
  { id: 'tax-summary', name: 'Tax summary', description: 'Sales tax collected and owed, by region.' },
  { id: 'receivables', name: 'Receivables aging', description: 'Open invoices grouped by days overdue.' },
];

export interface Reports {
  templates: ReportTemplate[]
  history: ReportRun[]
}

const monthYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

const createReports = (scenario: Scenario): Reports => {
  if (scenario === 'empty') return { templates: reportTemplates, history: [] };

  const today = startOfToday();
  const stress = scenario === 'stress';
  const formats: ReportFormat[] = ['pdf', 'xlsx', 'csv'];
  const history: ReportRun[] = Array.from({ length: stress ? 120 : 9 }, (_, index) => {
    const template = reportTemplates[index % reportTemplates.length];
    let status: ReportStatus = 'ready';
    if (index === 0) status = 'scheduled';
    if (index === 4) status = 'failed';

    return {
      id: `run-${index}`,
      name: stress && index % 3 === 1 ? `${template.name} — consolidated for all subsidiaries, regions and currencies, including eliminations` : template.name,
      period: monthYear.format(today - (index + 1) * 30 * DAY),
      format: formats[index % formats.length],
      createdAt: new Date(today - index * 2.5 * DAY + 9 * 3_600_000).toISOString(),
      size: stress && index === 2 ? 9_999_999_999 : 18_000 + Math.floor(noise(index) * 2_400_000),
      status,
    };
  });

  const templates = reportTemplates.map((template, index) => ({
    ...template,
    lastRun: index < 4 ? new Date(today - (index + 1) * 4 * DAY).toISOString() : undefined,
  }));

  return { templates, history };
};

const channelPalette = [
  { id: 'online', label: 'Online store', share: 0.52, color: 'var(--color-blue-accent-500)' },
  { id: 'marketplace', label: 'Marketplace', share: 0.24, color: 'var(--color-purple-accent-500)' },
  { id: 'wholesale', label: 'Wholesale', share: 0.15, color: 'var(--color-green-accent-500)' },
  { id: 'retail', label: 'Retail', share: 0.09, color: 'var(--color-amber-accent-500)' },
];

const createActivity = (scenario: Scenario): ActivityDay[] => {
  const today = startOfToday();
  const mondayOffset = (new Date(today).getDay() + 6) % 7;
  const firstDay = today - (mondayOffset + (ACTIVITY_WEEKS - 1) * 7) * DAY;
  const length = (ACTIVITY_WEEKS - 1) * 7 + mondayOffset + 1;

  return Array.from({ length }, (_, index) => {
    const time = firstDay + index * DAY;
    const weekday = new Date(time).getDay();
    const weekend = weekday === 0 || weekday === 6 ? 0.4 : 1;
    let orders = Math.round(noise(time / DAY + 7) * 240 * weekend);
    if (scenario === 'empty') orders = 0;
    if (scenario === 'stress' && index % 11 === 0) orders = 9_999_999;

    return { date: toIsoDate(time), orders };
  });
};

const createDashboard = (scenario: Scenario, range: [string, string]): Dashboard => {
  const [start, end] = range;
  const days = daysBetween(start, end);
  const first = fromIsoDate(start);
  const empty = scenario === 'empty';
  const stress = scenario === 'stress';

  const series: DayPoint[] = Array.from({ length: days }, (_, index) => {
    const time = first + index * DAY;
    const weekday = new Date(time).getDay();
    const weekend = weekday === 0 || weekday === 6 ? 0.72 : 1;
    const revenue = empty ? 0 : round((14_000 + noise(time / DAY) * 9_000) * weekend * (1 + index / days / 6));
    const previous = empty ? 0 : round((13_000 + noise(time / DAY + 400) * 8_000) * weekend);

    return { date: toIsoDate(time), revenue: stress && index === days - 2 ? revenue * 40 : revenue, previous };
  });

  const revenue = series.reduce((sum, point) => sum + point.revenue, 0);
  const previousRevenue = series.reduce((sum, point) => sum + point.previous, 0);
  const orders = Math.round(revenue / 86);
  const previousOrders = Math.round(previousRevenue / 84);

  const kpis: Kpi[] = stress
    ? [
      { id: 'revenue', label: 'Revenue', value: 9_999_999_999.99, previous: 1_250_000, format: 'money' },
      { id: 'orders', label: 'Orders', value: 9_999_999, previous: 12_000_000, format: 'count' },
      { id: 'conversion', label: 'Conversion', value: 0.0004, previous: 0.0391, format: 'percent' },
      { id: 'refunds', label: 'Refunds', value: -1_234_567.89, previous: 980_000, format: 'money', lowerIsBetter: true },
    ]
    : [
      { id: 'revenue', label: 'Revenue', value: revenue, previous: previousRevenue, format: 'money' },
      { id: 'orders', label: 'Orders', value: orders, previous: previousOrders, format: 'count' },
      { id: 'conversion', label: 'Conversion', value: empty ? 0 : 0.0342, previous: empty ? 0 : 0.0318, format: 'percent' },
      { id: 'refunds', label: 'Refunds', value: round(revenue * 0.017), previous: round(previousRevenue * 0.021), format: 'money', lowerIsBetter: true },
    ];

  const channels = channelPalette.map((channel) => ({
    id: channel.id,
    label: stress && channel.id === 'retail' ? 'Розничные магазины и партнёрские точки продаж' : channel.label,
    value: round(revenue * channel.share),
    color: channel.color,
  }));

  const targets: Target[] = [
    { id: 'revenue', label: 'Monthly revenue', value: empty ? 0 : 412_800, goal: 500_000, format: 'money' },
    { id: 'orders', label: 'Orders shipped on time', value: empty ? 0 : 0.94, goal: 0.98, format: 'percent' },
    { id: 'customers', label: 'New customers', value: empty ? 0 : stress ? 9_999_999 : 1_284, goal: 1_200, format: 'count' },
  ];

  const catalog = stress ? [...stressProducts, ...products] : products;
  const topProducts: TopProduct[] = empty
    ? []
    : catalog.slice(0, 6).map((product, index) => {
      const units = stress && index === 0 ? 9_999_999 : Math.round(revenue / product.price / (8 + index * 3));
      return { id: product.sku, name: product.name, sku: product.sku, units, revenue: round(units * product.price) };
    }).sort((left, right) => right.revenue - left.revenue);

  return { kpis, series, channels, targets, activity: createActivity(scenario), products: topProducts };
};

const latency = () => 300 + Math.random() * 300;

export class ApiError extends Error {}

export function createApi(scenario: Scenario) {
  const failing = new Set(['dashboard', 'orders', 'export', 'report', 'refund']);
  const transactions = createTransactionSource(scenario);
  const reports = createReports(scenario);

  const respond = <Result>(kind: string, attempt: number, make: () => Result, message: string): Promise<Result> => {
    if (scenario === 'loading') return new Promise<Result>(() => {});

    return new Promise<Result>((resolve, reject) => {
      setTimeout(() => {
        if (scenario === 'error' && failing.has(kind) && attempt === 0) {
          reject(new ApiError(message));
          return;
        }
        resolve(make());
      }, latency());
    });
  };

  const counts: Partial<Record<PageId, number>> = scenario === 'loading' ? {} : {
    transactions: Math.min(transactions.count, PENDING_TRANSACTIONS),
    orders: createOrders(scenario).filter((order) => order.status === 'pending').length,
    reports: reports.history.filter((run) => run.status === 'failed').length,
  };

  return {
    scenario,
    counts,
    loadDashboard: (range: string, attempt: number) => {
      const [start, end] = range.split('/');
      return respond('dashboard', attempt, () => createDashboard(scenario, [start, end]), 'The metrics service did not respond in time.');
    },
    loadTransactions: (_: null, attempt: number) => respond('transactions', attempt, () => transactions, 'Transactions could not be loaded.'),
    loadOrders: (_: null, attempt: number) => respond('orders', attempt, () => createOrders(scenario), 'The orders service returned an error (503).'),
    loadAccounts: (_: null, attempt: number) => respond('accounts', attempt, () => createAccounts(scenario), 'Accounts could not be loaded.'),
    loadReports: (_: null, attempt: number) => respond('reports', attempt, () => reports, 'Reports could not be loaded.'),
    exportTransactions: (rows: number, attempt: number) => respond('export', attempt, () => rows, 'The export service is busy. Nothing was exported.'),
    refundOrder: (amount: number, attempt: number) => respond('refund', attempt, () => amount, 'The payment provider declined the refund. No money was moved.'),
    generateReport: (request: ReportRequest, attempt: number) => respond('report', attempt, () => request, 'The ledger is being closed for the month. Try again in a minute.'),
  };
}

export type Api = ReturnType<typeof createApi>;
