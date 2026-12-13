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

const readComparisons = (previous: string | null) => {
  if (!previous) return [];

  const major = Number(previous.split('.')[0]);
  const tags = git('tag', '--list', '@vega-ui/react@*', '--sort=-v:refname').split('\n').filter((tag) => /@\d+\.\d+\.\d+$/.test(tag));
  const latest = (prefix: string) => tags.find((tag) => tag.startsWith(`@vega-ui/react@${prefix}`));
  const picks = [latest(`${major}.`), tags.findLast((tag) => tag.startsWith(`@vega-ui/react@${major}.`)), latest(`${major - 1}.`)];

  return [...new Set(picks.filter((tag) => tag !== undefined))].map((tag) => ({
    version: tag.replace('@vega-ui/react@', '').split('.').slice(0, 2).join('.'),
    ...readSnapshot(tag),
  }));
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

const geomean = (values: number[]) => Math.exp(values.reduce((total, value) => total + Math.log(value), 0) / values.length);

const readBench = () => {
  const scenarios = PERF.scenarios.map((scenario) => ({
    key: scenario.key,
    component: scenario.component,
    scale: scenario.scale,
    renders: scenario.renders,
    engines: scenario.engines,
  }));
  const factorOf = (scenario: typeof scenarios[number]) => scenario.engines.chromium.before / scenario.engines.chromium.after;
  const biggest = scenarios.reduce((best, scenario) => (factorOf(scenario) > factorOf(best) ? scenario : best));

  return {
    previous: PERF.previous,
    measured: PERF.measured,
    cpu: PERF.machine.cpu,
    method: PERF.method,
    browsers: PERF.browsers,
    library: PERF.library,
    renders: {
      before: scenarios.reduce((total, scenario) => total + scenario.renders.before, 0),
      after: scenarios.reduce((total, scenario) => total + scenario.renders.after, 0),
    },
    biggest: { key: biggest.key, factor: factorOf(biggest) },
    engines: ENGINES.map((engine) => ({
      engine,
      ratio: geomean(scenarios.map((scenario) => scenario.engines[engine].after / scenario.engines[engine].before)),
      faster: scenarios.filter((scenario) => scenario.engines[engine].after < scenario.engines[engine].before).length,
    })),
    scenarios,
    sizes: Object.entries(PERF.sizes).map(([name, size]) => ({ name, size })),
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
    comparisons: readComparisons(tag?.replace('@vega-ui/react@', '') ?? null),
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
      const line = body.join('---').trim().split('\n')[0].replace(/^[-*#\s]+/, '').replace(/\*\*/g, '');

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
    title: change.title[locale],
    text: change.text[locale],
  }));

  return [...items, ...readUncurated(new Set(curated.map((change) => change.source)))]
    .sort((a, b) => Number(b.breaking) - Number(a.breaking) || Number(isPackage(a.areas[0])) - Number(isPackage(b.areas[0])) || (a.areas[0] ?? '').localeCompare(b.areas[0] ?? ''));
};
