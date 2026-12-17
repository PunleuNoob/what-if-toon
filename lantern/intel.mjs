// Scene Intelligence: read a one-line scene, work out what it physically needs, build it, and prove it.
//
//   planScene("Guan Yu riding toward the Peach Garden")   → plan with the 7 analyses:
//        1 characters · 2 objects · 3 relationships · 4 physics · 5 camera · 6 environment · 7 validation
//   buildScene(plan)      → { dur, render(t) → <svg>, probe(t) → measurements }
//   validateScene(plan, built)  → gate results (numbers, not impressions)
//   planMarkdown(plan, results) → the plan + report as a reviewable document
//
// CLI:  node lantern/intel.mjs "Guan Yu riding toward the Peach Garden" [--out dir] [--render] [--still t]
// Inference rules (references/scene-intelligence.md):
//   riding   → a horse (the character's steed) · rider parented to the saddle · far hand holds the reins,
//              near hand the signature weapon (else both hands on the reins) · reins hand → bit ·
//              the horse's gait is driven by distance · hooves touch the ground · camera tracks the horse
//   driving / carried in a cart → the cart type that fits the job · animal + harness + shafts as one rig ·
//              driver parented to the seat, reins hand → terret → bit · wheels roll by distance / radius
//   walking  → distance-driven gait, planted feet
//   holding  → the object is parented to that hand
//   "toward / to X" → travel screen-right and stop at X; X sets the place, mood and props
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CAST, INK, GOLD, panel, band, rivet } from './lantern.mjs';
import { horse, carriage, RIDE, ANIMALS, CART_TYPES } from './mount.mjs';
import { blossomTree, willowTree, pineTree } from './trees.mjs';
import { frame, backdrop, foreground, petals, wind, sway, castShadow, shotCam, framed, camBlend, track, smoothstep, SHOTS, toScreen } from './world.mjs';

// ---------- Lexicon ----------
const VERBS = {
  ride: /\b(rid(e|es|ing)|rode|on horseback|gallop(s|ed|ing)?|mounted)\b/i,
  cart: /\b(cart|carriage|chariot|wagon|driv(e|es|ing|en)|carried)\b/i,
  walk: /\b(walk(s|ed|ing)?|march(es|ed|ing)?|stroll(s|ed|ing)?|on foot)\b/i,
  fast: /\b(gallop|charg|hurr|rac(e|es|ing)|rush|fle(e|es|eing))/i,
  stop: /\b(toward|towards|to|into|approach(es|ing)?|arriv(e|es|ing) at)\b/i,
};
const PLACES = [
  { re: /peach garden|peach orchard|桃园/i, set: 'peachGarden', name: 'the Peach Garden', mood: 'oath' },
  { re: /palace|court|capital|luoyang/i, set: 'court', name: 'the palace', mood: 'court' },
  { re: /camp|night/i, set: 'camp', name: 'the camp', mood: 'night' },
  { re: /battle|rebels|yellow turban|fire/i, set: 'battle', name: 'the battlefield', mood: 'fire' },
  { re: /mountain|pass/i, set: 'mountain', name: 'the mountain pass', mood: 'amber' },
];
const CART_RULES = [
  [/prison|arrest|cage|captive/i, 'cage'], [/chariot|battle|charge/i, 'war'], [/emperor|imperial|procession/i, 'canopy'],
  [/sister|wife|wives|family|lad(y|ies)|covered/i, 'covered'], [/pavilion|empress|noble/i, 'palace'], [/grain|suppl|ox|refugee|farm/i, 'ox'], [/./, 'official'],
];
export const STEEDS = { guanYu: 'chestnut', liuBei: 'white', zhangFei: 'dark', caoCao: 'bay' };

const castIn = (text) => Object.entries(CAST).filter(([, c]) => new RegExp(c.name.replace(' ', '\\s+'), 'i').test(text) || text.includes(c.zh)).map(([k]) => k);

