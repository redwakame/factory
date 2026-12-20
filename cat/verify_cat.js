// Run from the repository root on Node 22.7+ with node cat/verify_cat.js
import assert from 'node:assert/strict';
import { SIGNS, ROLES, COLORS, layout, fortune, shareText } from './fortune.js';
import { blend } from './studio.js';
// Test-only imports for regression checks on previously shared Hue Note URLs.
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

const url = 'https://redwakame.github.io/factory/cat/';
const dateAt = offset => new Date(Date.UTC(2026, 11, 18 + offset)).toISOString().slice(0, 10);
for (const lang of ['zh', 'en']) {
  const meanings = new Set();
  const scenes = new Set();
  const cautions = new Set();
  const headlines = new Set();
  for (let offset = 0; offset < 31; offset++) {
    const date = dateAt(offset);
    const tomorrow = dateAt(offset + 1);
    const outlooks = new Set();
    const notes = new Set();
    for (const sign of Object.keys(SIGNS)) {
      const cards = layout(date, sign);
      assert.deepEqual(new Set(cards), new Set(order));
      const next = layout(tomorrow, sign);
      cards.forEach((role, position) => {
        const draw = fortune(date, sign, position);
        const { color, headline, outlook, text, caution, note, meaning } = draw;
        assert.deepEqual(draw, fortune(date, sign, position));
        assert.equal(draw.role, role);
        assert.deepEqual(color, COLORS[fnv1a('fortune-cat|color|' + date + '|' + sign + '|' + role) % 16]);
        assert.notEqual(outlook[lang], fortune(tomorrow, sign, next.indexOf(role)).outlook[lang]);
        for (const field of [headline, outlook, text, caution, note, meaning]) {
          assert.ok(field[lang].trim());
          assert.ok(lang === 'zh' ? /\p{Script=Han}/u.test(field[lang]) : /[a-z]/i.test(field[lang]));
        }
        assert.ok(outlook[lang].length >= 28);
        outlooks.add(outlook[lang]);
        notes.add(note[lang]);
        scenes.add(text[lang]);
        cautions.add(caution[lang]);
        meanings.add(meaning[lang]);
        headlines.add(headline[lang]);
        if (offset >= 12) return;
        const personal = shareText(date, sign, position, lang);
        const invite = shareText(date, sign, position, lang, 'friend');
        const compact = shareText(date, sign, position, lang, 'draw', true);
        assert.equal(shareText(date, sign, position, lang, 'friend', true), invite);
        for (const item of [color.hex, SIGNS[sign][lang], ROLES[role][lang], headline[lang]]) {
          assert.ok(personal.includes(item) && compact.includes(item));
          assert.ok(!invite.includes(item));
        }
        for (const item of [outlook[lang], caution[lang], meaning[lang]]) {
          assert.ok(personal.includes(item));
          assert.ok(!invite.includes(item) && !compact.includes(item));
        }
        assert.ok(encodeURIComponent(personal).length < 2000);
        for (const msg of [personal, compact, invite]) {
          assert.equal(msg.split('\n').at(-2), url + (lang === 'en' ? '?lang=en' : ''));
          assert.match(msg, /https:\/\/play\.muse-ai\.cv\/.*@adarobot666/);
          assert.doesNotMatch(msg, /\/color\/|mode=lucky/);
        }
      });
    }
    assert.equal(outlooks.size, 60);
    assert.equal(notes.size, 60);
  }
  assert.equal(headlines.size, 30);
  assert.equal(scenes.size, 30);
  assert.equal(cautions.size, 30);
  assert.equal(meanings.size, 16);
  console.log('PASS', lang, '31 days × 60 readings, 30 scenes & cautions, 16 meanings, personal & private invites');
}

assert.equal(blend('#F27A6B', '#688eff'), '#C4819C');
assert.equal(blend('#FFFFFF', '#ffffff'), '#FFFFFF');
console.log('PASS paint blending');

// Old links already sent to friends still work, even on a later day.
const mode = parseMode('?mode=lucky&hex=F27A6B&sign=aries&role=love&d=2026-12-18');
assert.equal(dayAt(midnight(first), mode).target, '#F27A6B');
assert.equal(dayAt(midnight(second), mode).key, 'huenote:lucky:2026-12-19:F27A6B');
console.log('PASS legacy lucky link');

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
