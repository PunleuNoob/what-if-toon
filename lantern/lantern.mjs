// "Lantern" — code-drawn shadow puppets for the three-kingdoms-shadow skill.
// Puppets are flat carved panels with pinned joints and visible rods, staged on a paper screen
// lit from behind. Mirrors skills/three-kingdoms-shadow/references/puppet-bible.md and stage-library.md.
// A puppet faces right; feet at (0,0); about 600 units tall at s = 1; neck pivot at (0,-500).

export const INK = '#1E1208';
export const SEAL = '#B3261E';
export const GOLD = '#C9A24A';
let uid = 0;
export const id = (p) => `${p}${++uid}`;
export const rad = (d) => (d * Math.PI) / 180;

// ---------------- light moods (stage-library.md) ----------------
export const MOODS = {
  amber: { hot: '#F2E19F', mid: '#C0A979', edge: '#7A5930', hills: '#8A6F44', strip: '#7D582E', under: '#28140B', hole: '#F7E7B0' },
  court: { hot: '#EFE6C8', mid: '#B9AE8E', edge: '#5E5440', hills: '#7C735A', strip: '#6A5A3C', under: '#1E1A12', hole: '#F4EEDA' },
  night: { hot: '#5E6E9A', mid: '#33406A', edge: '#141A2E', hills: '#26304F', strip: '#2A2E44', under: '#0B0D18', hole: '#AFC0E8' },
  fire: { hot: '#FF9A3D', mid: '#C8521E', edge: '#4A140A', hills: '#6E2412', strip: '#5A1E0E', under: '#1A0703', hole: '#FFD27A' },
  omen: { hot: '#A7B08A', mid: '#6E755A', edge: '#2F3226', hills: '#4C5240', strip: '#40432F', under: '#15160F', hole: '#D8E0A0' },
  oath: { hot: '#FFF6DC', mid: '#E7CE98', edge: '#B08A4E', hills: '#B89B66', strip: '#8A6436', under: '#2E190B', hole: '#FFF8E6' },
};

// Carved openwork patterns. Each motif exists twice: p-* in lamp color (painted accents) and
// m-* in black (used inside masks, so the motif is cut as real holes the lamp shines through).
const MOTIFS = {
  dots: [18, 18, (c) => `<circle cx="9" cy="9" r="2.8" fill="${c}"/>`],
  scales: [22, 16, (c) => `<path d="M0,8 A11,9 0 0 1 22,8 M-11,16 A11,9 0 0 1 11,16 M11,16 A11,9 0 0 1 33,16" fill="none" stroke="${c}" stroke-width="2.6"/>`],
  clouds: [48, 38, (c) => `<path d="M8,24 q0,-10 10,-10 q4,-8 12,-4 q9,-3 12,6 q6,2 4,9 M30,36 q3,-6 8,-4" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="24" r="2.6" fill="${c}"/><circle cx="40" cy="8" r="2" fill="${c}"/>`],
  lattice: [20, 20, (c) => `<path d="M10,2.5 L17.5,10 L10,17.5 L2.5,10 Z" fill="none" stroke="${c}" stroke-width="2.4"/>`],
  talisman: [40, 46, (c) => `<path d="M20,6 v14 M12,12 h16 M14,26 q6,8 12,0 M20,30 v10" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round"/>`],
  dragon: [56, 40, (c) => `<path d="M4,30 q10,-22 24,-10 t24,-8 M10,12 q4,-6 9,-2" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="12" r="2.8" fill="${c}"/>`],
  stripes: [14, 14, (c) => `<rect x="0" y="5" width="14" height="3" fill="${c}"/>`],
  leopard: [22, 18, (c) => `<ellipse cx="7" cy="6" rx="4" ry="3" fill="${c}"/><ellipse cx="17" cy="14" rx="3.5" ry="2.6" fill="${c}"/>`],
  fret: [40, 24, (c) => `<path d="M2,20 V4 H18 V14 H10 V10 M22,4 V20 H38 V10 H30 V14" fill="none" stroke="${c}" stroke-width="2.8"/>`],
  coins: [30, 30, (c) => `<circle cx="15" cy="15" r="11" fill="none" stroke="${c}" stroke-width="2.6"/><rect x="11" y="11" width="8" height="8" fill="${c}"/>`],
  ruyi: [44, 30, (c) => `<path d="M6,22 c-6,-10 6,-18 12,-10 c2,-10 16,-10 16,0 c8,-6 14,6 6,10 c-8,2 -12,-6 -16,-2 c-4,-4 -10,6 -18,2 Z" fill="${c}"/>`],
  zigzag: [16, 10, (c) => `<path d="M0,8 L4,2 L8,8 L12,2 L16,8" fill="none" stroke="${c}" stroke-width="2.4"/>`],
};
export function defs(m = MOODS.amber) {
  const h = m.hole;
  let pats = '';
  for (const [k, [w, ht, f]] of Object.entries(MOTIFS)) {
    pats += `<pattern id="p-${k}" width="${w}" height="${ht}" patternUnits="userSpaceOnUse">${f(h)}</pattern>`;
    pats += `<pattern id="m-${k}" width="${w}" height="${ht}" patternUnits="userSpaceOnUse">${f('#000')}</pattern>`;
  }
  return `<defs>
<filter id="blur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="blur6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="blur14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .4  0 0 0 0 .3  0 0 0 .07 0"/></filter>
<radialGradient id="dye" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".32"/><stop offset=".6" stop-color="#FFF6DC" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient>
${pats}</defs>`;
}

// One carved leather panel: translucent dyed leather with a lamp glow, motif cut as real holes,
// a dark outline and a row of punched dots along the edge.
// o.holes: motif cut through the panel; o.paint: motif painted in lamp color (for small parts).
export function panel(d, fill, pat, { op = 0.94, line = 4, holes = true, rim = true } = {}) {
  const mk = id('m');
  let s = `<mask id="${mk}" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="6000" height="6000"><path d="${d}" fill="#fff"/>` +
    (pat && holes ? `<path d="${d}" fill="url(#m-${pat})"/>` : '') + `<path d="${d}" fill="none" stroke="#fff" stroke-width="${line + 9}"/></mask>`;
  s += `<g mask="url(#${mk})"><path d="${d}" fill="${fill}" fill-opacity="${op}"/><path d="${d}" fill="url(#dye)"/>` +
    (pat && !holes ? `<path d="${d}" fill="url(#p-${pat})" opacity=".55"/>` : '') + `</g>`;
  s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${line + 3}" stroke-linejoin="round"/>`;
  if (rim) s += `<path d="${d}" fill="none" stroke="#F7E7B0" stroke-width="2.6" stroke-dasharray="0 9" stroke-linecap="round" opacity=".85"/>`;
  return s;
}
export const rivet = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r + 2}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}"/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="${INK}"/>`;
// Carved decorative pieces
export const band = (x1, y1, x2, y2, h, fill, pat = 'fret') => panel(`M ${x1},${y1} L ${x2},${y2} L ${x2},${y2 + h} L ${x1},${y1 + h} Z`, fill, pat, { line: 2.5 });
function medallion(x, y, r, fill, pat = 'ruyi') {
  return panel(`M ${x - r},${y} A ${r},${r} 0 1 1 ${x + r},${y} A ${r},${r} 0 1 1 ${x - r},${y} Z`, fill, pat, { line: 3 }) +
    `<circle cx="${x}" cy="${y}" r="${r * 0.38}" fill="none" stroke="${INK}" stroke-width="3"/>`;
}

// ---------------- heads (profile, facing right; neck pivot at 0,0) ----------------
const FACE = 'M -40,-50 C -44,-96 -6,-118 26,-104 C 36,-96 40,-84 40,-72 L 50,-54 L 41,-50 L 44,-42 L 40,-37 L 42,-30 C 36,-16 22,-10 6,-10 L -6,0 L -30,-12 C -40,-24 -40,-38 -40,-50 Z';

