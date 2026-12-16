import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { getDictionary } from '../lib/i18n.ts';

const args = process.argv.slice(2);
const baseUrl = (args.find((arg) => /^https?:/.test(arg)) ?? 'http://localhost:3000').replace(/\/$/, '');
const only = args.filter((arg) => !/^https?:/.test(arg));
const outputDir = path.join(process.cwd(), 'assets/templates');
const templates = Object.keys(getDictionary('en').templates.items);
const THEMES = ['light', 'dark'] as const;
const SETTLE = 1500;

const CARD_WIDTHS: Record<string, number> = { store: 1060 };

const cardSize = (name: string) => {
  const width = CARD_WIDTHS[name] ?? 1040;

  return { width, height: Math.round(width / 1.6) };
};

const VIEWPORTS = {
  desktop: { size: () => ({ width: 1440, height: 900 }), quality: 80, options: { deviceScaleFactor: 1 } },
  mobile: { size: () => ({ width: 390, height: 844 }), quality: 80, options: { deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
  card: { size: cardSize, quality: 78, options: { deviceScaleFactor: 1 } },
};

fs.mkdirSync(outputDir, { recursive: true });

const browser = await chromium.launch();
let count = 0;
let total = 0;

for (const [viewportName, { size, quality, options }] of Object.entries(VIEWPORTS)) {
  if (only.length > 0 && !only.includes(viewportName)) continue;

  for (const theme of THEMES) {
    const context = await browser.newContext({ ...options, colorScheme: theme, reducedMotion: 'reduce' });
    const page = await context.newPage();

    for (const name of templates) {
      await page.setViewportSize(size(name));
      await page.goto(`${baseUrl}/templates/${name}/app/?theme=${theme}&embed`, { waitUntil: 'networkidle' });
      await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
      await page.waitForTimeout(SETTLE);

      const file = path.join(outputDir, `${name}-${viewportName}-${theme}.jpg`);
      await page.screenshot({ path: file, type: 'jpeg', quality });
      count += 1;
      total += fs.statSync(file).size;
      console.log(path.relative(process.cwd(), file));
    }

    await context.close();
  }
}

await browser.close();

console.log(`Captured ${count} screenshots, ${Math.round(total / 1024)} KB in total.`);
