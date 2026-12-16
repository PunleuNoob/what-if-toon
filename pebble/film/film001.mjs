// Film 001 "Tomorrow morning": all 84 shots, timed to the narration through alignment.json.
// Each shot is [planStart, (t, d) => svgBody | fullSvg, camera?]. planStart is in transcript time;
// it is mapped onto the real audio clock with the piecewise-linear alignment.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { frame, poseBlend, easeInOut } from '../pebble.mjs';
import { shot03, shot17, shot45, shot56, shot77, TIMING } from '../shots.mjs';
import * as K from './kit.mjs';
const { CAST, LINE, MINT, CORAL, character, mitt, extra, shade, span, easeOut, easeBack, mix, P, R, Tx, line, card, title, label, pin, redX,
  speedLines, bubbles, sparkle, pulse, closingEyes, bandInsert, bedroom, duvet, hallway, bathroom, tub, city, grid, lake, shore, river, wader,
  randomExtra, bgGrad, blur, grey, rot, at, tint, fill, uid } = K;

const here = dirname(fileURLToPath(import.meta.url));
const ALIGN = JSON.parse(readFileSync(join(here, '../../tests/001-tomorrow-morning/alignment.json'), 'utf8'));
export const AUDIO_DUR = ALIGN.duration;
const knots = [];
for (const s of ALIGN.segments) knots.push([s.t0, s.a0], [s.t1, s.a1]);
knots.sort((a, b) => a[0] - b[0]);
export function toAudio(t) {
  if (t <= knots[0][0]) return knots[0][1];
  for (let i = 1; i < knots.length; i++) {
    const [x0, y0] = knots[i - 1], [x1, y1] = knots[i];
    if (t <= x1) return x1 === x0 ? y1 : y0 + (y1 - y0) * (t - x0) / (x1 - x0);
  }
  return knots[knots.length - 1][1];
}

const hero = CAST.hero, parent = CAST.parent, rival = CAST.rival, coach = CAST.coach, friend = CAST.friend;
const blinkAt = (T, seed = 0) => ((T + seed * 0.7) % 3.1) < 0.12;
const C = (c, x, y, s, expr, T, more = {}) => character(c, { x, y, s, expr, shadow: more.shadow ?? true, ...more, o: { blink: blinkAt(T, x % 7), ...(more.o || {}) } }).svg;
const push = (z0 = 1, z1 = 1.05, cx = 960, cy = 540) => (t, d) => ({ z: mix(z0, z1, easeInOut(Math.min(1, t / d))), cx, cy });
const shake = (amp, a = 0, b = 99) => (t) => ({ dx: t > a && t < b ? Math.sin(t * 90) * amp : 0, dy: t > a && t < b ? Math.cos(t * 77) * amp * 0.6 : 0 });
const keep = (fn, name) => (t) => fn(Math.min(t, TIMING[name].dur)); // existing animated shots hold their last frame

// ---------- small props ----------
const fish = (x, y, s, T, wink = 0, color = '#FF9F1C') => `<g transform="translate(${x},${y}) scale(${s}) rotate(${Math.sin(T * 3) * 4})">` +
  P(`M 60,0 L 120,-50 L 110,0 L 120,50 Z`, shade(color, 0.85), 6) + `<ellipse cx="0" cy="0" rx="90" ry="58" fill="${color}" stroke="${LINE}" stroke-width="7"/>` +
  line('M 10,-40 Q 30,0 10,40', 5, shade(color, 0.75)) +
  (wink > 0.5 ? line('M -62,-14 q 14,-10 28,0', 7) : `<circle cx="-48" cy="-14" r="14" fill="#fff" stroke="${LINE}" stroke-width="5"/><circle cx="-52" cy="-14" r="7" fill="${LINE}"/>`) +
  line('M -86,14 q 10,8 20,2', 5) + `</g>`;
