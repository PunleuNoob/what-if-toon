// Lantern draught animals, riders and carts, built to skills/three-kingdoms-shadow/references/motion-physics.md.
//
//   horse(coat, {dist, gait, rider, ...})            a carved flat horse (or mule / ox), gait driven by distance
//   carriage(type, {dist, driver, passenger, ...})   animal team + harness + shafts/pole + cart as ONE rig
//
// Causality (the mechanical chain, never broken):
//   distance → each animal's gait (hooves planted, body height from leg reach)
//            → harness anchor on the animal's body (yoke saddle, shaft tug, or neck yoke)
//            → cart solved from that anchor and the rigid shaft length (axle x, pitch)
//            → wheel angle = axle travel / radius
//   Riders and drivers are parented to the saddle, seat or shaft; reins run hand → terret ring → bit,
//   with sag from a fixed rein length, so they tighten and slacken as the head nods but never stretch.
import { INK, GOLD, rad, panel, rivet, band, footAt, ROD, shadeHex, puppet , secondary } from './lantern.mjs';

const deg = (r) => (r * 180) / Math.PI;
const rot = ([x, y], a, [cx, cy] = [0, 0]) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); const dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const LEATHER = '#3A2414', ROPE = '#8A6A40';

// ---------- Animals ----------
// Body frame: ground y = 0, facing +x, puppet units / K. Anchors are points on the body the harness uses:
//   bit (moves with the head nod), saddle, yoke (top of the yoke saddle / neck yoke), tug (shaft loop
//   at the barrel side), breast (breast collar), rump (breeching), pad (saddle pad / terret base).
// offs = phase lag of each foot; touchdown order is the reverse: walk lands LH → LF → RH → RF (lateral
// sequence, a quarter stride apart), trot lands diagonal pairs together. gates.mjs verifies the order.
const GAITS_EQ = {
  // standing square but seen from the side: the far legs (R) stand a little off the near ones so all
  // four legs read (far fore slightly back, far hind slightly forward, like a horse at rest)
  stand: { cycle: 300, duty: 1, lift: 0, offs: { LH: 0, LF: 0, RH: 0, RF: 0 }, nod: 0, spread: { LF: 10, RF: -34, LH: -12, RH: 30 } },
  walk: { cycle: 300, duty: 0.64, lift: 34, offs: { LH: 0, LF: 0.75, RH: 0.5, RF: 0.25 }, nod: 3 },
  trot: { cycle: 380, duty: 0.52, lift: 52, offs: { LH: 0, RF: 0, RH: 0.5, LF: 0.5 }, nod: 1.5 },
};
export const ANIMALS = {
  horse: {
    kind: 'horse', K: 1.45, fet: 22, legW: 1,
    front: { pivot: [115, -262], up: 122, low: 126, bend: 1 },   // knee (carpus) folds forward
    hind: { pivot: [-128, -272], up: 130, low: 128, bend: -1 },  // hock points back
    withers: [108, -322], saddle: [8, -356], yoke: [104, -352], bit: [278, -398],
    tug: [14, -268], breast: [166, -272], rump: [-182, -268], pad: [12, -356],
    gaits: GAITS_EQ,
  },
  mule: {
    kind: 'mule', K: 1.22, fet: 22, legW: 0.88,
    front: { pivot: [115, -262], up: 122, low: 126, bend: 1 },
    hind: { pivot: [-128, -272], up: 130, low: 128, bend: -1 },
    withers: [108, -322], saddle: [8, -356], yoke: [104, -352], bit: [278, -398],
    tug: [14, -268], breast: [166, -272], rump: [-182, -268], pad: [12, -356],
    gaits: { ...GAITS_EQ, walk: { ...GAITS_EQ.walk, cycle: 270, lift: 30, nod: 3.5 } },
  },
  ox: {
    kind: 'ox', K: 1.5, fet: 16, legW: 1.18,
    front: { pivot: [100, -200], up: 92, low: 96, bend: 1 },
    hind: { pivot: [-118, -212], up: 100, low: 98, bend: -1 },
    withers: [84, -290], saddle: [-10, -292], yoke: [156, -318], bit: [272, -210],
    tug: [0, -206], breast: [168, -222], rump: [-170, -226], pad: [-10, -292],
    gaits: {
      stand: GAITS_EQ.stand,
      walk: { cycle: 220, duty: 0.66, lift: 22, offs: { LH: 0, LF: 0.75, RH: 0.5, RF: 0.25 }, nod: 2 },
      trot: { cycle: 240, duty: 0.58, lift: 30, offs: { LH: 0, RF: 0, RH: 0.5, LF: 0.5 }, nod: 1.5 },
    },
  },
};
export const HORSE = ANIMALS.horse;            // back-compat
export const HORSE_GAITS = ANIMALS.horse.gaits;
// Coats: colors + which animal. Far animals in a team are drawn darker (shadeHex).
export const HORSES = {
  chestnut: { animal: 'horse', coat: '#8A5A3B', mane: INK, cloth: '#B3261E', trim: GOLD, pattern: 'clouds' },
  dark: { animal: 'horse', coat: '#2A2420', mane: '#120C06', cloth: '#6F8A5A', trim: GOLD, pattern: 'scales' },
  white: { animal: 'horse', coat: '#E2D8C4', mane: '#8A7A64', cloth: '#B3261E', trim: GOLD, pattern: 'clouds' },
  bay: { animal: 'horse', coat: '#5E3A22', mane: '#1A100A', cloth: '#2F3E5C', trim: GOLD, pattern: 'scales' },
  mule: { animal: 'mule', coat: '#6E6256', mane: '#2A2420', cloth: '#3E5A7A', trim: '#C9A24A', pattern: 'dots' },
  ox: { animal: 'ox', coat: '#6B4A30', mane: '#2A1A10', cloth: '#7A2E1E', trim: '#C9A24A', pattern: 'dots', horn: '#E2D6B8' },
  blackOx: { animal: 'ox', coat: '#2E2620', mane: '#140E0A', cloth: '#6F8A5A', trim: '#C9A24A', pattern: 'dots', horn: '#D8CBA8' },
};
const coatOf = (h) => (typeof h === 'string' ? HORSES[h] : h);
const shadeCoat = (h, f) => (f === 1 ? h : { ...h, coat: shadeHex(h.coat, f), mane: shadeHex(h.mane, f), cloth: shadeHex(h.cloth, f), horn: h.horn && shadeHex(h.horn, f) });

function legIK(pivot, ank, L1, L2, bend) {
  let dx = ank[0] - pivot[0], dy = ank[1] - pivot[1], d = Math.hypot(dx, dy);
  const clamp = d > L1 + L2 - 0.01;
  if (clamp) { const k = (L1 + L2 - 0.01) / d; dx *= k; dy *= k; d = L1 + L2 - 0.01; }
  const phi = deg(Math.atan2(dx, dy));
  const al = deg(Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))));
  const aT = phi + bend * al;
  const knee = [pivot[0] + L1 * Math.sin(rad(aT)), pivot[1] + L1 * Math.cos(rad(aT))];
  const aS = deg(Math.atan2(pivot[0] + dx - knee[0], pivot[1] + dy - knee[1]));
  return { aT, aS, knee, ank: [pivot[0] + dx, pivot[1] + dy], clamp };
}
function drawLeg(A, pivot, sol, L1, L2, fill, hoofFill, toe, front) {
  const k = A.legW, w1 = (front ? 30 : 40) * k, w2 = 11 * k;
  const upper = front
    ? `M ${-w1},-24 C ${-w1 - 6},20 ${-14 * k},${L1 * 0.7} ${-12 * k},${L1} L ${12 * k},${L1} C ${16 * k},${L1 * 0.6} ${w1 + 6},10 ${w1},-24 Z`
    : `M ${-w1},-30 C ${-w1 - 4},30 ${-16 * k},${L1 * 0.75} ${-13 * k},${L1} L ${13 * k},${L1} C ${22 * k},${L1 * 0.5} ${w1 + 10},0 ${w1},-30 Z`;
  const lower = `M ${-w2},0 L ${w2},0 L ${w2 - 2},${L2 - 6} C ${w2 + 1},${L2} ${w2 - 1},${L2 + 4} 0,${L2 + 4} C ${-w2 + 1},${L2 + 4} ${-w2 - 1},${L2} ${-w2 + 2},${L2 - 6} Z`;
  const f = A.fet;
  const hoof = A.kind === 'ox'
    ? `M -14,-4 L 14,-4 L 20,${f} L 2,${f} L 0,${f - 8} L -2,${f} L -16,${f} Z`      // cloven
    : `M -13,-4 L 13,-4 L 19,${f} L -16,${f} Z`;
  return `<g transform="translate(${pivot[0]},${pivot[1]}) rotate(${-sol.aT})">${panel(upper, fill, null, { line: 3 })}</g>` +
    `<g transform="translate(${sol.knee[0]},${sol.knee[1]}) rotate(${-sol.aS})">${panel(lower, fill, null, { line: 3 })}</g>` +
    `<g transform="translate(${sol.ank[0]},${sol.ank[1]}) rotate(${-toe})">${panel(hoof, hoofFill, null, { line: 2.5, rim: false })}</g>` +
    rivet(sol.knee[0], sol.knee[1], 4);
}

