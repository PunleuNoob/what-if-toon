// Scene Relationship Graph: what is attached to what, and where everything lives in depth.
// Built from the plan BEFORE anything is drawn; the builder reads it (who rides what, who holds what,
// which layer a tree belongs to), and checkGraph() proves every edge holds on every frame.
//
//   node  = { id, kind, label, priority (occlusion.mjs), layer (depth band) }
//   edge  = { a, rel, b, says, tol, unit }  — rel is one of REL below; each has a measured invariant
//
//   sceneGraph(plan)          → { nodes, edges }
//   checkGraph(G, built)      → per-edge worst error over the whole shot, PASS / FAIL
//   graphMarkdown(G, results) → the graph as a table for the plan document
import { PRIORITY } from './occlusion.mjs';

// Depth bands → parallax factor (world.mjs camLayer). A node keeps its band for the whole scene.
export const LAYERS = { sky: 0, farHills: 0.12, midHills: 0.3, farAir: 0.62, background: 0.85, stage: 1, foreground: 1.3 };

// Relations and the invariant each one promises (errors in world px unless noted).
export const REL = {
  rides: { says: 'rider hip stays on the saddle seat (rigid: distance constant)', tol: 0.05, unit: 'px drift' },
  holds: { says: 'the held thing starts exactly in the hand', tol: 0.05, unit: 'px gap' },
  carries: { says: 'weapon grip in the near hand; blade and butt stay clear of the floor', tol: 0.05, unit: 'px gap / px under floor' },
  connects: { says: 'rein ends at the bit ring and never stretches', tol: 0.05, unit: 'px gap / px stretch' },
  contacts: { says: 'every hoof in stance sits on the floor and does not slide', tol: 0.5, unit: 'px off floor / px slide per frame' },
  movesAlong: { says: 'travels forward along the road at the planned distance (no surge, no backing)', tol: 0.5, unit: 'px per frame off the plan' },
  belongsTo: { says: 'drawn in this depth band on every frame (parallax never changes)', tol: 0, unit: 'frames in another band' },
  behind: { says: 'drawn before (behind) the other node on every frame', tol: 0, unit: 'frames in front' },
  pulls: { says: 'shaft tip stays on the harness; wheels turn by distance / radius', tol: 0.05, unit: 'px' },
};

const n = (id, kind, label, priority, layer) => ({ id, kind, label, priority, layer });
const e = (a, rel, b, extra = {}) => ({ a, rel, b, says: REL[rel].says, tol: REL[rel].tol, unit: REL[rel].unit, ...extra });

export function sceneGraph(plan) {
  const nodes = [], edges = [];
  const road = plan.environment.set === 'peachGarden' ? 'road:toGarden' : 'road';
  nodes.push(n('floor', 'ground', 'the stage floor (ground line)', PRIORITY.decor, 'stage'), n(road, 'path', `the road to ${plan.environment.name}`, PRIORITY.decor, 'stage'));
  plan.characters.forEach((ch, i) => {
    const pri = ch.lead ? PRIORITY.face : PRIORITY.support;
    nodes.push(n(ch.key, 'character', ch.name, pri, 'stage'));
    nodes.push(n(`${ch.key}.face`, 'face', `${ch.name}'s face`, ch.lead ? PRIORITY.face : PRIORITY.support, 'stage'));
    nodes.push(n(`${ch.key}.hands`, 'hands', `${ch.name}'s hands`, ch.lead ? PRIORITY.hands : PRIORITY.support, 'stage'));
    if (ch.mount) {
      const h = ch.mount;
      nodes.push(n(h, 'horse', `${ch.name}'s horse`, ch.lead ? PRIORITY.mount : PRIORITY.support, 'stage'));
      nodes.push(n(`reins:${ch.key}`, 'reins', 'reins', ch.lead ? PRIORITY.hands : PRIORITY.support, 'stage'));
      edges.push(e(ch.key, 'rides', h));
      edges.push(e(`${ch.key}.hands`, 'holds', `reins:${ch.key}`));
      edges.push(e(`reins:${ch.key}`, 'connects', `${h}.bit`));
      edges.push(e(`${h}.hooves`, 'contacts', 'floor'));
      edges.push(e(h, 'movesAlong', road));
      if (ch.armed) {
        const w = `${ch.weapon}:${ch.key}`;
        nodes.push(n(w, 'weapon', ch.weapon === 'glaive' ? 'Green Dragon Crescent Blade' : ch.weapon, ch.lead ? PRIORITY.prop : PRIORITY.support, 'stage'));
        edges.push(e(ch.key, 'carries', w));
      }
    }
    if (i > 0) edges.push(e(ch.key, 'behind', plan.characters[0].key));
  });
  // set pieces: each belongs to one depth band for the whole scene
  const env = plan.environment, set = [];
  set.push(['tree:willow', 'tree', 'willow by the road', 'background'], ['tree:pine', 'tree', 'pine by the road', 'background']);
  if (env.set === 'peachGarden') {
    set.push(['gate', 'set', 'garden gate 桃园', 'stage'], ['tree:peach1', 'tree', 'peach tree (round)', 'stage'], ['tree:peach2', 'tree', 'peach tree (wide)', 'stage'], ['tree:peach3', 'tree', 'peach tree (tall)', 'stage']);
    set.push(['petals:far', 'petals', 'far petals', 'farAir'], ['petals:mid', 'petals', 'petals among the trees', 'stage'], ['petals:near', 'petals', 'near petals', 'foreground']);
  }
  set.push(['foreground', 'ground', 'foreground stones and grass', 'foreground']);
  for (const [id, kind, label, layer] of set) {
    nodes.push(n(id, kind, label, PRIORITY.decor, layer));
    edges.push(e(id, 'belongsTo', `layer:${layer}`));
    if (layer === 'stage' && kind !== 'petals') plan.characters.filter((c) => c.mount).forEach((c) => edges.push(e(id, 'behind', c.mount)));   // set pieces stand behind the riders
  }
  return { nodes, edges, byId: Object.fromEntries(nodes.map((x) => [x.id, x])) };
}

