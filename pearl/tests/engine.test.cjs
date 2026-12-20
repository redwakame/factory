'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/engine.js');
const date = '2026-07-08';
const KEY = 'pearlCrack:v1';
const TEN_MINUTES = 10 * 60 * 1000;
const START = new Date(2026, 6, 8, 9).getTime();

// An independent browser context with just the permitted storage key.
function session(t, initial = null) {
  let stored = initial;
  global.localStorage = {
    getItem(key) { assert.equal(key, KEY); return stored; },
    setItem(key, value) { assert.equal(key, KEY); stored = value; }
  };
  t.after(() => { delete global.localStorage; });
  delete require.cache[require.resolve('../js/engine.js')];
  return require('../js/engine.js');
}

test('all 20 permanent album IDs have two languages of appraisal copy', () => {
  assert.equal(E.catalog.length, 20);
  for (const [i, gem] of E.catalog.entries()) {
    assert.equal(i, gem.id);
    for (const pair of [gem.name, gem.title, gem.comment]) {
      assert.match(pair[0], /[\u4E00-\u9FFF]/);
      assert.match(pair[1], /[a-z]/i);
    }
  }
  assert.equal(E.catalog[18].name[0], '極光傳說珠');
  assert.equal(E.catalog[19].name[0], '星雲皇冠珠');
});

test('300,000 reproducible draws match the advertised odds and stay in bounds', () => {
  const n = 100_000;
  const close = (actual, rate) => {
    const deviation = Math.sqrt(n * rate * (1 - rate));
    assert.ok(Math.abs(actual - n * rate) <= 5 * deviation, actual + ' at rate ' + rate);
  };
  for (const [kind, common, rare, legend] of [
    ['shallow', 0.918, 0.08, 0.002], ['coral', 0.695, 0.3, 0.005], ['deep', 0.38, 0.6, 0.02]
  ]) {
    assert.deepEqual(E.odds(kind, date), { common, rare, festive: 0, legend });
    const counts = { common: 0, rare: 0, festive: 0, legend: 0 };
    let auroras = 0;
    for (let i = 0; i < n; i++) {
      const p = E.draw(kind, { date, seed: 'stat' + i });
      assert.ok(Number.isInteger(p.id) && p.id >= 0 && p.id < 20);
      assert.ok(p.mm >= 5 && p.mm <= 16 && Number.isSafeInteger(p.value) && p.value > 0);
      assert.ok(['B', 'A', 'S', 'SS'].includes(p.gloss));
      counts[E.catalog[p.id].tier]++;
      if (p.id === 18) auroras++;
    }
    close(counts.common, common);
    close(counts.rare, rare);
    close(counts.legend, legend);
    close(auroras, 0.001);
    assert.equal(counts.festive, 0);
  }
});

test('paid shells can win or lose, but the average return stays below cost even on holidays', () => {
  const n = 100_000;
  for (const day of [date, '2026-12-31']) {
    for (const kind of ['shallow', 'coral', 'deep']) {
      const cost = E.prices[kind];
      let total = 0, wins = 0, losses = 0;
      for (let i = 0; i < n; i++) {
        const { value } = E.draw(kind, { date: day, seed: 'return' + i });
        total += value;
        if (value > cost) wins++;
        if (value < cost) losses++;
      }
      const sample = kind + ' on ' + day + ': ' + total / n + ' vs ' + cost;
      assert.ok(wins > 0 && losses > 0, sample);
      assert.ok(total / n < cost, sample);
    }
  }
});

test('one Aurora ticket in 1,000 even on festival days; holidays use local dates', t => {
  let ticket = 0;
  t.mock.method(Math, 'random', () => (ticket + 0.5) / 1000);
  for (const day of ['2026-12-29', '2026-12-31', '2027-01-03', '2027-02-20', '2027-02-21']) {
    let aurora = 0, festive = 0;
    for (ticket = 0; ticket < 1000; ticket++) {
      const { id } = E.draw('deep', { date: day });
      if (id === 18) aurora++;
      if (id >= 15 && id <= 17) festive++;
    }
    assert.equal(aurora, 1);
    assert.equal(festive, day === '2027-02-21' ? 0 : 80);
    assert.equal(festive / 1000, E.odds('deep', day).festive);
  }
  assert.equal(E.odds('daily', '2027-05-15').festive, 0.25);
  assert.equal(E.odds('shallow', '2027-05-15').festive, 0);
  assert.equal(E.odds('gift', '2027-01-01').festive, 0);
});

