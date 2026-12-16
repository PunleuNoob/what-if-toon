// Reusable sets, props and on-screen graphics for Pebble films.
// Every set is a plain function returning SVG; motion comes from the time arguments.
import { CAST, LINE, MINT, CORAL, character, mitt, extra, shade, span, easeOut, easeBack, mix } from '../pebble.mjs';
import { lg, P, R, Tx } from '../shots.mjs';

export { lg, P, R, Tx };
let n = 0;
export const uid = (p = 'k') => `${p}${++n}`;
export const W = 1920, H = 1080;

export const fill = (c) => `<rect x="-600" y="-600" width="3120" height="2280" fill="${c}"/>`;
export const grad = (a, b, x2 = 0, y2 = 1) => { const id = uid('g'); return { id, def: `<defs>${lg(id, [[0, a], [1, b]], x2, y2)}</defs>`, url: `url(#${id})` }; };
export const bgGrad = (a, b) => { const g = grad(a, b); return g.def + `<rect x="-600" y="-600" width="3120" height="2280" fill="${g.url}"/>`; };
export const blur = (svg, s = 3) => `<g filter="url(#${s > 4 ? 'dof2' : 'dof'})">${svg}</g>`;
export const grey = (svg, amount = 0.25) => { const id = uid('sat'); return `<defs><filter id="${id}"><feColorMatrix type="saturate" values="${amount}"/></filter></defs><g filter="url(#${id})">${svg}</g>`; };
export const rot = (svg, deg, cx = 960, cy = 540) => `<g transform="rotate(${deg},${cx},${cy})">${svg}</g>`;
export const at = (x, y, s, svg) => `<g transform="translate(${x},${y}) scale(${s})">${svg}</g>`;
export const tint = (color, a) => `<rect x="-600" y="-600" width="3120" height="2280" fill="${color}" opacity="${a}"/>`;
export const line = (d, w = 7, c = LINE, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

// ---------------- graphics ----------------
// Floating stat card that slides in from the right.
export function card(text, k, { x = 1420, y = 120, w = 440, size = 76, color = CORAL, sub = '' } = {}) {
  if (k <= 0) return '';
  const e = easeBack(Math.min(1, k));
  const ox = (1 - e) * 600;
  return `<g transform="translate(${x + ox},${y})" opacity="${Math.min(1, k * 3)}">` +
    `<rect x="6" y="10" width="${w}" height="${sub ? 190 : 150}" rx="34" fill="#000" opacity=".18"/>` +
    R(0, 0, w, sub ? 190 : 150, 34, '#FFF8EE', 7) + Tx(w / 2, 104, text, size, color, 'middle', 900) +
    (sub ? Tx(w / 2, 160, sub, 34, LINE, 'middle', 800) : '') + `</g>`;
}
// In-world title: big words that pop in one by one.
export function title(words, T, { y = 560, size = 120, color = '#FFF8EE', stroke = LINE, per = 0.18, x = 960 } = {}) {
  const ws = words.split(' ');
  const cw = (w) => w.length * size * 0.8, gap = size * 0.42;
  let cx = x - (ws.reduce((a, w) => a + cw(w), 0) + gap * (ws.length - 1)) / 2, s = '';
  ws.forEach((w, i) => {
    const k = easeBack(span(T, i * per, i * per + 0.2));
    const wx = cx + cw(w) / 2;
    cx += cw(w) + gap;
    if (k <= 0) return;
    s += `<g transform="translate(${wx},${y}) scale(${k})"><text text-anchor="middle" font-family="Nunito, 'DejaVu Sans', sans-serif" font-weight="900" font-size="${size}" fill="${color}" stroke="${stroke}" stroke-width="${size / 7}" paint-order="stroke" dominant-baseline="middle">${w}</text></g>`;
  });
  return s;
}
export const label = (x, y, text, k, size = 54, color = LINE) => k <= 0 ? '' :
  `<g transform="translate(${x},${y}) scale(${easeBack(Math.min(1, k))})"><rect x="${-text.length * size * 0.38 - 28}" y="${-size * 0.85}" width="${text.length * size * 0.76 + 56}" height="${size * 1.25}" rx="${size * 0.4}" fill="#FFF8EE" stroke="${LINE}" stroke-width="6"/>${Tx(0, size * 0.12, text, size, color, 'middle', 900)}</g>`;
export function pin(x, y, text, k, color = CORAL) {
  if (k <= 0) return '';
  const e = easeBack(Math.min(1, k));
  return `<g transform="translate(${x},${y - (1 - e) * 80})" opacity="${Math.min(1, k * 2)}">` +
    P('M 0,0 C -40,-50 -46,-80 -46,-96 A 46 46 0 1 1 46,-96 C 46,-80 40,-50 0,0 Z', color, 7) + `<circle cx="0" cy="-96" r="18" fill="#FFF8EE" stroke="${LINE}" stroke-width="5"/>` +
    label(0, -190, text, 1, 50) + `</g>`;
}
export function redX(x, y, k, s = 1) {
  if (k <= 0) return '';
  const e = easeBack(Math.min(1, k));
  return `<g transform="translate(${x},${y}) scale(${s * e}) rotate(-8)">${line('M -90,-90 L 90,90 M 90,-90 L -90,90', 46, '#fff')}${line('M -90,-90 L 90,90 M 90,-90 L -90,90', 30, '#E63946')}</g>`;
}
export function speedLines(T, color = '#fff', n = 14, dir = 1) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const y = 80 + ((i * 137) % 920), len = 200 + (i % 4) * 120;
    const x = ((i * 311 + T * 3600 * dir) % 2600) - 340;
    s += line(`M ${dir > 0 ? 1920 - x : x},${y} l ${-len * dir},0`, 10 - (i % 3) * 2, color, `opacity=".7"`);
  }
  return s;
}
export function bubbles(T, { x0 = 0, x1 = 1920, y0 = 1100, y1 = -100, n = 26, r = 14, speed = 260 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i * 397) % (x1 - x0)) + Math.sin(T * 3 + i) * 12;
    const span_ = y0 - y1;
    const y = y0 - ((i * 173 + T * speed * (0.7 + (i % 3) * 0.2)) % span_);
    const rr = r * (0.5 + (i % 4) * 0.25);
    s += `<circle cx="${x}" cy="${y}" r="${rr}" fill="#E9FBFF" fill-opacity=".35" stroke="#fff" stroke-width="3" opacity=".85"/><circle cx="${x - rr * 0.35}" cy="${y - rr * 0.35}" r="${rr * 0.25}" fill="#fff"/>`;
  }
  return s;
}
export function sparkle(x, y, T, s = 1, c = '#FFF8EE') {
  const k = 0.6 + 0.4 * Math.abs(Math.sin(T * 8));
  return `<g transform="translate(${x},${y}) scale(${s * k})"><path d="M 0,-40 Q 6,-6 40,0 Q 6,6 0,40 Q -6,6 -40,0 Q -6,-6 0,-40 Z" fill="${c}" stroke="${LINE}" stroke-width="4"/></g>`;
}
// Red/heartbeat vignette pulse.
export function pulse(T, color = '#E63946', bpm = 110, a = 0.35) {
  const id = uid('pv');
  const k = Math.pow(Math.max(0, Math.sin(T * Math.PI * bpm / 60)), 6);
  return `<defs><radialGradient id="${id}" cx="50%" cy="50%" r="70%"><stop offset="55%" stop-color="${color}" stop-opacity="0"/><stop offset="100%" stop-color="${color}" stop-opacity="${a * k}"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#${id})"/>`;
}
export function closingEyes(k) { // POV blackout from the edges
  if (k <= 0) return '';
  const id = uid('ce');
  return `<defs><radialGradient id="${id}" cx="50%" cy="50%" r="${mix(90, 30, k)}%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="${Math.min(1, k * 1.2)}"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#${id})"/>`;
}

