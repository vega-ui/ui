import { createSettle, noise, pick, wave, type LogLine, type Scenario } from './data';

export type DistributionStatus = 'deployed' | 'deploying' | 'disabled' | 'error';
export type OriginKind = 'service' | 'bucket' | 'url';
export type TtlUnit = 's' | 'min' | 'h' | 'd';
export type KeyMode = 'none' | 'all' | 'allow';
export type EdgeAction = 'request-header' | 'response-header' | 'remove-header' | 'redirect-301' | 'redirect-302' | 'rewrite';
export type LimitAction = 'block' | 'challenge' | 'log';
export type PurgeKind = 'urls' | 'prefix' | 'tag' | 'all' | 'prefetch';
export type DomainState = 'pending' | 'verified' | 'failed';
export type PriceClass = 'all' | 'core' | 'regional';

export interface Origin {
  id: string
  name: string
  kind: OriginKind
  address: string
  weight: number
  healthPath: string
  interval: number
  healthyThreshold: number
  unhealthyThreshold: number
  connectTimeout: number
  readTimeout: number
  keepAlive: boolean
}

export interface CacheRule {
  id: string
  pattern: string
  ttl: number
  unit: TtlUnit
  respectOrigin: boolean
  query: KeyMode
  queryKeys: string[]
  headers: string[]
  cookies: string[]
  staleWhileRevalidate: number
  bypass: string[]
}

export interface EdgeRule {
  id: string
  condition: string
  action: EdgeAction
  name: string
  value: string
}

export interface RateLimit {
  id: string
  path: string
  requests: number
  window: number
  action: LimitAction
}

export interface WafSet {
  id: string
  label: string
  description: string
  enabled: boolean
  sensitivity: number
}

export interface SigningKey {
  id: string
  createdAt: number
  retiresAt: number | null
}

export interface Domain {
  name: string
  state: DomainState
}

export interface LogDestination {
  id: string
  kind: 'bucket' | 'stream' | 'http'
  target: string
  enabled: boolean
}

export interface DistributionConfig {
  origins: Origin[]
  shield: string
  cache: CacheRule[]
  edge: EdgeRule[]
  cors: { enabled: boolean, origins: string[], methods: string[], maxAge: number }
  certificate: 'managed' | 'custom'
  certificateFile: string | null
  minTls: '1.0' | '1.2' | '1.3'
  hsts: boolean
  hstsMaxAge: number
  waf: WafSet[]
  limits: RateLimit[]
  geoMode: 'deny' | 'allow'
  countries: string[]
  ipAllow: string
  ipDeny: string
  bots: boolean
  signedUrls: boolean
  keys: SigningKey[]
  gzip: boolean
  brotli: boolean
  contentTypes: string[]
  images: boolean
  imageFormat: 'auto' | 'webp' | 'avif'
  quality: number
  resize: boolean
  http3: boolean
  earlyHints: boolean
  minify: string[]
  sampling: number
  destinations: LogDestination[]
  domains: Domain[]
  rootObject: string
  errorPages: { id: string, status: number, path: string }[]
  priceClass: PriceClass
}

export interface Purge {
  id: string
  kind: PurgeKind
  targets: string[]
  at: number
  tick: number
  fails: boolean
}

export interface Distribution {
  id: string
  name: string
  seed: number
  enabled: boolean
  broken: boolean
  createdAt: number
  config: DistributionConfig
  deployTick: number | null
  purges: Purge[]
}

export interface Pop {
  code: string
  area: string
  longitude: number
  latitude: number
}

