'use strict';

// Run with node paris/verify.cjs. Tests exercise the game's real rules, with
// an injected PRNG and no browser, persistent data, or external dependencies.
const assert = require('node:assert/strict');
const { Paris: { Game, board, labels, districts, types, events, prices } } = require('./engine.js');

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
  g.road.clear();
  g.active.pos = (i + 70) % 72;
  assert.equal(g.roll().at(-1), i);
  assert.ok(g.land());
  assert.equal(g.active.pos, i);
}

// Finish the current seat's turn and pass the other three over safe spaces.
function sameSeatAgain(g) {
  const start = g.turn;
  assert.ok(g.next());
  for (let seat = 0; seat < 3; seat++) {
    landOn(g, tiles('gift')[0].i);
    assert.ok(g.next());
  }
  assert.equal(g.turn,start);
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
  assert.equal(g.active.taxi,2);
  g.active.pos = 71;
  g.active.distance = 71;
  g.road.clear();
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
  assert.deepEqual(new Set(g.options(plot).map(o=>o.kind)),new Set(Object.keys(types)));
  assert.ok(g.decide('hotel'));
  assert.deepEqual(g.estate[plot], {owner:0,kind:'hotel',level:1});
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
  assert.equal(g.construct(plot,'hotel'), false);
  landOn(g, plot);
  assert.equal(g.active.cash, otherCash-rent);
  assert.equal(owner.cash, oldOwner+rent);
  assert.ok(g.next());
  landOn(g, tiles('gift')[0].i);
  assert.ok(g.next());
  assert.equal(g.active, owner);
  const cash = owner.cash;
  assert.equal(g.construct(plot,'cafe'),false);
  assert.ok(g.construct(plot,'hotel'));
  assert.equal(owner.cash, cash-types.hotel.cost[2]);
  assert.equal(g.construct(plot,'hotel'), false);
  assert.ok(g.rent(plot)>rent);
  landOn(g, plot);
  assert.equal(g.offer.kind, 'build');
  assert.ok(g.decide('hotel'));
  assert.equal(g.estate[plot].level, 3);
  assert.deepEqual(g.options(plot),[]);
  const upgradedRent = g.rent(plot);
  g.estate[tiles('plot')[1].i] = {owner:owner.id,kind:'house',level:1};
  assert.ok(g.rent(plot)>upgradedRent);
});

test('vacant land develops once per turn; salary and house revenue start next turn', () => {
  const g = new Game(() => 0);
  const p = g.active;
  const before = g.worth(p);
  landOn(g, plot);
  assert.ok(g.decide('land'));
  assert.deepEqual(g.estate[plot], {owner:p.id,level:0,kind:'land'});
  assert.equal(g.value(plot),board[plot].price);
  assert.equal(g.income(p),0);
  assert.equal(p.totals.salary,0);
  sameSeatAgain(g);
  assert.equal(g.worth(p),before+320);
  assert.equal(p.totals.salary,320);
  assert.ok(g.construct(plot,'house'));
  assert.equal(g.value(plot),board[plot].price+types.house.cost[1]);
  assert.equal(g.income(p),types.house.income[1]);
  assert.equal(p.totals.income,0);
  const cash=p.cash;
  landOn(g,tiles('gift')[0].i);
  sameSeatAgain(g);
  assert.equal(p.cash, cash+320+g.income(p));
  assert.equal(p.totals.income,g.income(p));
});

