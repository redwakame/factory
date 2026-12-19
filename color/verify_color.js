// Run from the repository root on Node 22.7+ with node color/verify_color.js
import assert from 'node:assert/strict';
import { targetHex, hslToHex, hexToLab, deltaE00, matchPercent, directionHints } from './color-math.js';
import {
  ROUNDS_KEY, TIERS, highestTier, startRounds, validRounds, finishRound, advanceRound,
  parseMode, dayAt, createPK, countdownText, newRound, submitMix,
  bestAttempt, verdict, statistics, shareText
} from './game.js';

// Regression vectors for the seed function used by the original game.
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

const boundary = Date.parse('2026-12-17T16:00:00Z');
const oneDay = 86400000;
const threeHours = 10800000;
const main = startRounds();
assert.equal(ROUNDS_KEY, 'huenote:rounds');
assert.deepEqual(main, {
  version: 2, roundIndex: 0, target: '#5FD361', mix: [210, 15, 80],
  attempts: [], finished: false, nextUnlockAt: null, results: []
});
assert.ok(validRounds(main));
assert.equal(advanceRound(main, boundary + 10 * oneDay), false);
assert.deepEqual(startRounds(), main);

// Simulate JSON storage and a reload with an already-saved target.
const reload = state => JSON.parse(JSON.stringify(state));
const stored = reload({ ...main, target: '#00FF00' });
assert.ok(validRounds(stored));
assert.equal(advanceRound(stored, boundary + oneDay), false);
assert.equal(stored.target, '#00FF00');
assert.equal(finishRound(stored, boundary), false);
assert.deepEqual(stored.results, []);
console.log('PASS round 0 target, restored target and no calendar rollover');

const end = boundary - 5000;
submitMix(main, main.target);
assert.equal(finishRound(main, end), false);
main.finished = true; // Finish button
assert.ok(finishRound(main, end));
assert.deepEqual(main.results, [{ roundIndex: 0, best: 36 }]);
const due = end + threeHours;
assert.equal(main.nextUnlockAt, due);
assert.ok(validRounds(main));
for (const [elapsed, remaining] of [
  [0, '03:00:00'], [1, '03:00:00'], [1000, '02:59:59'], [5000, '02:59:55'],
  [threeHours - 3723500, '01:02:04'], [threeHours - 1, '00:00:01']
]) {
  const restored = reload(main);
  assert.equal(finishRound(restored, end + elapsed), false);
  assert.equal(advanceRound(restored, end + elapsed), false);
  assert.equal(countdownText(restored.nextUnlockAt - (end + elapsed)), remaining);
  assert.deepEqual(restored, main);
}
assert.equal(countdownText(0), '00:00:00');
assert.equal(countdownText(-1), '00:00:00');
const next = reload(main);
assert.ok(advanceRound(next, due));
assert.deepEqual(next, {
  ...startRounds(), roundIndex: 1, target: '#AA79E2', results: main.results
});
assert.ok(validRounds(next));
const late = reload(main);
assert.ok(advanceRound(late, due + 20 * oneDay));
assert.equal(advanceRound(late, due + 21 * oneDay), false);
assert.deepEqual(late, next);
console.log('PASS one result, stable 3-hour deadline, countdown and single advance at or after expiry');

next.mix = [268, 64, 68];
submitMix(next, next.target);
assert.equal(bestAttempt(next).score, 100);
assert.ok(finishRound(next, due));
assert.ok(validRounds(next));
assert.equal(next.nextUnlockAt, due + threeHours);
assert.deepEqual(next.results, [{roundIndex: 0, best: 36}, {roundIndex: 1, best: 100}]);
assert.ok(advanceRound(next, due + threeHours));
assert.equal(next.target, '#C39B22');
const threshold = startRounds();
threshold.mix = [108, 57, 60];
submitMix(threshold, threshold.target);
assert.ok(finishRound(threshold, end));
assert.equal(threshold.results[0].best, 95);
const limit = startRounds();
submitMix(limit, limit.target);
limit.mix = [0, 100, 50];
for (let i = 1; i < 5; i++) submitMix(limit, limit.target);
assert.ok(finishRound(limit, end));
assert.ok(validRounds(limit));
assert.equal(limit.nextUnlockAt, due);
assert.equal(limit.results[0].best, 36);
console.log('PASS automatic settlement on 95%, 100% or five guesses, including an earlier best');

for (const bad of [
  null, [], { ...next, version: 1 }, { ...next, roundIndex: -1 }, { ...next, target: '#f00' },
  { ...next, mix: [360, 0, 0] }, { ...next, attempts: [null] },
  { ...next, nextUnlockAt: due }, { ...main, nextUnlockAt: null },
  { ...main, results: [] }, { ...main, results: [{ roundIndex: 0, best: 95 }] },
  { ...main, attempts: [] }, { ...next, results: [null, null] },
  { ...next, results: [main.results[0], main.results[0]] }
]) assert.equal(validRounds(bad), false);
console.log('PASS malformed saves, inconsistent results and duplicate round indices rejected');

assert.deepEqual(TIERS, [80, 85, 90, 95, 97]);
for (const [score, tier] of [
  [0, 0], [79, 0], [80, 80], [84, 80], [85, 85], [89, 85],
  [90, 90], [94, 90], [95, 95], [96, 95], [97, 97], [100, 97]
]) assert.equal(highestTier(score), tier);
console.log('PASS highest achieved tier at all five boundaries');