export const pops: Pop[] = [
  { code: 'fra', area: 'Frankfurt', longitude: 8.7, latitude: 50.1 },
  { code: 'ams', area: 'Amsterdam', longitude: 4.9, latitude: 52.4 },
  { code: 'lon', area: 'London', longitude: -0.1, latitude: 51.5 },
  { code: 'par', area: 'Paris', longitude: 2.35, latitude: 48.9 },
  { code: 'mad', area: 'Madrid', longitude: -3.7, latitude: 40.4 },
  { code: 'mil', area: 'Milan', longitude: 9.2, latitude: 45.5 },
  { code: 'waw', area: 'Warsaw', longitude: 21, latitude: 52.2 },
  { code: 'sto', area: 'Stockholm', longitude: 18.1, latitude: 59.3 },
  { code: 'ist', area: 'Istanbul', longitude: 29, latitude: 41 },
  { code: 'dxb', area: 'Gulf', longitude: 55.3, latitude: 25.2 },
  { code: 'bom', area: 'Mumbai', longitude: 72.9, latitude: 19.1 },
  { code: 'sin', area: 'Singapore', longitude: 103.8, latitude: 1.35 },
  { code: 'hkg', area: 'Hong Kong', longitude: 114.2, latitude: 22.3 },
  { code: 'tyo', area: 'Tokyo', longitude: 139.7, latitude: 35.7 },
  { code: 'sel', area: 'Seoul', longitude: 127, latitude: 37.6 },
  { code: 'syd', area: 'Sydney', longitude: 151.2, latitude: -33.9 },
  { code: 'akl', area: 'Auckland', longitude: 174.8, latitude: -36.8 },
  { code: 'jnb', area: 'Johannesburg', longitude: 28, latitude: -26.2 },
  { code: 'los', area: 'Lagos', longitude: 3.4, latitude: 6.5 },
  { code: 'nbo', area: 'Nairobi', longitude: 36.8, latitude: -1.3 },
  { code: 'gru', area: 'São Paulo', longitude: -46.6, latitude: -23.5 },
  { code: 'scl', area: 'Santiago', longitude: -70.7, latitude: -33.4 },
  { code: 'bog', area: 'Bogotá', longitude: -74.1, latitude: 4.7 },
  { code: 'mex', area: 'Mexico City', longitude: -99.1, latitude: 19.4 },
  { code: 'mia', area: 'Miami', longitude: -80.2, latitude: 25.8 },
  { code: 'iad', area: 'Virginia', longitude: -77.5, latitude: 39 },
  { code: 'nyc', area: 'New York', longitude: -74, latitude: 40.7 },
  { code: 'ord', area: 'Chicago', longitude: -87.6, latitude: 41.9 },
  { code: 'dfw', area: 'Dallas', longitude: -96.8, latitude: 32.8 },
  { code: 'den', area: 'Denver', longitude: -105, latitude: 39.7 },
  { code: 'sea', area: 'Seattle', longitude: -122.3, latitude: 47.6 },
  { code: 'sjc', area: 'San Jose', longitude: -121.9, latitude: 37.3 },
  { code: 'yyz', area: 'Toronto', longitude: -79.4, latitude: 43.7 },
];

export const priceClasses: { id: PriceClass, label: string, description: string, pops: number }[] = [
  { id: 'all', label: 'All locations', description: 'Best latency everywhere', pops: pops.length },
  { id: 'core', label: 'North America, Europe, Asia', description: 'Skips the most expensive locations', pops: 26 },
  { id: 'regional', label: 'North America and Europe', description: 'Lowest price', pops: 18 },
];

export const countries = [
  'Argentina', 'Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Chile', 'China', 'Colombia', 'Czechia', 'Denmark', 'Egypt',
  'Finland', 'France', 'Germany', 'Greece', 'India', 'Indonesia', 'Ireland', 'Israel', 'Italy', 'Japan', 'Kenya', 'Mexico',
  'Netherlands', 'New Zealand', 'Nigeria', 'Norway', 'Poland', 'Portugal', 'Saudi Arabia', 'Singapore', 'South Africa',
  'South Korea', 'Spain', 'Sweden', 'Switzerland', 'Thailand', 'Turkey', 'Ukraine', 'United Kingdom', 'United States', 'Vietnam',
];

export const ttlUnits: { id: TtlUnit, label: string, seconds: number }[] = [
  { id: 's', label: 'seconds', seconds: 1 },
  { id: 'min', label: 'minutes', seconds: 60 },
  { id: 'h', label: 'hours', seconds: 3_600 },
  { id: 'd', label: 'days', seconds: 86_400 },
];

export const edgeActions: { id: EdgeAction, label: string }[] = [
  { id: 'request-header', label: 'Set request header' },
  { id: 'response-header', label: 'Set response header' },
  { id: 'remove-header', label: 'Remove response header' },
  { id: 'redirect-301', label: 'Redirect 301' },
  { id: 'redirect-302', label: 'Redirect 302' },
  { id: 'rewrite', label: 'Rewrite path' },
];

export const PROPAGATION_TICKS = 14;
export const PURGE_TICKS = 6;

const DAY = 86_400_000;

