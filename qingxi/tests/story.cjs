// Run from the repository root with node --test qingxi/tests/story.cjs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const window = {};
require('node:vm').runInNewContext(
  require('node:fs').readFileSync(require.resolve('../story.js'), 'utf8'),
  { window }
);
const Story = window.Story;

function fresh() {
  return {
    map: 'town', stage: 0, flags: {}, party: ['shen'],
    bag: { potion: 3, herb: 0, fish: 0, sword: 0 },
    bond: { zi: 0, su: 0, ye: 0 }, coins: 30
  };
}

// Read the real dialogue and choices. Only the two battle victories are simulated.
function visit(s, id, ...indices) {
  const before = JSON.stringify(s);
  const queue = Story.talk(s, id);
  assert.equal(JSON.stringify(s), before, 'opening dialogue is read-only');
  const read = [];
  while (queue.length) {
    const a = queue.shift();
    assert.ok(a.who && a.text);
    read.push(a);
    if (a.choices) {
      const option = a.choices[indices.shift() ?? 0];
      assert.ok(option);
      queue.unshift(...option.next(s));
    }
    a.run?.(s);
    if (a.map) s.map = a.map;
    if (a.battle) {
      assert.equal(queue.length, 0);
      assert.equal(s.map, 'woods');
      assert.equal(s.party.join('/'), 'shen/zi/su/ye');
      assert.equal(a.battle, s.stage === 6 ? 'scout' : 'king');
      queue.unshift(...Story.afterBattle(s, a.battle));
    }
    if (a.end) assert.equal(queue.length, 0);
    assert.ok(s.coins >= 0 && Object.values(s.bag).every(n => n >= 0));
  }
  assert.equal(indices.length, 0);
  return read;
}

test('64 組主線選項 × 12 種支線路徑全數可通關，結尾對應當局行動', () => {
  const endings = new Set();
  const faces = new Set();
  for (let bits = 0; bits < 64; bits++) {
    for (let side = 0; side < 12; side++) {
      const s = fresh();
      const go = (id, ...indices) => {
        if (id !== 'intro') assert.equal(Story.quest(s).id, id);
        if (id !== 'intro') assert.ok(Story.available(s, id));
        const read = visit(s, id, ...indices);
        for (const a of read) {
          if (!a.face || a.face === 'normal') continue;
          const voices = { laugh: 'laugh', shock: 'pant', cry: a.who === 'shen' ? 'cry' : 'sob', shy: undefined };
          assert.ok(Object.hasOwn(voices, a.face));
          assert.equal(a.voice, voices[a.face]);
          faces.add(a.who + '/' + a.face);
        }
        return read;
      };
      assert.ok(go('intro').length <= 2);
      go('inn', bits & 1);
      go('zi', bits >> 1 & 1);
      go('su', bits >> 2 & 1);
      go('boat', bits >> 3 & 1);
      if (side & 1) {
        visit(s, 'girl');
        visit(s, 'cat', 1);
        assert.ok(Story.available(s, 'cat'));
        visit(s, 'cat', 0);
        assert.ok(!Story.available(s, 'cat'));
        visit(s, 'girl');
        visit(s, 'girl');
        assert.equal(s.bag.fish, 2);
        assert.equal(s.bag.potion, 4);
      }
      if (side & 2) {
        visit(s, 'smith');
        visit(s, 'smith');
        assert.equal(s.coins, 20);
        assert.equal(s.bag.sword, 1);
      }
      const bandage = side >= 8;
      if (bandage) visit(s, 'herb');
      go('ye', bits >> 4 & 1, 0);
      go('claw');
      go('wolf');
      assert.ok(!Story.available(s, 'wolf'));
      assert.equal(s.bag.potion, side & 1 ? 6 : 5);
      if (side >= 4) {
        visit(s, 'fox', 0);
        assert.ok(s.flags.fox);
        const snapshot = JSON.stringify(s);
        visit(s, 'fox');
        assert.equal(JSON.stringify(s), snapshot);
        assert.equal(s.bag.herb, 0);
        assert.equal(s.bag.fish, (side & 1) + Number(bandage));
      }
      go('shrine', bits >> 5 & 1);
      const finale = go('cave', 0);
      assert.equal(s.stage, 9);
      assert.ok(finale.at(-1).end);
      assert.ok(finale.some(a => a.who === 'shen' && a.face === 'cry'));
      assert.equal(finale.some(a => a.text.includes('小布鞋')), side >= 4);
      assert.equal(finale.some(a => a.text.includes('劍鞘')), !!(side & 2));
      assert.ok(Story.recap(s).length <= 5);
      endings.add(finale.at(-2).who);
    }
  }
  assert.deepEqual(endings, new Set(['zi', 'su', 'ye', '旁白']));
  for (const who of ['shen', 'zi', 'su', 'ye']) {
    assert.ok(faces.has(who + '/laugh'));
    assert.ok(faces.has(who + '/shock'));
    assert.ok(faces.has(who + '/shy'));
    assert.ok(faces.has(who + '/cry'));
  }
});

test('整備、補給、回鎮與撤回迎戰皆不重置主線或重複給獎', () => {
  const s = fresh();
  for (const id of ['ye', 'su', 'boat', 'zi']) visit(s, id);
  assert.equal(s.stage, 0);
  for (const id of ['inn', 'zi', 'su', 'boat']) visit(s, id);
  visit(s, 'ye', 1, 1);
  assert.equal(s.stage, 4);
  const bond = { ...s.bond };
  visit(s, 'ye', 0);
  assert.deepEqual(s.bond, bond);
  for (const id of ['cave', 'wolf', 'shrine']) visit(s, id);
  assert.equal(s.stage, 5);
  visit(s, 'claw');
  visit(s, 'wolf');
  visit(s, 'back', 0);
  assert.equal(s.map, 'town');
  assert.equal(Story.quest(s).id, 'ye');
  for (let i = 0; i < 7; i++) visit(s, 'su');
  assert.equal(s.coins, 0);
  assert.equal(s.bag.potion, 11);
  visit(s, 'ye');
  assert.equal(s.map, 'woods');
  assert.equal(Story.quest(s).id, 'shrine');
  visit(s, 'flower');
  visit(s, 'flower');
  assert.equal(s.bag.potion, 12);
  assert.equal(s.bag.herb, 1);
  visit(s, 'shrine');
  visit(s, 'cave', 1);
  assert.equal(s.stage, 8);
  visit(s, 'cave', 0);
  assert.equal(s.stage, 9);
});
