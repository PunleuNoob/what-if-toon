// Render Pebble shots as MP4 clips (1920x1080, 30 fps), optionally with the narration under each.
// Usage: node pebble/animate.mjs <outDir> [--audio narration.mp3] [shotName ...]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SHOTS, TIMING } from './shots.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const out = args.shift() || 'clips';
let audio = null;
const ai = args.indexOf('--audio');
if (ai >= 0) { audio = args[ai + 1]; args.splice(ai, 2); }
const only = args;
const FPS = 30;

const run = (cmd, a, input) => new Promise((res, rej) => {
  const p = spawn(cmd, a, { stdio: [input ? 'pipe' : 'ignore', 'ignore', 'pipe'] });
  let err = '';
  p.stderr.on('data', (d) => (err += d));
  p.on('close', (c) => (c === 0 ? res() : rej(new Error(`${cmd} exited ${c}: ${err.slice(-400)}`))));
  if (input) input(p.stdin);
});

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.setContent('<html><body style="margin:0;background:#000"><div id="s"></div></body></html>');
const made = [];

for (const [name, { start, dur }] of Object.entries(TIMING)) {
  if (only.length && !only.includes(name)) continue;
  const n = Math.round(dur * FPS);
  const silent = join(out, `${name}.silent.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', silent], { stdio: ['pipe', 'ignore', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg failed')))));
  for (let i = 0; i < n; i++) {
    const t = i / FPS;
    await page.evaluate((svg) => { document.getElementById('s').innerHTML = svg; }, SHOTS[name](t));
    const png = await page.locator('svg').first().screenshot({ type: 'png' });
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await done;
  const final = join(out, `${name}.mp4`);
  if (audio) {
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-ss', String(start), '-t', String(dur), '-i', audio,
      '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-af', `afade=t=out:st=${Math.max(0, dur - 0.08)}:d=0.08`, '-shortest', final]);
  } else {
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-c', 'copy', final]);
  }
  await run('rm', ['-f', silent]);
  made.push(final);
  console.log(`clip ${name}: ${n} frames, ${dur}s${audio ? ' + narration' : ''}`);
}
await browser.close();

// A preview reel of all rendered clips, in order.
if (made.length > 1) {
  const list = join(out, 'reel.txt');
  writeFileSync(list, made.map((f) => `file '${f.split('/').pop()}'`).join('\n'));
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18',
    ...(audio ? ['-c:a', 'aac', '-b:a', '160k'] : []), '-movflags', '+faststart', join(out, 'preview-reel.mp4')]);
  await run('rm', ['-f', list]);
  console.log('preview-reel.mp4');
}
