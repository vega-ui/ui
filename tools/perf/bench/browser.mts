import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';
import type { AddressInfo } from 'node:net';
import { chromium, firefox, webkit, type Browser, type CDPSession, type Page } from 'playwright';
import { build } from 'vite';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const RESULTS = path.join(ROOT, 'results');

export const readArgs = () => {
  const args: Record<string, string> = {};
  for (const arg of process.argv.slice(2)) {
    const [name, value = 'true'] = arg.replace(/^--/, '').split('=');
    args[name] = value;
  }
  return args;
};

export const listOf = (value: string | undefined, fallback: string[]) => (value ? value.split(',') : fallback);

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const buildApp = async ({ root = ROOT, input = path.join(ROOT, 'index.html'), outDir = path.join(ROOT, 'dist/app') } = {}) => {
  await build({
    root,
    configFile: false,
    logLevel: 'error',
    base: './',
    esbuild: { jsx: 'automatic' },
    resolve: { conditions: ['source', 'import', 'module', 'browser', 'default'] },
    build: { outDir, target: 'es2022', emptyOutDir: true, reportCompressedSize: false, chunkSizeWarningLimit: 100000, rollupOptions: { input } },
  });
  return outDir;
};

const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

export const serve = async (dir: string, { compress = false } = {}) => {
  const compressed = new Map<string, Buffer>();
  const server = http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
    const file = path.join(dir, pathname.endsWith('/') ? `${pathname}index.html` : pathname);
    if (!file.startsWith(dir) || !existsSync(file) || !statSync(file).isFile()) {
      response.writeHead(404).end();
      return;
    }
    const headers: Record<string, string> = { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' };
    if (!compress) {
      response.writeHead(200, headers).end(readFileSync(file));
      return;
    }
    if (!compressed.has(file)) compressed.set(file, brotliCompressSync(readFileSync(file), { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }));
    response.writeHead(200, { ...headers, 'content-encoding': 'br' }).end(compressed.get(file));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, close: () => server.close() };
};

export type Engine = 'chromium' | 'firefox' | 'webkit'

const ENGINES = { chromium, firefox, webkit };

export interface Network { latency: number, download: number, upload: number }

export const NETWORKS: Record<string, Network | null> = {
  none: null,
  fast3g: { latency: 562.5, download: 1.6e6 / 8, upload: 750e3 / 8 },
  slow3g: { latency: 400, download: 400e3 / 8, upload: 400e3 / 8 },
};

export interface Session {
  browser: Browser
  page: Page
  cdp: CDPSession | null
}

export const open = async ({ engine = 'chromium' as Engine, cpu = 1, network = null as Network | null, mobile = false } = {}): Promise<Session> => {
  const browser = await ENGINES[engine].launch({ headless: true });
  const context = await browser.newContext(mobile ? { viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.error(`pageerror: ${String(error).slice(0, 300)}`));
  if (engine !== 'chromium') return { browser, page, cdp: null };
  const cdp = await context.newCDPSession(page);
  if (cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  if (network) {
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: network.latency, downloadThroughput: network.download, uploadThroughput: network.upload });
  }
  return { browser, page, cdp };
};

export const close = async (session: Session) => {
  await session.browser.close().catch(() => {});
};

export const openScenario = async (url: string, { name, variant = 'vega', count = 1, manual = false, ...options }: { name: string, variant?: string, count?: number, manual?: boolean } & Parameters<typeof open>[0]) => {
  const session = await open(options);
  await session.page.goto(`${url}/${manual ? '?manual' : ''}#${name}/${variant}/${count}`);
  await session.page.waitForFunction(() => document.title === 'ready', null, { timeout: 600_000 });
  return session;
};

export const perf = <Result,>(session: Session, method: string, ...args: unknown[]) => session.page.evaluate(
  ([name, list]) => {
    const target = (window as unknown as { perf: Record<string, unknown> }).perf[name as string];
    return typeof target === 'function' ? target(...(list as unknown[])) : target;
  },
  [method, args] as const,
) as Promise<Result>;

export const recorder = <Result,>(session: Session, method: 'start' | 'stop') => session.page.evaluate(
  (name) => (window as unknown as { perf: { recorder: Record<string, () => unknown> } }).perf.recorder[name](),
  method,
) as Promise<Result>;

