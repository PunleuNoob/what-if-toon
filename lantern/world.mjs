// Lantern world: layered painted scenery with parallax, the shot camera, wind, petals, lamp flicker
// and soft cast shadows. Everything is a pure function of time t, so any frame can be rendered alone.
//
//   frame({ mood, cam, layers, over })   compose depth layers under one camera → full <svg>
//   backdrop(mood, {strip, t})           sky + far / mid / near hills + stage floor, as depth layers
//   foreground(mood, {strip, t})         dark, sharp grass and stones in front of the puppets (p > 1)
//   shotCam(size, subject)               wide 25–40% · medium 55–65% · close-up 70% of frame height
//   track(fx, t, {lag})                  smooth follow: a lagged running mean of the subject's x
//   wind(t), windInt(t)                  a steady breeze with occasional gusts (and its integral)
//   petals(t, {...})                     unsynchronized falling petals: own speed, drift, flutter, size
//   flicker(t)                           subtle lantern-light fluctuation (±5%)
//   castShadow(inner, x, lampX)          soft shadow of a set piece on the screen, away from the lamp
import { INK, MOODS, defs, screenFX, shadeHex, id } from './lantern.mjs';
import { rng, PINKS } from './trees.mjs';

export const W = 1920, H = 1080, C = [960, 540];
const clamp01 = (u) => Math.max(0, Math.min(1, u));
export const smoothstep = (u) => { u = clamp01(u); return u * u * (3 - 2 * u); };
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');

// ---------- Wind ----------
// breeze(t) = base + slow swell + Σ gusts. Gusts are Gaussian bumps at seeded, irregular times (~every 5 s).
const erf = (x) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
const GUSTS = (() => { const r = rng(91), g = []; let t = 1.6; for (let k = 0; k < 60; k++) { g.push({ t, a: 0.45 + 0.45 * r(), w: 0.7 + 0.6 * r() }); t += 3.6 + 3.2 * r(); } return g; })();
export const WIND = { base: 0.22, swell: 0.07 };
export function wind(t) {
  let v = WIND.base + WIND.swell * Math.sin(0.9 * t);
  for (const g of GUSTS) v += g.a * Math.exp(-(((t - g.t) / g.w) ** 2));
  return v;
}
export function windInt(t) {   // ∫₀ᵗ wind — horizontal drift of anything the air carries
  let v = WIND.base * t + (WIND.swell * (1 - Math.cos(0.9 * t))) / 0.9;
  for (const g of GUSTS) v += ((g.a * g.w * Math.sqrt(Math.PI)) / 2) * (erf((t - g.t) / g.w) - erf(-g.t / g.w));
  return v;
}
// ---------- Lamp ----------
export const flicker = (t) => 1 + 0.025 * Math.sin(2 * Math.PI * 0.53 * t) + 0.015 * Math.sin(2 * Math.PI * 1.7 * t + 1.3) + 0.008 * Math.sin(2 * Math.PI * 4.9 * t + 0.4);

// ---------- Petals ----------
// Each petal has its own fall speed, side-to-side drift (amplitude, frequency, phase), flutter (spin)
// and size; the wind carries all of them sideways by ∫wind. Depth: 'far' small and pale, 'near' large.
// petalList → the petals as data (layer coords); petals() draws them. yieldAt(shape) → opacity lets a
// petal fade where it would cover a protected region (occlusion.mjs); shape is { type:'circle', c, r }.
export function petalList(t, { n = 40, seed = 1, box = [-200, -80, 2120, 920], depth = 'mid', windK = 1, colors = PINKS } = {}) {
  const r = rng(seed * 7919 + (depth === 'far' ? 1 : depth === 'near' ? 2 : 0));
  const [x0, y0, x1, y1] = box, Wd = x1 - x0, Ht = y1 - y0;
  const k = depth === 'far' ? 0.55 : depth === 'near' ? 1.6 : 1;
  const drift = windInt(t), L = [];
  for (let i = 0; i < n; i++) {
    const v = (24 + 46 * r()) * Math.sqrt(k), size = (5 + 6 * r()) * k, amp = 10 + 40 * r(), f = 0.25 + 0.7 * r(), ph = 6.28 * r();
    const spin = (0.6 + 1.6 * r()) * (r() < 0.5 ? -1 : 1), carry = (55 + 60 * r()) * windK * k, ox = r() * Wd, oy = r() * Ht;
    const y = y0 + ((oy + v * t) % Ht);
    let x = ox + carry * drift + amp * Math.sin(2 * Math.PI * f * t + ph);
    x = x0 + (((x % Wd) + Wd) % Wd);
    const a = (ph * 57 + spin * 90 * t) % 360, flip = Math.abs(Math.cos(spin * t * 1.7 + ph));   // flutter: the petal turns edge-on
    L.push({ x, y, rx: size, ry: size * (0.25 + 0.4 * flip), a, col: colors[i % colors.length], op: depth === 'far' ? 0.55 : 0.9, sw: depth === 'near' ? 1.4 : 0.8 });
  }
  return L;
}
export function petals(t, o = {}) {
  return petalList(t, o).map((q) => {
    const op = q.op * (o.yieldAt ? o.yieldAt({ type: 'circle', c: [q.x, q.y], r: q.rx }) : 1);
    return op < 0.01 ? '' : `<ellipse cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" rx="${q.rx.toFixed(1)}" ry="${q.ry.toFixed(1)}" fill="${q.col}" stroke="${INK}" stroke-width="${q.sw}" stroke-opacity=".5" opacity="${op.toFixed(3)}" transform="rotate(${q.a.toFixed(1)},${q.x.toFixed(1)},${q.y.toFixed(1)})"/>`;
  }).join('');
}