// ---------- 1–7: the plan ----------
export function planScene(text, o = {}) {
  const who = castIn(text);
  const place = PLACES.find((p) => p.re.test(text)) || { set: 'road', name: 'the road', mood: 'amber' };
  const riding = VERBS.ride.test(text), carting = !riding && VERBS.cart.test(text), walking = !riding && !carting;
  const fast = VERBS.fast.test(text), arrives = VERBS.stop.test(text);
  const plan = { scene: text, place, characters: [], objects: [], relationships: [], physics: [], camera: [], environment: {}, validation: [] };
  // 1 characters
  who.forEach((k, i) => {
    const c = CAST[k];
    plan.characters.push({ key: k, name: c.name, zh: c.zh, role: riding ? 'rider' : carting ? (i === 0 ? 'passenger' : 'driver') : 'walker', lead: i === 0, weapon: c.weapon || null });
  });
  if (!plan.characters.length) throw new Error('No known character in: ' + text);
  // 2 objects + 3 relationships
  if (riding) {
    plan.characters.forEach((ch, i) => {
      const steed = STEEDS[ch.key] || 'chestnut', hid = `horse:${ch.key}`;
      plan.objects.push({ id: hid, kind: 'horse', coat: steed, gait: 'walk', why: `${ch.name} is riding → needs a horse` });
      plan.objects.push({ id: `reins:${ch.key}`, kind: 'reins', why: 'a ridden horse is steered by reins' });
      const armed = ['glaive', 'serpent', 'staff'].includes(ch.weapon);
      if (armed) plan.objects.push({ id: `${ch.weapon}:${ch.key}`, kind: 'weapon', why: `${ch.name}'s signature weapon` });
      plan.relationships.push({ a: ch.key, rel: 'rides', b: hid, joint: 'hip → saddle seat (parented; moves with the horse body, pitch and bob)' });
      plan.relationships.push({ a: `${ch.key}.farHand`, rel: 'holds', b: `reins:${ch.key}`, joint: 'rein start = far hand' });
      if (!armed) plan.relationships.push({ a: `${ch.key}.nearHand`, rel: 'holds', b: `reins:${ch.key}`, joint: 'second rein = near hand' });
      plan.relationships.push({ a: `reins:${ch.key}`, rel: 'connects', b: `${hid}.bit`, joint: 'rein end = bit ring (moves with the head nod); fixed length, never stretched' });
      if (armed) plan.relationships.push({ a: `${ch.key}.nearHand`, rel: 'holds', b: `${ch.weapon}:${ch.key}`, joint: 'weapon parented to the near hand' });
      ch.mount = hid; ch.armed = armed;
    });
  } else if (carting) {
    const type = (CART_RULES.find(([re]) => re.test(text)) || [, 'official'])[1], T = CART_TYPES[type];
    plan.objects.push({ id: 'cart', kind: 'cart', type, why: `${T.name}: ${T.use}` });
    plan.objects.push({ id: 'team', kind: T.animal, count: T.team, why: `the ${type} cart is pulled by ${T.team} ${T.animal}${T.team > 1 ? 's' : ''}` });
    plan.objects.push({ id: 'harness', kind: T.hitch, why: { yoke: 'yoke saddle on the withers + breast strap; curved shafts lashed to the yoke', pole: 'single pole pinned to the yoke bar over the centre pair; outer horses on traces', tug: 'horizontal shafts through the saddle tugs; breast collar trace to the shaft tip; breeching', neck: 'neck yoke ahead of the hump; shafts lashed to it' }[T.hitch] });
    if (!plan.characters.some((c) => c.role === 'driver')) plan.characters.push({ key: 'driver', name: 'a driver', role: 'driver', extra: true });
    plan.relationships.push({ a: 'team', rel: 'pulls', b: 'cart', joint: `hitch point (${T.hitch}) = shaft tip; cart solved from it with rigid shafts` });
    plan.characters.forEach((ch) => plan.relationships.push(ch.role === 'driver' ? { a: ch.key, rel: 'drives', b: 'cart', joint: 'parented to the seat; reins hand → terret → bit' } : { a: ch.key, rel: 'rides in', b: 'cart', joint: 'parented to the cart body' }));
  } else {
    plan.characters.forEach((ch) => plan.relationships.push({ a: ch.key, rel: 'walks on', b: 'stage floor', joint: 'planted feet, distance-driven gait' }));
  }
  // 4 physics: who drives what
  const lead = plan.characters[0];
  if (riding) {
    plan.physics.push('distance (eased: enters at walking speed, decelerates, stops) → horse gait → hooves planted while in stance');
    plan.physics.push('leg reach → body height and pitch (no floating: the body is as high as the stance legs allow)');
    plan.physics.push('horse body → saddle → rider (rider has no motion of their own except posture)');
    plan.physics.push('head nod → bit → rein sag (rein length fixed; sag from slack, never stretched)');
    plan.physics.push('speed → hoof lift (lift scales with speed so the horse settles instead of freezing mid-stride)');
  } else if (carting) {
    plan.physics.push('distance → team gait → hitch point → cart axle and pitch (rigid shafts) → wheel angle = travel / r');
    plan.physics.push('cart → seat → driver and passengers; reins hand → terret → bit');
  } else plan.physics.push('distance → walk cycle → planted feet; hip height from leg reach');
  plan.physics.push(fast ? 'gait: trot (urgent verb)' : 'gait: walk');
  // 5 camera
  plan.camera = [
    { size: 'wide', t: [0, 4.2], track: lead.key, why: 'establish the journey and the place; subject 25–40% of frame height' },
    { size: 'medium', t: [6.4, 7.8], track: lead.key, why: `${riding ? 'horse and rider' : 'the subject'} 55–65% as they arrive; little empty sky` },
    { size: 'close', t: [10.0, 12.0], track: lead.key, why: `${lead.name}'s face and upper body 70%: the reaction to ${place.name}` },
  ];
  plan.cameraNotes = 'smooth tracking (lagged running mean of the subject x, 0.8 s), slow log-zoom push-ins between sizes; the subject leads into open frame (looks toward where it is going)';
  // 6 environment
  const env = { set: place.set, name: place.name, mood: place.mood, destination: arrives ? place.name : null, layers: ['sky (fixed, lamp + uneven parchment)', 'far hills p .12 (light, soft)', 'mid hills p .30 (moderate)', 'near bank p .62 (dark, ink edge, grass)', 'stage floor p 1', 'foreground stones and grass p 1.3 (darkest, sharp)'], wind: 'breeze + irregular gusts', lamp: 'flicker ±5%', shadows: 'soft cast shadows for trees, gate and riders; contact shadows on the floor' };
  if (place.set === 'peachGarden') Object.assign(env, { props: ['garden gate with 桃园 plaque', 'peach trees in bloom (seeded forms)', 'willow on the road behind'], petals: 'three depths, unsynchronized speeds and drift, carried by the wind; thicker near the garden' });
  else env.props = ['willow and pines along the road'];
  plan.environment = env;
  // 7 validation gates
  plan.validation = [
    { gate: 'hoof skate', limit: 0.5, unit: 'horse units / frame', why: 'a hoof in stance never slides' },
    { gate: 'stance hoof off ground', limit: 0.5, unit: 'horse units', why: 'no floating hooves' },
    { gate: 'leg over-reach frames', limit: 0, unit: 'frames', why: 'IK never clamps (legs never stretch)' },
    ...(riding ? [
      { gate: 'rider ↔ saddle drift', limit: 0.01, unit: 'horse units', why: 'the rider stays on the saddle' },
      { gate: 'rein ↔ hand gap', limit: 0.01, unit: 'units', why: 'reins start in the hand' },
      { gate: 'rein ↔ bit gap', limit: 0.01, unit: 'units', why: 'reins end at the bit' },
      { gate: 'rein stretch', limit: 0, unit: 'units over length', why: 'reins sag or go taut, never stretch' },
    ] : []),
    ...(carting ? [
      { gate: 'shaft tip ↔ hitch gap', limit: 0.01, unit: 'units', why: 'shafts stay on the harness' },
      { gate: 'wheel slip', limit: 0.01, unit: 'units / frame', why: 'wheel turns exactly by distance / radius' },
      { gate: 'rein stretch', limit: 0, unit: 'units over length', why: 'reins never stretch' },
    ] : []),
    { gate: 'camera jerk', limit: 1.2, unit: 'screen px / frame²', why: 'tracking is smooth' },
    { gate: 'framing (hold frames)', limit: 'in range', unit: 'fraction of frame height', why: 'shot sizes keep their promised scale' },
    { gate: 'subject in frame', limit: 0, unit: 'frames out', why: 'the tracked subject never leaves the frame' },
  ];
  plan.flags = { riding, carting, walking, fast, arrives };
  return plan;
}