// ---------- Gait solve (pure geometry) ----------
const LEGKEYS = ['LF', 'RF', 'LH', 'RH'];
const gaitOf = (A, gait) => (typeof gait === 'string' ? A.gaits[gait] : gait);
function legTargets(A, dist, g) {
  const G = { stride: g.cycle / 2, duty: g.duty, lift: g.lift }, legs = {};
  for (const k of LEGKEYS) {
    const L = k[1] === 'F' ? A.front : A.hind;
    const f = g.duty >= 1 ? { x: g.spread?.[k] ?? 0, lift: 0, stance: true, toe: 0 } : footAt(dist, g.offs[k], G);
    legs[k] = { ...f, L, hx: L.pivot[0] + f.x + dist };            // hoof x in the rig frame
  }
  return legs;
}
// Highest shoulder/hip each leg pair allows: stance legs exactly, swing legs with their lift as headroom.
function rawHeights(A, dist, g) {
  const legs = legTargets(A, dist, g);
  const h = (keys, L) => {
    let v = -L.pivot[1] - A.fet; const R = L.up + L.low - 2;
    for (const k of keys) v = Math.min(v, legs[k].lift + Math.sqrt(Math.max(0, R * R - legs[k].x * legs[k].x)));
    return v;
  };
  return [h(['LF', 'RF'], A.front), h(['LH', 'RH'], A.hind)];
}
// Smoothed height = average over a window of local minima: never above the raw limit (every hoof
// still reaches its target) but free of the kinks that read as a jolt.
function heights(A, dist, g) {
  const w = 0.1 * g.cycle, n = 6, out = [0, 0];
  for (let i = -n; i <= n; i++) {
    const m = [Infinity, Infinity];
    for (let j = -n; j <= n; j++) { const r = rawHeights(A, dist + ((i + j) / n) * w, g); m[0] = Math.min(m[0], r[0]); m[1] = Math.min(m[1], r[1]); }
    out[0] += m[0] / (2 * n + 1); out[1] += m[1] / (2 * n + 1);
  }
  return out;
}
// One frame of an animal at body distance `dist` (animal units).
// Secondary motion (never bounces, never leads the body):
//   nod   : the head and neck dip twice per stride as each forefoot lands; amplitude scales with speed,
//           so a horse that slows settles its head; at rest it breathes (slow ±0.8°).
//   tail  : a 4-segment chain; a wave travels down it a little behind the stride (follow-through),
//           it streams back with speed, sways in the wind and, at rest, swishes now and then.
//   rider : parented to the saddle; the torso counter-rotates 60% of the body pitch and leans back
//           when the horse brakes, so the head rides steadier than the saddle (see animalSVG).
const SWISH = [2.1, 7.9, 13.4, 19.6, 26.2, 31.5, 38.8, 44.1];   // seeded idle tail swishes (s)
export function tailAngles(ph, k, t = null, w = 0.22) {
  const sw = t == null ? 0 : SWISH.reduce((a, s0) => a + Math.exp(-(((t - s0) / 0.35) ** 2)), 0);
  return [0, 1, 2, 3].map((i) => {
    const wave = 5 * k * Math.sin(ph + 1 - 0.7 * i);                  // stride wave, later down the chain
    const idle = t == null ? 0 : (1 - k) * (1.6 * Math.sin(0.9 * t - 0.5 * i) + 9 * sw * Math.sin(7 * t - 0.8 * i));
    return 100 + 8 * k + 5 * w + (i ? 3 * i * k : 0) + wave + idle;   // degrees: 90 = straight down, 180 = straight back
  });
}
export function horseFrame(dist, gait = 'walk', A = ANIMALS.horse, { k = 1, t = null, wind = 0.22 } = {}) {
  const g = gaitOf(A, gait);
  const legs = legTargets(A, dist, g);
  const [hF, hH] = g.duty >= 1 ? rawHeights(A, dist, g) : heights(A, dist, g);
  const dyF = (-A.fet - hF) - A.front.pivot[1], dyH = (-A.fet - hH) - A.hind.pivot[1];
  const span = A.front.pivot[0] - A.hind.pivot[0];
  const pitch = deg(Math.atan2(dyF - dyH, span));
  const B = (p) => { const r = rot(p, pitch, A.hind.pivot); return [r[0] + dist, r[1] + dyH]; };
  const ph = (2 * Math.PI * dist) / g.cycle;
  const nod = g.nod * k * Math.sin(2 * ph - 0.5) + (t == null ? 0 : (1 - k) * 0.8 * Math.sin(2 * Math.PI * 0.22 * t));
  const tails = tailAngles(ph, k, t, wind);
  return { A, g, legs, pitch, dyH, B, nod, tail: tails[0] - 110, tails, dist, k };
}

