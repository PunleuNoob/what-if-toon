// Scenes for test 001 "Tomorrow Morning" plus the cast sheet.
import { CAST, LINE, MINT, CORAL, character, head, mitt, extra, frame, shade, span, easeOut, easeInOut, easeBack, mix, poseBlend } from './pebble.mjs';

// Clip timing from the shot list: start time in the narration and duration (seconds).
export const TIMING = {
  'shot-03-wake-up': { start: 3.8, dur: 1.3 },
  'shot-17-bathroom-door': { start: 30.1, dur: 2.0 },
  'shot-45-forty-floors': { start: 87.9, dur: 1.9 },
  'shot-56-hydrant': { start: 108.3, dur: 2.0 },
  'shot-77-towel': { start: 145.8, dur: 2.4 },
};
const shakeAt = (t, a, b, amp = 8) => (t > a && t < b ? Math.sin(t * 90) * amp * (1 - span(t, a, b)) : 0);

const { hero, parent, rival, coach, friend } = CAST;
export const lg = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
export const P = (d, fill, sw = 6, extra = '') => `<path d="${d}" fill="${fill}" stroke="${LINE}" stroke-width="${sw}" stroke-linejoin="round" ${extra}/>`;
export const R = (x, y, w, h, rx, fill, sw = 6, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${LINE}" stroke-width="${sw}" ${extra}/>`;
export const Tx = (x, y, txt, size = 40, fill = LINE, anchor = 'middle', weight = 800) =>
  `<text x="${x}" y="${y}" font-family="Nunito, 'DejaVu Sans', sans-serif" font-weight="${weight}" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${txt}</text>`;

// ---------------- cast sheet ----------------
export function castSheet() {
  let b = `<rect width="1920" height="1080" fill="#F7EFE3"/>`;
  b += Tx(60, 80, 'PEBBLE — cast sheet', 46, LINE, 'start', 900);
  b += Tx(60, 118, 'Locked designs from references/character-bible.md · outline #3B2B26', 22, '#7a6a62', 'start', 600);
  const row = [[hero, 'Hero ("You")', 'confident'], [parent, 'Parent', 'content'], [rival, 'Rival', 'deadpan'], [friend, 'Best friend', 'wonder'], [coach, 'Coach', 'determined']];
  row.forEach(([c, name, expr], i) => {
    const x = 220 + i * 370;
    b += character(c, { x, y: 640, s: 1.05, expr, arms: i === 0 ? 'hips' : 'down', armsR: i === 0 ? 'wave' : undefined }).svg;
    b += Tx(x, 700, name, 30);
  });
  b += `<line x1="60" y1="748" x2="1860" y2="748" stroke="#d8c9b8" stroke-width="3"/>`;
  b += Tx(60, 790, 'Hero expression sheet — the eyes do the acting', 26, LINE, 'start', 800);
  const ex = ['confident', 'shock', 'panic', 'wonder', 'deadpan', 'worried', 'determined', 'puffed', 'content'];
  ex.forEach((e, i) => {
    const x = 150 + i * 205;
    b += `<g transform="translate(${x},920) scale(.62)">${head(hero, e, [0, 0], e === 'panic' ? { sweat: true } : {})}</g>`;
    b += Tx(x, 1040, e, 22, '#5a4a42', 'middle', 700);
  });
  return frame(b, 1920, 1080, false);
}

// ---------------- shot 3: wake-up shock (bedroom, dawn, close-up) ----------------
export function shot03(t) {
  const d = TIMING['shot-03-wake-up'].dur, T = t ?? d;
  const pop = easeBack(span(T, 0, 0.35));
  let b = `<defs>${lg('wall3', [[0, '#BCCBE0'], [1, '#E7E0D6']])}${lg('dawn', [[0, '#FFC98F'], [0.55, '#FFE2BE'], [1, '#9CCFF2']])}${lg('beam', [[0, '#FFF1D6', 0.55], [1, '#FFF1D6', 0]], 1, 1)}</defs>`;
  b += `<rect width="1920" height="1080" fill="url(#wall3)"/>`;
  // window with blinds
  b += `<g filter="url(#dof)">` + R(110, 150, 430, 470, 14, '#F3E3C8', 10) + R(140, 180, 370, 410, 6, 'url(#dawn)', 5);
  for (let y = 205; y < 590; y += 34) b += `<rect x="140" y="${y}" width="370" height="15" fill="#F3E3C8" opacity=".85"/>`;
  b += `<path d="M 330,180 L 330,590" stroke="${LINE}" stroke-width="4"/>`;
  // lamp + clock on bedside table
  b += R(1580, 660, 260, 240, 12, '#C98B62') + R(1610, 690, 200, 70, 8, shade('#C98B62', 0.88), 4);
  b += R(1640, 560, 110, 90, 18, '#FFF3E0', 5) + Tx(1695, 622, '6:59', 34, CORAL, 'middle', 900);
  b += P('M 1700,560 L 1700,430', 'none', 6) + P('M 1640,430 L 1760,430 L 1730,360 L 1670,360 Z', '#FFD27A', 6);
  b += `</g>`;
  b += `<polygon points="510,200 540,600 1300,1080 1500,1080" fill="url(#beam)"/>`;
  // headboard + pillow
  b += R(560, 330, 900, 640, 60, '#C98B62', 8) + R(600, 370, 820, 560, 44, shade('#C98B62', 0.9), 4);
  b += P('M 470,640 Q 460,520 600,515 L 1420,515 Q 1560,520 1550,640 Q 1560,780 1420,790 L 600,790 Q 460,780 470,640 Z', '#FFFFFF', 7) + `<path d="M 520,560 Q 560,600 540,650 M 1500,560 Q 1460,600 1480,650" stroke="#D9DDE3" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  // hero sitting up
  const h = character(hero, { x: 1010, y: 1405 + (1 - pop) * 140, s: 2.25, expr: 'shock', look: [0, -0.2], arms: 'grip', shadow: false, o: { blink: T < 0.14 } });
  b += h.svg;
  // duvet over the body, then the hands back on top
  b += P('M 300,900 C 650,840 1350,845 1700,905 L 1780,1090 L 240,1090 Z', '#8FD3FF', 8);
  b += `<path d="M 520,960 Q 700,930 860,975 M 1160,970 Q 1330,935 1500,980" fill="none" stroke="${shade('#8FD3FF', 0.78)}" stroke-width="7" stroke-linecap="round"/>`;
  const [hl, hr] = h.hands.map((p) => [p[0], 885]);
  b += `<g transform="translate(${hr[0]},${hr[1] - 34})"><rect x="-50" y="-26" width="100" height="52" rx="22" fill="${MINT}" filter="url(#glow)" opacity="${0.55 + 0.4 * Math.abs(Math.sin(T * 7))}"/><rect x="-44" y="-22" width="88" height="44" rx="18" fill="${MINT}" stroke="${LINE}" stroke-width="7"/></g>`;
  b += mitt(hero, hl, 2.25) + mitt(hero, hr, 2.25);
  // shock lines
  const sl = easeOut(span(T, 0.22, 0.4));
  if (sl > 0) for (const [x1, y1, x2, y2] of [[690, 230, 650, 180], [760, 190, 745, 130], [1330, 230, 1370, 180], [1260, 190, 1275, 130]]) {
    const ox = (x2 - x1) * (1 - sl) * 0.6, oy = (y2 - y1) * (1 - sl) * 0.6;
    b += `<path d="M ${x1 + ox},${y1 + oy} L ${x2},${y2}" stroke="${LINE}" stroke-width="9" stroke-linecap="round" opacity="${sl}"/>`;
  }
  return frame(b, 1920, 1080, true, { z: 1 + 0.05 * (T / d), cy: 560, dx: shakeAt(T, 0.18, 0.42, 7), dy: shakeAt(T + 0.01, 0.18, 0.42, 5) });
}

// ---------------- shot 17: bathroom door ----------------
export function shot17(t) {
  const d = TIMING['shot-17-bathroom-door'].dur, T = t ?? d;
  const open = easeOut(span(T, 0, 0.25)), walk = easeOut(span(T, 0.05, 0.4)), react = easeBack(span(T, 0.4, 0.62));
  let b = `<defs>${lg('wall17', [[0, '#F5E9D6'], [1, '#EBDCC4']])}${lg('water17', [[0, '#9EE3F5'], [1, '#5CB8D6']])}</defs>`;
  b += `<rect width="1920" height="1080" fill="url(#wall17)"/>`;
  // subway tiles
  b += `<rect x="0" y="470" width="1920" height="330" fill="#6CC1B6"/>`;
  for (let y = 470, r = 0; y < 800; y += 36, r++) {
    b += `<line x1="0" y1="${y}" x2="1920" y2="${y}" stroke="#4E9F95" stroke-width="3"/>`;
    for (let x = (r % 2) * 40; x < 1920; x += 80) b += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 36}" stroke="#4E9F95" stroke-width="3"/>`;
  }
  b += `<rect x="0" y="462" width="1920" height="14" fill="#F7F1E6" stroke="${LINE}" stroke-width="4"/>`;
  // floor
  b += `<path d="M 0,800 L 1920,800 L 1920,1080 L 0,1080 Z" fill="#DCD3C6"/>`;
  for (let i = -6; i < 16; i++) b += `<line x1="${960 + i * 140}" y1="800" x2="${960 + i * 260}" y2="1080" stroke="#C9BFB1" stroke-width="3"/>`;
  b += `<line x1="0" y1="900" x2="1920" y2="900" stroke="#C9BFB1" stroke-width="3"/><line x1="0" y1="1010" x2="1920" y2="1010" stroke="#C9BFB1" stroke-width="3"/>`;
  b += `<line x1="0" y1="800" x2="1920" y2="800" stroke="${LINE}" stroke-width="5"/>`;
  // mirror + lamp
  b += `<g filter="url(#dof)">` + R(1240, 130, 330, 260, 120, '#CFE8F2', 8) + `<path d="M 1300,200 L 1360,160 M 1310,250 L 1410,180" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>` + `<circle cx="1405" cy="70" r="40" fill="#FFF3E0" stroke="${LINE}" stroke-width="5"/></g>`;
  // doorway (dark hallway) + open door
  b += R(330, 210, 380, 600, 10, '#5D4E46', 8) + `<rect x="350" y="230" width="340" height="580" fill="#3E3430"/>`;
  b += `<path d="M 350,800 L 690,800 L 640,700 L 380,700 Z" fill="#4A3F3A"/>`;
  const ex = mix(690, 220, open), ey = mix(210, 250, open), ey2 = mix(810, 850, open);
  b += P(`M 330,210 L ${ex},${ey} L ${ex},${ey2} L 330,810 Z`, '#F7F1E6', 7) + `<circle cx="${mix(665, 245, open)}" cy="540" r="12" fill="#E6B24A" stroke="${LINE}" stroke-width="4"/>`;
  // bathtub
  b += P('M 1080,640 L 1830,640 Q 1850,640 1846,662 L 1810,820 Q 1800,860 1760,860 L 1150,860 Q 1110,860 1100,820 L 1064,662 Q 1060,640 1080,640 Z', '#FFFFFF', 8);
  b += `<path d="M 1086,664 L 1834,664 L 1828,690 L 1092,690 Z" fill="url(#water17)"/>`;
  b += `<path d="M 1130,676 q 20,-8 40,0 t 40,0 M 1500,678 q 20,-8 40,0 t 40,0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
  b += P('M 1780,640 L 1780,560 Q 1780,540 1760,540 L 1720,540', 'none', 10) + R(1700, 528, 40, 26, 8, '#C0C7D0', 5);
  b += `<rect x="1150" y="858" width="26" height="30" fill="${LINE}"/><rect x="1740" y="858" width="26" height="30" fill="${LINE}"/>`;
  // characters
  const pa = poseBlend('down', 'wave', react);
  b += character(parent, { x: 1010, y: 860 - react * 10, s: 1.3, expr: T < 0.4 ? 'deadpan' : 'shock', look: T < 0.4 ? [0.4, 0] : [-1, 0], ...pa }).svg;
  if (walk > 0.02) {
    const ha = poseBlend('down', 'brace', easeOut(span(T, 0.25, 0.45)));
    b += character(hero, { x: mix(470, 560, walk), y: 900 + Math.sin(T * 26) * 6 * (1 - walk), s: 1.38, expr: 'puffed', look: [1, 0], ...ha, o: { blink: T > 1.4 && T < 1.5 } }).svg;
  }
  // freeze accent lines
  const fl = span(T, 0.48, 0.58);
  if (fl > 0) b += `<path d="M 740,230 L 780,190 M 760,290 L 815,270 M 1110,250 L 1080,205 M 1100,305 L 1050,290" stroke="${LINE}" stroke-width="7" stroke-linecap="round" opacity="${fl}"/>`;
  // foreground door frame for depth
  b += `<rect x="-20" y="-20" width="120" height="1120" fill="#5D4E46" filter="url(#dof2)"/>`;
  return frame(b, 1920, 1080, true, { z: 1 + 0.04 * (T / d), cx: 800, dx: shakeAt(T, 0.45, 0.7, 6) });
}

// ---------------- shot 45: 40 floors down ----------------
export function shot45(t) {
  const d = TIMING['shot-45-forty-floors'].dur, T = t ?? d;
  const vz = mix(1.22, 1.0, easeInOut(span(T, 0, d)));
  let b = `<defs>${lg('glass45', [[0, '#BFE6FA', 0.25], [1, '#8FD3FF', 0.12]], 1, 1)}${lg('street45', [[0, '#9AA3AE'], [1, '#7A8490']])}</defs>`;
  // High aerial view through the window: a long street far below, running to the horizon.
  b += `<defs>${lg('haze45', [[0, '#DCEBF5'], [1, '#9DB3C8']])}</defs>`;
  b += `<rect width="1920" height="1080" fill="url(#haze45)"/>`;
  b += `<g filter="url(#dof)">`;
  const hzY = 150, cx = 1250; // horizon and street centre
  b += `<g transform="translate(1250,560) scale(${vz}) translate(-1250,-560)">`;
  const at = (t) => hzY + (1080 - hzY) * t * t; // perspective depth -> y
  const wid = (t) => 40 + 900 * t * t; // street half-width at depth t
  // blocks of rooftops on both sides
  for (let i = 0; i < 9; i++) {
    const t0 = 0.12 + i * 0.1, t1 = t0 + 0.08;
    for (const side of [-1, 1]) {
      const xi0 = cx + side * (wid(t0) + 18), xi1 = cx + side * (wid(t1) + 18);
      const xo0 = cx + side * (wid(t0) * 2.4 + 60), xo1 = cx + side * (wid(t1) * 2.4 + 60);
      const col = ['#E9B48A', '#F3C9A5', '#D9CFC2', '#C7B8A6'][(i + (side > 0 ? 1 : 0)) % 4];
      b += `<path d="M ${xi0},${at(t0)} L ${xo0},${at(t0)} L ${xo1},${at(t1)} L ${xi1},${at(t1)} Z" fill="${col}" stroke="${LINE}" stroke-width="${1 + t1 * 4}"/>`;
    }
  }
  // street, sidewalks, lane marks, crossing
  b += `<path d="M ${cx - wid(0)},${hzY} L ${cx + wid(0)},${hzY} L ${cx + wid(1)},1080 L ${cx - wid(1)},1080 Z" fill="#8A8F99"/>`;
  b += `<path d="M ${cx - wid(0)},${hzY} L ${cx - wid(0) - 12},${hzY} L ${cx - wid(1) - 120},1080 L ${cx - wid(1)},1080 Z" fill="#D9CFC2"/>`;
  b += `<path d="M ${cx + wid(0)},${hzY} L ${cx + wid(0) + 12},${hzY} L ${cx + wid(1) + 120},1080 L ${cx + wid(1)},1080 Z" fill="#D9CFC2"/>`;
  for (let i = 0; i < 12; i++) { const t0 = 0.1 + i * 0.075, t1 = t0 + 0.03; b += `<path d="M ${cx - 2 - t0 * 10},${at(t0)} L ${cx + 2 + t0 * 10},${at(t0)} L ${cx + 2 + t1 * 10},${at(t1)} L ${cx - 2 - t1 * 10},${at(t1)} Z" fill="#fff" opacity=".85"/>`; }
  // tiny cars and trees
  for (const [t, dx, c] of [[0.35, -0.45, CORAL], [0.5, 0.35, '#FFD27A'], [0.62, -0.3, '#6EC6FF'], [0.25, 0.4, '#A78BFA'], [0.72, 0.5, '#5CC46B']]) {
    const y = at(t), w = 8 + 40 * t * t, x = cx + dx * wid(t);
    b += `<rect x="${x - w / 2}" y="${y - w}" width="${w}" height="${w * 1.7}" rx="${w / 4}" fill="${c}" stroke="${LINE}" stroke-width="${1 + t * 3}"/>`;
  }
  for (let i = 0; i < 8; i++) { const t = 0.2 + i * 0.1, r = 6 + 34 * t * t; for (const side of [-1, 1]) b += `<circle cx="${cx + side * (wid(t) + 20 + 40 * t)}" cy="${at(t)}" r="${r}" fill="#5CC46B" stroke="${LINE}" stroke-width="${1 + t * 3}"/>`; }
  // the fountain plaza: the only water in sight, ringed in mint
  { const t = 0.55, y = at(t), x = cx + wid(t) + 110, r = 40; b += `<circle cx="${x}" cy="${y}" r="${r}" fill="#C9D3DD" stroke="${LINE}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${r * 0.65}" fill="#5CB8D6"/><circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="none" stroke="${MINT}" stroke-width="6"/>`; }
  b += `</g></g>`;
  // our own tower's facade dropping away at the bottom of the window
  b += `<path d="M 560,1080 L 560,860 L 1920,980 L 1920,1080 Z" fill="#5F7189" stroke="${LINE}" stroke-width="5"/>`;
  for (let i = 1; i < 8; i++) b += `<line x1="${560 + i * 190}" y1="${860 + i * 17}" x2="${560 + i * 190}" y2="1080" stroke="#BFE6FA" stroke-width="6" opacity=".6"/>`;
  // window glass + mullions
  b += `<rect x="560" width="1360" height="1080" fill="url(#glass45)"/>`;
  b += `<path d="M 760,0 L 820,1080 M 1760,0 L 1710,1080" stroke="#fff" stroke-width="22" opacity=".18"/>`;
  b += `<rect x="540" y="0" width="40" height="1080" fill="#3E4652" stroke="${LINE}" stroke-width="6"/>`;
  b += `<rect x="560" y="1000" width="1380" height="40" fill="#3E4652" stroke="${LINE}" stroke-width="6"/>`;
  // office side (left), slightly blurred
  b += `<rect x="0" y="0" width="540" height="1080" fill="#E7E3DA"/>`;
  b += `<g filter="url(#dof)">${R(-20, 700, 380, 26, 6, '#C98B62')}${R(40, 580, 150, 110, 10, '#3E4652', 5)}${R(58, 596, 114, 78, 4, '#8FD3FF', 3)}${R(60, 120, 220, 150, 8, '#F7F1E6', 5)}</g>`;
  // the rival grips the mullion and stares down: right hand on the frame, left hand at the mouth
  const r = character(rival, { x: 330 + Math.sin(T * 55) * 3, y: 1180, s: 1.6, expr: 'shrunk', look: [1, 0.9], arms: [[-30, 70], [40, 40]], armsR: [[70, 0], [130, -70]], o: { sweat: true, sweatDy: T * 30, blink: T > 1.2 && T < 1.3 }, shadow: false });
  b += r.svg;
  b += `<path d="M 640,300 L 700,280 M 650,360 L 715,360 M 640,420 L 700,440" stroke="${LINE}" stroke-width="7" stroke-linecap="round" opacity="${Math.floor(T * 8) % 2 ? 1 : 0.35}"/>`;
  return frame(b);
}

// ---------------- shot 56: hydrant breathing station ----------------
export function shot56(t) {
  const d = TIMING['shot-56-hydrant'].dur, T = t ?? d;
  const turn = easeInOut(span(T, 0, 0.45)), jet = easeOut(span(T, 0.4, 0.85)), relief = span(T, 0.85, 1.0);
  let b = `<defs>${lg('sky56', [[0, '#8FD3FF'], [1, '#FFE2BE']])}${lg('spray', [[0, '#E9FBFF', 0.95], [1, '#8FD3FF', 0.6]], 1, 0)}</defs>`;
  b += `<rect width="1920" height="1080" fill="url(#sky56)"/>`;
  // buildings
  b += `<g filter="url(#dof)">`;
  const blds = [[-20, 180, 380, '#F3C9A5'], [340, 120, 320, '#E9B48A'], [640, 220, 360, '#F7D9B0'], [980, 90, 330, '#E7A98A'], [1290, 200, 360, '#F3C9A5'], [1630, 140, 320, '#E9B48A']];
  for (const [x, y, w, c] of blds) {
    b += R(x, y, w, 760 - y, 0, c, 6);
    for (let wy = y + 50; wy < 690; wy += 95) for (let wx = x + 40; wx < x + w - 60; wx += 90) b += R(wx, wy, 50, 60, 6, '#BFE6FA', 4);
  }
  b += `</g>`;
  // sidewalk + road
  b += `<rect x="0" y="760" width="1920" height="120" fill="#D9CFC2"/><rect x="0" y="880" width="1920" height="200" fill="#8A8F99"/>`;
  b += `<line x1="0" y1="760" x2="1920" y2="760" stroke="${LINE}" stroke-width="5"/><rect x="0" y="872" width="1920" height="14" fill="#BDB2A4" stroke="${LINE}" stroke-width="4"/>`;
  for (let x = 40; x < 1920; x += 240) b += `<rect x="${x}" y="975" width="120" height="14" rx="5" fill="#fff" opacity=".8"/>`;
  // hydrant
  const hx = 960, hy = 870;
  b += `<ellipse cx="${hx}" cy="${hy}" rx="70" ry="12" fill="#000" opacity=".2" filter="url(#soft)"/>`;
  b += P(`M ${hx - 40},${hy} L ${hx - 34},${hy - 140} Q ${hx},${hy - 190} ${hx + 34},${hy - 140} L ${hx + 40},${hy} Z`, '#E63946', 7);
  b += R(hx - 52, hy - 150, 104, 24, 10, shade('#E63946', 0.8), 6) + R(hx - 60, hy - 18, 120, 20, 8, shade('#E63946', 0.8), 6);
  b += R(hx + 30, hy - 112, 40, 36, 8, shade('#E63946', 0.8), 6);
  // spray, backlit
  b += `<defs><clipPath id="jet56"><rect x="${hx + 50}" y="0" width="${(1450 - hx) * jet + 1}" height="1080"/></clipPath></defs><g clip-path="url(#jet56)">`;
  b += `<path d="M ${hx + 66},${hy - 96} C 1120,${hy - 230} 1300,${hy - 300} 1430,${hy - 330} L 1440,${hy - 280} C 1300,${hy - 250} 1140,${hy - 170} ${hx + 66},${hy - 78} Z" fill="url(#spray)"/>`;
  for (let i = 0; i < 26; i++) { const x = 1040 + ((i * 20 + T * 260) % 520), y = hy - 200 - Math.sin(i * 1.7) * 40 + (i % 3) * 18 - (x - 1040) * 0.25; b += `<circle cx="${x}" cy="${y}" r="${4 + (i % 3) * 2}" fill="#E9FBFF" opacity=".85"/>`; }
  b += `</g>`;
  b += `<circle cx="1180" cy="660" r="140" fill="#FFF3D6" opacity=".22" filter="url(#glow)"/>`;
  // coach with both hands on a wrench turning the hydrant's top valve
  b += character(coach, { x: 800, y: 880, s: 1.32, expr: 'determined', look: [1, 0.6], arms: [[70, 66], [148, 112]], armsR: [[36, 64], [34, 112]] }).svg;
  const ang = mix(-14, 4, turn);
  b += `<g transform="rotate(${ang},${hx},${hy - 178})">`;
  b += `<g transform="translate(${hx},${hy - 178})"><rect x="-150" y="-11" width="170" height="22" rx="9" fill="#C0C7D0" stroke="${LINE}" stroke-width="5"/><path d="M 4,-30 L 40,-30 L 40,-10 L 22,-10 L 22,10 L 40,10 L 40,30 L 4,30 Z" fill="#C0C7D0" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/></g>`;
  b += mitt(coach, [hx - 120, hy - 178], 1.32) + mitt(coach, [hx - 66, hy - 178], 1.32) + `</g>`;
  const ao = T < 0.5 ? span(T, 0, 0.12) : 1 - span(T, 0.5, 0.65);
  if (ao > 0) b += `<g opacity="${ao}"><path d="M ${hx - 10},${hy - 250} A 60 60 0 0 1 ${hx + 50},${hy - 200}" fill="none" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/><path d="M ${hx + 50},${hy - 200} l -4,-22 l -16,14 z" fill="${LINE}"/></g>`;
  // queue of extras, getting smaller into the distance
  const q = [
    [extra('#D9A27F', '#6EC6FF', 'short', '#5A3A2A'), 1440, 860, 1.1, 'content'],
    [extra('#F2CFB0', '#FFD27A', 'beanie', '#6B4BD8'), 1600, 830, 0.98, 'worried'],
    [extra('#C98B62', '#A78BFA', 'puff', LINE), 1740, 810, 0.88, 'deadpan'],
    [extra('#EBC7A8', '#8DB38B', 'short', '#8A5A3B'), 1860, 795, 0.8, 'panic'],
  ];
  q.reverse().forEach(([c, x, y, s, e], i) => {
    const first = e === 'content';
    const bob = Math.sin(T * 9 + i) * 4;
    const arms = first ? poseBlend('down', 'wave', easeBack(relief)) : { arms: 'down' };
    b += character(c, { x, y: y + bob, s, expr: first ? (relief > 0 ? 'content' : 'worried') : e, look: [-1, 0], ...arms, o: { blink: (T + i * 0.37) % 1.6 < 0.1 } }).svg;
  });
  return frame(b, 1920, 1080, true, { z: 1 + 0.035 * (T / d), cx: 1100 });
}

// ---------------- shot 77: climax, the towel ----------------
export function shot77(t) {
  const d = TIMING['shot-77-towel'].dur, T = t ?? d;
  const wrap = easeOut(span(T, 0, 0.6));
  let b = `<defs>${lg('sky77', [[0, '#3C3A6B'], [0.5, '#B86B8A'], [1, '#FFB38A']])}${lg('lake', [[0, '#1E5A62'], [1, '#12343B']])}</defs>`;
  b += `<rect width="1920" height="1080" fill="url(#sky77)"/>`;
  b += `<g filter="url(#dof)">`;
  // mountains with snow caps
  for (const [x, w, h, c] of [[-100, 760, 420, '#4F5B8A'], [520, 820, 520, '#5B678F'], [1200, 900, 440, '#4A5683']]) {
    const top = 640 - h;
    b += P(`M ${x},640 L ${x + w / 2},${top} L ${x + w},640 Z`, c, 6);
    b += P(`M ${x + w / 2 - 90},${top + 110} L ${x + w / 2},${top} L ${x + w / 2 + 90},${top + 110} L ${x + w / 2 + 40},${top + 90} L ${x + w / 2},${top + 120} L ${x + w / 2 - 40},${top + 92} Z`, '#FFFFFF', 5);
  }
  // pines
  for (let x = 0; x < 1920; x += 70) { const h = 70 + (x * 7) % 50; b += `<path d="M ${x},650 L ${x + 30},${650 - h} L ${x + 60},650 Z" fill="#26404A"/>`; }
  b += `</g>`;
  // lake with mint reflections
  b += `<rect x="0" y="640" width="1920" height="440" fill="url(#lake)"/>`;
  for (let i = 0; i < 9; i++) b += `<path d="M ${200 + i * 190 + T * 25},${700 + (i % 3) * 40} q 40,-10 80,0" stroke="${MINT}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>`;
  // rocky shore foreground
  b += P('M 0,930 C 300,880 600,900 900,910 C 1200,920 1500,890 1920,920 L 1920,1080 L 0,1080 Z', '#7A6E66', 6);
  b += P('M 80,1000 Q 160,950 250,995 Z', '#8F837A', 5) + P('M 1560,1010 Q 1660,950 1760,1005 Z', '#8F837A', 5);
  // mint rim glow behind the pair
  b += `<defs><radialGradient id="mintglow"><stop offset="0" stop-color="${MINT}" stop-opacity=".35"/><stop offset="1" stop-color="${MINT}" stop-opacity="0"/></radialGradient></defs><ellipse cx="960" cy="620" rx="460" ry="380" fill="url(#mintglow)"/>`;
  // parent wrapped in coral towel (arms hidden), wet and shivering
  const towel = P('M -70,-282 Q -112,-270 -112,-220 L -124,-80 Q -126,-54 -100,-50 Q 0,-34 100,-50 Q 126,-54 124,-80 L 112,-220 Q 112,-270 70,-282 Z', CORAL, 6) +
    `<path d="M -118,-110 Q 0,-90 118,-110 M -116,-140 Q 0,-120 116,-140" stroke="#FFF3E0" stroke-width="10" fill="none"/>` +
    P('M 10,-270 Q 40,-200 30,-60', 'none', 5) +
    P('M -84,-292 Q 0,-250 84,-292 Q 70,-262 0,-252 Q -70,-262 -84,-292 Z', shade(CORAL, 0.85), 6);
  const kx = mix(0.7, 1, wrap);
  b += character(parent, { x: 1090 + Math.sin(T * 70) * 3, y: 950, s: 1.42, expr: 'shiver', look: [-0.6, 0], arms: 'none', o: { lips: '#5C8DD6', blink: T > 1.6 && T < 1.72 }, over: `<g transform="scale(${kx},1)">${towel}</g>` }).svg;
  for (const [x, y, ph] of [[1010, 470, 0], [1190, 500, 0.3], [1225, 620, 0.6], [980, 600, 0.15]]) { const fy = ((T + ph) * 140) % 90; b += `<path d="M ${x},${y + fy} q 8,14 0,20 q -8,-6 0,-20 Z" fill="#8FD3FF" stroke="${LINE}" stroke-width="3" opacity="${1 - fy / 90}"/>`; }
  // hero wrapping the towel around the parent; wristband low = coral
  const hl = poseBlend([[-50, 40], [-60, 100]], [[60, 40], [140, 30]], wrap).arms;
  const hr = poseBlend([[50, 30], [100, 60]], [[70, -10], [150, -40]], wrap).arms;
  b += character(hero, { x: 820, y: 960, s: 1.45, expr: 'determined', look: [1, 0], arms: hl, armsR: hr, band: CORAL }).svg;
  return frame(b, 1920, 1080, true, { z: 1 + 0.06 * (T / d), cx: 960, cy: 600 });
}

export const SHOTS = { 'cast-sheet': castSheet, 'shot-03-wake-up': shot03, 'shot-17-bathroom-door': shot17, 'shot-45-forty-floors': shot45, 'shot-56-hydrant': shot56, 'shot-77-towel': shot77 };
