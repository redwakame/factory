import { fnv1a, mulberry32 } from '../color/color-math.js';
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

const READINGS = {
  overall: [
    { zh: '今天的驚喜躲在轉角。換條路走走，替我看看巷口有沒有貓。', en: 'Take the scenic route today. Look for a surprise around the corner, or a cat.' },
    { zh: '我用尾巴替你圈了一小段空檔，留給最想做的那件事吧。', en: 'I’ve curled my tail around a little free time for you. Spend it on what you love.' },
    { zh: '有件小事會讓你笑出聲。記得把故事帶回來說給我聽。', en: 'Something small will make you laugh. Bring the story back to me.' },
    { zh: '今天的好運有點怕生。安靜坐一會兒，等牠自己跳上膝蓋。', en: 'Luck is shy today. Sit still for a moment and let it hop into your lap.' },
    { zh: '翻翻舊相簿吧。也許有張照片會讓你想跟老朋友打聲招呼。', en: 'An old photo might remind you of someone you’d love to hear from.' },
    { zh: '你的好奇心今天特別靈。那扇常經過的小店門，推開看看吧。', en: 'Trust your whiskers today. Peek inside that little shop you always pass.' }
  ],
  love: [
    { zh: '那句「看到這個就想到你」，今天比一整束花還甜。', en: '“This made me think of you” beats a whole bouquet today.' },
    { zh: '今天的心動藏在細節裡。有人記得你喝幾分糖嗎？', en: 'Look for love in the little things, like someone remembering your tea order.' },
    { zh: '想約對方散步嗎？傍晚那朵像貓的雲，正好拿來當開場白。', en: 'Fancy a walk together? That cloud shaped like a kitten is a fine icebreaker.' },
    { zh: '貓咪用慢慢眨眼說喜歡。你呢？今天換你選個小暗號。', en: 'A slow blink is how I say “I like you.” What’s your secret signal?' },
    { zh: '今天適合兩人分一副耳機。讓你最近單曲循環的歌先開口。', en: 'Share your earbuds today. Let the song you’ve had on repeat do the talking.' },
    { zh: '你的溫柔也要分自己一份。回家路上，挑一朵你最喜歡的花吧。', en: 'Save a little tenderness for yourself. Pick out a flower you love on the way home.' }
  ],
  work: [
    { zh: '今天的靈感愛鑽紙箱。把最棘手的問題畫在一張小紙條上試試。', en: 'Ideas love tiny boxes today. Try sketching the hard part on a sticky note.' },
    { zh: '我先替你壓住其他分頁。挑一件快做完的小事，漂亮收尾吧。', en: 'I’ll sit on your other tabs. Give one nearly finished task a lovely ending.' },
    { zh: '卡住了嗎？假裝我是新同事。講到第三句，你可能就懂了。', en: 'Pretend I’m the new hire. Explain the snag to me and listen for the answer.' },
    { zh: '有個點子正從桌角探頭。先寫下來，晚點再決定要不要追。', en: 'An idea is peeking over your desk. Jot it down and decide later if it’s worth chasing.' },
    { zh: '今天適合把半成品拿給夥伴看。另一雙眼睛會看見不同的路。', en: 'Show someone your rough draft today. Fresh eyes can spot a path you missed.' },
    { zh: '下班前留張紙條給明天的自己，寫上最容易開始的第一步。', en: 'Before you sign off, leave tomorrow’s you a note with one easy first step.' }
  ],
  wealth: [
    { zh: '今天有尋寶運。翻翻換季外套的口袋，我猜裡面有驚喜。', en: 'It’s a treasure hunt kind of day. Check the pockets of last season’s coat.' },
    { zh: '購物車裡那件東西，讓它睡一晚。明早再看看還心不心動。', en: 'Let that item in your cart take a catnap. See if you still love it tomorrow.' },
    { zh: '今天的寶藏藏在抽屜深處。那張禮券還記得你喔。', en: 'Deep in a drawer, a forgotten gift card might still have your name on it.' },
    { zh: '今天適合整理訂閱清單。找找看，哪個服務比我還常打盹？', en: 'Check your subscriptions. Is there one that gets even less exercise than I do?' },
    { zh: '冰箱裡有兩樣食材很想認識彼此。今晚就讓它們湊成一道菜吧。', en: 'Two leftovers in your fridge could make a fine pair. Introduce them over dinner.' },
    { zh: '今天的好運不用花錢。去圖書館晃晃，帶一個新故事回家。', en: 'Today’s lucky find is free. Wander into a library and bring home a story.' }
  ],
  health: [
    { zh: '我剛伸了個長長的懶腰。換你了，看看肩膀能放多鬆。', en: 'I just had a glorious stretch. Your turn. Let those shoulders drop.' },
    { zh: '今天的眼睛想放個小假。陪我數數窗外有幾種綠。', en: 'Give your eyes a little holiday. Count the shades of green outside with me.' },
    { zh: '你的水杯在等你碰杯呢。來，為今天完成的小事乾杯！', en: 'Your water glass is waiting for a toast. Here’s to today’s tiny victories!' },
    { zh: '我把呼嚕聲調小了。留一首歌的時間，什麼都不用趕。', en: 'I’ve turned my purr down low. For the length of one song, there’s no rush.' },
    { zh: '今天適合曬曬暖陽。窗邊的位置我只占一半，另一半留給你。', en: 'I’ve saved you half the sunny spot by the window. Come sit with me.' },
    { zh: '晚一點，讓手機先睡。枕頭旁邊留個位置給好夢。', en: 'Tuck your phone in early tonight. Leave a little room by your pillow for dreams.' }
  ]
};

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