// ---------- Rein / rope / strap ----------
// A rein of fixed length L between two points: sag from the parabola arc-length relation
// s ≈ d + 8h²/(3d)  →  h = √(3d(L−d)/8). A rein is never stretched (d ≤ L is a gate).
export function rope(a, b, L, { w = 3, color = INK, hi = ROPE } = {}) {
  const d = dist2(a, b), h = L > d ? Math.sqrt((3 * d * (L - d)) / 8) : 0;
  const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * h];
  const p = `M ${a[0].toFixed(1)},${a[1].toFixed(1)} Q ${c[0].toFixed(1)},${c[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)}`;
  return `<path d="${p}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>` + (hi ? `<path d="${p}" fill="none" stroke="${hi}" stroke-width="${w * 0.4}" stroke-linecap="round" opacity=".7"/>` : '');
}
const strap = (a, b, w = 9, fill = LEATHER) => `<path d="M ${a[0]},${a[1]} L ${b[0]},${b[1]}" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="M ${a[0]},${a[1]} L ${b[0]},${b[1]}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`;
const ring = (p, r = 9, c = GOLD) => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="none" stroke="${INK}" stroke-width="${r * 0.6 + 2}"/><circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="none" stroke="${c}" stroke-width="${r * 0.4}"/>`;

// ---------- Animal drawing ----------
// tapered tail along a chain of segments (angles in degrees), as one carved panel
function tailChain(root, angs, segs, widths, fill, pattern = null) {
  const pts = [root];
  angs.forEach((a, i) => { const p = pts[i]; pts.push([p[0] + segs[i] * Math.cos(rad(a)), p[1] + segs[i] * Math.sin(rad(a))]); });
  const L = [], R = [];
  pts.forEach((p, i) => { const a = rad(angs[Math.min(i, angs.length - 1)]), n = [-Math.sin(a), Math.cos(a)], w = widths[i] / 2; L.push([p[0] + n[0] * w, p[1] + n[1] * w]); R.push([p[0] - n[0] * w, p[1] - n[1] * w]); });
  const ring_ = [...L, ...R.reverse()];
  let d = `M ${ring_[0][0].toFixed(1)},${ring_[0][1].toFixed(1)}`;
  for (let i = 1; i < ring_.length; i++) { const a = ring_[i - 1], b = ring_[i]; d += ` Q ${a[0].toFixed(1)},${a[1].toFixed(1)} ${((a[0] + b[0]) / 2).toFixed(1)},${((a[1] + b[1]) / 2).toFixed(1)}`; }
  d += ' Z';
  return { svg: panel(d, fill, pattern, { line: 3 }), pts };
}
function horseLook(A, h, F) {
  const mule = A.kind === 'mule', W = A.withers;
  let tail;
  const ta = F.tails || tailAngles(0, 0);
  if (mule) {   // thin tail, tuft at the end
    const c = tailChain([-180, -300], ta.map((a) => a - 8), [34, 34, 30, 26], [13, 10, 9, 9, 16], h.coat);
    const e = c.pts[4];
    tail = c.svg + panel(`M ${e[0] - 10},${e[1] - 14} C ${e[0] - 18},${e[1] + 24} ${e[0] + 6},${e[1] + 44} ${e[0] + 12},${e[1] + 16} C ${e[0] + 12},${e[1]} ${e[0] + 6},${e[1] - 12} ${e[0] - 2},${e[1] - 18} Z`, h.mane, null, { line: 2.5 });
  } else {
    const c = tailChain([-182, -300], ta, [44, 46, 46, 42], [30, 40, 46, 40, 14], h.mane);
    tail = c.svg + [-8, 0, 8].map((o) => { const P = c.pts.map((p, i) => [p[0] + o * (i / 4) * 0.8, p[1]]); return `<path d="M ${P[1][0].toFixed(1)},${P[1][1].toFixed(1)} Q ${P[2][0].toFixed(1)},${P[2][1].toFixed(1)} ${((P[2][0] + P[3][0]) / 2).toFixed(1)},${((P[2][1] + P[3][1]) / 2).toFixed(1)} T ${P[4][0].toFixed(1)},${(P[4][1] - 6).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="2.5" opacity=".6"/>`; }).join('');   // carved hair lines
  }
  const body = panel('M -180,-300 C -194,-346 -126,-362 -40,-352 L 92,-348 C 152,-352 178,-320 172,-274 C 166,-224 120,-204 60,-208 L -92,-210 C -152,-212 -188,-242 -180,-300 Z', h.coat, h.pattern);
  const neck = 'M 70,-344 C 104,-424 146,-474 196,-496 L 236,-474 C 214,-430 192,-366 176,-286 Z';
  const headP = mule ? 'M 188,-508 C 224,-516 254,-488 296,-430 C 312,-408 306,-386 288,-382 C 262,-380 238,-396 220,-416 C 204,-438 188,-464 188,-508 Z'
    : 'M 190,-506 C 222,-512 250,-486 292,-432 C 308,-412 304,-390 286,-386 C 262,-384 240,-398 222,-418 C 208,-438 192,-462 190,-506 Z';
  let nk = panel(neck, h.coat, h.pattern) + panel(headP, h.coat, null);
  if (mule) {   // long ears, short upright mane
    nk += `<path d="M 196,-500 C 188,-540 196,-576 206,-584 C 218,-560 222,-530 216,-498 Z" fill="${h.coat}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M 204,-506 C 204,-536 206,-560 208,-570" stroke="${h.mane}" stroke-width="3" fill="none"/>`;
    nk += [...Array(10)].map((_, i) => { const t = i / 9, x = 80 + t * 116, y = -352 - t * 146; return `<path d="M ${x},${y} l ${-10},${-16}" stroke="${h.mane}" stroke-width="8" stroke-linecap="round"/>`; }).join('');
  } else {
    nk += `<path d="M 200,-504 L 210,-538 L 222,-498 Z" fill="${h.coat}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    nk += [...Array(9)].map((_, i) => { const t = i / 8, x = 78 + t * 120, y = -350 - t * 150; return `<path d="M ${x},${y} C ${x - 22},${y + 6} ${x - 34},${y + 26} ${x - 30},${y + 44}" fill="none" stroke="${h.mane}" stroke-width="7" stroke-linecap="round"/>`; }).join('');
  }
  nk += `<circle cx="232" cy="-468" r="6" fill="${INK}"/><circle cx="234" cy="-470" r="2" fill="#F2E19F"/><path d="M 284,-404 q 6,-4 10,2" fill="none" stroke="${INK}" stroke-width="3"/>`;
  // bridle: headstall, noseband, cheek piece, bit ring
  nk += `<path d="M 200,-500 L 246,-444 L 282,-398 M 214,-424 C 226,-440 244,-460 252,-470 M 246,-444 L 216,-420" stroke="${h.trim}" stroke-width="4" fill="none"/>` + ring(A.bit, 6);
  return { tail, body, nod: `<g transform="rotate(${F.nod},${W[0]},${W[1]})">${nk}</g>` };
}
function oxLook(A, h, F) {
  const W = A.withers;
  const ta = (F.tails || tailAngles(0, 0)).map((a) => 90 + (a - 110) * 0.6);   // the ox tail hangs and swings less
  const c = tailChain([-166, -252], ta, [32, 32, 32, 30], [10, 8, 7, 7, 7], h.coat), e = c.pts[4];
  const tail = c.svg + panel(`M ${e[0] - 8},${e[1] - 10} C ${e[0] - 14},${e[1] + 22} ${e[0] + 12},${e[1] + 26} ${e[0] + 8},${e[1] - 8} Z`, h.mane, null, { line: 2.5, rim: false });
  const body = panel('M -168,-226 C -176,-276 -130,-290 -60,-288 L 40,-292 C 62,-322 108,-326 128,-298 C 160,-282 170,-236 160,-196 C 148,-158 100,-148 50,-150 L -96,-152 C -146,-154 -166,-184 -168,-226 Z', h.coat, h.pattern);
  let nk = panel('M 112,-306 C 162,-308 204,-292 230,-268 C 254,-252 274,-236 282,-218 C 286,-204 276,-196 262,-198 C 242,-200 228,-206 216,-210 C 200,-198 182,-180 172,-166 C 160,-160 150,-170 146,-186 L 132,-240 Z', h.coat, null);
  nk += `<path d="M 206,-266 C 194,-300 206,-330 238,-342 C 224,-322 218,-298 224,-268 Z" fill="${h.horn}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  nk += `<path d="M 202,-258 L 172,-270 L 196,-246 Z" fill="${h.coat}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  nk += `<circle cx="234" cy="-244" r="5.5" fill="${INK}"/><circle cx="236" cy="-246" r="2" fill="#F2E19F"/><path d="M 268,-214 q 6,-3 9,3" fill="none" stroke="${INK}" stroke-width="3"/>`;
  nk += ring(A.bit, 7);   // nose ring: the lead rope ties here
  nk += [0, 1, 2].map((i) => `<path d="M ${150 + i * 12},${-200 + i * 10} q 6,10 2,20" stroke="${INK}" stroke-width="2.5" fill="none" opacity=".6"/>`).join('');   // dewlap folds
  return { tail, body, nod: `<g transform="rotate(${F.nod},${W[0]},${W[1]})">${nk}</g>` };
}
// Harness drawn on the body (moves with pitch and bob). harness: null | 'saddle' | 'yoke' | 'tug' | 'collar' | 'neck'
function harnessSVG(A, h, kind) {
  let s = '';
  const [yx, yy] = A.yoke, P = A.pad;
  if (kind === 'saddle') {
    s += panel('M -64,-352 L 76,-348 L 84,-262 L -72,-266 Z', h.cloth, 'fret', { line: 3 }) + band(-70, -282, 82, -278, 16, h.trim, 'zigzag');
    s += panel('M -40,-362 C -30,-372 40,-372 54,-360 L 60,-346 L -46,-348 Z', INK, null, { line: 2.5 });
    s += band(150, -300, 176, -262, 18, h.trim, 'coins');
  }
  if (kind === 'yoke') {   // Han yoke saddle (轭) straddling the withers, throat strap, breast strap (traces run to the shafts)
    s += band(150, -306, 174, -258, 16, LEATHER, 'coins');
    s += strap([yx + 26, yy + 34], [160, -300], 7) + strap([yx - 26, yy + 34], [96, -300], 7);
    s += panel(`M ${yx - 34},${yy + 36} C ${yx - 30},${yy - 18} ${yx + 30},${yy - 18} ${yx + 34},${yy + 36} L ${yx + 22},${yy + 38} C ${yx + 18},${yy} ${yx - 18},${yy} ${yx - 22},${yy + 38} Z`, '#5A3A22', null, { line: 3 }) + rivet(yx, yy, 6);
    s += strap([yx, yy - 8], [yx, yy - 22], 5) + ring([yx, yy - 30], 8);   // terret ring for the reins
  }
  if (kind === 'tug' || kind === 'collar') {   // saddle pad + girth, breast collar, breeching round the rump
    s += strap([P[0], P[1] + 8], [P[0] - 4, -212], 12);                                        // girth / belly band
    s += `<path d="M 150,-330 C 176,-318 186,-288 172,-256" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M 150,-330 C 176,-318 186,-288 172,-256" fill="none" stroke="${LEATHER}" stroke-width="13" stroke-linecap="round"/>`;
    s += `<path d="M 150,-330 C 176,-318 186,-288 172,-256" fill="none" stroke="${h.trim}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>`;
    s += `<path d="M -150,-336 C -192,-320 -198,-280 -180,-250" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M -150,-336 C -192,-320 -198,-280 -180,-250" fill="none" stroke="${LEATHER}" stroke-width="10" stroke-linecap="round"/>`;
    s += strap([-150, -336], [-40, -352], 5);                                                   // crupper strap to the pad
    s += panel(`M ${P[0] - 44},${P[1] + 6} C ${P[0] - 36},${P[1] - 14} ${P[0] + 46},${P[1] - 14} ${P[0] + 54},${P[1] + 6} L ${P[0] + 46},${P[1] + 18} L ${P[0] - 38},${P[1] + 18} Z`, h.cloth, null, { line: 2.5 });
    s += strap([P[0] + 4, P[1] - 8], [P[0] + 4, P[1] - 24], 5) + ring([P[0] + 4, P[1] - 32], 8);   // terret ring
  }
  if (kind === 'neck') {   // ox neck yoke: a curved bar on the neck ahead of the hump, bow under the throat
    s += `<path d="M ${yx - 22},${yy + 22} C ${yx - 26},${yy + 70} ${yx + 4},${yy + 104} ${yx + 30},${yy + 70} L ${yx + 26},${yy + 20}" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M ${yx - 22},${yy + 22} C ${yx - 26},${yy + 70} ${yx + 4},${yy + 104} ${yx + 30},${yy + 70} L ${yx + 26},${yy + 20}" fill="none" stroke="#B89B66" stroke-width="6" stroke-linecap="round"/>`;
    s += panel(`M ${yx - 46},${yy + 18} C ${yx - 30},${yy - 10} ${yx + 30},${yy - 10} ${yx + 46},${yy + 18} L ${yx + 40},${yy + 26} C ${yx + 24},${yy + 6} ${yx - 24},${yy + 6} ${yx - 40},${yy + 26} Z`, '#6B4A2A', null, { line: 3 }) + rivet(yx, yy + 4, 6);
  }
  return s;
}
// Draw one animal (animal units). Returns { svg, anchors } with anchors in the rig frame (animal units).
function animalSVG(A, h, F, { rider = null, riderPose = null, riderOpts = {}, harness = 'saddle' } = {}) {
  const { B, pitch, dyH, legs } = F;
  const far = shadeHex(h.coat, 0.7), hoofC = '#1A120A';
  const draw = (k, fill) => {
    const L = legs[k].L, piv = B(L.pivot), ank = [legs[k].hx, -A.fet - legs[k].lift];
    const sol = legIK(piv, ank, L.up, L.low, L.bend);
    legs[k].sol = sol;
    return drawLeg(A, piv, sol, L.up, L.low, fill, hoofC, legs[k].toe ?? 0, L === A.front);
  };
  let g = draw('RH', far) + draw('RF', far);
  const look = A.kind === 'ox' ? oxLook(A, h, F) : horseLook(A, h, F);
  let body = look.tail + look.body + look.nod + harnessSVG(A, h, harness);
  body += rivet(A.front.pivot[0], A.front.pivot[1], 6) + rivet(A.hind.pivot[0], A.hind.pivot[1], 6);
  // rider parented to the saddle (inside the body frame); reins far hand → bit with a fixed length
  let rid = '', rOut = null;
  if (rider) {
    const S = A.saddle, o = {};
    rid = puppet(rider, { x: S[0] - 4, y: S[1] + 250 / A.K, s: 1 / A.K, pose: riderPose || RIDE, shadow: false, rods: true, out: o, ...riderOpts });
    const bit = rot(A.bit, F.nod, A.withers);
    const hold = riderOpts.hold === undefined ? rider.weapon : riderOpts.hold;
    const hands = hold ? [o.farHand] : [o.farHand, o.nearHand];
    rOut = { hands, bit, reins: [] };
    for (const hd of hands) {
      const L = dist2(hd, A.bit) * 1.05;           // length set against the un-nodded head
      rid += rope(hd, bit, L, { w: 3.4 });
      rOut.reins.push({ a: hd, b: bit, L, d: dist2(hd, bit) });
    }
    rOut.hip = o.hip; rOut.neck = o.neck; rOut.face = o.face; rOut.weapon = o.weapon; rOut.scale = o.scale; rOut.nearHand = o.nearHand; rOut.lean = (riderPose || RIDE).lean;
  }
  const bodyG = `<g transform="translate(${F.B([0, 0])[0] - rot([0, 0], pitch, A.hind.pivot)[0]},${dyH}) rotate(${pitch},${A.hind.pivot[0]},${A.hind.pivot[1]})">${body}${rid}</g>`;
  g += bodyG + draw('LH', h.coat) + draw('LF', h.coat);
  const r1 = B([70, -214]), r2 = B([-96, -214]);
  g += ROD(r1[0], r1[1], r1[0] + 40, 1400) + ROD(r2[0], r2[1], r2[0] - 30, 1400);
  const terret = harness === 'yoke' ? [A.yoke[0], A.yoke[1] - 30] : (harness === 'tug' || harness === 'collar') ? [A.pad[0] + 4, A.pad[1] - 32] : null;
  const anchors = {
    bit: B(rot(A.bit, F.nod, A.withers)), bit0: B(A.bit), saddle: B(A.saddle), yoke: B(A.yoke), tug: B(A.tug), breast: B(A.breast),
    rump: B(A.rump), pad: B(A.pad), terret: terret && B(terret), girth: B([A.pad[0] - 4, -212]), pitch,
  };
  if (rOut) {
    const wp = rOut.weapon && { ...rOut.weapon, grip: B(rOut.weapon.grip), tip: B(rOut.weapon.tip), butt: B(rOut.weapon.butt) };
    anchors.rider = { ...rOut, rawHands: rOut.hands, hip: B(rOut.hip), neck: B(rOut.neck), saddleSeat: B([A.saddle[0] - 4, A.saddle[1]]), hands: rOut.hands.map(B), bitW: B(rOut.bit),
      face: { c: B(rOut.face.c), r: rOut.face.r }, weapon: wp, nearHandW: B(rOut.nearHand), head: B(rot(A.bit, F.nod, A.withers)) };
  }
  // hoof contact points (rig frame, ground y = −fet... drawn at ank) for the occlusion and contact gates
  anchors.hooves = Object.fromEntries(Object.entries(legs).map(([k, L]) => [k, { p: L.sol.ank, stance: L.stance }]));
  anchors.body = { c: B([0, -280]), rx: 200, ry: 90 };
  return { svg: g, anchors };
}