const wafSets = (): WafSet[] => [
  { id: 'core', label: 'Core rule set', description: 'Injection, traversal and protocol attacks', enabled: true, sensitivity: 3 },
  { id: 'apps', label: 'Known application exploits', description: 'Published vulnerabilities in common web apps', enabled: true, sensitivity: 2 },
  { id: 'reputation', label: 'IP reputation', description: 'Blocks sources seen in recent attacks', enabled: false, sensitivity: 2 },
  { id: 'anomaly', label: 'Anomaly scoring', description: 'Scores unusual request shapes before they reach the origin', enabled: false, sensitivity: 1 },
];

const baseConfig = (domain: string, origin: string, kind: OriginKind, stress: boolean, index: number): DistributionConfig => ({
  origins: [
    { id: 'o-primary', name: 'primary', kind, address: origin, weight: 80, healthPath: '/healthz', interval: 10, healthyThreshold: 2, unhealthyThreshold: 3, connectTimeout: 5, readTimeout: 30, keepAlive: true },
    { id: 'o-secondary', name: 'secondary', kind: 'url', address: `https://backup.${domain}`, weight: 20, healthPath: '/healthz', interval: 30, healthyThreshold: 2, unhealthyThreshold: 2, connectTimeout: 5, readTimeout: 30, keepAlive: true },
  ],
  shield: 'eu-1',
  cache: stress
    ? Array.from({ length: 240 }, (_, ruleIndex) => ({
        id: `r-${ruleIndex}`,
        pattern: ruleIndex % 17 === 4 ? `/assets/${'very-long-directory-name/'.repeat(6)}*.webp` : `/section-${ruleIndex}/*`,
        ttl: 1 + (ruleIndex % 24),
        unit: (['min', 'h', 'd'] as TtlUnit[])[ruleIndex % 3],
        respectOrigin: ruleIndex % 4 === 0,
        query: (['none', 'all', 'allow'] as KeyMode[])[ruleIndex % 3],
        queryKeys: ruleIndex % 3 === 2 ? ['v', 'lang'] : [],
        headers: [],
        cookies: [],
        staleWhileRevalidate: 60,
        bypass: [],
      }))
    : [
        { id: 'r-static', pattern: '/static/*', ttl: 30, unit: 'd', respectOrigin: false, query: 'none', queryKeys: [], headers: [], cookies: [], staleWhileRevalidate: 300, bypass: [] },
        { id: 'r-images', pattern: '*.jpg', ttl: 7, unit: 'd', respectOrigin: false, query: 'allow', queryKeys: ['w', 'q'], headers: ['Accept'], cookies: [], staleWhileRevalidate: 300, bypass: [] },
        { id: 'r-api', pattern: '/api/*', ttl: 0, unit: 's', respectOrigin: true, query: 'all', queryKeys: [], headers: ['Authorization'], cookies: ['session'], staleWhileRevalidate: 0, bypass: ['Authorization header present', 'Cookie session present'] },
        { id: 'r-default', pattern: '/*', ttl: 1, unit: 'h', respectOrigin: true, query: 'none', queryKeys: [], headers: [], cookies: [], staleWhileRevalidate: 60, bypass: [] },
      ],
  edge: [
    { id: 'e-hsts', condition: '/*', action: 'response-header', name: 'X-Content-Type-Options', value: 'nosniff' },
    { id: 'e-old', condition: '^/blog/(\\d+)$', action: 'redirect-301', name: '', value: '/articles/$1' },
    { id: 'e-server', condition: '/*', action: 'remove-header', name: 'Server', value: '' },
  ],
  cors: { enabled: index % 2 === 0, origins: [`https://app.${domain}`], methods: ['GET', 'HEAD'], maxAge: 600 },
  certificate: 'managed',
  certificateFile: null,
  minTls: '1.2',
  hsts: true,
  hstsMaxAge: 31_536_000,
  waf: wafSets(),
  limits: [{ id: 'l-login', path: '/api/login', requests: 20, window: 60, action: 'challenge' }],
  geoMode: 'deny',
  countries: [],
  ipAllow: '',
  ipDeny: '203.0.113.0/24',
  bots: true,
  signedUrls: index === 1,
  keys: [{ id: 'key-7f3a', createdAt: Date.now() - 40 * DAY, retiresAt: null }],
  gzip: true,
  brotli: true,
  contentTypes: ['text/html', 'text/css', 'application/javascript', 'application/json', 'image/svg+xml'],
  images: index % 2 === 0,
  imageFormat: 'auto',
  quality: 80,
  resize: true,
  http3: true,
  earlyHints: false,
  minify: ['css', 'js'],
  sampling: 10,
  destinations: [
    { id: 'd-bucket', kind: 'bucket', target: 'logs-archive.storage.example', enabled: true },
    { id: 'd-stream', kind: 'stream', target: 'edge-events (eu-1)', enabled: false },
  ],
  domains: stress
    ? Array.from({ length: 120 }, (_, domainIndex) => ({
        name: domainIndex === 7 ? `${'subdomain-with-a-very-long-name.'.repeat(3)}${domain}` : `site-${domainIndex}.${domain}`,
        state: (['verified', 'verified', 'pending', 'failed'] as DomainState[])[domainIndex % 4],
      }))
    : [
        { name: domain, state: 'verified' },
        { name: `www.${domain}`, state: index === 0 ? 'pending' : 'verified' },
      ],
  rootObject: 'index.html',
  errorPages: [{ id: 'p-404', status: 404, path: '/errors/404.html' }],
  priceClass: index % 3 === 2 ? 'regional' : 'all',
});

