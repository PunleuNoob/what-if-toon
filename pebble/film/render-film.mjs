// Render Film 001 to MP4. Usage:
//   node pebble/film/render-film.mjs <out.mp4> --audio narration.mp3 [--workers 4]
//   node pebble/film/render-film.mjs --stills <dir>          (one still per shot, for checking)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { filmFrame, SHOT_LIST, FILM_DUR } from './film001.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const FPS = 30;
const args = process.argv.slice(2);
const opt = (k, dflt) => { const i = args.indexOf(k); if (i < 0) return dflt; const v = args[i + 1]; args.splice(i, 2); return v; };
const stills = opt('--stills', null), audio = opt('--audio', null), workers = Number(opt('--workers', 4));
const from = Number(opt('--from', 0)), to = opt('--to', null);
const out = args[0];

const run = (cmd, a) => new Promise((res, rej) => { const p = spawn(cmd, a, { stdio: ['ignore', 'ignore', 'pipe'] }); let e = ''; p.stderr.on('data', (d) => (e += d)); p.on('close', (c) => (c === 0 ? res() : rej(new Error(`${cmd} ${c}: ${e.slice(-500)}`)))); });

async function page() {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await p.setContent('<html><body style="margin:0;background:#000"><div id="s"></div></body></html>');
  const shot = async (svg) => { await p.evaluate((x) => { document.getElementById('s').innerHTML = x; }, svg); return p.locator('svg').first().screenshot({ type: 'png' }); };
  return { b, shot };
}

if (stills) {
  mkdirSync(stills, { recursive: true });
  const { b, shot } = await page();
  for (const s of SHOT_LIST) {
    const G = s.start + (s.end - s.start) * 0.7;
    writeFileSync(join(stills, `s${String(s.n).padStart(2, '0')}.png`), await shot(filmFrame(G)));
  }
  await b.close();
  console.log(`${SHOT_LIST.length} stills, film ${FILM_DUR.toFixed(2)} s`);
} else if (to !== null) {
  // worker: render frames [from, to) to a silent part
  const { b, shot } = await page();
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-preset', 'medium', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  const done = new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg')))));
  for (let i = from; i < Number(to); i++) {
    const png = await shot(filmFrame(i / FPS));
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log(`frame ${i}`);
  }
  ff.stdin.end(); await done; await b.close();
} else {
  const total = Math.round(FILM_DUR * FPS), per = Math.ceil(total / workers);
  const dir = join(dirname(out), '.parts'); mkdirSync(dir, { recursive: true });
  const self = new URL(import.meta.url).pathname;
  const parts = [];
  await Promise.all(Array.from({ length: workers }, (_, w) => {
    const a = w * per, z = Math.min(total, a + per), f = join(dir, `part${w}.mp4`); parts.push(f);
    return new Promise((res, rej) => { const p = spawn(process.execPath, [self, f, '--from', String(a), '--to', String(z)], { stdio: 'inherit' }); p.on('close', (c) => (c === 0 ? res() : rej(new Error(`worker ${w}`)))); });
  }));
  writeFileSync(join(dir, 'list.txt'), parts.map((f) => `file '${f.split('/').pop()}'`).join('\n'));
  const silent = join(dir, 'silent.mp4');
  await run('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-c', 'copy', silent]);
  if (audio) await run('ffmpeg', ['-y', '-i', silent, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-t', FILM_DUR.toFixed(3), '-movflags', '+faststart', out]);
  else await run('ffmpeg', ['-y', '-i', silent, '-c', 'copy', '-movflags', '+faststart', out]);
  rmSync(dir, { recursive: true, force: true });
  console.log(`${out}: ${total} frames, ${FILM_DUR.toFixed(2)} s`);
}