const o2 = (x, y, r = 26, op = 1) => `<g opacity="${op}"><circle cx="${x}" cy="${y}" r="${r}" fill="${MINT}" stroke="${LINE}" stroke-width="4"/>${Tx(x, y + r * 0.3, 'O₂', r * 0.8, LINE, 'middle', 900)}</g>`;
const car = (x, y, c, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + P('M -110,0 L -110,-50 Q -100,-60 -70,-62 L -40,-100 L 50,-100 L 80,-62 Q 110,-60 112,-40 L 112,0 Z', c, 6) +
  R(-30, -92, 36, 30, 6, '#BFE6FA', 4) + R(14, -92, 36, 30, 6, '#BFE6FA', 4) + `<circle cx="-62" cy="0" r="24" fill="${LINE}"/><circle cx="66" cy="0" r="24" fill="${LINE}"/><circle cx="-62" cy="0" r="9" fill="#ccc"/><circle cx="66" cy="0" r="9" fill="#ccc"/></g>`;
const gauge = (x, y, r, k, lbl) => `<g transform="translate(${x},${y})"><circle r="${r}" fill="#FFF8EE" stroke="${LINE}" stroke-width="8"/>` +
  `<path d="M ${-r * 0.75},${r * 0.35} A ${r * 0.82} ${r * 0.82} 0 1 1 ${r * 0.75},${r * 0.35}" fill="none" stroke="#E6E0D4" stroke-width="${r * 0.14}"/>` +
  `<path d="M ${-r * 0.75},${r * 0.35} A ${r * 0.82} ${r * 0.82} 0 0 1 ${-r * 0.55},${-r * 0.62}" fill="none" stroke="#E63946" stroke-width="${r * 0.14}"/>` +
  `<g transform="rotate(${mix(-115, 115, k)})">${line(`M 0,0 L 0,${-r * 0.7}`, 9, CORAL)}</g><circle r="${r * 0.1}" fill="${LINE}"/>` + Tx(0, r * 0.62, lbl, r * 0.22, LINE, 'middle', 900) + `</g>`;
const glass = (x, y, cold, n, T) => {
  let s = `<g transform="translate(${x},${y})">` + P('M -150,-260 L 150,-260 L 120,200 L -120,200 Z', '#E9F7FF', 8);
  s += `<path d="M -138,-120 L 138,-120 L 120,195 L -120,195 Z" fill="${cold ? '#7FC8F0' : '#F7B27A'}" opacity=".85"/>`;
  for (let i = 0; i < n; i++) s += o2(-90 + ((i * 67) % 180), 160 - ((i * 53) % 260) + Math.sin(T * 3 + i) * 6, 20);
  if (cold) for (const [ix, iy, a] of [[-60, -110, 12], [40, -100, -14]]) s += `<rect x="${ix}" y="${iy}" width="70" height="70" rx="10" fill="#fff" stroke="${LINE}" stroke-width="5" transform="rotate(${a},${ix + 35},${iy + 35})" opacity=".95"/>`;
  return s + `</g>`;
};
const thermo = (x, y, k, txt, c = CORAL) => `<g transform="translate(${x},${y})">` + R(-36, -330, 72, 380, 36, '#FFF8EE', 8) + `<circle cy="80" r="70" fill="${c}" stroke="${LINE}" stroke-width="8"/>` +
  `<rect x="-16" y="${40 - 330 * k}" width="32" height="${330 * k}" fill="${c}"/>` + Tx(150, -100, txt, 90, LINE, 'start', 900) + `</g>`;
function globe(T, z = 1, dots = 0) {
  const id = uid('gl');
  let s = `<defs><clipPath id="${id}"><circle cx="960" cy="540" r="380"/></clipPath></defs><circle cx="960" cy="540" r="${380 + 26}" fill="${MINT}" opacity=".25" filter="url(#glow)"/>`;
  s += `<g clip-path="url(#${id})"><rect x="560" y="140" width="800" height="800" fill="#3FA7E0"/>`;
  const off = (T * 90) % 800;
  for (const k of [0, 800, -800]) s += `<g transform="translate(${k - off},0)">` +
    P('M 600,330 Q 700,250 820,300 Q 880,380 820,450 Q 760,520 700,620 Q 640,560 620,470 Q 560,400 600,330 Z', '#5CC46B', 6) +
    P('M 940,240 Q 1040,200 1120,260 Q 1180,340 1100,380 Q 1030,360 980,320 Z', '#5CC46B', 6) +
    P('M 1000,470 Q 1100,450 1180,520 Q 1200,640 1120,720 Q 1060,690 1040,620 Q 980,560 1000,470 Z', '#5CC46B', 6) +
    P('M 1250,640 Q 1320,620 1360,680 Q 1320,740 1260,720 Z', '#5CC46B', 6) + `</g>`;
  for (let i = 0; i < dots; i++) s += `<circle cx="${620 + (i * 173) % 680}" cy="${220 + (i * 97) % 640}" r="5" fill="#FFF8EE" opacity="${0.5 + 0.5 * Math.sin(T * 6 + i)}"/>`;
  s += `<circle cx="820" cy="400" r="380" fill="#fff" opacity=".12"/></g><circle cx="960" cy="540" r="380" fill="none" stroke="${LINE}" stroke-width="9"/>`;
  return at(960 - 960 * z, 540 - 540 * z, z, s);
}
const office = (T) => {
  let b = bgGrad('#E7E0D6', '#D9D0C2');
  b += R(120, 120, 1680, 620, 10, '#8FD3FF', 10);
  b += blur(Array.from({ length: 9 }, (_, i) => R(160 + i * 190, 340 - (i % 3) * 90, 150, 420, 0, i % 2 ? '#A9B9CC' : '#93A6BD', 4)).join(''), 5);
  for (let x = 120; x <= 1800; x += 336) b += `<rect x="${x - 8}" y="120" width="16" height="620" fill="#D9D0C2" stroke="${LINE}" stroke-width="5"/>`;
  b += `<rect x="-600" y="740" width="3120" height="900" fill="#B9B2A6"/>` + R(80, 820, 760, 40, 8, '#C98B62', 6) + R(1180, 820, 760, 40, 8, '#C98B62', 6);
  b += R(250, 690, 220, 140, 10, '#3B3F4A', 6) + R(1350, 690, 220, 140, 10, '#3B3F4A', 6);
  return b;
};
const water = (T, y = 540, c1 = '#4FB3D9', c2 = '#1E6F95') => { const g = K.grad(c1, c2); return g.def + `<rect x="-600" y="${y}" width="3120" height="1400" fill="${g.url}"/>` + Array.from({ length: 10 }, (_, i) => line(`M ${-200 + ((i * 260 + T * 120) % 2400)},${y + 30 + (i % 4) * 70} q 40,-12 80,0`, 6, '#fff', 'opacity=".55"')).join(''); };
const underwater = (T) => bgGrad('#5CC8E6', '#1A6E91') + Array.from({ length: 5 }, (_, i) => `<polygon points="${300 + i * 330},-20 ${380 + i * 330},-20 ${520 + i * 330 + Math.sin(T + i) * 40},1100 ${300 + i * 330 + Math.sin(T + i) * 40},1100" fill="#fff" opacity=".08"/>`).join('');
const splash = (x, y, k, s = 1) => { if (k <= 0 || k >= 1) return ''; let o = ''; for (let i = 0; i < 12; i++) { const a = Math.PI * (0.1 + 0.8 * i / 11); o += `<circle cx="${x + Math.cos(a) * 200 * k * s}" cy="${y - Math.sin(a) * 240 * k * s + 260 * k * k * s}" r="${(14 - i % 3 * 3) * s}" fill="#BFE6FA" stroke="${LINE}" stroke-width="3" opacity="${1 - k}"/>`; } return o + `<ellipse cx="${x}" cy="${y}" rx="${160 * s * k + 30}" ry="${30 * s}" fill="none" stroke="#fff" stroke-width="6" opacity="${1 - k}"/>`; };
const fountain = (T, x = 960, y = 760, s = 1) => {
  let f = `<g transform="translate(${x},${y}) scale(${s})">` + `<ellipse cx="0" cy="40" rx="480" ry="90" fill="#BDB2A4" stroke="${LINE}" stroke-width="8"/><ellipse cx="0" cy="24" rx="440" ry="70" fill="#5CB8D6" stroke="${LINE}" stroke-width="5"/>`;
  f += `<ellipse cx="0" cy="20" rx="470" ry="80" fill="none" stroke="${MINT}" stroke-width="8" opacity=".8"/>` + R(-40, -170, 80, 190, 14, '#D9CFC2', 7) + `<ellipse cx="0" cy="-170" rx="150" ry="30" fill="#D9CFC2" stroke="${LINE}" stroke-width="7"/>`;
  for (let i = 0; i < 10; i++) { const a = (i / 9) * Math.PI, ph = (T * 2 + i * 0.13) % 1; f += `<circle cx="${Math.cos(a) * 150 * ph * 1.6}" cy="${-260 + 320 * ph * ph - 120 * ph}" r="10" fill="#BFE6FA" stroke="${LINE}" stroke-width="3"/>`; }
  f += line('M 0,-180 L 0,-300', 22, '#BFE6FA') + `</g>`;
  return f;
};
const sky = (a = '#8FD3FF', b = '#E6F4FF') => bgGrad(a, b);
const grass = (y = 760, c = '#5CC46B') => `<rect x="-600" y="${y}" width="3120" height="1200" fill="${c}"/><line x1="-600" y1="${y}" x2="2520" y2="${y}" stroke="${LINE}" stroke-width="5"/>`;
const hedge = (y = 760) => blur(Array.from({ length: 14 }, (_, i) => `<circle cx="${-100 + i * 160}" cy="${y - 30}" r="${90 + (i % 3) * 20}" fill="#3E9E57"/>`).join(''));
const house = (x, y, s, c, door = 0, wall = '#F3E3C8') => `<g transform="translate(${x},${y}) scale(${s})">` + R(-160, -260, 320, 260, 4, wall, 7) + P('M -190,-250 L 0,-400 L 190,-250 Z', c, 7) +
  R(-40, -140, 80, 140, 4, '#8A5A3B', 6) + (door > 0 ? `<rect x="-40" y="-140" width="${80 * (1 - door)}" height="140" fill="#C98B62" stroke="${LINE}" stroke-width="6"/>` : '') + R(-130, -220, 70, 60, 4, '#BFE6FA', 5) + R(60, -220, 70, 60, 4, '#BFE6FA', 5) + `</g>`;
const tiles = (c = '#6CC1B6') => { let b = fill(c); for (let y = -200; y < 1300; y += 120) for (let x = -200; x < 2200; x += 120) b += `<rect x="${x}" y="${y}" width="120" height="120" fill="none" stroke="${shade(c, 0.8)}" stroke-width="5"/>`; return b; };
const mapBg = (T) => { let b = fill('#F3E9D2'); for (let x = 0; x < 2000; x += 160) b += `<line x1="${x}" y1="-100" x2="${x}" y2="1200" stroke="#E4D6B8" stroke-width="3"/>`; for (let y = 0; y < 1200; y += 160) b += `<line x1="-100" y1="${y}" x2="2100" y2="${y}" stroke="#E4D6B8" stroke-width="3"/>`; return b; };
const riverPath = 'M -100,860 C 300,780 420,520 760,560 C 1100,600 1180,300 1500,260 C 1700,240 1820,120 2040,60';
const shower = (T, flow, x = 960) => { let s = line(`M ${x},-20 L ${x},120 Q ${x},150 ${x - 30},150 L ${x - 90},150`, 14) + `<ellipse cx="${x - 120}" cy="160" rx="90" ry="26" fill="#C0C7D0" stroke="${LINE}" stroke-width="6"/>`; for (let i = 0; i < Math.round(12 * flow); i++) { const ph = (T * 900 + i * 70) % 800; s += line(`M ${x - 190 + i * 13},${186 + ph * 0.2} l ${-10 + i * 2},${Math.min(140, ph * 0.5)}`, 5, '#BFE6FA', 'opacity=".85"'); } return s; };
const cliffFall = (T) => { let s = sky('#7FC6F0', '#DFF3FF') + blur(P('M -600,520 L 300,380 L 700,420 L 760,300 L 1160,300 L 1260,420 L 2520,360 L 2520,800 L -600,800 Z', '#6E8F5E', 6)); s += P('M 700,300 L 1220,300 L 1260,800 L 660,800 Z', '#7A6E66', 7); for (let i = 0; i < 16; i++) { const x = 760 + i * 26; s += line(`M ${x},300 L ${x + Math.sin(i) * 6},800`, 14, i % 2 ? '#E9FBFF' : '#BFE6FA'); const ph = (T * 2 + i * 0.37) % 1; s += `<rect x="${x - 6}" y="${300 + ph * 480}" width="12" height="36" rx="6" fill="#fff"/>`; } return s; };
const stream = (T) => { let s = sky('#9AD7FF', '#E9F7FF') + blur(P('M -600,560 L 200,250 L 600,520 L 1000,200 L 1500,520 L 1900,280 L 2520,560 Z', '#7A86A8', 6) + P('M 100,330 L 200,250 L 300,330 Z M 900,280 L 1000,200 L 1100,280 Z M 1800,360 L 1900,280 L 2000,360 Z', '#fff', 4)); s += `<rect x="-600" y="560" width="3120" height="1000" fill="#6FAF5E"/>` + P('M 600,560 L 1320,560 L 2000,1080 L -100,1080 Z', '#7FD0EE', 7); for (let i = 0; i < 14; i++) { const ph = (T * 0.6 + i * 0.07) % 1; const y = 580 + ph * 520; s += line(`M ${960 + (i % 5 - 2) * (60 + ph * 260)},${y} q 30,-8 60,0`, 6, '#fff', 'opacity=".7"'); } for (const [x, y, r] of [[250, 900, 70], [1650, 860, 80], [500, 700, 40], [1400, 690, 44]]) s += `<ellipse cx="${x}" cy="${y}" rx="${r * 1.4}" ry="${r}" fill="#9C9389" stroke="${LINE}" stroke-width="6"/>`; return s; };
const dispatch = (T, n) => bgGrad('#1F2A44', '#12182A') + R(260, 140, 1400, 760, 30, '#2D3B5E', 10) + R(300, 180, 1320, 680, 18, '#0E1A2B', 6) +
  Array.from({ length: 6 }, (_, i) => `<rect x="340" y="${220 + i * 90}" width="${600 + ((i * 211 + Math.floor(T * 8) * 97) % 500)}" height="40" rx="8" fill="${i % 2 ? '#E63946' : '#FF9F1C'}" opacity="${0.5 + 0.5 * ((Math.floor(T * 8) + i) % 2)}"/>`).join('') +
  Tx(960, 800, `CALLS: ${n}`, 110, '#FFF8EE', 'middle', 900);
const controlRoom = (T) => { let b = bgGrad('#2A3550', '#1B2338') + R(160, 120, 1600, 420, 20, '#0E1A2B', 8); for (let i = 0; i < 5; i++) b += R(220 + i * 310, 170, 250, 160, 10, '#173049', 5) + line(`M ${240 + i * 310},${290} l 60,-40 l 50,20 l 60,-60 l 60,30`, 5, MINT); b += `<rect x="-600" y="740" width="3120" height="900" fill="#3B4560"/>`; for (let i = 0; i < 3; i++) { const x = 380 + i * 580; b += R(x - 220, 640, 440, 60, 10, '#5A6585', 6) + `<g transform="rotate(${T * 120 * (i % 2 ? 1 : -1) + i * 40},${x},${840})">${R(x - 70, 780, 140, 120, 20, '#E63946', 6)}</g>`; } return b; };
const aquarium = (T) => { let b = bgGrad('#1C4E73', '#0F2F48') + R(260, 140, 1400, 820, 20, '#5CC8E6', 12); for (let i = 0; i < 6; i++) b += fish(400 + ((i * 260 + T * 80 * (i % 2 ? 1 : -1)) % 1200 + 1200) % 1200, 300 + i * 100, 0.5, T, 0, ['#FF9F1C', '#FFD27A', '#F48FB1'][i % 3]); return b; };
const pond = (T) => sky('#A8DDF7', '#EAF7FF') + grass(520, '#6FBF6A') + `<ellipse cx="960" cy="800" rx="760" ry="220" fill="#4FA7C9" stroke="${LINE}" stroke-width="8"/>` + [0, 1, 2].map((i) => fish(700 + i * 260 + Math.sin(T + i) * 40, 860 - i * 40, 0.45, T, 0, i % 2 ? '#fff' : CORAL)).join('') + `<ellipse cx="700" cy="760" rx="70" ry="22" fill="#5CC46B" stroke="${LINE}" stroke-width="5"/><ellipse cx="1300" cy="900" rx="60" ry="18" fill="#5CC46B" stroke="${LINE}" stroke-width="5"/>`;
const carwash = (T) => { let b = fill('#E8DCC8') + R(120, 80, 1680, 140, 10, '#FF6B4A', 8) + Tx(960, 180, 'CAR WASH', 90, '#FFF8EE', 'middle', 900); b += `<rect x="-600" y="860" width="3120" height="800" fill="#8A8F99"/>`; for (const x of [420, 1500]) { b += line(`M ${x},220 L ${x},860`, 18); b += `<g transform="rotate(${T * 400},${x},560)">` + Array.from({ length: 10 }, (_, i) => `<line x1="${x}" y1="560" x2="${x + Math.cos(i * 0.63) * 150}" y2="${560 + Math.sin(i * 0.63) * 150}" stroke="${i % 2 ? '#6EC6FF' : '#FFD27A'}" stroke-width="30" stroke-linecap="round"/>`).join('') + `</g>`; } for (let i = 0; i < 24; i++) { const ph = (T * 1.5 + i * 0.09) % 1; b += line(`M ${560 + i * 34},${220 + ph * 300} l 0,40`, 6, '#BFE6FA'); } return b; };

// ---------- the shot list ----------
const S = [];
const add = (s, f, cam) => S.push({ plan: s, f, cam });

// 1 Tomorrow morning
add(0.0, (t) => bedroom(t) + C({ ...hero }, 1010, 1440, 2.25, 'content', t, { shadow: false, arms: 'none', o: { blink: true } }) + duvet() +
  Tx(1180 + Math.sin(t * 2) * 10, 320 - t * 30, 'Z', 70, '#FFF8EE', 'middle', 900) + Tx(1250, 250 - t * 30, 'z', 50, '#FFF8EE', 'middle', 900) +
  title('TOMORROW MORNING', t - 0.15, { y: 160, size: 100 }), push(1, 1.06, 1010, 500));
// 2 every human on Earth
add(2.2, (t, d) => fill('#0E1B33') + Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 331) % 1920}" cy="${(i * 211) % 1080}" r="${1 + i % 3}" fill="#fff" opacity=".7"/>`).join('') +
  globe(t, mix(3.2, 1, easeOut(span(t, 0, d * 0.7))), 60) + title('8 BILLION PEOPLE', t - d * 0.45, { y: 990, size: 84 }), null);
