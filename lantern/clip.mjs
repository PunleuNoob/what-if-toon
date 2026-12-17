// Render any Lantern scene function f(t) → <svg> to MP4 (30 fps, x264). Used by animate.mjs and intel.mjs.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
export async function renderClip(scene, dur, out, { fps = 30, from = 0 } = {}) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto(pathToFileURL(join(here, 'fonts', 'page.html')).href);
  await p.evaluate(() => document.fonts.load("600 40px 'Cormorant Garamond'").then(() => document.fonts.load("700 40px 'Noto Serif SC'", '说桃园漢')));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  const done = new Promise((r) => ff.on('close', r));
  for (let i = Math.round(from * fps); i < Math.round(dur * fps); i++) {
    await p.evaluate((s) => { document.getElementById('s').innerHTML = s; }, scene(i / fps));
    const png = await p.locator('svg').first().screenshot({ type: 'png' });
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await done; await b.close();
  return out;
}
export async function renderStill(svgString, out, { width = 1920, height = 1080 } = {}) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width, height } });
  await p.goto(pathToFileURL(join(here, 'fonts', 'page.html')).href);
  await p.evaluate((s) => { document.getElementById('s').innerHTML = s; return document.fonts.ready; }, svgString);
  await p.locator('svg').first().screenshot({ path: out });
  await b.close();
  return out;
}