// Big close-up of the hero's forearm and wristband showing a value.
export function bandInsert(T, text, { color = MINT, sub = '', bg = ['#1F3B44', '#12343B'], shake = 0 } = {}) {
  const hero = CAST.hero;
  let s = bgGrad(bg[0], bg[1]);
  s += `<g transform="translate(${Math.sin(T * 80) * shake},0)">`;
  s += line('M -100,1120 L 760,640 L 1900,560', 330, LINE) + line('M -100,1120 L 760,640 L 1900,560', 306, hero.top);
  s += line('M 1180,618 L 1330,606', 306, hero.accent);
  s += `<circle cx="1560" cy="560" r="170" fill="${hero.skin}" stroke="${LINE}" stroke-width="12"/>`;
  s += `<rect x="760" y="380" width="520" height="340" rx="90" fill="${color}" filter="url(#glow)" opacity="${0.6 + 0.3 * Math.abs(Math.sin(T * 5))}"/>`;
  s += R(780, 400, 480, 300, 80, '#14302F', 14) + R(810, 430, 420, 240, 56, color, 6);
  s += `<text x="1020" y="${sub ? 560 : 585}" text-anchor="middle" font-family="Nunito, 'DejaVu Sans', sans-serif" font-weight="900" font-size="${text.length > 3 ? 130 : 170}" fill="#14302F">${text}</text>`;
  if (sub) s += Tx(1020, 640, sub, 46, '#14302F', 'middle', 900);
  s += `</g>`;
  return s;
}