// Riding pose for a puppet seated on the saddle: thighs forward, shins down to the stirrups, hands on reins.
export const RIDE = { head: 0, lean: 2, legs: [0, 0], seated: false, arms: [34, 52, 40, 46], feet: [[34, -70], [48, -70]], toe: [6, 6], bob: 0 };
const SEAT = (o = {}) => ({ ...RIDE, feet: [[70, -130], [84, -130]], arms: [36, 50, 44, 46], ...o });          // inside a box
const PERCH = (o = {}) => ({ ...RIDE, lean: 0, hem: -196, lap: true, feet: [[112, -104], [126, -98]], toe: [8, 8], arms: [30, 58, 40, 50], ...o });    // sitting on a shaft / bed edge: thighs forward, shins hanging
const STANDR = (o = {}) => ({ head: -2, lean: 6, legs: [-6, 6], arms: [38, 50, 50, 40], ...o });                 // standing charioteer

const place = (x, y, s, flip, inner) => `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">${inner}</g>`;
const shadowed = (inner) => `<g transform="translate(9,6)" opacity=".2" filter="url(#blur6)"><g style="filter:brightness(0)">${inner}</g></g>${inner}`;
// soft contact shadow on the stage floor (rig frame, ground y = 0)
const contact = (cx, w, op = 0.28) => `<ellipse cx="${cx}" cy="4" rx="${w}" ry="${Math.max(6, w * 0.07)}" fill="${INK}" opacity="${op}" filter="url(#blur6)"/>`;

