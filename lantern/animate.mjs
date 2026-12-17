// Render a Lantern motion test to MP4: node lantern/animate.mjs out.mp4 [oath|walk|road] [--captions] [--theater]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { oath, OATH_DUR, walk, WALK_DUR, road, ROAD_DUR } from './scenes.mjs';
import { TEXT, STAGE } from './lantern.mjs';
if (process.argv.includes('--captions')) TEXT.captions = true;   // captions are off by default
if (process.argv.includes('--theater')) STAGE.mode = 'theater';   // Cinematic (no rods) is the default
const CLIPS = { oath: [oath, OATH_DUR], walk: [walk, WALK_DUR], road: [road, ROAD_DUR] };
const [scene, DUR] = CLIPS[process.argv.slice(3).find((a) => !a.startsWith('--')) || 'oath'];
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] || 'oath-motion-test.mp4';
const FPS = 30;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto(pathToFileURL(join(here, 'fonts', 'page.html')).href);
await p.evaluate(() => document.fonts.load("600 40px 'Cormorant Garamond'").then(() => document.fonts.load("700 40px 'Noto Serif SC'", '说')));
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out], { stdio: ['pipe', 'ignore', 'inherit'] });
const done = new Promise((r) => ff.on('close', r));
for (let i = 0; i < Math.round(DUR * FPS); i++) {
  await p.evaluate((s) => { document.getElementById('s').innerHTML = s; }, scene(i / FPS));
  const png = await p.locator('svg').first().screenshot({ type: 'png' });
  if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
}
ff.stdin.end(); await done; await b.close();
console.log(out);
