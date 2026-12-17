// Render Lantern frames to PNG.
//   node lantern/render.mjs <outDir> [names] [--captions] [--theater]   story-scene tests (Cinematic: no rods)
//   node lantern/render.mjs --previews <outDir> [names]                 design previews (Theater: rods shown)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SCENES } from './scenes.mjs';
import { PREVIEWS } from './previews.mjs';
import { TEXT, STAGE } from './lantern.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
if (args.includes('--captions')) TEXT.captions = true;   // captions are off by default
const previews = args.includes('--previews');
if (args.includes('--theater') || previews) STAGE.mode = 'theater';   // Cinematic (no rods) is the default
const [out = 'out', ...only] = args.filter((a) => !a.startsWith('--'));
const SET = previews ? PREVIEWS : SCENES;
mkdirSync(out, { recursive: true });
export async function openPage() {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto(pathToFileURL(join(here, 'fonts', 'page.html')).href);
  await p.evaluate(() => document.fonts.load("600 40px 'Cormorant Garamond'").then(() => document.fonts.load("700 40px 'Noto Serif SC'", '刘备')));
  return { b, p };
}
const { b, p } = await openPage();
for (const [name, f] of Object.entries(SET)) {
  if (only.length && !only.includes(name)) continue;
  await p.evaluate((s) => { document.getElementById('s').innerHTML = s; return document.fonts.ready; }, f());
  await p.locator('svg').first().screenshot({ path: join(out, `${name}.png`) });
  console.log(name);
}
await b.close();
