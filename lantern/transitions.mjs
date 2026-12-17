// Scene transitions for the paper screen. Each takes two finished frames (full <svg> strings: the
// outgoing scene A and the incoming scene B, both still moving) and u ∈ [0, 1], and returns one frame.
//
//   screenSlide(A, B, u)   the painted screen slides sideways and the next place comes in behind a
//                          carved wooden seam: journeys, travel between places
//   inkBloom(A, B, u)      dark ink spreads over the parchment from a point, fills it, then clears
//                          from the centre onto the next scene: dramatic turns, omens, a battle begins
//   lanternFade(A, B, u)   the lamp behind the screen gutters and dims to an ember, then relights in
//                          the next scene's light mood: time passing, night falling, grief, memory
//
//   reel(parts)            [{ scene: f(t), dur }, { transition: 'slide' | 'ink' | 'lantern', dur, ... }, ...]
//                          → { dur, render(t) }. A transition overlaps the end of A and the start of B,
//                          so both keep moving through it (nothing freezes).
//   node lantern/transitions.mjs [out.mp4]   renders the demo reel (road → slide → oath → lantern →
//                          court → ink → rebellion) and a sheet of mid-transition stills
import { INK, MOODS, panel, band, rivet } from './lantern.mjs';
import { W, H, smootherstep, smoothstep } from './world.mjs';

// nest a full scene inside another frame: strip the outer <svg>, give every id a private prefix
const inner = (svg) => svg.replace(/^\s*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const scope = (svg, pfx, x = 0) => `<svg x="${x}" y="0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" overflow="hidden">` + scoped(svg, pfx) + '</svg>';   // own viewport: clipped to its frame
const scoped = (svg, pfx) => inner(svg).replace(/\bid="([^"]+)"/g, `id="${pfx}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${pfx}$1)`).replace(/href="#([^"]+)"/g, `href="#${pfx}$1"`);
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${body}</svg>`;
const clamp01 = (u) => Math.max(0, Math.min(1, u));

// ---------- Screen slide ----------
// A and B sit side by side on one long screen; it slides left. The seam is a carved wooden frame
// post (the edge of the next screen panel), so the move reads as stagecraft, not a video wipe.
export function screenSlide(A, B, u, { dir = 1 } = {}) {
  const k = smootherstep(u), off = -dir * k * (W + 80);
  const post = (x) => `<g transform="translate(${x},0)">${panel('M -40,-20 L 40,-20 L 40,1100 L -40,1100 Z', '#4A2A16', 'fret', { line: 4 })}${band(-30, 120, 30, 120, 26, '#C9A24A', 'zigzag')}${band(-30, 960, 30, 960, 26, '#C9A24A', 'zigzag')}${rivet(0, 60, 8)}${rivet(0, 1020, 8)}</g>`;
  const seamX = dir > 0 ? W + 40 : -40;
  return wrap(`<g transform="translate(${off.toFixed(1)},0)">${scope(A, 'a')}${scope(B, 'b', dir * (W + 80))}${post(seamX)}</g>` +
    `<rect width="${W}" height="${H}" fill="${INK}" opacity="${(0.18 * Math.sin(Math.PI * k)).toFixed(3)}"/>`);   // the screen darkens a little mid-move
}

// ---------- Ink bloom ----------
// The ink blob's edge is a sum of slow sines (lobes and tendrils) roughened by turbulence; it grows
// over A (0–0.5), holds dark for a beat, and a hole of the same organic shape opens onto B (0.55–1).
function blob(cx, cy, R, seed, t) {
  const n = 96, ph = [seed * 1.3, seed * 2.1, seed * 0.7, seed * 3.3];
  let d = '';
  for (let i = 0; i <= n; i++) {
    const th = (i / n) * 2 * Math.PI;
    const r = R * (1 + 0.16 * Math.sin(3 * th + ph[0] + 0.6 * t) + 0.09 * Math.sin(5 * th + ph[1]) + 0.05 * Math.sin(11 * th + ph[2] - t) + 0.12 * Math.max(0, Math.sin(7 * th + ph[3])) ** 6);
    d += `${i ? 'L' : 'M'} ${(cx + r * Math.cos(th)).toFixed(1)},${(cy + r * Math.sin(th)).toFixed(1)} `;
  }
  return d + 'Z';
}
export function inkBloom(A, B, u, { cx = 1080, cy = 560, seed = 2 } = {}) {
  const fx = `<defs><filter id="inkfx" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="46"/></filter><filter id="inkwash"><feGaussianBlur stdDeviation="18"/></filter></defs>`;
  const ink = '#140C06', diag = Math.hypot(W, H);
  if (u < 0.5) {
    const k = smoothstep(u / 0.5) ** 1.7, R = 30 + k * diag * 0.72;   // starts as a drop, spreads, then floods
    return wrap(`${scope(A, 'a')}${fx}<path d="${blob(cx, cy, R * 1.12, seed, u * 4)}" fill="${ink}" opacity=".35" filter="url(#inkwash)"/><path d="${blob(cx, cy, R, seed, u * 4)}" fill="${ink}" filter="url(#inkfx)"/>`);
  }
  const k = smoothstep((u - 0.55) / 0.45), R = k * diag * 0.9;
  const hole = R > 1 ? blob(W / 2, H / 2, R, seed + 5, u * 4) : '';
  return wrap(`${scope(B, 'b')}${fx}<path d="M -200,-200 L ${W + 200},-200 L ${W + 200},${H + 200} L -200,${H + 200} Z ${hole}" fill="${ink}" fill-rule="evenodd" filter="url(#inkfx)" opacity="${(1 - 0.25 * k).toFixed(3)}"/>`);
}