// 3 wake-up shock
add(3.8, keep(shot03, 'shot-03-wake-up'));
// 4 chest rises
add(5.1, (t) => { const k = 0.5 - 0.5 * Math.cos(t * 3.4); return bedroom(t) + `<g transform="translate(1010,1500) scale(1,${1 + 0.05 * k}) translate(-1010,-1500)">${C(hero, 1010, 1500, 2.4, 'determined', t, { shadow: false, arms: 'down', look: [0, -0.1] })}</g>` + duvet() +
  [-1, 1].map((sd) => line(`M ${1010 + sd * 330},${940 - k * 60} l 0,-90 m -30,30 l 30,-30 l 30,30`, 12, CORAL, `opacity="${k}"`)).join(''); }, push(1.04, 1.12, 1010, 760));
// 5 air rushes in
add(6.7, (t) => { let b = bedroom(t) + C(hero, 960, 1640, 3.4, 'puffed', t, { shadow: false, arms: 'none', look: [0.2, 0] });
  for (let i = 0; i < 26; i++) { const ph = (t * 1.4 + i * 0.07) % 1; const sx = 1900 - ((i * 137) % 400), sy = 200 + (i * 89) % 600; b += `<circle cx="${mix(sx, 1000, ph)}" cy="${mix(sy, 560, ph)}" r="${16 * (1 - ph) + 4}" fill="${MINT}" stroke="${LINE}" stroke-width="3" opacity="${1 - ph * 0.6}"/>`; }
  return b + speedLines(t, MINT, 8, -1); }, push(1, 1.05, 960, 520));