test('crossing a café charges tolls only; stopping charges rent only', () => {
  for(const kind of ['cafe','house','hotel','land']){
    const g = new Game(() => 0);
    const p=g.active, owner=g.players[1];
    g.estate[plot]={owner:1,kind,level:kind==='land'?0:1};
    const orig=p.cash,old=owner.cash;
    const {pass,rent}=g.current(plot);
    assert.ok(rent>0);
    assert.equal(pass,kind==='cafe'?types.cafe.pass[1]:0);
    p.shield=1;
    landOn(g,plot+1);
    assert.equal(p.cash,orig-pass);
    assert.equal(owner.cash,old+pass);
    assert.equal(p.shield,1);
    assert.equal(owner.totals.pass,pass);
    assert.equal(owner.totals.rent,0);
    assert.equal(p.totals.fees,pass);
    assert.ok(g.next());
    assert.equal(g.next(),false);
    landOn(g,plot+1);
    assert.equal(owner.cash,old+pass);
    assert.ok(g.next());
    landOn(g,plot);
    assert.equal(owner.totals.pass,pass);
    assert.equal(owner.totals.rent,rent);
    assert.equal(g.active.totals.fees,rent);
    assert.equal(owner.cash,old+pass+rent);
  }
  // Cash runs out in transit. The remaining path and endpoint cannot settle.
  const g = new Game(() => 0);
  g.road.clear();
  g.active.cash=1;
  g.active.pos=plot-1;
  g.estate[plot]={owner:1,kind:'cafe',level:1};
  g.roll();
  assert.ok(g.land());
  assert.ok(g.active.out);
  assert.equal(g.active.pos,plot);
  assert.equal(g.players[1].totals.pass,1);
  assert.equal(g.active.spirit,null);
});

test('cash reserve protects optional spending and yields to mandatory charges', () => {
  const g = new Game(() => 0);
  assert.equal(g.setReserve(-1),false);
  assert.ok(g.setReserve(2000));
  g.active.cash=2000;
  assert.equal(g.available(),0);
  assert.equal(g.trade('deposit'),false);
  assert.equal(g.trade('buy'),false);
  landOn(g,plot);
  assert.equal(g.decide('land'),false);
  assert.ok(g.decide(false));
  assert.equal(g.pay(100),100);
  assert.equal(g.available(),0);
  assert.equal(g.active.cash,1900);
  const w = new Game(() => 0);
  w.active.cash=0;
  assert.ok(w.work());
  assert.ok(w.active.cash>0);
  assert.equal(w.roll(),false);
  sameSeatAgain(w);
  assert.ok(w.work());
  sameSeatAgain(w);
  w.active.cash=0;
  assert.equal(w.work(),false);
});

test('jail blocks voluntary actions until bail, jail pass or one missed turn', () => {
  for(const how of ['ticket','bail','wait']){
    const g = new Game(() => 0);
    const p=g.active;
    landOn(g,tiles('jail')[0].i);
    assert.equal(p.jail,1);
    assert.equal(g.release('bail'),false);
    sameSeatAgain(g);
    assert.equal(g.roll(),false);
    assert.equal(g.trade('buy'),false);
    assert.equal(g.release('ticket'),false);
    p.bail=1;
    const cash=p.cash;
    assert.ok(g.release(how));
    assert.equal(p.jail,0);
    assert.equal(p.cash,cash-(how==='bail'?450:0));
    assert.equal(p.bail,how==='ticket'?0:1);
    assert.equal(g.release('ticket'),false);
    if(how==='wait'){
      assert.equal(g.roll(),false);
      sameSeatAgain(g);
    }
    assert.ok(g.roll());
  }
});

test('both spirits apply exactly three own turns, including cash and rent effects', () => {
  for(const kind of ['luck','jinx']){
    const g = new Game(() => 0);
    const p=g.active;
    g.estate[plot]={owner:1,kind:'hotel',level:1};
    const initial=p.cash;
    landOn(g,tiles(kind)[0].i);
    assert.equal(p.cash,initial);
    for(let left=3;left;left--){
      const old=p.cash;
      sameSeatAgain(g);
      assert.deepEqual(p.spirit,{kind,left});
      assert.equal(p.cash,old+320+(kind==='luck'?220:-110));
      const multiplier = kind==='luck' ? 0.5 : 1.35;
      assert.equal(g.fee(plot,'rent'),Math.round(g.rent(plot)*multiplier));
      g.estate[plot].kind='cafe';
      assert.equal(g.fee(plot,'pass'),Math.round(g.current(plot).pass*multiplier));
      g.estate[plot].kind='hotel';
      landOn(g,tiles('gift')[0].i);
    }
    const old=p.cash;
    sameSeatAgain(g);
    assert.equal(p.spirit,null);
    assert.equal(p.cash,old+320);
    assert.equal(g.fee(plot,'rent'),g.rent(plot));
  }
});