test('local midnight changes the daily seed, and a reload cannot claim it twice', t => {
  const game = session(t);
  const state = game.load();
  const a = game.today(new Date(2026, 11, 31, 23, 59, 59));
  const b = game.today(new Date(2027, 0, 1));
  assert.equal(a, '2026-12-31');
  assert.equal(b, '2027-01-01');
  assert.notEqual(E.dailySeed(a), E.dailySeed(b));
  const first = game.open(state, 'daily', { date: a });
  assert.deepEqual(first, E.draw('daily', { date: a, seed: 'ignored' }));
  assert.equal(game.open(game.load(), 'daily', { date: a }), null);
  assert.equal(game.open(state, 'daily', { date: '2027-02-30' }), null);
  const second = game.open(state, 'daily', { date: b });
  assert.notDeepEqual(second, first);
  assert.equal(state.count, 2);
  assert.equal(state.coins, 120);
  assert.equal(state.energy, 15);
  assert.equal(state.nextEnergyAt, null);
  assert.equal(game.open(state, 'daily', { date: a }), null);
});

test('selling once preserves the best appraisal, and a free shell restores buying power', t => {
  const game = session(t);
  const s = game.load();
  assert.equal(s.lang, 'zh-TW');
  assert.equal(s.coins, 120);
  assert.equal(game.open(s, 'relief'), null);
  assert.equal(s.energy, 15);
  assert.equal(s.nextEnergyAt, null);
  for (const kind of ['deep', 'coral', 'shallow']) assert.ok(game.open(s, kind, { date }));
  assert.equal(s.coins, 0);
  assert.equal(game.open(s, 'shallow'), null);
  assert.equal(s.energy, 12);
  const p = game.open(s, 'relief');
  assert.equal(s.energy, 11);
  assert.ok(p.sold);
  assert.equal(game.sell(s), false);
  assert.equal(game.open(s, 'relief'), null);
  assert.equal(game.open(game.load(), 'relief'), null);
  assert.ok(s.coins >= game.prices.shallow);
  assert.equal(s.coins, p.value);
  assert.ok(s.collection[p.id].value >= p.value);
  assert.equal(game.sell(game.load()), false);
  assert.deepEqual(game.load(), s);
  assert.equal(s.energy, 11);
});

