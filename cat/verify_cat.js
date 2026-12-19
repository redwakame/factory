// Run from the repository root on Node 22.7+ with node cat/verify_cat.js
import assert from 'node:assert/strict';
import { SIGNS, ROLES, COLORS, layout, fortune, shareText, luckyLink } from './fortune.js';
import { fnv1a, seededHex } from '../color/color-math.js';
import { dayAt, parseMode } from '../color/game.js';

const first = '2026-12-18';
const second = '2026-12-19';
const midnight = date => Date.parse(date + 'T00:00:00+08:00');
const order = ['overall', 'love', 'work', 'wealth', 'health'];
assert.deepEqual(Object.keys(ROLES), order);
assert.deepEqual(Object.keys(SIGNS), [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius',
  'capricorn', 'aquarius', 'pisces'
]);

for (const [date, sign, expected] of [
  [first, 'aries', ['wealth', 'love', 'health', 'work', 'overall']],
  [first, 'leo', ['love', 'wealth', 'health', 'work', 'overall']],
  [second, 'aries', ['overall', 'health', 'wealth', 'love', 'work']],
  [second, 'leo', ['wealth', 'health', 'overall', 'work', 'love']]
]) {
  assert.deepEqual(layout(date, sign), expected);
  console.log('PASS layout', date, sign, expected.join(','));
}

assert.deepEqual(COLORS.map(c => c.hex), [
  '#F7B6C8', '#F8B48A', '#F27A6B', '#E0A93B', '#F2DC5D', '#A8C256', '#8FD9B6', '#3FB8AF',
  '#6FB7EA', '#4A5BB5', '#B9A3E3', '#8C5BD1', '#A8457A', '#E58AAE', '#C8A27A', '#C9CED6'
]);
for (const [sign, indices] of [
  ['aries', [11, 2, 15, 15, 0]],
  ['leo', [5, 4, 1, 13, 2]]
]) {
  const cards = layout(first, sign);
  order.forEach((role, i) => {
    const drawn = fortune(first, sign, cards.indexOf(role));
    assert.equal(drawn.role, role);
    assert.deepEqual(drawn.color, COLORS[indices[i]]);
  });
  console.log('PASS color indices', first, sign, indices.join(','));
}

// Each role must reach six distinct readings. Revisiting an index must produce the same pair.
const readings = new Map();
for (const sign of Object.keys(SIGNS)) {
  for (let offset = 0; offset < 31; offset++) {
    const date = new Date(Date.UTC(2026, 11, 18 + offset)).toISOString().slice(0, 10);
    const cards = layout(date, sign);
    assert.deepEqual(new Set(cards), new Set(order));
    cards.forEach((role, position) => {
      const draw = fortune(date, sign, position);
      const suffix = `${date}|${sign}|${role}`;
      const index = fnv1a('fortune-cat|text|' + suffix) % 6;
      const key = role + index;
      assert.equal(draw.role, role);
      assert.deepEqual(draw.color, COLORS[fnv1a('fortune-cat|color|' + suffix) % 16]);
      if (readings.has(key)) assert.deepEqual(draw.text, readings.get(key));
      readings.set(key, draw.text);
    });
  }
}
assert.equal(readings.size, 30);
for (const lang of ['zh', 'en']) {
  const lines = Array.from(readings.values(), t => t[lang].trim());
  assert.ok(lines.every(Boolean));
  assert.equal(new Set(lines).size, 30);
}
console.log('PASS 12 signs, 5 roles, 30 distinct bilingual readings');

const sample = [first, 'aries', 1];
const url = 'https://redwakame.github.io/factory/cat/';
const closeZh = '感謝試玩！更多遊戲：https://play.muse-ai.cv/ ｜意見交流歡迎在 X 標記 @adarobot666';
const closeEn = 'Thanks for playing! More games: https://play.muse-ai.cv/ · Feedback & chat on X: @adarobot666';
assert.equal(shareText(...sample, 'zh'),
  '🐱 占卜小貓｜牡羊座・愛情運\n🔮 今日幸運色：珊瑚紅 #F27A6B\n小貓也幫你留了一張牌，換你抽抽看！\n' + url + '\n' + closeZh);
assert.equal(shareText(...sample, 'en'),
  '🐱 Fortune Cat | Aries · Love\n🔮 Lucky color today: Coral #F27A6B\nFortune Cat saved a card for you, too. Draw yours!\n' + url + '\n' + closeEn);
const coral = 'https://redwakame.github.io/factory/color/?mode=lucky&hex=F27A6B';
assert.equal(shareText(...sample, 'zh', 'color'),
  '🐱 占卜小貓給我的幸運色是珊瑚紅！\n🎨 給你五次機會，來《拾色帖》調出我的幸運色！\n' + coral + '\n' + closeZh);
assert.equal(shareText(...sample, 'en', 'color'),
  '🐱 Fortune Cat picked Coral for me!\n🎨 Can you match my lucky color in five tries on Hue Note?\n' + coral + '\n' + closeEn);

for (const sign of Object.keys(SIGNS)) {
  for (let pos = 0; pos < 5; pos++) {
    const { color } = fortune(first, sign, pos);
    for (const lang of ['zh', 'en']) {
      const draw = shareText(first, sign, pos, lang, 'draw');
      const match = shareText(first, sign, pos, lang, 'color');
      assert.equal(draw.split('\n').at(-2), url);
      const target = new URL(match.split('\n').at(-2));
      assert.equal(target.origin + target.pathname, 'https://redwakame.github.io/factory/color/');
      assert.deepEqual([...target.searchParams.keys()], ['mode', 'hex']);
      const challenge = parseMode(target.search);
      assert.equal(challenge.kind, 'lucky');
      assert.equal(dayAt(midnight(second), challenge).target, color.hex);
      assert.ok(match.includes(color[lang]));
    }
  }
}
console.log('PASS both invitations in both languages for all 60 draws, same swatch after midnight');
const link = luckyLink(...sample);
assert.equal(link, '../color/?mode=lucky&hex=F27A6B&sign=aries&role=love&d=2026-12-18');
const mode = parseMode(new URL(link, url).search);
assert.equal(dayAt(midnight(first), mode).target, '#F27A6B');
assert.equal(dayAt(midnight(second), mode).key, 'huenote:lucky:2026-12-19:F27A6B');
console.log('PASS zh/en shares and lucky-color link to Hue Note');

for (const [date, one, two] of [
  [first, '#27B7B9', '#D53970'],
  [second, '#2F6F9D', '#7E77E4'],
  ['2026-12-20', '#EDA164', '#E723B6']
]) {
  for (const [n, expected] of [[1, one], [2, two]]) {
    assert.equal(seededHex(`huenote-bonus-${n}|${date}`), expected);
    const game = dayAt(midnight(date), parseMode('?mode=bonus&n=' + n));
    assert.equal(game.target, expected);
    assert.equal(game.key, `huenote:bonus:${n}:${date}`);
  }
  console.log('PASS bonus', date, one, two);
}
for (const [seed, expected] of [['K7P2QX', '#BB1BAE'], ['abc123', '#183DE2']]) {
  assert.equal(seededHex('huenote-pk|' + seed), expected);
  const pk = parseMode('?mode=pk&seed=' + seed + '&score=89');
  assert.equal(pk.score, 89);
  for (const date of [first, second]) {
    const game = dayAt(midnight(date), pk);
    assert.equal(game.target, expected);
    assert.equal(game.key, 'huenote:pk:' + seed);
  }
  console.log('PASS PK', seed, expected);
}