const seeds: { domain: string, origin: string, kind: OriginKind, enabled?: boolean, broken?: boolean }[] = [
  { domain: 'shop.example', origin: 'prod-web / web-frontend:443', kind: 'service' },
  { domain: 'media.example', origin: 'media-assets.storage.example', kind: 'bucket' },
  { domain: 'api.example', origin: 'prod-api / api-gateway:443', kind: 'service' },
  { domain: 'docs.example', origin: 'https://docs-origin.example', kind: 'url' },
  { domain: 'downloads.example', origin: 'release-files.storage.example', kind: 'bucket', broken: true },
  { domain: 'legacy.example', origin: 'https://old-site.example', kind: 'url', enabled: false },
];

export const createDistributions = (scenario: Scenario): Distribution[] => {
  if (scenario === 'empty') return [];

  const list = scenario === 'stress'
    ? Array.from({ length: 260 }, (_, index) => {
        const base = seeds[index % seeds.length];
        const domain = index === 3 ? `${'very-long-customer-facing-subdomain-'.repeat(3)}assets.example` : index === 5 ? 'магазин-пример.example' : `${base.domain.split('.')[0]}-${index}.example`;
        return { ...base, domain };
      })
    : seeds;

  return list.map((item, index) => ({
    id: `cdn-${index + 1}`,
    name: item.domain,
    seed: 400 + index * 7,
    enabled: item.enabled ?? true,
    broken: item.broken ?? false,
    createdAt: Date.now() - (30 + index * 11) * DAY,
    config: baseConfig(item.domain, item.origin, item.kind, scenario === 'stress' && index === 0, index),
    deployTick: null,
    purges: index === 0
      ? [
          { id: 'pg-1', kind: 'urls', targets: ['/index.html', '/static/app.js'], at: Date.now() - 3 * 3_600_000, tick: -100, fails: false },
          { id: 'pg-2', kind: 'tag', targets: ['product-42'], at: Date.now() - 26 * 3_600_000, tick: -100, fails: true },
        ]
      : [],
  }));
};

export const distributionStatus = (distribution: Distribution, tick: number): DistributionStatus => {
  if (!distribution.enabled) return 'disabled';
  if (distribution.deployTick !== null && tick - distribution.deployTick < PROPAGATION_TICKS) return 'deploying';
  if (distribution.broken) return 'error';
  return 'deployed';
};

export const propagation = (distribution: Distribution, tick: number) => {
  if (distribution.deployTick === null) return 1;
  return Math.min(1, (tick - distribution.deployTick) / PROPAGATION_TICKS);
};

export const trafficOf = (distribution: Distribution, tick: number) => {
  const seed = distribution.seed;
  const scale = 0.4 + noise(seed) * 2.4;
  const off = !distribution.enabled;
  return {
    requests: off ? 0 : Math.round(wave(seed, tick, 0.5, 0.18) * 24_000 * scale),
    bandwidth: off ? 0 : wave(seed + 1, tick, 0.5, 0.2) * 6.4 * scale,
    hitRatio: off ? 0 : wave(seed + 2, tick, distribution.broken ? 0.42 : 0.9, 0.04),
    clientErrors: off ? 0 : wave(seed + 3, tick, 0.03, 0.02),
    serverErrors: off ? 0 : wave(seed + 4, tick, distribution.broken ? 0.18 : 0.004, 0.003),
    scale,
  };
};

