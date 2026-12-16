import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { features as webFeatures } from 'web-features';
import FACTS from '@/generated/facts.json';
import CHANGES from './release-changes.json';
import PERF from './release-perf.json';
import { getChangelog } from './changelog';
import { countKeyboardTables } from './content';

const root = join(process.cwd(), '../..');

export const RELEASE = '3.0';

interface Manifest {
  name: string
  dependencies?: Record<string, string>
}

const TEST_CALL = /^\s*(?:it|test)(?:\.\w+\(.*?\))?\(/gm;

const BROWSERS = ['chrome', 'edge', 'firefox', 'safari'] as const;

interface Facts {
  added: { version: string } | null
  browsers: Partial<Record<typeof BROWSERS[number], string>>
  size: { gzip: number }
  tests: number
}

const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

const readPreviousTag = () => {
  const previous = Number(RELEASE.split('.')[0]) - 1;

  try {
    return git('tag', '--list', `@vega-ui/react@${previous}.*`, '--sort=-v:refname').split('\n')[0] || null;
  } catch {
    return null;
  }
};

const readDependencies = (tag: string | null) => {
  const file = 'packages/ui/package.json';
  const manifest: Manifest = JSON.parse(tag ? git('show', `${tag}:${file}`) : readFileSync(join(root, file), 'utf8'));

  return Object.keys(manifest.dependencies ?? {}).filter((name) => !name.startsWith('@vega-ui/')).length;
};

const TEST_FILES = [':(glob)packages/**/*.test.ts', ':(glob)packages/**/*.test.tsx'];

const COMPONENT_INDEX = /^packages\/ui\/src\/[A-Z][A-Za-z]+\/index\.tsx?$/;

const readSnapshot = (tag: string | null) => {
  const files = tag ? git('ls-tree', '-r', '--name-only', tag, 'packages/ui/src') : git('ls-files', 'packages/ui/src');
  const tests = git('grep', '-P', '-h', TEST_CALL.source, ...(tag ? [tag] : []), '--', ...TEST_FILES);

  return {
    components: files.split('\n').filter((file) => COMPONENT_INDEX.test(file)).length,
    tests: tests.split('\n').length,
    dependencies: readDependencies(tag),
  };
};

const readManifest = (dir: string): Manifest & { peerDependencies?: Record<string, string> } => JSON.parse(readFileSync(join(root, 'packages', dir, 'package.json'), 'utf8'));

const countTests = (dir: string) => readdirSync(join(root, dir), { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.test\.tsx?$/.test(file))
  .reduce((count, file) => count + (readFileSync(join(root, dir, file), 'utf8').match(TEST_CALL)?.length ?? 0), 0);

const countWidgets = () => readdirSync(join(root, 'packages/widgets/src'))
  .filter((dir) => existsSync(join(root, 'packages/widgets/src', dir, 'widget.ts')))
  .length;

const readBreaking = () => {
  const react = getChangelog().find((item) => item.slug === 'react');
  const release = [react?.unreleased, ...(react?.releases ?? [])].find((entry) => entry?.version.startsWith(`${RELEASE}.`));

  return release?.sections.find((section) => section.type === 'major')?.entries.length ?? 0;
};

const readSupport = (id: string) => {
  const { features }: { features: typeof webFeatures } = JSON.parse(readFileSync(join(process.cwd(), 'node_modules/web-features/data.json'), 'utf8'));
  const feature = features[id];
  if (feature?.kind !== 'feature') return [];

  return BROWSERS.filter((browser) => feature.status.support[browser]);
};

const readControlHeights = () => {
  const spacing = Number(/--spacing:\s*([\d.]+)px/.exec(readFileSync(join(root, 'packages/tokens/src/spacings.css'), 'utf8'))?.[1] ?? 0);
  const controls = readFileSync(join(root, 'packages/theme/src/controls.css'), 'utf8');

  return [...controls.matchAll(/--control-\w+-size:\s*var\(--spacing-(\d+)\)/g)].map((match) => Number(match[1]) * spacing);
};

const readReleaseNotes = () => {
  const folder = join(root, '.changeset');
  const changesets = existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith('.md')).map((file) => join(folder, file)) : [];

  return [...changesets, join(root, 'packages/ui/CHANGELOG.md')].filter(existsSync).map((file) => readFileSync(file, 'utf8')).join('\n');
};

const toNumber = (text: string) => Number(text.replace(/\D/g, ''));

const readSpeed = () => {
  const notes = readReleaseNotes();
  const grid = /grid of ([\d\s,]+) cells an arrow press takes ([\d.]+) ms instead of ([\d.]+) ms, a click ([\d.]+) ms instead of ([\d.]+) ms, and a step of a pointer drag ([\d.]+) ms instead of ([\d.]+) ms/.exec(notes);
  const selection = /with ([\d\s,]+) options selected took about ([\d.]+) s/.exec(notes);

  return {
    cells: grid ? toNumber(grid[1]) : 0,
    grid: grid ? [
      { key: 'arrow' as const, now: Number(grid[2]), before: Number(grid[3]) },
      { key: 'click' as const, now: Number(grid[4]), before: Number(grid[5]) },
      { key: 'drag' as const, now: Number(grid[6]), before: Number(grid[7]) },
    ] : [],
    selection: selection ? { options: toNumber(selection[1]), before: Number(selection[2]) } : null,
  };
};

const countWidgetEntries = () => readdirSync(join(root, 'packages/widgets/src'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join(root, 'packages/widgets/src', entry.name, 'index.ts')))
  .length;

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

const ENGINES = ['chromium', 'firefox', 'webkit'] as const;

const FASTER = 1.1;

const LIGHTER = 8;

const SHARES = 4;

const geomean = (values: number[]) => Math.exp(values.reduce((total, value) => total + Math.log(value), 0) / values.length);

const readBench = () => {
  const scenarios = PERF.scenarios.map((scenario) => ({
    key: scenario.key,
    component: scenario.component,
    scale: scenario.scale,
    action: scenario.action,
    renders: scenario.renders,
    engines: scenario.engines,
  }));
  const speedUpOf = (scenario: typeof scenarios[number], engine: typeof ENGINES[number]) => scenario.engines[engine].before / scenario.engines[engine].after;
  const biggest = scenarios.reduce((best, scenario) => (speedUpOf(scenario, 'chromium') > speedUpOf(best, 'chromium') ? scenario : best));
  const interactions = scenarios.filter((scenario) => scenario.action !== 'mount');
  const everywhere = scenarios
    .filter((scenario) => ENGINES.every((engine) => speedUpOf(scenario, engine) > FASTER))
    .sort((first, second) => geomean(ENGINES.map((engine) => speedUpOf(second, engine))) - geomean(ENGINES.map((engine) => speedUpOf(first, engine))));
  const largest = Math.max(...everywhere.flatMap((scenario) => ENGINES.map((engine) => speedUpOf(scenario, engine))));
  const rendersByComponent = new Map<string, { before: number, after: number }>();

  for (const scenario of scenarios) {
    const total = rendersByComponent.get(scenario.component) ?? { before: 0, after: 0 };
    rendersByComponent.set(scenario.component, { before: total.before + scenario.renders.before, after: total.after + scenario.renders.after });
  }

  const largestRenders = [...rendersByComponent].sort(([, first], [, second]) => second.before - first.before);

  return {
    previous: PERF.previous,
    measured: PERF.measured,
    cpu: PERF.machine.cpu,
    method: PERF.method,
    browsers: PERF.browsers,
    renders: {
      before: scenarios.reduce((total, scenario) => total + scenario.renders.before, 0),
      after: scenarios.reduce((total, scenario) => total + scenario.renders.after, 0),
    },
    biggest: { key: biggest.key, factor: speedUpOf(biggest, 'chromium') },
    scales: Object.fromEntries(scenarios.map((scenario) => [scenario.key, scenario.scale])),
    interactions: interactions.length,
    engines: ENGINES.map((engine) => ({
      engine,
      speedUp: geomean(interactions.map((scenario) => speedUpOf(scenario, engine))),
    })),
    decades: Math.ceil(Math.log10(largest)),
    scenarios: everywhere,
    renderShares: [
      ...largestRenders.slice(0, SHARES).map(([name, total]) => ({ name, ...total })),
      {
        name: null,
        before: largestRenders.slice(SHARES).reduce((total, [, entry]) => total + entry.before, 0),
        after: largestRenders.slice(SHARES).reduce((total, [, entry]) => total + entry.after, 0),
      },
    ],
    sizes: Object.entries(PERF.sizes)
      .filter(([, size]) => size.after < size.before)
      .sort(([, first], [, second]) => (second.before - second.after) - (first.before - first.after))
      .slice(0, LIGHTER)
      .map(([name, size]) => ({ name, ...size }))
      .sort((first, second) => first.after / first.before - second.after / second.before),
  };
};

export const getRelease = () => {
  const tag = readPreviousTag();
  const facts = FACTS as Record<string, Facts>;
  const slugs = Object.keys(facts);
  const entries = Object.values(facts);

  return {
    version: RELEASE,
    previous: tag?.replace('@vega-ui/react@', '') ?? null,
    dependencies: {
      before: tag ? readDependencies(tag) : null,
      now: readDependencies(null),
    },
    components: slugs.length,
    snapshot: readSnapshot(null),
    baseline: tag ? readSnapshot(tag) : null,
    added: slugs.filter((slug) => facts[slug].added === null || facts[slug].added.version.startsWith(`${RELEASE}.`)),
    breaking: readBreaking(),
    keyboard: countKeyboardTables(),
    widgets: countWidgets(),
    widgetTests: countTests('packages/core/src') + countTests('packages/widgets/src'),
    browserTests: entries.reduce((count, entry) => count + entry.tests, 0),
    coreDependencies: Object.keys(readManifest('core').dependencies ?? {}).length,
    gzip: median(entries.map((entry) => entry.size.gzip)),
    react: readManifest('ui').peerDependencies?.react ?? null,
    untilFound: readSupport('hidden-until-found'),
    controls: readControlHeights(),
    speed: readSpeed(),
    widgetEntries: countWidgetEntries(),
    bench: readBench(),
    browsers: Object.fromEntries(BROWSERS.map((browser) => [browser, Math.max(...entries.map((entry) => Number(entry.browsers[browser] ?? 0)))])),
  };
};

export type Release = ReturnType<typeof getRelease>;

type ChangeKind = 'new' | 'changed' | 'removed' | 'fixed' | 'look' | 'internals';

interface CuratedChange {
  source: string
  kind: ChangeKind
  breaking: boolean
  areas: string[]
  title: Record<'en' | 'ru', string>
  text: Record<'en' | 'ru', string>
}

const KIND_BY_BUMP: Record<string, ChangeKind> = { major: 'changed', minor: 'new', patch: 'fixed' };

const readUncurated = (curated: Set<string>) => {
  const dir = join(root, '.changeset');

  return readdirSync(dir)
    .filter((file) => file.endsWith('.md') && file !== 'README.md' && !curated.has(file))
    .map((file) => {
      const [, frontmatter, ...body] = readFileSync(join(dir, file), 'utf8').split(/^---$/m);
      const bumps = [...frontmatter.matchAll(/:\s*(major|minor|patch)\s*$/gm)].map(([, type]) => type);
      const bump = ['major', 'minor', 'patch'].find((type) => bumps.includes(type)) ?? 'patch';
      const line = body.join('---').trim().split('\n')[0].replace(/^[-*#\s]+/, '').replace(/\*\*/g, '').replace(/\.$/, '');

      return { id: file, kind: KIND_BY_BUMP[bump], breaking: bump === 'major', areas: [], title: line, text: '' };
    });
};

const isPackage = (area = '') => !/^[A-Z]/.test(area);

export const getChanges = (locale: 'en' | 'ru') => {
  const curated = CHANGES as CuratedChange[];
  const items = curated.map((change, index) => ({
    id: `${change.source}-${index}`,
    kind: change.kind,
    breaking: change.breaking,
    areas: change.areas,
    title: change.title[locale].replace(/\.$/, ''),
    text: change.text[locale],
  }));

  return [...items, ...readUncurated(new Set(curated.map((change) => change.source)))]
    .sort((a, b) => Number(b.breaking) - Number(a.breaking) || Number(isPackage(a.areas[0])) - Number(isPackage(b.areas[0])) || (a.areas[0] ?? '').localeCompare(b.areas[0] ?? ''));
};