test('gift URL round trips emoji, East Asian text and inert text without leaking other keys', () => {
  const offer = { seed: 'Friend12', pkg: 'rose', lang: 'en', msg: '祝你好運 💖 + café & 海浪# ?=' };
  const url = new URL(E.giftURL(offer));
  assert.equal(url.origin + url.pathname, 'https://redwakame.github.io/factory/pearl/');
  assert.deepEqual([...url.searchParams.keys()], ['gift', 'pkg', 'msg', 'lang']);
  assert.deepEqual(E.parseGift(url.search), offer);
  const family = '👩‍👩‍👧‍👦';
  const msg = '🌊'.repeat(39) + family;
  assert.equal(E.parseGift(new URL(E.giftURL({ ...offer, msg: msg + '多餘' })).search).msg, msg);
  for (const input of ['<script>alert(1)</script>', '"><img onerror=alert(1)>', 'a&lang=zh-TW']) {
    const link = new URL(E.giftURL({ ...offer, msg: input }));
    assert.ok(!/[<>"]/.test(link.search));
    const gift = E.parseGift(link.search);
    assert.equal(gift.msg, input); // Untrusted plain text, never markup.
    assert.equal(gift.lang, 'en');
  }
  for (const bad of ['?gift=x', '?gift=%GG', '?gift=Friend12&gift=Friend34', '?gift=<script>']) {
    assert.equal(E.parseGift(bad), null);
  }
  const broken = E.parseGift('?gift=Friend12&msg=%E0%A4%A&pkg=%3Cscript%3E&lang=bad');
  assert.ok(broken.msg.includes('�'));
  assert.equal(broken.pkg, 'tide');
  assert.equal(broken.lang, 'zh-TW');
  assert.ok(!E.limitMessage('a\u0000b\u202ec').includes('\u202e'));
  assert.match(E.newSeed(), /^[a-zA-Z0-9]{12}$/);
});

test('the same wrapped gift works across dates and cannot replace a sellable pearl', t => {
  const game = session(t);
  const s = game.load();
  const mine = game.open(s, 'shallow', { date });
  const offered = { seed: 'Party123', date, msg: 'private message' };
  const gift = game.open(s, 'gift', offered);
  assert.deepEqual(gift, game.open(s, 'gift', { ...offered, date: '2026-12-31' }));
  assert.ok(s.collection[gift.id]);
  assert.equal(s.last, mine);
  assert.equal(s.count, 1);
  assert.equal(s.coins, 110);
  assert.ok(game.sell(s));
  assert.equal(s.coins, 110 + mine.value);
  assert.equal(game.sell(s), false);
  assert.ok(!/Party123|private message/.test(global.localStorage.getItem(KEY)));
});

test('unavailable and damaged storage cannot block an offline session', t => {
  const game = session(t, '{broken');
  const s = game.load();
  assert.equal(s.coins, 120);
  s.lang = 'en';
  s.muted = true;
  global.localStorage.setItem = () => { throw new Error('Storage unavailable'); };
  assert.ok(game.open(s, 'deep'));
  assert.deepEqual(game.load(), s);
});


test('rescue settles once at every low balance and the next regular shell costs coins', t => {
  let now = START;
  t.mock.method(Date, 'now', () => now);
  const game = session(t);
  for (let balance = 0; balance < game.prices.shallow; balance++) {
    const s = game.load();
    game.refreshEnergy(s);
    assert.equal(s.energy, 15);
    s.coins = balance;
    const before = s.count;
    const rescue = game.open(s, 'relief', { date, seed: 'rescue' + balance });
    const reloaded = game.load();
    assert.equal(reloaded.coins, balance + rescue.value);
    assert.equal(reloaded.count, before + 1);
    assert.equal(reloaded.energy, 14);
    assert.equal(game.open(reloaded, 'relief'), null);
    assert.equal(game.sell(reloaded), false);
    assert.ok(game.open(reloaded, 'shallow'));
    assert.equal(game.load().coins, balance + rescue.value - game.prices.shallow);
    assert.equal(game.load().energy, 13);
    now += 2 * TEN_MINUTES;
  }
});

test('an unsold rescue from the previous version survives a reload without double credit', t => {
  const last = { id: 1, mm: 6, gloss: 'B', value: 14, sold: false, kind: 'relief' };
  const game = session(t, JSON.stringify({ coins: 2, last, collection: { [last.id]: last } }));
  const s = game.load();
  assert.equal(s.coins, 2 + last.value);
  assert.ok(s.collection[last.id]);
  assert.equal(game.sell(s), false);
  assert.equal(game.open(s, 'relief'), null);
  game.save(s);
  assert.deepEqual(game.load(), s);
});

test('regular pearls can be sold once, including after a gift is opened', t => {
  const game = session(t);
  const s = game.load();
  const p = game.open(s, 'shallow', {date});
  game.open(s, 'gift', {seed: 'Friend12'});
  assert.equal(game.sell(s), true);
  assert.equal(game.sell(game.load()), false);
  assert.equal(game.load().coins, 110 + p.value);
});

test('a shared ten-minute clock keeps partial progress and stops at 15 energy', t => {
  let now = START;
  t.mock.method(Date, 'now', () => now);
  const game = session(t);
  let s = game.load();
  assert.equal(s.energy, 15);
  assert.equal(s.nextEnergyAt, null);
  for (const [i, kind] of ['deep', 'coral', 'shallow', 'relief'].entries()) {
    now = START + i * 60_000;
    assert.ok(game.open(s, kind, { date, seed: 'clock' + i }));
    assert.equal(s.energy, 14 - i);
    assert.equal(s.nextEnergyAt, START + TEN_MINUTES);
    s = game.load();
  }
  now = START + TEN_MINUTES - 1;
  game.refreshEnergy(s);
  assert.equal(s.energy, 11);
  now++;
  game.refreshEnergy(s);
  assert.equal(s.energy, 12);
  assert.equal(s.nextEnergyAt, START + 2 * TEN_MINUTES);
  game.save(s);
  // Returning after another 25 minutes leaves five minutes on the current refill.
  now += 2.5 * TEN_MINUTES;
  s = game.load();
  game.refreshEnergy(s);
  assert.equal(s.energy, 14);
  assert.equal(s.nextEnergyAt, START + 4 * TEN_MINUTES);
  now += 24 * 60 * 60 * 1000;
  game.refreshEnergy(s);
  assert.equal(s.energy, 15);
  assert.equal(s.nextEnergyAt, null);
  assert.ok(game.open(s, 'shallow', { date }));
  assert.equal(s.energy, 14);
  assert.equal(s.nextEnergyAt, now + TEN_MINUTES);
});

test('zero energy blocks paid and rescue draws atomically but not daily or gift shells', t => {
  let now = START;
  t.mock.method(Date, 'now', () => now);
  const game = session(t);
  const s = game.load();
  s.coins = 15 * game.prices.shallow + game.prices.deep;
  for (let i = 0; i < 15; i++) assert.ok(game.open(s, 'shallow', { date }));
  assert.equal(s.energy, 0);
  assert.equal(s.coins, game.prices.deep);
  function rejected(kind) {
    const snapshot = JSON.stringify(s);
    const stored = global.localStorage.getItem(KEY);
    assert.equal(game.open(s, kind, { date }), null);
    assert.equal(JSON.stringify(s), snapshot);
    assert.equal(global.localStorage.getItem(KEY), stored);
  }
  for (const kind of ['shallow', 'coral', 'deep']) rejected(kind);
  s.coins = 0;
  game.save(s);
  rejected('relief');
  now += TEN_MINUTES - 1;
  assert.ok(game.open(s, 'daily', { date }));
  rejected('daily');
  assert.ok(game.open(s, 'gift', { date, seed: 'Friend12' }));
  assert.equal(s.energy, 0);
  assert.equal(s.nextEnergyAt, START + TEN_MINUTES);
  assert.equal(s.coins, 0);
  assert.equal(s.count, 16);
  rejected('relief');
  now++;
  game.refreshEnergy(s);
  assert.equal(s.energy, 1);
  assert.ok(game.open(s, 'relief', { date }));
  assert.equal(s.energy, 0);
  assert.equal(s.nextEnergyAt, START + 2 * TEN_MINUTES);
  assert.ok(s.coins >= game.prices.shallow);
  rejected('shallow');
  assert.deepEqual(game.load(), s);
});

test('older albums keep their original appraisals and sale status beside newly drawn pearls', t => {
  const game = session(t);
  // Fixed fixtures from the old formula, independent of the current draw function.
  const last = { id: 1, mm: 8, gloss: 'A', value: 20, sold: false, kind: 'shallow' };
  const rare = { id: 7, mm: 12, gloss: 'S', value: 107, sold: false, kind: 'coral' };
  for (const sold of [false, true]) {
    const old = { coins: 95, daily: date, count: 27, lang: 'en', muted: true,
      last: { ...last, sold }, collection: { 1: last, 7: rare } };
    global.localStorage.setItem(KEY, JSON.stringify(old));
    const s = game.load();
    assert.equal(s.energy, 15);
    assert.equal(s.nextEnergyAt, null);
    for (const key of ['coins', 'daily', 'count', 'lang', 'muted']) assert.equal(s[key], old[key]);
    assert.deepEqual(s.last, { ...last, sold, appraisalVersion: 1 });
    assert.deepEqual(s.collection[1], { ...last, appraisalVersion: 1 });
    assert.deepEqual(s.collection[7], { ...rare, appraisalVersion: 1 });
    assert.equal(game.sell(s), !sold);
    assert.equal(s.coins, sold ? old.coins : old.coins + last.value);
    assert.equal(game.sell(game.load()), false);
    // The new 6.3 mm pearl has the same ID as the legacy find, but is worth less.
    const fresh = game.open(s, 'shallow', { date, seed: 'new-price' });
    assert.equal(fresh.id, last.id);
    assert.equal(fresh.appraisalVersion, 2);
    assert.equal(fresh.value, 5);
    const reloaded = game.load();
    assert.deepEqual(reloaded, s);
    assert.equal(reloaded.collection[1].value, last.value);
    assert.equal(reloaded.collection[7].value, rare.value);
    assert.equal(reloaded.last.value, fresh.value);
    assert.ok(game.sell(reloaded));
    assert.equal(game.load().coins, s.coins + fresh.value);
    assert.equal(game.sell(game.load()), false);
  }
});
