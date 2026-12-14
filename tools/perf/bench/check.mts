import path from 'node:path';
import { buildApp, close, open, perf, readArgs, ROOT, serve, withLock } from './browser.mts';

const VARIANTS = ['vega', 'twin', 'native'];

const args = readArgs();
const count = Number(args.count ?? 1);

const run = async () => {
  const outDir = await buildApp({ outDir: path.join(ROOT, 'dist/check') });
  const server = await serve(outDir);
  const session = await open();
  const errors: string[] = [];
  session.page.on('pageerror', (error) => errors.push(String(error).slice(0, 300)));
  const failures: string[] = [];
  let checked = 0;

  try {
    await session.page.goto(`${server.url}/?manual#none/vega/1`);
    await session.page.waitForFunction(() => document.title === 'ready');
    const names = await perf<string[]>(session, 'names');

    for (const name of names) {
      for (const variant of VARIANTS) {
        checked += 1;
        errors.length = 0;
        await session.page.goto(`${server.url}/?visit=${checked}#${name}/${variant}/${count}`);
        await session.page.waitForFunction(() => document.title === 'ready', null, { timeout: 60_000 });
        const exists = await perf<boolean>(session, 'exists');
        if (!exists) continue;
        const rendered = await session.page.evaluate(() => document.getElementById('root')!.childElementCount);
        if (errors.length > 0) failures.push(`${name}/${variant}: ${errors.join(' | ')}`);
        if (rendered === 0) failures.push(`${name}/${variant}: nothing rendered`);
      }
    }
    return { scenarios: names.length, failures };
  } finally {
    await close(session);
    server.close();
  }
};

const { scenarios, failures } = await withLock('check', run);
console.log(`${scenarios} scenarios checked`);
for (const failure of failures) console.log(failure);
if (failures.length > 0) process.exit(1);
