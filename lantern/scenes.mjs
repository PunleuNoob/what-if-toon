import { blossomTree, willowTree, pineTree } from './trees.mjs';
import { frame, backdrop, foreground, petals, wind, sway, castShadow, track } from './world.mjs';
// Style-test frames for the Lantern puppet cast. Each scene is a function of time t (seconds).
import { horse, carriage, HORSE_GAITS } from './mount.mjs';
import { secondary, jumpPose, POSES, walkPose, walkDistance, GAITS, blendPose, rodEase, CAST, EXTRAS, puppet, stage, svg, altar, throne, pillar, banner, campfire, caption, nameCard, actCard, defs, MOODS, INK, GOLD } from './lantern.mjs';
const { liuBei, guanYu, zhangFei, zhangJue, emperorLing, zhangRang, caoCao, luZhi } = CAST;

export const OATH_DUR = 4.5;
export function oath(t = OATH_DUR) {
  // bow to the altar, then rise and raise hands/cup one after another (rod lag), slow push-in
  const p = (d) => { const k1 = rodEase((t - d) / 0.9); const k2 = rodEase((t - d - 1.2) / 0.9); return t < d + 1.2 ? blendPose('stand', 'bow', k1) : blendPose('bow', 'oath', k2); };
  const pc = (d) => { const k1 = rodEase((t - d) / 0.9); const k2 = rodEase((t - d - 1.2) / 0.9); return t < d + 1.2 ? blendPose('stand', 'bow', k1) : blendPose('bow', 'cup', k2); };
  let b = stage('oath', { lampX: 960, lampY: 260, t }) + castShadow(sway(blossomTree(300, 900, 1.0), 300, 900, t, 0.4), 300, 960) + castShadow(sway(blossomTree(1700, 900, 0.9, true, 11), 1700, 900, t, 0.4), 1700, 960) + castShadow(altar(1360, 900, 1.1), 1360, 960);
  b += puppet(zhangFei, { x: 440, y: 900 + Math.sin(t * 2.1) * 2, s: 0.9, pose: p(0.5), hold: null });
  b += puppet(guanYu, { x: 760, y: 900 + Math.sin(t * 2.1 + 1) * 2, s: 0.9, pose: p(0.35), hold: null });
  b += puppet(liuBei, { x: 1080, y: 900 + Math.sin(t * 2.1 + 2) * 2, s: 0.9, pose: pc(0.2), hold: 'cup' });
  b += petals(t, { n: 34, seed: 3, depth: 'far' }) + petals(t, { n: 30, seed: 5 }) + petals(t, { n: 8, seed: 8, depth: 'near' });
  const z = 1.22 + 0.1 * Math.min(1, t / OATH_DUR);
  return svg(b, 'oath', { z, cx: 800, cy: 500 }, t > 2.2 ? caption('“Not born on the same day, we will die on the same day.”', 'oath', { op: Math.min(1, (t - 2.2) / 0.16) }) : '');
}

export function closeup() {
  let b = stage('amber', { lampX: 700, lampY: 300, strip: 1500 });
  b += puppet(guanYu, { x: 900, y: 1960, s: 2.6, pose: 'stand', hold: null, rods: false });
  return svg(b, 'amber', null, nameCard(guanYu, 1120, 120));
}

