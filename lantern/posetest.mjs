// Pose tests: every pose is entered from idle, held and released (Idle → Pose → Idle), related poses are
// chained (Ready → Lunge → Recover), jumps and leaps are run through their four phases, and every pose is
// rendered as a solid black silhouette and compared with every other one.
//   node lantern/posetest.mjs                 → transition + chain + jump report (numbers only, fast)
//   node lantern/posetest.mjs --silhouettes [out.png] → also the silhouette test (browser) and its sheet
//     (the committed sheet: lantern/samples/previews/poses-silhouettes.png)
import { POSES, CAST, blendPose, jumpPose, rodEase, puppet, jointViolations, standing, POSE_LIBRARY, composePose, EMOTIONS, defs } from './lantern.mjs';

const FPS = 30, PX = 200;                       // report heights for a puppet drawn ~200 px tall
const probe = (c, P) => { const o = {}; puppet(c, { pose: P, rods: false, shadow: false, out: o }); return o; };
const pts = (o) => [o.nearHand, o.farHand, o.neck, o.hip, o.head, ...(o.ankles || [])];
export const standHeight = (c) => { const o = probe(c, POSES.stand); return Math.max(...o.soles) - o.head[1]; };

// one sequence of poses → per-frame checks
export function runSeq(c, frames, { impacts = frames.impacts || [], plantFar = (P) => P.plant === 'far' && standing(P) && Math.abs(P.lean || 0) < 35, floorFeet = (P) => standing(P) && !!(P.plant || P.weight) } = {}) {
  const H = standHeight(c), outs = frames.map((P) => probe(c, P));
  let viol = [], maxStep = 0, maxJerk = 0, drift = 0, lift = 0, sink = 0, stepAt = 0, spike = 0, spikeAt = 0;
  const steps = [];   // per frame, per tracked point: px moved since the frame before
  outs.forEach((o, i) => {
    const P = frames[i];
    const v = jointViolations(P, c); if (v.length) viol.push({ i, v: v[0] });
    if (o.soles) { const low = Math.max(...o.soles); sink = Math.max(sink, low); if (floorFeet(P)) lift = Math.max(lift, -low); }   // sink > 0: through the floor
    if (i) {
      const a = pts(outs[i - 1]), b = pts(o), d = Math.max(...b.map((p, j) => Math.hypot(p[0] - a[j][0], p[1] - a[j][1])));
      steps.push(b.map((p, j) => Math.hypot(p[0] - a[j][0], p[1] - a[j][1])));
      if (d > maxStep) { maxStep = d; stepAt = i; }
      if (i > 1) { const z = pts(outs[i - 2]); maxJerk = Math.max(maxJerk, ...b.map((p, j) => Math.hypot(p[0] - 2 * a[j][0] + z[j][0], p[1] - 2 * a[j][1] + z[j][1]))); }
      if (o.ankles && outs[i - 1].ankles && plantFar(P) && plantFar(frames[i - 1])) drift = Math.max(drift, Math.abs(o.ankles[0][0] - outs[i - 1].ankles[0][0]));
    }
  });
  // a snap: a frame that leaves the smooth curve through its neighbours (cubic through frames i±1, i±2).
  // Smooth motion, however fast, stays on it; a one-frame glitch or a jump in a pose does not.
  const P_ = outs.map(pts);
  for (let i = 2; i < P_.length - 2; i++) P_[i].forEach((p, j) => { const e = [0, 1].map((q) => p[q] - (-P_[i - 2][j][q] + 4 * P_[i - 1][j][q] + 4 * P_[i + 1][j][q] - P_[i + 2][j][q]) / 6), sp = impacts.some((f) => Math.abs(f - i) <= 2) ? 0 : Math.hypot(e[0], e[1]); if (sp > spike) { spike = sp; spikeAt = i; } });
  const k = PX / H;   // units → px at 200 px
  return { viol, spike: spike * k, spikeAt, step: maxStep * k, jerk: maxJerk * k, drift: drift * k, lift: lift * k, sink: sink * k, stepAt, n: frames.length };
}
const seg = (A, B, sec, ease = rodEase) => Array.from({ length: Math.round(sec * FPS) }, (_, i) => blendPose(A, B, ease((i + 1) / (sec * FPS))));
const hold = (P, sec) => Array.from({ length: Math.round(sec * FPS) }, () => P);
// a pose entered by a blend is held as that blend's last frame (it keeps the foot it was planted on)
const into = (A, B, sec, holdS, ease) => { const s = seg(A, B, sec, ease); return [...s, ...hold(s[s.length - 1], holdS)]; };
export const roundTrip = (name, inS = 0.8, holdS = 0.6, outS = 0.8) => { const a = into('idle', name, inS, holdS); return [...hold(POSES.idle, 0.2), ...a, ...into(a[a.length - 1], 'idle', outS, 0.2)]; };
// a chain of poses: [name, blend seconds, hold seconds, ease?] … each blend starts from the frame before it
// an ease named FALL accelerates into the floor: its last frame is an impact (a deliberate stop, not a snap)
const FALL = (k) => k * k;
const chain = (...steps) => { let f = [...hold(POSES.idle, 0.2)], imp = []; for (const [n, sec, h, e] of steps) { const s = into(f[f.length - 1], n, sec, h, e); if (e === FALL) imp.push(f.length + Math.round(sec * FPS) - 1); f = f.concat(s); } f.impacts = imp; return f; };
export const CHAINS = {
  'Ready → Lunge → Recover': chain(['fightReady', 0.7, 0.3], ['lunge', 0.45, 0.4], ['fightReady', 0.6, 0.2], ['idle', 0.8, 0.2]),
  'Bow → Salute → Idle': chain(['bowGong', 0.9, 0.4], ['salute', 0.8, 0.4], ['idle', 0.8, 0.2]),
  'Stand → Kneel → Kowtow → Rise': chain(['kneel', 1, 0.2], ['kowtow', 0.9, 0.4], ['kneel', 0.9, 0.2], ['idle', 1, 0.2]),
  'Think → Grief → Idle': chain(['think', 0.8, 0.4], ['grief', 1, 0.4], ['idle', 1, 0.2]),
  'Stagger → Fall → Lie → Get up': chain(['stagger', 0.6, 0.1], ['fallen', 0.7, 0.5, FALL], ['sitGround', 1, 0.2], ['squat', 0.9, 0.1], ['idle', 0.9, 0.2]),
  'Face down → Kneel → Rise': chain(['prone', 1.2, 0.4], ['kowtow', 1, 0.2], ['kneel', 0.9, 0.2], ['idle', 1, 0.2]),
  'Sit down cross-legged → Stand': chain(['squat', 0.8, 0.1], ['sitCross', 0.8, 0.4], ['squat', 0.8, 0.1], ['idle', 0.8, 0.2]),
};
// jump / leap: the four phases over `dur` seconds; feet on the floor before takeoff and after landing
export function jumpTest(c, apex = 'jump', dur = 1.4, height = 95) {
  const N = Math.round(dur * FPS), us = Array.from({ length: N + 1 }, (_, i) => i / N), frames = us.map((u) => jumpPose(u, { apex, height }));
  const H = standHeight(c), k = PX / H, outs = frames.map((P) => probe(c, P));
  const low = outs.map((o) => Math.max(...o.soles));   // lowest boot point; floor is y = 0 (in units of s·H… puppet at y 0)
  const ground = us.map((u, i) => (u < 0.34 || u > 0.74 ? -low[i] : null)).filter((v) => v != null);
  const clear = Math.max(...low.map((l) => -l)) * k;   // apex: gap under the lowest boot
  const r = runSeq(c, frames, { plantFar: () => false, floorFeet: () => false });
  return { ...r, apex: clear, groundOff: Math.max(...ground.map(Math.abs)) * k, phases: { anticipation: 0.26 * dur, takeoff: 0.12 * dur, airborne: 0.4 * dur, landing: 0.26 * dur } };
}
// emotion combinations from the brief
export const COMBOS = {
  'Standing + Thinking': composePose({ base: 'stand', action: 'think' }),
  'Kneeling + Grieving': composePose({ base: 'kneel', emotion: 'grieving' }),
  'Standing + Angry': composePose({ base: 'stand', emotion: 'angry' }),
  'Standing + Afraid': composePose({ base: 'stand', emotion: 'afraid' }),
  'Standing + Exhausted': composePose({ base: 'stand', emotion: 'exhausted' }),
  'Standing + Confident': composePose({ base: 'stand', emotion: 'confident' }),
};

