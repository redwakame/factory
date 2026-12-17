// Run from the repository root on Node 22.7+ with node color/verify_color.js
import assert from 'node:assert/strict';
import { targetHex, hslToHex, hexToLab, deltaE00, matchPercent, directionHints } from './color-math.js';
import {
  LAUNCH_DATE, parseMode, dayAt, createPK, countdownText, newRound, submitMix,
  bestAttempt, verdict, statistics, shareText
} from './game.js';

const seeds = [
  ['2026-12-18', '#B58D36'],
  ['2026-12-19', '#43CBAE'],
  ['2026-12-20', '#5CA329'],
  ['2026-12-21', '#CFD94A'],
  ['2026-12-22', '#C45236'],
  ['2026-12-23', '#4F9BEE'],
  ['2026-12-24', '#71DD36'],
];
for (const [date, expected] of seeds) {
  assert.equal(targetHex(date), expected, date);
  console.log(`PASS ${date} ${expected}`);
}

// The first draws (70,58,64) and (142,84,53) each trigger a different rejection.
assert.equal(targetHex('2027-01-31'), '#B11B9D');
assert.equal(targetHex('2027-02-15'), '#19BE3A');
assert.equal(hslToHex(210, 15, 80), '#C4CCD4');
assert.equal(hslToHex(360, 100, 50), '#FF0000');
assert.equal(hslToHex(0, 0, 50), '#808080');
console.log('PASS both rejection rules and HSL conversion');

const matches = [
  ['#E8A33D', '#E8A33D', 100],
  ['#E8A33D', '#E0A040', 97],
  ['#4F8F5B', '#5C8A66', 91],
  ['#FF0000', '#00FF00', 0],
];
for (const [guess, target, expected] of matches) {
  assert.equal(matchPercent(guess, target), expected);
  assert.equal(matchPercent(target, guess), expected);
  console.log(`PASS ${guess} vs ${target} ${expected}%`);
}

assert.deepEqual(directionHints('#FF0000', '#00FF00'), ['dark', 'red', 'blue']);
assert.deepEqual(directionHints('#00FF00', '#FF0000'), ['light', 'green', 'yellow']);
assert.deepEqual(directionHints('#848484', '#808080'), ['balanced', 'balanced', 'balanced']);
assert.deepEqual(directionHints('#4F8F5B', '#5C8A66'), ['balanced', 'green', 'yellow']);
console.log('PASS signed Lab hints and neutral range');

