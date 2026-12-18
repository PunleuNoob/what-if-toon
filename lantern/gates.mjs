// Motion gates for every rig (motion-physics.md): measured over a full eased journey, never eyeballed.
//   node lantern/gates.mjs            → table of all rigs; exit code 1 if any gate fails
import { walkDistance, walkPose, GAITS, GAIT_ORDER, LEG, CAST, POSES, jointViolations, secondary, SECONDARY, puppet, EMOTIONS, emotionGait } from './lantern.mjs';
import { report as poseReport, silhouettes, SIL_ALIKE } from './posetest.mjs';
import { walk, WALK_DUR, poseFlow } from './scenes.mjs';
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
function humanGait(k, emo = null, quiet = false) {
  const g = emo ? emotionGait(k, emo) : GAITS[k], S = g.stride, R = { over: 0, pop: 0, air: 0, n: 0, arms: true }, fails = [];
  let prev = null;
  for (let d = 0; d <= 6 * S; d += 0.5) {
    const P = walkPose(d, k, 'stand', emo), hipH = LEG.ankleY - LEG.hipY - P.bob;
    const L = P.lean * Math.PI / 180;
    P.feet.forEach(([fx, fy], i) => { const px = (i ? 8 : -8) * Math.cos(L), py = (i ? 8 : -8) * Math.sin(L); R.over = Math.max(R.over, Math.hypot(fx - (P.shift || 0) - px, hipH + fy - py) - REACH_H); });   // from each leg's own (shifted, leaned) hip
    if (prev != null) R.pop = Math.max(R.pop, Math.abs(P.bob - prev) / 0.5);
    prev = P.bob; R.n++; if (P.air) R.air++;
  }
  const c = walkPose(2 * S * 2 + (g.pump ? 2 * S * (((g.duty + 0.5) / 2) - 0.5) : 0), k, 'stand', emo);   // near contact (walks) / flight before it (runs)
  const c2 = walkPose(2 * S * 2 + S + (g.pump ? 2 * S * (((g.duty + 0.5) / 2) - 0.5) : 0), k, 'stand', emo);   // half a cycle later
  R.arms = c.arms[2] - c2.arms[2] < c.arms[0] - c2.arms[0];   // swing phase, independent of the pose's resting arm offsets
  const airShare = R.air / R.n;
  if (R.over > 0.5) fails.push('over-reach');
  if (R.pop > 2) fails.push('pop');
  if (g.pump ? airShare < 0.05 || airShare > 0.45 : airShare > 0) fails.push('flight');
  if (!R.arms) fails.push('arm phase');
  if (quiet) return { fails, R, airShare };
  console.log(`${fails.length ? 'FAIL' : 'PASS'}  ${(k + ' (human)').padEnd(26)} over-reach ${Math.max(0, R.over).toFixed(2)} · pop ${R.pop.toFixed(2)}/unit · airborne ${(airShare * 100).toFixed(0)}% · arms ${R.arms ? 'opposite' : 'WRONG'}${fails.length ? '  ← ' + fails.join(', ') : ''}`);
  return !fails.length;
}
console.log('');
for (const k of GAIT_ORDER) ok = humanGait(k) && ok;
// emotional gaits ("walking + angry", …): every gait × every emotion keeps the same physics
{
  const bad = []; let n = 0, worst = 0;
  for (const e of Object.keys(EMOTIONS)) for (const k of GAIT_ORDER) { const r = humanGait(k, e, true); n++; worst = Math.max(worst, r.R.pop); if (r.fails.length) bad.push(`${k}+${e}: ${r.fails.join('/')}`); }
  console.log(`${bad.length ? 'FAIL' : 'PASS'}  ${'emotional gaits'.padEnd(26)} ${Object.keys(EMOTIONS).length} emotions × ${GAIT_ORDER.length} gaits = ${n} · worst pop ${worst.toFixed(2)}/unit${bad.length ? '  ← ' + bad.slice(0, 4).join(', ') : ''}`);
  ok = !bad.length && ok;
}

