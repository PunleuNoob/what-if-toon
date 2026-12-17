// Design previews: enlarged characters, horses and set pieces with their construction details
// (rods, rivets, pivots, QA overlays). NOT episode frames: every sheet carries a "Design preview"
// plaque so it can never be cut into a video by mistake. Rendered in Traditional Theater mode
// so the rods show. Usage: node lantern/render.mjs --previews <outDir> [names]
import { CAST, POSES, blendPose, puppet, stage, svg, INK, GOLD } from './lantern.mjs';
import { horse, carriage, CART_TYPES } from './mount.mjs';
import { blossomTree, willowTree, pineTree, bamboo, TREE_FORMS, BLOOM } from './trees.mjs';
import { walk } from './scenes.mjs';
const { liuBei, guanYu, zhangFei, zhangJue, emperorLing, zhangRang, caoCao, luZhi } = CAST;
const label = (x, y, text, size = 34) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Cormorant Garamond', serif" font-weight="700" font-size="${size}" fill="#2B1A0E">${text}</text>`;
export const plaque = (title) => `<g transform="translate(40,34)"><rect width="${Math.max(520, title.length * 19 + 80)}" height="92" rx="6" fill="#2B1A0E" fill-opacity=".92" stroke="${GOLD}" stroke-width="2"/>` +
  `<text x="24" y="38" font-family="'Cormorant Garamond', serif" font-style="italic" font-weight="600" font-size="28" fill="${GOLD}">Design preview · not for episodes</text>` +
  `<text x="24" y="76" font-family="'Cormorant Garamond', serif" font-weight="700" font-size="34" fill="#F3E4C5">${title}</text></g>`;

// each row is clipped to its own band so rods and shadows never cross into the next row
const row = (y0, y1, inner) => { const k = `row${y0}`; return `<clipPath id="${k}"><rect x="-10" y="${y0}" width="1940" height="${y1 - y0}"/></clipPath><g clip-path="url(#${k})">${inner}</g>`; };
const shelf = (y) => `<rect x="-10" y="${y}" width="1940" height="44" fill="#7D582E" stroke="${INK}" stroke-width="2"/>`;
export function castSheet() {
  const order = [liuBei, guanYu, zhangFei, caoCao, zhangJue, emperorLing, zhangRang, luZhi];
  let b = stage('amber', { strip: 2000, hills: false, lampY: 400 });
  [[0, 515], [545, 1010]].forEach(([y0, y], r) => {
    let inner = '';
    order.slice(r * 4, r * 4 + 4).forEach((c, i) => { inner += puppet(c, { x: 330 + i * 430, y, s: 0.54, pose: c === emperorLing ? 'stand' : c === zhangRang ? 'sleeves' : 'weapon' }); });
    b += row(y0, y + 4, inner) + shelf(y);
    order.slice(r * 4, r * 4 + 4).forEach((c, i) => { b += label(350 + i * 430, y + 34, `${c.name} <tspan font-family="'Noto Serif SC', serif" font-size="26">${c.zh}</tspan>`, 30); });
  });
  return svg(b, 'amber', null, plaque('The cast, Episode 1'));
}
export function mountsSheet() {
  let b = stage('amber', { strip: 2000, hills: false, lampY: 400 });
  b += row(0, 510, horse('chestnut', { x: 230, y: 480, s: 0.46, gait: 'stand' }) + horse('dark', { x: 680, y: 480, s: 0.46, dist: 130, gait: 'walk' }) +
    horse('white', { x: 1130, y: 480, s: 0.46, gait: 'stand', rider: liuBei }) + blossomTree(1660, 480, 0.55, true, 9));
  b += shelf(480) + label(250, 514, 'Chestnut', 30) + label(700, 514, 'Dark · walk', 30) + label(1150, 514, 'White · Liu Bei riding', 30) + label(1660, 514, 'Peach tree', 30);
  b += row(520, 1000, carriage('official', { x: 640, y: 980, s: 0.4, dist: 60, horseKind: 'dark', driver: luZhi }) + horse('mule', { x: 1150, y: 980, s: 0.46, dist: 90, harness: 'tug' }) + horse('ox', { x: 1580, y: 980, s: 0.42, dist: 70, harness: 'neck' }));
  b += shelf(980) + label(500, 1014, 'Official carriage · yoke saddle, lashed shafts, breast-strap trace', 26) + label(1210, 1014, 'Mule · saddle pad, tug, breeching', 26) + label(1660, 1014, 'Ox · neck yoke, nose ring', 26);
  return svg(b, 'amber', null, plaque('Draught animals, harness and set pieces'));
}
export function treesPeach() {
  let b = stage('oath', { strip: 2000, hills: false, lampY: 400 });
  const forms = Object.keys(TREE_FORMS), blooms = Object.keys(BLOOM);
  b += row(0, 510, forms.map((f, i) => blossomTree(260 + i * 470 + (i === 1 ? 80 : 0), 480, 0.4, i % 2 === 1, 7 + i, { form: f })).join(''));
  b += shelf(480) + forms.map((f, i) => label(260 + i * 470 + (i === 1 ? 80 : 0), 514, `Form · ${f}`, 30)).join('');
  b += row(520, 1000, blooms.map((bl, i) => blossomTree(260 + i * 470, 980, 0.42, false, 21, { bloom: bl })).join(''));
  b += shelf(980) + blooms.map((bl, i) => label(260 + i * 470, 1014, `Bloom · ${bl}`, 30)).join('');
  return svg(b, 'oath', null, plaque('Peach trees · forms and bloom stages'));
}
export function treesSpecies() {
  let b = stage('amber', { strip: 2000, hills: false, lampY: 400 });
  b += row(0, 1000, willowTree(330, 980, 0.95, false, 3, { t: 0.6 }) + pineTree(990, 980, 0.95, false, 5) + bamboo(1420, 980, 0.92, false, 2) + blossomTree(1760, 980, 0.55, true, 13, { form: 'wide', bloom: 'bare' }));
  b += shelf(980) + label(330, 1014, 'Willow 柳 · rivers, roads, partings', 28) + label(990, 1014, 'Pine 松 · mountains, endurance', 28) + label(1420, 1014, 'Bamboo 竹 · camps, studies', 28) + label(1760, 1014, 'Bare peach · winter, omens', 28);
  return svg(b, 'amber', null, plaque('Trees for the other sets'));
}
export const walkContacts = () => svg(walk(2.6, { debug: true, raw: true }), 'amber', null, plaque('Walk QA · cyan = planted feet'));