export const popLoad = (pop: Pop, distribution: Distribution, tick: number) => wave(distribution.seed * 31 + pop.code.charCodeAt(0) * 7 + pop.code.charCodeAt(2), tick, 0.45, 0.3);

const paths = ['/', '/static/app.js', '/static/app.css', '/images/hero.jpg', '/api/catalog', '/products/42', '/fonts/inter.woff2', '/search', '/cart', '/images/thumb-17.jpg'];

export const topPaths = (distribution: Distribution, tick: number) => paths.map((path, index) => ({
  path,
  requests: Math.round(wave(distribution.seed + index * 13, tick, 0.5, 0.25) * 4_000 * (1 / (index + 1)) * trafficOf(distribution, tick).scale),
  hit: wave(distribution.seed + index * 17, tick, path.startsWith('/api') || path === '/search' ? 0.2 : 0.93, 0.04),
})).sort((left, right) => right.requests - left.requests);

export const topCountries = (distribution: Distribution, tick: number) => {
  const picked = ['United States', 'Germany', 'Japan', 'Brazil', 'India', 'United Kingdom', 'France'];
  const raw = picked.map((name, index) => ({ name, share: wave(distribution.seed + index * 29, tick, 0.5 / (index + 1), 0.04) }));
  const total = raw.reduce((sum, item) => sum + item.share, 0);
  return raw.map((item) => ({ ...item, share: item.share / total }));
};

const edgeTemplates = [
  (seed: number) => `GET /static/app.${Math.floor(noise(seed) * 900 + 100)}.js 200 HIT ${Math.floor(noise(seed + 1) * 9 + 1)}ms`,
  (seed: number) => `GET /images/hero.jpg 200 HIT ${Math.floor(noise(seed) * 6 + 1)}ms`,
  (seed: number) => `GET /api/catalog?page=${Math.floor(noise(seed) * 40)} 200 MISS ${Math.floor(noise(seed + 1) * 180 + 40)}ms`,
  (seed: number) => `GET /products/${Math.floor(noise(seed) * 900)} 200 STALE ${Math.floor(noise(seed + 1) * 20 + 2)}ms`,
  () => 'GET /favicon.ico 304 HIT 1ms',
  (seed: number) => `POST /api/cart 200 BYPASS ${Math.floor(noise(seed) * 90 + 30)}ms`,
];

export const getEdgeLogLine = (seed: number, index: number, origin: number, scenario: Scenario): LogLine => {
  const lineSeed = seed * 65_537 + index;
  const roll = noise(lineSeed);
  const pop = pick(pops, lineSeed + 3);
  const rate = scenario === 'stress' ? 60 : 4;
  const level = roll < 0.03 ? 'error' : roll < 0.1 ? 'warn' : 'info';
  let message = edgeTemplates[Math.floor(noise(lineSeed + 1) * edgeTemplates.length)](lineSeed + 2);
  if (level === 'error') message = 'GET /api/catalog 502 MISS origin connect timeout after 5000ms';
  if (level === 'warn') message = `GET /login 429 rate limit l-login (${Math.floor(noise(lineSeed + 5) * 20 + 21)} req/min)`;

  return {
    index,
    time: origin + Math.floor((index * 1000) / rate),
    level,
    source: `edge-${pop.code}-${Math.floor(noise(lineSeed + 4) * 9) + 1}`,
    message,
  };
};

export const globToRegExp = (pattern: string) => {
  if (pattern.startsWith('^')) return new RegExp(pattern);
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  if (pattern.startsWith('/')) return new RegExp(`^${escaped}$`);
  return new RegExp(`${escaped}$`);
};

export const isValidPattern = (pattern: string) => {
  if (pattern.trim() === '') return false;
  try {
    globToRegExp(pattern);
    return true;
  } catch {
    return false;
  }
};

