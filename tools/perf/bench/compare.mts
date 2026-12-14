import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { RESULTS, ROOT, listOf, readArgs } from './browser.mts';

const IDENTITY_NUMBERS = new Set(['count', 'cpu', 'rate', 'runs']);

const identityOf = (row: Record<string, unknown>) => Object.entries(row)
  .filter(([name, value]) => typeof value === 'string' || (IDENTITY_NUMBERS.has(name) && typeof value === 'number'))
  .map(([name, value]) => `${name}=${value}`)
  .join(' ');

const flatten = (value: unknown, prefix: string, leaves: Map<string, number>) => {
  if (typeof value === 'number') {
    leaves.set(prefix, value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      if (item === null || typeof item !== 'object' || Array.isArray(item)) continue;
      flatten(item, `${prefix}[${identityOf(item as Record<string, unknown>)}]`, leaves);
    }
    return;
  }
  if (value === null || typeof value !== 'object') return;
  for (const [name, child] of Object.entries(value)) flatten(child, prefix ? `${prefix}.${name}` : name, leaves);
};

const leavesOf = (file: string) => {
  const leaves = new Map<string, number>();
  flatten(JSON.parse(readFileSync(file, 'utf8')).data, '', leaves);
  return leaves;
};

const args = readArgs();
const suites = listOf(args.suite, ['size', 'mount', 'interact', 'motion', 'load']);
const threshold = Number(args.threshold ?? 10) / 100;
const only = args.only;

for (const suite of suites) {
  const before = path.join(ROOT, 'baseline', `${suite}.json`);
  const after = path.join(RESULTS, `${suite}.json`);
  if (!existsSync(before) || !existsSync(after)) continue;
  const baseline = leavesOf(before);
  const current = leavesOf(after);
  const changes: string[] = [];
  for (const [key, value] of current) {
    if (only && !key.includes(only)) continue;
    const previous = baseline.get(key);
    if (previous === undefined || previous === value) continue;
    const change = previous === 0 ? Infinity : (value - previous) / Math.abs(previous);
    if (Math.abs(change) < threshold) continue;
    const percent = Number.isFinite(change) ? `${change > 0 ? '+' : ''}${Math.round(change * 100)}%` : 'new';
    changes.push(`${percent.padStart(7)}  ${previous} → ${value}  ${key}`);
  }
  console.log(`\n${suite}: ${changes.length} changes over ${Math.round(threshold * 100)}%`);
  for (const line of changes.sort()) console.log(line);
}