function eye(kind) {
  if (kind === 'phoenix') return `<path d="M 10,-70 Q 22,-78 34,-72 Q 22,-68 10,-70 Z" fill="${INK}"/><path d="M 8,-80 Q 22,-90 38,-82" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  if (kind === 'round') return `<circle cx="24" cy="-70" r="9" fill="#FFF8E6" stroke="${INK}" stroke-width="3"/><circle cx="27" cy="-70" r="4.5" fill="${INK}"/><path d="M 6,-86 L 40,-90" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  if (kind === 'sharp') return `<path d="M 12,-70 L 36,-76 L 30,-68 Z" fill="${INK}"/><path d="M 8,-80 L 40,-88" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  if (kind === 'gentle') return `<path d="M 12,-70 Q 24,-77 36,-71 Q 24,-65 12,-70 Z" fill="#FFF8E6" stroke="${INK}" stroke-width="2.5"/><circle cx="27" cy="-70.5" r="3.6" fill="${INK}"/><path d="M 12,-82 Q 24,-88 36,-82" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  return `<path d="M 12,-70 Q 24,-78 36,-70 Q 24,-64 12,-70 Z" fill="${INK}"/><path d="M 10,-82 Q 24,-88 38,-82" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
}
function beard(kind, c = INK, rot = 0) {
  const R = (o) => (rot ? `<g transform="rotate(${rot.toFixed(2)},24,-26)">${o}</g>` : o);   // secondary motion: swings from the chin
  const B = {
    long: 'M 38,-30 C 34,-6 30,30 18,70 C 12,40 4,10 2,-12 Z',
    flowing: 'M 42,-34 C 60,0 66,60 58,130 C 44,90 26,50 0,0 C 16,-8 30,-16 42,-34 Z',
    thin: 'M 38,-30 C 36,-10 34,10 28,36 C 22,16 16,0 12,-12 Z',
    whiskers: 'M 46,-40 L 66,-34 L 46,-30 L 64,-20 L 42,-22 L 58,-6 L 36,-14 L 44,8 L 26,-10 L 22,12 L 12,-10 Z',
    goatee: 'M 36,-28 C 36,-16 32,-4 28,6 C 22,-4 20,-14 22,-24 Z M 34,-40 Q 46,-38 50,-30',
    white: 'M 40,-32 C 40,0 34,40 22,74 C 14,40 6,20 -4,0 C 12,-8 26,-14 40,-32 Z',
  };
  if (kind === 'flowing' || kind === 'white') {
    // strand beard: separate carved strands that flow forward from the chin, light shows between them
    const col = c, n = 8;
    let o = `<path d="M 44,-34 C 34,-14 16,-8 2,-6 C 20,0 40,-8 44,-34 Z" fill="${col}" stroke="${INK}" stroke-width="2"/>`;
    for (let i = 0; i < n; i++) {
      const sx = 4 + i * 6, len = (kind === 'white' ? 90 : 130) - Math.abs(i - 5) * 9;
      const sk = rot * (0.6 + i * 0.08);   // strand tips trail a little more than the roots
      o += `<g transform="rotate(${sk.toFixed(2)},${sx},${-12 + i * -2})"><path d="M ${sx},${-12 + i * -2} C ${sx + 10},${len * 0.4} ${sx + 18 + i * 2},${len * 0.75} ${sx + 26 + i * 3},${len}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>` +
        `<path d="M ${sx},${-12 + i * -2} C ${sx + 10},${len * 0.4} ${sx + 18 + i * 2},${len * 0.75} ${sx + 26 + i * 3},${len}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/></g>`;
    }
    return o;
  }
  if (!B[kind]) return '';
  return R(`<path d="${B[kind]}" fill="${c}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
    (kind === 'flowing' || kind === 'long' ? `<path d="M 30,-20 C 28,20 24,50 20,70 M 20,-14 C 18,20 16,40 14,56" fill="none" stroke="#F7E7B0" stroke-width="1.5" opacity=".35"/>` : ''));
}
function hat(kind, c, rot = 0) {
  const T = (px, py, o) => (rot ? `<g transform="rotate(${rot.toFixed(2)},${px},${py})">${o}</g>` : o);   // tails, ribbons, plumes trail the head
  const H = {
    scholar: `<path d="M -42,-88 C -40,-122 30,-130 34,-100 L 30,-90 L -42,-86 Z" fill="${INK}" stroke="${INK}" stroke-width="3"/>${T(-42, -94, `<path d="M -44,-100 C -80,-104 -92,-92 -96,-80 C -80,-88 -62,-92 -44,-92 Z" fill="${INK}"/><path d="M -40,-92 C -70,-80 -80,-64 -82,-52 C -66,-64 -52,-74 -38,-82 Z" fill="${INK}" opacity=".9"/>`)}`,
    scarf: `<path d="M -46,-60 C -52,-120 30,-134 40,-92 L 36,-82 C 10,-92 -20,-88 -38,-72 L -36,-40 C -46,-40 -50,-50 -46,-60 Z" fill="${c}" fill-opacity=".95" stroke="${INK}" stroke-width="3.5"/>${T(-34, -66, `<path d="M -36,-70 C -60,-50 -66,-20 -62,6 C -52,-14 -44,-36 -30,-54 Z" fill="${c}" stroke="${INK}" stroke-width="3"/>`)}<path d="M -46,-60 C -52,-120 30,-134 40,-92" fill="url(#p-clouds)" opacity=".5"/>`,
    band: `<path d="M -44,-78 C -40,-112 30,-120 40,-88 L 38,-76 C 10,-86 -20,-86 -44,-70 Z" fill="${INK}"/><path d="M -46,-80 L 40,-92 L 42,-80 L -46,-68 Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M -46,-80 L 40,-92 L 42,-80 L -46,-68 Z" fill="url(#p-leopard)" opacity=".7"/>${T(-46, -74, `<path d="M -46,-74 L -70,-60 L -60,-74 L -76,-80 Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`)}`,
    yellow: `<path d="M -46,-62 C -50,-120 34,-130 40,-90 L 36,-80 C 6,-90 -24,-84 -40,-68 Z" fill="${c}" stroke="${INK}" stroke-width="3.5"/><path d="M -46,-62 C -50,-120 34,-130 40,-90" fill="url(#p-talisman)" opacity=".5"/>${T(-45, -64, `<path d="M -44,-70 Q -70,-60 -78,-36 Q -62,-50 -46,-56 Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`)}`,
    crown: `<path d="M -36,-92 L 30,-92 L 26,-120 L -32,-120 Z" fill="${INK}"/><rect x="-62" y="-132" width="120" height="12" rx="3" fill="${c}" stroke="${INK}" stroke-width="3"/>` +
      T(46, -120, Array.from({ length: 5 }, (_, i) => `<line x1="${36 + i * 5}" y1="-120" x2="${36 + i * 5}" y2="-70" stroke="${INK}" stroke-width="1.5"/><circle cx="${36 + i * 5}" cy="${-110 + (i % 2) * 10}" r="2.6" fill="${GOLD}"/><circle cx="${36 + i * 5}" cy="${-90 + (i % 2) * 8}" r="2.6" fill="#B3261E"/>`).join('')) +
      `<line x1="-58" y1="-120" x2="-58" y2="-80" stroke="${INK}" stroke-width="1.5"/><circle cx="-58" cy="-92" r="3" fill="${GOLD}"/>`,
    court: `<path d="M -42,-86 L -36,-150 L 26,-150 L 32,-92 Z" fill="${INK}" stroke="${INK}" stroke-width="3"/><path d="M -36,-150 L 26,-150 L 24,-136 L -36,-136 Z" fill="${c}"/><path d="M -42,-100 L 32,-104" stroke="${GOLD}" stroke-width="3"/>`,
    helmet: `<path d="M -46,-60 C -52,-126 36,-136 42,-86 L 40,-70 L 24,-84 C 0,-92 -26,-88 -42,-58 Z" fill="${INK}" stroke="${INK}" stroke-width="3"/><path d="M -46,-60 C -52,-126 36,-136 42,-86" fill="url(#p-scales)" opacity=".35"/>${T(-8, -120, `<path d="M -4,-122 C -20,-170 -60,-176 -84,-150 C -60,-152 -36,-146 -14,-118 Z" fill="${c}" stroke="${INK}" stroke-width="3"/>`)}<path d="M -40,-70 L -50,-30 L -36,-36 Z" fill="${INK}"/>`,
    official: `<path d="M -42,-88 C -40,-124 30,-130 34,-100 L 30,-90 L -42,-86 Z" fill="${INK}"/><rect x="-74" y="-104" width="140" height="8" rx="4" fill="${INK}"/>`,
    topknot: `<path d="M -40,-80 C -40,-112 26,-118 34,-96 L -40,-74 Z" fill="${INK}"/><circle cx="-14" cy="-118" r="14" fill="${INK}"/><rect x="-30" y="-122" width="32" height="6" fill="${c || GOLD}"/>`,
  };
  return H[kind] || '';
}
function facePaint(kind) {
  if (kind === 'fierce') return `<path d="M 40,-72 L 50,-54 L 41,-50 L 44,-42 L 36,-40 C 20,-46 8,-56 4,-70 C 2,-84 12,-96 30,-98 C 36,-92 40,-84 40,-72 Z" fill="${INK}" opacity=".88"/><path d="M -20,-60 C -10,-80 0,-92 14,-96 C 4,-84 -2,-70 -6,-50 Z" fill="${INK}" opacity=".8"/>`;
  if (kind === 'redline') return `<path d="M 6,-96 Q 14,-80 10,-60" stroke="${INK}" stroke-width="2.5" fill="none" opacity=".5"/><path d="M 28,-58 Q 32,-48 26,-40" stroke="${INK}" stroke-width="2" fill="none" opacity=".4"/>`;
  if (kind === 'cunning') return `<path d="M 8,-60 Q 16,-56 30,-60" stroke="${INK}" stroke-width="2" fill="none"/><path d="M 0,-94 Q 6,-84 4,-74" stroke="${INK}" stroke-width="2" fill="none" opacity=".5"/>`;
  if (kind === 'gaunt') return `<path d="M 8,-48 Q 18,-40 26,-46" stroke="${INK}" stroke-width="2" fill="none" opacity=".6"/><path d="M 0,-58 Q 6,-48 0,-38" stroke="${INK}" stroke-width="2" fill="none" opacity=".5"/>`;
  return '';
}
const mouth = (kind) => kind === 'smile' ? `<path d="M 26,-34 Q 34,-30 40,-36" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>` : kind === 'shout' ? `<path d="M 30,-40 L 42,-36 L 32,-28 Z" fill="${INK}"/>` : '';

export function head(c, sec = {}) {
  let s = c.hollow
    ? `<path d="${FACE}" fill="${c.face}" fill-opacity=".38"/><path d="${FACE}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M 40,-72 L 50,-54 L 41,-50 L 44,-42 L 40,-37 L 42,-30" fill="none" stroke="${c.face}" stroke-width="2" opacity=".9"/>`
    : panel(FACE, c.face, null, { op: 0.96, line: 3.5, rim: false });
  s += facePaint(c.paint) + `<g transform="translate(24,-72) scale(1.3) translate(-24,72)">${eye(c.eye)}</g>` + mouth(c.mouth);
  s += `<path d="M 40,-50 L 46,-52" stroke="${INK}" stroke-width="2"/>`; // nostril line
  s += beard(c.beard, c.beardColor, sec.beard || 0) + hat(c.hat, c.hatColor, sec.hat || 0);
  s += `<circle cx="-14" cy="-56" r="6" fill="none" stroke="${INK}" stroke-width="2" opacity=".6"/>`; // ear
  return s;
}

// ---------------- full puppet ----------------
// pose: { head: tilt°, arms: [farShoulder°, farElbow°, nearShoulder°, nearElbow°], legs: [far°, near°], lean° }
export const POSES = {
  stand: { head: 0, arms: [8, 20, 14, 30], legs: [-4, 4], lean: 0 },
  speak: { head: -4, arms: [10, 20, 60, 40], legs: [-4, 4], lean: 2 },
  point: { head: -6, arms: [6, 16, 84, 4], legs: [-6, 6], lean: 3 },
  bow: { head: 18, arms: [40, 60, 44, 66], legs: [-2, 2], lean: 16 },
  oath: { head: -10, arms: [30, 70, 100, 50], legs: [-4, 4], lean: -2 },
  cup: { head: -14, arms: [30, 80, 70, 76], legs: [-4, 4], lean: -2 },
  weapon: { head: -2, arms: [20, 40, 40, 70], legs: [-10, 10], lean: 0 },
  sleeves: { head: 6, arms: [26, 86, 30, 90], legs: [-3, 3], lean: 6 },
  seated: { head: 0, arms: [20, 70, 30, 70], legs: [0, 0], lean: 0, seated: true },
  // jointed-knee poses: knees = [[thigh, shin, boot] far, [thigh, shin, boot] near] (degrees from straight down,
  // + = forward). The body drops until the lowest knee or boot rests on the floor (see puppet()).
  kneel: { head: 6, arms: [20, 50, 50, 70], legs: [0, 0], lean: 2, knees: [[-4, -92, -100], [78, -4, 0]] },          // one knee down (a warrior's salute)
  kneelBoth: { head: 10, arms: [30, 60, 40, 66], legs: [0, 0], lean: 4, knees: [[4, -90, -100], [8, -88, -100]] },   // both knees: before the emperor, at the altar
  kowtow: { head: 34, arms: [60, 40, 70, 40], legs: [0, 0], lean: 52, knees: [[40, -88, -100], [44, -86, -100]] },  // forehead toward the floor
  sitHeels: { head: 0, arms: [24, 70, 34, 70], legs: [0, 0], lean: -2, knees: [[86, -86, -96], [90, -84, -96]] },   // 跪坐: kneeling seated on the heels, the Han way to sit on a mat
  sitStool: { head: 0, arms: [20, 70, 30, 70], legs: [0, 0], lean: 0, knees: [[84, 6, 0], [88, 2, 0]] },           // on a stool or bench: thighs forward, shins down
  crouch: { head: -4, arms: [30, 60, 60, 50], legs: [0, 0], lean: 18, knees: [[64, -40, 0], [70, -36, 0]] },       // ready to spring
};

// Arm IK for pose authoring: [shoulder°, elbow°] that put the hand at target (body frame, puppet units),
// elbow below the line (the natural bend). Shoulders: far [-6,-470], near [10,-470].
export function armTo(target, near = true) {
  const sh = near ? [10, -470] : [-6, -470], L1 = 120, L2 = 130;
  const dx = target[0] - sh[0], dy = target[1] - sh[1], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 0.5, Math.hypot(dx, dy)));
  const phi = Math.atan2(dx, dy) * 180 / Math.PI, al = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)) * 180 / Math.PI;
  const a1 = phi - al, ex = L1 * Math.sin(rad(a1)), ey = L1 * Math.cos(rad(a1));
  const a2 = Math.atan2(dx - ex, dy - ey) * 180 / Math.PI - a1;
  return [+a1.toFixed(1), +(((a2 + 540) % 360) - 180).toFixed(1)];
}
const reach = (far, near) => [...armTo(far, false), ...armTo(near, true)];
// Natural poses (all on jointed knees). air = height above the floor (jumps); |lean| > 45 = lying down.
Object.assign(POSES, {
  salute: { head: 4, arms: reach([142, -462], [156, -466]), legs: [0, 0], lean: 4, knees: [[-3, -3, 0], [3, 3, 0]] },             // 拱手 cupped-hands greeting
  bowGong: { head: 16, arms: reach([136, -440], [150, -444]), legs: [0, 0], lean: 26, knees: [[-2, -2, 0], [4, 4, 0]] },          // deep bow with cupped hands
  think: { head: 8, arms: reach([70, -350], [62, -548]), legs: [0, 0], lean: 3, knees: [[-4, -4, 0], [2, 2, 0]] },                 // hand to chin, the other arm across the waist
  grief: { head: 22, arms: reach([66, -560], [78, -572]), legs: [0, 0], lean: 12, knees: [[-2, -10, 0], [14, 6, 0]] },             // weeping into the sleeves
  laugh: { head: -22, arms: reach([70, -310], [90, -300]), legs: [0, 0], lean: -9, knees: [[-8, -8, 0], [8, 8, 0]] },              // head thrown back, hands on the belly
  rage: { head: -6, arms: [24, 50, 150, 30], legs: [0, 0], lean: 8, knees: [[-16, -16, 0], [16, 10, 0]] },                         // fist raised, wide planted stance
  beckon: { head: -4, arms: [10, 24, 96, 70], legs: [0, 0], lean: 2, knees: [[-4, -4, 0], [4, 4, 0]] },                           // calling someone over
  shade: { head: -16, arms: [16, 30, ...armTo([96, -588])], legs: [0, 0], lean: -3, knees: [[-4, -4, 0], [6, 6, 0]] },             // hand shading the eyes, looking far off
  handsBehind: { head: -2, arms: reach([-62, -300], [-70, -300]), legs: [0, 0], lean: 3, knees: [[-3, -3, 0], [3, 3, 0]] },                     // the strategist's calm
  fightReady: { head: -4, arms: [44, 62, 70, 36], legs: [0, 0], lean: 8, knees: [[-26, -30, 0], [36, 6, 0]], plant: 'far', weight: 10 },                      // knees soft, weight low
  lunge: { head: -6, arms: [-30, 20, 88, 4], legs: [0, 0], lean: 14, knees: [[-44, -44, 0], [64, -6, 0]], plant: 'far', weight: 14 },                        // front knee over the foot, back leg long
  squat: { head: -2, arms: [40, 50, 50, 46], legs: [0, 0], lean: 22, knees: [[98, -58, 0], [104, -54, 0]] },                       // heels down, at the campfire
  sitCross: { head: 0, arms: [26, 66, 36, 62], legs: [0, 0], lean: -2, knees: [[86, -88, -90], [90, -84, -90]] },                 // 盘腿 cross-legged on a mat
  sitGround: { head: 0, arms: [-44, 10, -38, 10], legs: [0, 0], lean: -16, knees: [[86, 84, 6], [90, 88, 6]] },                    // legs out, leaning back on the hands
  jump: { head: -6, arms: [140, 20, 150, 16], legs: [0, 0], lean: 6, air: 90, knees: [[76, -62, -20], [96, -40, -10]] },          // airborne, knees tucked
  leap: { head: -8, arms: [-30, 30, 110, 10], legs: [0, 0], lean: 18, air: 60, knees: [[-50, -60, -20], [80, 10, 0]] },            // a striding leap over a gap
  stagger: { head: 20, arms: [40, 70, ...armTo([90, -320])], legs: [0, 0], lean: 18, knees: [[-20, -20, 0], [40, -10, 0]] },       // wounded, hand to the chest
  fallen: { head: -12, arms: [4, 10, -8, 14], legs: [0, 0], lean: -90, hem: -110, knees: [[8, 6, 0], [-2, -4, 0]] },              // lying on the back
  prone: { head: 10, arms: [150, 10, 160, 6], legs: [0, 0], lean: 90, hem: -110, knees: [[-4, -10, 60], [2, 0, 60]] },            // face down, arms out
});

export function blendPose(a, b, k) {
  const A = typeof a === 'string' ? POSES[a] : a, B = typeof b === 'string' ? POSES[b] : b;
  const m = (x, y) => x + (y - x) * k;
  const r = { head: m(A.head, B.head), arms: A.arms.map((v, i) => m(v, B.arms[i])), legs: A.legs.map((v, i) => m(v, B.legs[i])), lean: m(A.lean || 0, B.lean || 0), seated: B.seated, air: m(A.air || 0, B.air || 0), weight: m(A.weight || 0, B.weight || 0) };
  const pl = B.plant || A.plant; if (pl) r.plant = pl;   // the planted foot stays put through the blend
  if ((A.knees || B.knees) && !A.feet && !B.feet) { const kn = (P) => P.knees || P.legs.map((a) => [a, a, 0]); r.knees = kn(A).map((L, i) => L.map((v, j) => m(v, kn(B)[i][j]))); }   // kneel down / rise: the knee bends through
  if (A.feet && B.feet) { r.feet = A.feet.map((f, i) => [m(f[0], B.feet[i][0]), m(f[1], B.feet[i][1])]); r.bob = m(A.bob, B.bob); r.toe = A.toe.map((v, i) => m(v, B.toe[i])); }
  else if (A.feet || B.feet) { const W = A.feet ? A : B; Object.assign(r, { feet: W.feet, bob: W.bob, toe: W.toe }); } // arms/head blend, feet stay planted
  return r;
}

// ---------- Walk cycle (motion-physics.md: planted feet never skate) ----------
// The gait is driven by DISTANCE travelled, never by time: a foot in stance keeps one world x
// for its whole stance; the swing foot arcs to the next plant. Legs are 2-bone IK (hip→knee→ankle),
// and the hip height follows from the stance leg's reach (inverted pendulum), which gives the bob.
export const LEG = { hipY: -250, ankleY: -30, thigh: 110, shin: 110 };
const REACH = LEG.thigh + LEG.shin - 0.6;
// Human gaits, slowest to fastest. stride = one step (puppet units), duty = share of a cycle each foot
// is planted (> .5 walking: always a foot down; < .5 running: both feet leave the ground), lift = swing
// foot height, arm = arm swing, lean = forward lean, sink = hips lowered (bent knees), flight = hip rise in
// the airborne phase, comp = hip dip as the stance leg takes the landing, pump = bent running arms,
// hem = robe hitched up (runners tuck the skirt into the sash so the legs are free).
export const GAITS = {
  stroll: { stride: 110, duty: 0.66, lift: 18, arm: 12, lean: 1 },                    // slow walk: the old, a garden stroll
  walk: { stride: 140, duty: 0.62, lift: 26, arm: 22, lean: 3 },
  brisk: { stride: 170, duty: 0.6, lift: 34, arm: 28, lean: 5 },                     // fast walk, heroic stride
  march: { stride: 150, duty: 0.6, lift: 46, arm: 30, lean: 1 },                     // soldiers in step: high knee, upright
  stomp: { stride: 150, duty: 0.58, lift: 44, arm: 34, lean: 7 },                     // Zhang Fei
  shuffle: { stride: 90, duty: 0.7, lift: 12, arm: 8, lean: 10 },                     // eunuchs, the old, the weary
  sneak: { stride: 100, duty: 0.72, lift: 24, arm: 6, lean: 16, sink: 34 },           // tiptoe crouch: assassins, night escapes
  jog: { hem: -165, stride: 190, duty: 0.44, lift: 46, arm: 26, lean: 8, sink: 12, flight: 6, comp: 8, pump: true },
  run: { hem: -190, stride: 240, duty: 0.38, lift: 70, arm: 40, lean: 13, sink: 18, flight: 22, comp: 12, pump: true },
  sprint: { hem: -200, stride: 290, duty: 0.32, lift: 84, arm: 52, lean: 19, sink: 22, flight: 30, comp: 14, pump: true }, // charge, flight for life
};
GAITS.stride = GAITS.brisk;   // older name
export const GAIT_ORDER = ['shuffle', 'sneak', 'stroll', 'walk', 'march', 'stomp', 'brisk', 'jog', 'run', 'sprint'];
export const smooth = (u) => u * u * (3 - 2 * u);
// Foot target for one foot, in puppet-local coords (x forward, ankle height 0 = on the stage).
export function footAt(dist, off, g) {
  const S = g.stride, cyc = 2 * S;
  const v = dist / cyc + off, n = Math.floor(v), q = v - n;   // one rounding for both
  const start = (n - off) * cyc;                      // body distance when this stance began
  const plant = start + g.duty * S;                   // world x of the planted ankle
  if (q < g.duty) return { x: plant - dist, lift: 0, stance: true, worldX: plant, toe: 0, sp: q / g.duty };
  const u = (q - g.duty) / (1 - g.duty);
  const wx = plant + 2 * S * smooth(u);
  if (g.pump) {   // running swing: the heel kicks up behind first, then the knee drives forward
    const lift = g.lift * Math.sin(Math.PI * Math.pow(u, 0.62));
    return { x: wx - dist, lift, stance: false, worldX: wx, toe: u < 0.55 ? -34 * Math.sin(Math.PI * u / 0.55) : 10 * Math.sin(Math.PI * (u - 0.55) / 0.45), u };
  }
  return { x: wx - dist, lift: g.lift * Math.sin(Math.PI * u), stance: false, worldX: wx, toe: 14 * Math.sin(Math.PI * u) * (u < 0.5 ? 1 : -0.4), u };
}
// Hip height above the ankles (puppet units) at a distance: inverted pendulum over the stance foot,
// sink for bent-knee gaits, a dip as a running stance leg loads, a parabola in the airborne phase.
// F: [far, near] feet relative to the hip centre; each leg pivots 8 units either side of it (turned by the lean),
// so every reach is measured from that leg's own hip.
export function hipHeight(F, g, dist = 0, lean = 0) {
  const legH = LEG.ankleY - LEG.hipY, top = legH - (g.sink || 0), co = Math.cos(rad(lean)), si = Math.sin(rad(lean));
  const piv = [[-8 * co, -8 * si], [8 * co, 8 * si]];   // stage offset of each leg's hip (y down)
  F = F.map((f, i) => ({ ...f, x: f.x - piv[i][0], dy: piv[i][1] }));
  const edge = Math.min(top, Math.sqrt(REACH * REACH - (g.duty * g.stride * (1 - WEIGHT_K) + 8) ** 2) - 8 * Math.abs(si));   // the hips sit over the toe-off / landing foot by the weight shift
  let h = Infinity, air = true;
  for (const f of F) if (f.stance) { air = false; h = Math.min(h, Math.min(top, Math.sqrt(REACH * REACH - f.x * f.x) + f.dy) - (g.comp || 0) * Math.sin(Math.PI * f.sp)); }
  // a swinging foot must still reach its target: as it comes down in front, the hips settle onto it
  // (no pop at heel strike)
  const reach = (f) => (Math.abs(f.x) < REACH ? f.lift + Math.sqrt(REACH * REACH - f.x * f.x) + f.dy : -Infinity);
  for (const f of F) if (!f.stance && (!g.pump || f.u > 0.5)) h = Math.min(h, reach(f));   // a running toe-off foot rises with the body instead
  if (!air) return { h, air: false };
  // both feet off the ground (duty < .5): flight runs from one toe-off to the other foot's landing, from the
  // hip height at that leg's toe-off to the height at the other leg's touchdown, plus the flight arc
  const q = (((dist / (2 * g.stride)) % 0.5) + 0.5) % 0.5, uf = Math.max(0, Math.min(1, (q - g.duty) / (0.5 - g.duty)));
  const X = g.duty * g.stride * (1 - WEIGHT_K), ti = F[0].u < F[1].u ? 0 : 1, li = 1 - ti;
  const at = (i, x) => Math.min(top, Math.sqrt(REACH * REACH - (x - piv[i][0]) ** 2) + piv[i][1]);
  const h0 = at(ti, -X), h1 = at(li, X);
  void edge;
  return { h: Math.min(h, h0 + (h1 - h0) * uf + 4 * (g.flight || 0) * uf * (1 - uf)), air: true, uf };
}
// Weight transfer: the hips lean over the loaded foot. In double support the load passes smoothly from the
// trailing foot to the leading one; in a run's flight the hips travel from the last support to the next.
// The planted feet do not move: puppet() moves the body by `shift` and the IK legs absorb it.
export const WEIGHT_K = 0.04;   // slight: hip speed varies about ±20% through the steps
export function weightShift(F, g, dist) {
  const ov = g.duty > 0.5 ? (g.duty - 0.5) / g.duty : 0, X = g.duty * g.stride;   // ov: double support, in stance progress
  let sw = 0, sx = 0;
  for (const f of F) if (f.stance) { const w = ov ? Math.min(smooth(Math.min(1, f.sp / ov)), smooth(Math.min(1, (1 - f.sp) / ov))) : 1; sw += w; sx += w * f.x; }
  if (sw > 1e-6) return WEIGHT_K * sx / sw;
  const q = (((dist / (2 * g.stride)) % 0.5) + 0.5) % 0.5, uf = Math.max(0, Math.min(1, (q - g.duty) / (0.5 - g.duty)));
  return WEIGHT_K * X * (2 * smooth(uf) - 1);
}
// walkPose(dist, gait) → pose usable by puppet(); dist in puppet units (stage px / scale).
export function walkPose(dist, gait = 'walk', base = 'stand') {
  const g = typeof gait === 'string' ? GAITS[gait] : gait;
  const F = [footAt(dist, 0.5, g), footAt(dist, 0, g)];           // [far, near]
  const legH = LEG.ankleY - LEG.hipY;
  const shift = weightShift(F, g, dist);
  const { h, air } = hipHeight(F.map((f) => ({ ...f, x: f.x - shift })), g, dist, (POSES[base].lean || 0) + g.lean);   // hip-relative feet
  // arms are at their extremes when the legs are most split (contact for walks, mid-flight for runs),
  // opposite to the legs, trailing them slightly: near foot forward → near arm back.
  const split = g.duty < 0.5 ? (g.duty + 0.5) / 2 - 0.5 : 0;
  const ph = 2 * Math.PI * (dist / (2 * g.stride) - split) - 0.3;
  const B = POSES[base];
  const sw = g.arm * Math.cos(ph);
  const arms = g.pump
    ? [8 + sw, 84 + 0.3 * Math.max(0, sw) - 0.9 * Math.max(0, -sw), 8 - sw, 84 + 0.3 * Math.max(0, -sw) - 0.9 * Math.max(0, sw)]   // running: elbows ~85°, opening on the back swing
    : [B.arms[0] + sw, B.arms[1] + 4 + 0.3 * Math.max(0, sw), B.arms[2] - sw, B.arms[3] + 4 + 0.3 * Math.max(0, -sw)];
  return {
    head: B.head - (g.pump ? 0.4 * g.lean : 0) + (g.sink ? 6 : 0), lean: (B.lean || 0) + g.lean, seated: false, legs: [0, 0], arms,
    feet: F.map((f) => [f.x, -f.lift]), toe: F.map((f) => f.toe), bob: legH - h, shift, air, gait: g, _F: F, ...(g.hem ? { hem: g.hem } : {}),
  };
}
// Distance along an eased path: accelerate over `ease` seconds, cruise, decelerate, and land the stop
// on a double-support moment (distance a multiple of the stride) so the puppet stops with both feet down.
export function walkDistance(t, { dur, dist, ease = 0.6, gait = 'walk' }) {
  const S = (typeof gait === 'string' ? GAITS[gait] : gait).stride;
  const D = Math.max(S, Math.round(dist / S) * S);
  const v = D / (dur - ease);                         // trapezoid speed profile
  const k = Math.max(0, Math.min(dur, t));
  if (k < ease) return v * k * k / (2 * ease);
  if (k > dur - ease) { const r = dur - k; return D - v * r * r / (2 * ease); }
  return v * ease / 2 + v * (k - ease);
}
POSES.walkA = walkPose(0.15 * 280);
POSES.walkB = walkPose(1.15 * 140 + 0.15 * 140);
// rod-pulled ease: slight lag then overshoot (puppet physics)
export const rodEase = (k) => { k = Math.max(0, Math.min(1, k)); const c = 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

function arm(c, sh, a1, a2, near, sl = 0) {
  const L1 = 120 * (c.armLen || 1), L2 = 112 * (c.armLen || 1);
  const sw = c.sleeve === 'wide' ? 66 : c.sleeve === 'long' ? 76 : 40;
  const fill = near ? c.robe : shadeHex(c.robe, 0.72);
  const pat = c.pattern;
  // upper arm and forearm as tapering sleeve panels in local (down = +y) coordinates
  const up = `M -20,-6 L 20,-6 L 22,${L1} L -22,${L1} Z`;
  const fw = sw / 2;
  const fore = c.sleeve === 'tight' || !c.sleeve
    ? `M -20,0 L 20,0 L 16,${L2} L -16,${L2} Z`
    : `M -18,0 L 18,0 L ${(fw * 0.8 + sl).toFixed(2)},${L2 + 4} L ${(-fw + 1.3 * sl).toFixed(2)},${L2 + 10} Z`;   // sl: the cuff trails (secondary motion)
  const hand = c.sleeve === 'long' ? '' : `<path d="M -10,${L2 + 2} C -12,${L2 + 16} -8,${L2 + 30} 2,${L2 + 34} C 8,${L2 + 36} 12,${L2 + 32} 10,${L2 + 26} L 4,${L2 + 22} L 16,${L2 + 16} C 18,${L2 + 10} 14,${L2 + 6} 10,${L2 + 8} L 10,${L2 + 2} Z" fill="${c.face}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M 0,${L2 + 14} L 6,${L2 + 22}" stroke="${INK}" stroke-width="1.6"/>`;
  const svg = `<g transform="translate(${sh[0]},${sh[1]}) rotate(${-a1})">${panel(up, fill, pat)}${rivet(0, 0)}` +
    `<g transform="translate(0,${L1}) rotate(${-a2})">${panel(fore, fill, pat)}${band(-22, L2 - 30, 22, L2 - 30, 18, c.cuff || c.trim || GOLD, 'zigzag')}${hand}${rivet(0, 0)}</g></g>`;
  const ex = sh[0] + L1 * Math.sin(rad(a1)), ey = sh[1] + L1 * Math.cos(rad(a1));
  const t = rad(a1 + a2);
  const hand_ = [ex + (L2 + 18) * Math.sin(t), ey + (L2 + 18) * Math.cos(t)];
  return { svg, hand: hand_, ang: a1 + a2 };
}
function ikLeg(c, hip, ank, toe, near) {
  const fill = near ? c.trousers : shadeHex(c.trousers, 0.72);
  const { thigh: L1, shin: L2 } = LEG;
  let dx = ank[0] - hip[0], dy = ank[1] - hip[1];
  let d = Math.hypot(dx, dy);
  if (d > L1 + L2 - 0.01) { const k = (L1 + L2 - 0.01) / d; dx *= k; dy *= k; d = L1 + L2 - 0.01; }
  const phi = Math.atan2(dx, dy) * 180 / Math.PI;                  // angle from straight down, + = forward
  const alpha = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))) * 180 / Math.PI;
  const aT = phi + alpha;                                           // knee bends forward
  const kx = L1 * Math.sin(rad(aT)), ky = L1 * Math.cos(rad(aT));
  const aS = Math.atan2(dx - kx, dy - ky) * 180 / Math.PI;
  const th = `M -24,-6 L 24,-6 L 21,${L1} L -20,${L1} Z`;
  const sh = `M -20,0 L 21,0 L 18,${L2 + 4} L -17,${L2 + 4} Z`;
  const boot = `M -20,-4 L 22,-4 L 26,24 Q 52,24 58,30 L -22,30 Z`;
  const ax = hip[0] + dx, ay = hip[1] + dy;
  return { ankle: [ax, ay], svg: `<g transform="translate(${hip[0]},${hip[1]}) rotate(${-aT})">${panel(th, fill, null)}</g>` +
    `<g transform="translate(${hip[0] + kx},${hip[1] + ky}) rotate(${-aS})">${panel(sh, fill, null)}</g>` +
    `<g transform="translate(${ax},${ay}) rotate(${-toe})">${panel(boot, c.boots || INK, null, { line: 3 })}</g>` +
    rivet(hip[0] + kx, hip[1] + ky, 4) };
}
// Jointed leg (thigh → knee → shin → boot), angles in degrees from straight down, + = forward.
// Used by every standing, kneeling and sitting pose, so the knee is a real pinned joint.
export const KNEE = { thigh: 110, shin: 110, boot: 30, knee: 22 };   // knee: half the knee's thickness
export function legPoints(hip, aT, aS) {
  const k = [hip[0] + KNEE.thigh * Math.sin(rad(aT)), hip[1] + KNEE.thigh * Math.cos(rad(aT))];
  const a = [k[0] + KNEE.shin * Math.sin(rad(aS)), k[1] + KNEE.shin * Math.cos(rad(aS))];
  return { knee: k, ankle: a };
}
function fkLeg(c, hip, aT, aS, toe, near) {
  const fill = near ? c.trousers : shadeHex(c.trousers, 0.72);
  const { thigh: L1, shin: L2 } = KNEE, { knee: k, ankle: a } = legPoints(hip, aT, aS);
  const th = `M -24,-6 L 24,-6 L 21,${L1 + 6} L -20,${L1 + 6} Z`;
  const sh = `M -20,-6 L 21,-6 L 18,${L2 + 4} L -17,${L2 + 4} Z`;
  const boot = `M -20,-4 L 22,-4 L 26,24 Q 52,24 58,30 L -22,30 Z`;
  return `<g transform="translate(${hip[0]},${hip[1]}) rotate(${-aT})">${panel(th, fill, null)}</g>` +
    `<g transform="translate(${k[0].toFixed(2)},${k[1].toFixed(2)}) rotate(${-aS})">${panel(sh, fill, null)}</g>` +
    `<g transform="translate(${a[0].toFixed(2)},${a[1].toFixed(2)}) rotate(${-toe})">${panel(boot, c.boots || INK, null, { line: 3 })}</g>` +
    rivet(k[0], k[1], 5);
}
function leg(c, hip, a, near) {
  const fill = near ? c.trousers : shadeHex(c.trousers, 0.72);
  const L = 250;
  const d = `M -24,0 L 24,0 L 20,${L - 30} L -18,${L - 30} Z`;
  const boot = `M -20,${L - 34} L 22,${L - 34} L 26,${L - 6} Q 52,${L - 6} 58,${L} L -22,${L} Z`;
  return `<g transform="translate(${hip[0]},${hip[1]}) rotate(${-a})">${panel(d, fill, null)}${panel(boot, c.boots || INK, null, { line: 3 })}</g>`;
}
export function shadeHex(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

// weapon extent along its shaft (local y of the tip and the butt), for the attachment gate
export const WEAPON_REACH = { glaive: [-500, 230], serpent: [-500, 240], swords: [-250, 19], staff: [-388, 260], tablet: [-90, 20], cup: [-20, 6] };
function weapon(kind, [x, y], ang) {
  const W = {
    glaive: `<line x1="0" y1="-330" x2="0" y2="230" stroke="${INK}" stroke-width="9"/><line x1="0" y1="-330" x2="0" y2="230" stroke="#6B4A2A" stroke-width="5"/>` +
      `<path d="M -6,-320 C 40,-360 70,-430 40,-500 C 30,-440 10,-400 -6,-380 Z" fill="#C9D3D6" fill-opacity=".9" stroke="${INK}" stroke-width="4"/><path d="M -6,-330 C -30,-340 -40,-360 -30,-380 C -20,-362 -10,-352 -6,-346 Z" fill="${'#2F6B3E'}" stroke="${INK}" stroke-width="3"/><circle cx="-4" cy="-338" r="10" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`,
    serpent: `<line x1="0" y1="-360" x2="0" y2="240" stroke="${INK}" stroke-width="8"/><line x1="0" y1="-360" x2="0" y2="240" stroke="#3B2A1A" stroke-width="4"/>` +
      `<path d="M -8,-360 C 6,-380 -10,-400 6,-420 C -6,-440 10,-460 0,-500 C 14,-470 22,-440 12,-420 C 24,-400 10,-380 10,-360 Z" fill="#C9D3D6" stroke="${INK}" stroke-width="4"/><path d="M -14,-360 Q 0,-340 14,-360" fill="#B3261E" stroke="${INK}" stroke-width="2"/>`,
    swords: `<g transform="rotate(-8)"><rect x="-5" y="-250" width="10" height="230" fill="#C9D3D6" stroke="${INK}" stroke-width="3"/><rect x="-18" y="-24" width="36" height="9" fill="${GOLD}" stroke="${INK}" stroke-width="2"/><rect x="-5" y="-15" width="10" height="34" fill="#6B4A2A" stroke="${INK}" stroke-width="2"/></g>` +
      `<g transform="rotate(10) translate(18,0)"><rect x="-5" y="-240" width="10" height="220" fill="#B9C3C6" stroke="${INK}" stroke-width="3"/><rect x="-18" y="-24" width="36" height="9" fill="${GOLD}" stroke="${INK}" stroke-width="2"/></g>`,
    staff: `<line x1="0" y1="-300" x2="0" y2="260" stroke="${INK}" stroke-width="10"/><line x1="0" y1="-300" x2="0" y2="260" stroke="#7A5A30" stroke-width="5"/>` +
      Array.from({ length: 8 }, (_, i) => `<line x1="-7" y1="${-260 + i * 64}" x2="7" y2="${-260 + i * 64}" stroke="${INK}" stroke-width="3"/>`).join('') +
      `<path d="M 0,-300 C -24,-310 -24,-340 0,-348 C -14,-360 -14,-382 0,-388 C 14,-382 14,-360 0,-348 C 24,-340 24,-310 0,-300 Z" fill="#D9A520" stroke="${INK}" stroke-width="3"/>`,
    cup: `<path d="M -16,-20 L 16,-20 L 10,6 L -10,6 Z" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`,
    tablet: `<rect x="-8" y="-90" width="16" height="110" rx="4" fill="#E8DCC0" stroke="${INK}" stroke-width="3"/>`,
  };
  if (!W[kind]) return '';
  return `<g transform="translate(${x},${y}) rotate(${ang}) scale(.85)">${W[kind]}</g>`;
}


// ---------------- puppet physics ----------------
// Joint limits (degrees). shoulder: upper arm from straight down, + forward; elbow: forearm relative to the
// upper arm, bends forward only; hip: thigh from straight down relative to the torso; knee: shin relative to
// the thigh, bends backward only (≤ 2° straightening); neck: head tilt, + = chin down.
export const JOINT_LIMITS = { neck: [-30, 40], shoulder: [-75, 175], elbow: [-4, 160], hip: [-60, 120], knee: [-176, 2] };
const kneesOf = (P) => (!P.feet && !P.seated ? (P.knees || P.legs.map((a) => [a, a, 0])) : null);
const armPts = (c, sh, a1, a2) => {
  const L1 = 120 * (c.armLen || 1), L2 = 112 * (c.armLen || 1), e = [sh[0] + L1 * Math.sin(rad(a1)), sh[1] + L1 * Math.cos(rad(a1))];
  return { elbow: e, hand: [e[0] + (L2 + 18) * Math.sin(rad(a1 + a2)), e[1] + (L2 + 18) * Math.cos(rad(a1 + a2))] };
};
// Every joint outside its range, plus forearms that would have to pass through the torso: a near forearm
// whose elbow is behind the back but whose hand comes out past the chest (it would cross the whole trunk),
// or a far forearm the other way.
export function jointViolations(P, c = {}) {
  const v = [], L = JOINT_LIMITS;
  const chk = (joint, side, val) => { const [lo, hi] = L[joint]; if (val < lo - 0.05 || val > hi + 0.05) v.push({ joint, side, value: +val.toFixed(1), limit: [lo, hi] }); };
  chk('neck', '', P.head || 0);
  const hem = P.hem ?? -110, w = c.build === 'broad' ? 1.22 : c.build === 'slim' ? 0.92 : 1;
  [['far', [-6, -470]], ['near', [10, -470]]].forEach(([side, sh], i) => {
    const a1 = P.arms[2 * i], a2 = P.arms[2 * i + 1];
    chk('shoulder', side, a1); chk('elbow', side, a2);
    const { elbow: e, hand: h } = armPts(c, sh, a1, a2), inRows = (p) => p[1] > -480 && p[1] < hem;
    const back = -44 * w, front = 46 * w;
    if (side === 'near' && e[0] < back - 6 && h[0] > front && inRows(e) && inRows(h)) v.push({ joint: 'torso', side, value: +h[0].toFixed(0), limit: 'forearm through the back' });
    if (side === 'far' && e[0] > front + 6 && h[0] < back && inRows(e) && inRows(h)) v.push({ joint: 'torso', side, value: +h[0].toFixed(0), limit: 'forearm through the chest' });
  });
  const kn = kneesOf(P);
  if (kn) kn.forEach(([aT, aS], i) => { const side = i ? 'near' : 'far'; chk('hip', side, aT); chk('knee', side, aS - aT); });
  return v;
}
// Clamp a pose into the joint limits (safety net; authored poses are kept inside them by the gates).
export function limitPose(P) {
  const L = JOINT_LIMITS, cl = (v, [lo, hi]) => Math.max(lo, Math.min(hi, v));
  const r = { ...P, head: cl(P.head || 0, L.neck), arms: P.arms.map((v, i) => cl(v, i % 2 ? L.elbow : L.shoulder)) };
  if (P.knees) r.knees = P.knees.map(([aT, aS, toe]) => { const t = cl(aT, L.hip); return [t, t + cl(aS - t, L.knee), toe]; });
  return r;
}

// Leg solve for jointed poses. Foot locking: `plant: 'far' | 'near'` keeps that foot's ankle where it stands
// in the standing pose, so stepping into a lunge or a guard moves the body, never the planted boot. Weight
// transfer: `weight` (units, + forward) carries the hips toward the front foot while both feet stay locked;
// the legs are re-solved (2-bone IK, knees forward) and the hips drop if the back leg would over-reach.
export const PLANT_REF = { far: -8 + 220 * Math.sin(rad(-4)), near: 8 + 220 * Math.sin(rad(4)) };
const LEG_REACH = KNEE.thigh + KNEE.shin - 0.6;
function ikAngles(v) {   // body-frame hip → ankle vector → [thigh, shin] (knee forward)
  const L1 = KNEE.thigh, L2 = KNEE.shin, d = Math.min(LEG_REACH, Math.hypot(v[0], v[1]));
  const phi = Math.atan2(v[0], v[1]) * 180 / Math.PI, al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))) * 180 / Math.PI;
  const aT = phi + al, kx = L1 * Math.sin(rad(aT)), ky = L1 * Math.cos(rad(aT));
  return [aT, Math.atan2(v[0] - kx, v[1] - ky) * 180 / Math.PI];
}
export function solveLegs(c, P) {
  const hip = [0, -250];
  if (P.feet) return { knees: null, bob: P.bob, xShift: P.shift || 0 };
  let knees = kneesOf(P);
  if (!knees) return { knees: null, bob: 0, xShift: 0 };
  knees = knees.map((k) => k.slice());
  const L = rad(P.lean || 0), co = Math.cos(L), si = Math.sin(L), hipP = [[hip[0] - 8, hip[1]], [hip[0] + 8, hip[1]]];
  const rot = ([px, py]) => { const dx = px - hip[0], dy = py - hip[1]; return [dx * co - dy * si, dx * si + dy * co]; };   // body → stage offset from the hip pivot
  const unrot = ([dx, dy]) => [dx * co + dy * si, -dx * si + dy * co];
  const ank = knees.map(([aT, aS], i) => rot(legPoints(hipP[i], aT, aS).ankle));
  let xShift = 0;
  if (P.plant) xShift = PLANT_REF[P.plant] - ank[P.plant === 'far' ? 0 : 1][0];
  if (P.plant || P.weight) {   // a stance: both boots flat on the floor, at their authored x
    const fy = Math.max(ank[0][1], ank[1][1]), tgt = ank.map((a) => [a[0], fy]);
    const dx = P.weight || 0, hs = hipP.map(rot);
    let dy = 0;
    tgt.forEach((a, i) => { const ax = a[0] - hs[i][0] - dx, need = Math.sqrt(Math.max(0, LEG_REACH ** 2 - ax * ax)); dy = Math.max(dy, a[1] - hs[i][1] - need); });
    knees = knees.map(([, , toe], i) => [...ikAngles(unrot([tgt[i][0] - hs[i][0] - dx, tgt[i][1] - hs[i][1] - dy])), toe]);
    xShift += dx;
  }
  const toStage = (p) => hip[1] + rot(p)[1];
  let low = -Infinity;
  knees.forEach(([aT, aS, toe], i) => {   // the boot is drawn counter-rotated by the lean: in stage it turns by the toe angle only
    const { knee, ankle } = legPoints(hipP[i], aT, aS), tr = rad(toe), ay = toStage(ankle);
    low = Math.max(low, toStage(knee) + KNEE.knee, ay + 22 * Math.sin(tr) + 30 * Math.cos(tr), ay - 58 * Math.sin(tr) + 30 * Math.cos(tr));
  });
  // falling and lying down: the torso and head can reach the floor before the legs (continuous in lean);
  // the hem corners count only once the body is nearly flat (a kneeling hem is clamped to the floor instead)
  const w0 = c.build === 'broad' ? 1.22 : c.build === 'slim' ? 0.92 : 1, hm = P.hem ?? -110;
  for (const pt of [[-48 * w0, -420], [50 * w0, -420], [-34 * w0, -490], [38 * w0, -490], [0, -640], [-66, -580], [78, -570]]) low = Math.max(low, toStage(pt));
  if (Math.abs(P.lean || 0) > 60) for (const pt of [[-86 * w0, hm], [90 * w0, hm]]) low = Math.max(low, toStage(pt));
  let bob = -low - (P.air || 0);   // stage floor is y = 0; a jump lifts the whole puppet
  if (P.seatY != null) bob = P.seatY - (hip[1] + 24);   // sitting on a seat: the seat carries the hips, not the feet
  return { knees, bob, xShift };
}

// Secondary motion: beards, hat tails, sleeve cuffs, robe hems and held weapons follow their anchor point
// through a damped spring, so they trail a moment behind the body and settle when it stops. Restrained:
// every channel is soft-clamped to a few degrees / units, so the puppets stay carved pieces, not cloth.
export const SECONDARY = {
  beard: { f: 1.5, z: 0.42, gain: 0.32, max: 7 },     // degrees, swings from the chin
  hat: { f: 1.7, z: 0.38, gain: 0.36, max: 9 },        // degrees: ribbons, scarf tail, plume, crown strings
  sleeve: { f: 2.2, z: 0.36, gain: 0.24, max: 12 },   // units the wide cuff trails sideways
  hem: { f: 2.0, z: 0.5, gain: 0.26, max: 8 },         // units the robe hem shears back
  weapon: { f: 3.2, z: 0.6, gain: 0.3, max: 4 },      // degrees the shaft lags in the grip
};
const soft = (v, m) => m * Math.tanh(v / m);
function follow(series, dt, f, z) {   // spring follower started at rest; returns follower − current
  const w = 2 * Math.PI * f; let x = series[0], v = 0;
  for (let i = 1; i < series.length; i++) { const a = w * w * (series[i] - x) - 2 * z * w * v; v += a * dt; x += v * dt; }
  return x - series[series.length - 1];
}
// Anchor points of a pose in stage orientation (puppet units, relative to the root; + x = facing direction).
export function anchors(c, P) {
  const { bob, xShift } = solveLegs(c, P), L = rad(P.lean || 0), co = Math.cos(L), si = Math.sin(L);
  const S = ([px, py]) => { const dx = px, dy = py + 250; return [xShift + dx * co - dy * si, -250 + dx * si + dy * co + bob]; };
  const hd = (p) => { const a = rad(P.head || 0), q = [p[0] * 1.22, p[1] * 1.22]; return [q[0] * Math.cos(a) - q[1] * Math.sin(a), -500 + q[0] * Math.sin(a) + q[1] * Math.cos(a)]; };
  const arms = [[-6, -470], [10, -470]].map((sh, i) => armPts(c, sh, P.arms[2 * i], P.arms[2 * i + 1]).hand);
  return { hip: S([0, -250]), chin: S(hd([24, -26])), crown: S(hd([-40, -90])), hands: arms.map(S), headAng: (P.head || 0) + (P.lean || 0), lean: P.lean || 0, fore: [P.arms[0] + P.arms[1], P.arms[2] + P.arms[3]] };
}
// sample(t) → { x: root x (stage px), scale: stage px per puppet unit (s × height), pose, flip }.
// Returns the `sec` object for puppet(c, { sec }).
export function secondary(c, sample, t, { win = 1.4, dt = 1 / 60, holdAng = c.weaponAng ?? 0 } = {}) {
  const n = Math.round(win / dt), keys = ['hipX', 'chinX', 'crownX', 'crownY', 'h0x', 'h0y', 'h1x', 'h1y', 'head'], ser = Object.fromEntries(keys.map((k) => [k, []]));
  let A, P;
  for (let i = 0; i <= n; i++) {
    const S = sample(t - win + i * dt), fw = S.flip ? -1 : 1, rx = fw * S.x / S.scale, ry = (S.y || 0) / S.scale;
    P = typeof S.pose === 'string' ? POSES[S.pose] : S.pose; A = anchors(c, P);
    ser.hipX.push(rx + A.hip[0]); ser.chinX.push(rx + A.chin[0]); ser.crownX.push(rx + A.crown[0]); ser.crownY.push(ry + A.crown[1]);
    ser.h0x.push(rx + A.hands[0][0]); ser.h0y.push(ry + A.hands[0][1]); ser.h1x.push(rx + A.hands[1][0]); ser.h1y.push(ry + A.hands[1][1]); ser.head.push(A.headAng);
  }
  const C = SECONDARY, fl = (k, ch) => follow(ser[k], dt, C[ch].f, C[ch].z);
  const L = rad(A.lean);
  const toBody = ([dx, dy]) => [dx * Math.cos(L) + dy * Math.sin(L), -dx * Math.sin(L) + dy * Math.cos(L)];
  const sleeve = [0, 1].map((i) => {   // cuff offset along the forearm's local x
    const d = toBody([fl(`h${i}x`, 'sleeve'), fl(`h${i}y`, 'sleeve')]), a = rad(A.fore[i]);
    return soft(C.sleeve.gain * (d[0] * Math.cos(a) - d[1] * Math.sin(a)), C.sleeve.max);
  });
  const wd = toBody([fl('h1x', 'weapon'), fl('h1y', 'weapon')]), wa = rad(holdAng);
  return {
    beard: soft(-C.beard.gain * fl('chinX', 'beard') * 0.72 + 0.5 * fl('head', 'beard'), C.beard.max),
    hat: soft(-C.hat.gain * fl('crownX', 'hat') * 0.72 - C.hat.gain * 0.5 * fl('crownY', 'hat') + 0.5 * fl('head', 'hat'), C.hat.max),
    sleeve, hem: soft(C.hem.gain * fl('hipX', 'hem'), C.hem.max),
    weapon: soft(C.weapon.gain * (wd[0] * Math.cos(wa) + wd[1] * Math.sin(wa)) * 0.38, C.weapon.max),
  };
}

// Stage mode. 'cinematic' (default): no control rods anywhere; joints, rivets and mechanical
// connections stay. 'theater': rods visible (intros, special sequences, behind the scenes).
export const STAGE = { mode: 'cinematic' };
export const ROD = (x1, y1, x2, y2) => STAGE.mode !== 'theater' ? '' : ROD_(x1, y1, x2, y2);
const ROD_ = (x1, y1, x2, y2) => `<g class="rod"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="3.2" opacity=".75"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8A6A40" stroke-width="1.2" opacity=".6"/></g>`;   // class="rod": the quality gate counts them

// The puppet. o: { x, y (feet), s, pose (name or object), flip, rods (default true), shadow, hold, holdAng, dim }
export function puppet(c, o = {}) {
  const { x = 0, y = 0, s = 1, flip = false, rods = true, shadow = true, hold = c.weapon, holdAng = c.weaponAng ?? 0, dim = 0, sec = {} } = o;
  const P0 = typeof o.pose === 'string' ? POSES[o.pose] : (o.pose || POSES.stand);
  const P = o.limits === false ? P0 : limitPose(P0);   // joint limits (safety net; the gates keep authored poses inside)
  const H = c.height || 1;
  const [fa1, fa2, na1, na2] = P.arms;
  const neck = [0, -500];
  const shF = [-6, -470], shN = [10, -470];
  const slv = sec.sleeve || [0, 0];
  const farArm = arm(c, shF, fa1, fa2, false, slv[0]), nearArm = arm(c, shN, na1, na2, true, slv[1]);
  const hip = [0, -250];
  let g = '';
  // far side: arm, leg
  g += farArm.svg;
  // legs: jointed (plant / weight / floor contact solved in solveLegs) or IK feet locked to their stage x
  const { knees, bob, xShift } = solveLegs(c, P);
  let ankles = null;
  if (knees) {
    g += fkLeg(c, [hip[0] - 8, hip[1]], knees[0][0], knees[0][1], knees[0][2] + (P.lean || 0), false) + fkLeg(c, [hip[0] + 8, hip[1]], knees[1][0], knees[1][1], knees[1][2] + (P.lean || 0), true);
    ankles = knees.map(([aT, aS], i) => legPoints([hip[0] + (i ? 8 : -8), hip[1]], aT, aS).ankle);
  } else if (P.feet) {
    // ankle targets are in stage coords (ground = 0, x from the root); bring them into the shifted, leaned, bobbed body frame
    const L = rad(P.lean || 0), co = Math.cos(L), si = Math.sin(L);
    const local = ([fx, fy]) => { const x = fx - xShift, y = fy + LEG.ankleY - bob - hip[1]; return [hip[0] + x * co + y * si, hip[1] - x * si + y * co]; };
    const lf = ikLeg(c, [hip[0] - 8, hip[1]], local(P.feet[0]), P.toe[0] + (P.lean || 0), false), ln = ikLeg(c, [hip[0] + 8, hip[1]], local(P.feet[1]), P.toe[1] + (P.lean || 0), true);
    g += lf.svg + ln.svg; ankles = [lf.ankle, ln.ankle];
  }
  // robe / armor torso
  const w = c.build === 'broad' ? 1.22 : c.build === 'slim' ? 0.92 : 1;
  const floorY = -bob - 6;   // the stage floor in the body frame (lean ignored: hems are short)
  const hem = Math.min(P.hem ?? (P.seated ? -120 : (c.hem ?? -110)), knees && Math.abs(P.lean || 0) <= 60 && !P.air ? floorY : Infinity);
  const hs = sec.hem || 0;   // secondary motion: the hem trails the hips
  const lapA = knees ? knees[1][0] : 0;   // near thigh forward → robe drapes over it
  const torso = `M ${-34 * w},-490 L ${38 * w},-490 Q ${52 * w},-470 ${50 * w},-420 L ${46 * w},-330 L ${(90 * w + hs).toFixed(2)},${hem} L ${(-86 * w + hs).toFixed(2)},${hem} L ${-44 * w},-330 L ${-48 * w},-420 Q ${-50 * w},-470 ${-34 * w},-490 Z`;
  g += panel(torso, c.robe, c.pattern);
  if (c.armor) g += panel(`M ${-44 * w},-470 L ${48 * w},-470 L ${56 * w},-280 L ${-54 * w},-280 Z`, c.armor, 'scales');
  if (c.cloak) g += panel(`M ${-44 * w},-488 C ${-110 * w},-400 ${-130 * w},-200 ${-120 * w},${hem + 30} L ${-70 * w},${hem} L ${-62 * w},-330 Z`, c.cloak, 'clouds');
  g += `<path d="M -6,-488 L ${40 * w},-330" stroke="${INK}" stroke-width="4"/><path d="M -2,-488 L ${44 * w},-332" stroke="${c.trim || GOLD}" stroke-width="3" opacity=".8"/>`; // crossed lapel
  if (c.sash) g += panel(`M ${-46 * w},-344 L ${48 * w},-344 L ${50 * w},-314 L ${-50 * w},-314 Z`, c.sash, null, { line: 3 }) + panel(`M ${10 * w},-316 L ${26 * w},-316 L ${30 * w},-220 L ${8 * w},-230 Z`, c.sash, null, { line: 3 });
  g += band(-84 * w + hs * 0.85, hem - 44, 88 * w + hs * 0.85, hem - 44, 36, c.trim || GOLD, 'fret');
  if (!c.armor) g += medallion(6 * w, -400, 30, shadeHex(c.robe, 0.82), c.medallion || 'ruyi');
  else g += medallion(2 * w, -390, 26, c.trim || GOLD, 'coins');
  g += `<path d="M ${-20 * w},-310 L ${(-34 * w + hs * 0.8).toFixed(2)},${hem - 44}" stroke="${INK}" stroke-width="2.5" opacity=".7"/>`;
  if (knees && lapA > 35) {   // the skirt follows the near thigh: a panel from the waist along the thigh to the knee
    const kp = legPoints([hip[0] + 8, hip[1]], knees[1][0], knees[1][1]).knee, ux = Math.sin(rad(lapA)), uy = Math.cos(rad(lapA)), nx = uy, ny = -ux;
    const a1 = [-44 * w, -300], a2 = [kp[0] + ux * 26 + nx * 34, kp[1] + uy * 26 + ny * 34], a3 = [kp[0] + ux * 26 - nx * 40, kp[1] + uy * 26 - ny * 40], a4 = [-50 * w, Math.min(-212, floorY)];
    const f = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
    g += panel(`M ${f(a1)} L ${f(a2)} L ${f(a3)} L ${f(a4)} Z`, c.robe, c.pattern) + band(a2[0] - 4, a2[1], a3[0] - 4, a3[1], 16, c.trim || GOLD, 'zigzag');
  }
  if (P.lap) g += panel(`M ${-40 * w},-272 L ${118},-266 C ${130},-250 ${128},-232 ${116},-226 L ${-40 * w},-228 Z`, c.robe, c.pattern, { line: 3 }) + band(100, -274, 104, -222, 14, c.trim || GOLD, 'zigzag');   // robe draped over the lap (perched)
  if (P.seated) g += panel(`M ${-70 * w},${hem} L ${110 * w},${hem} L ${110 * w},${hem + 40} L ${-70 * w},${hem + 40} Z`, c.robe, c.pattern) + leg(c, [70, hem + 20], -90, true);
  g += rivet(0, -250, 6);
  // head
  g += `<g transform="translate(${neck[0]},${neck[1]}) rotate(${P.head}) scale(1.22)">${head(c, sec)}</g>` + rivet(0, -500, 5);
  // near arm and held weapon
  const wpn = hold ? weapon(hold, nearArm.hand, holdAng + (hold === 'cup' ? 0 : sec.weapon || 0)) : '';
  if (hold && c.weaponBehind) g = wpn + g;
  g += nearArm.svg;
  if (hold && !c.weaponBehind) g += wpn;
  // rods
  let r = '';
  if (rods) {
    r += ROD(neck[0] + 4, neck[1] + 10, neck[0] - 40, 900);
    r += ROD(nearArm.hand[0], nearArm.hand[1], nearArm.hand[0] + 60, 900);
    r += ROD(farArm.hand[0], farArm.hand[1], farArm.hand[0] - 30, 900);
  }
  const body = `<g transform="translate(${xShift.toFixed(2)},${bob}) rotate(${P.lean || 0},0,-250)">${g}</g>`;
  if (o.out) {
    const L = rad(P.lean || 0), co = Math.cos(L), si = Math.sin(L), fx = (flip ? -1 : 1) * s * H, fy = s * H;
    const W = ([px, py]) => { const dx = px, dy = py + 250; return [x + fx * (dx * co - dy * si + xShift), y + fy * (dx * si + dy * co - 250 + bob)]; };
    // face: centre and radius of the carved face panel (head frame scale 1.22, turned by P.head) for the
    // occlusion and recognisability gates; weapon: grip (= hand), tip and butt for the attachment gate
    const hr = (p) => { const a = rad(P.head || 0), q = [p[0] * 1.22, p[1] * 1.22]; return [neck[0] + q[0] * Math.cos(a) - q[1] * Math.sin(a), neck[1] + q[0] * Math.sin(a) + q[1] * Math.cos(a)]; };
    const wp = (p) => { const a = rad(holdAng), q = [p[0] * 0.85, p[1] * 0.85]; return [nearArm.hand[0] + q[0] * Math.cos(a) - q[1] * Math.sin(a), nearArm.hand[1] + q[0] * Math.sin(a) + q[1] * Math.cos(a)]; };
    const reach = WEAPON_REACH[hold];
    Object.assign(o.out, { ankles: ankles ? ankles.map(W) : null, pose: P, nearHand: W(nearArm.hand), farHand: W(farArm.hand), neck: W(neck), hip: W(hip), face: { c: W(hr([3, -59])), r: 52 * 1.22 * s * H }, scale: s * H,
      weapon: hold && reach ? { kind: hold, grip: W(nearArm.hand), tip: W(wp([0, reach[0]])), butt: W(wp([0, reach[1]])) } : null });
  }
  const sh = shadow ? `<g transform="translate(9,6)" opacity=".2" filter="url(#blur6)"><g style="filter:brightness(0)">${body}</g></g>` : '';
  const dimmer = dim ? `<g opacity="${dim}">${body}</g>` : '';
  const sx = (flip ? -1 : 1) * s * H;
  return `<g transform="translate(${x},${y}) scale(${sx},${s * H})">${r}${sh}${body}${dimmer}</g>`;
}

// ---------------- cast (puppet-bible.md) ----------------
export const CAST = {
  liuBei: { name: 'Liu Bei', zh: '刘备', role: 'the humble heir', hollow: true, face: '#EFD9B4', eye: 'gentle', beard: 'thin', hat: 'scholar', robe: '#E8DCC0', pattern: 'clouds', sash: '#6F8A5A', trim: '#6F8A5A', sleeve: 'wide', armLen: 1.22, trousers: '#5A4630', weapon: 'swords', weaponAng: 0 },
  guanYu: { name: 'Guan Yu', zh: '关羽', role: 'the loyal one', face: '#A3261C', paint: 'redline', eye: 'phoenix', beard: 'flowing', hat: 'scarf', hatColor: '#2F6B3E', robe: '#2F6B3E', pattern: 'clouds', armor: '#6B5A3A', trim: GOLD, sleeve: 'wide', trousers: '#3A3020', height: 1.08, weapon: 'glaive', weaponAng: -4 },
  zhangFei: { name: 'Zhang Fei', zh: '张飞', role: 'the fierce one', face: '#F1E6D2', paint: 'fierce', eye: 'round', beard: 'whiskers', mouth: 'shout', hat: 'band', hatColor: '#3A2A1A', robe: '#2A2420', pattern: 'scales', armor: '#3A302A', trim: '#B3261E', build: 'broad', sleeve: 'tight', cuff: '#B3261E', trousers: '#1E1A16', weapon: 'serpent', weaponAng: 6 },
  zhangJue: { name: 'Zhang Jue', zh: '张角', role: 'the Yellow Turban prophet', face: '#D8C29A', paint: 'gaunt', eye: 'sharp', beard: 'thin', beardColor: '#8A8478', hat: 'yellow', hatColor: '#D9A520', robe: '#D9A520', pattern: 'talisman', trim: INK, sleeve: 'wide', build: 'slim', trousers: '#5A4630', weapon: 'staff' },
  emperorLing: { name: 'Emperor Ling', zh: '汉灵帝', role: 'the Son of Heaven', face: '#D9B34A', eye: 'gentle', beard: 'goatee', hat: 'crown', hatColor: GOLD, robe: '#2A2420', pattern: 'dragon', trim: GOLD, sash: GOLD, sleeve: 'wide', trousers: '#2A2420' },
  zhangRang: { name: 'Zhang Rang', zh: '张让', role: 'the chief eunuch', face: '#F4EEE2', paint: 'cunning', eye: 'sharp', mouth: 'smile', hat: 'court', hatColor: '#5B2B4A', robe: '#5B2B4A', pattern: 'lattice', trim: GOLD, sleeve: 'long', trousers: '#2E1A26', build: 'slim' },
  caoCao: { name: 'Cao Cao', zh: '曹操', role: 'the ambitious officer', face: '#F4EEE2', paint: 'cunning', eye: 'sharp', beard: 'goatee', hat: 'helmet', hatColor: '#B3261E', robe: '#2A2420', armor: '#3A302A', cloak: '#8C1F1F', pattern: 'scales', trim: '#B3261E', sleeve: 'tight', trousers: '#1E1A16', weapon: 'swords', weaponAng: 4 },
  luZhi: { name: 'Lu Zhi', zh: '卢植', role: "Liu Bei's teacher", hollow: true, face: '#E6CFA6', eye: 'gentle', beard: 'white', beardColor: '#F2EEE6', hat: 'official', robe: '#2F3E5C', pattern: 'clouds', sash: '#8A7A50', trim: GOLD, sleeve: 'wide', trousers: '#2A2A2A', weapon: 'tablet' },
};
export const EXTRAS = {
  peasant: (i = 0) => ({ face: '#E2C79A', eye: i % 2 ? 'gentle' : 'almond', beard: i % 3 === 0 ? 'thin' : '', hat: 'topknot', hatColor: '#7A5A30', robe: ['#B59863', '#A88A5A', '#C2A676'][i % 3], pattern: 'dots', trim: '#7A5A30', sleeve: 'tight', trousers: '#6A5030', build: 'slim' }),
  turban: (i = 0) => ({ face: '#E2C79A', eye: 'sharp', beard: i % 2 ? 'thin' : '', hat: 'yellow', hatColor: '#D9A520', robe: ['#8A6A3A', '#7A5A30'][i % 2], pattern: 'dots', trim: '#D9A520', sleeve: 'tight', trousers: '#4A3A24', weapon: 'serpent' }),
  soldier: (i = 0) => ({ face: '#E2C79A', eye: 'almond', beard: i % 2 ? 'goatee' : '', hat: 'helmet', hatColor: '#7A2E1E', robe: '#7A2E1E', armor: '#5A2418', pattern: 'scales', trim: GOLD, sleeve: 'tight', trousers: '#3A1A12', weapon: 'serpent' }),
  official: (i = 0) => ({ face: '#E6CFA6', eye: 'gentle', beard: ['goatee', 'thin', 'long'][i % 3], hat: 'official', robe: ['#2F3E5C', '#5B2B4A', '#3E4A2E'][i % 3], pattern: 'lattice', sleeve: 'wide', trousers: '#2A2A2A', weapon: 'tablet' }),
};

// ---------------- stage ----------------
// Static stage (no camera). For tracking shots with parallax use world.mjs backdrop()/frame().
// Depth: far hills light and soft, mid hills moderate, near bank dark with a sharp ink edge; the
// parchment is never lit flat; t > 0 lets the lamp breathe (±5%).
const mixHex = (a, b, t) => '#' + [1, 3, 5].map((i) => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * t).toString(16).padStart(2, '0'); }).join('');
export const lampFlicker = (t) => 1 + 0.025 * Math.sin(2 * Math.PI * 0.53 * t) + 0.015 * Math.sin(2 * Math.PI * 1.7 * t + 1.3) + 0.008 * Math.sin(2 * Math.PI * 4.9 * t + 0.4);
export function stage(mood = 'amber', { strip = 900, hills = true, lampX = 900, lampY = 300, grainOn = true, t = 0 } = {}) {
  const m = MOODS[mood], fl = lampFlicker(t);
  const g = id('lamp'), pv = id('parch');
  const e = [1, 3, 5].map((i) => parseInt(m.edge.slice(i, i + 2), 16) / 255);
  let s = `<defs><radialGradient id="${g}" cx="${lampX}" cy="${lampY}" r="${(1300 * fl).toFixed(1)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${m.hot}"/><stop offset=".45" stop-color="${m.mid}"/><stop offset="1" stop-color="${m.edge}"/></radialGradient>` +
    `<filter id="${pv}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0016 .0024" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 ${e[0]}  0 0 0 0 ${e[1]}  0 0 0 0 ${e[2]}  0 0 0 .55 -.18"/></filter></defs>`;
  s += `<rect x="-400" y="-400" width="2720" height="1880" fill="url(#${g})"/><rect x="-400" y="-400" width="2720" height="1880" filter="url(#${pv})" opacity=".55"/>`;
  if (hills) {
    const ridge = (y, amp, ph) => {
      let d = `M -400,${y}`;
      for (let x = -400; x <= 2320; x += 80) d += ` L ${x},${(y - amp * (0.5 + 0.5 * Math.sin(x / 210 + ph)) - amp * 0.4 * Math.sin(x / 97 + ph * 2)).toFixed(1)}`;
      return d + ` L 2320,${strip} L -400,${strip} Z`;
    };
    s += `<path d="${ridge(strip - 420, 220, 0.3)}" fill="${mixHex(m.hills, m.hot, 0.45)}" opacity=".5" filter="url(#blur2)"/>`;
    s += `<path d="${ridge(strip - 300, 160, 1.7)}" fill="${mixHex(m.hills, m.mid, 0.2)}" opacity=".7"/>`;
    s += `<path d="${ridge(strip - 170, 90, 3.1)}" fill="${shadeHex(m.hills, 0.8)}" opacity=".85"/><path d="${ridge(strip - 170, 90, 3.1)}" fill="none" stroke="${INK}" stroke-width="2.5" opacity=".35"/>`;
  }
  s += `<rect x="-400" y="${strip}" width="2720" height="34" fill="${m.strip}" stroke="${INK}" stroke-width="3"/><rect x="-400" y="${strip + 5}" width="2720" height="24" fill="url(#p-fret)" opacity=".55"/>`;
  s += `<rect x="-400" y="${strip + 34}" width="2720" height="800" fill="${m.under}"/>`;
  return s;
}
export function screenFX(mood = 'amber') {
  const m = MOODS[mood];
  const v = id('vig');
  return `<rect width="1920" height="1080" filter="url(#grain)" opacity=".9"/>` +
    `<defs><radialGradient id="${v}" cx="50%" cy="45%" r="75%"><stop offset=".6" stop-color="${m.under}" stop-opacity="0"/><stop offset="1" stop-color="${m.under}" stop-opacity=".55"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#${v})"/>`;
}