// ---------------- sets ----------------
export function bedroom(T, { dawn = 1 } = {}) {
  const wall = grad('#BCCBE0', '#E7E0D6'), sky = grad('#FFC98F', '#9CCFF2');
  let b = wall.def + sky.def + `<rect x="-600" y="-600" width="3120" height="2280" fill="${wall.url}"/>`;
  b += blur(R(110, 150, 430, 470, 14, '#F3E3C8', 10) + R(140, 180, 370, 410, 6, sky.url, 5) +
    Array.from({ length: 12 }, (_, i) => `<rect x="140" y="${205 + i * 34}" width="370" height="15" fill="#F3E3C8" opacity=".85"/>`).join('') +
    R(1580, 660, 260, 240, 12, '#C98B62') + R(1640, 560, 110, 90, 18, '#FFF3E0', 5) + Tx(1695, 622, '6:59', 34, CORAL, 'middle', 900) +
    line('M 1700,560 L 1700,430', 6) + P('M 1640,430 L 1760,430 L 1730,360 L 1670,360 Z', '#FFD27A', 6));
  b += `<rect x="-600" y="1000" width="3120" height="700" fill="#B9A58F"/>`;
  b += R(560, 330, 900, 640, 60, '#C98B62', 8) + R(600, 370, 820, 560, 44, shade('#C98B62', 0.9), 4);
  b += P('M 470,640 Q 460,520 600,515 L 1420,515 Q 1560,520 1550,640 Q 1560,780 1420,790 L 600,790 Q 460,780 470,640 Z', '#FFFFFF', 7);
  return b;
}
export const duvet = () => P('M 300,900 C 650,840 1350,845 1700,905 L 1780,1700 L 240,1700 Z', '#8FD3FF', 8) +
  line('M 520,960 Q 700,930 860,975 M 1160,970 Q 1330,935 1500,980', 7, shade('#8FD3FF', 0.78));

