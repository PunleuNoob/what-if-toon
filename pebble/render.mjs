// Render Pebble scenes to PNG (1920x1080) and SVG.
// Usage: node pebble/render.mjs <outDir> [shotName ...]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SHOTS } from './shots.mjs';

const out = process.argv[2] || 'out';
const only = process.argv.slice(3);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
for (const [name, fn] of Object.entries(SHOTS)) {
  if (only.length && !only.includes(name)) continue;
  const svg = fn();
  writeFileSync(join(out, `${name}.svg`), svg);
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await page.locator('svg').first().screenshot({ path: join(out, `${name}.png`) });
  console.log('rendered', name);
}
await browser.close();
