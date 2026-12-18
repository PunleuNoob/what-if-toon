// Motion gates for every rig (motion-physics.md): measured over a full eased journey, never eyeballed.
//   node lantern/gates.mjs            → table of all rigs; exit code 1 if any gate fails
import { walkDistance, walkPose, GAITS, GAIT_ORDER, LEG, CAST } from './lantern.mjs';
import { horse, carriage, CART_TYPES, ANIMALS } from './mount.mjs';

const FPS = 30, DUR = 7, DIST = 2400;
const ease = (t) => walkDistance(t, { dur: DUR, dist: DIST, ease: 1.2, gait: { stride: 1 } });
const LIMIT = { skate: 0.5, contact: 0.5, clamp: 0, hitch: 0.01, slip: 0.01, rein: 0.01, stretch: 0, bodyStep: 4 };

function run(label, draw) {
  const R = { skate: 0, contact: 0, clamp: 0, hitch: 0, slip: 0, rein: 0, stretch: 0, bodyStep: 0 };
  let prev = null;
  for (let i = 0; i <= DUR * FPS; i++) {
    const t = i / FPS, d = ease(t), v = (ease(t + 0.02) - ease(t - 0.02)) / 0.04, k = Math.min(1, v / (DIST / (DUR - 1.2)));
    const o = {}; draw(d, k, o, t);
    const frames = o.team ? o.team.map((m) => m.F) : [o.frame];
    frames.forEach((F, j) => {
      for (const [key, L] of Object.entries(F.legs)) {
        if (L.sol.clamp) R.clamp++;
        if (L.stance) R.contact = Math.max(R.contact, Math.abs(L.sol.ank[1] + F.A.fet));
        if (prev && L.stance && prev.frames[j].legs[key].stance) R.skate = Math.max(R.skate, Math.abs(L.sol.ank[0] - prev.frames[j].legs[key].sol.ank[0]));
      }
      if (prev) R.bodyStep = Math.max(R.bodyStep, Math.abs(F.dyH - prev.frames[j].dyH));
    });
    if (o.team) {
      R.hitch = Math.max(R.hitch, Math.hypot(o.tip[0] - o.hitch[0], o.tip[1] - o.hitch[1]));
      if (prev) R.slip = Math.max(R.slip, Math.abs(((o.cart.wheel - prev.o.cart.wheel) * Math.PI) / 180 * o.cart.r - (o.cart.ax - prev.o.cart.ax)));
      const hands = o.ppl.driver?.hands || [];
      o.reins.forEach((rn, j) => {
        R.rein = Math.max(R.rein, Math.hypot(rn.a[0] - hands[j % 2][0], rn.a[1] - hands[j % 2][1]), Math.hypot(rn.b[0] - o.team[j].an.bit[0], rn.b[1] - o.team[j].an.bit[1]));
        R.stretch = Math.max(R.stretch, rn.d - rn.L);
      });
    } else if (o.anchors?.rider) {
      const r = o.anchors.rider;
      r.reins.forEach((rn, j) => { R.rein = Math.max(R.rein, Math.hypot(rn.a[0] - r.rawHands[j][0], rn.a[1] - r.rawHands[j][1]), Math.hypot(rn.b[0] - r.bit[0], rn.b[1] - r.bit[1])); R.stretch = Math.max(R.stretch, rn.d - rn.L); });
    }
    prev = { frames, o };
  }
  const fails = Object.entries(R).filter(([k, v]) => v > LIMIT[k] + 1e-9).map(([k]) => k);
  console.log(`${fails.length ? 'FAIL' : 'PASS'}  ${label.padEnd(26)} skate ${R.skate.toFixed(3)} · contact ${R.contact.toFixed(3)} · over-reach ${R.clamp} · hitch gap ${R.hitch.toFixed(4)} · wheel slip ${R.slip.toFixed(4)} · rein ends ${R.rein.toFixed(4)} · stretch ${Math.max(0, R.stretch).toFixed(3)} · body step ${R.bodyStep.toFixed(2)}${fails.length ? '  ← ' + fails.join(', ') : ''}`);
  return !fails.length;
}

