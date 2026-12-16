// Pebble house style: code-drawn characters as SVG.
// Every character is built from the same parts, so they stay identical across shots.
// Coordinates: a character's feet stand at (0,0); y grows downward; unit = 1px at scale 1.
// A standing character is ~440 units tall.

export const LINE = '#3B2B26';
export const MINT = '#7CF5D0';
export const CORAL = '#FF6B4A';
const SW = 6;

let uid = 0;
const id = (p) => `${p}${++uid}`;

export function shade(hex, f = 0.86) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

// ---------- cast (mirrors references/character-bible.md) ----------
export const CAST = {
  hero: {
    name: 'Hero ("You")', skin: '#F6D7BD', top: '#16A36B', topStyle: 'bomber', accent: CORAL,
    pants: '#4A3F3A', shoes: '#FFFFFF', soles: CORAL, hair: 'curl', hairColor: LINE, wristband: true,
  },
  parent: {
    name: 'Parent', skin: '#F2CFB0', top: '#8DB38B', topStyle: 'cardigan', shirt: '#FFF3E0',
    pants: '#5C6E8C', shoes: '#F3E3C8', soles: '#8A5A3B', hair: 'bun', hairColor: '#8A5A3B',
  },
  rival: {
    name: 'Rival', skin: '#E9C1A0', top: '#6B4BD8', topStyle: 'track', accent: '#FFFFFF',
    pants: '#2E2A4F', shoes: '#FFFFFF', soles: '#6B4BD8', hair: 'wedge', hairColor: LINE,
  },
  friend: {
    name: 'Best friend', skin: '#C98B62', top: '#FF9F1C', topStyle: 'hoodie', accent: '#FFF3E0',
    pants: '#3F5C7A', shoes: '#FFFFFF', soles: '#FF9F1C', hair: 'puff', hairColor: LINE, glasses: true,
  },
  coach: {
    name: 'Coach', skin: '#EBC7A8', top: '#E63946', topStyle: 'track', accent: '#FFFFFF',
    pants: '#E63946', pantsStripe: '#FFFFFF', shoes: '#FFFFFF', soles: LINE, hair: 'cap', hairColor: '#E63946', whistle: true,
  },
};

// Generic extra: recolor one rig.
export function extra(skin, top, hair = 'none', hairColor = LINE, pants = '#4A5568') {
  return { skin, top, topStyle: 'tee', pants, shoes: '#FFFFFF', soles: shade(top, 0.7), hair, hairColor };
}

// ---------- arm poses (left arm, offsets from shoulder; right arm is mirrored) ----------
export const ARMS = {
  down: [[-14, 58], [-10, 112]],
  hips: [[-50, 42], [-12, 92]],
  up: [[-40, -50], [-58, -112]],
  brace: [[-58, 22], [-100, -18]],
  grip: [[-46, 52], [8, 52]],
  glass: [[-58, -6], [-66, -78]],
  wave: [[-46, -30], [-40, -100]],
  none: null,
};

// ---------- animation helpers ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const easeOut = (k) => 1 - Math.pow(1 - k, 3);
export const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const easeBack = (k) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const mix = (a, b, k) => a + (b - a) * k;
// Blend two arm poses (preset names or raw [[elbow],[hand]] arrays). Returns { arms, armsR } as raw arrays.
export function poseBlend(a, b, k) {
  const get = (p, m) => { const v = typeof p === 'string' ? ARMS[p] : p; return m && typeof p === 'string' ? v.map(([x, y]) => [-x, y]) : v; };
  const blend = (m) => get(a, m).map((pt, i) => [mix(pt[0], get(b, m)[i][0], k), mix(pt[1], get(b, m)[i][1], k)]);
  return { arms: blend(false), armsR: blend(true) };
}