export function court() {
  let b = stage('court', { lampY: 200 }) + pillar(260, 900) + pillar(1660, 900) + throne(960, 900, 1.05);
  b += puppet(emperorLing, { x: 930, y: 712, s: 0.62, pose: 'seated', rods: false, shadow: false });
  b += puppet(zhangRang, { x: 600, y: 900, s: 0.62, pose: 'bow' });
  for (let i = 0; i < 3; i++) b += puppet(EXTRAS.official(i), { x: 330 + i * 80, y: 900, s: 0.46, pose: 'stand' });
  for (let i = 0; i < 3; i++) b += puppet(EXTRAS.official(i + 1), { x: 1300 + i * 100, y: 900, s: 0.46, pose: 'stand', flip: true });
  // lattice shadows
  b += `<g opacity=".12">${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 170 - 40}" y="-20" width="40" height="1100" fill="${INK}" transform="skewX(-12)"/>`).join('')}</g>`;
  return svg(b, 'court', { z: 1.1, cx: 960, cy: 560 }, actCard('Act I', 'An Empire Cracks'));
}

export function fire(t = 0) {
  let b = stage('fire', { lampX: 1200, lampY: 420 });
  b += banner(300, 900, '#D9A520', '黄', 0.9) + banner(1700, 900, '#D9A520', '天', 0.9);
  for (let i = 0; i < 14; i++) b += puppet(EXTRAS.turban(i), { x: 120 + i * 130 + (i % 2) * 30, y: 900, s: 0.34 + (i % 3) * 0.02, pose: i % 2 ? 'walkA' : 'walkB', flip: i > 8, shadow: false, rods: false });
  b += campfire(1320, 900, t, 1.1);
  b += puppet(zhangJue, { x: 840, y: 900, s: 0.92, pose: 'point', hold: 'staff' });
  return svg(b, 'fire', { z: 1.08, cx: 900, cy: 600 }, caption('Legend says some half a million followed Zhang Jue.'));
}

// Walk test. Motion contract (motion-physics.md): each brother is self-driven (walking), root moves
// along the stage strip (groundY 900) by walkDistance(); feet are planted by the gait, never slid;
// Guan Yu's glaive is parented to his near hand. Starts and ends standing with both feet down.
export const WALK_DUR = 7;
const WALKERS = [
  { c: 'zhangFei', gait: 'stomp', x0: -260, dist: 760, t0: 0.9, dur: 4.6, hold: 'serpent' },
  { c: 'guanYu', gait: 'stride', x0: -160, dist: 1040, t0: 0.45, dur: 4.8, hold: 'glaive' },
  { c: 'liuBei', gait: 'walk', x0: -60, dist: 1320, t0: 0, dur: 5.6, hold: null },
];
export function walk(t = WALK_DUR, { debug = false, raw = false } = {}, o = {}) {
  const G = 900, s = 0.62;
  let b = stage('amber', { lampX: 1100, lampY: 300 }) + blossomTree(1740, 900, 0.75, true, 3);
  let marks = '';
  for (const w of WALKERS) {
    const c = CAST[w.c], H = c.height || 1, k = s * H;
    const D = (tt) => walkDistance(tt - w.t0, { dur: w.dur, dist: w.dist / k, gait: w.gait });
    const d = D(t), P = walkPose(d, w.gait);
    const x = w.x0 + k * d;
    const sec = secondary(c, (tt) => ({ x: w.x0 + k * D(tt), scale: k, pose: walkPose(D(tt), w.gait) }), t);   // beard, sleeves, hem, hat, weapon trail
    b += puppet(c, { x, y: G, s, pose: P, hold: w.hold === null ? null : w.hold, sec, out: o.out ? (o.out[w.c] = {}) : undefined });
    if (debug) P._F.forEach((f) => { if (f.stance) marks += `<line x1="${x + k * f.x - 30}" y1="${G}" x2="${x + k * f.x + 40}" y2="${G}" stroke="#00E0FF" stroke-width="5"/>`; });
  }
  if (raw) return b + marks;
  return svg(b + marks, 'amber', { z: 1, cx: 960, cy: 540 });
}

// Road test: Guan Yu escorts a covered cart. Motion contract (motion-physics.md):
//  - mule + covered cart: driver = the mule's gait; horizontal shafts run through the saddle tugs,
//    cart solved from the tug point (rigid shafts), wheel angle = axle travel / r; the driver sits
//    on the near shaft, reins hand → terret → bit; the passenger rides inside (seen through the window).
//  - Guan Yu on the chestnut: rider parented to the saddle, far hand → reins → bit, glaive in the near hand.
//  - eased start and stop; hoof lift scales with speed. Camera: wide, tracking the pair with a 0.8 s lag;
//    painted depth layers drift by parallax; willow and pines sway with the gusts.
export const ROAD_DUR = 8;
const ease = (t, dur, dist) => walkDistance(t, { dur, dist, ease: 1.2, gait: { stride: 1 } });
function rig(t, t0, dur, dist) {
  const d = ease(t - t0, dur, dist);
  const v = (ease(t - t0 + 0.02, dur, dist) - ease(t - t0 - 0.02, dur, dist)) / 0.04;
  const vmax = dist / (dur - 1.2);
  return { d, k: Math.min(1, v / vmax) };
}
export function road(t = ROAD_DUR) {
  const G = 900, s = 0.42, cartX = 260, riderX = cartX + 470;
  const a = (tt) => rig(tt, 0, 7.2, 3600), r = (tt) => rig(tt, 0.2, 7.2, 3600);
  const fx = track((tt) => cartX + s * a(tt).d + 150, t, { lag: 0.8, n: 12 });
  const z = 1.12, cam = { fx: fx + 120 / z, fy: G - (0.87 * 1080 - 540) / z, z };
  const layers = backdrop('amber', { strip: G, lampX: 1100, lampY: 280, t });
  layers.push({ p: 0.85, svg: castShadow(willowTree(560, G - 40, 0.62, false, 3, { t, wind: wind(t) }), 560, fx) + castShadow(sway(pineTree(1500, G - 40, 0.55, true, 5, { t }), 1500, G - 40, t, 0.6), 1500, fx) + castShadow(willowTree(2500, G - 40, 0.7, true, 8, { t, wind: wind(t) }), 2500, fx) });
  const A = a(t), R = r(t);
  let w = carriage('covered', { x: cartX, y: G, s, dist: A.d, liftK: A.k, t, wind: wind(t), driver: EXTRAS.soldier(1), passenger: EXTRAS.official(1) });
  w += horse('chestnut', { x: riderX, y: G, s, dist: R.d, liftK: R.k, rider: CAST.guanYu, t, motion: (q) => { const Q = r(q); return { dist: Q.d, liftK: Q.k }; } });   // rider secondary motion
  layers.push({ p: 1, svg: w }, ...foreground('amber', { strip: G, t, every: 640 }));
  return frame({ mood: 'amber', cam, layers });
}
const roadStill = () => road(ROAD_DUR);

// Story-scene tests only: correctly scaled, grounded, as they would appear in an episode.
// Design previews (enlarged pieces, construction details, QA overlays) live in previews.mjs.
export const SCENES = { 'test-oath-medium': oath, 'test-guanyu-closeup': closeup, 'test-court-wide': court, 'test-fire-rebellion': fire, 'test-road-horses': roadStill };

// Gait ladder (QA motion test): nine gaits on three shelves, slowest to fastest, each moving at its own
// cadence (cycles per second) so the faster ones overtake. Distance-driven feet: no skating at any speed.
export const GAITS_DUR = 8;
const LADDER = [
  [['shuffle', 1.1, 'liuBei'], ['sneak', 0.7, 'zhangFei'], ['stroll', 0.8, 'guanYu']],
  [['walk', 1.0, 'liuBei'], ['march', 1.0, 'guanYu'], ['brisk', 1.05, 'zhangFei']],
  [['jog', 1.3, 'liuBei'], ['run', 1.45, 'guanYu'], ['sprint', 1.6, 'zhangFei']],
];
export function gaitLadder(t = GAITS_DUR) {
  let b = stage('amber', { strip: 2000, hills: false, lampY: 400, t });
  const ys = [400, 720, 1040], s = 0.3;
  LADDER.forEach((row, ri) => {
    const y = ys[ri];
    b += `<rect x="-10" y="${y}" width="1940" height="44" fill="#7D582E" stroke="${INK}" stroke-width="2"/>`;
    row.forEach(([k, cps, who], i) => {
      const g = GAITS[k], c = CAST[who], kk = s * (c.height || 1), dur = 7.4;
      const dist = cps * 2 * g.stride * (dur - 0.8);
      const D = (tt) => walkDistance(tt - 0.3, { dur, dist, ease: 0.8, gait: k }), d = D(t);
      const x = 60 + i * 150 + kk * d;
      const sec = secondary(c, (tt) => ({ x: 60 + i * 150 + kk * D(tt), scale: kk, pose: walkPose(D(tt), k) }), t);
      b += puppet(c, { x, y, s, pose: walkPose(d, k), hold: null, rods: false, sec });
      b += `<text x="${x.toFixed(1)}" y="${y - 236}" text-anchor="middle" font-family="'Cormorant Garamond', serif" font-weight="700" font-size="26" fill="#2B1A0E">${k}</text>`;
    });
  });
  return svg(b, 'amber');
}

// Pose flow (motion test): poses blended on the knee joint with rod lag (a key marked 'fall' eases in, k²). Liu Bei and Guan Yu greet,
// bow and kneel; Zhang Fei squats, springs up, jumps, lands ready and staggers to the ground.
export const POSES_DUR = 11;
const poseTrack = (keys, t) => {
  let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
  const [t0, a] = keys[i], [t1, b, ease] = keys[i + 1], k = Math.max(0, Math.min(1, (t - t0) / Math.max(0.01, t1 - t0)));
  return blendPose(a, b, ease === 'fall' ? k * k : rodEase(k));   // a fall accelerates (gravity); everything else follows the rod
};
// Jumps and lunges: Guan Yu jumps on the spot, Zhang Fei leaps forward across the stage, Liu Bei steps
// Ready → Lunge → Recover. Every move eases in and out (rodEase) and keeps its planted foot.
export const JUMPS_DUR = 7;
export function jumps(t = JUMPS_DUR, o = {}) {
  let b = stage('amber', { strip: 2000, hills: true, lampX: 960, lampY: 300, t });
  const gy = (tt) => { const u = ((tt - 0.6) % 3.2) / 1.4; return tt > 0.6 && u < 1 ? jumpPose(u) : POSES.idle; };
  const LX = (tt) => { const u = (tt - 1) / 1.6; return 820 + 240 * smoothstep(Math.max(0, Math.min(1, (u - 0.34) / 0.4))); };   // the leap carries him forward in the air
  const zf = (tt) => { const u = (tt - 1) / 1.6; return u > 0 && u < 1 ? jumpPose(u, { apex: 'leap' }) : POSES.idle; };
  const lbKeys = [[0, 'idle'], [1.2, 'idle'], [2.0, 'fightReady'], [2.6, 'fightReady'], [3.05, 'lunge'], [3.8, 'lunge'], [4.4, 'fightReady'], [5.2, 'idle'], [7, 'idle']];
  const who = [[guanYu, () => 420, gy, false], [zhangFei, LX, zf, false], [liuBei, () => 1720, (tt) => poseTrack(lbKeys, tt), true]];
  for (const [c, X, pose, flip] of who) {
    const k = 0.58 * (c.height || 1);
    const sec = secondary(c, (tt) => ({ x: X(tt), scale: k, flip, pose: pose(tt) }), t);
    b += puppet(c, { x: X(t), y: 900, s: 0.58, pose: pose(t), hold: null, flip, sec, out: o.out ? (o.out[c.name] = {}) : undefined });
  }
  return svg(b, 'amber');
}
const smoothstep = (u) => u * u * (3 - 2 * u);

export function poseFlow(t = POSES_DUR, o = {}) {
  let b = stage('amber', { strip: 2000, hills: true, lampX: 960, lampY: 300, t }) + blossomTree(1780, 900, 0.7, true, 2);
  const lb = [[0, 'stand'], [0.6, 'stand'], [1.4, 'salute'], [2.4, 'salute'], [3.2, 'bowGong'], [4.4, 'bowGong'], [5.2, 'stand'], [6.0, 'think'], [7.4, 'think'], [8.2, 'laugh'], [9.6, 'laugh'], [10.4, 'beckon'], [11, 'beckon']];
  const gy = [[0, 'stand'], [0.9, 'stand'], [1.7, 'salute'], [2.6, 'salute'], [3.6, 'kneel'], [5.4, 'kneel'], [6.4, 'stand'], [7.2, 'fightReady'], [8.4, 'fightReady'], [9.0, 'lunge'], [10.2, 'lunge'], [11, 'fightReady']];
  const zf = [[0, 'squat'], [1.2, 'squat'], [2.0, 'stand'], [3.0, 'rage'], [4.0, 'rage'], [4.6, 'stand'], [6.0, 'fightReady'], [7.4, 'fightReady'], [8.2, 'stagger'], [9.2, 'stagger'], [9.9, 'fallen', 'fall'], [11, 'fallen']];
  const who = [[liuBei, 520, lb, false], [guanYu, 1020, gy, true], [zhangFei, 1440, zf, true]];
  for (const [c, x, keys, flip] of who) {
    const k = 0.58 * (c.height || 1);
    // Zhang Fei jumps for joy between 4.6 and 6.0 s: the four phases (anticipation, takeoff, airborne, landing)
    const pose = (tt) => (c === zhangFei && tt > 4.6 && tt < 6.0 ? jumpPose((tt - 4.6) / 1.4, { from: 'stand', to: 'fightReady' }) : poseTrack(keys, tt));
    const sec = secondary(c, (tt) => ({ x, scale: k, flip, pose: pose(tt) }), t);   // trails the pose changes
    b += puppet(c, { x, y: 900, s: 0.58, pose: pose(t), hold: null, flip, sec, out: o.out ? (o.out[c.name] = {}) : undefined });
  }
  return svg(b, 'amber');
}
