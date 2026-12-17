// Lantern trees: carved set pieces for the stage library.
//
//   blossomTree(x, y, s, flip, seed, { form, bloom })   peach (桃): form round|tall|wide|young,
//                                                        bloom bud|full|fall|bare
//   willowTree(x, y, s, flip, seed, { t, wind })        willow (柳): rivers, roads, partings; strands sway with t
//   pineTree(x, y, s, flip, seed, { t })                pine (松): mountains, hermits, endurance
//   bamboo(x, y, s, flip, seed, { t, stalks })          bamboo (竹): camps, studies, groves
//
// All are flat carved pieces: ink silhouettes, cut-out holes that show the lamp, no rods (set pieces
// stand on the stage strip). Feet at (0,0); every variant is deterministic for its seed.
import { INK, GOLD, rad, panel, id } from './lantern.mjs';

export const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const f1 = (v) => v.toFixed(1);
const place = (x, y, s, flip, t) => `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">${t}</g>`;
const BARK = '#5E3E26';

// ---------- shared carving helpers ----------
export const PINKS = ['#F7D9DC', '#F0BDC6', '#E8A3B3', '#F4CCD2'];
export function blossom(x, y, r = 12, k = 0, rot = 0) {
  const fill = PINKS[k % PINKS.length];
  let p = `<g transform="translate(${f1(x)},${f1(y)}) rotate(${rot.toFixed(0)})">`;
  for (let i = 0; i < 5; i++) p += `<ellipse cx="0" cy="${f1(-r * 0.56)}" rx="${f1(r * 0.42)}" ry="${f1(r * 0.5)}" transform="rotate(${i * 72})" fill="${fill}" stroke="${INK}" stroke-width="1.1"/>`;
  p += `<circle r="${f1(r * 0.3)}" fill="#B5485E"/>`;
  if (r > 9) for (let i = 0; i < 5; i++) { const a = rad(i * 72 + 36); p += `<circle cx="${f1(Math.sin(a) * r * 0.42)}" cy="${f1(-Math.cos(a) * r * 0.42)}" r="${f1(r * 0.09)}" fill="${GOLD}"/>`; }
  return p + `</g>`;
}
const bud = (x, y, r, rot) => `<g transform="translate(${f1(x)},${f1(y)}) rotate(${rot.toFixed(0)})"><ellipse rx="${f1(r * 0.55)}" ry="${f1(r * 0.8)}" fill="#D0607A" stroke="${INK}" stroke-width="1.1"/><path d="M ${f1(-r * 0.4)},${f1(r * 0.5)} Q 0,${f1(r * 1.1)} ${f1(r * 0.4)},${f1(r * 0.5)}" fill="#6F8A5A" stroke="${INK}" stroke-width="1"/></g>`;
const petal = (x, y, k, rot) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="7" ry="3.5" fill="${PINKS[k % 4]}" stroke="${INK}" stroke-width="1" transform="rotate(${rot.toFixed(0)},${f1(x)},${f1(y)})"/>`;

// A mass of overlapping round clusters cut as ONE piece: ink only on the outer silhouette,
// cut-out holes inside that show the lamp (not ink) through them. cs: [x, y, r] or [x, y, rx, ry].
export function clusterMass(cs, fill, pat, line = 6) {
  const sh = (c, dr, f) => c.length > 3 ? `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(c[2] + dr)}" ry="${f1(c[3] + dr)}" fill="${f}"/>` : `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(c[2] + dr)}" fill="${f}"/>`;
  const all = (dr, f) => cs.map((c) => sh(c, dr, f)).join('');
  const mo = id('m'), mf = id('m');
  return `<mask id="${mo}" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="6000" height="6000">${all(line, '#fff')}${all(0, '#000')}</mask>` +
    `<mask id="${mf}" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="6000" height="6000">${all(0, '#fff')}${pat ? all(-10, `url(#m-${pat})`) : ''}</mask>` +
    `<g mask="url(#${mf})">${all(0, fill)}${all(0, 'url(#dye)')}</g>` +
    `<g mask="url(#${mo})"><rect x="-3000" y="-3000" width="6000" height="6000" fill="${INK}"/></g>`;
}
// Tapered, slightly bent limb between two points.
function limbPath(x0, y0, ang, len, w, w1, bend) {
  const a = rad(ang), x1 = x0 + Math.sin(a) * len, y1 = y0 - Math.cos(a) * len;
  const mx = (x0 + x1) / 2 + Math.cos(a) * bend, my = (y0 + y1) / 2 + Math.sin(a) * bend, nx = Math.cos(a), ny = Math.sin(a);
  return { d: `M ${f1(x0 - nx * w / 2)},${f1(y0 - ny * w / 2)} Q ${f1(mx - nx * (w + w1) / 4)},${f1(my - ny * (w + w1) / 4)} ${f1(x1 - nx * w1 / 2)},${f1(y1 - ny * w1 / 2)} L ${f1(x1 + nx * w1 / 2)},${f1(y1 + ny * w1 / 2)} Q ${f1(mx + nx * (w + w1) / 4)},${f1(my + ny * (w + w1) / 4)} ${f1(x0 + nx * w / 2)},${f1(y0 + ny * w / 2)} Z`, x1, y1 };
}
const limbSVG = (d, fill = BARK, line = 3) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/>`;
// Trunk with root flare; `lean` shifts the top, `gnarl` adds a carved twist.
function trunk(h, w, lean = 0, gnarl = 0) {
  const W = 26 * w, T = -h;
  return `M ${-44 * w},0 C ${-28 * w},-8 ${-W + gnarl},${-h * 0.2} ${-W},${-h * 0.36} C ${-W - gnarl},${-h * 0.62} ${-W * 0.8 + lean},${-h * 0.82} ${-W + lean},${T} L ${W + lean},${T} C ${W * 0.8 + lean},${-h * 0.8} ${W + gnarl},${-h * 0.6} ${W - 2},${-h * 0.36} C ${W - gnarl},${-h * 0.18} ${32 * w},-8 ${50 * w},0 Z`;
}
const barkGrain = (h, w) => [[-8, 0.12, -12, 0.9], [10, 0.08, 6, 0.66], [-16, 0.4, -20, 0.78]].map(([a, b, c, d]) => `<path d="M ${a * w},${-b * h} C ${(a - 4) * w},${-(b + d) * h / 2} ${(c + 4) * w},${-(b + d) * h / 2} ${c * w},${-d * h}" fill="none" stroke="${INK}" stroke-width="2.5" opacity=".55"/>`).join('');