export function hallway(T, { pan = 0 } = {}) {
  let b = bgGrad('#F3E3C8', '#E7D3B5');
  b += `<g transform="translate(${-pan},0)">`;
  b += `<rect x="-600" y="780" width="4000" height="900" fill="#C98B62"/>`;
  for (let x = -600; x < 3400; x += 120) b += `<line x1="${x}" y1="780" x2="${x - 60}" y2="1080" stroke="${shade('#C98B62', 0.85)}" stroke-width="4"/>`;
  b += `<rect x="-600" y="770" width="4000" height="16" fill="#FFF3E0" stroke="${LINE}" stroke-width="4"/>`;
  for (const x of [200, 1100, 2000, 2900]) b += R(x, 230, 300, 545, 8, '#FFF3E0', 7) + `<circle cx="${x + 260}" cy="510" r="11" fill="#E6B24A" stroke="${LINE}" stroke-width="4"/>`;
  for (const x of [700, 1600, 2500]) b += R(x, 300, 200, 150, 8, '#8DB38B', 6) + R(x + 20, 320, 160, 110, 4, '#8FD3FF', 3);
  b += `</g>`;
  return b;
}

export function bathroom(T, { shower = false, flow = 1, waterLevel = 1 } = {}) {
  const wall = grad('#F5E9D6', '#EBDCC4'), water = grad('#9EE3F5', '#5CB8D6');
  let b = wall.def + water.def + `<rect x="-600" y="-600" width="3120" height="2280" fill="${wall.url}"/>`;
  b += `<rect x="-600" y="470" width="3120" height="330" fill="#6CC1B6"/>`;
  for (let y = 470, r = 0; y < 800; y += 36, r++) {
    b += `<line x1="-600" y1="${y}" x2="2520" y2="${y}" stroke="#4E9F95" stroke-width="3"/>`;
    for (let x = -600 + (r % 2) * 40; x < 2520; x += 80) b += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 36}" stroke="#4E9F95" stroke-width="3"/>`;
  }
  b += `<rect x="-600" y="462" width="3120" height="14" fill="#F7F1E6" stroke="${LINE}" stroke-width="4"/>`;
  b += `<rect x="-600" y="800" width="3120" height="900" fill="#DCD3C6"/><line x1="-600" y1="800" x2="2520" y2="800" stroke="${LINE}" stroke-width="5"/>`;
  for (let i = -8; i < 18; i++) b += `<line x1="${960 + i * 140}" y1="800" x2="${960 + i * 260}" y2="1200" stroke="#C9BFB1" stroke-width="3"/>`;
  if (shower) {
    b += line('M 960,0 L 960,150 Q 960,180 930,180 L 860,180', 14) + `<ellipse cx="830" cy="190" rx="90" ry="26" fill="#C0C7D0" stroke="${LINE}" stroke-width="6"/>`;
    for (let i = 0; i < 12 * flow; i++) {
      const x = 760 + i * 13, ph = (T * 900 + i * 70) % 700;
      b += line(`M ${x},${215 + ph * 0.2} L ${x - 20 + i * 2},${215 + ph}`, 5, '#BFE6FA', `opacity="${0.4 + 0.5 * flow}"`);
    }
  } else {
    b += blur(R(1240, 130, 330, 260, 120, '#CFE8F2', 8) + `<circle cx="1405" cy="70" r="40" fill="#FFF3E0" stroke="${LINE}" stroke-width="5"/>`);
  }
  return b;
}
export function tub(T, { x = 1080, waterLevel = 1, splash = 0 } = {}) {
  const wg = grad('#9EE3F5', '#5CB8D6');
  let b = wg.def + P(`M ${x},640 L ${x + 750},640 Q ${x + 770},640 ${x + 766},662 L ${x + 730},820 Q ${x + 720},860 ${x + 680},860 L ${x + 70},860 Q ${x + 30},860 ${x + 20},820 L ${x - 16},662 Q ${x - 20},640 ${x},640 Z`, '#FFFFFF', 8);
  const wy = 664 + (1 - waterLevel) * 120;
  b += `<path d="M ${x + 6},${wy} L ${x + 754},${wy} L ${x + 748},${wy + 26} L ${x + 12},${wy + 26} Z" fill="${wg.url}"/>`;
  b += line(`M ${x + 50},${wy + 12} q 20,-8 40,0 t 40,0 M ${x + 420},${wy + 14} q 20,-8 40,0 t 40,0`, 5, '#fff');
  if (splash > 0) for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI, r = splash * 260;
    b += `<circle cx="${x + 380 + Math.cos(a) * r * 1.4}" cy="${650 - Math.sin(a) * r + splash * splash * 120}" r="${12 - i % 3 * 3}" fill="#BFE6FA" stroke="${LINE}" stroke-width="3" opacity="${1 - splash * 0.6}"/>`;
  }
  return b;
}