// ---------- Sets ----------
export function gardenGate(x, y, s = 1) {
  const g = (inner) => `<g transform="translate(${x},${y}) scale(${s})">${inner}</g>`;
  let b = '';
  for (const px of [-170, 170]) b += panel(`M ${px - 22},0 L ${px + 22},0 L ${px + 18},-520 L ${px - 18},-520 Z`, '#6B3A22', 'fret', { line: 3 });
  b += panel('M -260,-520 Q -230,-540 -200,-580 L 200,-580 Q 230,-540 260,-520 L 250,-506 Q 200,-536 180,-548 L -180,-548 Q -200,-536 -250,-506 Z', '#2A2018', 'scales');
  b += panel('M -200,-500 L 200,-500 L 200,-470 L -200,-470 Z', '#8C1F1F', null, { line: 3 });
  b += panel('M -70,-466 L 70,-466 L 70,-396 L -70,-396 Z', '#2B1A0E', null, { line: 3 }) + `<text x="0" y="-414" text-anchor="middle" font-family="'Noto Serif SC', serif" font-weight="700" font-size="46" fill="${GOLD}">桃园</text>`;
  b += rivet(-170, -485, 7) + rivet(170, -485, 7);
  for (let i = 0; i < 9; i++) { const fx = 210 + i * 60; b += panel(`M ${fx - 8},0 L ${fx + 8},0 L ${fx + 8},-190 L ${fx},-204 L ${fx - 8},-190 Z`, '#8A6A40', null, { line: 2, rim: false }); }
  b += panel('M 190,-150 L 750,-150 L 750,-134 L 190,-134 Z', '#6B4A2A', null, { line: 2, rim: false });
  return g(b);
}