// ---------- Peach (桃) ----------
export const TREE_FORMS = {
  round: { trunkH: 222, trunkW: 1, spread: 1, len: 1, depth: 3, bend: 28 },          // the oath trees
  tall: { trunkH: 300, trunkW: 0.9, spread: 0.55, len: 1.12, depth: 3, bend: 20 },     // narrow, upright
  wide: { trunkH: 165, trunkW: 1.4, spread: 1.5, len: 1.14, depth: 3, bend: 48, gnarl: 10 }, // old and spreading
  young: { trunkH: 160, trunkW: 0.55, spread: 0.9, len: 0.72, depth: 2, bend: 16 },    // sapling
};
export const BLOOM = {
  bud: { back: 0, front: 0.5, blossoms: 0.3, buds: 3, fallen: 0, air: 0 },       // early spring, omens of hope
  full: { back: 1, front: 1, blossoms: 1, buds: 0.3, fallen: 10, air: 0 },       // the oath
  fall: { back: 0.72, front: 0.62, blossoms: 0.5, buds: 0, fallen: 46, air: 22 }, // petals falling: partings, deaths
  bare: { back: 0, front: 0, blossoms: 0, buds: 0, fallen: 0, air: 0, twigs: 1 },  // winter, omen
};
export function blossomTree(x, y, s = 1, flip = false, seed = 7, { form = 'round', bloom = 'full' } = {}) {
  const F = TREE_FORMS[form], B = BLOOM[bloom], R = rng(seed), limbs = [], tips = [], joints = [];
  const depth0 = F.depth + (B.twigs || 0);
  const grow = (x0, y0, ang, len, w, depth) => {
    const w1 = w * (depth === 0 && B.twigs ? 0.45 : 0.64);
    const L = limbPath(x0, y0, ang, len, w, w1, (R() - 0.5) * F.bend);
    limbs.push({ d: L.d, depth });
    if (depth === 0) { tips.push([L.x1, L.y1]); return; }
    if (depth <= 2) joints.push([L.x1, L.y1]);
    const n = depth === depth0 ? 3 : 2;
    for (let k = 0; k < n; k++) grow(L.x1, L.y1, ang * 0.85 + (k - (n - 1) / 2) * (26 + R() * 12) * Math.min(1.3, F.spread) + (R() - 0.5) * 8, len * (0.68 + R() * 0.1), w1, depth - 1);
  };
  const h = F.trunkH, w = F.trunkW;
  for (const [dx, a, l, lw] of [[-12, -42, 150, 34], [2, -4, 168, 36], [14, 38, 146, 32]]) grow(dx * w, -h + 10, a * F.spread, l * F.len, lw * w, depth0);
  const back = [], front = [];
  for (const [px, py] of tips) {
    if (B.back) back.push([px + (R() - 0.5) * 20, py + (R() - 0.5) * 20, (62 + R() * 22) * B.back * (form === 'young' ? 0.8 : 1)]);
    if (B.front) front.push([px + (R() - 0.5) * 30, py - 16 - R() * 14, (40 + R() * 18) * B.front * (form === 'young' ? 0.8 : 1)]);
  }
  if (B.back) for (const [px, py] of joints) back.push([px, py - 10, (52 + R() * 16) * B.back]);
  let t = back.length ? clusterMass(back, '#DE97A8', 'dots') : '';
  t += panel(trunk(h, w, 0, F.gnarl || 0), BARK, null, { line: 4 }) + barkGrain(h, w);
  for (const l of limbs.sort((a, b) => b.depth - a.depth)) t += limbSVG(l.d, BARK, l.depth === 0 && B.twigs ? 2 : 3);
  if (front.length) t += clusterMass(front, '#F1C3CC', 'clouds', 5);
  const bl = [];
  const masses = [...back, ...front];
  for (const [cx, cy, r] of masses) for (let i = 0; i < Math.round(4 * B.blossoms / Math.max(B.back, B.front, 0.5)); i++) { const a = -Math.PI / 2 + (R() - 0.5) * Math.PI * 1.7, d = r * (0.35 + R() * 0.6); bl.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
  if (!masses.length && B.blossoms) for (const [px, py] of tips) bl.push([px, py]);
  bl.sort((a, b) => a[1] - b[1]);
  for (const [bx, by] of bl) t += blossom(bx, by, 11 + R() * 7, Math.floor(R() * 4), R() * 72);
  for (const [px, py] of tips) for (let i = 0; i < Math.round(B.buds); i++) if (R() < B.buds / Math.ceil(B.buds)) t += bud(px + (R() - 0.5) * 50, py + (R() - 0.5) * 40, 6 + R() * 3, R() * 80 - 40);
  const span = Math.max(220, ...tips.map((p) => Math.abs(p[0]))) * 1.1;
  for (let i = 0; i < B.fallen; i++) t += petal((R() - 0.5) * span * 2, -3 - R() * 3, i, R() * 60 - 30);
  for (let i = 0; i < B.air; i++) t += petal((R() - 0.5) * span * 2.2, -20 - R() * (h + 200), i, R() * 360);
  return place(x, y, s, flip, t);
}

// ---------- Willow (柳) ----------
// Short leaning trunk, arching limbs, long hanging strands of narrow leaves. `t` (seconds) sways the
// strands with `wind` (0 calm … 1 gusty); the root of every strand stays on its limb.
export function willowTree(x, y, s = 1, flip = false, seed = 3, { t = 0, wind = 0.35 } = {}) {
  const R = rng(seed);
  const h = 240, lean = 26, top = [lean, -h + 8];
  const trunkD = panel(trunk(h, 1.1, lean, 8), '#4E3A26', null, { line: 4 }) + barkGrain(h, 1.1);
  // arching limbs: rise up and out, then bow over (quadratic with a high control point)
  const arches = [];
  for (const [ang, reach, rise] of [[-1, 330, 190], [-1, 210, 230], [-0.2, 90, 260], [1, 200, 240], [1, 320, 180], [0.4, 140, 280]]) {
    const ex = top[0] + ang * reach * (0.9 + R() * 0.2), ey = top[1] - rise * 0.25 + R() * 30;
    const cx = top[0] + ang * reach * 0.45, cy = top[1] - rise;
    arches.push([top, [cx, cy], [ex, ey]]);
  }
  const qp = ([p0, c, p1], u) => [(1 - u) ** 2 * p0[0] + 2 * u * (1 - u) * c[0] + u * u * p1[0], (1 - u) ** 2 * p0[1] + 2 * u * (1 - u) * c[1] + u * u * p1[1]];
  let limbs = '', crown = [], strands = '';
  for (const A of arches) {
    const [p0, c, p1] = A;
    limbs += `<path d="M ${f1(p0[0])},${f1(p0[1])} Q ${f1(c[0])},${f1(c[1])} ${f1(p1[0])},${f1(p1[1])}" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M ${f1(p0[0])},${f1(p0[1])} Q ${f1(c[0])},${f1(c[1])} ${f1(p1[0])},${f1(p1[1])}" fill="none" stroke="#4E3A26" stroke-width="9" stroke-linecap="round"/>`;
    for (let k = 0; k < 5; k++) { const [px, py] = qp(A, 0.3 + k * 0.17); crown.push([px, py - 6, 26 + R() * 10]); }
  }
  // dense strands hanging from the arches, longest near the arch tips
  for (const A of arches) for (let k = 0; k < 12; k++) {
    const u = 0.28 + (k / 11) * 0.72, [ax, ay] = qp(A, u);
    const len = (-ay - 30) * (0.55 + 0.45 * u) * (0.8 + R() * 0.25), ph = R() * 6.28;
    const sway = wind * (14 + R() * 12) * Math.sin(t * 1.6 + ph) + wind * 16 * (len / 400);
    const ex = ax + sway + (R() - 0.5) * 10, ey = ay + len, cx = ax + sway * 0.25, cy = ay + len * 0.5;
    strands += `<path d="M ${f1(ax)},${f1(ay)} Q ${f1(cx)},${f1(cy)} ${f1(ex)},${f1(ey)}" fill="none" stroke="#3E5A2E" stroke-width="1.8"/>`;
    const n = Math.floor(len / 13);
    for (let i = 1; i <= n; i++) {
      const v = i / n, px = (1 - v) ** 2 * ax + 2 * v * (1 - v) * cx + v * v * ex, py = (1 - v) ** 2 * ay + 2 * v * (1 - v) * cy + v * v * ey;
      const side = i % 2 ? 1 : -1;
      strands += `<ellipse cx="${f1(px + side * 4)}" cy="${f1(py)}" rx="2.6" ry="${f1(8 - v * 3)}" transform="rotate(${side * 30},${f1(px + side * 4)},${f1(py)})" fill="${(i + k) % 3 ? '#9DB873' : '#7E9A5A'}" stroke="${INK}" stroke-width=".8"/>`;
    }
  }
  return place(x, y, s, flip, trunkD + limbs + clusterMass(crown, '#8FA866', 'clouds', 4) + strands);
}

// ---------- Pine (松) ----------
// Gnarled S-trunk, near-horizontal limbs and flat tiered needle pads carved with fan-shaped needles.
export function pineTree(x, y, s = 1, flip = false, seed = 5, { t = 0 } = {}) {
  const R = rng(seed), h = 520;
  const tr = `M -40,0 C -20,-10 -30,-80 -10,-160 C 8,-230 -50,-300 -30,-380 C -16,-440 10,-480 4,-${h} L 30,-${h} C 36,-470 12,-430 0,-380 C -14,-310 42,-240 22,-160 C 6,-90 22,-14 48,0 Z`;
  let g = '', pads = [];
  const limbs = [];
  for (const [yy, side, l] of [[-200, -1, 210], [-280, 1, 230], [-360, -1, 190], [-430, 1, 170], [-500, -1, 120], [-520, 1, 90]]) {
    const ang = side * (78 - R() * 14), x0 = yy < -380 ? 16 : (yy < -300 ? -16 : 4);
    const L = limbPath(x0, yy, ang, l, 18, 8, (R() - 0.3) * 30);
    limbs.push(L.d);
    pads.push([L.x1 + side * 10, L.y1 - 18, 70 + l * 0.25, 30 + R() * 8]);
    pads.push([(x0 + L.x1) / 2 + side * 6, (yy + L.y1) / 2 - 24, 52 + l * 0.12, 24 + R() * 6]);
  }
  pads.push([16, -h - 26, 90, 36]);
  g += panel(tr, '#4A3424', null, { line: 4 }) + barkGrain(h, 1);
  g += [-120, -260, -330].map((yy) => `<path d="M -18,${yy} q 14,-8 26,0 q -10,10 -26,0 Z" fill="none" stroke="${INK}" stroke-width="2.2" opacity=".6"/>`).join(''); // knots
  g += limbs.map((d) => limbSVG(d, '#4A3424')).join('');
  // pads: one carved mass per tier (dark), then fan needles in a lighter green
  pads.sort((a, b) => a[1] - b[1]);
  g += clusterMass(pads.map(([px, py, rx, ry]) => [px, py + Math.sin(t * 0.8 + px) * 1.5, rx, ry]), '#3F5E3A', 'scales', 5);
  for (const [px, py, rx, ry] of pads) {
    for (let k = 0; k < Math.round(rx / 9); k++) {
      const cx = px - rx * 0.8 + (k / Math.max(1, Math.round(rx / 9) - 1)) * rx * 1.6, cy = py + ry * 0.35;
      for (let j = -3; j <= 3; j++) { const a = rad(j * 16); st(cx, cy, a, ry * 0.95); }
    }
  }
  function st(cx, cy, a, L) { g += `<line x1="${f1(cx)}" y1="${f1(cy)}" x2="${f1(cx + Math.sin(a) * L)}" y2="${f1(cy - Math.cos(a) * L)}" stroke="#7E9A62" stroke-width="2" stroke-linecap="round" opacity=".85"/>`; }
  return place(x, y, s, flip, g);
}

// ---------- Bamboo (竹) ----------
export function bamboo(x, y, s = 1, flip = false, seed = 2, { t = 0, stalks = 6 } = {}) {
  const R = rng(seed);
  let culms = '', leaves = '';
  for (let i = 0; i < stalks; i++) {
    const bx = (i - (stalks - 1) / 2) * 46 + (R() - 0.5) * 20, H = 460 + R() * 260, lean = (R() - 0.5) * 70 + Math.sin(t * 0.9 + i) * 4;
    const w = 16 + R() * 6, segs = Math.round(H / 70);
    const col = i % 2 ? '#7E9A4E' : '#6F8A44';
    for (let k = 0; k < segs; k++) {
      const u0 = k / segs, u1 = (k + 1) / segs;
      const x0 = bx + lean * u0 * u0, x1 = bx + lean * u1 * u1, y0 = -H * u0, y1 = -H * u1 + 3;
      const ww = w * (1 - u0 * 0.35), ww1 = w * (1 - u1 * 0.35);
      culms += `<path d="M ${f1(x0 - ww / 2)},${f1(y0)} L ${f1(x1 - ww1 / 2)},${f1(y1)} L ${f1(x1 + ww1 / 2)},${f1(y1)} L ${f1(x0 + ww / 2)},${f1(y0)} Z" fill="${col}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
      culms += `<path d="M ${f1(x1 - ww1 / 2 - 3)},${f1(y1)} L ${f1(x1 + ww1 / 2 + 3)},${f1(y1)}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M ${f1(x0 - ww * 0.15)},${f1(y0 - 8)} L ${f1(x1 - ww1 * 0.15)},${f1(y1 + 8)}" stroke="#C9D99A" stroke-width="2" opacity=".6"/>`;
      if (u0 > 0.45 && R() < 0.75) {
        const side = R() < 0.5 ? -1 : 1, tx = x1 + side * 40, ty = y1 - 30;
        culms += `<path d="M ${f1(x1)},${f1(y1)} Q ${f1(x1 + side * 20)},${f1(y1 - 6)} ${f1(tx)},${f1(ty)}" fill="none" stroke="${INK}" stroke-width="2.4"/>`;
        for (let j = 0; j < 3 + Math.floor(R() * 3); j++) {
          const a = side * (40 + j * 26 + (R() - 0.5) * 14) + Math.sin(t * 1.4 + j + i) * 4, L = 46 + R() * 24;
          leaves += `<path d="M 0,0 Q ${f1(L * 0.18)},${f1(-L * 0.45)} 0,${f1(-L)} Q ${f1(-L * 0.18)},${f1(-L * 0.45)} 0,0 Z" transform="translate(${f1(tx)},${f1(ty)}) rotate(${a.toFixed(0)})" fill="${j % 2 ? '#5E7A3A' : '#7E9A4E'}" stroke="${INK}" stroke-width="1.6"/>`;
        }
      }
    }
  }
  return place(x, y, s, flip, culms + leaves);
}