// ---------- Soft shadows ----------
// The lamp is behind the screen; a piece standing off the screen casts a soft shadow pushed away from the lamp.
export function castShadow(inner, x = 960, lampX = 960, { gap = 1, op = 0.2 } = {}) {
  const dx = (8 + (x - lampX) * 0.012) * gap, dy = 6 * gap;
  return `<g transform="translate(${dx.toFixed(1)},${dy.toFixed(1)})" opacity="${op}" filter="url(#blur6)"><g style="filter:brightness(0)">${inner}</g></g>${inner}`;
}
// gentle sway of a set piece about its base, driven by the wind
export const sway = (inner, x, y, t, k = 1) => `<g transform="rotate(${(k * (0.35 * wind(t) + 0.12 * Math.sin(1.3 * t + x))).toFixed(3)},${x},${y})">${inner}</g>`;

// ---------- Painted backdrop as depth layers ----------
// p = parallax factor (0 = fixed to the lamp/screen, 1 = moves with the puppets, > 1 = in front).
// Far hills: lighter, lower contrast, softly blurred. Mid hills: moderate. Near bank: darker, sharp ink edge.
function ridge(y, amp, ph, x0, x1, step = 80) {
  let d = `M ${x0},${y + 600}`;
  for (let x = x0; x <= x1; x += step) d += ` L ${x},${(y - amp * (0.5 + 0.5 * Math.sin(x / 210 + ph)) - amp * 0.4 * Math.sin(x / 97 + ph * 2)).toFixed(1)}`;
  return d + ` L ${x1},${y + 600} Z`;
}
export function backdrop(mood = 'amber', { strip = 900, lampX = 960, lampY = 300, t = 0, span = [-2400, 6400], hills = true, seed = 3 } = {}) {
  const m = MOODS[mood], fl = flicker(t), [x0, x1] = span;
  const g = id('lamp'), pv = id('parch');
  let sky = `<defs><radialGradient id="${g}" cx="${lampX}" cy="${lampY}" r="${(1300 * fl).toFixed(1)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${m.hot}"/><stop offset=".45" stop-color="${m.mid}"/><stop offset="1" stop-color="${m.edge}"/></radialGradient>` +
    `<filter id="${pv}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0016 .0024" numOctaves="3" seed="${seed}"/><feColorMatrix values="0 0 0 0 ${hex(m.edge)[0] / 255}  0 0 0 0 ${hex(m.edge)[1] / 255}  0 0 0 0 ${hex(m.edge)[2] / 255}  0 0 0 .55 -.18"/></filter></defs>`;
  sky += `<rect x="-200" y="-200" width="2320" height="1480" fill="url(#${g})"/>`;
  sky += `<rect x="-200" y="-200" width="2320" height="1480" filter="url(#${pv})" opacity=".55"/>`;                 // uneven parchment: the paper is never lit flat
  sky += `<ellipse cx="${lampX}" cy="${lampY}" rx="520" ry="380" fill="${m.hot}" opacity="${(0.1 + 0.5 * (fl - 1)).toFixed(3)}" filter="url(#blur14)"/>`;   // lamp breathing
  const layers = [{ p: 0, svg: sky }];
  if (hills) {
    layers.push({ p: 0.12, svg: `<path d="${ridge(strip - 430, 230, 0.3, x0, x1)}" fill="${mix(m.hills, m.hot, 0.45)}" opacity=".5" filter="url(#blur2)"/>` });
    layers.push({ p: 0.3, svg: `<path d="${ridge(strip - 300, 170, 1.7, x0, x1)}" fill="${mix(m.hills, m.mid, 0.2)}" opacity=".72"/><path d="${ridge(strip - 300, 170, 1.7, x0, x1)}" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".12"/>` });
    let near = `<path d="${ridge(strip - 150, 80, 3.1, x0, x1, 60)}" fill="${shadeHex(m.hills, 0.78)}" opacity=".92"/><path d="${ridge(strip - 150, 80, 3.1, x0, x1, 60)}" fill="none" stroke="${INK}" stroke-width="3" opacity=".45"/>`;
    const r = rng(seed * 31);
    for (let x = x0; x < x1; x += 90 + r() * 140) {   // carved grass tufts along the near bank
      const yy = strip - 150 - 80 * (0.5 + 0.5 * Math.sin(x / 210 + 3.1)) - 32 * Math.sin(x / 97 + 6.2) + 6;
      near += `<path d="M ${x - 10},${yy} q 4,-24 10,-30 q -2,18 2,30 q 6,-20 14,-24 q -6,14 -4,24 Z" fill="${shadeHex(m.hills, 0.6)}" stroke="${INK}" stroke-width="1.5" opacity=".8"/>`;
    }
    layers.push({ p: 0.62, svg: near });
  }
  let floor = `<rect x="${x0}" y="${strip}" width="${x1 - x0}" height="34" fill="${m.strip}" stroke="${INK}" stroke-width="3"/><rect x="${x0}" y="${strip + 5}" width="${x1 - x0}" height="24" fill="url(#p-fret)" opacity=".55"/>`;
  floor += `<rect x="${x0}" y="${strip + 34}" width="${x1 - x0}" height="1400" fill="${m.under}"/>`;
  layers.push({ p: 1, svg: floor, floor: true });
  return layers;
}
// Foreground: dark, sharp stones and grass in front of the puppets (p = 1.3), low on the frame.
// foregroundItems → clumps as data: occluder shapes (layer coords) for the occlusion gate; foreground()
// draws them, each clump fading by yieldAt(shape) where it would hide a protected region.
export function foregroundItems(mood = 'amber', { strip = 900, t = 0, span = [-2400, 7600], seed = 5, every = 520 } = {}) {
  const m = MOODS[mood], r = rng(seed), dark = shadeHex(m.under, 1.2), items = [];
  for (let x = span[0]; x < span[1]; x += every * (0.6 + 0.8 * r())) {
    const y = strip + 60, w = 70 + 90 * r(), kind = r();
    let s = '', top = y + 40;
    if (kind < 0.45) { s += `<path d="M ${x - w},${y + 40} C ${x - w},${y - 30} ${x - w * 0.3},${y - 46} ${x},${y - 40} C ${x + w * 0.5},${y - 52} ${x + w},${y - 10} ${x + w},${y + 40} Z" fill="${dark}" stroke="${INK}" stroke-width="3"/>`; top = y - 46; }   // stone
    const sw = 10 * wind(t + x * 0.0007) + 3 * Math.sin(1.7 * t + x);   // the grass bends with the gusts
    let gx0 = Infinity, gx1 = -Infinity, gTop = y + 40;
    for (let j = 0; j < 9; j++) {
      const bx = x - w * 0.7 + j * (w * 0.18) + 8 * r(), h = 34 + 46 * r(), lean = (r() - 0.5) * 30 + sw;
      s += `<path d="M ${bx - 7},${y + 40} C ${bx - 4},${y - h * 0.4} ${bx + lean * 0.5},${y - h * 0.8} ${bx + lean},${y - h} C ${bx + lean * 0.3 + 3},${y - h * 0.6} ${bx + 4},${y - h * 0.2} ${bx + 7},${y + 40} Z" fill="${dark}" stroke="${INK}" stroke-width="1.5"/>`;
      gx0 = Math.min(gx0, bx - 7, bx + lean); gx1 = Math.max(gx1, bx + 7, bx + lean); gTop = Math.min(gTop, y - h);
    }
    const shapes = [{ type: 'box', x0: gx0, y0: gTop, x1: gx1, y1: y + 40, density: 0.5 }];   // grass: blades cover about half
    if (kind < 0.45) shapes.push({ type: 'ellipse', c: [x, y], rx: w, ry: 48, density: 1 });
    items.push({ svg: s, shapes, box: { type: 'box', x0: Math.min(gx0, x - w), y0: Math.min(gTop, top), x1: Math.max(gx1, x + w), y1: y + 40 } });
  }
  return items;
}
export function foreground(mood = 'amber', o = {}) {
  const items = foregroundItems(mood, o);
  const s = items.map((it) => { const op = o.yieldAt ? o.yieldAt(it.box) : 1; it.op = op; return op < 0.01 ? '' : op < 0.999 ? `<g opacity="${op.toFixed(3)}">${it.svg}</g>` : it.svg; }).join('');
  return [{ p: 1.3, svg: s, items }];
}