export const SIL_ALIKE = 0.82;   // two silhouettes overlapping more than this read as the same pose
export const LIMITS = { spike: 4, step: 45, jumpStep: 75, drift: 0.05, lift: 0.6, sink: 0.6 };   // px at 200 px tall, 30 fps: spike = one-frame snap; step = top speed per frame
export function report(cast = [CAST.liuBei, CAST.guanYu, CAST.zhangFei]) {
  const rows = [], bad = [];
  const check = (label, r, c) => {
    const f = [];
    if (r.viol.length) f.push(`joint ${r.viol[0].v.joint} ${r.viol[0].v.side} @${r.viol[0].i}`);
    if (r.spike > LIMITS.spike) f.push(`snap ${r.spike.toFixed(1)}px @${r.spikeAt}`);
    if (r.step > LIMITS.step) f.push(`too fast ${r.step.toFixed(1)}px/frame @${r.stepAt}`);
    if (r.drift > LIMITS.drift) f.push(`planted foot drift ${r.drift.toFixed(2)}px`);
    if (r.lift > LIMITS.lift) f.push(`foot off floor ${r.lift.toFixed(1)}px`);
    if (r.sink > LIMITS.sink) f.push(`through floor ${r.sink.toFixed(1)}px`);
    rows.push({ label, c: c.name, ...r, fails: f }); if (f.length) bad.push(`${label} (${c.name}): ${f.join(', ')}`);
  };
  // lying poses are tested in the chains (nobody springs from lying flat straight to standing)
  const actions = [...new Set([...POSE_LIBRARY.action, ...POSE_LIBRARY.base])].filter((n) => POSES[n] && !['idle', 'jump', 'leap', 'fallen', 'prone'].includes(n));
  for (const c of cast) {
    for (const n of actions) check(`idle → ${n} → idle`, runSeq(c, roundTrip(n, ['fallen', 'prone', 'kowtow', 'sitCross', 'sitGround', 'squat', 'kneelBoth', 'sitHeels', 'kneel', 'sitStool'].includes(n) ? 1.2 : 0.8)), c);
    for (const [n, f] of Object.entries(CHAINS)) check(n, runSeq(c, f), c);
    for (const [n, P] of Object.entries(COMBOS)) { const a = into('idle', P, 0.8, 0.5); check(`idle → ${n} → idle`, runSeq(c, [...a, ...into(a[a.length - 1], 'idle', 0.8, 0.2)]), c); }
  }
  const jumps = [];
  for (const c of cast) for (const apex of ['jump', 'leap']) {
    const r = jumpTest(c, apex), f = [];
    if (r.viol.length) f.push(`joint ${r.viol[0].v.joint} @${r.viol[0].i}`);
    if (r.apex < 25 || r.apex > 40) f.push(`apex ${r.apex.toFixed(1)}px (want 25–40)`);
    if (r.groundOff > LIMITS.lift) f.push(`feet off the floor outside the flight ${r.groundOff.toFixed(1)}px`);
    if (r.sink > LIMITS.sink) f.push(`through floor ${r.sink.toFixed(1)}px`);
    if (r.spike > LIMITS.spike) f.push(`snap ${r.spike.toFixed(1)}px @${r.spikeAt}`);
    if (r.step > LIMITS.jumpStep) f.push(`too fast ${r.step.toFixed(1)}px/frame`);
    jumps.push({ c: c.name, kind: apex, ...r, fails: f }); if (f.length) bad.push(`${apex} (${c.name}): ${f.join(', ')}`);
  }
  return { rows, jumps, bad };
}