// 6 like breathing through a pillow: panic
add(8.0, (t) => bedroom(t) + C(hero, 960, 1640, 3.4, 'panic', t, { shadow: false, arms: 'none', o: { sweat: true, sweatDy: (t * 60) % 80 } }) + pulse(t, '#E63946', 120, 0.55), (t) => ({ z: 1.02, dx: Math.sin(t * 70) * 5, dy: Math.cos(t * 60) * 4 }));
// 7 pillow gag
add(10.0, (t) => { const pk = easeBack(span(t, 0, 0.35)); return bedroom(t) + C(hero, 960, 1500, 2.6, 'panic', t, { shadow: false, arms: 'glass' }) +
  `<g transform="translate(960,${mix(1200, 600, pk)}) rotate(${Math.sin(t * 9) * 4})">` + P('M -300,-140 Q -320,-180 -250,-190 L 250,-190 Q 320,-180 300,-140 L 310,140 Q 320,190 250,190 L -250,190 Q -320,190 -310,140 Z', '#FFFFFF', 9) + `</g>` +
  mitt(hero, [690, 640], 2.6) + mitt(hero, [1230, 640], 2.6) + label(1460, 300, 'mmph!', span(t, 0.4, 0.6), 64); });
// 8 LUNGS explainer
const lungs = (k, op = 1) => `<g opacity="${op}">` + [1, -1].map((sd) => `<path d="M ${960 + sd * 40},300 C ${960 + sd * 220},260 ${960 + sd * 320},520 ${960 + sd * 280},760 C ${960 + sd * 240},860 ${960 + sd * 80},820 ${960 + sd * 60},700 Z" fill="${CORAL}" fill-opacity="${k * 0.9}" stroke="${LINE}" stroke-width="10" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - k}"/>`).join('') + line('M 960,140 L 960,300 M 960,300 L 900,360 M 960,300 L 1020,360', 14, LINE, `opacity="${k}"`) + `</g>`;
add(11.8, (t) => grid(t) + lungs(easeOut(span(t, 0, 0.9))) + label(960, 960, 'LUNGS', span(t, 0.6, 0.8), 80, CORAL), push(1, 1.04));
// 9 GILLS
add(13.6, (t) => { const k = easeInOut(span(t, 0, 0.7)); let b = grid(t) + lungs(1, 1 - k);
  for (let i = 0; i < 4; i++) b += [1, -1].map((sd) => line(`M ${960 + sd * (90 + i * 60)},${380 + i * 20} q ${sd * 60},${150} 0,${300}`, 16, '#E63946', `opacity="${k}"`)).join('');
  return b + at(0, 0, 1, fish(1550, 300, 1.1, t, span(t, 1.1, 1.2) > 0 && t < 1.5 ? 1 : 0)) + label(960, 960, 'GILLS', span(t, 0.6, 0.8), 80, '#E63946'); });
// 10 oxygen from water
add(15.5, (t) => { let b = grid(t) + water(t, 620, '#7FC8F0', '#3E9CC9') + [1, -1].map((sd) => line(`M ${960 + sd * 120},300 q ${sd * 90},180 0,330`, 18, '#E63946')).join('');
  for (let i = 0; i < 12; i++) { const ph = (t * 0.7 + i / 12) % 1; b += o2(mix(400 + (i * 97) % 1100, 960 + (i % 2 ? 140 : -140), ph), mix(1000, 470, ph), 24); }
  return b + label(960, 160, 'O₂ FROM WATER', span(t, 0.2, 0.4), 70, '#1E6F95'); });
// 11 only out of water: air bounces off
add(17.6, (t) => { let b = grid(t) + [1, -1].map((sd) => line(`M ${960 + sd * 120},300 q ${sd * 90},180 0,330`, 18, '#E63946')).join('');
  for (let i = 0; i < 10; i++) { const ph = (t * 0.9 + i / 10) % 1; const x = ph < 0.5 ? mix(1900, 1140, ph * 2) : mix(1140, 1700, (ph - 0.5) * 2); const y = 300 + i * 40 + (ph < 0.5 ? 0 : -(ph - 0.5) * 400); b += `<circle cx="${x}" cy="${y}" r="22" fill="#E6EEF5" stroke="${LINE}" stroke-width="4"/>`; }
  return b + label(1500, 900, 'AIR', 1, 80, LINE) + redX(1500, 900, span(t, 0.6, 0.8), 1.2); });
// 12 the only way to survive: band 90 appears
add(19.9, (t) => bandInsert(t, easeBack(span(t, 0, 0.3)) > 0.5 ? '90' : '', { sub: 'SECONDS' }) + title('KEEP YOUR LUNGS UNDERWATER', t - 0.3, { y: 930, size: 70, per: 0.12 }), push(1, 1.08, 1020, 540));
// 13 stumbling to the door
add(21.8, (t, d) => { const x = mix(500, 1500, t / d); return bedroom(t) + rot(C(hero, x, 1060, 1.55, 'puffed', t, { arms: 'brace', o: { sweat: true } }), Math.sin(t * 8) * 6, x, 1060) + R(1640, 220, 260, 840, 8, '#FFF3E0', 8); });
// 14 90 seconds: band counts down
add(24.5, (t) => bandInsert(t, String(89 - Math.floor(t * 1.0)), { sub: 'SECONDS LEFT' }) + pulse(t, '#E63946', 100, 0.4), push(1.05, 1.12, 1020, 540));
// 15 before you black out: POV
add(26.3, (t, d) => blur(bedroom(t), 3) + tint('#000', 0.1) + closingEyes(span(t, 0, d) * 0.9 + Math.sin(t * 9) * 0.05), (t) => ({ z: 1.08, dx: Math.sin(t * 2) * 30, dy: Math.cos(t * 1.7) * 18 }));
// 16 hallway sprint
add(28.1, (t) => hallway(t, { pan: t * 900 }) + C(hero, 960, 1000, 1.5, 'puffed', t, { arms: t % 0.3 < 0.15 ? 'brace' : 'hips', o: { sweat: true } }) + speedLines(t, '#fff', 12), (t) => ({ z: 1.03, dy: Math.abs(Math.sin(t * 20)) * 8 }));
// 17 bathroom door
add(30.1, keep(shot17, 'shot-17-bathroom-door'));
// 18 the rest of humanity: doors open across the city
add(32.1, (t, d) => { let b = sky() + grass(780, '#7CCB7A');
  for (let i = 0; i < 6; i++) { const x = 160 + i * 320; b += house(x, 780, 0.9, ['#E63946', '#6B4BD8', '#FF9F1C', '#16A36B', '#6EC6FF', '#F48FB1'][i], easeOut(span(t, 0.2 + i * 0.15, 0.4 + i * 0.15)));
    const k = span(t, 0.4 + i * 0.15, d); if (k > 0) b += C(randomExtra(i), x + k * 260 * (i % 2 ? 1 : -1), 820 + k * 200, 0.55, 'puffed', t, {}); }
  return b; }, push(1.05, 1));
