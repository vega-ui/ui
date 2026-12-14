import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { RESULTS, ROOT, listOf, readArgs } from './browser.mts';

const args = readArgs();
const suites = listOf(args.suite, ['size', 'mount', 'interact', 'motion', 'load']);
const passed = process.argv.slice(2).filter((arg) => !arg.startsWith('--suite='));
const target = path.join(ROOT, 'baseline');
mkdirSync(target, { recursive: true });

for (const suite of suites) {
  console.log(`\n== ${suite}`);
  execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', path.join(ROOT, 'bench', `${suite}.mts`), ...passed], { cwd: ROOT, stdio: 'inherit' });
  copyFileSync(path.join(RESULTS, `${suite}.json`), path.join(target, `${suite}.json`));
}

const browser = await chromium.launch();
const meta = {
  createdAt: new Date().toISOString(),
  commit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim(),
  dirty: execFileSync('git', ['status', '--porcelain', '--', '../../packages'], { cwd: ROOT, encoding: 'utf8' }).trim() !== '',
  cpu: os.cpus()[0]?.model,
  cores: os.cpus().length,
  memoryGB: Math.round(os.totalmem() / 2 ** 30),
  platform: `${os.platform()} ${os.release()}`,
  node: process.version,
  chromium: browser.version(),
  suites,
};
await browser.close();
writeFileSync(path.join(target, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);
console.log(`\nbaseline written to ${target}`);
