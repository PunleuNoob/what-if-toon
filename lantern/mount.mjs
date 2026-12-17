// Lantern horses, riders and carriages, built to skills/three-kingdoms-shadow/references/motion-physics.md.
//
//   horse(h, {dist, gait, rider, ...})          a carved flat horse on two rods; gait driven by distance
//   carriage(cart, {dist, horse, driver, ...})  horse + shafts + two-wheeled Han carriage as ONE rig
//
// Causality: only the horse is driven (by `dist`). The carriage is never translated on its own: its
// axle position and pitch are solved from the horse's yoke point and the rigid shaft length, and its
// wheel turns by axle travel / radius. Riders and drivers are parented to the saddle / seat, and the
// reins run from a rider's hand to the bit, so nothing can detach.
import { INK, GOLD, rad, panel, rivet, band, footAt, smooth, ROD, shadeHex, puppet } from './lantern.mjs';

const deg = (r) => (r * 180) / Math.PI;
const rot = ([x, y], a, [cx, cy] = [0, 0]) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); const dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; };

// ---------- Horse ----------
// Body frame: ground y = 0, facing +x, same units as a 600-tall puppet. Fetlocks sit 22 above ground.
export const HORSE = {
  fet: 22,
  front: { pivot: [115, -262], up: 122, low: 126, bend: 1 },   // knee (carpus) folds forward
  hind: { pivot: [-128, -272], up: 130, low: 128, bend: -1 },  // hock points back
  withers: [108, -322], saddle: [8, -356], yoke: [104, -352],
  K: 1.45,   // horse units → puppet units: withers at ≈ a puppet's shoulder height
};
// Gait offsets: which part of the cycle each leg is in. Near side = the horse's left (it faces right).
export const HORSE_GAITS = {
  stand: { cycle: 300, duty: 1, lift: 0, offs: { LH: 0, LF: 0, RH: 0, RF: 0 }, nod: 0 },
  walk: { cycle: 300, duty: 0.64, lift: 34, offs: { LH: 0, LF: 0.25, RH: 0.5, RF: 0.75 }, nod: 3 },
  trot: { cycle: 380, duty: 0.52, lift: 52, offs: { LH: 0, RF: 0, RH: 0.5, LF: 0.5 }, nod: 1.5 },
};
export const HORSES = {
  chestnut: { coat: '#8A5A3B', mane: INK, cloth: '#B3261E', trim: GOLD, pattern: 'clouds' },
  dark: { coat: '#2A2420', mane: '#120C06', cloth: '#6F8A5A', trim: GOLD, pattern: 'scales' },
  white: { coat: '#E2D8C4', mane: '#8A7A64', cloth: '#B3261E', trim: GOLD, pattern: 'clouds' },
};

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
function drawLeg(pivot, sol, L1, L2, fill, hoofFill, toe, front) {
  const w1 = front ? 30 : 40;
  const upper = front
    ? `M ${-w1},-24 C ${-w1 - 6},20 ${-14},${L1 * 0.7} -12,${L1} L 12,${L1} C 16,${L1 * 0.6} ${w1 + 6},10 ${w1},-24 Z`
    : `M ${-w1},-30 C ${-w1 - 4},30 -16,${L1 * 0.75} -13,${L1} L 13,${L1} C 22,${L1 * 0.5} ${w1 + 10},0 ${w1},-30 Z`;
  const lower = `M -11,0 L 11,0 L 9,${L2 - 6} C 12,${L2} 10,${L2 + 4} 0,${L2 + 4} C -10,${L2 + 4} -12,${L2} -9,${L2 - 6} Z`;
  const hoof = `M -13,-4 L 13,-4 L 19,${HORSE.fet} L -16,${HORSE.fet} Z`;
  return `<g transform="translate(${pivot[0]},${pivot[1]}) rotate(${-sol.aT})">${panel(upper, fill, null, { line: 3 })}</g>` +
    `<g transform="translate(${sol.knee[0]},${sol.knee[1]}) rotate(${-sol.aS})">${panel(lower, fill, null, { line: 3 })}</g>` +
    `<g transform="translate(${sol.ank[0]},${sol.ank[1]}) rotate(${-toe})">${panel(hoof, hoofFill, null, { line: 2.5, rim: false })}</g>` +
    rivet(sol.knee[0], sol.knee[1], 4);
}

