export type Scenario = 'default' | 'empty' | 'loading' | 'error' | 'stress';

export type PageId = 'profile' | 'team' | 'billing' | 'security' | 'notifications' | 'appearance';
export type Role = 'owner' | 'admin' | 'member' | 'viewer';
export type PlanId = 'starter' | 'pro' | 'business';
export type Cycle = 'monthly' | 'yearly';
export type InvoiceStatus = 'paid' | 'open' | 'failed' | 'refunded';
export type Channel = 'email' | 'push' | 'inApp';
export type ThemeChoice = 'light' | 'dark' | 'system';
export type Density = 'compact' | 'default' | 'comfortable';
export type DeviceKind = 'desktop' | 'mobile' | 'tablet';

export interface Account {
  name: string
  email: string
  workspace: string
  slug: string
}

export interface Profile {
  name: string
  email: string
  phone: string
  timeZone: string
  language: string
  bio: string
  photo: string
}

export interface Member {
  id: string
  name: string
  email: string
  role: Role
  lastActive: Date | null
  you: boolean
}

export interface Invite {
  id: string
  email: string
  role: Role
  sentAt: Date
}

export interface Team {
  members: Member[]
  invites: Invite[]
  seats: number
}

export interface StorageUsage {
  id: string
  label: string
  gigabytes: number
}

export interface PaymentCard {
  brand: string
  last4: string
  expiry: string
}

export interface Billing {
  plan: PlanId
  cycle: Cycle
  seats: number
  usedSeats: number
  apiCalls: number
  apiLimit: number
  storage: StorageUsage[]
  storageLimit: number
  card: PaymentCard | null
  renewsAt: Date
  endsAt: Date | null
}

export interface Invoice {
  id: string
  number: string
  issuedAt: Date
  amount: number
  status: InvoiceStatus
}

export interface ApiKey {
  id: string
  name: string
  prefix: string
  createdAt: Date
  lastUsed: Date | null
}

export interface Session {
  id: string
  browser: string
  system: string
  device: DeviceKind
  location: string
  lastSeen: Date
  current: boolean
}

export interface Security {
  twoFactor: boolean
  loginAlerts: boolean
  passwordChangedAt: Date
  apiKeys: ApiKey[]
  sessions: Session[]
}

export interface NotificationSettings {
  channels: Record<string, Channel[]>
  paused: boolean
  pausedUntil: string
  quietHours: boolean
  quietFrom: string
  quietTo: string
}

export interface AppearanceSettings {
  theme: ThemeChoice
  accent: string
  density: Density
}

export interface Resources {
  profile: Profile
  team: Team
  billing: Billing
  invoices: Invoice[]
  security: Security
  notifications: NotificationSettings
  appearance: AppearanceSettings
}

export type ResourceKind = keyof Resources;

export interface OnboardingAnswers {
  workspace: string
  slug: string
  teamSize: string
  country: string
  interests: string[]
}

export interface Plan {
  id: PlanId
  name: string
  price: number
  description: string
  apiLimit: number
}

export const plans: Plan[] = [
  { id: 'starter', name: 'Starter', price: 8, description: 'For small teams getting organized.', apiLimit: 100_000 },
  { id: 'pro', name: 'Pro', price: 16, description: 'Advanced roles, audit log and API access.', apiLimit: 1_000_000 },
  { id: 'business', name: 'Business', price: 32, description: 'SSO, data residency and priority support.', apiLimit: 10_000_000 },
];

export const YEARLY_DISCOUNT = 0.2;

export const roles: { value: Role, label: string, description: string }[] = [
  { value: 'admin', label: 'Admin', description: 'Manages members, billing and security.' },
  { value: 'member', label: 'Member', description: 'Works in projects and invites guests.' },
  { value: 'viewer', label: 'Viewer', description: 'Reads and comments, cannot edit.' },
];

export const roleLabels: Record<Role, string> = {
  owner: 'Owner',
  admin: 'Admin',
  member: 'Member',
  viewer: 'Viewer',
};