export function city(T, { warm = 1 } = {}) {
  let b = bgGrad(warm ? '#8FD3FF' : '#AFC3D3', warm ? '#FFE2BE' : '#D8DDE2');
  const blds = [[-300, 200, 300, '#E9B48A'], [-20, 180, 380, '#F3C9A5'], [340, 120, 320, '#E9B48A'], [640, 220, 360, '#F7D9B0'], [980, 90, 330, '#E7A98A'], [1290, 200, 360, '#F3C9A5'], [1630, 140, 320, '#E9B48A'], [1950, 220, 300, '#F7D9B0']];
  let bl = '';
  for (const [x, y, w, c] of blds) {
    bl += R(x, y, w, 760 - y, 0, c, 6);
    for (let wy = y + 50; wy < 690; wy += 95) for (let wx = x + 40; wx < x + w - 60; wx += 90) bl += R(wx, wy, 50, 60, 6, '#BFE6FA', 4);
  }
  b += blur(bl);
  b += `<rect x="-600" y="760" width="3120" height="120" fill="#D9CFC2"/><rect x="-600" y="880" width="3120" height="800" fill="#8A8F99"/>`;
  b += `<line x1="-600" y1="760" x2="2520" y2="760" stroke="${LINE}" stroke-width="5"/><rect x="-600" y="872" width="3120" height="14" fill="#BDB2A4" stroke="${LINE}" stroke-width="4"/>`;
  for (let x = -560; x < 2520; x += 240) b += `<rect x="${x}" y="975" width="120" height="14" rx="5" fill="#fff" opacity=".8"/>`;
  return b;
}

export function grid(T) {
  let b = fill('#FBF6EC');
  for (let x = -600; x < 2520; x += 48) b += `<line x1="${x}" y1="-600" x2="${x}" y2="1680" stroke="#CFE3F0" stroke-width="2"/>`;
  for (let y = -600; y < 1680; y += 48) b += `<line x1="-600" y1="${y}" x2="2520" y2="${y}" stroke="#CFE3F0" stroke-width="2"/>`;
  return b;
}