// A horse (or mule / ox), optionally ridden. dist in rig-local units; stage x of the animal = x + s * dist.
// t (s) and wind enable idle breathing, tail swish and wind sway; accel (stage px/s²) lets the rider brace.
// motion(tt) → { dist, liftK, accel } at any time: with t, the rider gets secondary motion (beard, hat tails,
// sleeves, hem, weapon trail the horse's surges, bob and pitch through damped springs).
export function horse(h, { x = 0, y = 900, s = 0.6, dist = 0, gait = 'walk', liftK = 1, flip = false, rider = null, riderPose = null, riderOpts = {}, harness = 'saddle', shadow = true, out = null, t = null, wind = 0.22, accel = 0, motion = null } = {}) {
  const H = coatOf(h), A = ANIMALS[H.animal || 'horse'], K = A.K;
  const g0 = gaitOf(A, gait), G = liftK === 1 ? g0 : { ...g0, lift: g0.lift * liftK };
  const F = horseFrame(dist / K, G, A, { k: Math.min(1, liftK), t, wind });
  // the rider absorbs the horse's motion: torso counter-rotates 60% of the pitch, leans back when braking
  const pose = rider ? (() => { const P0 = riderPose || RIDE; return { ...P0, lean: (P0.lean || 0) - 0.6 * F.pitch + Math.max(-4, Math.min(4, (accel / s) * 0.012)) }; })() : riderPose;
  if (rider && motion && t != null) {
    const P0 = riderPose || RIDE;
    const sample = (tt) => {
      const m = motion(tt), lk = m.liftK ?? 1, Fm = horseFrame(m.dist / K, lk === 1 ? g0 : { ...g0, lift: g0.lift * lk }, A, { k: Math.min(1, lk), t: tt, wind });
      const root = Fm.B([A.saddle[0] - 4, A.saddle[1] + 250 / K]);
      const lean = (P0.lean || 0) - 0.6 * Fm.pitch + Math.max(-4, Math.min(4, ((m.accel || 0) / s) * 0.012)) + Fm.pitch;   // as seen on stage
      return { x: s * K * root[0], y: s * K * root[1], scale: s * (rider.height || 1), pose: { ...P0, lean } };
    };
    const hold = riderOpts.hold === undefined ? rider.weapon : riderOpts.hold;
    riderOpts = { ...riderOpts, sec: secondary(rider, sample, t, { holdAng: riderOpts.holdAng ?? (hold ? rider.weaponAng ?? 0 : 0) }) };
  }
  const r = animalSVG(A, H, F, { rider, riderPose: pose, riderOpts, harness });
  if (out) Object.assign(out, { frame: F, anchors: r.anchors, K, A });
  const all = contact(F.B([0, -200])[0] * K, 170 * K) + `<g transform="scale(${K})">${r.svg}</g>`;
  return place(x, y, s, flip, shadow ? shadowed(all) : all);
}

// ---------- Carts ----------
// Cart frame: axle centre at (0,0), ground at y = +r, facing +x. `att` = where the shafts / pole meet
// the harness, measured from the axle with the team standing at rest; the solve keeps |att| rigid.
function wheelSVG(c, r, ang, spokes = 20, heavy = false) {
  const sw = heavy ? 12 : 6, fel = heavy ? 26 : 16;
  let s = `<g transform="rotate(${ang})">`;
  for (let i = 0; i < spokes; i++) { const a = (i * 360) / spokes; s += `<line x1="0" y1="0" x2="${(r - 10) * Math.cos(rad(a))}" y2="${(r - 10) * Math.sin(rad(a))}" stroke="${INK}" stroke-width="${sw + 3}"/><line x1="0" y1="0" x2="${(r - 10) * Math.cos(rad(a))}" y2="${(r - 10) * Math.sin(rad(a))}" stroke="${c.wheel}" stroke-width="${sw}"/>`; }
  s += `<circle r="${r - fel / 2}" fill="none" stroke="${c.wheel}" stroke-width="${fel}"/><circle r="${r}" fill="none" stroke="${INK}" stroke-width="3"/><circle r="${r - fel}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  s += `<circle r="${r - fel / 2}" fill="none" stroke="${c.rail}" stroke-width="2.4" stroke-dasharray="2 ${heavy ? 22 : 14}" opacity=".85"/>`;   // rim studs show the turn
  s += `<circle r="${heavy ? 34 : 26}" fill="${c.wheel}" stroke="${INK}" stroke-width="3"/><circle r="${heavy ? 14 : 10}" fill="${c.rail}" stroke="${INK}" stroke-width="2"/></g>`;
  return s;
}
const farOf = (inner, dx = -14, dy = -6) => `<g transform="translate(${dx},${dy})" style="filter:brightness(.72)">${inner}</g>`;
const shaftPath = (C, d, w = 16) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${shadeHex(C.body, 1.25)}" stroke-width="${w - 7}" stroke-linecap="round"/>`;
const curved = (p0, att) => `M ${p0[0]},${p0[1]} C ${p0[0] + (att[0] - p0[0]) * 0.45},${p0[1]} ${p0[0] + (att[0] - p0[0]) * 0.78},${att[1] + 40} ${att[0]},${att[1]}`;
const curvePt = (p0, att, u) => { const c1 = [p0[0] + (att[0] - p0[0]) * 0.45, p0[1]], c2 = [p0[0] + (att[0] - p0[0]) * 0.78, att[1] + 40], v = 1 - u;
  return [0, 1].map((k) => v * v * v * p0[k] + 3 * v * v * u * c1[k] + 3 * v * u * u * c2[k] + u * u * u * att[k]); };
const lashing = (p, ang, n = 4) => `<g transform="translate(${p[0]},${p[1]}) rotate(${ang})">${[...Array(n)].map((_, i) => `<line x1="${-10 - i * 7}" y1="-12" x2="${-14 - i * 7}" y2="12" stroke="${INK}" stroke-width="5"/><line x1="${-10 - i * 7}" y1="-12" x2="${-14 - i * 7}" y2="12" stroke="${ROPE}" stroke-width="2.5"/>`).join('')}</g>`;
const flag = (x, y, h, col, t, wind, glyph = '') => {
  const f = (k) => (Math.sin(t * 4.2 + k * 2.1) * (6 + 14 * wind)).toFixed(1);
  return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - h}" stroke="${INK}" stroke-width="9"/><line x1="${x}" y1="${y}" x2="${x}" y2="${y - h}" stroke="${GOLD}" stroke-width="3"/>` +
    panel(`M ${x},${y - h + 6} C ${x - 40},${y - h + 6 + +f(0)} ${x - 90},${y - h + 10 - +f(1)} ${x - 150},${y - h + 30 + +f(2)} L ${x - 120},${y - h + 66 + +f(2)} C ${x - 80},${y - h + 80 + +f(1)} ${x - 40},${y - h + 96 - +f(0)} ${x},${y - h + 110} Z`, col, null, { line: 3 }) +
    (glyph ? `<text x="${x - 52}" y="${y - h + 74}" text-anchor="middle" font-family="'Noto Serif SC', serif" font-weight="700" font-size="42" fill="${INK}">${glyph}</text>` : '');
};
const mount = (c, x, yHip, pose, s, o) => puppet(c, { x, y: yHip + 250 * s, s, pose, shadow: false, rods: true, out: o, hold: o.hold ?? null, ...(o.opts || {}) });
// people: { driver, passenger, crew } — each a cast object (or null). ctx.ppl collects their anchors.
function seat(ctx, role, c, x, yHip, pose, { s = 1, hold = null, opts = {} } = {}) {
  if (!c) return '';
  const o = { hold, opts };
  const svg = mount(c, x, yHip, pose, s, o);
  ctx.ppl[role] = { hands: [o.farHand, o.nearHand], hip: o.hip, seat: [x, yHip], drives: role === 'driver' };
  return svg;
}