let ok = true;
for (const g of ['walk', 'trot']) ok = run(`horse + rider (${g})`, (d, k, o) => horse('chestnut', { dist: d, gait: g, liftK: k, rider: CAST.guanYu, out: o })) && ok;
ok = run('mule (walk)', (d, k, o) => horse('mule', { dist: d, gait: 'walk', liftK: k, out: o })) && ok;
ok = run('ox (walk)', (d, k, o) => horse('ox', { dist: d, gait: 'walk', liftK: k, out: o })) && ok;
for (const [type, T] of Object.entries(CART_TYPES)) {
  const gaits = T.animal === 'horse' ? ['walk', 'trot'] : ['walk'];
  for (const g of gaits) ok = run(`${type} cart (${g})`, (d, k, o, t) => carriage(type, { dist: d, gait: g, liftK: k, t, driver: CAST.luZhi, passenger: T.team > 1 ? null : CAST.liuBei, crew: type === 'war' ? CAST.guanYu : null, out: o })) && ok;
}

// ---------- Gait quality (horse animation): coordination, contact, steadiness, ground speed ----------
// Steady travel over 3 strides. Footfall order: walk = lateral sequence LH → LF → RH → RF, a quarter
// stride apart; trot = diagonal pairs (LH+RF, RH+LF) land together. Support: ≥ 2 hooves down at a walk
// and trot. Bounce: withers rise-and-fall ≤ 3% (walk) / 5% (trot) of withers height, so the stage stays
// theatrical. Rider: the head travels no more than the saddle (the torso absorbs the pitch). Ground
// speed: the withers advance exactly with distance (≤ 0.6 units/frame of surge).
import { horseFrame } from './mount.mjs';
const GLIM = { walk: { bounce: 0.03, order: 0.04 }, trot: { bounce: 0.05, order: 0.04 } };
function gaitQuality(kind, gait) {
  const A = ANIMALS[kind], g = A.gaits[gait], N = 3 * 60, step = (3 * g.cycle) / N;
  const down = [], R = { support: 9, bounce: 0, surge: 0, order: 0, head: 0, saddle: 0 };
  let prev = null; const ys = [], hs = [], ss = [];
  for (let i = 0; i <= N; i++) {
    const d = i * step, F = horseFrame(d, g, A);
    const st = Object.entries(F.legs).filter(([, L]) => L.stance).map(([k]) => k);
    R.support = Math.min(R.support, st.length);
    if (prev) for (const k of st) if (!prev.st.includes(k)) down.push({ k, ph: (d / g.cycle) % 1 });
    const w = F.B(A.withers), cx = F.B([(A.front.pivot[0] + A.hind.pivot[0]) / 2, (A.front.pivot[1] + A.hind.pivot[1]) / 2]); ys.push(w[1]);
    if (prev) R.surge = Math.max(R.surge, Math.abs((cx[0] - prev.cx[0]) - step));   // body centre: what the eye reads as ground speed
    // rider head = saddle point + torso (260 units up) counter-rotated 60% of the pitch
    const sd = F.B(A.saddle), lean = (-0.6 * F.pitch + F.pitch) * Math.PI / 180;   // net torso tilt in the world
    ss.push(sd[1]); hs.push(sd[1] - 260 * Math.cos(lean) / A.K);
    prev = { st, w, cx };
  }
  const rng_ = (a) => Math.max(...a) - Math.min(...a);
  R.bounce = rng_(ys) / (-A.withers[1] + A.fet); R.head = rng_(hs); R.saddle = rng_(ss);
  // footfall order: touchdowns sorted by phase in one stride
  const first = {}; for (const e of down) if (!(e.k in first)) first[e.k] = e.ph;
  const want = gait === 'walk' ? { LH: 0, LF: 0.25, RH: 0.5, RF: 0.75 } : { LH: 0, RF: 0, RH: 0.5, LF: 0.5 };
  const base = first.LH; for (const [k, v] of Object.entries(want)) { const got = (((first[k] - base) % 1) + 1) % 1, err = Math.min(Math.abs(got - v), 1 - Math.abs(got - v)); R.order = Math.max(R.order, err); }
  const L = GLIM[gait], fails = [];
  if (R.support < 2) fails.push('support'); if (R.bounce > L.bounce) fails.push('bounce'); if (R.order > L.order) fails.push('footfall order');
  if (R.surge > 0.6) fails.push('ground speed'); if (R.head > R.saddle + 0.5) fails.push('rider head');
  console.log(`${fails.length ? 'FAIL' : 'PASS'}  ${(kind + ' ' + gait + ' gait').padEnd(26)} footfalls ${Object.entries(first).sort((a, b) => ((a[1] - base + 1) % 1) - ((b[1] - base + 1) % 1)).map(([k]) => k).join('→')} (order err ${R.order.toFixed(3)}) · min support ${R.support} · bounce ${(R.bounce * 100).toFixed(2)}% · surge ${R.surge.toFixed(3)} · saddle ${R.saddle.toFixed(1)} / head ${R.head.toFixed(1)}${fails.length ? '  ← ' + fails.join(', ') : ''}`);
  return !fails.length;
}
console.log('');
for (const [kind, gaits] of [['horse', ['walk', 'trot']], ['mule', ['walk']], ['ox', ['walk']]]) for (const g of gaits) ok = gaitQuality(kind, g) && ok;