// ---------- Build ----------
const ROLE_POSE = (armed, headTurn = 0) => ({ ...RIDE, head: RIDE.head + headTurn, arms: armed ? [34, 52, 30, 64] : RIDE.arms });
export function buildScene(plan, { s = 0.42, ground = 900, v = 205, cruise = 6.0, brake = 1.6, dur = 12.0, x0 = 120 } = {}) {
  const P = plan, lead = P.characters[0], C = CAST[lead.key];
  const stopX = x0 + v * cruise + (v * brake) / 2;                                // world x where the lead horse stops
  const gateX = stopX + 330;                                         // the garden starts just ahead of the horse's nose
  // distance (world px) of the lead: enters at speed, cruises, brakes smoothly to a stop
  const D = (t) => (t <= 0 ? v * t : t < cruise ? v * t : t < cruise + brake ? v * cruise + v * brake * (((u) => u - u ** 3 + u ** 4 / 2)((t - cruise) / brake)) : stopX - x0);
  const speed = (t) => (t < cruise ? v : t < cruise + brake ? v * (1 - smoothstep((t - cruise) / brake)) : 0);
  const riders = P.characters.filter((c) => c.role === 'rider');
  const mover = (ch, i) => ({ ch, c: CAST[ch.key], coat: STEEDS[ch.key] || 'chestnut', dx: -i * 460, dt: i * 0.25 });
  const M = riders.map(mover);
  const K = ANIMALS.horse.K;
  const horseAt = (m, t, out = null) => {
    const tt = t - m.dt, d = D(tt);
    const headTurn = -8 * smoothstep((t - 7.2) / 1.4);
    return horse(m.coat, { x: x0 + m.dx, y: ground, s, dist: d / s, liftK: Math.min(1, speed(tt) / v), rider: m.c, riderPose: ROLE_POSE(m.ch.armed, m.ch.lead ? headTurn : 0), riderOpts: { hold: m.ch.armed ? m.c.weapon : null }, out });
  };
  // subject geometry in world px, from the rig's own anchors (never guessed)
  const W = (m, p) => [x0 + m.dx + s * K * p[0], ground + s * K * p[1]];
  const subject = (t) => {
    const o = {}; horseAt(M[0], t, o);
    const H = C.height || 1, neck = W(M[0], o.anchors.rider.neck), top = neck[1] - 150 * s * H;
    const body = W(M[0], o.frame.B([20, -260]));
    return { x: body[0], top, ground, rider: { x: neck[0], top, ground: top + 640 * s * H }, o };
  };
  // camera: each shot is computed live on the tracked subject; transitions blend in log-zoom
  const lead_ = 220;                                                             // the subject looks into open frame
  const camFor = (size, t) => {
    const sj = subject(t), tx = track((tt) => subject(tt).x, t, { lag: 0.8, n: 10 });
    if (size === 'close') { const r = sj.rider, ty = track((tt) => subject(tt).rider.top, t, { lag: 0.8, n: 10 }); return shotCam('close', { x: track((tt) => subject(tt).rider.x, t, { lag: 0.8, n: 10 }), top: ty, ground: ty + (r.ground - r.top) }, { lead: 120 }); }
    const ty = track((tt) => subject(tt).top, t, { lag: 0.8, n: 10 });           // the rider's bob never shakes the camera
    return shotCam(size, { x: tx, top: ty, ground: sj.ground }, { lead: lead_ });
  };
  const cam = (t) => {
    const S = P.camera;
    for (let i = 0; i < S.length; i++) {
      const [a, b] = S[i].t;
      if (t <= b) {
        if (t >= a || i === 0) return { ...camFor(S[i].size, t), size: S[i].size, hold: t >= a };
        const pb = S[i - 1].t[1], u = (t - pb) / (a - pb);
        return { ...camBlend(camFor(S[i - 1].size, t), camFor(S[i].size, t), u), size: null, hold: false };
      }
    }
    return { ...camFor(S[S.length - 1].size, t), size: S[S.length - 1].size, hold: true };
  };
  const mood = P.environment.mood;
  const render = (t) => {
    const cm = cam(t);
    const layers = backdrop(mood, { strip: ground, lampX: 1150, lampY: 250, t });
    let world = '';
    // the road behind: willow and pines; the destination: gate, peach trees, petals
    // roadside trees stand a little behind the riders (p .85): smaller, softer, they slide by slower
    const road = `<g opacity=".9">${castShadow(willowTree(x0 + 260, ground - 40, 0.62, false, 3, { t, wind: wind(t) }), x0 + 260, cm.fx)}${castShadow(sway(pineTree(x0 + 1240, ground - 40, 0.55, true, 5, { t }), x0 + 1240, ground - 40, t, 0.6), x0 + 1240, cm.fx)}</g>`;
    layers.push({ p: 0.85, svg: road });
    if (P.environment.set === 'peachGarden') {
      world += castShadow(gardenGate(gateX, ground, 0.9), gateX, cm.fx);
      [[gateX + 640, 1.0, false, 11, 'round'], [gateX + 1180, 1.1, true, 13, 'wide'], [gateX + 1760, 0.9, false, 17, 'tall']].forEach(([tx, k, f, sd, form]) => {
        world += castShadow(sway(blossomTree(tx, ground, k, f, sd, { form }), tx, ground, t, 0.5), tx, cm.fx);
      });
      world += petals(t, { n: 46, seed: 4, box: [gateX - 1100, -260, gateX + 1900, ground], depth: 'mid' });
    }
    M.slice().reverse().forEach((m) => { world += horseAt(m, t); });
    layers.push({ p: 1, svg: world });
    if (P.environment.set === 'peachGarden') {
      layers.push({ p: 0.62, svg: petals(t, { n: 30, seed: 9, box: [gateX - 900, -200, gateX + 1700, ground - 120], depth: 'far' }) });
      layers.push({ p: 1.3, svg: petals(t, { n: 12, seed: 2, box: [gateX - 1300, -300, gateX + 1300, ground + 100], depth: 'near' }) });
    }
    layers.push(...foreground(mood, { strip: ground, t, every: 640 }));
    return frame({ mood, cam: cm, layers });
  };
  const probe = (t) => { const sj = subject(t); return { t, cam: cam(t), subject: sj, frame: sj.o.frame, anchors: sj.o.anchors }; };
  return { dur, render, probe, cam, subject, D, gateX, stopX, s };
}