const tube = (pts, color, w) => {
  const d = 'M ' + pts.map((p) => p.join(',')).join(' L ');
  return `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="${w + SW * 2}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
};

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function arm(c, shoulder, pose, mirror) {
  if (!pose) return { svg: '', hand: null, wrist: null };
  let pts = typeof pose === 'string' ? ARMS[pose] : pose;
  if (!pts) return { svg: '', hand: null, wrist: null };
  if (typeof pose === 'string' && mirror) pts = pts.map(([x, y]) => [-x, y]);
  const elbow = [shoulder[0] + pts[0][0], shoulder[1] + pts[0][1]];
  const hand = [shoulder[0] + pts[1][0], shoulder[1] + pts[1][1]];
  const wrist = lerp(elbow, hand, 0.72);
  let svg = tube([shoulder, elbow, hand], c.top, 30);
  if (c.topStyle === 'bomber' || c.topStyle === 'track') {
    svg += `<path d="M ${wrist.join(',')} L ${lerp(elbow, hand, 0.86).join(',')}" stroke="${c.accent}" stroke-width="30" stroke-linecap="butt"/>`;
  }
  return { svg, hand, wrist };
}

export function mitt(c, [x, y], s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})"><circle r="18" fill="${c.skin}" stroke="${LINE}" stroke-width="${SW}"/>` +
    `<path d="M -6,4 L -6,14 M 4,4 L 4,14" stroke="${LINE}" stroke-width="3.5" stroke-linecap="round"/></g>`;
}

function wristband(color, [x, y]) {
  return `<g transform="translate(${x},${y})"><rect x="-22" y="-13" width="44" height="26" rx="10" fill="${color}" filter="url(#glow)" opacity=".9"/>` +
    `<rect x="-20" y="-11" width="40" height="22" rx="9" fill="${color}" stroke="${LINE}" stroke-width="4"/></g>`;
}

function torso(c) {
  const d = 'M -58,-266 L 58,-266 Q 72,-266 74,-244 L 82,-142 Q 82,-128 68,-128 L -68,-128 Q -82,-128 -82,-142 L -74,-244 Q -72,-266 -58,-266 Z';
  let s = `<path d="${d}" fill="${c.top}" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  s += `<path d="M 40,-262 Q 70,-260 72,-240 L 80,-140 Q 80,-132 70,-131 L 46,-131 Z" fill="${shade(c.top)}" opacity=".55"/>`;
  if (c.topStyle === 'bomber') {
    s += `<rect x="-80" y="-148" width="160" height="20" rx="8" fill="${c.accent}" stroke="${LINE}" stroke-width="5"/>`;
    s += `<path d="M 0,-252 L 0,-148" stroke="${c.accent}" stroke-width="7"/>`;
    s += `<rect x="-42" y="-276" width="84" height="22" rx="10" fill="${c.accent}" stroke="${LINE}" stroke-width="5"/>`;
  } else if (c.topStyle === 'track') {
    s += `<path d="M -64,-250 L -72,-140 M 64,-250 L 72,-140" stroke="${c.accent}" stroke-width="9"/>`;
    s += `<path d="M 0,-262 L 0,-130" stroke="${shade(c.top, 0.7)}" stroke-width="4"/>`;
    s += `<rect x="-38" y="-276" width="76" height="20" rx="9" fill="${c.top}" stroke="${LINE}" stroke-width="5"/>`;
  } else if (c.topStyle === 'cardigan') {
    s += `<path d="M -32,-264 L 0,-196 L 32,-264 Z" fill="${c.shirt}" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>`;
    for (const y of [-180, -158, -136]) s += `<circle cx="0" cy="${y}" r="5" fill="${c.shirt}" stroke="${LINE}" stroke-width="3"/>`;
  } else if (c.topStyle === 'hoodie') {
    s += `<path d="M -16,-258 L -20,-206 M 16,-258 L 20,-206" stroke="${c.accent}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="M -46,-178 L 46,-178 L 40,-140 L -40,-140 Z" fill="${shade(c.top, 0.92)}" stroke="${LINE}" stroke-width="4"/>`;
  } else {
    s += `<path d="M -30,-266 Q 0,-244 30,-266" fill="none" stroke="${LINE}" stroke-width="5"/>`;
  }
  return s;
}

function legs(c) {
  let s = tube([[-26, -136], [-28, -30]], c.pants, 38) + tube([[26, -136], [28, -30]], c.pants, 38);
  if (c.pantsStripe) s += `<path d="M -44,-128 L -46,-36 M 44,-128 L 46,-36" stroke="${c.pantsStripe}" stroke-width="5"/>`;
  for (const sx of [-1, 1]) {
    const x = sx * 30;
    s += `<g transform="translate(${x},0) scale(${sx},1)">` +
      `<path d="M -26,-36 Q -26,-46 -12,-46 L 14,-46 Q 40,-44 44,-16 L 44,-8 Q 44,0 36,0 L -22,0 Q -30,0 -30,-8 Z" fill="${c.shoes}" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>` +
      `<path d="M -28,-10 L 42,-10" stroke="${c.soles}" stroke-width="8"/></g>`;
  }
  return s;
}