export const CART_TYPES = {
  official: {
    name: 'Official carriage 轺车', use: 'Officials, envoys and scholars on the road. Lu Zhi before his arrest.',
    animal: 'horse', coat: 'dark', team: 1, hitch: 'yoke', r: 190, spokes: 20, reach: 720,
    C: { body: '#5A3A22', rail: GOLD, canopy: '#2F3E5C', pattern: 'lattice', wheel: '#3A2614' },
    build(x) {
      const { C, att, r } = x, sh = curved([100, -150], att);
      x.back += farOf(wheelSVG(C, r, x.wheel, 20)) + farOf(shaftPath(C, sh));
      x.back += `<line x1="-30" y1="-300" x2="-30" y2="-660" stroke="${INK}" stroke-width="10"/><line x1="-30" y1="-300" x2="-30" y2="-660" stroke="${C.rail}" stroke-width="4"/>`;
      x.back += panel('M -210,-636 C -130,-712 90,-712 170,-636 L 146,-626 C 70,-672 -110,-672 -186,-626 Z', C.canopy, 'clouds');
      x.back += seat(x, 'passenger', x.passenger, -110, -230, SEAT({ arms: [20, 70, 30, 70] }));
      x.back += seat(x, 'driver', x.driver, -40 + (x.passenger ? 70 : 0), -230, SEAT());
      x.back += panel('M -170,-300 L 130,-300 L 122,-120 L -162,-120 Z', C.body, C.pattern) + band(-172, -316, 132, -316, 22, C.rail, 'fret') + band(-162, -140, 122, -140, 20, C.rail, 'zigzag');
      x.front += shaftPath(C, sh) + lashing(att, -20) + wheelSVG(C, r, x.wheel, 20);
      x.traceTo = curvePt([100, -150], att, 0.72);   // breast strap → a point on the near shaft
    },
  },
  war: {
    name: 'War chariot 战车', use: 'Battles, charges and generals reviewing troops. Four horses abreast on one pole.',
    animal: 'horse', coat: ['bay', 'dark', 'chestnut', 'dark'], team: 4, hitch: 'pole', r: 200, spokes: 18, reach: 880,
    C: { body: '#7A2E1E', rail: GOLD, pattern: 'dragon', wheel: '#2E1E10', flag: '#B3261E' },
    build(x) {
      const { C, att, r } = x;
      x.back += farOf(wheelSVG(C, r, x.wheel, 18));
      x.back += [0, 1, 2].map((i) => `<line x1="${-150 + i * 16}" y1="-130" x2="${-330 + i * 30}" y2="${-820 + i * 40}" stroke="${INK}" stroke-width="8"/><line x1="${-150 + i * 16}" y1="-130" x2="${-330 + i * 30}" y2="${-820 + i * 40}" stroke="#8A6A40" stroke-width="3.5"/><path d="M ${-330 + i * 30},${-820 + i * 40} l -14,-46 l 22,40 Z" fill="#C8C0B0" stroke="${INK}" stroke-width="2.5"/>`).join('');   // spear rack
      x.back += flag(-196, -150, 840, C.flag, x.t, x.wind, '漢');
      x.back += seat(x, 'crew', x.crew, -84, -380, { head: -4, lean: 0, legs: [-8, 8], arms: [20, 40, 40, 70] }, { hold: x.crew?.weapon });
      x.back += seat(x, 'driver', x.driver, 64, -380, STANDR());
      x.back += panel('M -200,-372 L 150,-372 L 140,-128 L -190,-128 Z', C.body, C.pattern) + band(-204, -380, 154, -380, 22, C.rail, 'fret') + band(-192, -146, 142, -146, 18, C.rail, 'zigzag');
      x.back += `<g transform="translate(-24,-262)"><circle r="62" fill="${C.rail}" stroke="${INK}" stroke-width="4"/><circle r="50" fill="none" stroke="${INK}" stroke-width="2"/><path d="M -38,16 C -30,-30 10,-40 26,-14 C 36,4 18,24 0,14 C -12,6 -6,-10 8,-8" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="24" cy="-18" r="4" fill="${INK}"/></g>`;   // carved dragon roundel
      x.pole = shaftPath(C, curved([120, -120], att), 20);
      x.front += wheelSVG(C, r, x.wheel, 18);
      x.traceTo = [150, -200];   // outer horses' traces → box front
    },
  },
  canopy: {
    name: 'Canopy chariot 安车', use: 'The Emperor, lords and great ministers in procession (after the Qin bronze chariot).',
    animal: 'horse', coat: ['white', 'white', 'white', 'white'], team: 4, hitch: 'pole', r: 180, spokes: 30, reach: 780,
    C: { body: '#2A2018', rail: GOLD, canopy: '#D9A520', pattern: 'clouds', wheel: '#2A1C10' },
    build(x) {
      const { C, att, r, t, wind } = x;
      x.back += farOf(wheelSVG(C, r, x.wheel, 30));
      x.back += `<line x1="-40" y1="-300" x2="-40" y2="-830" stroke="${INK}" stroke-width="12"/><line x1="-40" y1="-300" x2="-40" y2="-830" stroke="${C.rail}" stroke-width="5"/>`;
      const sway = (Math.sin(t * 1.7) * 2 * (0.4 + wind)).toFixed(2);
      x.back += `<g transform="rotate(${sway},-40,-830)">` + panel('M -340,-790 C -250,-930 170,-930 260,-790 L 236,-776 C 150,-880 -230,-880 -316,-776 Z', C.canopy, 'clouds') + rivet(-40, -880, 9) +
        [-300, -200, -100, 0, 100, 200].map((tx, i) => `<line x1="${tx}" y1="${-790 + Math.abs(tx + 40) * 0.02}" x2="${tx + Math.sin(t * 2 + i) * 3}" y2="${-740}" stroke="${C.rail}" stroke-width="3"/><circle cx="${tx + Math.sin(t * 2 + i) * 3}" cy="-736" r="6" fill="#B3261E" stroke="${INK}" stroke-width="2"/>`).join('') + `</g>`;
      x.back += seat(x, 'passenger', x.passenger, -90, -240, SEAT({ arms: [20, 70, 30, 70] }));
      x.back += seat(x, 'driver', x.driver, 60, -230, SEAT());
      x.back += panel('M -180,-300 L 110,-300 C 140,-300 150,-330 152,-380 L 170,-380 L 160,-118 L -172,-118 Z', C.body, C.pattern) + band(-184, -314, 112, -314, 18, C.rail, 'coins') + band(-172, -136, 160, -136, 18, C.rail, 'fret');
      x.pole = shaftPath(C, curved([130, -110], att), 20);
      x.front += wheelSVG(C, r, x.wheel, 30);
      x.traceTo = [160, -190];
    },
  },
  covered: {
    name: 'Covered cart 辎车', use: 'Families, women and travellers on long roads. The sisters-in-law escorted by Guan Yu.',
    animal: 'mule', coat: 'mule', team: 1, hitch: 'tug', r: 250, spokes: 18, reach: 600, ext: 150,
    C: { body: '#4A3020', rail: '#C9A24A', canopy: '#2F3E5C', pattern: 'lattice', wheel: '#2E1E10', curtain: '#6F8A5A' },
    build(x) {
      const { C, att, r } = x, fl = att[1], sh = `M -300,${fl} L ${att[0] + x.ext},${fl}`;
      x.back += farOf(shaftPath(C, sh, 18)) + farOf(wheelSVG(C, r, x.wheel, 18));
      // passenger first: the window cut-out shows them through the cabin wall
      x.back += `<path d="M -100,${fl - 320} L 20,${fl - 320} L 20,${fl - 200} L -100,${fl - 200} Z" fill="${INK}" opacity=".45"/>`;
      x.back += seat(x, 'passenger', x.passenger, -70, fl - 6, SEAT({ arms: [24, 70, 30, 70] }), { s: 0.9 });
      x.back += `<g fill-rule="evenodd">${panel(`M -250,${fl} L 120,${fl} L 120,${fl - 330} L -250,${fl - 330} Z M -100,${fl - 320} L 20,${fl - 320} L 20,${fl - 200} L -100,${fl - 200} Z`, C.body, C.pattern)}</g>`;
      x.back += `<rect x="-100" y="${fl - 320}" width="120" height="120" fill="none" stroke="${C.rail}" stroke-width="5"/><path d="M -100,${fl - 320} L 20,${fl - 320} L 12,${fl - 290} L -92,${fl - 290} Z" fill="${C.curtain}" stroke="${INK}" stroke-width="2.5"/>`;
      x.back += panel(`M -280,${fl - 324} C -270,${fl - 444} 150,${fl - 444} 190,${fl - 324} L 176,${fl - 312} C 130,${fl - 404} -240,${fl - 404} -262,${fl - 312} Z`, C.canopy, 'clouds');   // arched cloth roof with front awning
      x.back += panel(`M 120,${fl - 322} L 178,${fl - 322} L 174,${fl - 120} L 120,${fl - 120} Z`, C.curtain, null, { line: 3 });   // front curtain
      x.back += band(-252, fl - 8, 122, fl - 8, 18, C.rail, 'zigzag');
      x.front += shaftPath(C, sh, 18) + wheelSVG(C, r, x.wheel, 18);
      x.front += seat(x, 'driver', x.driver, 210, fl - 16, PERCH(), { s: 0.9 });
      x.traceTo = [att[0] + x.ext, fl];
    },
  },
  palace: {
    name: 'Pavilion carriage 辇', use: 'Court ladies, nobles and the palace: the Empress, Diaochan, a regent in state.',
    animal: 'horse', coat: 'white', team: 1, hitch: 'tug', r: 230, spokes: 18, reach: 700, ext: 180,
    C: { body: '#8C1F1F', rail: GOLD, roof: '#2A2018', pattern: 'lattice', wheel: '#2E1E10' },
    build(x) {
      const { C, att, r } = x, fl = att[1], sh = `M -320,${fl + 10} L ${att[0] + x.ext},${fl}`;
      x.back += farOf(shaftPath(C, sh, 18)) + farOf(wheelSVG(C, r, x.wheel, 18));
      x.back += seat(x, 'passenger', x.passenger, -60, fl - 4, SEAT({ arms: [20, 70, 30, 70] }), { s: 0.95 });
      const H = 350, rb = fl - H;
      x.back += panel(`M -240,${fl} L 130,${fl} L 130,${rb} L -240,${rb} Z`, C.body, C.pattern);   // lattice walls: the passenger shows through the holes
      x.back += [-240, -120, 10, 130].map((px) => `<rect x="${px - 7}" y="${rb}" width="14" height="${H}" fill="${C.rail}" stroke="${INK}" stroke-width="3"/>`).join('');
      x.back += band(-246, rb, 136, rb, 20, C.rail, 'fret') + band(-246, fl - 10, 136, fl - 10, 18, C.rail, 'coins');
      x.back += panel(`M -330,${rb + 4} Q -280,${rb} -250,${rb - 40} L -170,${rb - 120} L 60,${rb - 120} L 140,${rb - 40} Q 170,${rb} 220,${rb + 4} L 210,${rb + 16} Q 150,${rb} 120,${rb - 16} L -230,${rb - 16} Q -260,${rb} -320,${rb + 16} Z`, C.roof, 'scales');   // hip roof, upturned eaves
      const fin = (fx, fy, k = 1) => `<g transform="translate(${fx},${fy}) scale(${k})"><path d="M 0,0 C -16,-16 -10,-40 0,-56 C 10,-40 16,-16 0,0 Z" fill="${C.rail}" stroke="${INK}" stroke-width="3"/><circle cy="-14" r="9" fill="#B3261E" stroke="${INK}" stroke-width="2.5"/></g>`;
      x.back += fin(-55, rb - 120, 1.3) + fin(-170, rb - 120) + fin(60, rb - 120) + fin(-330, rb + 4, 0.7) + fin(220, rb + 4, 0.7);
      x.front += shaftPath(C, sh, 18) + wheelSVG(C, r, x.wheel, 18);
      x.front += seat(x, 'driver', x.driver, 260, fl - 16, PERCH(), { s: 0.9 });
      x.traceTo = [att[0] + x.ext, fl];
    },
  },
  cage: {
    name: 'Prisoner cart 槛车', use: 'Arrests and prisoners: Lu Zhi carried to the capital in Ch. 1.',
    animal: 'ox', coat: 'ox', team: 1, hitch: 'neck', r: 200, spokes: 12, reach: 820, heavy: true,
    C: { body: '#5A4030', rail: '#8A6A40', pattern: null, wheel: '#3A2A1A' },
    build(x) {
      const { C, att, r } = x, sh = curved([170, -140], att);
      x.back += farOf(wheelSVG(C, r, x.wheel, 12, true)) + farOf(shaftPath(C, sh, 18));
      x.back += seat(x, 'passenger', x.passenger, -40, -150 - 250 * 0.95, { head: 16, lean: 8, legs: [-3, 3], arms: [30, 80, 36, 84] }, { s: 0.95 });   // the prisoner stands, head bowed
      const posts = [-220, -168, -116, -64, -12, 40, 92, 144], top = -730;
      x.back += posts.map((px) => panel(`M ${px - 9},-150 L ${px + 9},-150 L ${px + 9},${top + 20} L ${px - 9},${top + 20} Z`, C.body, null, { line: 2.5, rim: false })).join('');
      x.back += panel(`M -236,${top} L 160,${top} L 160,${top + 38} L -236,${top + 38} Z`, C.body, null, { line: 3 }) + panel('M -236,-420 L 160,-420 L 160,-396 L -236,-396 Z', C.body, null, { line: 2.5 });
      x.back += panel('M -250,-152 L 180,-152 L 172,-108 L -244,-108 Z', shadeHex(C.body, 0.85), null, { line: 3 });
      x.front += shaftPath(C, sh, 18) + lashing(att, -30) + wheelSVG(C, r, x.wheel, 12, true);
      x.front += seat(x, 'driver', x.driver, 210, -164, PERCH(), { s: 0.9 });
      x.traceTo = null;
    },
  },
  ox: {
    name: 'Ox cart 牛车', use: 'Grain, supplies, refugees and farmers.',
    animal: 'ox', coat: 'blackOx', team: 1, hitch: 'neck', r: 200, spokes: 10, reach: 820, heavy: true,
    C: { body: '#6B4A2A', rail: '#B89B66', pattern: null, wheel: '#3A2A1A' },
    build(x) {
      const { C, att, r } = x, sh = curved([170, -140], att);
      x.back += farOf(wheelSVG(C, r, x.wheel, 10, true)) + farOf(shaftPath(C, sh, 18));
      const sack = (sx, sy, w, h, c) => panel(`M ${sx - w},${sy} C ${sx - w - 6},${sy - h * 0.7} ${sx - w * 0.5},${sy - h} ${sx},${sy - h} C ${sx + w * 0.5},${sy - h} ${sx + w + 6},${sy - h * 0.7} ${sx + w},${sy} Z`, c, null, { line: 3 }) + `<path d="M ${sx - 10},${sy - h + 4} l 10,-14 l 10,14" stroke="${INK}" stroke-width="3" fill="none"/>`;
      const jar = (jx, jy, k = 1) => `<g transform="translate(${jx},${jy}) scale(${k})">${panel('M -30,0 C -50,-30 -46,-80 -22,-96 L -20,-112 L 20,-112 L 22,-96 C 46,-80 50,-30 30,0 Z', '#5A3E28', 'coins', { line: 3 })}</g>`;
      x.back += sack(-170, -150, 62, 120, '#C8B48A') + jar(-60, -150, 1.1) + sack(40, -150, 58, 110, '#B8A276') + sack(-110, -250, 56, 96, '#D2C098');
      x.back += rope([-232, -260], [120, -250], 380, { w: 4 });
      x.back += panel('M -250,-152 L 180,-152 L 172,-108 L -244,-108 Z', shadeHex(C.body, 0.85), null, { line: 3 }) + panel('M -250,-200 L 180,-200 L 180,-182 L -250,-182 Z', C.rail, null, { line: 2.5, rim: false });
      x.front += shaftPath(C, sh, 18) + lashing(att, -30) + wheelSVG(C, r, x.wheel, 10, true);
      x.front += seat(x, 'driver', x.driver, 210, -164, PERCH({ arms: [24, 40, 60, 30] }), { s: 0.9 });
      x.traceTo = null;
    },
  },
};
export const CARTS = CART_TYPES;   // back-compat
// Team layout: far animals are staggered forward and up, darker, and out of step.
const TEAM_DX = 44, TEAM_DY = -18, PHASE = [0.37, 0.12, 0.58, 0];
const hitchedOf = (n, hitch) => (hitch !== 'pole' || n === 1 ? [n - 1] : n === 2 ? [0, 1] : [1, 2]);
const hitchKey = (hitch) => (hitch === 'tug' ? 'tug' : 'yoke');
const harnessOf = (hitch, hitched) => (!hitched ? 'collar' : hitch === 'neck' ? 'neck' : hitch === 'tug' ? 'tug' : 'yoke');

