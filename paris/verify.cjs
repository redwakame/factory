'use strict';

// Run offline with node paris/verify.cjs. The engine receives a reproducible
// random stream; no browser storage or network access is required.
const assert = require('node:assert/strict');
const {Paris:{Game,board,districts,types,labels,prices,events,ownerTags}} = require('./engine.js');
const N=board.length;
const tiles=kind=>board.filter(t=>t.kind===kind);
const plot=tiles('plot').find(t=>t.i>3).i;
const shop=tiles('shop')[0].i;
const wrap=i=>(i+N)%N;

function seeded(seed) {
  let state=seed>>>0;
  return ()=> (state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
}

function test(title,run) {
  run();
  console.log('PASS',title);
}

function bilingual([zh,en]) {
  assert.match(zh,/[\u4E00-\u9FFF]/u);
  assert.match(en,/[a-z]/i);
}

// Keep random road encounters out of targeted rule checks.
function clean(limit) {
  const g=new Game(seeded(64),limit);
  g.road.clear();
  g.rng=()=>0;
  return g;
}

function landOn(g,i) {
  g.road.clear();
  g.active.pos=wrap(i-2);
  assert.equal(g.roll().at(-1),i);
  assert.ok(g.land());
}

function skipShop(g) {
  landOn(g,shop);
  assert.equal(g.offer.kind,'shop');
  assert.ok(g.decide(false));
}

// Advance through the other seats using real turn transitions.
function sameSeatAgain(g) {
  const original=g.turn;
  assert.equal(g.phase,'end');
  for(let n=0;n<4;n++){
    assert.ok(g.next());
    assert.equal(g.phase,'roll');
    if(n<3)skipShop(g);
  }
  assert.equal(g.turn,original);
}

test('board indexing, bilingual labels, jail and distinct owner tags',()=>{
  assert.equal(N,40);
  assert.equal(new Set(board.map(t=>t.x+','+t.y)).size,40);
  assert.equal(tiles('plot').length,24);
  assert.equal(districts.length,4);
  for(let d=0;d<4;d++){
    assert.equal(tiles('plot').filter(t=>t.district===d).length,6);
    bilingual(districts[d]);
  }
  assert.deepEqual([0,10,20,30].map(i=>board[i].kind),['start','shop','jail','shop']);
  assert.equal(board[20].kind,'jail');
  for(const [i,t] of board.entries()){
    assert.equal(t.i,i);
    assert.equal(Math.abs(t.x-board[wrap(i+1)].x),1);
    assert.equal(Math.abs(t.y-board[wrap(i+1)].y),1);
    bilingual(t.label);
    bilingual(labels[t.kind]);
    assert.ok(districts[t.district]);
    assert.equal(t.price>0,t.kind==='plot');
  }
  assert.equal(ownerTags.length,4);
  ownerTags.forEach(bilingual);
  for(const lang of [0,1])assert.equal(new Set(ownerTags.map(x=>x[lang])).size,4);
});

test('two dice, exact ticket sums 2 to 12, invalid rolls and duplicate input',()=>{
  for(const target of [1,-1,13,2.5,'2',NaN]){
    const g=clean();
    g.active.taxi=1;
    assert.equal(g.roll(target),false);
    assert.equal(g.active.taxi,1);
    assert.equal(g.phase,'roll');
  }
  for(let target=2;target<=12;target++){
    const g=clean();
    const p=g.active;
    p.taxi=0;
    assert.equal(g.roll(target),false);
    p.taxi=1;
    const path=g.roll(target);
    assert.equal(g.dice.length,2);
    assert.ok(g.dice.every(n=>Number.isInteger(n)&&n>=1&&n<=6));
    assert.equal(g.dice[0]+g.dice[1],target);
    assert.equal(path.length,target);
    assert.equal(p.taxi,0);
    assert.equal(g.roll(),false);
    assert.equal(g.next(),false);
  }
  for(const [r,total] of [[0,2],[1-Number.EPSILON,12]]){
    const g=clean();
    g.rng=()=>r;
    const tickets=g.active.taxi;
    assert.equal(g.roll(0).length,total);
    assert.equal(g.dice.length,2);
    assert.equal(g.active.taxi,tickets);
  }
  const g=clean();
  assert.equal(g.land(),false);
  landOn(g,plot);
  assert.equal(g.land(),false);
  assert.equal(g.next(),false);
  assert.ok(g.decide(false));
  assert.equal(g.decide(true),false);
});

test('buy only the lot, develop on return, cap at hotel level and charge only on landing',()=>{
  const g=clean();
  const p=g.active;
  const before=p.cash;
  assert.equal(g.decide(true),false);
  landOn(g,plot);
  assert.equal(g.offer.kind,'buy');
  assert.ok(g.decide(true));
  assert.equal(p.cash,before-board[plot].price);
  assert.equal(g.value(plot),board[plot].price);
  assert.equal(g.worth(p),before);
  const stages=['land','house','cafe','hotel'];
  for(const [level,kind] of stages.entries()){
    assert.deepEqual(g.estate[plot],{owner:p.id,kind,level});
    assert.equal(types[kind].rate,[.10,.35,.75,1.50][level]);
    assert.ok(g.rent(plot)>0);
    sameSeatAgain(g);
    assert.equal(g.decide(true),false);
    const cash=p.cash, value=g.value(plot), rent=g.rent(plot);
    landOn(g,plot);
    if(level<3){
      assert.equal(g.offer.kind,'build');
      assert.ok(g.decide(true));
      assert.equal(cash-p.cash,[450,750,1100][level]);
      assert.equal(g.value(plot)-value,cash-p.cash);
      assert.ok(g.rent(plot)>rent);
    }else{
      assert.equal(g.phase,'end');
      assert.equal(g.estate[plot].level,3);
      assert.equal(g.decide(true),false);
    }
  }
});

test('passing a building charges nothing; stopping transfers exactly one rent',()=>{
  for(const [level,kind] of ['land','house','cafe','hotel'].entries()){
    const g=clean();
    const p=g.active, owner=g.players[1], old=owner.cash, cash=p.cash;
    p.shield=0;
    g.estate[plot]={owner:1,kind,level};
    const fee=g.fee(plot);
    assert.equal(fee,g.rent(plot));
    const pass=clean();
    pass.estate[plot]={owner:1,kind,level};
    pass.active.pos=plot-1;
    pass.active.taxi=1;
    const destination=tiles('plot').find(t=>t.i>plot).i;
    pass.roll(destination-plot+1);
    assert.ok(pass.land());
    assert.equal(pass.players[1].cash,old);
    assert.equal(pass.active.cash,cash);
    landOn(g,plot);
    assert.equal(p.cash,cash-fee);
    assert.equal(owner.cash,old+fee);
    assert.equal(g.land(),false);
    assert.equal(owner.cash,old+fee);
  }
});

test('declining an upgrade and insufficient cash leave the property unchanged',()=>{
  const g=clean();
  g.active.cash=board[plot].price-1;
  landOn(g,plot);
  assert.equal(g.decide(true),false);
  assert.equal(g.estate[plot].owner,-1);
  assert.ok(g.decide(false));
  sameSeatAgain(g);
  assert.equal(g.active.cash,board[plot].price-1,'unexpected salary');
  g.estate[plot]={owner:0,level:1,kind:'house'};
  landOn(g,plot);
  assert.ok(g.decide(false));
  assert.equal(g.estate[plot].level,1);
});

test('shop purchases charge once, reject invalid items and require exact funds',()=>{
  assert.equal(Object.keys(prices).length,8);
  for(const [key,price] of Object.entries(prices)){
    const g=clean(), p=g.active;
    const n=p[key];
    p.cash=price-1;
    landOn(g,shop);
    assert.equal(g.decide(key),false);
    assert.equal(g.decide('bogus'),false);
    assert.equal(p[key],n);
    assert.equal(p.cash,price-1);
    p.cash=price;
    assert.ok(g.decide(key));
    assert.equal(g.decide(key),false);
    assert.equal(p[key],n+1);
    assert.equal(p.cash,0);
    assert.equal(p.out,false);
  }
  const lucky=clean();
  lucky.bless('luck');
  const cash=lucky.active.cash;
  landOn(lucky,shop);
  assert.ok(lucky.decide('taxi'));
  assert.equal(lucky.active.cash,cash-Math.round(prices.taxi*.75));
});

test('one item per turn, sweep priorities and reversing for only one move',()=>{
  const g=clean(),p=g.active;
  p.pos=4;
  assert.equal(g.use('sweep'),false);
  assert.equal(g.use('unknown'),false);
  assert.equal(p.sweep,1);
  g.blocks.set(9,1);g.blocks.set(6,2);
  assert.ok(g.use('sweep'));
  assert.equal(g.blocks.has(6),false);
  assert.equal(g.blocks.get(9),1);
  assert.equal(p.sweep,0);
  assert.equal(g.use('reverse'),false);
  assert.equal(g.roll(2),false);
  g.blocks.clear();
  skipShop(g);
  sameSeatAgain(g);
  p.pos=6;
  assert.ok(g.use('reverse'));
  assert.deepEqual(g.roll(),[5,4]);
  assert.ok(g.land());
  assert.ok(g.decide(false));
  sameSeatAgain(g);
  g.road.clear();
  assert.deepEqual(g.roll(),[5,6]);
  const cursed=clean();
  cursed.bless('jinx');
  cursed.blocks.set(2,1);
  assert.ok(cursed.use('sweep'));
  assert.equal(cursed.active.spirit,null);
  assert.ok(cursed.blocks.has(2));
});

test('player blocks stop even the placer, settle the destination once and expire',()=>{
  const g=clean(), p=g.active;
  const inventory=p.barrier;
  for(const i of [0,13,39,-1,40,2.5])assert.equal(g.use('barrier',i),false);
  g.road.set(1,'barrier');
  assert.equal(g.use('barrier',1),false);
  assert.equal(p.barrier,inventory);
  g.road.clear();
  assert.ok(g.use('barrier',1));
  assert.equal(g.blocks.get(1),0);
  assert.equal(p.barrier,inventory-1);
  assert.equal(g.use('barrier',2),false);
  assert.deepEqual(g.roll(),[1]);
  assert.ok(g.land());
  assert.equal(p.pos,1);
  assert.equal(g.blocks.has(1),false);
  assert.equal(g.offer.kind,'buy');
  assert.ok(g.decide(true));
  assert.equal(g.decide(true),false);
  assert.equal(g.estate[1].owner,p.id);
  const h=clean();
  h.active.pos=39;
  assert.ok(h.use('barrier',11));
  assert.equal(h.blocks.get(11),0);
});

test('jail relocation, release options and one skipped turn',()=>{
  for(const method of ['wait','bail','ticket']){
    const g=clean(), p=g.active;
    g.arrest();
    assert.equal(p.pos,20);
    assert.equal(p.jail,1);
    assert.equal(g.roll(),false);
    assert.equal(g.use('flight',0),false);
    assert.equal(g.release('ticket'),false);
    p.bail=1;
    p.cash=449;
    assert.equal(g.release('bail'),false);
    p.cash=500;
    assert.ok(g.release(method));
    assert.equal(g.release('ticket'),false);
    assert.equal(p.cash,method==='bail'?50:500);
    assert.equal(p.bail,method==='ticket'?0:1);
    assert.equal(p.jail,0);
    if(method==='wait'){
      assert.equal(g.roll(),false);
      sameSeatAgain(g);
    }
    assert.ok(g.roll());
  }
});

test('flying skips crossings, mystery gift supplies two items, shields stay automatic',()=>{
  for(const district of [1,2,3]){
    const g=clean(),p=g.active;
    const {cash,flight}=p;
    for(const bad of [0,4,-1,1.5])assert.equal(g.use('flight',bad),false);
    assert.ok(g.use('flight',district));
    assert.equal(p.pos,district*10);
    assert.equal(p.flight,flight-1);
    assert.equal(p.cash,cash);
    assert.equal(p.totals.lap,0);
    assert.equal(g.use('gift'),false);
    assert.equal(g.roll(3),false);
  }
  const g=clean(), p=g.active;
  const inventory=()=>Object.keys(prices).reduce((n,key)=>n+p[key],0);
  p.shield=1;
  const count=inventory(),gifts=p.gift;
  assert.ok(g.use('gift'));
  assert.equal(inventory(),count+1); // Exchange one gift for two items.
  assert.equal(p.gift,gifts-1);
  const old=p.cash;
  g.estate[plot]={owner:1,level:3,kind:'hotel'};
  landOn(g,plot);
  assert.equal(p.cash,old);
  assert.equal(p.shield,0);
  assert.equal(g.players[1].totals.rent,0);
});

test('one street event per district, two good and two bad, refresh after two rounds',()=>{
  const check=g=>{
    const pos=[...g.road.keys()],kinds=[...g.road.values()];
    assert.equal(pos.length,4);
    assert.deepEqual(new Set(pos.map(i=>board[i].district)),new Set([0,1,2,3]));
    assert.ok(pos.every(i=>i%10!==0&&!g.blocks.has(i)&&g.players.every(p=>p.pos!==i)));
    assert.equal(kinds.filter(k=>k==='barrier').length,1);
    assert.equal(kinds.filter(k=>k==='redlight').length,1);
    assert.equal(kinds.filter(k=>['kit','star','envelope'].includes(k)).length,2);
  };
  for(let seed=0;seed<32;seed++){
    const g=new Game(seeded(seed));
    check(g);
    const old=new Map(g.road);
    for(let turn=0;turn<8;turn++){
      // Choose a vacant plot with a clear approach, leaving all markers intact.
      const destination=tiles('plot').find(t=>t.i>1&&!old.has(t.i)&&!old.has(t.i-1)).i;
      g.active.pos=destination-2;
      assert.deepEqual(g.roll(2),[destination-1,destination]);
      assert.ok(g.land());
      assert.ok(g.decide(false));
      assert.ok(g.next());
      if(turn<7)assert.deepEqual(g.road,old);
    }
    assert.equal(g.round,3);
    check(g);
    for(const i of old.keys())assert.ok(!g.road.has(i));
    g.blocks.set(1,0);
    g.scatter();
    check(g);
  }
});

test('both spirits persist for three own turns and modify rent',()=>{
  for(const kind of ['luck','jinx']){
    const g=clean(), p=g.active;
    g.estate[plot]={owner:1,level:3,kind:'hotel'};
    landOn(g,tiles(kind)[0].i);
    for(let left=3;left>0;left--){
      const old=p.cash;
      sameSeatAgain(g);
      assert.deepEqual(p.spirit,{kind,left});
      assert.equal(p.cash-old,kind==='luck'?220:-110);
      const factor=kind==='luck' ? 0.5 : 1.35;
      assert.equal(g.fee(plot),Math.round(g.rent(plot)*factor));
      skipShop(g);
    }
    sameSeatAgain(g);
    assert.equal(p.spirit,null);
    assert.equal(g.fee(plot),g.rent(plot));
  }
});

test('a block before an encounter hides it; stopping or arrest preserves a later block',()=>{
  const g=clean();
  g.blocks.set(1,1);
  g.road.set(2,'star');
  assert.deepEqual(g.roll(4),[1]);
  assert.equal(g.roadEvent,null);
  assert.ok(g.land());
  assert.equal(g.road.get(2),'star');
  assert.equal(g.blocks.size,0);
  for(const action of ['stop','rush','collect']){
    const h=clean();
    h.road.set(1,action==='collect'?'envelope':'redlight');
    h.blocks.set(4,1);
    assert.deepEqual(h.roll(6),[1,2,3,4]);
    assert.ok(h.chooseRoad(action));
    assert.ok(h.land());
    assert.equal(h.active.pos,{stop:1,rush:20,collect:4}[action]);
    assert.equal(h.blocks.has(4),action!=='collect');
    assert.equal(h.road.size,0);
  }
});

test('snow halves and rounds up four subsequent moves, then restores full distance',()=>{
  const g=clean();
  const card=events.chance.find(c=>c.choices.some(o=>o.effect==='snow'));
  g.decks.chance.push(card);
  landOn(g,tiles('chance')[0].i);
  assert.ok(g.decide(card.choices.findIndex(c=>c.effect==='snow')));
  for(let left=4;left>=0;left--){
    assert.ok(g.next());
    assert.equal(g.snow,left);
    g.active.pos=0;
    g.road.clear();
    const path=g.roll(5);
    assert.equal(path.length,left?3:5);
    assert.ok(g.land());
    if(left)assert.ok(g.decide(false));
  }
});

test('half-value liquidation, exact payment, insolvency and elimination',()=>{
  const g=clean(), p=g.active, to=g.players[1];
  g.estate[plot]={owner:0,level:2,kind:'cafe'};
  const full=p.cash+Math.floor(g.value(plot)/2), old=to.cash;
  assert.equal(g.pay(full,to),full);
  assert.equal(g.worth(p),0);
  assert.equal(p.out,false);
  assert.equal(g.estate[plot].owner,-1);
  assert.equal(g.pay(1,to),0);
  assert.ok(p.out);
  assert.equal(to.cash,old+full);
  const h=clean();
  h.estate[plot]={owner:1,level:3,kind:'hotel'};
  h.active.cash=1;
  landOn(h,plot);
  assert.equal(h.active.out,true);
  assert.ok(h.next());
  assert.equal(h.phase,'over');
  assert.notEqual(h.ranking()[0].id,0);
});

test('round limit, skip eliminated seats and last survivor',()=>{
  const g=clean(1);
  g.players[1].out=true;
  g.players[3].out=true;
  skipShop(g);
  assert.ok(g.next());
  assert.equal(g.turn,2);
  skipShop(g);
  assert.ok(g.next());
  assert.equal(g.phase,'over');
  assert.equal(g.roll(),false);
  assert.equal(g.next(),false);
  const h=clean();
  h.players.slice(1).forEach(p=>p.out=true);
  skipShop(h);
  assert.ok(h.next());
  assert.equal(h.phase,'over');
  assert.equal(h.ranking()[0].id,0);
});

test('forward laps pay once; reversing across Start or visiting jail does not',()=>{
  const g=clean(), p=g.active;
  const startCash=p.cash;
  landOn(g,1);
  assert.equal(p.cash,startCash+1800);
  assert.equal(p.totals.lap,1800);
  assert.equal(g.land(),false);
  assert.equal(p.cash,startCash+1800);
  const h=clean();
  h.active.pos=1;
  assert.ok(h.use('reverse'));
  assert.deepEqual(h.roll(),[0,39]);
  assert.ok(h.land());
  assert.equal(h.active.totals.lap,0);
  const j=clean();
  landOn(j,20);
  assert.equal(j.active.jail,0);
  assert.equal(j.active.pos,20);
});

test('road choices, blocked double input, reactive use, red lights and free pickups',()=>{
  for(const [kind,action,random,delta,destination] of [
    ['redlight','stop',0,100,1], ['redlight','rush',.34,0,20],
    ['redlight','rush',.35,-260,2], ['barrier','stop',0,0,1],
    ['barrier','sweep',0,0,2], ['kit','collect',0,0,2],
    ['envelope','collect',0,360,2], ['star','collect',0,480,2]
  ]){
    const g=clean(), p=g.active;
    const {cash,sweep,barrier}=p;
    g.road.set(1,kind);
    assert.ok(g.roll(2));
    assert.equal(g.land(),false);
    assert.equal(g.chooseRoad('unknown'),false);
    assert.ok(g.roadChoices().includes(action));
    g.rng=()=>random;
    assert.ok(g.chooseRoad(action));
    assert.equal(g.chooseRoad(action),false);
    if(action==='rush')assert.equal(g.path.at(-1),destination===20?1:2);
    assert.ok(g.land());
    assert.equal(g.land(),false);
    assert.equal(g.road.has(1),false);
    assert.equal(p.pos,destination);
    assert.equal(p.cash,cash+delta);
    assert.equal(p.jail,Number(destination===20));
    assert.equal(p.sweep,sweep-Number(action==='sweep'));
    assert.equal(p.barrier,barrier+Number(kind==='kit'));
  }
});

test('both card decks and every option, invalid/repeated choice and sold-out land',()=>{
  for(const deck of ['chance','fate']){
    const cards=events[deck], g=clean(),i=tiles(deck)[0].i;
    assert.equal(cards.length,30);
    for(const lang of [0,1])assert.equal(new Set(cards.map(c=>c.title[lang])).size,30);
    assert.deepEqual(new Set(cards.map(()=>g.take(deck))),new Set(cards));
    for(const card of cards){
      bilingual(card.title);
      bilingual(card.story);
      assert.equal(card.choices.length,deck==='chance'?2:1);
      for(const [index,choice] of card.choices.entries()){
        bilingual(choice.label);
        const h=clean(),p=h.active;
        h.decks[deck].push(card);
        landOn(h,i);
        assert.equal(h.offer.card,card);
        assert.equal(h.decide(-1),false);
        assert.equal(h.decide(false),false);
        const {effect,amount}=choice, old=p[effect], cash=p.cash;
        assert.ok(h.decide(index));
        assert.equal(h.phase,'end');
        assert.equal(h.decide(index),false);
        switch(effect){
          case 'luck':case 'jinx':assert.deepEqual(p.spirit,{kind:effect,left:3});break;
          case 'risk':assert.equal(p.cash,cash+900);break;
          case 'land':{
            assert.equal(h.plots(p).length,1);
            const full=clean();
            for(const t of tiles('plot'))full.estate[t.i].owner=1;
            full.decks[deck].push(card);
            landOn(full,i);
            assert.ok(full.decide(index));
            assert.equal(full.active.cash,cash+800);
            break;
          }
          case 'boom': case 'slump':{
            const district=board[i].district;
            const local=tiles('plot').find(t=>t.district===district);
            assert.equal(h.market[district].rate,effect==='boom'?1.5:.5);
            assert.equal(h.rent(local.i),Math.round(local.price*types.land.rate*h.market[district].rate));
            for(let n=0;n<3;n++){
              sameSeatAgain(h);
              if(n<2)skipShop(h);
            }
            assert.equal(h.market[district],null);
            break;
          }
          case 'snow':
            assert.equal(h.snow,4);
            break;
          default:assert.equal(p[effect],old+amount);
        }
      }
    }
  }
});

function simulate(seed){
  const g=new Game(seeded(seed));
  const spaces=new Set();
  assert.equal(g.limit,36);
  let turns=0;
  while(g.phase!=='over'){
    assert.ok(++turns<=g.limit*g.players.length,'turn cap exceeded for seed '+seed);
    assert.equal(g.phase,'roll');
    assert.equal(g.active.out,false);
    const target=g.cpuPrepare();
    if(g.phase==='roll'){
      assert.ok(g.roll(target),'roll failed for seed '+seed);
      if(g.roadEvent)assert.ok(g.chooseRoad(g.cpuRoad()));
      assert.ok(g.land());
      spaces.add(board[g.active.pos].kind);
      if(g.phase==='offer')assert.ok(g.decide(g.cpuChoice()),'CPU stuck at '+g.offer?.kind+' seed '+seed);
    }
    assert.equal(g.phase,'end');
    assert.ok(g.next());
    for(const p of g.players){
      for(const key of ['cash','pos','jail',...Object.keys(prices)]){
        assert.ok(Number.isSafeInteger(p[key])&&p[key]>=0,key+' invalid on seed '+seed);
      }
      assert.ok(p.pos<N);
      if(p.spirit)assert.ok([1,2,3].includes(p.spirit.left));
    }
    for(const [i,e] of g.estate.entries()){
      if(e.owner<0)assert.equal(e.level,0);
      else{
        assert.equal(board[i].kind,'plot');
        assert.equal(g.players[e.owner].out,false);
      }
      assert.equal(e.kind,['land','house','cafe','hotel'][e.level]);
    }
  }
  const rank=g.ranking();
  assert.equal(rank.length,4);
  assert.ok(rank.every(p=>g.worth(p)<=g.worth(rank[0])));
  assert.equal(g.players.reduce((s,p)=>s+p.totals.rent-p.totals.fees,0),0);
  return {turns,spaces,winner:rank[0].id,early:g.round<g.limit,worth:g.players.map(p=>g.worth(p))};
}

test('seeded full games with CPU control of all seats',()=>{
  assert.deepEqual(simulate(0),simulate(0));
  const runs=500, wins=[0,0,0,0], worth=[0,0,0,0], coverage=new Set();
  let turns=0, early=0;
  for(let seed=0;seed<runs;seed++){
    const g=simulate(seed);
    turns+=g.turns;
    early+=Number(g.early);
    wins[g.winner]++;
    g.worth.forEach((n,i)=>worth[i]+=n);
    g.spaces.forEach(k=>coverage.add(k));
  }
  assert.deepEqual(coverage,new Set(board.map(t=>t.kind)));
  console.log({runs,turns,wins,meanWorth:worth.map(n=>Math.round(n/runs)),early,spaceTypes:coverage.size});
});