// ---------- faces ----------
const pill = (x, y, w = 24, h = 46) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${w / 2}" fill="${LINE}"/>`;
const glint = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
const star = (x, y, r = 8) => `<path d="M ${x},${y - r} Q ${x + 2},${y - 2} ${x + r},${y} Q ${x + 2},${y + 2} ${x},${y + r} Q ${x - 2},${y + 2} ${x - r},${y} Q ${x - 2},${y - 2} ${x},${y - r} Z" fill="#fff"/>`;
const stroke = (d, w = 6, col = LINE) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

function face(c, expr, look = [0, 0], o = {}) {
  const [lx, ly] = look;
  const ex = 38, ey = -4 + ly * 5, dx = lx * 7;
  const L = [-ex + dx, ey], R = [ex + dx, ey];
  const lips = o.lips || LINE;
  let s = '';
  const pillEyes = (w = 24, h = 46, starry = false) => {
    for (const [x, y] of [L, R]) s += pill(x, y, w, h) + (starry ? star(x - 3, y - h / 4, 8) : glint(x - 4 + lx * 2, y - h / 4 + 2));
  };
  const roundEyes = (pr = 5) => {
    for (const [x, y] of [L, R]) s += `<ellipse cx="${x}" cy="${y}" rx="22" ry="27" fill="#fff" stroke="${LINE}" stroke-width="5"/><circle cx="${x + lx * 9}" cy="${y + ly * 10}" r="${pr}" fill="${LINE}"/>`;
  };
  switch (expr) {
    case 'confident':
      pillEyes();
      for (const [x, y] of [L, R]) s += `<rect x="${x - 16}" y="${y - 27}" width="32" height="26" fill="${c.skin}"/>` + stroke(`M ${x - 15},${y - 1} L ${x + 15},${y - 1}`, 6);
      s += stroke('M -58,-42 L -20,-42') + stroke('M 20,-50 Q 38,-66 58,-52');
      s += stroke('M -14,42 Q 6,52 24,34', 6, lips);
      break;
    case 'shock':
      roundEyes(5);
      s += stroke('M -60,-52 Q -40,-72 -18,-58') + stroke('M 18,-58 Q 40,-72 60,-52');
      s += `<ellipse cx="0" cy="46" rx="9" ry="12" fill="${lips}"/>`;
      break;
    case 'puffed':
      roundEyes(6);
      s += stroke('M -60,-52 Q -40,-70 -18,-58') + stroke('M 18,-58 Q 40,-70 60,-52');
      s += `<ellipse cx="-62" cy="34" rx="20" ry="14" fill="#FF9E8A" opacity=".55"/><ellipse cx="62" cy="34" rx="20" ry="14" fill="#FF9E8A" opacity=".55"/>`;
      s += stroke('M -10,44 L 10,44', 6);
      break;
    case 'panic':
      pillEyes(22, 40);
      s += stroke('M -58,-42 L -20,-58') + stroke('M 20,-58 L 58,-42');
      s += stroke('M -24,44 q 6,-9 12,0 t 12,0 t 12,0 t 12,0', 5, lips);
      break;
    case 'wonder':
      pillEyes(28, 52, true);
      s += stroke('M -58,-56 Q -40,-70 -20,-60') + stroke('M 20,-60 Q 40,-70 58,-56');
      s += `<path d="M -22,32 Q 0,62 22,32 Z" fill="${LINE}"/><path d="M -10,46 Q 0,40 10,46 Q 0,54 -10,46 Z" fill="${CORAL}"/>`;
      break;
    case 'deadpan':
      s += stroke(`M ${L[0] - 14},${ey} L ${L[0] + 14},${ey}`, 7) + stroke(`M ${R[0] - 14},${ey} L ${R[0] + 14},${ey}`, 7);
      s += stroke('M -56,-36 L -20,-36') + stroke('M 20,-36 L 56,-36') + stroke('M -14,42 L 14,42', 6, lips);
      break;
    case 'worried':
    case 'shiver':
      pillEyes(24, 42);
      s += stroke('M -58,-40 L -20,-54') + stroke('M 20,-54 L 58,-40');
      s += stroke('M -16,44 Q -8,36 0,44 Q 8,52 16,44', 6, lips);
      break;
    case 'determined':
      pillEyes(24, 42);
      s += stroke('M -58,-56 L -20,-42') + stroke('M 20,-42 L 58,-56');
      s += stroke('M -16,44 L 16,44', 6, lips);
      break;
    case 'content':
      s += stroke(`M ${L[0] - 13},${ey + 4} Q ${L[0]},${ey - 12} ${L[0] + 13},${ey + 4}`, 7) + stroke(`M ${R[0] - 13},${ey + 4} Q ${R[0]},${ey - 12} ${R[0] + 13},${ey + 4}`, 7);
      s += stroke('M -56,-38 Q -38,-48 -20,-40') + stroke('M 20,-40 Q 38,-48 56,-38');
      s += stroke('M -16,38 Q 0,52 16,38', 6, lips);
      break;
    case 'shrunk':
      roundEyes(3);
      s += stroke('M -58,-44 L -20,-56') + stroke('M 20,-56 L 58,-44');
      s += stroke('M -12,46 q 4,-6 8,0 t 8,0 t 8,0', 5, lips);
      break;
  }
  if (o.sweat) s += `<path transform="translate(0,${o.sweatDy || 0})" d="M 84,-58 Q 98,-30 88,-22 Q 74,-20 76,-34 Q 78,-46 84,-58 Z" fill="#8FD3FF" stroke="${LINE}" stroke-width="4"/>`;
  if (o.blush) s += `<ellipse cx="-62" cy="24" rx="16" ry="9" fill="#FF9E8A" opacity=".6"/><ellipse cx="62" cy="24" rx="16" ry="9" fill="#FF9E8A" opacity=".6"/>`;
  if (expr === 'shiver' || o.shiver) s += stroke('M -112,-20 l 8,-8 l 8,8 l 8,-8', 4) + stroke('M 88,-20 l 8,-8 l 8,8 l 8,-8', 4) + stroke('M -110,20 l 8,-8 l 8,8', 4) + stroke('M 94,20 l 8,-8 l 8,8', 4);
  if (c.glasses) s += `<g fill="none" stroke="${LINE}" stroke-width="5"><circle cx="${L[0]}" cy="${ey}" r="28"/><circle cx="${R[0]}" cy="${ey}" r="28"/><path d="M ${L[0] + 28},${ey} L ${R[0] - 28},${ey}"/></g>`;
  return s;
}