function near(actual, expected, tolerance) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${expected}, got ${actual}`);
}

const red = hexToLab('#ff0000');
[53.2408, 80.0925, 67.2032].forEach((x, i) => near(red[i], x, 0.0001));
assert.deepEqual(hexToLab('#000000'), [0, 0, 0]);
console.log('PASS sRGB to D65 Lab');

// Sharma, Wu & Dalal (2005), supplementary CIEDE2000 data, DOI 10.1002/col.20070.
// These include neutral colors, very small differences and hues around 180° apart.
const reference = [
  [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
  [[50, 3.1571, -77.2803], [50, 0, -82.7485], 2.8615],
  [[50, 2.8361, -74.0200], [50, 0, -82.7485], 3.4412],
  [[50, -1.3802, -84.2814], [50, 0, -82.7485], 1.0000],
  [[50, 0, 0], [50, -1, 2], 2.3669],
  [[50, 2.49, -0.001], [50, -2.49, 0.0009], 7.1792],
  [[50, 2.49, -0.001], [50, -2.49, 0.0010], 7.1792],
  [[50, 2.49, -0.001], [50, -2.49, 0.0011], 7.2195],
  [[50, -0.001, 2.49], [50, 0.001, -2.49], 4.8045],
  [[50, -0.001, 2.49], [50, 0.0011, -2.49], 4.7461],
  [[50, 2.5, 0], [73, 25, -18], 27.1492],
  [[2.0776, 0.0795, -1.1350], [0.9033, -0.0636, -0.5514], 0.9082],
];
for (const [a, b, expected] of reference) {
  near(deltaE00(a, b), expected, 0.00005);
  near(deltaE00(b, a), expected, 0.00005);
}
console.log(`PASS ${reference.length} Sharma CIEDE2000 pairs in both orders`);

const launch = Date.parse(LAUNCH_DATE + 'T00:00:00+08:00');
const oneDay = 86400000;
assert.equal(dayAt(launch - 1).trial, true);
assert.equal(dayAt(launch - 1).midnight, launch);
assert.equal(dayAt(launch).number, 1);
assert.equal(dayAt(launch + oneDay - 1).number, 1);
assert.equal(dayAt(launch + oneDay).number, 2);
for (const [date, hex] of seeds) {
  assert.equal(dayAt(Date.parse(date + 'T00:00:00+08:00')).target, hex);
}
console.log('PASS Taipei midnight, launch and trial');

const boundary = Date.parse('2026-12-17T16:00:00Z');
assert.equal(dayAt(boundary - 1).target, '#6040BF');
assert.equal(dayAt(boundary).target, '#B58D36');
for (const [offset, expected] of [
  [-45296000, '12:34:56'], [-3723500, '01:02:04'], [-2000, '00:00:02'],
  [-1000, '00:00:01'], [-1, '00:00:01'], [0, '24:00:00'], [1000, '23:59:59']
]) {
  const now = boundary + offset;
  assert.equal(countdownText(dayAt(now).midnight - now), expected);
}
console.log('PASS countdown to Taipei midnight and unchanged preview color');

for (const [scores, zh, en] of [
  [[98, 99, 100], '完美拾色', 'Perfect match'],
  [[95, 96, 97], '幾乎一模一樣', 'Almost identical'],
  [[85, 90, 94], '很接近', 'Very close'],
  [[70, 75, 84], '有點像', 'Getting there'],
  [[0, 60, 69], '明天再挑戰', 'Try again tomorrow']
]) {
  for (const score of scores) {
    assert.equal(verdict(score, 'zh'), zh);
    assert.equal(verdict(score, 'en'), en);
  }
}
console.log('PASS all five verdicts in zh/en including boundary scores');

const first = seeds[0][1];
const round = newRound();
assert.deepEqual(round.mix, [210, 15, 80]);
round.mix = [39, 58, 48];
submitMix(round, first);
assert.equal(round.finished, false);
assert.equal(bestAttempt(round).score, 94);
round.mix = [39, 50, 46];
submitMix(round, first);
assert.equal(round.finished, true);
assert.equal(bestAttempt(round).score, 95);
submitMix(round, first);
assert.equal(round.attempts.length, 2);
const five = newRound();
five.mix = [41, 69, 37];
submitMix(five, first);
five.mix = [210, 15, 80];
for (let i = 0; i < 5; i++) submitMix(five, first);
assert.equal(five.finished, true);
assert.equal(five.attempts.length, 5);
assert.equal(bestAttempt(five).score, 84);
console.log('PASS 95% auto-finish, five-try limit and best score');

const dateAt = n => dayAt(launch + n * oneDay).date;
const scores = {
  [dateAt(-1)]: 100, [dateAt(0)]: 85, [dateAt(1)]: 99,
  [dateAt(2)]: 84, [dateAt(4)]: 92
};
assert.equal(statistics(scores, dateAt(1)).streak, 2);
assert.equal(statistics(scores, dateAt(2)).streak, 0);
assert.deepEqual(statistics(scores, dateAt(5)), {
  played: 4, streak: 1, longest: 2, record: 99, rate: 75, average: 90
});
assert.equal(statistics(scores, dateAt(6)).streak, 0);
console.log('PASS win, loss, skipped days, best and average');

const link = 'https://redwakame.github.io/factory/color/';
assert.equal(shareText([50, 85, 96], 3, 'zh'),
  '🎨 拾色帖 #3　最佳 96%\n🌘\n🌖\n🌕\n' + link);
assert.equal(shareText([49, 69, 70, 94, 95], 3, 'en'),
  '🎨 Hue Note #3  Best 95%\n🌑\n🌘\n🌗\n🌖\n🌕\n' + link);
console.log('PASS exact spoiler-free zh/en shares and all five moon bands');

const lucky = parseMode('?mode=lucky&hex=f27a6b&sign=aries&role=love&d=2026-12-19');
assert.deepEqual(lucky, { kind: 'lucky', hex: 'F27A6B', sign: 'aries', role: 'love', date: '2026-12-19' });
assert.equal(dayAt(boundary, lucky).key, 'huenote:lucky:2026-12-18:F27A6B');
assert.equal(dayAt(boundary, lucky).target, '#F27A6B');
assert.equal(dayAt(boundary + oneDay, lucky).key, 'huenote:lucky:2026-12-19:F27A6B');
assert.ok(!shareText([80], 1, 'en', lucky).includes(lucky.hex));
assert.deepEqual(parseMode('?mode=lucky&hex=abcdef&sign=__proto__&role=constructor&d=2026-02-29'),
  { kind: 'lucky', hex: 'ABCDEF', sign: null, role: null, date: null });

const modes = '?mode=bonus&mode=pk&mode=lucky&n=1';
assert.equal(parseMode(modes + '&seed=test&hex=Aa1122').kind, 'lucky');
assert.equal(parseMode(modes + '&seed=test&hex=00').kind, 'pk');
assert.equal(parseMode(modes + '&seed=%3Cscript%3E&hex=00').kind, 'bonus');
for (const invalid of [
  'mode=lucky&hex=%23abcdef', 'mode=lucky&hex=0123456', 'mode=lucky&hex=%3Csvg%2F%3E',
  'mode=pk&seed=', 'mode=pk&seed=12345678901234567', 'mode=pk&seed=a%2Fb',
  'mode=bonus&n=01', 'mode=bonus&n=3', 'hex=abcdef&seed=test'
]) {
  assert.deepEqual(dayAt(boundary, parseMode(invalid)), dayAt(boundary));
}
console.log('PASS lucky metadata, mode priority, invalid URL fallback and date-scoped progress');

for (const [n, expected] of [['1', '#27B7B9'], ['2', '#D53970']]) {
  const bonus = parseMode('?mode=bonus&n=' + n);
  assert.equal(dayAt(boundary, bonus).key, 'huenote:bonus:' + n + ':2026-12-18');
  assert.equal(dayAt(boundary, bonus).target, expected);
  assert.notEqual(dayAt(boundary + oneDay, bonus).target, expected);
}
const pk = parseMode('?mode=pk&seed=K7P2QX&score=0');
assert.equal(pk.score, 0);
assert.equal(dayAt(boundary, pk).key, 'huenote:pk:K7P2QX');
assert.equal(dayAt(boundary + oneDay, pk).target, '#BB1BAE');
for (const score of ['-1', '101', '2.5', '3e1', '99%25', '', '%3Cb%3E']) {
  assert.equal(parseMode('?mode=pk&seed=abc123&score=' + score).score, null);
}
const created = new URL(createPK(100));
assert.equal(created.origin + created.pathname, link);
assert.match(created.search, /^\?mode=pk&seed=[A-Za-z0-9_-]{6}&score=100$/);
assert.equal(parseMode(created.search).score, 100);
assert.ok(shareText([95], 1, 'zh', pk).endsWith(link + '?mode=pk&seed=K7P2QX&score=95'));
console.log('PASS bonus rollover, fixed PK target, friend scores and challenge links');
