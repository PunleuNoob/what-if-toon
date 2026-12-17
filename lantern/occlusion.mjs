// Occlusion Priority System. Not everything on the screen matters equally:
//   1 the main character's face          → may be covered ≤ 10%
//   2 their hands and important props    → ≤ 30%
//   3 the animal / vehicle in the action → ≤ 60% (petals or grass may pass over a horse)
//   4 supporting characters              → ≤ 85%
//   5 environmental decoration           → anything
// Only something drawn ABOVE a target and of LOWER priority (a higher number) counts as occluding it.
//
// Two halves:
//   yieldOpacity(shape, protect)  the resolver, used while drawing: decoration that drifts over a
//                                 priority-1/2 region fades smoothly (continuous in time, so no pop)
//   coverage(target, occluders)   the gate: fraction of a target's area hidden (weighted by opacity)
// Shapes are in SCREEN px: { type: 'circle', c, r } | { type: 'ellipse', c, rx, ry } | { type: 'box', x0, y0, x1, y1 } |
// { type: 'seg', a, b, w } (a thick line: weapon shafts). Occluders also carry op (0–1) and density (0–1).
export const PRIORITY = { face: 1, hands: 2, prop: 2, mount: 3, vehicle: 3, support: 4, decor: 5 };
export const COVER_LIMIT = { 1: 0.1, 2: 0.3, 3: 0.6, 4: 0.85, 5: 1 };
// how far decoration fades when it crosses a protected region (1 = it never yields). A protected
// entry may set its own floor: hooves in contact are the action of a ride, so grass thins over them (0.35).
export const YIELD_TO = { 1: 0.12, 2: 0.4, 3: 1, 4: 1, 5: 1 };

const sstep = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
export function inside(s, [x, y]) {
  switch (s.type) {
    case 'circle': return (x - s.c[0]) ** 2 + (y - s.c[1]) ** 2 <= s.r * s.r;
    case 'ellipse': return ((x - s.c[0]) / s.rx) ** 2 + ((y - s.c[1]) / s.ry) ** 2 <= 1;
    case 'box': return x >= s.x0 && x <= s.x1 && y >= s.y0 && y <= s.y1;
    case 'seg': { const [ax, ay] = s.a, [bx, by] = s.b, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)); return Math.hypot(x - ax - u * dx, y - ay - u * dy) <= s.w / 2; }
    default: return false;
  }
}
// a centre and radius bounding any shape (for the resolver's smooth distance test)
export function disc(s) {
  switch (s.type) {
    case 'circle': return { c: s.c, r: s.r };
    case 'ellipse': return { c: s.c, r: Math.max(s.rx, s.ry) };
    case 'box': return { c: [(s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2], r: Math.hypot(s.x1 - s.x0, s.y1 - s.y0) / 2 };
    case 'seg': return { c: [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2], r: Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) / 2 + s.w / 2 };
  }
}
// sample points spread over a shape (a fixed 9×9 lattice clipped to it)
export function samples(s) {
  const pts = [];
  if (s.type === 'seg') { for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u]); } return pts; }
  const b = s.type === 'box' ? s : (() => { const { c, r } = disc(s); return { x0: c[0] - r, y0: c[1] - r, x1: c[0] + r, y1: c[1] + r }; })();
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const p = [b.x0 + ((i + 0.5) / 9) * (b.x1 - b.x0), b.y0 + ((j + 0.5) / 9) * (b.y1 - b.y0)]; if (inside(s, p)) pts.push(p); }
  return pts;
}
// fraction of the target hidden: each sample takes the strongest occluder over it (op × density)
export function coverage(target, occluders) {
  const pts = samples(target);
  if (!pts.length) return 0;
  let hid = 0;
  for (const p of pts) { let k = 0; for (const o of occluders) if (inside(o, p)) k = Math.max(k, (o.op ?? 1) * (o.density ?? 1)); hid += k; }
  return hid / pts.length;
}
// The resolver: opacity a piece of decoration should take so that it yields to protected regions.
// protect = [{ shape, pri }] in screen px. Fades over `margin` px as it approaches, fully yielded on overlap.
export function yieldOpacity(shape, protect, { margin = 50 } = {}) {
  const a = disc(shape);
  let op = 1;
  for (const { shape: s, pri, floor: floorOf } of protect) {
    const floor = floorOf ?? YIELD_TO[pri] ?? 1;
    if (floor >= 1) continue;
    const b = disc(s), gap = Math.hypot(a.c[0] - b.c[0], a.c[1] - b.c[1]) - a.r - b.r;
    op = Math.min(op, 1 - (1 - floor) * sstep(1 - gap / margin));
  }
  return op;
}