// ---------- Lantern fade ----------
// The lamp gutters (a few uneven flickers) and dims to a warm ember; the ember glow shifts to the next
// mood's lamp colour; B relights from it. Brightness is a CSS filter on each scene (the whole screen dims).
export function lanternFade(A, B, u, { moodA = 'amber', moodB = 'amber', lampX = 960, lampY = 300 } = {}) {
  const out = u < 0.5, k = out ? smoothstep(u / 0.5) : 1 - smoothstep((u - 0.5) / 0.5);   // k: how far the lamp is down
  const gutter = out ? 0.06 * Math.sin(u * 61) * Math.sin(u * 23) * k : 0.03 * Math.sin(u * 37) * k;
  const b = Math.max(0.04, 1 - 0.95 * k + gutter), sat = 1 - 0.45 * k;
  const ember = MOODS[out ? moodA : moodB].hot;
  return wrap(`<g style="filter:brightness(${b.toFixed(3)}) saturate(${sat.toFixed(3)})">${scope(out ? A : B, out ? 'a' : 'b')}</g>` +
    `<defs><radialGradient id="ember" cx="${lampX}" cy="${lampY}" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${ember}" stop-opacity="${(0.55 * k).toFixed(3)}"/><stop offset="1" stop-color="${ember}" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#ember)"/>`);
}

export const TRANSITIONS = { slide: screenSlide, ink: inkBloom, lantern: lanternFade };

// ---------- Reel ----------
export function reel(parts) {
  // lay out: each scene starts when its incoming transition starts; transitions overlap both neighbours
  const scenes = [], trans = [];
  let t = 0;
  parts.forEach((p) => {
    if (p.scene) { scenes.push({ ...p, start: scenes.length ? trans[trans.length - 1].start : 0 }); t = scenes[scenes.length - 1].start + p.dur; }
    else trans.push({ ...p, start: t - p.dur, a: scenes.length - 1, b: scenes.length });   // overlaps the end of A
  });
  // a scene's dur runs from its start (its incoming transition) to the end of its outgoing transition
  const dur = scenes[scenes.length - 1].start + scenes[scenes.length - 1].dur;
  const render = (tt) => {
    for (const tr of trans) if (tt >= tr.start && tt < tr.start + tr.dur) {
      const A = scenes[tr.a], B = scenes[tr.b], u = (tt - tr.start) / tr.dur;
      return TRANSITIONS[tr.transition](A.scene(tt - A.start), B.scene(tt - B.start), u, tr.opts || {});
    }
    let cur = scenes[0];
    for (const s of scenes) if (tt >= s.start) cur = s;
    // the scene after a transition takes over once the transition ends
    return cur.scene(tt - cur.start);
  };
  return { dur, render, scenes, trans };
}

// ---------- Demo ----------
if (import.meta.url === `file://${process.argv[1]}`) {
  const { road, oath, court, fire } = await import('./scenes.mjs');
  const { renderClip, renderStill } = await import('./clip.mjs');
  const R = reel([
    { scene: (t) => road(1.0 + t), dur: 4.0 },
    { transition: 'slide', dur: 1.4 },
    { scene: (t) => oath(0.2 + t), dur: 5.0 },
    { transition: 'lantern', dur: 2.0, opts: { moodA: 'oath', moodB: 'court', lampX: 960, lampY: 260 } },
    { scene: () => court(), dur: 4.0 },
    { transition: 'ink', dur: 2.0, opts: { cx: 1000, cy: 520 } },
    { scene: (t) => fire(t), dur: 3.6 },
  ]);
  const out = process.argv[2] || 'lantern/samples/transitions-reel.mp4', dir = out.replace(/[^/]+$/, '');
  for (const tr of R.trans) for (const u of [0.3, 0.5, 0.8]) console.log(await renderStill(R.render(tr.start + u * tr.dur), `${dir}transition-${tr.transition}-${Math.round(u * 100)}.png`));
  console.log(`reel ${R.dur.toFixed(1)} s`, await renderClip(R.render, R.dur, out));
}
