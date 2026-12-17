// Motion gates for every rig (motion-physics.md): measured over a full eased journey, never eyeballed.
//   node lantern/gates.mjs            → table of all rigs; exit code 1 if any gate fails
import { walkDistance, CAST } from './lantern.mjs';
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
console.log(ok ? '\nAll gates pass.' : '\nSome gates FAIL.');
if (!ok) process.exitCode = 1;