export function lake(T, { sky = ['#3C3A6B', '#FFB38A'], water = ['#1E5A62', '#12343B'], snow = false, night = false } = {}) {
  let b = bgGrad(sky[0], sky[1]);
  if (night) { b += `<circle cx="1500" cy="200" r="80" fill="#FFF3D6" stroke="${LINE}" stroke-width="5"/>`; for (let i = 0; i < 40; i++) b += `<circle cx="${(i * 233) % 1920}" cy="${(i * 97) % 500}" r="${2 + i % 3}" fill="#fff" opacity="${0.4 + 0.5 * Math.abs(Math.sin(T * 2 + i))}"/>`; }
  let m = '';
  for (const [x, w, h, c] of [[-300, 960, 420, '#4F5B8A'], [520, 820, 520, '#5B678F'], [1200, 1100, 440, '#4A5683']]) {
    const top = 640 - h;
    m += P(`M ${x},640 L ${x + w / 2},${top} L ${x + w},640 Z`, c, 6);
    m += P(`M ${x + w / 2 - 90},${top + 110} L ${x + w / 2},${top} L ${x + w / 2 + 90},${top + 110} L ${x + w / 2 + 40},${top + 90} L ${x + w / 2},${top + 120} L ${x + w / 2 - 40},${top + 92} Z`, '#FFFFFF', 5);
  }
  for (let x = -600; x < 2520; x += 70) { const h = 70 + (Math.abs(x) * 7) % 50; m += `<path d="M ${x},650 L ${x + 30},${650 - h} L ${x + 60},650 Z" fill="${snow ? '#DDE8EE' : '#26404A'}"/>`; }
  b += blur(m);
  const wg = grad(water[0], water[1]);
  b += wg.def + `<rect x="-600" y="640" width="3120" height="1100" fill="${wg.url}"/>`;
  for (let i = 0; i < 12; i++) b += line(`M ${-200 + i * 190 + ((T * 30) % 190)},${700 + (i % 3) * 50} q 40,-10 80,0`, 5, MINT, `opacity=".5"`);
  return b;
}
export const shore = (snow = false) => P('M -600,930 C 300,880 600,900 900,910 C 1200,920 1500,890 2520,920 L 2520,1700 L -600,1700 Z', snow ? '#EEF4F7' : '#7A6E66', 6);

export function river(T, { bank = '#5CC46B', water = ['#5CB8D6', '#2F8FB0'], y = 560 } = {}) {
  let b = bgGrad('#8FD3FF', '#E6F4FF');
  b += blur(`<path d="M -600,${y} Q 400,${y - 120} 960,${y - 40} T 2520,${y - 60} L 2520,${y + 40} L -600,${y + 40} Z" fill="#7FBF7A"/>`);
  b += `<rect x="-600" y="${y}" width="3120" height="80" fill="${bank}"/>`;
  const wg = grad(water[0], water[1]);
  b += wg.def + `<rect x="-600" y="${y + 70}" width="3120" height="1200" fill="${wg.url}"/>`;
  for (let i = 0; i < 18; i++) b += line(`M ${-300 + ((i * 260 + T * 180) % 2700)},${y + 120 + (i % 5) * 80} q 50,-14 100,0`, 6, '#fff', `opacity=".6"`);
  return b;
}

// Head-and-shoulders bobbing above water (people wading/swimming).
export function wader(c, x, y, s, T, expr = 'content', i = 0) {
  const bob = Math.sin(T * 4 + i) * 6;
  const id = uid('wd');
  return `<defs><clipPath id="${id}"><rect x="-600" y="-600" width="3120" height="${600 + y}"/></clipPath></defs>` +
    `<g clip-path="url(#${id})">${character(c, { x, y: y + 300 * s + bob, s, expr, look: [Math.sin(i) * 0.5, 0], arms: 'down', shadow: false, o: { blink: (T + i * 0.4) % 2 < 0.1 } }).svg}</g>` +
    `<ellipse cx="${x}" cy="${y + bob * 0.3}" rx="${110 * s}" ry="${16 * s}" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>`;
}

export const randomExtra = (i) => {
  const skins = ['#F6D7BD', '#E9C1A0', '#C98B62', '#D9A27F', '#F2CFB0', '#8D5A3C', '#EBC7A8'];
  const tops = ['#6EC6FF', '#FFD27A', '#A78BFA', '#8DB38B', '#FF9F1C', '#E63946', '#5CC46B', '#F48FB1'];
  const hairs = ['short', 'beanie', 'puff', 'none', 'bun', 'short', 'wedge'];
  const hc = [LINE, '#8A5A3B', '#5A3A2A', '#E6B24A', LINE, '#6B4BD8'];
  return extra(skins[i % skins.length], tops[(i * 3) % tops.length], hairs[(i * 5) % hairs.length], hc[(i * 7) % hc.length]);
};
export { character, mitt, extra, CAST, LINE, MINT, CORAL, shade, span, easeOut, easeBack, mix };