// Puppet physics:
//  - joint limits: every authored pose, for every cast member, and every gait frame stays inside
//    JOINT_LIMITS with no forearm crossing the trunk (puppet() also clamps as a safety net)
//  - foot lock (rendered): in the walk test every planted ankle keeps its stage position (≤ 0.5 px) until
//    it lifts; in the pose flow the planted (far) foot stays put while Guan Yu steps into guard and lunge
//  - weight transfer: walking hips lean over the loaded foot (hip speed varies ≤ 25% at cruise); in the
//    lunge the hips sit nearer the front foot (≥ 55% of the way from the back foot)
//  - secondary motion: every channel inside its clamp, and settled (≤ 0.3) once the body has stopped
console.log('');
{
  let n = 0, worst = '';
  for (const c of Object.values(CAST)) for (const [k, P] of Object.entries(POSES)) { const v = jointViolations(P, c); if (v.length) { n++; worst ||= `${c.name} ${k} ${v[0].joint}`; } }
  for (const c of Object.values(CAST)) for (const g of GAIT_ORDER) for (let d = 0; d < 4 * GAITS[g].stride; d += 2) { const v = jointViolations(walkPose(d, g), c); if (v.length) { n++; worst ||= `${c.name} ${g} ${v[0].joint}`; break; } }
  console.log(`${n ? 'FAIL' : 'PASS'}  ${'joint limits'.padEnd(26)} ${Object.keys(POSES).length} poses × ${Object.keys(CAST).length} cast + ${GAIT_ORDER.length} gaits · violations ${n}${n ? '  ← ' + worst : ''}`);
  ok = !n && ok;
}
{
  // rendered foot lock, walk test
  const track = {}; let drift = 0, stances = 0;
  for (let f = 0; f <= WALK_DUR * FPS; f++) {
    const out = {}; walk(f / FPS, {}, { out });
    for (const [who, O] of Object.entries(out)) {
      const F = O.pose._F || []; track[who] ||= [null, null];
      F.forEach((ft, i) => {
        if (ft.stance) { const a = O.ankles[i]; if (!track[who][i]) { track[who][i] = a; stances++; } else drift = Math.max(drift, Math.hypot(a[0] - track[who][i][0], a[1] - track[who][i][1])); }
        else track[who][i] = null;
      });
    }
  }
  // planted foot through Guan Yu's stand → guard → lunge blends (t 6.4 – 10.4)
  let pd = 0, ref = null, ratio = 1;
  for (let t = 6.4; t <= 10.4; t += 1 / FPS) {
    const out = {}; poseFlow(t, { out }); const O = out['Guan Yu'], a = O.ankles[0];
    if (!ref) ref = a; else pd = Math.max(pd, Math.abs(a[0] - ref[0]), Math.abs(a[1] - ref[1]));
  }
  { const out = {}; puppet(CAST.guanYu, { pose: 'lunge', out: (out.o = {}) }); const [b, f] = out.o.ankles, h = out.o.hip; ratio = (h[0] - b[0]) / (f[0] - b[0]); }
  const fails = [];
  if (drift > 0.5) fails.push('walk foot drift');
  if (pd > 0.5) fails.push('planted foot drift');
  if (ratio < 0.55) fails.push('lunge weight');
  console.log(`${fails.length ? 'FAIL' : 'PASS'}  ${'foot lock + weight'.padEnd(26)} walk: ${stances} stances, max drift ${drift.toFixed(3)} px · pose flow planted foot drift ${pd.toFixed(3)} px · lunge hips ${(ratio * 100).toFixed(0)}% toward the front foot${fails.length ? '  ← ' + fails.join(', ') : ''}`);
  ok = !fails.length && ok;
}
{
  // weight transfer while walking: hip speed variation at cruise
  const g = 'walk', S = GAITS[g].stride; let mn = Infinity, mx = -Infinity;
  for (let d = 4 * S; d < 6 * S; d += 1) { const v = (d + 1 + walkPose(d + 1, g).shift) - (d + walkPose(d, g).shift); mn = Math.min(mn, v); mx = Math.max(mx, v); }
  const surge = Math.max(1 - mn, mx - 1);
  // secondary motion on Guan Yu in the walk test: limits during the walk, settled after the stop
  const c = CAST.guanYu, k = 0.62 * c.height, Dw = (tt) => walkDistance(tt - 0.45, { dur: 4.8, dist: 1040 / k, gait: 'stride' });
  const smp = (tt) => ({ x: k * Dw(tt), scale: k, pose: walkPose(Dw(tt), 'stride') });
  let peak = { beard: 0, hat: 0, sleeve: 0, hem: 0, weapon: 0 }, rest = 0, over = '';
  for (let t = 0.2; t <= 8; t += 0.1) {
    const q = secondary(c, smp, t);
    const v = { beard: q.beard, hat: q.hat, sleeve: Math.max(...q.sleeve.map(Math.abs)), hem: q.hem, weapon: q.weapon };
    for (const ch in v) { peak[ch] = Math.max(peak[ch], Math.abs(v[ch])); if (Math.abs(v[ch]) > SECONDARY[ch].max) over = ch; }
    if (t > 6.9) rest = Math.max(rest, ...Object.values(v).map(Math.abs));
  }
  const fails = [];
  if (surge > 0.25) fails.push('surge');
  if (over) fails.push(over + ' over clamp');
  if (rest > 0.3) fails.push('not settled');
  if (peak.beard < 0.5 || peak.hem < 0.5) fails.push('no secondary response');
  console.log(`${fails.length ? 'FAIL' : 'PASS'}  ${'weight + secondary'.padEnd(26)} walk hip speed ±${(surge * 100).toFixed(0)}% · peaks: beard ${peak.beard.toFixed(1)}° hat ${peak.hat.toFixed(1)}° sleeve ${peak.sleeve.toFixed(1)} hem ${peak.hem.toFixed(1)} weapon ${peak.weapon.toFixed(1)}° · at rest ${rest.toFixed(2)}${fails.length ? '  ← ' + fails.join(', ') : ''}`);
  ok = !fails.length && ok;
}
// Pose system (posetest.mjs): every pose entered from idle, held and released; related poses chained
// (Ready → Lunge → Recover, Bow → Salute, Kneel → Kowtow → Rise, Fall → Get up, …); emotion combinations;
// jumps and leaps through their four phases. No joint outside its limits, no frame off the smooth curve
// through its neighbours (snap), planted feet still, feet on the floor, nothing through it, jump apex 25–40 px.
// Silhouettes: every pose drawn solid black; no two (except idle = stand) overlap more than SIL_ALIKE, and the
// pairs named in the brief (think/grief, rage/jump, beckon/shade) stay well apart.
console.log('');
{
  const { rows, jumps, bad } = poseReport(), w = (k) => rows.reduce((m, r) => Math.max(m, r[k]), 0);
  console.log(`${bad.filter((b) => !/^(jump|leap) /.test(b)).length ? 'FAIL' : 'PASS'}  ${'pose transitions'.padEnd(26)} ${rows.length} sequences × idle→pose→idle, chains, emotions · joint violations ${rows.filter((r) => r.viol.length).length} · worst snap ${w('spike').toFixed(2)} px · planted drift ${w('drift').toFixed(3)} px · feet lift ${w('lift').toFixed(2)} px · sink ${w('sink').toFixed(2)} px${bad.length ? '  ← ' + bad[0] : ''}`);
  const jb = jumps.filter((j) => j.fails.length), ap = jumps.map((j) => j.apex);
  console.log(`${jb.length ? 'FAIL' : 'PASS'}  ${'jump + leap phases'.padEnd(26)} apex clearance ${Math.min(...ap).toFixed(1)}–${Math.max(...ap).toFixed(1)} px (25–40 at 200 px) · feet off floor outside the flight ${Math.max(...jumps.map((j) => j.groundOff)).toFixed(2)} px · worst snap ${Math.max(...jumps.map((j) => j.spike)).toFixed(2)} px${jb.length ? '  ← ' + jb[0].kind + ' ' + jb[0].c + ': ' + jb[0].fails[0] : ''}`);
  ok = !bad.length && ok;
  const { pairs } = await silhouettes(null), alike = pairs.filter(([a, b, v]) => v > SIL_ALIKE && a !== 'idle' && b !== 'idle');
  const brief = [['think', 'grief'], ['rage', 'jump'], ['beckon', 'shade']].map(([a, b]) => [a, b, pairs.find(([x, y]) => (x === a && y === b) || (x === b && y === a))[2]]);
  const bf = alike.length || brief.some((q) => q[2] > 0.6);
  console.log(`${bf ? 'FAIL' : 'PASS'}  ${'silhouettes'.padEnd(26)} ${pairs.length} pairs · most alike ${pairs.filter(([a, b]) => a !== 'idle' && b !== 'idle')[0].slice(0, 2).join('/')} ${pairs.filter(([a, b]) => a !== 'idle' && b !== 'idle')[0][2].toFixed(2)} (limit ${SIL_ALIKE}) · ${brief.map(([a, b, v]) => `${a}/${b} ${v.toFixed(2)}`).join(' · ')}${alike.length ? '  ← ' + alike.map(([a, b]) => a + '/' + b).join(', ') : ''}`);
  ok = !bf && ok;
}
console.log(ok ? '\nAll gates pass.' : '\nSome gates FAIL.');
if (!ok) process.exitCode = 1;