// Solve one frame of the horse at body distance `dist` (rig-local units). Pure geometry, no SVG.
const LEGKEYS = ['LF', 'RF', 'LH', 'RH'];
function legTargets(dist, g) {
  const G = { stride: g.cycle / 2, duty: g.duty, lift: g.lift }, legs = {};
  for (const k of LEGKEYS) {
    const L = k[1] === 'F' ? HORSE.front : HORSE.hind;
    const f = g.duty >= 1 ? { x: 0, lift: 0, stance: true, toe: 0 } : footAt(dist, g.offs[k], G);
    legs[k] = { ...f, L, hx: L.pivot[0] + f.x + dist };            // hoof world x
  }
  return legs;
}
// Highest shoulder/hip each leg pair allows: stance legs exactly, swing legs with their lift as headroom.
function rawHeights(dist, g) {
  const legs = legTargets(dist, g);
  const h = (keys, L) => {
    let v = -L.pivot[1] - HORSE.fet; const R = L.up + L.low - 2;
    for (const k of keys) v = Math.min(v, legs[k].lift + Math.sqrt(Math.max(0, R * R - legs[k].x * legs[k].x)));
    return v;
  };
  return [h(['LF', 'RF'], HORSE.front), h(['LH', 'RH'], HORSE.hind)];
}
// Smoothed height = average over a window of local minima. Never above the raw limit at `dist`
// (so every hoof still reaches its target), but free of the kinks that read as a jolt.
function heights(dist, g) {
  const w = 0.1 * g.cycle, n = 6, out = [0, 0];
  for (let i = -n; i <= n; i++) {
    const m = [Infinity, Infinity];
    for (let j = -n; j <= n; j++) { const r = rawHeights(dist + ((i + j) / n) * w, g); m[0] = Math.min(m[0], r[0]); m[1] = Math.min(m[1], r[1]); }
    out[0] += m[0] / (2 * n + 1); out[1] += m[1] / (2 * n + 1);
  }
  return out;
}

// Solve one frame of the horse at body distance `dist` (horse units). Pure geometry, no SVG.
export function horseFrame(dist, gait = 'walk') {
  const g = typeof gait === 'string' ? HORSE_GAITS[gait] : gait;
  const legs = legTargets(dist, g);
  const [hF, hH] = g.duty >= 1 ? rawHeights(dist, g) : heights(dist, g);
  const dyF = (-HORSE.fet - hF) - HORSE.front.pivot[1], dyH = (-HORSE.fet - hH) - HORSE.hind.pivot[1];
  const span = HORSE.front.pivot[0] - HORSE.hind.pivot[0];
  const pitch = deg(Math.atan2(dyF - dyH, span));
  // body transform: rotate(pitch) about the hip pivot, then lift by dyH, then move to dist
  const B = (p) => { const r = rot(p, pitch, HORSE.hind.pivot); return [r[0] + dist, r[1] + dyH]; };
  const ph = (2 * Math.PI * dist) / g.cycle;
  const nod = g.nod * Math.sin(2 * ph);
  return { g, legs, pitch, dyH, B, nod, tail: 5 * Math.sin(ph + 1) };
}