// ---------- Camera ----------
// cam = { fx, fy, z }: the world point shown at the frame centre, and the zoom. A layer with parallax p
// sees zoom 1 + (z − 1)p and focus C + (f − C)p, so far layers drift less than the puppets.
export const camLayer = (cam, p) => {
  if (!cam) return '';
  const z = 1 + (cam.z - 1) * p, fx = C[0] + (cam.fx - C[0]) * p, fy = C[1] + (cam.fy - C[1]) * p;
  return `translate(${C[0]},${C[1]}) scale(${z.toFixed(5)}) translate(${(-fx).toFixed(2)},${(-fy).toFixed(2)})`;
};
export const toScreen = (cam, [x, y], p = 1) => { const z = 1 + (cam.z - 1) * p, fx = C[0] + (cam.fx - C[0]) * p, fy = C[1] + (cam.fy - C[1]) * p; return [C[0] + (x - fx) * z, C[1] + (y - fy) * z]; };
export function frame({ mood = 'amber', cam = { fx: 960, fy: 540, z: 1 }, layers = [], over = '' }) {
  const body = layers.slice().sort((a, b) => a.p - b.p).map((L) => `<g transform="${camLayer(cam, L.p)}">${L.svg}</g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs(MOODS[mood])}${body}${screenFX(mood)}${over}</svg>`;
}
// Shot sizes (SKILL.md shot grammar). subject = { x, top, ground } in world px (top = head/hat top).
//   wide   : whole figure 25–40% of frame height (aim 33%), ground low in frame
//   medium : whole figure 55–65% (aim 60%), feet near the frame bottom: little empty sky above
//   close  : head + upper body (top → waist, 45% of the figure) fills 70%
export const SHOTS = {
  wide: { min: 0.25, max: 0.4, aim: 0.36, ground: 0.87 },
  medium: { min: 0.55, max: 0.65, aim: 0.6, ground: 0.96 },
  close: { min: 0.66, max: 0.74, aim: 0.7, top: 0.1, part: 0.45 },
};
export function shotCam(size, { x, top, ground }, { lead = 0 } = {}) {
  const S = SHOTS[size], h = ground - top;
  if (size === 'close') { const z = (S.aim * H) / (h * S.part); return { fx: x + lead / z, fy: top + (C[1] - S.top * H) / z, z, size }; }
  const z = (S.aim * H) / h;
  return { fx: x + lead / z, fy: ground - (S.ground * H - C[1]) / z, z, size };
}
// fraction of frame height the subject fills (close-ups: its upper body), for the framing gate
export const framed = (cam, { top, ground }, size) => ((ground - top) * (size === 'close' ? SHOTS.close.part : 1) * cam.z) / H;
// blend two cameras: zoom in log space so a push-in feels even
export const smootherstep = (u) => { u = clamp01(u); return u * u * u * (u * (6 * u - 15) + 10); };
export function camBlend(a, b, u) {
  // push-in on the destination: zoom eases in log space while b's focus point glides on screen
  // from where camera a shows it to the frame centre, so the eye's target never lurches
  const k = smootherstep(u), z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * k);
  const S0 = [C[0] + (b.fx - a.fx) * a.z, C[1] + (b.fy - a.fy) * a.z];
  const S = [S0[0] + (C[0] - S0[0]) * k, S0[1] + (C[1] - S0[1]) * k];
  return { fx: b.fx - (S[0] - C[0]) / z, fy: b.fy - (S[1] - C[1]) / z, z };
}
// smooth tracking: the camera follows a lagged running mean of the subject's x (no jerk, no overshoot)
export function track(fx, t, { lag = 0.7, n = 14 } = {}) {
  let s = 0;
  for (let i = 0; i <= n; i++) s += fx(t - (lag * i) / n);
  return s / (n + 1);
}
