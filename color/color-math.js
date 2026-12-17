// The seed contains only ASCII, so each character represents one FNV-1a byte.
export function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (const char of text) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  }
  return hash;
}

export function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

// Pass the Taipei calendar date (YYYY-MM-DD), independent of the device zone.
export function targetHex(dateString) {
  return seededHex('daily-color|' + dateString);
}

export function seededHex(seedString) {
  const random = mulberry32(fnv1a(seedString));
  let h, s, l;
  for (let attempt = 0; attempt < 50; attempt++) {
    h = Math.floor(random() * 360);
    s = 45 + Math.floor(random() * 41);
    l = 38 + Math.floor(random() * 31);
    if (h >= 50 && h <= 70 && l > 60) continue;
    if (h >= 75 && h <= 160 && s > 78) continue;
    break;
  }
  return hslToHex(h, s, l);
}

// CSS HSL, with hue in degrees and saturation/lightness in percent.
export function hslToHex(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const lightness = l / 100;
  const amplitude = (s / 100) * Math.min(lightness, 1 - lightness);
  function channel(offset) {
    const k = (offset + hue / 30) % 12;
    const value = lightness - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * value).toString(16).padStart(2, '0');
  }
  return ('#' + channel(0) + channel(8) + channel(4)).toUpperCase();
}

function linearChannel(byte) {
  const c = byte / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function labCurve(t) {
  const d = 6 / 29;
  return t > d ** 3 ? Math.cbrt(t) : t / (3 * d ** 2) + 4 / 29;
}

export function hexToLab(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new TypeError('Expected #RRGGBB');
  const [r, g, b] = [1, 3, 5].map(i => linearChannel(parseInt(hex.slice(i, i + 2), 16)));
  // Linear sRGB -> XYZ, normalized by the D65 reference white, then CIELAB.
  const x = labCurve((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047);
  const y = labCurve(0.2126729 * r + 0.7151522 * g + 0.0721750 * b);
  const z = labCurve((0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

const rad = Math.PI / 180;
const chromaFactor = c => Math.sqrt(c ** 7 / (c ** 7 + 25 ** 7));

function hueAngle(a, b) {
  if (a === 0 && b === 0) return 0;
  const angle = Math.atan2(b, a) / rad;
  return angle < 0 ? angle + 360 : angle;
}

// CIEDE2000 with kL = kC = kH = 1. Hue angles are in degrees.
export function deltaE00([l1, a1, b1], [l2, a2, b2]) {
  const cMean = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
  const g = (1 - chromaFactor(cMean)) / 2;
  const a1p = (1 + g) * a1;
  const a2p = (1 + g) * a2;
  const c1p = Math.hypot(a1p, b1);
  const c2p = Math.hypot(a2p, b2);
  const h1p = hueAngle(a1p, b1);
  const h2p = hueAngle(a2p, b2);

  // Take the shorter arc. An achromatic sample contributes no hue difference.
  let hueDelta = h2p - h1p;
  let hueMean = (h1p + h2p) / 2;
  if (c1p * c2p === 0) {
    hueDelta = 0;
    hueMean = h1p + h2p;
  } else if (Math.abs(hueDelta) > 180 + 1e-12) {
    hueDelta += hueDelta > 0 ? -360 : 360;
    hueMean += hueMean < 180 ? 180 : -180;
  }

  const l = (l1 + l2) / 2;
  const c = (c1p + c2p) / 2;
  const t = 1 - 0.17 * Math.cos((hueMean - 30) * rad)
              + 0.24 * Math.cos(2 * hueMean * rad)
              + 0.32 * Math.cos((3 * hueMean + 6) * rad)
              - 0.20 * Math.cos((4 * hueMean - 63) * rad);
  const sL = 1 + 0.015 * (l - 50) ** 2 / Math.sqrt(20 + (l - 50) ** 2);
  const sC = 1 + 0.045 * c;
  const sH = 1 + 0.015 * c * t;
  const theta = 30 * Math.exp(-(((hueMean - 275) / 25) ** 2));
  const rT = -2 * chromaFactor(c) * Math.sin(2 * theta * rad);

  const dL = (l2 - l1) / sL;
  const dC = (c2p - c1p) / sC;
  const dH = 2 * Math.sqrt(c1p * c2p) * Math.sin(hueDelta * rad / 2) / sH;
  return Math.sqrt(dL ** 2 + dC ** 2 + dH ** 2 + rT * dC * dH);
}

export function matchPercent(hex1, hex2) {
  const difference = deltaE00(hexToLab(hex1), hexToLab(hex2));
  return Math.round(Math.max(0, 100 * (1 - difference / 50)));
}

// Each direction describes the guess relative to the target.
export function directionHints(guessHex, targetHex) {
  const guess = hexToLab(guessHex);
  const target = hexToLab(targetHex);
  const axes = [['light', 'dark'], ['red', 'green'], ['yellow', 'blue']];
  return axes.map(([positive, negative], i) => {
    const delta = guess[i] - target[i];
    return delta > 2 ? positive : delta < -2 ? negative : 'balanced';
  });
}