// ---------------- props & graphics ----------------
export function altar(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})">` + panel('M -160,-130 L 160,-130 L 150,-110 L -150,-110 Z', '#5A3A20', 'fret') + panel('M -140,-110 L -126,-110 L -126,0 L -140,0 Z M 126,-110 L 140,-110 L 140,0 L 126,0 Z', '#5A3A20', null) +
    panel('M -40,-130 L 40,-130 L 30,-190 L -30,-190 Z', '#8A6A3A', 'dragon') + [-14, 0, 14].map((dx) => `<line x1="${dx}" y1="-190" x2="${dx}" y2="-260" stroke="${INK}" stroke-width="3"/><circle cx="${dx}" cy="-262" r="3" fill="#FF9A3D"/>`).join('') +
    `<path d="M 0,-262 C -20,-320 30,-360 0,-430 C 30,-380 -10,-330 20,-270" fill="none" stroke="#FFF8E6" stroke-width="3" opacity=".5"/></g>`;
}
export function throne(x, y, s = 1) {
  let t = '';
  for (let i = 0; i < 5; i++) t += panel(`M ${-260 + i * 34},${-i * 36} L ${260 - i * 34},${-i * 36} L ${260 - i * 34},${-i * 36 - 36} L ${-260 + i * 34},${-i * 36 - 36} Z`, '#5A3A20', i % 2 ? 'fret' : null, { line: 3 });
  t += panel('M -150,-180 L 150,-180 L 150,-560 L -150,-560 Z', '#7A5A30', 'lattice');
  t += panel('M -200,-560 L 200,-560 L 170,-610 L -170,-610 Z', '#5A3A20', 'dragon');
  return `<g transform="translate(${x},${y}) scale(${s})">${t}</g>`;
}
export function pillar(x, y, h = 760) {
  let p = panel(`M -22,0 L 22,0 L 22,${-h} L -22,${-h} Z`, '#3A2414', null);
  for (let i = 1; i < h / 60; i++) p += `<circle cx="${x * 0}" cy="${-i * 60}" r="7" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>`;
  return `<g transform="translate(${x},${y})">${p}</g>`;
}
export function banner(x, y, color, glyph, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})"><line x1="0" y1="0" x2="0" y2="-520" stroke="${INK}" stroke-width="8"/>` + panel('M 4,-510 L 120,-510 L 120,-300 L 62,-330 L 4,-300 Z', color, 'talisman') +
    `<text x="62" y="-400" text-anchor="middle" font-family="'Noto Serif SC', serif" font-weight="700" font-size="64" fill="${INK}">${glyph}</text></g>`;
}
export function campfire(x, y, T = 0, s = 1) {
  const f = 1 + 0.08 * Math.sin(T * 13);
  return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="-60" rx="160" ry="120" fill="#FFB347" opacity=".35" filter="url(#blur14)"/>` +
    `<path d="M -60,0 L 60,-20 M -60,-20 L 60,0" stroke="${INK}" stroke-width="16"/><g transform="scale(1,${f})">` +
    panel('M -50,-10 C -60,-80 -20,-110 -10,-170 C 10,-120 30,-140 30,-190 C 60,-120 70,-60 50,-10 Z', '#FF9A3D', null, { line: 3 }) +
    panel('M -20,-10 C -26,-60 0,-80 6,-120 C 20,-80 34,-60 20,-10 Z', '#FFD27A', null, { line: 2 }) + `</g></g>`;
}
// Captions follow skills/three-kingdoms-shadow/references/caption-design.md (Imperial Chronicle):
// ivory text on ~90% wood, ≥44 px, ≤2 lines of ≤52 chars, seal in its own column, ≥60 px from the
// bottom edge. `op` (0–1) drives the 120–200 ms fade; `bottom` lifts it clear of feet or a hitch.
export const CAPTION_IVORY = '#F3E4C5';
// Default: no narration captions on the scene. Turn on per render with TEXT.captions = true
// (render.mjs / animate.mjs: --captions) or per call with { force: true }.
export const TEXT = { captions: false };
export function wrapCaption(text, max = 52) {
  if (text.length <= max) return [text];
  const words = text.split(' ');
  let best = null;
  for (let k = 1; k < words.length; k++) {
    const a = words.slice(0, k).join(' '), b = words.slice(k).join(' ');
    if (a.length > max || b.length > max) continue;
    const d = Math.abs(a.length - b.length);
    if (!best || d < best.d) best = { d, l: [a, b] };
  }
  if (!best) throw new Error(`caption too long for 2 lines of ${max}: "${text}"`);
  return best.l;
}
export function caption(text, mood = 'amber', { op = 1, bottom = 60, size = 46, W = 1920, H = 1080, force = false } = {}) {
  if (!TEXT.captions && !force) return '';
  const lines = wrapCaption(text), lh = Math.round(size * 1.22), pad = 20, seal = 44, gap = 22;
  const tw = Math.max(...lines.map((l) => l.length)) * size * 0.43;
  const w = Math.min(W - 120, pad + seal + gap + tw + pad + 10), h = pad * 2 + lh * lines.length - (lh - size) + 6;
  const x = (W - w) / 2, y = H - bottom - h;
  const tx = pad + seal + gap;
  return `<g transform="translate(${x},${y})" opacity="${op}"><rect width="${w}" height="${h}" rx="6" fill="#2B1A0E" fill-opacity=".9" stroke="${GOLD}" stroke-width="2"/><rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="4" fill="none" stroke="${GOLD}" stroke-width="1" opacity=".5"/>` +
    `<rect x="${pad}" y="${(h - seal) / 2}" width="${seal}" height="${seal}" rx="5" fill="${GOLD}" opacity=".9"/><text x="${pad + seal / 2}" y="${h / 2 + 11}" text-anchor="middle" font-family="'Noto Serif SC', serif" font-weight="700" font-size="32" fill="#2B1A0E">说</text>` +
    lines.map((l, k) => `<text x="${tx}" y="${pad + size * 0.86 + 3 + k * lh}" font-family="'Cormorant Garamond', serif" font-weight="600" font-size="${size}" fill="${CAPTION_IVORY}">${l}</text>`).join('') + `</g>`;
}
export function nameCard(c, x, y, s = 1) {
  const zh = c.zh;
  const sw = 26 + zh.length * 58;
  return `<g transform="translate(${x},${y}) scale(${s})"><rect width="${sw}" height="96" rx="8" fill="${SEAL}" stroke="#7A1610" stroke-width="4"/><rect x="7" y="7" width="${sw - 14}" height="82" rx="5" fill="none" stroke="#F7E7B0" stroke-width="2.5"/>` +
    `<text x="${sw / 2}" y="70" text-anchor="middle" font-family="'Noto Serif SC', serif" font-weight="700" font-size="56" fill="#FFF3DC">${zh}</text>` +
    `<text x="${sw + 22}" y="46" font-family="'Cormorant Garamond', serif" font-weight="700" font-size="54" fill="#FFF3DC" stroke="#2B1A0E" stroke-width="6" paint-order="stroke">${c.name}</text>` +
    `<text x="${sw + 24}" y="88" font-family="'Cormorant Garamond', serif" font-style="italic" font-weight="600" font-size="36" fill="#F7E7B0" stroke="#2B1A0E" stroke-width="5" paint-order="stroke">${c.role}</text></g>`;
}
export function actCard(act, title) {
  return `<g transform="translate(80,820)"><rect width="${Math.max(420, title.length * 30 + 60)}" height="130" rx="6" fill="#2B1A0E" fill-opacity=".92" stroke="${GOLD}" stroke-width="3"/>` +
    `<text x="30" y="46" font-family="'Cormorant Garamond', serif" font-style="italic" font-weight="600" font-size="34" fill="${GOLD}">${act}</text>` +
    `<text x="30" y="104" font-family="'Cormorant Garamond', serif" font-weight="700" font-size="58" fill="#F7E7B0">${title}</text></g>`;
}
// petals(): moved to world.mjs (unsynchronized speeds, drift, flutter, wind).

export function svg(body, mood = 'amber', cam = null, over = '') {
  if (cam) { const { z = 1, cx = 960, cy = 540, dx = 0, dy = 0 } = cam; body = `<g transform="translate(${cx + dx},${cy + dy}) scale(${z}) translate(${-cx},${-cy})">${body}</g>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">${defs(MOODS[mood])}${body}${screenFX(mood)}${over}</svg>`;
}