// Draw the horse. Returns { svg, anchors } with anchors in rig-local coords (bit, saddle, yoke...).
function horseSVG(h, F, { rider = null, riderPose = null, riderOpts = {}, yokeOn = false } = {}) {
  const { B, pitch, dyH, nod, legs } = F;
  const far = shadeHex(h.coat, 0.7), hoofC = '#1A120A';
  const draw = (k, fill) => {
    const L = legs[k].L, piv = B(L.pivot), ank = [legs[k].hx, -HORSE.fet - legs[k].lift];
    const sol = legIK(piv, ank, L.up, L.low, L.bend);
    legs[k].sol = sol;
    return drawLeg(piv, sol, L.up, L.low, fill, hoofC, legs[k].toe ?? 0, L === HORSE.front);
  };
  let g = draw('RH', far) + draw('RF', far);
  // body group (pitch + bob); everything parented here moves with the horse
  const W = HORSE.withers;
  let body = '';
  body += `<g transform="rotate(${F.tail},-182,-300)">${panel('M -182,-306 C -222,-292 -246,-230 -244,-140 C -236,-120 -214,-124 -206,-142 C -210,-206 -196,-262 -170,-288 Z', h.mane, null, { line: 3 })}` +
    [0, 1, 2, 3].map((i) => `<path d="M ${-196 - i * 9},${-280 + i * 6} C ${-222 - i * 6},${-230} ${-226 - i * 4},${-190} ${-222 - i * 3},${-140 + i * 4}" fill="none" stroke="${INK}" stroke-width="3" opacity=".7"/>`).join('') + `</g>`;
  body += panel('M -180,-300 C -194,-346 -126,-362 -40,-352 L 92,-348 C 152,-352 178,-320 172,-274 C 166,-224 120,-204 60,-208 L -92,-210 C -152,-212 -188,-242 -180,-300 Z', h.coat, h.pattern);
  // neck + head nod about the withers
  const neck = 'M 70,-344 C 104,-424 146,-474 196,-496 L 236,-474 C 214,-430 192,-366 176,-286 Z';
  const headP = 'M 190,-506 C 222,-512 250,-486 292,-432 C 308,-412 304,-390 286,-386 C 262,-384 240,-398 222,-418 C 208,-438 192,-462 190,-506 Z';
  let nk = panel(neck, h.coat, h.pattern) + panel(headP, h.coat, null);
  nk += `<path d="M 200,-504 L 210,-538 L 222,-498 Z" fill="${h.coat}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  nk += [...Array(9)].map((_, i) => { const t = i / 8, x = 78 + t * 120, y = -350 - t * 150; return `<path d="M ${x},${y} C ${x - 22},${y + 6} ${x - 34},${y + 26} ${x - 30},${y + 44}" fill="none" stroke="${h.mane}" stroke-width="7" stroke-linecap="round"/>`; }).join('');
  nk += `<circle cx="232" cy="-468" r="6" fill="${INK}"/><circle cx="234" cy="-470" r="2" fill="#F2E19F"/><path d="M 284,-404 q 6,-4 10,2" fill="none" stroke="${INK}" stroke-width="3"/>`;
  nk += `<path d="M 196,-496 L 282,-398 M 214,-424 L 252,-470" stroke="${h.trim}" stroke-width="4" fill="none"/>` + rivet(278, -398, 4);
  body += `<g transform="rotate(${nod},${W[0]},${W[1]})">${nk}</g>`;
  // saddle cloth and saddle
  body += panel('M -64,-352 L 76,-348 L 84,-262 L -72,-266 Z', h.cloth, 'fret', { line: 3 }) + band(-70, -282, 82, -278, 16, h.trim, 'zigzag');
  body += panel('M -40,-362 C -30,-372 40,-372 54,-360 L 60,-346 L -46,-348 Z', INK, null, { line: 2.5 });
  body += band(150, -300, 176, -262, 18, h.trim, 'coins');                  // breast strap
  if (yokeOn) {                                                              // carriage yoke (轭) on the withers
    const [yx, yy] = HORSE.yoke;
    body += panel(`M ${yx - 34},${yy + 34} C ${yx - 30},${yy - 18} ${yx + 30},${yy - 18} ${yx + 34},${yy + 34} L ${yx + 22},${yy + 36} C ${yx + 18},${yy} ${yx - 18},${yy} ${yx - 22},${yy + 36} Z`, '#5A3A22', null, { line: 3 }) + rivet(yx, yy, 6);
  }
  body += rivet(HORSE.front.pivot[0], HORSE.front.pivot[1], 6) + rivet(HORSE.hind.pivot[0], HORSE.hind.pivot[1], 6);
  // rider parented to the saddle (inside the body frame)
  let rid = '', out = {};
  if (rider) {
    const S = HORSE.saddle;
    rid = puppet(rider, { x: S[0] - 4, y: S[1] + 250 / HORSE.K, s: 1 / HORSE.K, pose: riderPose || RIDE, shadow: false, rods: true, out, ...riderOpts });
    const bit = rot([278, -398], nod, W);
    const hold = riderOpts.hold === undefined ? rider.weapon : riderOpts.hold;
    const hands = hold ? [out.farHand] : [out.farHand, out.nearHand];
    rid += hands.map((hd) => `<path d="M ${hd[0]},${hd[1]} Q ${(hd[0] + bit[0]) / 2},${(hd[1] + bit[1]) / 2 + 28} ${bit[0]},${bit[1]}" fill="none" stroke="${INK}" stroke-width="3"/>`).join('');
  }
  const bodyG = `<g transform="translate(${F.B([0, 0])[0] - rot([0, 0], pitch, HORSE.hind.pivot)[0]},${dyH}) rotate(${pitch},${HORSE.hind.pivot[0]},${HORSE.hind.pivot[1]})">${body}${rid}</g>`;
  g += bodyG + draw('LH', h.coat) + draw('LF', h.coat);
  // two control rods from the belly
  const r1 = B([70, -214]), r2 = B([-96, -214]);
  g += ROD(r1[0], r1[1], r1[0] + 40, 1400) + ROD(r2[0], r2[1], r2[0] - 30, 1400);
  const bitW = B(rot([278, -398], nod, W));
  return { svg: g, anchors: { bit: bitW, saddle: B(HORSE.saddle), yoke: B(HORSE.yoke), pitch } };
}

// Riding pose for a puppet seated on the saddle: thighs forward, shins down to the stirrups, hands on reins.
export const RIDE = { head: 0, lean: 2, legs: [0, 0], seated: false, arms: [34, 52, 40, 46], feet: [[34, -70], [48, -70]], toe: [6, 6], bob: 0 };

const place = (x, y, s, flip, inner) => `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">${inner}</g>`;
const shadowed = (inner) => `<g transform="translate(9,6)" opacity=".2" filter="url(#blur6)"><g style="filter:brightness(0)">${inner}</g></g>${inner}`;

// A horse, optionally ridden. dist is in rig-local units; stage x of the horse = x + s * dist.
export function horse(h, { x = 0, y = 900, s = 0.6, dist = 0, gait = 'walk', flip = false, rider = null, riderPose = null, riderOpts = {}, shadow = true, out = null } = {}) {
  const H = typeof h === 'string' ? HORSES[h] : h;
  const K = HORSE.K, F = horseFrame(dist / K, gait);
  const r = horseSVG(H, F, { rider, riderPose, riderOpts });
  if (out) Object.assign(out, { frame: F, anchors: r.anchors, K });
  return place(x, y, s * K, flip, shadow ? shadowed(r.svg) : r.svg);
}

// ---------- Carriage (two-shaft Han carriage with umbrella canopy) ----------
// Cart frame: axle centre at (0, -r); the shafts' tip T0 rests on the horse's yoke.
export const CART = { r: 190, spokes: 20, tip: [720, HORSE.yoke[1] * HORSE.K + 190] };   // shaft tip relative to the axle, horse at rest        // tip relative to axle when the horse stands at rest
export const CARTS = {
  official: { body: '#5A3A22', rail: GOLD, canopy: '#2F3E5C', pattern: 'lattice', wheel: '#3A2614' },
  red: { body: '#7A2E1E', rail: GOLD, canopy: '#B3261E', pattern: 'lattice', wheel: '#3A2614' },
};
function wheelSVG(c, r, ang) {
  let s = `<g transform="rotate(${ang})">`;
  for (let i = 0; i < CART.spokes; i++) { const a = (i * 360) / CART.spokes; s += `<line x1="0" y1="0" x2="${(r - 10) * Math.cos(rad(a))}" y2="${(r - 10) * Math.sin(rad(a))}" stroke="${c.wheel}" stroke-width="6"/>`; }
  s += `<circle r="${r - 8}" fill="none" stroke="${c.wheel}" stroke-width="16"/><circle r="${r}" fill="none" stroke="${INK}" stroke-width="3"/><circle r="${r - 16}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  s += `<circle r="${r - 8}" fill="none" stroke="${c.rail}" stroke-width="2" stroke-dasharray="2 14" opacity=".8"/>`; // rim studs show the turn
  s += `<circle r="24" fill="${c.wheel}" stroke="${INK}" stroke-width="3"/>${rivet(0, 0, 7)}</g>`;
  return s;
}
// Solve the cart from the yoke point (rig-local): returns axle x, pitch and wheel angle.
export function cartFrame(yoke, theta0 = 0, x0 = null) {
  const { r, tip } = CART;
  const D = Math.hypot(tip[0], tip[1]);
  const dy = yoke[1] - -r;
  const ax = yoke[0] - Math.sqrt(D * D - dy * dy);                    // rigid shaft: |yoke - axle| = D
  const pitch = deg(Math.atan2(dy, yoke[0] - ax) - Math.atan2(tip[1], tip[0]));
  const wheel = deg(theta0 + (ax - (x0 ?? ax)) / r);                   // rolling: angle = travel / radius
  return { ax, pitch, wheel };
}
export function carriage(cart, { x = 0, y = 900, s = 0.5, dist = 0, gait = 'walk', horseKind = 'dark', driver = null, driverOpts = {}, flip = false, shadow = true, out = null } = {}) {
  const C = typeof cart === 'string' ? CARTS[cart] : cart;
  const H = typeof horseKind === 'string' ? HORSES[horseKind] : horseKind;
  const K = HORSE.K, F = horseFrame(dist / K, gait);
  const hs = horseSVG(H, F, { yokeOn: true });
  const sc = (p) => [p[0] * K, p[1] * K];
  hs.anchors = { bit: sc(hs.anchors.bit), yoke: sc(hs.anchors.yoke), saddle: sc(hs.anchors.saddle), pitch: hs.anchors.pitch };
  const yoke = hs.anchors.yoke;
  const rest = cartFrame(sc(horseFrame(0, 'stand').B(HORSE.yoke)));   // axle x where the rig starts
  const cf = cartFrame(yoke, 0, rest.ax);
  const { r, tip } = CART;
  // cart group: translate to the axle, rotate by pitch
  let c = '';
  // far wheel peeks behind, slightly offset and darker
  const far = `<g transform="translate(-14,-6)" opacity=".85">${wheelSVG({ ...C, wheel: shadeHex(C.wheel, 0.7) }, r, cf.wheel)}</g>`;
  c += far;
  const shaft = `M 100,-150 C ${tip[0] * 0.5},-150 ${tip[0] * 0.8},${tip[1] + 40} ${tip[0]},${tip[1]}`;   // Han shafts curve up to the yoke
  c += `<path d="${shaft}" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="${shaft}" fill="none" stroke="${shadeHex(C.body, 1.25)}" stroke-width="9" stroke-linecap="round"/>`;
  c += `<line x1="-30" y1="-300" x2="-30" y2="-660" stroke="${INK}" stroke-width="10"/><line x1="-30" y1="-300" x2="-30" y2="-660" stroke="${C.rail}" stroke-width="4"/>`;
  c += panel('M -210,-636 C -130,-712 90,-712 170,-636 L 146,-626 C 70,-672 -110,-672 -186,-626 Z', C.canopy, 'clouds');
  // driver seated in the box, parented to the cart; reins to the bit (bit is in rig coords → cart frame)
  let drv = '', reins = '';
  if (driver) {
    const o = {};
    drv = puppet(driver, { x: -40, y: 20, s: 1,   // hip (-250) on the seat at y -230 in the cart frame
      pose: { ...RIDE, feet: [[70, -130], [84, -130]], arms: [36, 50, 44, 46] }, shadow: false, rods: true, out: o, hold: null, ...driverOpts });
    const toCart = (p) => rot([p[0] - cf.ax, p[1] + r], -cf.pitch);  // rig → cart frame (axle origin)
    const bit = toCart(hs.anchors.bit);
    reins = [o.farHand, o.nearHand].map((hd) => `<path d="M ${hd[0]},${hd[1]} Q ${(hd[0] + bit[0]) / 2},${(hd[1] + bit[1]) / 2 + 40} ${bit[0]},${bit[1]}" fill="none" stroke="${INK}" stroke-width="3"/>`).join('');
  }
  c += drv;
  c += panel('M -170,-300 L 130,-300 L 122,-120 L -162,-120 Z', C.body, C.pattern);   // box side covers the driver's legs
  c += band(-172, -316, 132, -316, 22, C.rail, 'fret') + band(-162, -140, 122, -140, 20, C.rail, 'zigzag');
  c += wheelSVG(C, r, cf.wheel);
  const cartG = `<g transform="translate(${cf.ax},${-r}) rotate(${cf.pitch})">${c}</g>`;
  // draw order: cart behind the horse's far legs? The shafts pass the horse's near side, so: horse, then cart shafts on top.
  const rods = ROD(cf.ax - 60, -r - 180, cf.ax - 120, 1800);
  const reinsG = reins ? `<g transform="translate(${cf.ax},${-r}) rotate(${cf.pitch})">${reins}</g>` : '';
  const all = `<g transform="scale(${K})">${hs.svg}</g>` + cartG + reinsG + rods;
  const tipW = (() => { const p = rot(tip, cf.pitch); return [p[0] + cf.ax, p[1] - r]; })();
  if (out) Object.assign(out, { horse: F, cart: cf, yoke, tip: tipW, anchors: hs.anchors });
  return place(x, y, s, flip, shadow ? shadowed(all) : all);
}
