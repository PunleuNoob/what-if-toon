// Design previews: enlarged characters, horses and set pieces with their construction details
// (rods, rivets, pivots, QA overlays). NOT episode frames: every sheet carries a "Design preview"
// plaque so it can never be cut into a video by mistake. Rendered in Traditional Theater mode
// so the rods show. Usage: node lantern/render.mjs --previews <outDir> [names]
import { CAST, puppet, stage, svg, blossomTree, INK, GOLD } from './lantern.mjs';
import { horse, carriage } from './mount.mjs';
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
  b += row(520, 1000, carriage('official', { x: 820, y: 980, s: 0.46, dist: 60, horseKind: 'dark', driver: luZhi }));
  b += shelf(980) + label(960, 1014, 'Official carriage · yoke on the withers, rigid shafts, wheel rolls by distance ÷ radius', 30);
  return svg(b, 'amber', null, plaque('Horses, carriage and set pieces'));
}
export const walkContacts = () => svg(walk(2.6, { debug: true, raw: true }), 'amber', null, plaque('Walk QA · cyan = planted feet'));

export const PREVIEWS = { 'cast-sheet': castSheet, 'mounts-sheet': mountsSheet, 'qa-walk-contacts': walkContacts };