export const createCdnApi = (scenario: Scenario) => {
  const settle = createSettle(scenario);
  let database = createDistributions(scenario);

  const save = (next: Distribution) => {
    database = database.map((item) => (item.id === next.id ? next : item));
    return structuredClone(next);
  };

  const find = (id: string) => database.find((item) => item.id === id);

  return {
    nameOf(id: string) {
      return find(id)?.name;
    },

    async loadDistributions() {
      await settle('cdn', 'Distributions could not be loaded. The edge control plane did not answer in time.');
      return structuredClone(database);
    },

    async deploy(id: string, config: DistributionConfig, tick: number) {
      await settle('send:cdn-deploy', 'The deploy was rejected: 2 edge locations did not acknowledge the new configuration. Nothing changed.');
      const current = find(id);
      if (current === undefined) throw new Error('This distribution no longer exists.');
      return save({ ...current, config: structuredClone(config), deployTick: tick, broken: false });
    },

    async setEnabled(id: string, enabled: boolean, tick: number) {
      await settle('send:cdn-enable', 'The distribution could not be updated. Try again.');
      const current = find(id);
      if (current === undefined) throw new Error('This distribution no longer exists.');
      return save({ ...current, enabled, deployTick: tick });
    },

    async purge(id: string, kind: PurgeKind, targets: string[], tick: number) {
      await settle('send:cdn-purge', 'The purge request was not accepted. The cache keeps serving the current objects.');
      const current = find(id);
      if (current === undefined) throw new Error('This distribution no longer exists.');
      const entry: Purge = { id: `pg-${Date.now().toString(36)}`, kind, targets, at: Date.now(), tick, fails: false };
      return save({ ...current, purges: [entry, ...current.purges] });
    },

    async create(name: string, config: DistributionConfig, tick: number) {
      await settle('send:cdn-create', 'The distribution was not created: the certificate request was throttled. Your settings are kept.');
      const created: Distribution = {
        id: `cdn-${Date.now().toString(36)}`,
        name,
        seed: 900 + database.length * 7,
        enabled: true,
        broken: false,
        createdAt: Date.now(),
        config,
        deployTick: tick,
        purges: [],
      };
      database = [created, ...database];
      return structuredClone(created);
    },

    async remove(id: string) {
      await settle('send:cdn-delete', 'The distribution was not deleted. Try again.');
      database = database.filter((item) => item.id !== id);
    },
  };
};

export type CdnApi = ReturnType<typeof createCdnApi>;

export const newConfig = (domain: string, origin: string, kind: OriginKind): DistributionConfig => {
  const config = baseConfig(domain, origin, kind, false, 1);
  return { ...config, origins: [config.origins[0]], domains: [{ name: domain, state: 'pending' }], signedUrls: false };
};

export interface ConfigTabProps {
  distribution: Distribution
  draft: DistributionConfig
  onChange(patch: Partial<DistributionConfig>): void
}

export const HEADER_PATTERN = /^[A-Za-z0-9-]{1,64}$/;

const IP_PATTERN = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(\/(\d|[12]\d|3[0-2]))?$/;

export const isValidIpRange = (value: string) => {
  const match = IP_PATTERN.exec(value);
  if (match === null) return false;
  return match.slice(1, 5).every((part) => Number(part) <= 255);
};

export const invalidLines = (text: string, valid: (line: string) => boolean) => text
  .split('\n')
  .map((line, index) => ({ line: line.trim(), number: index + 1 }))
  .filter((item) => item.line !== '' && !valid(item.line))
  .map((item) => item.number);

export const edgeRuleProblem = (rule: EdgeRule) => {
  if (!isValidPattern(rule.condition)) return 'The condition is not a valid path pattern or regular expression.';
  const header = rule.action === 'request-header' || rule.action === 'response-header' || rule.action === 'remove-header';
  if (header && !HEADER_PATTERN.test(rule.name)) return 'Header names use letters, digits and dashes.';
  if ((rule.action === 'request-header' || rule.action === 'response-header') && rule.value.trim() === '') return 'Set a header value.';
  if (!header && !rule.value.startsWith('/') && !rule.value.startsWith('https://')) return 'The target starts with / or https://.';
  return '';
};

export const configProblems = (config: DistributionConfig) => {
  const problems: string[] = [];
  if (config.origins.length === 0) problems.push('Add at least one origin.');
  if (config.origins.some((origin) => origin.address.trim() === '')) problems.push('Every origin needs an address.');
  if (config.cache.some((rule) => !isValidPattern(rule.pattern))) problems.push('A caching rule has an invalid path pattern.');
  if (config.edge.some((rule) => edgeRuleProblem(rule) !== '')) problems.push('An edge rule is incomplete.');
  if (invalidLines(config.ipAllow, isValidIpRange).length + invalidLines(config.ipDeny, isValidIpRange).length > 0) problems.push('An IP list has an invalid address.');
  if (config.certificate === 'custom' && config.certificateFile === null) problems.push('Upload a certificate or switch to a managed one.');
  return problems;
};
