// Visual Quality Gate: run on every frame BEFORE rendering; a scene that fails is not rendered.
// Eight questions, each answered by a measurement (screen px at 1920×1080 unless noted):
//   1 recognisable   named characters' faces ≥ 40 px tall, ≤ 10% covered, inside the frame
//   2 connected      every attachment edge of the relationship graph holds (rides, holds, connects, pulls)
//   3 grounded       hooves (and wheels) in contact sit on the floor and do not slide
//   4 weapons        each carried weapon's grip is in the hand; blade and butt stay above the floor
//   5 not hidden     nothing of lower priority covers the face > 10%, hands / props > 30%, the mount > 60%
//   6 scale          every puppet and animal is drawn at the scene scale × its bible height (± 1%)
//   7 rods           no control rods on screen in Cinematic mode (Theater mode shows them on purpose)
//   8 composition    shot sizes hold their framing; headroom, lead room and the subject stay in frame
import { STAGE } from './lantern.mjs';
import { toScreen, SHOTS, framed } from './world.mjs';
import { coverage, COVER_LIMIT } from './occlusion.mjs';

const HEADROOM = { wide: 0.56, medium: 0.4, close: 0.15 };   // max empty frame above the subject's top
export function qualityGate(plan, B, graphResults, { fps = 30 } = {}) {
  const G = plan.graph, N = Math.round(B.dur * fps);
  const R = { faceMin: Infinity, faceOut: 0, cover: { 1: 0, 2: 0, 3: 0, 4: 0 }, coverRaw: { 1: 0, 2: 0, 3: 0, 4: 0 }, worst: {}, scale: 0, rods: 0, frames: 0, fr: {}, head: {}, lead: 1, out: 0 };
  const leads = plan.characters.filter((c) => G.byId[`${c.key}.face`]?.priority === 1).map((c) => c.key);
  for (let i = 0; i <= N; i++) {
    const t = i / fps;
    for (const resolve of [true, false]) {
      const F = B.facts(t, { resolve }), cm = F.cam;
      // occluders above each protected target, lower priority only
      const idx = Object.fromEntries(F.drawn.map((d, j) => [d.id, j]));
      for (const pr of F.prot) {
        const at = idx[pr.drawId];                                   // the target is drawn inside this draw
        const occ = F.drawn.slice(at + 1).flatMap((d) => (G.byId[d.id] && G.byId[d.id].priority > pr.pri ? d.occ : []));
        const c = coverage(pr.shape, occ), key = resolve ? 'cover' : 'coverRaw';
        if (pr.pri <= 4 && c > R[key][pr.pri]) { R[key][pr.pri] = c; if (resolve) R.worst[pr.pri] = `${pr.id} at ${t.toFixed(2)} s`; }
      }
      if (!resolve) continue;
      // 1 faces
      for (const k of leads) {
        const f = F.ents[k].face, c = toScreen(cm, f.c), h = 2 * f.r * cm.z;
        R.faceMin = Math.min(R.faceMin, h);
        if (c[0] < 0 || c[0] > 1920 || c[1] < 0 || c[1] > 1080) R.faceOut++;
      }
      // 6 scale
      for (const e of Object.values(F.ents)) if (e.scale) R.scale = Math.max(R.scale, Math.abs(e.scale.measured / e.scale.expected - 1));
      // 7 rods
      if (STAGE.mode !== 'theater') R.rods += (F.svg().match(/class="rod"/g) || []).length;
      // 8 composition (hold frames)
      const sj = B.subject(t);
      if (cm.hold && cm.size) {
        const subj = cm.size === 'close' ? sj.rider : sj, f = framed(cm, subj, cm.size), top = toScreen(cm, [subj.x, subj.top])[1] / 1080;
        const a = R.fr[cm.size] || [Infinity, -Infinity]; R.fr[cm.size] = [Math.min(a[0], f), Math.max(a[1], f)];
        R.head[cm.size] = Math.max(R.head[cm.size] || 0, top);
        // lead room: while moving, the face sits behind the centre so the frame opens ahead of it
        if (B.D(t + 0.05) - B.D(t - 0.05) > 1) { const fx = toScreen(cm, F.ents[leads[0]].face.c)[0] / 1920; R.lead = Math.min(R.lead, 1 - fx); }
      }
      const [sx, sy] = toScreen(cm, [sj.x, sj.top]);
      if (cm.size !== 'close' && (sx < 0 || sx > 1920 || sy < 0 || sy > 1080)) R.out++;
      R.frames++;
    }
  }
  const gr = (rels) => graphResults.filter((r) => rels.includes(r.rel));
  const worstOf = (rs) => (rs.length ? Math.max(...rs.map((r) => r.value)) : 0), okOf = (rs) => rs.every((r) => r.pass);
  const frOK = Object.entries(R.fr).every(([k, [a, b]]) => a >= SHOTS[k].min - 1e-6 && b <= SHOTS[k].max + 1e-6);
  const headOK = Object.entries(R.head).every(([k, v]) => v <= HEADROOM[k]);
  const pct = (x) => (x * 100).toFixed(1) + '%';
  return [
    { q: 'Are important characters recognisable?', value: `face ≥ ${R.faceMin.toFixed(0)} px tall · out of frame ${R.faceOut} frames · covered ≤ ${pct(R.cover[1])}`, pass: R.faceMin >= 40 && R.faceOut === 0 && R.cover[1] <= COVER_LIMIT[1] },
    { q: 'Are vehicles and mounts physically connected?', value: `${gr(['rides', 'holds', 'connects', 'pulls']).length} attachment edges · worst ${worstOf(gr(['rides', 'holds', 'connects', 'pulls']))} px`, pass: okOf(gr(['rides', 'holds', 'connects', 'pulls'])) },
    { q: 'Are hooves and wheels touching the ground?', value: `worst ${worstOf(gr(['contacts']))} px off the floor / sliding; travel off plan ${worstOf(gr(['movesAlong']))} px/frame`, pass: okOf(gr(['contacts', 'movesAlong'])) },
    { q: 'Are weapons attached correctly?', value: gr(['carries']).length ? `${gr(['carries']).map((r) => r.b).join(', ')}: grip gap / under-floor ${worstOf(gr(['carries']))} px` : 'no weapons carried', pass: okOf(gr(['carries'])) },
    { q: 'Are foreground objects hiding important actions?', value: `face ${pct(R.cover[1])} (raw ${pct(R.coverRaw[1])}) · hands/props ${pct(R.cover[2])} (raw ${pct(R.coverRaw[2])}) · mount ${pct(R.cover[3])} (raw ${pct(R.coverRaw[3])}); limits 10 / 30 / 60%`, pass: [1, 2, 3, 4].every((k) => R.cover[k] <= COVER_LIMIT[k]), detail: R.worst },
    { q: 'Are all characters drawn at consistent scales?', value: `worst deviation from scene scale × bible height ${pct(R.scale)}`, pass: R.scale <= 0.01 },
    { q: 'Are there unintended control rods?', value: STAGE.mode === 'theater' ? 'Theater mode: rods intended' : `${R.rods} rod(s) drawn over ${R.frames} frames`, pass: STAGE.mode === 'theater' || R.rods === 0 },
    { q: 'Is the composition suitable for the shot type?', value: Object.entries(R.fr).map(([k, [a, b]]) => `${k} ${pct(a)}–${pct(b)} (target ${(SHOTS[k].min * 100).toFixed(0)}–${(SHOTS[k].max * 100).toFixed(0)}%), headroom ${pct(R.head[k])} (≤ ${(HEADROOM[k] * 100).toFixed(0)}%)`).join(' · ') + ` · lead room ≥ ${pct(R.lead)} · subject out ${R.out} frames`, pass: frOK && headOK && R.lead >= 0.4 && R.out === 0 },
  ];
}
export function qualityMarkdown(Q) {
  const L = ['| Question | Measured | Result |', '|---|---|---|'];
  Q.forEach((g) => L.push(`| ${g.q} | ${g.value}${g.detail && Object.keys(g.detail).length ? ' — worst: ' + Object.entries(g.detail).map(([k, v]) => `P${k} ${v}`).join(', ') : ''} | ${g.pass ? 'PASS' : '**FAIL**'} |`));
  return L.join('\n');
}