// Human gaits (puppet units, over 3 full cycles, 0.5-unit steps):
//  - over-reach: hip → target ankle never longer than the leg (IK never has to clamp a planted foot)
//  - pop: hip height never jumps more than 2 units per unit travelled (no snap at heel strike)
//  - air: walks never leave the ground; jog/run/sprint have a flight phase of 5–45% of the cycle
//  - arms: at a near-foot contact the near arm is behind the far arm (opposite to the legs)
const REACH_H = 219.4;
function humanGait(k) {
  const g = GAITS[k], S = g.stride, R = { over: 0, pop: 0, air: 0, n: 0, arms: true }, fails = [];
  let prev = null;
  for (let d = 0; d <= 6 * S; d += 0.5) {
    const P = walkPose(d, k), hipH = LEG.ankleY - LEG.hipY - P.bob;
    P.feet.forEach(([fx, fy]) => { R.over = Math.max(R.over, Math.hypot(fx, hipH + fy) - REACH_H); });
    if (prev != null) R.pop = Math.max(R.pop, Math.abs(P.bob - prev) / 0.5);
    prev = P.bob; R.n++; if (P.air) R.air++;
  }
  const c = walkPose(2 * S * 2 + (g.pump ? 2 * S * (((g.duty + 0.5) / 2) - 0.5) : 0), k);   // near contact (walks) / flight before it (runs)
  R.arms = c.arms[2] < c.arms[0];
  const airShare = R.air / R.n;
  if (R.over > 0.5) fails.push('over-reach');
  if (R.pop > 2) fails.push('pop');
  if (g.pump ? airShare < 0.05 || airShare > 0.45 : airShare > 0) fails.push('flight');
  if (!R.arms) fails.push('arm phase');
  console.log(`${fails.length ? 'FAIL' : 'PASS'}  ${(k + ' (human)').padEnd(26)} over-reach ${Math.max(0, R.over).toFixed(2)} · pop ${R.pop.toFixed(2)}/unit · airborne ${(airShare * 100).toFixed(0)}% · arms ${R.arms ? 'opposite' : 'WRONG'}${fails.length ? '  ← ' + fails.join(', ') : ''}`);
  return !fails.length;
}
console.log('');
for (const k of GAIT_ORDER) ok = humanGait(k) && ok;
console.log(ok ? '\nAll gates pass.' : '\nSome gates FAIL.');
if (!ok) process.exitCode = 1;