export function fortune(date, sign, position) {
  const role = layout(date, sign)[position];
  const key = `${date}|${sign}|${role}`;
  const color = COLORS[fnv1a('fortune-cat|color|' + key) % COLORS.length];
  const text = READINGS[role][fnv1a('fortune-cat|text|' + key) % READINGS[role].length];
  return { role, color, text };
}

const CAT_URL = 'https://redwakame.github.io/factory/cat/';

export function shareText(date, sign, position, lang, invite = 'draw') {
  const { role, color } = fortune(date, sign, position);
  const zh = lang === 'zh';
  const closing = zh
    ? '感謝試玩！更多遊戲：https://play.muse-ai.cv/ ｜意見交流歡迎在 X 標記 @adarobot666'
    : 'Thanks for playing! More games: https://play.muse-ai.cv/ · Feedback & chat on X: @adarobot666';
  if (invite === 'color') {
    // Friends only need the target swatch. Keep the reading details on this device.
    const link = new URL('../color/', CAT_URL);
    link.searchParams.set('mode', 'lucky');
    link.searchParams.set('hex', color.hex.slice(1));
    return [
      zh ? `🐱 占卜小貓給我的幸運色是${color.zh}！` : `🐱 Fortune Cat picked ${color.en} for me!`,
      zh ? '🎨 給你五次機會，來《拾色帖》調出我的幸運色！' : '🎨 Can you match my lucky color in five tries on Hue Note?',
      link.href, closing
    ].join('\n');
  }
  return [
    zh ? `🐱 占卜小貓｜${SIGNS[sign].zh}・${ROLES[role].zh}` : `🐱 Fortune Cat | ${SIGNS[sign].en} · ${ROLES[role].en}`,
    (zh ? '🔮 今日幸運色：' : '🔮 Lucky color today: ') + color[lang] + ' ' + color.hex,
    zh ? '小貓也幫你留了一張牌，換你抽抽看！' : 'Fortune Cat saved a card for you, too. Draw yours!',
    CAT_URL, closing
  ].join('\n');
}

export function luckyLink(date, sign, position) {
  const { role, color } = fortune(date, sign, position);
  const params = new URLSearchParams({ mode: 'lucky', hex: color.hex.slice(1), sign, role, d: date });
  return '../color/?' + params.toString();
}