test('card decks, bilingual text, all effects and invalid/repeated choices', () => {
  const bilingual=lines=>{
    assert.match(lines[0],/[\u4E00-\u9FFF]/u);
    assert.match(lines[1],/[a-z]/i);
  };
  for(const deck of ['chance','fate']){
    const cards=events[deck], shuffled=new Game(seeded(7));
    assert.ok(cards.length>=15);
    const draw=cards.map(()=>shuffled.take(deck));
    assert.equal(new Set(draw).size,cards.length);
    assert.notEqual(shuffled.take(deck),draw.at(-1));
    for(const card of cards){
      bilingual(card.title);
      bilingual(card.story);
      assert.ok(card.choices.length>0);
      for(const [index,choice] of card.choices.entries()){
        bilingual(choice.label);
        const g = new Game(() => 0);
        g.decks[deck].push(card);
        landOn(g,tiles(deck)[0].i);
        assert.equal(g.offer.card,card);
        assert.equal(g.decide(-1),false);
        assert.equal(g.decide(false),false);
        const {effect,amount}=choice;
        const p=g.active, old=p[effect];
        const cash=p.cash;
        assert.ok(g.decide(index));
        assert.equal(g.phase,'end');
        assert.equal(g.decide(index),false);
        if(effect==='luck'||effect==='jinx')assert.deepEqual(p.spirit,{kind:effect,left:3});
        else if(effect==='risk')assert.equal(p.cash,cash+900);
        else assert.equal(p[effect],old+amount);
      }
    }
  }
});