for (const [scores, zh, en] of [
  [[98, 99, 100], '完美拾色', 'Perfect match'],
  [[95, 96, 97], '幾乎一模一樣', 'Almost identical'],
  [[85, 90, 94], '很接近', 'Very close'],
  [[70, 75, 84], '有點像', 'Getting there'],
  [[0, 60, 69], '再接再厲', 'Keep trying']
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

const scores = {
  '2026-12-22': 92, '2026-12-18': 85, '2026-12-20': 84, '2026-12-19': 99
};
assert.deepEqual(statistics({}), { played: 0, streak: 0, longest: 0, record: 0, rate: 0, average: 0 });
assert.deepEqual(statistics(scores), {
  played: 4, streak: 1, longest: 2, record: 99, rate: 75, average: 90
});
assert.deepEqual(statistics(scores, next.results), {
  played: 6, streak: 1, longest: 2, record: 100, rate: 67, average: 82.7
});
const legacy = { '2026-12-16': 85, '2026-12-18': 92, '2026-02-29': 100 };
assert.equal(statistics(legacy).longest, 1);
assert.equal(statistics(legacy, [{ roundIndex: 0, best: 90 }]).streak, 2);
assert.equal(statistics(legacy, [{ roundIndex: 0, best: 84 }]).streak, 0);
console.log('PASS legacy and round stats, skipped days, streak, best and average');

const link = 'https://redwakame.github.io/factory/color/';
const closeZh = '感謝試玩！更多遊戲：https://play.muse-ai.cv/ ｜意見交流歡迎在 X 標記 @adarobot666';
const closeEn = 'Thanks for playing! More games: https://play.muse-ai.cv/ · Feedback & chat on X: @adarobot666';
assert.equal(shareText([50, 85, 96], 3, 'zh'),
  '🎨 拾色帖 第 3 輪　最佳 96%\n🌘\n🌖\n🌕\n' + link + '\n' + closeZh);
assert.equal(shareText([49, 69, 70, 94, 95], 3, 'en'),
  '🎨 Hue Note Round 3  Best 95%\n🌑\n🌘\n🌗\n🌖\n🌕\n' + link + '\n' + closeEn);
assert.equal(shareText([45, 100], 1, 'zh'),
  '🎨 拾色帖 第 1 輪　100% 完美命中！\n🌑\n🌕\n' + link + '\n' + closeZh);
assert.equal(shareText([100], 1, 'en'),
  '🎨 Hue Note Round 1  100% jackpot!\n🌕\n' + link + '\n' + closeEn);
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
  assert.deepEqual(parseMode(invalid), { kind: 'daily' });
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
assert.ok(shareText([95], 1, 'zh', pk).includes('\n' + link + '?mode=pk&seed=K7P2QX&score=95\n'));
assert.ok(shareText([95], 1, 'zh', pk).endsWith(closeZh));
for (const [mode, destination] of [
  [lucky, 'https://redwakame.github.io/factory/cat/'],
  [parseMode('?mode=bonus&n=2'), link + '?mode=bonus&n=2'],
  [pk, link + '?mode=pk&seed=K7P2QX&score=100']
]) {
  for (const lang of ['zh', 'en']) {
    const text = shareText([100], 1, lang, mode);
    assert.ok(text.includes(lang === 'zh' ? '100% 完美命中！' : '100% jackpot!'));
    assert.ok(text.includes('\n' + destination + '\n'));
    assert.ok(text.endsWith(lang === 'zh' ? closeZh : closeEn));
    assert.ok(!text.includes(lucky.hex));
  }
}
console.log('PASS bonus rollover, fixed PK target, friend scores and challenge links');

// PK 一律沿用原題。主線即使曾改過產色規則，也要分享這局真正讀到的色票。
const daily = { kind: 'daily' };
const b1 = parseMode('?mode=bonus&n=1');
const b2 = parseMode('?mode=bonus&n=2');
for (const [origin, target, best] of [
  [daily, main.target, bestAttempt(main).score],
  [daily, stored.target, 100],
  [b1, dayAt(boundary, b1).target, 0],
  [b2, dayAt(boundary, b2).target, 95],
  [lucky, dayAt(boundary, lucky).target, 84],
  [daily, '#000000', 1], [daily, '#ffffff', 50], [daily, '#FBFFFF', 99]
]) {
  const invite = new URL(createPK(best, target, origin));
  assert.equal(invite.origin + invite.pathname, link);
  assert.match(invite.search, /^\?mode=pk&tile=[A-Za-z0-9_-]{4}&score=\d+$/);
  assert.ok(!invite.href.toUpperCase().includes(target.slice(1).toUpperCase()));
  const guest = parseMode(invite.search);
  assert.equal(guest.kind, 'pk');
  assert.equal(guest.score, best);
  const received = dayAt(boundary + 30 * oneDay, guest);
  assert.equal(received.target, target.toUpperCase());
  assert.equal(received.key, 'huenote:pk:tile:' + guest.tile);
  assert.notEqual(received.key, dayAt(boundary, { kind: 'pk', seed: guest.tile }).key);
  const reply = createPK(92, received.target, guest);
  assert.equal(reply, link + '?mode=pk&tile=' + guest.tile + '&score=92');
  for (const lang of ['zh', 'en']) {
    assert.ok(shareText([92, 31], null, lang, guest).includes('\n' + reply + '\n'));
  }
}
assert.equal(createPK(91, '#BB1BAE', pk), link + '?mode=pk&seed=K7P2QX&score=91');
assert.equal(parseMode('?mode=pk&tile=AAAA&score=101').score, null);
assert.equal(parseMode(modes + '&tile=AAAA').kind, 'pk');
assert.equal(parseMode(modes + '&tile=AAAA&hex=abcdef').kind, 'lucky');
for (const tile of ['', 'abc', 'abcde', '12%2F3', '%3Csvg', 'a+b%3D']) {
  assert.deepEqual(parseMode('?mode=pk&tile=' + tile + '&score=99'), daily);
}
console.log('PASS same-color invites and replies for saved rounds, bonuses, lucky colors and legacy PKs');