// Solve the cart from the hitch point P (rig frame): axle x, pitch and wheel angle.
export function cartFrame(P, att, r, axRest) {
  const D = Math.hypot(att[0], att[1]);
  const dy = P[1] + r;
  const ax = P[0] - Math.sqrt(D * D - dy * dy);                     // rigid shafts: |P − axle| = D
  const pitch = deg(Math.atan2(dy, P[0] - ax) - Math.atan2(att[1], att[0]));
  const wheel = deg((ax - axRest) / r);                              // rolling: angle = travel / radius
  return { ax, pitch, wheel, r };
}

// The whole rig. type: a CART_TYPES key or object. coat overrides the team's coats (string or array).
// people: driver (holds the reins), passenger (rides), crew (war chariot warrior).
export function carriage(type, { x = 0, y = 900, s = 0.5, dist = 0, gait = 'walk', liftK = 1, coat = null, horseKind = null, driver = null, passenger = null, crew = null, driverOpts = {}, flip = false, shadow = true, t = 0, wind = 0.3, out = null } = {}) {
  const T = typeof type === 'string' ? CART_TYPES[type] : type;
  const A = ANIMALS[T.animal], K = A.K, n = T.team;
  const coats = [].concat(coat || horseKind || T.coat); while (coats.length < n) coats.push(coats[coats.length - 1]);
  const g0 = gaitOf(A, gait), hitched = hitchedOf(n, T.hitch), key = hitchKey(T.hitch);
  const offs = [...Array(n)].map((_, i) => [(n - 1 - i) * TEAM_DX, (n - 1 - i) * TEAM_DY]);
  // animals: same distance, own phase; harness anchors in the rig frame (scaled by K, offset by depth)
  const team = [...Array(n)].map((_, i) => {
    const g = { ...g0, lift: g0.lift * liftK, offs: g0.duty >= 1 ? g0.offs : Object.fromEntries(Object.entries(g0.offs).map(([k, v]) => [k, v + (n > 1 ? PHASE[i] : 0)])) };
    const F = horseFrame(dist / K, g, A, { k: Math.min(1, liftK), t: t + i * 3.7, wind });
    const h = shadeCoat(coatOf(coats[i]), 1 - 0.1 * (n - 1 - i));
    const r = animalSVG(A, h, F, { harness: harnessOf(T.hitch, hitched.includes(i)) });
    const W = (p) => p && add(mul(p, K), offs[i]);
    const an = Object.fromEntries(Object.entries(r.anchors).map(([k, v]) => [k, Array.isArray(v) ? W(v) : v]));
    return { F, svg: r.svg, an, off: offs[i] };
  });
  const avg = (ps) => [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length];
  const P = avg(hitched.map((i) => team[i].an[key]));
  const Fr = horseFrame(0, A.gaits.stand, A);
  const Prest = avg(hitched.map((i) => add(mul(Fr.B(A[key]), K), offs[i])));
  const att = [T.reach, Prest[1] + T.r];
  const cf = cartFrame(P, att, T.r, Prest[0] - T.reach);
  const toRig = (p) => add(rot(p, cf.pitch), [cf.ax, -T.r]);
  const ctx = { T, C: T.C, r: T.r, att, ext: T.ext || 0, wheel: cf.wheel, t, wind, driver, passenger, crew, ppl: {}, back: '', front: '', pole: '', traceTo: null };
  T.build(ctx);
  const cartG = (inner) => (inner ? `<g transform="translate(${cf.ax},${-T.r}) rotate(${cf.pitch})">${inner}</g>` : '');
  // ground contact shadows
  let ground = contact(cf.ax, T.r * 0.9, 0.3);
  team.forEach((m) => { ground += contact(m.F.B([0, -200])[0] * K + m.off[0], 170 * K, 0.22); });
  // draw order: cart body → far half of the team → pole → near half → near shaft, near wheel, driver
  let animals = '';
  team.forEach((m, i) => {
    if (T.hitch === 'pole' && i === Math.floor(n / 2)) animals += cartG(ctx.pole);
    animals += `<g transform="translate(${m.off[0]},${m.off[1]}) scale(${K})">${m.svg}</g>`;
    if (T.hitch === 'pole' && hitched.length > 1 && i === hitched[1]) { const a = team[hitched[0]].an.yoke, b = team[hitched[1]].an.yoke; animals += strap(add(a, [24, -4]), add(b, [-24, 4]), 12, '#5A3A22') + rivet(P[0], P[1], 7); }   // yoke bar (衡) across the centre horses; the pole is pinned at its middle
  });
  if (T.hitch === 'pole' && n === 1) animals += cartG(ctx.pole);
  // harness links in the rig frame
  let links = '';
  const reins = [], traces = [];
  team.forEach((m, i) => {
    const isH = hitched.includes(i);
    if (T.hitch === 'tug' && isH) {   // shaft runs through the tug loop; trace from breast collar to the shaft tip; breeching to the shaft
      const tipX = toRig([att[0] + ctx.ext, att[1]]), tug = m.an.tug;
      links += strap(m.an.pad, tug, 6) + `<ellipse cx="${tug[0]}" cy="${tug[1]}" rx="15" ry="22" fill="none" stroke="${INK}" stroke-width="10"/><ellipse cx="${tug[0]}" cy="${tug[1]}" rx="15" ry="22" fill="none" stroke="${LEATHER}" stroke-width="5"/>`;
      const br = m.an.breast; links += strap(br, tipX, 6); traces.push({ a: br, b: tipX, L: null });
      const ru = m.an.rump, bd = toRig([att[0] - 380, att[1]]); links += strap(ru, bd, 5);
    } else if ((T.hitch === 'yoke') && isH && ctx.traceTo) {
      const tp = toRig(ctx.traceTo); links += strap(m.an.breast, tp, 6); traces.push({ a: m.an.breast, b: tp });
    } else if (!isH && ctx.traceTo) {   // outer horses of a team pull by traces to the box
      const tp = toRig(ctx.traceTo); links += rope(m.an.breast, tp, dist2(m.an.breast, tp) * 1.01, { w: 5, hi: LEATHER }); traces.push({ a: m.an.breast, b: tp });
    }
  });
  // reins: driver's hands → terret → bit, one pair per animal, with a fixed total length per rein
  const dr = ctx.ppl.driver;
  if (dr) {
    const hands = dr.hands.map(toRig);
    team.forEach((m, i) => {
      const hd = hands[i % 2], ter = m.an.terret;
      const bit = m.an.bit, bit0 = m.an.bit0;
      const w = n > 1 ? 3 : 4;
      if (ter) {
        const d1 = dist2(hd, ter), d2 = dist2(ter, bit), L = (d1 + dist2(ter, bit0)) * 1.04 + 6;
        const slack = L - d1 - d2, L1 = d1 + slack * (d1 / (d1 + d2)), L2 = d2 + slack * (d2 / (d1 + d2));
        links += rope(hd, ter, L1, { w }) + rope(ter, bit, L2, { w });
        reins.push({ a: hd, via: ter, b: bit, L, d: d1 + d2, hand: hd, bitAnchor: bit });
      } else {   // ox: lead rope straight to the nose ring
        const L = dist2(hd, bit0) * 1.06;
        links += rope(hd, bit, L, { w: 4 });
        reins.push({ a: hd, b: bit, L, d: dist2(hd, bit), hand: hd, bitAnchor: bit });
      }
    });
  }
  const rods = ROD(cf.ax - 60, -T.r - 180, cf.ax - 120, 1800);
  const all = ground + cartG(ctx.back) + animals + cartG(ctx.front) + links + rods;
  const tip = toRig(att);
  if (out) {
    const ppl = Object.fromEntries(Object.entries(ctx.ppl).map(([k, v]) => [k, { ...v, hands: v.hands.map(toRig), hip: toRig(v.hip), seat: toRig(v.seat) }]));
    Object.assign(out, { T, K, A, team, hitch: P, tip, cart: cf, att, reins, traces, ppl, horse: team[n - 1].F, yoke: P, anchors: team[n - 1].an });
  }
  return place(x, y, s, flip, shadow ? shadowed(all) : all);
}