export const heapUsed = async (session: Session) => {
  if (!session.cdp) return null;
  await session.cdp.send('HeapProfiler.collectGarbage');
  const { usedSize } = await session.cdp.send('Runtime.getHeapUsage');
  return usedSize;
};

const KEYS: Record<string, { code: string, keyCode: number, text?: string }> = {
  ArrowDown: { code: 'ArrowDown', keyCode: 40 },
  ArrowUp: { code: 'ArrowUp', keyCode: 38 },
  ArrowRight: { code: 'ArrowRight', keyCode: 39 },
  ArrowLeft: { code: 'ArrowLeft', keyCode: 37 },
  Enter: { code: 'Enter', keyCode: 13, text: '\r' },
  Escape: { code: 'Escape', keyCode: 27 },
  Tab: { code: 'Tab', keyCode: 9 },
  Backspace: { code: 'Backspace', keyCode: 8 },
  Home: { code: 'Home', keyCode: 36 },
  End: { code: 'End', keyCode: 35 },
  PageUp: { code: 'PageUp', keyCode: 33 },
  PageDown: { code: 'PageDown', keyCode: 34 },
  ' ': { code: 'Space', keyCode: 32, text: ' ' },
};

const keyOf = (key: string) => {
  if (KEYS[key]) return { key, ...KEYS[key] };
  if (/^[a-z]$/i.test(key)) return { key, code: `Key${key.toUpperCase()}`, keyCode: key.toUpperCase().charCodeAt(0), text: key };
  if (/^[0-9]$/.test(key)) return { key, code: `Digit${key}`, keyCode: key.charCodeAt(0), text: key };
  return { key, code: '', keyCode: 0, text: key };
};

export const keyDown = (cdp: CDPSession, key: string, autoRepeat = false) => {
  const { code, keyCode, text } = keyOf(key);
  return cdp.send('Input.dispatchKeyEvent', {
    type: text === undefined ? 'rawKeyDown' : 'keyDown',
    key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, autoRepeat,
    ...(text === undefined ? {} : { text, unmodifiedText: text }),
  });
};

export const keyUp = (cdp: CDPSession, key: string) => {
  const { code, keyCode } = keyOf(key);
  return cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
};

export const centerOf = async (session: Session, selector: string) => {
  const box = await session.page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`${selector} is not visible`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

export const clickAt = async (session: Session, { x, y }: { x: number, y: number }) => {
  if (!session.cdp) {
    await session.page.mouse.click(x, y);
    return;
  }
  await session.cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await session.cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
  await session.cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
};

const LOCK = path.join(RESULTS, '.lock');
const OWNER = path.join(LOCK, 'owner');

const lockIsStale = () => {
  if (!existsSync(OWNER)) return false;
  const pid = Number(readFileSync(OWNER, 'utf8').split(' ')[1]);
  try {
    process.kill(pid, 0);
    return false;
  } catch {
    return true;
  }
};

export const withLock = async <Result,>(owner: string, run: () => Promise<Result>) => {
  mkdirSync(RESULTS, { recursive: true });
  for (;;) {
    try {
      mkdirSync(LOCK);
      break;
    } catch {
      if (lockIsStale()) rmSync(LOCK, { recursive: true, force: true });
      else await sleep(2000);
    }
  }
  writeFileSync(OWNER, `${owner} ${process.pid} ${new Date().toISOString()}\n`);
  const release = () => rmSync(LOCK, { recursive: true, force: true });
  const interrupt = () => {
    release();
    process.exit(130);
  };
  process.once('SIGINT', interrupt);
  try {
    return await run();
  } finally {
    process.off('SIGINT', interrupt);
    release();
  }
};

export const median = (values: number[]) => {
  const sorted = values.filter(Number.isFinite).sort((left, right) => left - right);
  if (sorted.length === 0) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
};

export const round = (value: number | null, digits = 1) => (value === null ? null : Math.round(value * 10 ** digits) / 10 ** digits);

export const writeResult = (suite: string, data: unknown) => {
  mkdirSync(RESULTS, { recursive: true });
  const file = path.join(RESULTS, `${suite}.json`);
  writeFileSync(file, `${JSON.stringify({ suite, createdAt: new Date().toISOString(), data }, null, 2)}\n`);
  return file;
};