function hairBack(c) {
  if (c.topStyle === 'hoodie') return `<path d="M -110,60 Q -120,-60 0,-70 Q 120,-60 110,60 Z" fill="${shade(c.top, 0.9)}" stroke="${LINE}" stroke-width="${SW}"/>`;
  return '';
}

function hair(c) {
  const h = c.hairColor;
  switch (c.hair) {
    case 'curl':
      return stroke('M -4,-80 C -14,-118 22,-134 32,-112 C 40,-92 14,-84 10,-98 C 6,-110 22,-114 24,-104', 10, h);
    case 'bun':
      return `<circle cx="0" cy="-98" r="32" fill="${h}" stroke="${LINE}" stroke-width="${SW}"/>` + stroke('M -14,-104 Q 0,-118 14,-100', 4) +
        `<path d="M -94,-6 C -98,-72 -56,-86 0,-86 C 56,-86 98,-72 94,-6 C 72,-48 30,-58 0,-56 C -30,-58 -72,-48 -94,-6 Z" fill="${h}" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    case 'wedge':
      return `<path d="M -96,-4 C -102,-82 -40,-98 30,-94 C 82,-92 106,-62 98,-18 C 62,-58 2,-62 -40,-42 C -70,-30 -88,-20 -96,-4 Z" fill="${h}" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>` + stroke('M 0,-80 Q 40,-82 70,-66', 4, '#ffffff55');
    case 'cap':
      return `<path d="M -90,-34 C -90,-98 90,-98 90,-34 Z" fill="${h}" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>` +
        `<path d="M -40,-36 L 128,-38 Q 140,-28 126,-20 L -40,-24 Z" fill="${shade(h, 0.75)}" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>` +
        `<path d="M -84,-48 L 86,-48" stroke="#fff" stroke-width="7"/>`;
    case 'puff':
      return [[-60, -70, 30], [-20, -92, 34], [24, -92, 34], [62, -70, 30]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${h}" stroke="${LINE}" stroke-width="${SW}"/>`).join('') +
        `<path d="M -88,-40 Q 0,-100 88,-40 Q 0,-70 -88,-40 Z" fill="${h}"/>`;
    case 'short':
      return `<path d="M -94,-14 C -96,-80 96,-80 94,-14 C 60,-50 -60,-50 -94,-14 Z" fill="${h}" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    case 'beanie':
      return `<path d="M -92,-24 C -92,-104 92,-104 92,-24 Z" fill="${h}" stroke="${LINE}" stroke-width="${SW}"/><rect x="-96" y="-40" width="192" height="24" rx="10" fill="${shade(h, 0.8)}" stroke="${LINE}" stroke-width="${SW}"/><circle cx="0" cy="-104" r="16" fill="${h}" stroke="${LINE}" stroke-width="${SW}"/>`;
    default:
      return '';
  }
}

export function head(c, expr = 'confident', look = [0, 0], o = {}) {
  const clip = id('hc');
  const w = expr === 'puffed' ? 200 : 184;
  return `<defs><clipPath id="${clip}"><rect x="${-w / 2}" y="-80" width="${w}" height="160" rx="72"/></clipPath></defs>` +
    hairBack(c) +
    `<rect x="${-w / 2}" y="-80" width="${w}" height="160" rx="72" fill="${c.skin}"/>` +
    `<g clip-path="url(#${clip})"><ellipse cx="96" cy="30" rx="64" ry="130" fill="${shade(c.skin, 0.9)}"/><ellipse cx="-50" cy="-62" rx="40" ry="14" fill="#fff" opacity=".35"/></g>` +
    `<rect x="${-w / 2}" y="-80" width="${w}" height="160" rx="72" fill="none" stroke="${LINE}" stroke-width="${SW}"/>` +
    face(c, expr, look, o) +
    (o.blink ? `<g clip-path="url(#${clip})"><g><clipPath id="${clip}e"><rect x="-90" y="-36" width="180" height="62"/></clipPath></g><g clip-path="url(#${clip}e)"><rect x="${-w / 2}" y="-80" width="${w}" height="160" fill="${c.skin}"/><ellipse cx="96" cy="30" rx="64" ry="130" fill="${shade(c.skin, 0.9)}"/></g></g>` +
      stroke('M -52,0 Q -38,10 -24,0', 7) + stroke('M 24,0 Q 38,10 52,0', 7) : '') +
    hair(c);
}

// Full character. Returns { svg, hands: [[x,y]...] in parent coordinates }.
export function character(c, { x = 0, y = 0, s = 1, expr = 'confident', look = [0, 0], arms = 'down', armsR, shadow = true, band, o = {}, over = '' } = {}) {
  const lArm = arm(c, [-66, -246], arms, false);
  const rArm = arm(c, [66, -246], armsR ?? arms, true);
  let g = '';
  if (shadow) g += `<ellipse cx="0" cy="0" rx="92" ry="16" fill="#000" opacity=".2" filter="url(#soft)"/>`;
  g += legs(c) + torso(c);
  if (c.whistle) g += stroke('M -30,-262 Q 0,-210 30,-262', 3, '#fff') + `<rect x="-10" y="-226" width="22" height="14" rx="4" fill="#C0C7D0" stroke="${LINE}" stroke-width="3"/>`;
  g += over;
  g += lArm.svg + rArm.svg;
  if (c.wristband && rArm.wrist) g += wristband(band || MINT, rArm.wrist);
  if (lArm.hand) g += mitt(c, lArm.hand);
  if (rArm.hand) g += mitt(c, rArm.hand);
  g += `<g transform="translate(0,-344)">${head(c, expr, look, o)}</g>`;
  const T = ([px, py]) => [x + px * s, y + py * s];
  return {
    svg: `<g transform="translate(${x},${y}) scale(${s})">${g}</g>`,
    hands: [lArm.hand, rArm.hand].filter(Boolean).map(T),
    wrist: rArm.wrist ? T(rArm.wrist) : null,
  };
}

export const DEFS = `<defs>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="dof" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="dof2" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="6"/></filter>
<radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#1a0f0a" stop-opacity=".32"/></radialGradient>
</defs>`;

export function frame(body, w = 1920, h = 1080, vignette = true, cam = null) {
  if (cam) {
    const { z = 1, cx = w / 2, cy = h / 2, dx = 0, dy = 0 } = cam;
    body = `<g transform="translate(${cx + dx},${cy + dy}) scale(${z}) translate(${-cx},${-cy})">${body}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${DEFS}${body}` +
    (vignette ? `<rect width="${w}" height="${h}" fill="url(#vig)"/>` : '') + `</svg>`;
}