// ---------- Validate ----------
export function validateScene(plan, B, { fps = 30 } = {}) {
  const N = Math.round(B.dur * fps), R = {};
  const put = (k, v) => { R[k] = Math.max(R[k] ?? 0, v); };
  let prev = null, camX = [], fr = {};
  for (let i = 0; i <= N; i++) {
    const t = i / fps, p = B.probe(t), F = p.frame, A = F.A;
    for (const [k, L] of Object.entries(F.legs)) {
      if (!L.sol) continue;
      if (L.sol.clamp) put('leg over-reach frames', (R['leg over-reach frames'] ?? 0) + 1);
      if (L.stance) put('stance hoof off ground', Math.abs(L.sol.ank[1] + A.fet));
      if (prev && L.stance && prev.frame.legs[k].stance) put('hoof skate', Math.abs(L.sol.ank[0] - prev.frame.legs[k].sol.ank[0]));
    }
    const r = p.anchors.rider;
    if (r) {
      const off = Math.hypot(r.hip[0] - r.saddleSeat[0], r.hip[1] - r.saddleSeat[1]);   // rigid parenting → constant distance
      if (prev) put('rider ↔ saddle drift', Math.abs(off - prev.off));
      r.reins.forEach((rn, j) => {
        put('rein ↔ hand gap', Math.hypot(rn.a[0] - r.rawHands[j][0], rn.a[1] - r.rawHands[j][1]));
        put('rein ↔ bit gap', Math.hypot(rn.b[0] - r.bit[0], rn.b[1] - r.bit[1]));
        put('rein stretch', Math.max(0, rn.d - rn.L));
      });
      p.off = off;
    }
    // camera: screen-space jerk of the tracked point, framing on hold frames, subject visible
    const c = p.cam, sj = p.subject;
    camX.push({ c, p: [c.fx, c.fy] });   // the point at the centre of the frame: where the eye is
    if (c.hold && c.size) {
      const f = framed(c, c.size === 'close' ? sj.rider : sj, c.size), S = SHOTS[c.size];
      fr[c.size] = fr[c.size] || [Infinity, -Infinity]; fr[c.size][0] = Math.min(fr[c.size][0], f); fr[c.size][1] = Math.max(fr[c.size][1], f);
    }
    const [sx, sy] = toScreen(c, [sj.x, sj.top]);
    if (c.size !== 'close' && (sx < 0 || sx > 1920 || sy < 0 || sy > 1080)) put('subject in frame', (R['subject in frame'] ?? 0) + 1);
    prev = p;
  }
  let jerk = 0;
  // camera acceleration as the viewer sees it: the world point at the frame centre, seen by three consecutive cameras
  for (let i = 2; i < camX.length; i++) { const q = camX[i].p, [a, b, c] = [camX[i - 2], camX[i - 1], camX[i]].map((k) => toScreen(k.c, q)); jerk = Math.max(jerk, Math.hypot(c[0] - 2 * b[0] + a[0], c[1] - 2 * b[1] + a[1])); }
  R['camera jerk'] = jerk;
  R['framing (hold frames)'] = Object.entries(fr).map(([k, [a, b]]) => `${k} ${(a * 100).toFixed(1)}–${(b * 100).toFixed(1)}% (target ${(SHOTS[k].min * 100).toFixed(0)}–${(SHOTS[k].max * 100).toFixed(0)}%)`).join(' · ');
  const framingOK = Object.entries(fr).every(([k, [a, b]]) => a >= SHOTS[k].min - 1e-6 && b <= SHOTS[k].max + 1e-6);
  return plan.validation.map((g) => {
    const v = R[g.gate] ?? 0;
    const pass = g.gate.startsWith('framing') ? framingOK : v <= g.limit + 1e-9;
    return { ...g, value: typeof v === 'number' ? +v.toFixed(4) : v, pass };
  });
}

