import { OUTLOOKS } from './outlooks.js';
import { SIGN_NOTES } from './signs.js';
import { meanings } from './colors.js';
import { READINGS } from './readings.js';
import { SIGNS, ROLES } from './labels.js';

export { SIGNS, ROLES };

export const COLORS = [
  { zh: '櫻花粉',   en: 'Cherry Blossom', hex: '#F7B6C8' },
  { zh: '蜜桃橘',   en: 'Peach',          hex: '#F8B48A' },
  { zh: '珊瑚紅',   en: 'Coral',          hex: '#F27A6B' },
  { zh: '琥珀金',   en: 'Amber',          hex: '#E0A93B' },
  { zh: '檸檬黃',   en: 'Lemon',          hex: '#F2DC5D' },
  { zh: '抹茶綠',   en: 'Matcha',         hex: '#A8C256' },
  { zh: '薄荷綠',   en: 'Mint',           hex: '#8FD9B6' },
  { zh: '湖水綠',   en: 'Teal',           hex: '#3FB8AF' },
  { zh: '晴空藍',   en: 'Sky Blue',       hex: '#6FB7EA' },
  { zh: '靛藍',     en: 'Indigo',         hex: '#4A5BB5' },
  { zh: '薰衣草紫', en: 'Lavender',       hex: '#B9A3E3' },
  { zh: '紫羅蘭',   en: 'Violet',         hex: '#8C5BD1' },
  { zh: '莓果紫',   en: 'Berry',          hex: '#A8457A' },
  { zh: '玫瑰粉',   en: 'Rose',           hex: '#E58AAE' },
  { zh: '奶茶棕',   en: 'Milk Tea',       hex: '#C8A27A' },
  { zh: '月光銀',   en: 'Moonlight',      hex: '#C9CED6' }
];

// Keep the original deck and swatches stable without loading another game.
// The seed contains only ASCII, so each character represents one FNV-1a byte.
function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (const char of text) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  }
  return hash;
}

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

// Positions run left to right. Always shuffle a fresh copy in the same starting order.
export function layout(date, sign) {
  const random = mulberry32(fnv1a(`fortune-cat|layout|${date}|${sign}`));
  const roles = Object.keys(ROLES);
  for (let i = roles.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [roles[i], roles[j]] = [roles[j], roles[i]];
  }
  return roles;
}

const offsets = { overall: 4, love: 9, work: 2, wealth: 11, health: 7 };

export function fortune(date, sign, position) {
  const role = layout(date, sign)[position];
  const key = `${date}|${sign}|${role}`;
  const color = COLORS[fnv1a('fortune-cat|color|' + key) % COLORS.length];
  // Shift each deck one sign per Taipei day. The situation and caution
  // follow the forecast, so all three parts of the reading tell one story.
  const deck = OUTLOOKS[role];
  const day = Date.parse(date) / 86400000;
  const index = (day + offsets[role] + Object.keys(SIGNS).indexOf(sign)) % deck.length;
  const { scene, ...outlook } = deck.at(index);
  const entry = READINGS[role][scene];
  return { role, color, ...entry, outlook, note: SIGN_NOTES[sign][role], meaning: meanings[color.hex] };
}

const CAT_URL = 'https://redwakame.github.io/factory/cat/';

export function shareText(date, sign, position, lang, invite = 'draw', compact = false) {
  const zh = lang === 'zh';
  const link = CAT_URL + (zh ? '' : '?lang=en');
  const closing = zh ? '更多遊戲 https://play.muse-ai.cv/ ｜追蹤 @adarobot666'
    : 'More games at https://play.muse-ai.cv/ · Follow @adarobot666';
  const lines = [];
  if (invite === 'draw') {
    const { role, color, headline, outlook, caution, meaning } = fortune(date, sign, position);
    lines.push(
      zh ? `🐱 占卜小貓｜${SIGNS[sign].zh}・${ROLES[role].zh}` : `🐱 Fortune Cat | ${SIGNS[sign].en} · ${ROLES[role].en}`,
      headline[lang],
      ...(compact ? [] : [outlook[lang], (zh ? '今日留心｜' : 'Watch for this: ') + caution[lang]]),
      (zh ? '🔮 今日幸運色：' : '🔮 Lucky color: ') + color[lang] + ' ' + color.hex
    );
    if (!compact) lines.push(meaning[lang]);
  }
  lines.push(zh ? '小貓替你留了一張牌，來抽看看今天的運勢！' : 'Fortune Cat saved you a card. Come see what today has in store!',
    link, closing);
  return lines.join('\n');
}
