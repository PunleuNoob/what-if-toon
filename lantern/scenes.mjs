// Style-test frames for the Lantern puppet cast. Each scene is a function of time t (seconds).
import { horse, carriage, HORSE_GAITS } from './mount.mjs';
import { walkPose, walkDistance, GAITS, blendPose, rodEase, CAST, EXTRAS, puppet, stage, svg, blossomTree, altar, throne, pillar, banner, campfire, caption, nameCard, actCard, petals, defs, MOODS, INK, GOLD } from './lantern.mjs';
const { liuBei, guanYu, zhangFei, zhangJue, emperorLing, zhangRang, caoCao, luZhi } = CAST;

export function castSheet() {
  const order = [liuBei, guanYu, zhangFei, caoCao, zhangJue, emperorLing, zhangRang, luZhi];
  let b = stage('amber', { strip: 2000, hills: false, lampY: 400 });
  for (const row of [0, 1]) {
    const y = row ? 990 : 470;
    b += `<rect x="-10" y="${y}" width="1940" height="14" fill="#7D582E" stroke="${INK}" stroke-width="2"/>`;
    order.slice(row * 4, row * 4 + 4).forEach((c, i) => {
      const x = 260 + i * 470;
      b += puppet(c, { x, y, s: 0.6, pose: c === emperorLing ? 'stand' : c === zhangRang ? 'sleeves' : 'weapon', rods: false });
      b += `<text x="${x + 20}" y="${y + 50}" text-anchor="middle" font-family="'Cormorant Garamond', serif" font-weight="700" font-size="34" fill="#2B1A0E">${c.name} <tspan font-family="'Noto Serif SC', serif" font-size="28">${c.zh}</tspan></text>`;
    });
  }
  return svg(b, 'amber');
}

export const OATH_DUR = 4.5;
export function oath(t = OATH_DUR) {
  // bow to the altar, then rise and raise hands/cup one after another (rod lag), slow push-in
  const p = (d) => { const k1 = rodEase((t - d) / 0.9); const k2 = rodEase((t - d - 1.2) / 0.9); return t < d + 1.2 ? blendPose('stand', 'bow', k1) : blendPose('bow', 'oath', k2); };
  const pc = (d) => { const k1 = rodEase((t - d) / 0.9); const k2 = rodEase((t - d - 1.2) / 0.9); return t < d + 1.2 ? blendPose('stand', 'bow', k1) : blendPose('bow', 'cup', k2); };
  let b = stage('oath', { lampX: 960, lampY: 260 }) + blossomTree(330, 900, 1.25) + blossomTree(1650, 900, 1.1, true) + altar(1360, 900, 1.1);
  b += puppet(zhangFei, { x: 440, y: 900 + Math.sin(t * 2.1) * 2, s: 0.9, pose: p(0.5), hold: null });
  b += puppet(guanYu, { x: 760, y: 900 + Math.sin(t * 2.1 + 1) * 2, s: 0.9, pose: p(0.35), hold: null });
  b += puppet(liuBei, { x: 1080, y: 900 + Math.sin(t * 2.1 + 2) * 2, s: 0.9, pose: pc(0.2), hold: 'cup' });
  b += petals(t, 50);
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
export function walk(t = WALK_DUR, { debug = false } = {}) {
  const G = 900, s = 0.62;
  let b = stage('amber', { lampX: 1100, lampY: 300 }) + blossomTree(1720, 900, 0.9, true);
  let marks = '';
  for (const w of WALKERS) {
    const c = CAST[w.c], H = c.height || 1, k = s * H;
    const d = walkDistance(t - w.t0, { dur: w.dur, dist: w.dist / k, gait: w.gait });
    const P = walkPose(d, w.gait);
    const x = w.x0 + k * d;
    b += puppet(c, { x, y: G, s, pose: P, hold: w.hold === null ? null : w.hold });
    if (debug) P._F.forEach((f) => { if (f.stance) marks += `<line x1="${x + k * f.x - 30}" y1="${G}" x2="${x + k * f.x + 40}" y2="${G}" stroke="#00E0FF" stroke-width="5"/>`; });
  }
  return svg(b + marks, 'amber', { z: 1, cx: 960, cy: 540 });
}
const walkStill = () => walk(2.6, { debug: true });

// Road test (horse rig). Motion contract (motion-physics.md):
//  - horse 'chestnut' + rider Guan Yu: driver = the horse's own gait; rider parented to the saddle;
//    reins: far hand → bit; glaive parented to the near hand.
//  - horse 'dark' + official carriage + Lu Zhi: driver = the horse; carriage solved from the yoke
//    (rigid shafts), wheel angle = axle travel / r; Lu Zhi parented to the seat, reins hands → bit.
//  - both on groundY 900, travelling right, eased start and stop; hoof lift scales with speed so the
//    horses settle instead of freezing mid-stride. Camera static (no parallax).
export const ROAD_DUR = 8;
const ease = (t, dur, dist) => walkDistance(t, { dur, dist, ease: 1.2, gait: { stride: 1 } });
function rig(t, t0, dur, dist) {
  const d = ease(t - t0, dur, dist);
  const v = (ease(t - t0 + 0.02, dur, dist) - ease(t - t0 - 0.02, dur, dist)) / 0.04;
  const vmax = dist / (dur - 1.2);
  return { d, k: Math.min(1, v / vmax) };
}
export function road(t = ROAD_DUR) {
  const G = 900, s = 0.5;
  let b = stage('amber', { lampX: 1100, lampY: 300 }) + blossomTree(1800, 900, 0.8, true);
  const r = rig(t, 0, 6.8, 3500);           // rider leads (rig-local units: stage px / s)
  const a = rig(t, 0.7, 7.0, 2500);         // carriage follows
  b += carriage('official', { x: -380, y: G, s, dist: a.d, gait: { ...HORSE_GAITS.walk, lift: HORSE_GAITS.walk.lift * a.k }, horseKind: 'dark', driver: CAST.luZhi });
  b += horse('chestnut', { x: -300, y: G, s, dist: r.d, gait: { ...HORSE_GAITS.walk, lift: HORSE_GAITS.walk.lift * r.k }, rider: CAST.guanYu });
  return svg(b, 'amber', { z: 1, cx: 960, cy: 540 });
}
const roadStill = () => road(ROAD_DUR);

export const SCENES = { 'cast-sheet': castSheet, 'test-oath-medium': oath, 'test-guanyu-closeup': closeup, 'test-court-wide': court, 'test-fire-rebellion': fire, 'test-walk-contacts': walkStill, 'test-road-horses': roadStill };
