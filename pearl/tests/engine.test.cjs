'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/engine.js');
const date = '2026-07-08';
const KEY = 'pearlCrack:v1';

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
      assert.ok(kind !== 'shallow' || p.value > E.prices.shallow);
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
  assert.equal(game.open(state, 'daily', { date: a }), null);
});

test('selling once preserves the best appraisal, and a free shell restores buying power', t => {
  const game = session(t);
  const s = game.load();
  assert.equal(s.lang, 'zh-TW');
  assert.equal(s.coins, 120);
  assert.equal(game.open(s, 'relief'), null);
  for (const kind of ['deep', 'coral', 'shallow']) assert.ok(game.open(s, kind, { date }));
  assert.equal(s.coins, 0);
  assert.equal(game.open(s, 'shallow'), null);
  const p = game.open(s, 'relief');
  assert.ok(p.sold);
  assert.equal(game.sell(s), false);
  assert.equal(game.open(s, 'relief'), null);
  assert.equal(game.open(game.load(), 'relief'), null);
  assert.ok(s.coins >= game.prices.shallow);
  assert.equal(s.coins, p.value);
  assert.ok(s.collection[p.id].value >= p.value);
  assert.equal(game.sell(game.load()), false);
  assert.deepEqual(game.load(), s);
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
  const game = session(t);
  for (let balance = 0; balance < game.prices.shallow; balance++) {
    const s = game.load();
    s.coins = balance;
    const before = s.count;
    const rescue = game.open(s, 'relief', { date, seed: 'rescue' + balance });
    const reloaded = game.load();
    assert.equal(reloaded.coins, balance + rescue.value);
    assert.equal(reloaded.count, before + 1);
    assert.equal(game.open(reloaded, 'relief'), null);
    assert.equal(game.sell(reloaded), false);
    assert.ok(game.open(reloaded, 'shallow'));
    assert.equal(game.load().coins, balance + rescue.value - game.prices.shallow);
  }
});

test('an unsold rescue from the previous version survives a reload without double credit', t => {
  const last = E.draw('relief', {date, seed:'old'});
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