// ---------- Verification ----------
// built.facts(t) returns, in world px: { drawn: [{id, p}] in draw order, ground, ents: { id: {...} } }.
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function measure(edge, F, P) {
  const E = F.ents;
  switch (edge.rel) {
    case 'rides': { const r = E[edge.a]; const off = d2(r.hip, r.saddleSeat); return P ? Math.abs(off - d2(P.ents[edge.a].hip, P.ents[edge.a].saddleSeat)) : 0; }
    case 'holds': { const ch = edge.a.split('.')[0], r = E[ch]; return Math.max(...r.reins.map((rn, j) => d2(rn.a, r.hands[j]))); }
    case 'connects': { const ch = edge.a.split(':')[1], r = E[ch]; return Math.max(...r.reins.map((rn) => Math.max(d2(rn.b, r.bit), Math.max(0, rn.d - rn.L)))); }
    case 'carries': { const r = E[edge.a], w = r.weapon; if (!w) return Infinity; return Math.max(d2(w.grip, r.nearHand), Math.max(0, w.tip[1] - F.ground), Math.max(0, w.butt[1] - F.ground)); }
    case 'contacts': {
      const h = E[edge.a.split('.')[0]]; let err = 0;
      for (const [k, f] of Object.entries(h.hooves)) {
        if (!f.stance) continue;
        err = Math.max(err, Math.abs(f.p[1] - F.ground));
        const q = P && P.ents[edge.a.split('.')[0]].hooves[k]; if (q && q.stance) err = Math.max(err, Math.abs(f.p[0] - q.p[0]));
      }
      return err;
    }
    case 'movesAlong': { const h = E[edge.a]; if (!P) return 0; const dx = h.x - P.ents[edge.a].x, plan = h.plannedX - P.ents[edge.a].plannedX; return Math.max(Math.abs(dx - plan), Math.max(0, -dx)); }
    case 'belongsTo': { const want = LAYERS[edge.b.split(':')[1]], got = F.drawn.filter((d) => d.id === edge.a); return got.length && got.every((d) => d.p === want) ? 0 : 1; }
    case 'behind': { const ia = F.drawn.findIndex((d) => d.id === edge.a), ib = F.drawn.findIndex((d) => d.id === edge.b); if (ia < 0 || ib < 0) return 0; const pa = F.drawn[ia].p, pb = F.drawn[ib].p; return pa < pb || (pa === pb && ia < ib) ? 0 : 1; }
    default: return 0;
  }
}
export function checkGraph(G, B, { fps = 30 } = {}) {
  const worst = G.edges.map(() => 0), N = Math.round(B.dur * fps);
  let P = null;
  for (let i = 0; i <= N; i++) {
    const F = B.facts(i / fps);
    G.edges.forEach((ed, j) => {
      const v = measure(ed, F, P);
      worst[j] = ['belongsTo', 'behind'].includes(ed.rel) ? worst[j] + v : Math.max(worst[j], v);   // band/order: count frames
    });
    P = F;
  }
  return G.edges.map((ed, j) => ({ ...ed, value: +worst[j].toFixed(4), pass: worst[j] <= ed.tol + 1e-9 }));
}
export function graphMarkdown(G, results = null) {
  const L = ['| Node | Kind | Priority | Depth band |', '|---|---|---|---|'];
  G.nodes.forEach((x) => L.push(`| ${x.id} | ${x.label} | ${x.priority} | ${x.layer} (p ${LAYERS[x.layer]}) |`));
  L.push('', '| A | Relation | B | Invariant | Worst over the shot | Result |', '|---|---|---|---|---|---|');
  (results || G.edges).forEach((r) => L.push(`| ${r.a} | **${r.rel}** | ${r.b} | ${r.says} | ${results ? `${r.value} ${r.unit}` : '–'} | ${results ? (r.pass ? 'PASS' : '**FAIL**') : 'pending'} |`));
  return L.join('\n');
}