// ---------- silhouettes (browser): solid black, pairwise overlap ----------
export async function silhouettes(out, names = Object.keys(POSES).filter((n) => !/^walk|^run|^ride|^oath$|^bow$|^point$|^speak$/.test(n) || ['point', 'speak'].includes(n)), c = { ...CAST.zhangFei, weapon: null }) {
  const { createRequire } = await import('node:module');
  const { chromium } = createRequire(import.meta.url)('playwright');
  const S = 0.32, CW = 240, CH = 260;   // one cell: puppet ~200 px tall
  // solid silhouette: every painted pixel black, then a morphological close fills the carved holes
  const SIL = `<filter id="sil" x="-10%" y="-10%" width="120%" height="120%"><feFlood flood-color="#000"/><feComposite in2="SourceAlpha" operator="in"/><feMorphology operator="dilate" radius="3"/><feMorphology operator="erode" radius="3"/></filter>`;
  const cell = (n) => `<svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}">${defs()}<defs>${SIL}</defs><rect width="100%" height="100%" fill="#fff"/><g filter="url(#sil)">${puppet(c, { pose: POSES[n], x: CW * 0.36, y: CH - 24, s: S, rods: false, shadow: false })}</g></svg>`;
  const b = await chromium.launch(), p = await b.newPage();
  const res = await p.evaluate(async ({ cells, CW, CH }) => {
    const masks = [];
    for (const s of cells) {
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await img.decode();
      const cv = new OffscreenCanvas(CW, CH), x = cv.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, CW, CH).data, m = new Uint8Array(CW * CH);
      for (let i = 0; i < m.length; i++) m[i] = d[i * 4] < 128 ? 1 : 0;
      masks.push(m);
    }
    const iou = (a, b, dx) => { let I = 0, U = 0; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const p = a[y * CW + x], xx = x - dx, q = xx >= 0 && xx < CW ? b[y * CW + xx] : 0; I += p & q; U += p | q; } return I / U; };
    const M = masks.map((a, i) => masks.map((b, j) => (j <= i ? 0 : Math.max(...[-12, -6, 0, 6, 12].map((dx) => iou(a, b, dx))))));
    return M;
  }, { cells: names.map(cell), CW, CH });
  // sheet: grid of silhouettes, labelled
  const cols = 8, rows = Math.ceil(names.length / cols);
  let g = '';
  names.forEach((n, i) => { const x = (i % cols) * CW, y = Math.floor(i / cols) * (CH + 30); g += `<g transform="translate(${x},${y})">${puppetCell(n)}<text x="${CW / 2}" y="${CH + 22}" text-anchor="middle" font-family="serif" font-size="20">${n}</text></g>`; });
  function puppetCell(n) { return `<rect width="${CW}" height="${CH}" fill="#F7EEDC" stroke="#d8cbb0" /><line x1="0" x2="${CW}" y1="${CH - 24}" y2="${CH - 24}" stroke="#b9a37a"/><g filter="url(#sil)">${puppet(c, { pose: POSES[n], x: CW * 0.36, y: CH - 24, s: S, rods: false, shadow: false })}</g>`; }
  const W = cols * CW, H = rows * (CH + 30);
  await p.setViewportSize({ width: W, height: H });
  await p.setContent(`<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${defs()}<defs>${SIL}</defs><rect width="100%" height="100%" fill="#fff"/>${g}</svg></body></html>`);
  if (out) await p.locator('svg').first().screenshot({ path: out });
  await b.close();
  const pairs = [];
  names.forEach((a, i) => names.forEach((bn, j) => { if (j > i) pairs.push([a, bn, res[i][j]]); }));
  pairs.sort((x, y) => y[2] - x[2]);
  return { names, pairs };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t0 = Date.now(), { rows, jumps, bad } = report();
  const worst = (k) => rows.reduce((m, r) => Math.max(m, r[k]), 0);
  console.log(`transitions ${rows.length} sequences · joint violations ${rows.filter((r) => r.viol.length).length} · worst snap ${worst('spike').toFixed(2)} px · top speed ${worst('step').toFixed(1)} px/frame · planted drift ${worst('drift').toFixed(3)} px · feet lift ${worst('lift').toFixed(2)} px · sink ${worst('sink').toFixed(2)} px`);
  for (const j of jumps) console.log(`${j.kind.padEnd(5)} ${j.c.padEnd(10)} apex clearance ${j.apex.toFixed(1)} px · feet off floor outside flight ${j.groundOff.toFixed(2)} px · snap ${j.spike.toFixed(2)} px · top speed ${j.step.toFixed(1)} px/frame`);
  console.log(bad.length ? 'FAIL\n  ' + bad.slice(0, 40).join('\n  ') : 'all pass', `(${Date.now() - t0} ms)`);
  if (process.argv.includes('--silhouettes')) {
    const out = process.argv[process.argv.indexOf('--silhouettes') + 1];
    const { pairs } = await silhouettes(out && !out.startsWith('--') ? out : null);
    console.log('most alike silhouettes (IoU):'); for (const [a, b, v] of pairs.slice(0, 15)) console.log(`  ${v.toFixed(3)}  ${a} / ${b}`);
    const alike = pairs.filter(([a, b, v]) => v > SIL_ALIKE && !(a === 'idle' || b === 'idle'));
    console.log(alike.length ? `look-alike (IoU > ${SIL_ALIKE}): ${alike.map(([a, b, v]) => `${a}/${b} ${v.toFixed(2)}`).join(', ')}` : `no look-alike pairs (IoU > ${SIL_ALIKE})`);
    for (const [a, b] of [['think', 'grief'], ['rage', 'jump'], ['beckon', 'shade']]) { const q = pairs.find(([x, y]) => (x === a && y === b) || (x === b && y === a)); console.log(`  brief pair ${a} / ${b}: ${q ? q[2].toFixed(3) : '—'}`); }
  }
}