// Every cart type in one sheet, each with its job. Rigs are shown mid-stride so the harness reads.
export function cartsSheet() {
  let b = stage('amber', { strip: 2000, hills: false, lampY: 400 });
  const R = [
    [['official', 340, { driver: luZhi }], ['war', 1010, { driver: zhangFei, crew: guanYu }], ['canopy', 1650, { driver: luZhi, passenger: emperorLing }]],
    [['covered', 300, { driver: zhangFei, passenger: liuBei }], ['palace', 770, { driver: luZhi, passenger: emperorLing }], ['cage', 1250, { driver: zhangRang, passenger: luZhi }], ['ox', 1710, { driver: liuBei }]],
  ];
  [[0, 505], [525, 1000]].forEach(([y0, y], ri) => {
    let inner = '';
    R[ri].forEach(([k, x, ppl]) => { inner += carriage(k, { x, y, s: ri ? 0.26 : 0.27, dist: 70, ...ppl }); });
    b += row(y0, y + 4, inner) + shelf(y);
    R[ri].forEach(([k, x]) => { const T = CART_TYPES[k]; b += label(x - (ri ? 110 : 130), y + 32, T.name.split(' ')[0] + ' <tspan font-family="\'Noto Serif SC\', serif" font-size="24">' + T.name.split(' ')[2] + '</tspan>', 28); });
  });
  return svg(b, 'amber', null, plaque('Carts: one rig per job (see CART_TYPES.use)'));
}

// Knee joint: the same puppet through every jointed pose. The knee rivet is the pivot; the body drops
// until the lowest knee or boot rests on the floor; the robe never passes through the floor.
export function posesSheet() {
  let b = stage('amber', { strip: 2000, hills: false, lampY: 400 });
  const P = [['stand', 'Stand'], ['crouch', 'Crouch'], ['kneel', 'Kneel (one knee)'], ['kneelBoth', 'Kneel (both)']];
  const Q = [['kowtow', 'Kowtow'], ['sitHeels', 'Sit on heels 跪坐'], ['sitStool', 'Sit on a stool'], ['rise', 'Rising (halfway)']];
  [[0, 505, P, guanYu], [525, 1000, Q, liuBei]].forEach(([y0, y, L, c]) => {
    let inner = '';
    L.forEach(([pose], i) => {
      const x = 260 + i * 450;
      if (pose === 'sitStool') { const h = 125 * 0.54, f = (d) => `<path d="${d}" fill="#6B4A2A" stroke="${INK}" stroke-width="3"/>`; inner += `<g transform="translate(${x - 18},${y})">${f(`M -46,${-h} L 46,${-h} L 46,${-h + 12} L -46,${-h + 12} Z`)}${f(`M -40,${-h + 12} L -30,${-h + 12} L -34,0 L -44,0 Z`)}${f(`M 30,${-h + 12} L 40,${-h + 12} L 44,0 L 34,0 Z`)}</g>`; }
      inner += puppet(c, { x, y, s: 0.54, pose: pose === 'sitStool' ? { ...POSES.sitStool, seatY: -125 } : pose === 'rise' ? blendPose('kneelBoth', 'stand', 0.5) : pose, hold: null });
    });
    b += row(y0, y + 4, inner) + shelf(y);
    L.forEach(([, name], i) => { b += label(280 + i * 450, y + 34, name.replace(/([\u4e00-\u9fff]+)/, `<tspan font-family="'Noto Serif SC', serif" font-size="24">$1</tspan>`), 28); });
  });
  return svg(b, 'amber', null, plaque('Knee joint: stand, crouch, kneel, kowtow, sit'));
}

export const PREVIEWS = { 'poses-knees': posesSheet, 'carts-sheet': cartsSheet, 'cast-sheet': castSheet, 'mounts-sheet': mountsSheet, 'trees-peach': treesPeach, 'trees-species': treesSpecies, 'qa-walk-contacts': walkContacts };
