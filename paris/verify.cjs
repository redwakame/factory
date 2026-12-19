'use strict';

// Run with node paris/verify.cjs. Tests exercise the game's real rules, with
// an injected PRNG and no browser, persistent data, or external dependencies.
const assert = require('node:assert/strict');
const { Paris: { Game, board, labels, districts, value, upgradeCost } } = require('./engine.js');

function seeded(seed) {
  let state = seed >>> 0;
  return () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function test(title, run) {
  run();
  console.log('PASS', title);
}
const tiles = kind => board.filter(t => t.kind === kind);
const plot = tiles('plot')[0].i;

// Move to a chosen tile through roll and land, using double ones.
function landOn(g, i) {
  g.active.pos = (i + 70) % 72;
  assert.equal(g.roll().at(-1), i);
  assert.ok(g.land());
  assert.equal(g.active.pos, i);
}

test('72 unique connected spaces, six districts, 36 plots and bilingual labels', () => {
  assert.equal(board.length, 72);
  assert.equal(new Set(board.map(t => t.x + ',' + t.y)).size, 72);
  assert.equal(tiles('plot').length, 36);
  assert.equal(districts.length, 6);
  for (let d = 0; d < districts.length; d++) {
    assert.equal(tiles('plot').filter(t => t.district === d).length, 6);
  }
  for (const [i,t] of board.entries()) {
    const next = board[(i+1)%72];
    assert.equal(t.i, i);
    assert.equal(Math.abs(t.x-next.x), 1);
    assert.equal(Math.abs(t.y-next.y), 1);
    assert.equal(t.price > 0, t.kind === 'plot');
    for (const line of [labels[t.kind],t.label]) {
      assert.match(line[0], /[\u4E00-\u9FFF]/u);
      assert.match(line[1], /[a-z]/i);
    }
  }
  assert.equal(tiles('station').length, 4);
  for (const t of tiles('station')) assert.equal(board[(t.i+18)%72].kind, 'station');
});

test('dice bounds, one-time taxi, wraparound, phase and repeated-input guards', () => {
  const g = new Game(() => 0);
  for (const invalid of [-1, 2.5, 7, '2', NaN]) assert.equal(g.roll(invalid), false);
  assert.equal(g.land(), false);
  assert.equal(g.next(), false);
  g.active.pos = 71;
  g.active.distance = 71;
  const cash = g.active.cash;
  assert.deepEqual(g.roll(), [0,1]);
  assert.equal(g.roll(), false);
  assert.equal(g.trade('deposit'), false);
  assert.ok(g.land());
  assert.equal(g.active.distance, 1);
  assert.ok(g.active.cash > cash);
  assert.equal(g.land(), false);
  assert.equal(g.next(), false);
  assert.ok(g.decide(false));
  assert.equal(g.decide(true), false);
  assert.ok(g.next());
  const hi = new Game(() => 1-Number.EPSILON);
  assert.equal(hi.roll().length, 12);
  const taxi = new Game();
  taxi.active.taxi = 0;
  assert.equal(taxi.roll(6), false);
  taxi.active.taxi = 1;
  assert.equal(taxi.roll(6).length, 6);
  assert.equal(taxi.active.taxi, 0);
});

test('property transfer, upgrade cap, district bonus and rent pass', () => {
  const g = new Game(() => 0);
  const owner = g.active;
  const before = g.worth(owner);
  landOn(g, plot);
  assert.equal(g.offer.kind, 'buy');
  assert.ok(g.decide(true));
  assert.deepEqual(g.estate[plot], {owner:0,level:1});
  assert.equal(g.worth(owner), before);
  const rent = g.rent(plot);
  assert.ok(rent > 0);
  assert.ok(g.next());
  const renter = g.active;
  const old = renter.cash;
  const oldOwner = owner.cash;
  renter.shield = 1;
  landOn(g, plot);
  assert.equal(renter.shield, 0);
  assert.equal(renter.cash, old);
  assert.equal(owner.cash, oldOwner);
  assert.ok(g.next());
  const otherCash = g.active.cash;
  assert.equal(g.build(plot), false);
  landOn(g, plot);
  assert.equal(g.active.cash, otherCash-rent);
  assert.equal(owner.cash, oldOwner+rent);
  assert.ok(g.next());
  landOn(g, tiles('gift')[0].i);
  assert.ok(g.next());
  assert.equal(g.active, owner);
  const cash = owner.cash;
  assert.ok(g.build(plot));
  assert.equal(owner.cash, cash-upgradeCost(plot,1));
  assert.equal(g.build(plot), false);
  assert.ok(g.rent(plot)>rent);
  landOn(g, plot);
  assert.equal(g.offer.kind, 'build');
  assert.ok(g.decide(true));
  assert.equal(g.estate[plot].level, 3);
  const upgradedRent = g.rent(plot);
  g.estate[tiles('plot')[1].i] = {owner:owner.id,level:1};
  assert.ok(g.rent(plot)>upgradedRent);
});

test('insufficient funds, shop supplies, sale and express ride', () => {
  const g = new Game(() => 0);
  g.active.cash = board[plot].price - 1;
  landOn(g, plot);
  assert.equal(g.decide(true), false);
  assert.equal(g.estate[plot].owner, -1);
  assert.ok(g.decide(false));
  assert.ok(g.next());
  const tickets = g.active.taxi, passes = g.active.shield;
  landOn(g, tiles('shop')[0].i);
  assert.ok(g.decide(true));
  assert.equal(g.active.taxi, tickets+1);
  assert.equal(g.active.shield, passes+1);
  assert.ok(g.next());
  landOn(g, tiles('auction')[0].i);
  const {i,price} = g.offer;
  assert.ok(price < board[i].price);
  assert.ok(g.decide(true));
  assert.equal(g.estate[i].owner, g.turn);
  assert.ok(g.next());
  landOn(g, tiles('station').at(-1).i);
  const {distance,cash} = g.active;
  const fare = g.offer.price;
  assert.ok(g.decide(true));
  assert.equal(g.active.pos,tiles('station')[0].i);
  assert.equal(g.active.distance,distance);
  assert.equal(g.active.cash,cash-fare);
});

test('savings, stocks, liquidation order, exact payment and insolvency', () => {
  const g = new Game();
  const p = g.active, to = g.players[1];
  const before = g.worth(p);
  for (const a of ['deposit','withdraw','buy','sell','deposit','buy']) {
    assert.ok(g.trade(a));
    assert.equal(g.worth(p), before);
  }
  const balance = p.bank;
  const shares = p.shares;
  g.estate[plot] = {owner:p.id,level:1};
  g.pay(p.cash+1);
  assert.equal(p.bank,balance-1);
  assert.equal(p.shares,shares);
  g.pay(p.bank+1);
  assert.equal(p.bank,0);
  assert.ok(p.shares < shares);
  assert.equal(g.estate[plot].owner,p.id);
  const available = g.cashValue(p) + Math.floor(value(plot,1)/2);
  const otherCash = to.cash;
  assert.equal(g.pay(available,to),available);
  assert.equal(to.cash,otherCash+available);
  assert.equal(g.worth(p),0);
  assert.equal(g.estate[plot].owner,-1);
  assert.equal(p.out,false);
  assert.equal(g.pay(1,to),0);
  assert.ok(p.out);
  assert.equal(to.cash,otherCash+available);
});

test('bank rebates, round interest, partial withdrawal and share sale', () => {
  const g = new Game(() => 0);
  const p = g.active;
  assert.ok(g.trade('deposit'));
  const base = new Game(() => 0);
  const before = base.active.cash;
  const afterDeposit = p.cash;
  for (const game of [g,base]) landOn(game, tiles('bank')[0].i);
  assert.equal((p.cash-afterDeposit)-(base.active.cash-before), p.bank*.05);
  const startBalance = p.bank;
  for(let id=0;id<4;id++){
    if(id>0)landOn(g,tiles('gift')[0].i);
    assert.ok(g.next());
  }
  assert.equal(p.bank,startBalance+Math.floor(startBalance*.01));
  assert.ok(g.trade('withdraw'));
  assert.ok(p.bank>0 && p.bank<1000);
  const remaining = g.worth(p);
  assert.ok(g.trade('withdraw'));
  assert.equal(p.bank,0);
  assert.equal(g.worth(p),remaining);
  assert.equal(g.trade('withdraw'),false);
  for(let n=1;n<5;n++){
    p.shares=n;
    const cash=p.cash;
    assert.ok(g.trade('sell'));
    assert.equal(p.shares,0);
    assert.equal(p.cash,cash+n*g.price);
    assert.equal(g.trade('sell'),false);
  }
});

test('eliminated seats, round end, player bust and last survivor', () => {
  const g = new Game(() => 0,1);
  g.players[1].out=true;
  g.players[3].out=true;
  landOn(g, tiles('clinic')[0].i);
  assert.ok(g.next());
  assert.equal(g.turn,2);
  landOn(g, tiles('clinic')[0].i);
  assert.ok(g.next());
  assert.equal(g.phase,'over');
  assert.equal(g.roll(),false);
  assert.equal(g.next(),false);
  for(const bust of [true,false]){
    const h = new Game(() => 0);
    if(bust) h.active.cash=0;
    else h.players.slice(1).forEach(p => p.out=true);
    landOn(h,tiles('clinic')[0].i);
    assert.ok(h.next());
    assert.equal(h.phase,'over');
    assert.equal(h.ranking()[0].id===0,!bust);
  }
});

function simulate(seed) {
  const g = new Game(seeded(seed));
  let turns = 0;
  const landings = new Set();
  while(g.phase!=='over'){
    assert.ok(++turns <= g.limit*g.players.length, 'turn limit exceeded');
    assert.equal(g.phase,'roll');
    assert.ok(!g.active.out);
    assert.ok(g.roll(g.cpuPrepare()));
    assert.ok(g.land());
    landings.add(board[g.active.pos].kind);
    if(g.phase==='offer') assert.ok(g.decide(g.cpuChoice()));
    assert.equal(g.phase,'end');
    assert.ok(g.next());
    assert.ok(g.round <= g.limit);
    for(const p of g.players){
      for(const n of [p.cash,p.bank,p.shares,p.shield,p.taxi,p.pos,p.distance]) {
        assert.ok(Number.isSafeInteger(n) && n >= 0);
      }
      assert.ok(p.pos<72 && p.distance<72);
    }
    for(const [i,e] of g.estate.entries()){
      if(e.owner === -1) assert.equal(e.level,0);
      else {
        assert.equal(board[i].kind,'plot');
        assert.equal(g.players[e.owner].out,false);
        assert.ok([1,2,3].includes(e.level));
      }
    }
  }
  const rank=g.ranking();
  assert.equal(rank.length,4);
  assert.ok(rank.every(p => g.worth(p)<=g.worth(rank[0])));
  return {turns,landings,winner:rank[0].id,rounds:g.round,early:g.round<g.limit,worth:rank.map(p=>g.worth(p))};
}

test('seeded full matches, including CPU control of the human seat', () => {
  assert.deepEqual(simulate(0),simulate(0));
  const runs=500, wins=[0,0,0,0], coverage=new Set();
  let turns=0, early=0;
  for(let seed=0;seed<runs;seed++){
    const game=simulate(seed);
    turns+=game.turns;
    early+=Number(game.early);
    wins[game.winner]++;
    game.landings.forEach(k=>coverage.add(k));
  }
  assert.deepEqual(coverage,new Set(board.map(t=>t.kind)));
  console.log({runs,turns,wins,early,spaceTypes:coverage.size});
});