// 19 how far they live from a river: map
add(34.9, (t, d) => { let b = mapBg(t) + `<path d="${riverPath}" fill="none" stroke="#4FA7C9" stroke-width="60" stroke-linecap="round"/><path d="${riverPath}" fill="none" stroke="${LINE}" stroke-width="66" stroke-linecap="round" opacity=".0"/>`;
  const pts = [[300, 300, 620, 600], [1200, 820, 960, 590], [1700, 760, 1500, 290], [520, 980, 300, 790], [1500, 560, 1320, 340]];
  pts.forEach(([x, y, rx, ry], i) => { const k = easeOut(span(t, 0.2 + i * 0.15, 0.6 + i * 0.15)); b += `<line x1="${x}" y1="${y}" x2="${mix(x, rx, k)}" y2="${mix(y, ry, k)}" stroke="${CORAL}" stroke-width="8" stroke-dasharray="20 16"/>` + `<circle cx="${x}" cy="${y}" r="22" fill="${CORAL}" stroke="${LINE}" stroke-width="5"/>`; });
  return b + label(960, 120, 'DISTANCE TO A RIVER?', span(t, 0, 0.2), 64); }, push(1, 1.06));
// 20 extra at window "12 km"
add(36.6, (t) => city(t) + R(620, 200, 680, 520, 10, '#F7D9B0', 8) + R(680, 250, 560, 420, 6, '#BFE6FA', 6) + C(randomExtra(3), 960, 1050, 1.3, 'worried', t, { shadow: false, arms: 'glass', o: { sweat: true } }) + `<rect x="620" y="660" width="680" height="60" fill="#F7D9B0" stroke="${LINE}" stroke-width="8"/>` +
  card('12 km', span(t, 0.2, 0.5), { sub: 'to the nearest river' }), push(1, 1.05));
// 21 the first 90 seconds
add(38.2, (t, d) => { const k = span(t, 0, d); return fill('#12343B') + `<circle cx="960" cy="540" r="330" fill="none" stroke="#1F4C55" stroke-width="40"/><path d="M 960,210 A 330 330 0 ${k > 0.5 ? 1 : 0} 1 ${960 + Math.sin(k * 6.283) * 330},${540 - Math.cos(k * 6.283) * 330}" fill="none" stroke="${MINT}" stroke-width="40" stroke-linecap="round"/>` +
  title('90', t, { y: 560, size: 300, color: MINT }); }, push(1.1, 1));
// 22 decide everything: hero puffed
add(40.4, (t) => blur(hallway(t), 5) + C(hero, 960, 1640, 3.2, 'puffed', t, { shadow: false, arms: 'none', o: { sweat: true, blush: true } }), push(1, 1.08, 960, 500));
// 23 most adults hold their breath: row of extras
add(42.3, (t) => { let b = city(t); for (let i = 0; i < 5; i++) { const red = span(t, 0.5 + i * 0.25, 1.2 + i * 0.25); b += C(randomExtra(i + 2), 260 + i * 350, 1050, 1.05, i === 2 && t > 1.2 ? 'panic' : 'puffed', t, { o: { blush: red > 0.5, sweat: i % 2 === 0 } }); } return b; }, push(1, 1.04));
// 24 30 seconds to a minute and a half
add(44.2, (t) => { const k = easeOut(span(t, 0.2, 1.2)); return grid(t) + R(260, 480, 1400, 120, 60, '#FFF8EE', 8) + `<rect x="${260 + 1400 * 0.33}" y="490" width="${1400 * 0.67 * k}" height="100" rx="50" fill="${CORAL}"/>` +
  Tx(260 + 1400 * 0.33, 700, '30 s', 70, LINE, 'middle', 900) + Tx(1660, 700, '90 s', 70, LINE, 'middle', 900) + label(960, 300, 'HOLD YOUR BREATH', span(t, 0, 0.2), 70); });
// 25 billions do the same thing: 3x3 split
add(46.7, (t) => { let b = fill(LINE); for (let i = 0; i < 9; i++) { const cx = (i % 3) * 640, cy = Math.floor(i / 3) * 360; const id = uid('cl');
  const x = 320 + ((t * 300 + i * 40) % 500) - 250;
  b += `<defs><clipPath id="${id}"><rect x="${cx + 6}" y="${cy + 6}" width="628" height="348" rx="16"/></clipPath></defs><g clip-path="url(#${id})">` + `<rect x="${cx}" y="${cy}" width="640" height="360" fill="${['#F3E3C8', '#E7E0D6', '#F5E9D6'][i % 3]}"/>` +
    R(cx + 480, cy + 60, 120, 300, 6, '#FFF3E0', 5) + C(randomExtra(i), cx + x, cy + 330, 0.6, 'puffed', t, { arms: (t + i * 0.1) % 0.3 < 0.15 ? 'brace' : 'hips' }) + `</g>`; } return b; });
// 26 at the same moment: door slams
add(48.8, (t) => { let b = fill(LINE); for (let i = 0; i < 3; i++) { const k = easeOut(span(t, 0.2 + i * 0.4, 0.35 + i * 0.4)); const x = i * 640; b += `<rect x="${x + 6}" y="6" width="628" height="1068" rx="16" fill="#F3E3C8"/>` + R(x + 170, 220, 300, 760, 6, '#5A3A2A', 6) + `<rect x="${x + 170}" y="220" width="${300 * k}" height="760" fill="${['#FFF3E0', '#BFE6FA', '#FFD27A'][i]}" stroke="${LINE}" stroke-width="7"/>` + (k > 0.95 ? Tx(x + 320, 160, 'SLAM!', 70, CORAL, 'middle', 900) : ''); } return b; }, (t) => ({ dx: [0.35, 0.75, 1.15].some((a) => t > a && t < a + 0.12) ? Math.sin(t * 120) * 10 : 0 }));
// 27 they run for the bathtub: dive + splash
add(50.5, (t) => { const k = span(t, 0, 0.9); const jump = (x0, x1, s, c, ph) => { const kk = span(k, ph, ph + 0.7); return kk >= 1 ? '' : rot(C(c, mix(x0, x1, kk), 900 - Math.sin(kk * Math.PI) * 260 + kk * 120, s, 'puffed', t, { arms: 'up' }), kk * 70, mix(x0, x1, kk), 760); };
  return bathroom(t) + jump(380, 1400, 1.3, parent, 0) + jump(200, 1500, 1.3, hero, 0.15) + tub(t, { x: 1050, splash: span(t, 0.7, 1.4) }); }, push(1, 1.03));