// ---------- Report ----------
export function planMarkdown(P, results = null) {
  const L = [];
  L.push(`# Scene plan: "${P.scene}"`, '', '*Generated by lantern/intel.mjs (Scene Intelligence). Every motion below is derived from these rules, then measured.*', '');
  L.push('## 1. Characters', '', '| Character | Role | Notes |', '|---|---|---|');
  P.characters.forEach((c) => L.push(`| ${c.name}${c.zh ? ' ' + c.zh : ''} | ${c.role}${c.lead ? ' (lead)' : ''} | ${c.armed ? 'carries ' + c.weapon + ' in the near hand' : c.weapon ? 'weapon stowed: both hands on the reins' : ''} |`));
  L.push('', '## 2. Objects', '', '| Object | Kind | Why it is needed |', '|---|---|---|');
  P.objects.forEach((o) => L.push(`| ${o.id} | ${o.kind}${o.coat ? ' (' + o.coat + ')' : ''}${o.type ? ' (' + o.type + ')' : ''} | ${o.why} |`));
  L.push('', '## 3. Relationships', '', '| A | Relation | B | Joint / constraint |', '|---|---|---|---|');
  P.relationships.forEach((r) => L.push(`| ${r.a} | ${r.rel} | ${r.b} | ${r.joint} |`));
  L.push('', '## 4. Physics (cause → effect)', '');
  P.physics.forEach((p) => L.push(`- ${p}`));
  L.push('', '## 5. Camera', '', '| Shot | Time (s) | Tracks | Why |', '|---|---|---|---|');
  P.camera.forEach((c) => L.push(`| ${c.size} | ${c.t[0]}–${c.t[1]} | ${c.track} | ${c.why} |`));
  L.push('', P.cameraNotes, '');
  L.push('## 6. Environment', '');
  const E = P.environment;
  L.push(`- Set: **${E.name}** (mood *${E.mood}*)${E.destination ? `; destination: ${E.destination}` : ''}`);
  L.push(`- Depth layers: ${E.layers.join(' · ')}`);
  L.push(`- Props: ${E.props.join(', ')}`);
  if (E.petals) L.push(`- Petals: ${E.petals}`);
  L.push(`- Wind: ${E.wind}; lamp: ${E.lamp}; shadows: ${E.shadows}`);
  L.push('', '## 7. Validation', '', '| Gate | Limit | Measured | Result | Why |', '|---|---|---|---|---|');
  (results || P.validation).forEach((g) => L.push(`| ${g.gate} | ${g.limit} ${typeof g.limit === 'number' ? g.unit : ''} | ${results ? g.value : '–'} | ${results ? (g.pass ? 'PASS' : '**FAIL**') : 'pending'} | ${g.why} |`));
  return L.join('\n') + '\n';
}

// ---------- CLI ----------
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2), text = args.find((a) => !a.startsWith('--')) || 'Guan Yu riding toward the Peach Garden';
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const out = opt('--out', 'lantern/samples/intel');
  mkdirSync(out, { recursive: true });
  const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const plan = planScene(text), built = buildScene(plan), results = validateScene(plan, built);
  writeFileSync(join(out, `${slug}.plan.md`), planMarkdown(plan, results));
  for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.gate.padEnd(24)} ${r.value}`);
  const { renderClip, renderStill } = await import('./clip.mjs');
  for (const st of (opt('--still', '') || '').split(',').filter(Boolean)) console.log(await renderStill(built.render(+st), join(out, `${slug}-t${st}.png`)));
  if (args.includes('--render')) console.log(await renderClip(built.render, built.dur, join(out, `${slug}.mp4`)));
  if (results.some((r) => !r.pass)) process.exitCode = 1;
}