export const notificationEvents = [
  { id: 'mentions', group: 'activity', label: 'Mentions', description: 'Someone mentions you in a comment.' },
  { id: 'comments', group: 'activity', label: 'Replies', description: 'Replies to threads you follow.' },
  { id: 'assigned', group: 'activity', label: 'Assigned to you', description: 'A task or review is assigned to you.' },
  { id: 'joined', group: 'activity', label: 'New members', description: 'Someone accepts an invite.' },
  { id: 'billing', group: 'account', label: 'Billing', description: 'Invoices, failed payments and plan changes.' },
  { id: 'security', group: 'account', label: 'Security', description: 'New sign-ins and password changes.' },
  { id: 'product', group: 'account', label: 'Product updates', description: 'New features, about once a month.' },
] as const;

export const DEMO_PASSWORD = 'demo1234';
export const DEMO_CODE = '246810';

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;

const daysAgo = (days: number) => new Date(Date.now() - days * DAY);
const daysAhead = (days: number) => new Date(Date.now() + days * DAY);

const isoDate = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const isoDateTime = (date: Date) => {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${isoDate(date)}T${hours}:${minutes}`;
};

const createRandom = (seed: number) => {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
};

const firstNames = ['Dana', 'Leo', 'Priya', 'Marcus', 'Yuki', 'Sofia', 'Omar', 'Hanna', 'Mateo', 'Iris', 'Noah', 'Amara', 'Felix', 'Lena', 'Kai', 'Nora', 'Theo', 'Maya', 'Elias', 'Zara', 'Jonas', 'Aiko', 'Ruben', 'Elif'];
const lastNames = ['Whitfield', 'Okafor', 'Raman', 'Lindqvist', 'Tanaka', 'Moreau', 'Haddad', 'Berg', 'Alvarez', 'Novak', 'Brennan', 'Mensah', 'Keller', 'Sato', 'Duarte', 'Fischer', 'Ito', 'Costa', 'Walsh', 'Petrov', 'Hale', 'Kim', 'Rossi', 'Yilmaz'];

const stressNames = [
  'Maximilian-Alexander Konstantinopoulos-Vanderwoude-Fitzgerald the Third',
  'محمد عبد الرحمن الحسيني',
  '王小明',
  'Анастасия Воскресенская-Подгорная',
  'Q',
  '🦊 Kit',
  'Ngozi Chukwuemeka-Adeyemi-Oluwaseun',
  'Søren Østergaard',
  '佐藤 健太郎',
  'J',
];

const stressEmail = (index: number) => {
  if (index % 7 === 0) return `maximilianalexanderkonstantinopoulosvanderwoude${index}@an-extremely-long-subdomain.harbor-laboratories-research.example`;
  if (index % 5 === 0) return `q${index}@h.example`;
  return `member.${index}@harbor.example`;
};

const slugOf = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const createMembers = (scenario: Scenario, you: Account): Member[] => {
  const owner: Member = { id: 'member-you', name: you.name, email: you.email, role: 'owner', lastActive: new Date(), you: true };
  if (scenario === 'empty') return [owner];

  const random = createRandom(7);
  const count = scenario === 'stress' ? 1999 : 23;
  const roleCycle: Role[] = ['admin', 'member', 'member', 'member', 'viewer', 'member'];

  const others = Array.from({ length: count }, (_, index): Member => {
    const stress = scenario === 'stress';
    const first = firstNames[index % firstNames.length];
    const last = lastNames[(index * 7) % lastNames.length];
    const name = stress ? stressNames[index % stressNames.length] : `${first} ${last}`;
    const email = stress ? stressEmail(index) : `${first}.${last}@harbor.example`.toLowerCase();
    const minutes = Math.floor(random() * 60 * 24 * 40);
    const neverActive = index % 9 === 8;

    return {
      id: `member-${index}`,
      name,
      email,
      role: roleCycle[index % roleCycle.length],
      lastActive: neverActive ? null : new Date(Date.now() - minutes * MINUTE),
      you: false,
    };
  });

  return [owner, ...others];
};

const createInvites = (scenario: Scenario): Invite[] => {
  if (scenario === 'empty') return [];

  const count = scenario === 'stress' ? 300 : 3;
  const samples = ['casey.lin@harbor.example', 'r.osei@harbor.example', 'contractor@studio.example'];

  return Array.from({ length: count }, (_, index) => ({
    id: `invite-${index}`,
    email: scenario === 'stress' ? stressEmail(index + 3) : samples[index],
    role: index === 0 ? 'admin' : 'member',
    sentAt: daysAgo(index + 1),
  }));
};

const createInvoices = (scenario: Scenario): Invoice[] => {
  if (scenario === 'empty') return [];

  const count = scenario === 'stress' ? 400 : 14;
  const statuses: InvoiceStatus[] = ['paid', 'paid', 'paid', 'paid', 'paid', 'failed', 'paid', 'paid', 'refunded', 'paid'];

  return Array.from({ length: count }, (_, index) => {
    const issuedAt = new Date();
    issuedAt.setDate(1);
    issuedAt.setMonth(issuedAt.getMonth() - index);
    const stress = scenario === 'stress';

    return {
      id: `invoice-${index}`,
      number: `INV-${String(2026_0400 - index).padStart(7, '0')}`,
      issuedAt,
      amount: stress ? 9_999_999.99 - index : 384 - (index % 4) * 16,
      status: index === 0 ? 'open' : statuses[index % statuses.length],
    };
  });
};

const createSessions = (scenario: Scenario): Session[] => {
  const current: Session = { id: 'session-current', browser: 'Chrome', system: 'macOS', device: 'desktop', location: 'Lisbon, Portugal', lastSeen: new Date(), current: true };
  if (scenario === 'empty') return [current];

  const samples: Omit<Session, 'id' | 'lastSeen' | 'current'>[] = [
    { browser: 'Safari', system: 'iOS', device: 'mobile', location: 'Lisbon, Portugal' },
    { browser: 'Firefox', system: 'Windows', device: 'desktop', location: 'Berlin, Germany' },
    { browser: 'Safari', system: 'iPadOS', device: 'tablet', location: 'Porto, Portugal' },
  ];
  const count = scenario === 'stress' ? 40 : samples.length;

  const others = Array.from({ length: count }, (_, index) => {
    const sample = samples[index % samples.length];
    const location = scenario === 'stress' && index % 4 === 0 ? 'Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch, United Kingdom of Great Britain and Northern Ireland' : sample.location;

    return { ...sample, location, id: `session-${index}`, lastSeen: new Date(Date.now() - (index + 1) * 5 * HOUR), current: false };
  });

  return [current, ...others];
};

const createApiKeys = (scenario: Scenario): ApiKey[] => {
  if (scenario === 'empty') return [];

  const samples = ['Production sync', 'Staging', 'Analytics export'];
  const count = scenario === 'stress' ? 60 : samples.length;

  return Array.from({ length: count }, (_, index) => ({
    id: `key-${index}`,
    name: scenario === 'stress' && index % 3 === 0 ? `Nightly data warehouse synchronisation job for the international reporting pipeline №${index}` : samples[index % samples.length],
    prefix: `hl_live_${(index * 7919).toString(16).padStart(4, '0')}`,
    createdAt: daysAgo(30 + index * 11),
    lastUsed: index === 2 ? null : daysAgo(index),
  }));
};

const createAccount = (scenario: Scenario): Account => {
  if (scenario === 'stress') {
    return {
      name: 'Maximilian-Alexander Konstantinopoulos-Vanderwoude',
      email: 'maximilian.alexander.konstantinopoulos.vanderwoude@an-extremely-long-subdomain.harbor-laboratories-research.example',
      workspace: 'Международная ассоциация 🌍 Harbor Laboratories & Research Collective',
      slug: 'harbor-laboratories-research-collective-international',
    };
  }
  if (scenario === 'empty') return { name: '', email: '', workspace: '', slug: '' };

  return { name: 'Alex Morgan', email: 'alex.morgan@harbor.example', workspace: 'Harbor Labs', slug: 'harbor-labs' };
};

const createProfile = (scenario: Scenario, account: Account): Profile => {
  if (scenario === 'empty') return { name: account.name, email: account.email, phone: '', timeZone: 'Europe/Lisbon', language: 'en', bio: '', photo: '' };

  const bio = scenario === 'stress'
    ? 'Leads the platform group across four time zones. Previously built payment infrastructure, wrote two books about typography, and still answers every support ticket personally on Fridays. 日本語も少し話せます。'
    : 'Product lead for billing and onboarding. Based in Lisbon.';

  return { name: account.name, email: account.email, phone: '+351912345678', timeZone: 'Europe/Lisbon', language: 'en', bio, photo: '' };
};

const createBilling = (scenario: Scenario, members: number): Billing => {
  if (scenario === 'empty') {
    return {
      plan: 'starter',
      cycle: 'monthly',
      seats: 5,
      usedSeats: members,
      apiCalls: 0,
      apiLimit: 100_000,
      storage: [
        { id: 'documents', label: 'Documents', gigabytes: 0 },
        { id: 'media', label: 'Media', gigabytes: 0 },
        { id: 'backups', label: 'Backups', gigabytes: 0 },
        { id: 'other', label: 'Other', gigabytes: 0 },
      ],
      storageLimit: 50,
      card: null,
      renewsAt: daysAhead(14),
      endsAt: null,
    };
  }

  if (scenario === 'stress') {
    return {
      plan: 'business',
      cycle: 'yearly',
      seats: 2000,
      usedSeats: members,
      apiCalls: 9_999_999,
      apiLimit: 10_000_000,
      storage: [
        { id: 'documents', label: 'Documents and spreadsheets from every connected workspace', gigabytes: 48_210 },
        { id: 'media', label: 'Media', gigabytes: 31_904 },
        { id: 'backups', label: 'Backups', gigabytes: 19_876 },
        { id: 'other', label: 'Other', gigabytes: 9 },
      ],
      storageLimit: 100_000,
      card: { brand: 'Visa', last4: '4242', expiry: isoDate(daysAhead(400)) },
      renewsAt: daysAhead(200),
      endsAt: null,
    };
  }

  return {
    plan: 'pro',
    cycle: 'monthly',
    seats: 30,
    usedSeats: members,
    apiCalls: 412_380,
    apiLimit: 1_000_000,
    storage: [
      { id: 'documents', label: 'Documents', gigabytes: 182 },
      { id: 'media', label: 'Media', gigabytes: 96 },
      { id: 'backups', label: 'Backups', gigabytes: 64 },
      { id: 'other', label: 'Other', gigabytes: 21 },
    ],
    storageLimit: 500,
    card: { brand: 'Visa', last4: '4242', expiry: isoDate(daysAhead(620)) },
    renewsAt: daysAhead(18),
    endsAt: null,
  };
};

const createNotifications = (scenario: Scenario): NotificationSettings => {
  const until = daysAhead(3);
  until.setHours(9, 0, 0, 0);

  return {
    channels: {
      mentions: ['email', 'push', 'inApp'],
      comments: ['inApp'],
      assigned: ['email', 'inApp'],
      joined: scenario === 'empty' ? ['email', 'inApp'] : ['inApp'],
      billing: ['email'],
      security: ['email', 'push'],
      product: [],
    },
    paused: false,
    pausedUntil: isoDateTime(until),
    quietHours: scenario !== 'empty',
    quietFrom: '22:00',
    quietTo: '07:30',
  };
};

export const stressInviteEmails = Array.from({ length: 140 }, (_, index) => {
  if (index % 13 === 4) return `not-an-address-${index}`;
  if (index % 6 === 0) return `extraordinarily.long.address.for.someone.${index}@a-very-long-department-name.harbor-laboratories.example`;
  return `teammate.${index}@harbor.example`;
});

export const accentPresets = [
  { name: 'Blue', value: '#0a84ff' },
  { name: 'Indigo', value: '#5e5ce6' },
  { name: 'Purple', value: '#bf5af2' },
  { name: 'Pink', value: '#ff375f' },
  { name: 'Orange', value: '#ff9f0a' },
  { name: 'Green', value: '#30d158' },
  { name: 'Teal', value: '#40c8e0' },
  { name: 'Graphite', value: '#8e8e93' },
];

const errorMessages: Record<string, string> = {
  profile: 'The profile service did not respond in time.',
  team: 'The member directory timed out.',
  billing: 'The billing provider is not reachable right now.',
  invoices: 'Invoices could not be fetched from the billing provider.',
  security: 'Security settings could not be loaded.',
  notifications: 'Notification preferences could not be loaded.',
  appearance: 'Appearance settings could not be loaded.',
};

const clone = <Value>(value: Value): Value => structuredClone(value);

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export class RequestError extends Error {}

export const createApi = (scenario: Scenario) => {
  const account = createAccount(scenario);
  const members = createMembers(scenario, account);
  const billing = createBilling(scenario, members.length);
  const database: Resources = {
    profile: createProfile(scenario, account),
    team: { members, invites: createInvites(scenario), seats: billing.seats },
    billing,
    invoices: createInvoices(scenario),
    security: {
      twoFactor: scenario === 'default' || scenario === 'error',
      loginAlerts: true,
      passwordChangedAt: daysAgo(scenario === 'empty' ? 0 : 94),
      apiKeys: createApiKeys(scenario),
      sessions: createSessions(scenario),
    },
    notifications: createNotifications(scenario),
    appearance: { theme: 'system', accent: accentPresets[0].value, density: 'default' },
  };
  const loaded = new Set<ResourceKind>();
  const failed = new Set<string>();
  let onboarded = scenario !== 'empty';

  const settle = async (kind: string, message: string) => {
    if (scenario === 'loading') await new Promise(() => undefined);
    await wait(300 + Math.random() * 300);

    if (scenario === 'error' && !failed.has(kind)) {
      failed.add(kind);
      throw new RequestError(message);
    }
  };

  const send = async (kind: string) => settle(kind, 'The server did not respond. Your changes are kept, try again.');

  return {
    scenario,
    account,

    get onboarded() {
      return onboarded;
    },

    peek<Kind extends ResourceKind>(kind: Kind): Resources[Kind] | undefined {
      if (!loaded.has(kind)) return undefined;
      return clone(database[kind]);
    },

    async load<Kind extends ResourceKind>(kind: Kind): Promise<Resources[Kind]> {
      await settle(kind, errorMessages[kind]);
      loaded.add(kind);
      return clone(database[kind]);
    },

    async signIn(email: string, password: string) {
      await send('sign-in');
      if (password !== DEMO_PASSWORD) throw new RequestError('The email or password is incorrect. Check both, or reset your password.');

      if (account.email === '') {
        account.email = email;
        database.profile.email = email;
        database.team.members[0].email = email;
      }
    },

    async verifyCode(code: string) {
      await wait(500);
      if (code !== DEMO_CODE) throw new RequestError('That code is wrong or has expired.');
    },

    async resendCode() {
      await wait(300);
    },

    async requestPasswordReset(email: string) {
      await wait(500);
      return email;
    },

    async completeOnboarding(answers: OnboardingAnswers) {
      await wait(600);
      account.workspace = answers.workspace;
      account.slug = answers.slug;
      onboarded = true;
    },

    async saveProfile(profile: Profile) {
      await send('save-profile');
      database.profile = clone(profile);
      account.name = profile.name;
      account.email = profile.email;
      database.team.members[0].name = profile.name;
      database.team.members[0].email = profile.email;
      return clone(profile);
    },

    async invite(emails: string[], role: Role) {
      await send('invite');
      const invalid = emails.find((email) => !isEmail(email));
      if (invalid) throw new RequestError(`${invalid} is not a valid address.`);

      const invites = emails.map((email, index) => ({ id: `invite-new-${Date.now()}-${index}`, email, role, sentAt: new Date() }));
      database.team.invites = [...invites, ...database.team.invites];
      return clone(database.team);
    },

    async revokeInvite(id: string) {
      await wait(300);
      database.team.invites = database.team.invites.filter((invite) => invite.id !== id);
      return clone(database.team);
    },

    async restoreInvite(invite: Invite) {
      await wait(300);
      database.team.invites = [...database.team.invites, invite].sort((first, second) => second.sentAt.getTime() - first.sentAt.getTime());
      return clone(database.team);
    },

    async changeRole(id: string, role: Role) {
      await wait(300);
      database.team.members = database.team.members.map((member) => (member.id === id ? { ...member, role } : member));
      return clone(database.team);
    },

    async removeMember(id: string) {
      await wait(400);
      database.team.members = database.team.members.filter((member) => member.id !== id);
      database.billing.usedSeats = database.team.members.length;
      return clone(database.team);
    },

    async restoreMember(member: Member, index: number) {
      await wait(300);
      database.team.members.splice(index, 0, member);
      database.billing.usedSeats = database.team.members.length;
      return clone(database.team);
    },

    async changePlan(plan: PlanId, cycle: Cycle, seats: number) {
      await send('change-plan');
      database.billing = { ...database.billing, plan, cycle, seats, apiLimit: plans.find((item) => item.id === plan)?.apiLimit ?? database.billing.apiLimit };
      database.team.seats = seats;
      return clone(database.billing);
    },

    async saveCard(number: string, expiry: string) {
      await send('pay');
      database.billing.card = { brand: number.startsWith('5') ? 'Mastercard' : 'Visa', last4: number.slice(-4), expiry };
      return clone(database.billing);
    },

    async cancelSubscription() {
      await send('cancel');
      database.billing.endsAt = database.billing.renewsAt;
      return clone(database.billing);
    },

    async resumeSubscription() {
      await wait(400);
      database.billing.endsAt = null;
      return clone(database.billing);
    },

    async changePassword() {
      await send('change-password');
      database.security.passwordChangedAt = new Date();
      return clone(database.security);
    },

    async setSecurityFlags(flags: Partial<Pick<Security, 'twoFactor' | 'loginAlerts'>>) {
      await wait(300);
      database.security = { ...database.security, ...flags };
      return clone(database.security);
    },

    async createApiKey(name: string) {
      await send('create-key');
      const id = `key-new-${Date.now()}`;
      const secret = `hl_live_${Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
      database.security.apiKeys = [{ id, name, prefix: secret.slice(0, 12), createdAt: new Date(), lastUsed: null }, ...database.security.apiKeys];
      return { security: clone(database.security), secret };
    },

    async revokeApiKey(id: string) {
      await wait(300);
      database.security.apiKeys = database.security.apiKeys.filter((key) => key.id !== id);
      return clone(database.security);
    },

    async restoreApiKey(key: ApiKey) {
      await wait(300);
      database.security.apiKeys = [...database.security.apiKeys, key].sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime());
      return clone(database.security);
    },

    async revokeSessions(ids: string[]) {
      await wait(400);
      database.security.sessions = database.security.sessions.filter((session) => !ids.includes(session.id));
      return clone(database.security);
    },

    async restoreSessions(sessions: Session[]) {
      await wait(300);
      database.security.sessions = [...database.security.sessions, ...sessions].sort((first, second) => second.lastSeen.getTime() - first.lastSeen.getTime());
      return clone(database.security);
    },

    async saveNotifications(settings: NotificationSettings) {
      await send('save-notifications');
      database.notifications = clone(settings);
      return clone(settings);
    },

    async saveAppearance(settings: AppearanceSettings) {
      await send('save-appearance');
      database.appearance = clone(settings);
      return clone(settings);
    },
  };
};

export type Api = ReturnType<typeof createApi>;

export { isEmail, slugOf, isoDate };