// 28 underwater relief
add(52.5, (t) => underwater(t) + C(hero, 960 + Math.sin(t * 1.5) * 20, 1500 + Math.sin(t * 2) * 15, 2.4, 'content', t, { shadow: false, arms: 'wave', o: { blink: t > 0.4 && t < 0.9 } }) + bubbles(t, { speed: 200 }), push(1, 1.04));
// 29 and then...
add(54.0, (t, d) => underwater(t) + C(hero, 960, 1500, 2.4, t > d * 0.5 ? 'worried' : 'content', t, { shadow: false, arms: 'down' }) + bubbles(t, { n: 10, speed: 80 }) + tint('#0A2433', span(t, 0, d) * 0.35));
// 30 the first rule
add(56.6, (t) => tiles() + title('STILL WATER', t - 0.3, { y: 420, size: 150, color: '#FFF8EE' }) + title('RUNS OUT', t - 0.9, { y: 640, size: 170, color: CORAL }), push(1.06, 1));
// 31 150 liters
add(59.0, (t) => tiles('#E7DCCB') + R(460, 220, 1000, 640, 200, '#FFFFFF', 10) + R(520, 280, 880, 520, 170, '#7FC8F0', 6) + line(`M 600,${520 + Math.sin(t * 2) * 6} q 80,-20 160,0 t 160,0 t 160,0 t 160,0`, 7, '#fff') + card('150 L', span(t, 0.3, 0.6), { x: 1360, y: 80 }), push(1.08, 1));
// 32 room temperature
add(62.2, (t) => grid(t) + thermo(760, 640, 0.25 + 0.3 * easeOut(span(t, 0, 0.8)), '21 °C') + label(960, 160, 'ROOM TEMPERATURE', span(t, 0, 0.2), 64));
// 33 less than 1 L oxygen
add(64.1, (t) => grid(t) + glass(700, 600, false, 3, t) + card('< 1 L O₂', span(t, 0.3, 0.6), { x: 1080, y: 380, w: 620, size: 96 }));
// 34 a resting human
add(67.4, (t) => underwater(t) + rot(C(hero, 960, 1150 + Math.sin(t * 1.4) * 20, 1.6, 'content', t, { shadow: false, arms: 'down', o: { blink: true } }), 80, 960, 900) + bubbles(t, { n: 8, speed: 60 }) + label(960, 140, 'RESTING', span(t, 0.2, 0.4), 60));
// 35 three minutes
add(69.2, (t) => { const left = Math.max(0, 180 - Math.floor(t * 40)); return bandInsert(t, `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, { sub: 'O₂ LEFT', color: left < 60 ? '#FF8A80' : MINT }); }, push(1, 1.08, 1020, 540));
// 36 to stay alive: burst up gasping
add(71.8, (t) => bathroom(t) + C(hero, 1450, 960 - easeBack(span(t, 0, 0.4)) * 200, 1.3, 'panic', t, { shadow: false, arms: 'up', o: { sweat: true } }) + tub(t, { x: 1050, waterLevel: 0.6, splash: span(t, 0, 0.8) }), shake(6, 0, 0.4));
// 37 water that keeps moving
add(73.3, (t) => { let b = grid(t); for (let i = 0; i < 5; i++) { const y = 260 + i * 140, o = (t * 400) % 300; b += `<path d="M ${-300 + o},${y} q 75,-40 150,0 t 150,0 t 150,0 t 150,0 t 150,0 t 150,0 t 150,0 t 150,0 t 150,0 t 150,0 t 150,0 t 150,0 t 150,0 t 150,0" fill="none" stroke="#4FA7C9" stroke-width="18" stroke-linecap="round"/>` + P(`M ${1700 + (i % 2) * 60},${y - 30} l 60,30 l -60,30 Z`, '#4FA7C9', 5); } return b + label(960, 980, 'KEEP IT MOVING', span(t, 0.2, 0.4), 70, '#1E6F95'); });
// 38 a shower: shared, awkward
add(75.5, (t) => bathroom(t, { shower: true, flow: 1 }) + C(hero, 820, 1120, 1.5, 'deadpan', t, { arms: 'down', look: [0.6, 0] }) + C(parent, 1180, 1120, 1.5, 'deadpan', t, { arms: 'down', look: [-0.6, 0] }), push(1, 1.05));
// 39 a hose
add(76.5, (t) => { let b = sky() + hedge(700) + grass(700); b += C(randomExtra(4), 900, 1080, 1.4, 'content', t, { arms: 'grip' }); for (let i = 0; i < 20; i++) { const ph = (t * 3 + i * 0.05) % 1; b += `<circle cx="${980 - ph * 40 + Math.sin(i) * 10}" cy="${500 - ph * 60 + ph * ph * 140}" r="9" fill="#BFE6FA" stroke="${LINE}" stroke-width="2"/>`; } return b + line('M 980,560 Q 1200,700 1500,1100', 22, '#16A36B') + line('M 980,560 Q 1200,700 1500,1100', 10, '#3CCB8B'); });
// 40 a river: crowds
add(77.4, (t) => { let b = river(t, { y: 480 }); for (let i = 0; i < 9; i++) b += wader(randomExtra(i), 200 + i * 200 + (i % 2) * 40, 720 + (i % 3) * 120, 0.6 + (i % 3) * 0.12, t, 'content', i); return b; }, push(1.06, 1));
// 41 traffic stops on every bridge
add(78.7, (t) => { let b = river(t, { y: 640 }); b += R(-100, 380, 2120, 70, 0, '#D9CFC2', 8); for (let x = 100; x < 1920; x += 400) b += `<path d="M ${x},450 Q ${x + 200},300 ${x + 400},450" fill="none" stroke="${LINE}" stroke-width="10"/>` + R(x - 20, 450, 40, 400, 4, '#BDB2A4', 6);
  for (let i = 0; i < 7; i++) b += car(150 + i * 270 - Math.max(0, 1 - t) * 60 * (7 - i), 380, ['#E63946', '#6EC6FF', '#FFD27A', '#A78BFA', '#5CC46B', '#FF9F1C', '#F48FB1'][i], 0.9);
  return b + label(960, 150, 'TRAFFIC STOPS', span(t, 0.2, 0.4), 70, '#E63946'); });
// 42 drivers leap into rivers below
add(81.4, (t) => { let b = river(t, { y: 640 }) + R(-100, 380, 2120, 70, 0, '#D9CFC2', 8); for (let i = 0; i < 5; i++) b += car(250 + i * 350, 380, ['#E63946', '#6EC6FF', '#FFD27A', '#A78BFA', '#5CC46B'][i], 0.9);
  for (let i = 0; i < 4; i++) { const k = span(t, i * 0.35, i * 0.35 + 0.8); if (k > 0 && k < 1) b += rot(C(randomExtra(i + 1), 400 + i * 380, mix(360, 900, k * k), 0.7, 'puffed', t, { shadow: false, arms: 'up' }), k * 160, 400 + i * 380, mix(260, 800, k * k)); b += splash(400 + i * 380, 880, span(t, i * 0.35 + 0.75, i * 0.35 + 1.3)); }
  return b; });
// 43 office workers on the 40th floor
add(83.7, (t) => office(t) + C(rival, 960, 1080, 1.4, 'puffed', t, { arms: 'hips', o: { sweat: true } }) + label(1500, 220, 'FLOOR 40', span(t, 0.2, 0.4), 70, '#6B4BD8'), push(1, 1.06));
// 44 rival looks down
add(85.9, (t) => blur(office(t), 5) + C(rival, 960, 1660, 3.2, 'worried', t, { shadow: false, arms: 'none', look: [0.1, 0.9], o: { sweat: true, sweatDy: (t * 50) % 90 } }), push(1, 1.1, 960, 560));
// 45 forty floors down
add(87.9, keep(shot45, 'shot-45-forty-floors'));
// 46 emergency services
add(89.8, (t) => { const fl = Math.floor(t * 6) % 2; let b = city(t) + `<g transform="translate(${mix(-200, 300, Math.min(1, t))},0)">` + R(500, 690, 640, 260, 30, '#FFFFFF', 8) + R(1000, 740, 180, 210, 24, '#FFFFFF', 8) + `<rect x="500" y="800" width="680" height="34" fill="#E63946"/>` + Tx(780, 780, '+', 90, '#E63946', 'middle', 900) +
  R(700, 650, 200, 44, 14, fl ? '#E63946' : '#3A7BD5', 6) + `<circle cx="640" cy="960" r="56" fill="${LINE}"/><circle cx="1040" cy="960" r="56" fill="${LINE}"/></g>`; return b + tint(fl ? '#E63946' : '#3A7BD5', 0.14); });
// 47 overwhelmed in minutes
add(91.9, (t) => dispatch(t, t > 1.3 ? '999+' : String(Math.floor(40 + t * 700))), (t) => ({ dx: t > 1.3 ? Math.sin(t * 90) * 4 : 0 }));
// 48 without their workers
add(93.7, (t) => controlRoom(t) + label(960, 620, 'NOBODY HERE', span(t, 0.4, 0.6), 60), push(1.06, 1));
// 49 the pumps start to stop
add(95.5, (t, d) => { const k = 1 - easeInOut(span(t, 0.2, d)); return fill('#2A3550') + gauge(560, 540, 260, 0.8 * k + 0.02, 'PUMP 1') + gauge(1360, 540, 260, 0.75 * k + 0.01, 'PUMP 2') + label(960, 960, 'PRESSURE DROPPING', span(t, 0.1, 0.3), 60, '#E63946'); });
// 50 when the pumps stop: last drops
add(97.8, (t, d) => bathroom(t) + shower(t, 1 - span(t, 0, d), 1100) + C(hero, 980, 1120, 1.5, 'worried', t, { arms: 'glass', look: [0.3, -0.8] }), push(1, 1.05, 980, 500));
// 51 the taps run dry
add(99.3, (t) => bathroom(t) + shower(t, 0, 1100) + C(hero, 980, 1560, 2.8, 'shock', t, { shadow: false, arms: 'none', look: [0.3, -0.7] }) + card('0 L/min', span(t, 0.2, 0.5), { x: 1340, y: 100, color: '#E63946' }), shake(5, 0.1, 0.4));
// 52 the modern city
add(100.8, (t) => grey(city(t, { warm: 0 }), 0.15), push(1.1, 1));
// 53 built to keep water out
add(102.5, (t) => grey(city(t, { warm: 0 }), 0.2) + [300, 960, 1620].map((x) => R(x - 110, 940, 220, 70, 10, '#4A4F59', 6) + Array.from({ length: 5 }, (_, i) => `<line x1="${x - 90 + i * 45}" y1="948" x2="${x - 90 + i * 45}" y2="1002" stroke="${LINE}" stroke-width="7"/>`).join('')).join('') + label(960, 160, 'BUILT TO DRAIN', span(t, 0.3, 0.5), 64));
// 54 becomes a trap
add(104.8, (t) => rot(grey(city(t, { warm: 0 }), 0.2) + C(randomExtra(5), 960, 1040, 1.2, 'panic', t, { o: { sweat: true } }), -8 - t * 2) + title('A TRAP', t - 0.3, { y: 220, size: 140, color: '#E63946' }), push(1.08, 1.14));
// 55 but people are clever
add(106.5, (t) => sky('#FFD27A', '#FFF1D6') + C(hero, 960, 1640, 3.2, 'confident', t, { shadow: false, arms: 'none', look: [0.3, -0.1] }) + sparkle(1260, 300, t, 1.4) + sparkle(700, 240, t + 0.4, 0.8), push(1.06, 1, 960, 500));
// 56 hydrants
add(108.3, keep(shot56, 'shot-56-hydrant'));
// 57-60 montage pieces (also used by 61)
const fountainShot = (t) => sky() + hedge(620) + grass(620, '#7CCB7A') + fountain(t, 960, 760) + wader(randomExtra(7), 760, 770, 0.5, t, 'content', 1) + wader(randomExtra(8), 1150, 780, 0.5, t, 'content', 2);
const carwashShot = (t) => carwash(t) + C(randomExtra(9), 960, 980, 1.2, 'content', t, { arms: 'up' });
const aquariumShot = (t) => aquarium(t) + C(friend, 960, 1180, 1.4, 'content', t, { shadow: false, arms: 'wave' }) + bubbles(t, { x0: 300, x1: 1600, y0: 940, y1: 160, n: 14 }) + R(260, 140, 1400, 820, 20, 'none', 12);
const pondShot = (t) => pond(t) + wader(extra('#EBC7A8', '#8DB38B', 'none', '#ddd'), 960, 800, 0.9, t, 'content', 3);
add(110.3, fountainShot, push(1, 1.05));
add(111.2, carwashShot, push(1, 1.05));
add(112.2, aquariumShot, push(1, 1.05));
add(113.2, pondShot, push(1, 1.05));
// 61 anything with moving water: montage grid
add(114.3, (t) => fill(LINE) + [fountainShot, carwashShot, aquariumShot, pondShot].map((f, i) => { const id = uid('mg'); const x = (i % 2) * 960, y = Math.floor(i / 2) * 540; return `<defs><clipPath id="${id}"><rect x="${x + 8}" y="${y + 8}" width="944" height="524" rx="20"/></clipPath></defs><g clip-path="url(#${id})">${at(x, y, 0.5, f(t))}</g>`; }).join('') + title('MOVING WATER = LIFE', t - 0.6, { y: 540, size: 90 }));
// 62 becomes a lifeboat: hero + parent safe
add(116.5, (t) => sky() + hedge(620) + grass(620, '#7CCB7A') + fountain(t, 960, 760) + wader(hero, 800, 780, 0.6, t, 'content', 0) + wader(parent, 1120, 780, 0.6, t, 'content', 1), push(1.06, 1));
// 63 wait: freeze frame
add(118.2, (t) => grey(sky() + hedge(620) + grass(620, '#7CCB7A') + fountain(0.3, 960, 760) + wader(hero, 800, 780, 0.6, 0.3, 'content', 0) + wader(parent, 1120, 780, 0.6, 0.3, 'content', 1), 0) + title('WAIT', t, { y: 200, size: 160, color: CORAL }), shake(8, 0, 0.2));
// 64 it gets even stranger
add(119.4, (t) => bgGrad('#6B4BD8', '#2E2A4F') + C(hero, 960, 1640, 3.2, 'wonder', t, { shadow: false, arms: 'none' }) + sparkle(1300, 260, t, 1) + sparkle(600, 380, t + 0.3, 0.7) + sparkle(1450, 620, t + 0.6, 0.6), push(1, 1.08, 960, 500));
// 65 cold water holds more oxygen
add(121.4, (t) => grid(t) + glass(960, 600, true, 14, t) + label(960, 140, 'COLD', span(t, 0.1, 0.3), 80, '#1E6F95'));
// 66 than warm water
add(123.3, (t) => grid(t) + glass(960, 600, false, 4, t) + sparkle(1300, 250, t, 1.4, '#FFD27A') + label(960, 140, 'WARM', span(t, 0.1, 0.3), 80, CORAL));
// 67 5 °C lake
add(124.9, (t) => lake(t, { sky: ['#B8D8F0', '#EEF6FB'], water: ['#6FB8DA', '#2F7FA6'], snow: true }) + shore(true) + card('5 °C', span(t, 0.3, 0.6), { color: '#1E6F95' }), push(1.04, 1));
// 68 70 percent more oxygen
add(127.7, (t) => { const k = easeOut(span(t, 0.2, 1.2)); return grid(t) + R(560, 900 - 600 * k, 300, 600 * k, 20, '#6FB8DA', 8) + R(1060, 900 - 350 * k, 300, 350 * k, 20, CORAL, 8) + `<line x1="400" y1="900" x2="1520" y2="900" stroke="${LINE}" stroke-width="10"/>` +
  Tx(710, 980, '5 °C', 60, LINE, 'middle', 900) + Tx(1210, 980, '30 °C', 60, LINE, 'middle', 900) + label(710, 230, '+70% O₂', span(t, 1.1, 1.3), 70, '#1E6F95'); });
// 69 30 °C tropical river
add(130.1, (t) => river(t, { bank: '#2E8B57', water: ['#8FB97A', '#5E8F55'], y: 520 }) + blur(Array.from({ length: 10 }, (_, i) => `<circle cx="${i * 220}" cy="440" r="${120 + (i % 3) * 30}" fill="#2E8B57"/>`).join('')) + `<circle cx="1640" cy="160" r="90" fill="#FFD27A" stroke="${LINE}" stroke-width="6"/>` + card('30 °C', span(t, 0.3, 0.6), { x: 140 }), push(1.04, 1));
// 70 so for once: globe
add(133.0, (t) => fill('#0E1B33') + globe(t * 2, 1, 0));
// 71 Norway
add(134.4, (t) => lake(t, { sky: ['#8FB8E0', '#E6F0F8'], water: ['#3E86B3', '#1C4E73'] }) + wader(randomExtra(2), 960, 820, 0.8, t, 'content', 0) + pin(960, 380, 'NORWAY', span(t, 0.1, 0.4), '#3A7BD5'), push(1, 1.05));
// 72 Bangkok
add(136.1, (t) => river(t, { bank: '#C9A27E', water: ['#B9A36A', '#8C7A47'], y: 560 }) + wader(randomExtra(6), 960, 840, 0.8, t, 'puffed', 0) + pin(960, 420, 'BANGKOK', span(t, 0.1, 0.4), CORAL) + `<circle cx="1640" cy="160" r="90" fill="#FFD27A" stroke="${LINE}" stroke-width="6"/>`, push(1, 1.05));
// 73 there's a catch: smile freezes
add(137.8, (t, d) => lake(t, { sky: ['#B8D8F0', '#EEF6FB'], water: ['#6FB8DA', '#2F7FA6'], snow: true }) + wader(hero, 960, 760, 1.4, t, t > d * 0.45 ? 'shiver' : 'content', 0), (t, d) => ({ z: mix(1, 1.12, t / d), cx: 960, cy: 500, dx: t > d * 0.45 ? Math.sin(t * 80) * 4 : 0 }));
// 74 water pulls heat out: thermal look
add(139.5, (t, d) => { const k = span(t, 0, d); const th = extra(k > 0.5 ? '#FFB347' : '#FFE14D', k > 0.5 ? '#FF7A3A' : '#FF4E3A', 'none', '#FF9F1C', '#C2185B'); let b = bgGrad('#2A1B5E', '#120A33') + C(th, 960, 1180, 1.8, 'shiver', t, { shadow: false }) + `<rect x="-600" y="${760 - k * 80}" width="3120" height="800" fill="#2F49C8" opacity=".85"/>`;
  for (let i = 0; i < 8; i++) { const ph = (t * 1.2 + i / 8) % 1; b += line(`M ${960 + (i - 3.5) * 70},${720 + ph * 200} q 20,30 0,60`, 10, '#FF7A3A', `opacity="${1 - ph}"`); } return b + label(960, 120, 'HEAT LOSS', span(t, 0.1, 0.3), 60, '#E63946'); });
// 75 25 times faster
add(141.1, (t) => grid(t) + label(560, 300, 'AIR', 1, 70) + label(1360, 300, 'WATER', 1, 70, '#1E6F95') + line(`M 560,450 l 0,${120 * span(t, 0.2, 1.4)}`, 16, CORAL) + Array.from({ length: 5 }, (_, i) => line(`M ${1260 + i * 50},450 l 0,${420 * span(t, 0.2, 0.7)}`, 16, CORAL)).join('') + card('25× faster', span(t, 0.5, 0.8), { x: 700, y: 560, w: 520, size: 80 }));
// 76 also trying to freeze you: parent shivering
add(143.7, (t) => lake(t, { sky: ['#9AB4D8', '#E0EAF4'], water: ['#5EA6CC', '#2F7FA6'], snow: true }) + wader(hero, 620, 760, 1.1, t, 'worried', 0) + wader(parent, 1300, 760, 1.1, t, 'shiver', 1), (t) => ({ z: 1.02, dx: Math.sin(t * 60) * 2 }));
// 77 towel
add(145.8, keep(shot77, 'shot-77-towel'));
// 78 by midnight
add(148.2, (t) => lake(t, { sky: ['#0B1F2A', '#1E3A4A'], water: ['#12343B', '#0A1E24'], night: true }) + title('00:00', t, { y: 520, size: 200, color: MINT }), push(1.06, 1));
// 79 the survivors: waterfall
add(149.6, (t) => cliffFall(t) + water(t, 800, '#7FD0EE', '#3E9CC9') + [0, 1, 2, 3].map((i) => wader(randomExtra(i + 3), 520 + i * 300, 900 + (i % 2) * 40, 0.6, t, 'content', i)).join(''), push(1.05, 1));
// 80 the perfect water: hero + parent in stream
add(151.4, (t) => stream(t) + wader(hero, 820, 900, 0.9, t, 'content', 0) + wader(parent, 1120, 920, 0.9, t, 'content', 1), push(1, 1.05));
// 81 cool
add(153.1, (t) => stream(t) + card('12 °C', span(t, 0, 0.25), { x: 740, y: 380, color: '#1E6F95' }));
// 82 clean
add(154.0, (t) => stream(t) + sparkle(700, 820, t, 1.3) + sparkle(1200, 760, t + 0.3, 1.0) + sparkle(960, 960, t + 0.6, 1.5), push(1.04, 1.1, 960, 800));
// 83 and always flowing: pull out, hero smug
add(154.7, (t, d) => at(960 - 960 * mix(1.25, 0.9, t / d), 540 - 540 * mix(1.25, 0.9, t / d), mix(1.25, 0.9, t / d), stream(t) + wader(hero, 960, 880, 1, t, 'confident', 0)));

const PLAN_END = 156.14;
const shots = S.map((s, i) => ({ ...s, n: i + 1, start: toAudio(s.plan) }));
for (let i = 0; i < shots.length; i++) shots[i].end = i + 1 < shots.length ? shots[i + 1].start : AUDIO_DUR;
// 84 button, after the narration: wristband notification
shots.push({ n: 84, start: AUDIO_DUR, end: AUDIO_DUR + 2.4, f: (t) => bandInsert(t, '', { bg: ['#12343B', '#0A1E24'] }) +
  `<g transform="translate(960,${mix(1300, 860, easeBack(span(t, 0.1, 0.5)))})">` + R(-560, -90, 1120, 180, 50, '#FFF8EE', 8) + Tx(-500, -20, 'NEW MESSAGE', 40, CORAL, 'start', 900) + Tx(-500, 46, 'The fish want their river back.', 50, LINE, 'start', 800) + `</g>` });
export const SHOT_LIST = shots;
export const FILM_DUR = shots[shots.length - 1].end;

export function filmFrame(G) {
  let i = shots.findIndex((s) => G < s.end);
  if (i < 0) i = shots.length - 1;
  const s = shots[i], t = G - s.start, d = s.end - s.start;
  const out = s.f(t, d);
  if (out.startsWith('<svg')) return out;
  return frame(out, 1920, 1080, true, s.cam ? s.cam(t, d) : null);
}