test('insufficient funds, sale and express ride', () => {
  const g = new Game(() => 0);
  g.active.cash = board[plot].price - 1;
  landOn(g, plot);
  assert.equal(g.decide('land'), false);
  assert.equal(g.estate[plot].owner, -1);
  assert.ok(g.decide(false));
  assert.ok(g.next());
  landOn(g, tiles('auction')[0].i);
  const {i,price} = g.offer;
  const before = g.active.cash;
  assert.ok(price < board[i].price);
  assert.ok(g.decide('land'));
  assert.equal(g.active.cash,before-price);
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
  g.estate[plot] = {owner:p.id,kind:'house',level:1};
  g.pay(p.cash+1);
  assert.equal(p.bank,balance-1);
  assert.equal(p.shares,shares);
  g.pay(p.bank+1);
  assert.equal(p.bank,0);
  assert.ok(p.shares < shares);
  assert.equal(g.estate[plot].owner,p.id);
  const available = g.cashValue(p) + Math.floor(g.value(plot)/2);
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

test('road distribution, occupied spaces and two-round refresh', () => {
  const kinds = ['poop','barrier','redlight','envelope','kit','star'];
  function check(g){
    assert.equal(g.road.size,12);
    for(const p of g.players)assert.equal(g.road.has(p.pos),false);
    for(const half of [0,36]){
      const group=[...g.road].filter(([i])=>i>=half && i<half+36);
      assert.deepEqual(group.map(([,k])=>k).sort(),kinds.slice().sort());
      assert.equal(new Set(group.map(([i])=>Math.floor(i/6))).size,6);
      assert.ok(group.every(([i])=>i%6!==0));
    }
  }
  for(let seed=0;seed<40;seed++){
    const g=new Game(seeded(seed));
    check(g);
    const initial=new Map(g.road);
    // Tile 36 never hosts a road event. Move there to avoid consuming one
    // while testing the round transition independently of board resolution.
    for(let turn=0;turn<8;turn++){
      g.active.pos=35;
      assert.deepEqual(g.roll(1),[36]);
      assert.ok(g.land());
      assert.ok(g.next());
      if(turn<7)assert.deepEqual(g.road,initial);
    }
    assert.equal(g.round,3);
    check(g);
    for (const i of initial.keys())assert.equal(g.road.has(i),false);
    // Even in a crowded sector there is exactly one free slot.
    g.players.forEach((p,i)=>{p.pos=i+1;});
    g.scatter();
    check(g);
    assert.ok(g.road.has(5));
  }
});

// Place an encounter on step one. The endpoint (luck, tile 2) has no
// immediate cash effect; use a different endpoint for spirit checks.
function roadGame(kind, from=0){
  const g = new Game(() => 0);
  g.active.pos=from;
  g.road.clear();
  g.road.set(from+1,kind);
  return g;
}
function resolveRoad(g, action, random=0){
  const start=g.active.pos;
  assert.deepEqual(g.roll(),[start+1,start+2]);
  assert.equal(g.roadEvent.i,start+1);
  assert.equal(g.land(),false);
  assert.equal(g.chooseRoad('invalid'),false);
  assert.ok(g.roadChoices().includes(action));
  assert.ok(g.chooseRoad(action));
  assert.equal(g.chooseRoad(action),false);
  assert.equal(g.active.pos,start);
  g.rng=()=>random;
  assert.ok(g.land());
  assert.equal(g.roadEvent,null);
  assert.equal(g.road.has(start+1),false);
  assert.equal(g.land(),false);
  assert.equal(g.chooseRoad(action),false);
  assert.equal(g.active.pos,start+(action==='stop'?1:2));
}

test('first encounter only; cleaning, detours, red light outcomes and collection', () => {
  for(const [kind,action,delta,random,jail] of [
    ['poop','step',-150,0,0],['poop','sweep',0,0,0],['poop','detour',0,0,0],
    ['barrier','stop',0,0,0],['barrier','sweep',0,0,0],['barrier','detour',0,0,0],
    ['redlight','stop',100,0,0],['redlight','rush',0,.349,1],
    ['redlight','rush',-260,.35,0],['redlight','detour',0,0,0],
    ['envelope','collect',360,0,0],['star','collect',480,0,0]
  ]){
    const g=roadGame(kind),p=g.active;
    const {cash,sweep,taxi}=p;
    g.road.set(2,'kit');
    resolveRoad(g,action,random);
    assert.equal(g.road.get(2),'kit');
    assert.equal(p.cash,cash+delta);
    assert.equal(p.jail,jail);
    assert.equal(p.sweep,sweep-Number(action==='sweep'));
    assert.equal(p.taxi,taxi-Number(action==='detour'));
    assert.equal(p.distance,action==='stop'?1:2);
  }
  const g=roadGame('barrier');
  g.active.sweep=0;
  g.active.taxi=1;
  g.roll(2);
  assert.deepEqual(g.roadChoices(),['stop']);
  assert.equal(g.chooseRoad('sweep'),false);
  assert.equal(g.chooseRoad('detour'),false);
  assert.equal(g.active.taxi,0);
});

test('roadblock on a café triggers either stopping rent or passing toll, never both', () => {
  for(const action of ['stop','sweep','detour']){
    const g=roadGame('barrier'),p=g.active, owner=g.players[1];
    g.estate[1]={owner:1,kind:'cafe',level:2};
    const {rent,pass}=g.current(1);
    const cash=p.cash, bank=owner.cash;
    resolveRoad(g,action);
    const due=action==='stop'?rent:pass;
    assert.equal(p.cash,cash-due);
    assert.equal(owner.cash,bank+due);
    assert.equal(owner.totals.rent,action==='stop'?rent:0);
    assert.equal(owner.totals.pass,action==='stop'?0:pass);
    assert.equal(p.totals.fees,due);
  }
});

test('free kits, lucky star and broom remove Jinx, single pre-roll restock within reserve', () => {
  for(const [index,item] of ['sweep','shield','taxi','bail'].entries()){
    const g=roadGame('kit');
    const p=g.active,before={...p};
    resolveRoad(g,'collect',index/4);
    assert.equal(p.cash,before.cash);
    for(const k of Object.keys(prices))assert.equal(p[k],before[k]+Number(k===item));
    assert.equal(g.shopItem(item),false);
    const h=new Game(() => 0),q=h.active;
    const n=q[item],cost=prices[item];
    q.cash=q.reserve+cost-1;
    assert.equal(h.shopItem(item),false);
    q.cash++;
    assert.equal(h.shopItem('invalid'),false);
    assert.ok(h.shopItem(item));
    assert.equal(q[item],n+1);
    assert.equal(q.cash,q.reserve);
    q.cash+=2000;
    assert.equal(h.shopItem('bail'),false);
    landOn(h,tiles('gift')[0].i);
    sameSeatAgain(h);
    assert.ok(h.shopItem('bail'));
  }
  const star=roadGame('star',2),p=star.active;
  star.bless('jinx');
  const old=p.cash;
  resolveRoad(star,'collect');
  assert.equal(p.cash,old);
  assert.equal(p.spirit,null);
  const broom=new Game(() => 0);
  assert.equal(broom.sweepJinx(),false);
  broom.bless('jinx');
  assert.ok(broom.sweepJinx());
  assert.equal(broom.active.sweep,0);
  assert.equal(broom.active.spirit,null);
  broom.bless('jinx');
  assert.equal(broom.sweepJinx(),false);
  assert.equal(broom.active.spirit.kind,'jinx');
});

test('shop bundle respects reserve, responds to an offer budget change and settles once', () => {
  const g=new Game(() => 0),p=g.active;
  const {taxi,shield}=p;
  landOn(g,tiles('shop')[0].i);
  const {price}=g.offer;
  p.cash=p.reserve+price-1;
  const cash=p.cash;
  assert.equal(g.decide(true),false);
  assert.equal(p.cash,cash);
  assert.ok(g.setReserve(0));
  assert.ok(g.decide(true));
  assert.equal(g.decide(true),false);
  assert.equal(p.taxi,taxi+1);
  assert.equal(p.shield,shield+1);
  assert.equal(p.cash,cash-price);
});

function simulate(seed) {
  const g = new Game(seeded(seed));
  let turns = 0;
  const landings = new Set();
  while(g.phase!=='over'){
    assert.ok(++turns <= g.limit*g.players.length, 'turn limit exceeded');
    assert.equal(g.phase,'roll');
    assert.ok(!g.active.out);
    const steps = g.cpuPrepare();
    if (g.phase==='roll') {
      assert.ok(g.roll(steps));
      if(g.roadEvent) assert.ok(g.chooseRoad(g.cpuRoad()));
      assert.ok(g.land());
      landings.add(board[g.active.pos].kind);
      if(g.phase==='offer') assert.ok(g.decide(g.cpuChoice()),'Cannot decide '+g.offer?.kind+' seed '+seed);
    }
    assert.equal(g.phase,'end');
    assert.ok(g.next());
    assert.ok(g.round <= g.limit);
    for(const p of g.players){
      for(const n of [p.cash,p.bank,p.shares,p.shield,p.taxi,p.sweep,p.pos,p.distance,p.jail,p.bail,p.work,...Object.values(p.totals)]) {
        assert.ok(Number.isSafeInteger(n) && n >= 0);
      }
      if (p.spirit) assert.ok(['luck','jinx'].includes(p.spirit.kind) && [1,2,3].includes(p.spirit.left));
      assert.ok(p.pos<72 && p.distance<72);
    }
    for(const [i,e] of g.estate.entries()){
      if(e.owner === -1) assert.equal(e.level,0);
      else {
        assert.equal(board[i].kind,'plot');
        assert.equal(g.players[e.owner].out,false);
        assert.ok(types[e.kind]);
        if(e.kind==='land')assert.equal(e.level,0);
        else assert.ok([1,2,3].includes(e.level));
      }
    }
  }
  const rank=g.ranking();
  assert.equal(rank.length,4);
  assert.ok(rank.every(p => g.worth(p)<=g.worth(rank[0])));
  const collected = g.players.reduce((sum,p)=>sum+p.totals.rent+p.totals.pass,0);
  assert.equal(collected,g.players.reduce((sum,p)=>sum+p.totals.fees,0));
  return {turns,landings,winner:rank[0].id,rounds:g.round,early:g.round<g.limit,worth:g.players.map(p=>g.worth(p))};
}

test('seeded full matches, including CPU control of the human seat', () => {
  assert.deepEqual(simulate(0),simulate(0));
  const runs=500, wins=[0,0,0,0], worth=[0,0,0,0], coverage=new Set();
  let turns=0, early=0;
  for(let seed=0;seed<runs;seed++){
    const game=simulate(seed);
    turns+=game.turns;
    early+=Number(game.early);
    wins[game.winner]++;
    game.worth.forEach((n,i)=>worth[i]+=n);
    game.landings.forEach(k=>coverage.add(k));
  }
  assert.deepEqual(coverage,new Set(board.map(t=>t.kind)));
  console.log({runs,turns,wins,meanWorth:worth.map(n=>Math.round(n/runs)),early,spaceTypes:coverage.size});
});
