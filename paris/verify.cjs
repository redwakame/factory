'use strict';

// Run offline with node paris/verify.cjs. The engine receives a reproducible
// random stream; no browser storage or network access is required.
const assert = require('node:assert/strict');
const {Paris, Egypt, Japan} = require('./engine.js');
const chapters=[Paris,Egypt,Japan];
const routes=require('./routes.js');
const priceList=rules=>rules.board.map(t=>t.price).sort((a,b)=>a-b);
const geometry=rules=>rules.board.map(({x,y})=>({x,y}));
assert.equal(new Set(chapters.map(r=>JSON.stringify(geometry(r)))).size,3);
assert.deepEqual(chapters.map(r=>r.chapter),['paris','egypt','japan']);
assert.deepEqual(Egypt.districts.map(d=>d[1]),['Cairo','Giza','Luxor','Aswan']);
assert.equal(Egypt.euro(1800),'E£1,800');
assert.equal(Paris.euro(1800),'€1,800');
assert.equal(Japan.euro(1800),'¥1,800');
assert.deepEqual(Japan.districts,[['京都','Kyoto'],['奈良','Nara'],['大阪','Osaka'],['東京','Tokyo']]);
assert.deepEqual(Japan.landmarks.map(d=>d[0]),['金閣寺','東大寺','大阪城','東京鐵塔']);
assert.deepEqual(Japan.levels.slice(1).map(k=>Japan.types[k].name[0]),['町屋','茶屋','溫泉旅館']);
assert.equal(Japan.events,require('./japan-events.js').JapanEvents);
assert.deepEqual(Japan.prices,Paris.prices);
for(const lang of [0,1]){
  assert.ok(Japan.effectText({effect:'cash',amount:-500},lang).includes('¥500'));
  assert.ok(Japan.effectText({effect:'land'},lang).includes('¥800'));
}
for(const deck of ['chance','fate']){
  const outcomes=cards=>cards.map(c=>c.choices.map(({effect,amount})=>[effect,amount]));
  for(const chapter of [Egypt,Japan]){
    assert.deepEqual(outcomes(chapter.events[deck]),outcomes(Paris.events[deck]));
  }
  // Each map needs its own story, even when the choices have equal cash values.
  for(const lang of [0,1])for(const field of ['title','story','dog']){
    const texts=new Set();
    for(const chapter of chapters)for(const card of chapter.events[deck]){
      const text=card[field][lang].trim();
      assert.ok(text && !/[<>]/.test(text),field+' missing or unsafe in '+card.title[lang]);
      assert.ok(!texts.has(text),'Repeated '+deck+' '+field+' in '+chapter.chapter+' / '+text);
      texts.add(text);
    }
  }
}
// A landmark changes the visual and the two rents, never the book value.
for(const rules of [Egypt,Japan]){
  assert.deepEqual(priceList(rules),priceList(Paris));
  for(const tile of rules.board){
    assert.deepEqual(tile.landmark,tile.kind==='plot'?rules.landmarks[tile.district]:null);
    for(const l of [0,1])assert.ok(tile.label[l].includes(rules.districts[tile.district][l]));
  }
  for(const d of [0,1,2,3]){
    const g=new rules.Game(()=>0),i=10*d+6;
    g.road.clear();g.walkers.clear();g.pickup=null;
    g.estate[i]={owner:0,level:3,kind:'hotel'};
    const before=g.worth(g.active),rent=g.rent(i);
    g.active.pos=i-2;
    g.roll(2);
    assert.ok(g.land());
    assert.equal(g.estate[i].landmark,true);
    assert.equal(g.worth(g.active),before);
    for(const l of [0,1])assert.ok(g.notice[l].includes(rules.landmarks[d][l]));
    assert.equal(Paris.board[i].landmark,null);
    g.turn=1;
    assert.equal(g.fee(i,true),rent);
    assert.equal(g.fee(i),3*rent);
    g.charge(i,true);
    for(const l of [0,1])assert.ok(g.logs[0].text[l].includes(rules.landmarks[d][l]));
  }
}
// Check the actual SVG and bilingual lines used when a player changes maps.
const actors={};
require('node:vm').runInNewContext(require('node:fs').readFileSync(
  require('node:path').join(__dirname,'mascots.js'),'utf8'),{window:actors});
const reactions='chance fate barrier blocked taxi sweep bail keeper upgrade transfer receive summon summoned landmark swap swapped steal stolen fizzle shield reverse gift luck jinx jail rent fee build buy release redlight'.split(' ');
for(let id=0;id<4;id++){
  const outfits=new Set();
  for(const {chapter} of chapters){
    outfits.add(actors.mascot(id,false,'',chapter));
    for(const kind of reactions)for(const lang of [0,1]){
      assert.ok(actors.parisQuip(id,kind,lang,chapter).trim(),[chapter,id,kind,lang].join(' '));
    }
    const poses=['chance','fate','buy','upgrade','rent'].map(event=>actors.mascot(id,false,'happy',chapter,event));
    assert.equal(new Set(poses).size,poses.length);
    for(const svg of poses)assert.doesNotMatch(svg,/undefined|NaN|Infinity/);
  }
  assert.equal(outfits.size,chapters.length);
}
console.log('PASS chapter outfits, event props and both languages for every seat');
for(const rules of chapters){
  console.log('Testing',rules.chapter);
  verify(rules);
}

function verify({chapter,Game,board,districts,types,labels,prices,events,ownerTags,luckLevel,effectText}) {
const N=board.length;
const tiles=kind=>board.filter(t=>t.kind===kind);
const plot=tiles('plot').find(t=>t.i>3).i;
const shop=tiles('shop')[0].i;
const wrap=i=>(i+N)%N;
const spiritOdds=[['luck',3,.25],['luck',2,.35],['luck',1,.45],['jinx',3,.35]];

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

function checkLot(e,owner,level,landmark=false){
  assert.equal(e.owner,owner);
  assert.equal(e.level,level);
  assert.equal(e.kind,['land','house','cafe','hotel'][level]);
  assert.equal(Boolean(e.landmark),landmark);
}

// Keep random road encounters out of targeted rule checks.
function clean(limit,easy=false) {
  const g=new Game(seeded(64),limit,easy); // Standard inventory unless testing the Beginner deal.
  g.road.clear();
  g.walkers.clear();
  g.pickup=null;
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

function visitWalker(g,kind,i=5) {
  g.walkers.clear();
  g.walkers.set(i,kind);
  landOn(g,i);
  assert.equal(g.walkers.has(i),false);
  assert.deepEqual(g.active.spirit,{kind,left:3});
  assert.equal(g.offer.kind,'buy');
  assert.ok(g.decide(false));
  assert.equal(g.phase,'end');
}

function checkMap(g) {
  for(const [i,k] of g.road){
    assert.ok(k==='barrier'||k==='redlight');
    assert.equal(board[i].kind,'plot');
  }
  if(g.pickup!==null){
    const {i,kind}=g.pickup;
    assert.ok(kind==='envelope'||kind==='kit');
    assert.equal(board[i].kind,'plot');
    assert.equal(g.walkers.has(i)||g.road.has(i),false);
  }
  const kinds=[...g.walkers.values()];
  for(const i of g.walkers.keys()){
    assert.equal(board[i].kind,'plot');
    assert.equal(g.road.has(i),false);
  }
  for(const p of g.players)if(p.spirit){
    assert.ok([1,2,3].includes(p.spirit.left));
    kinds.push(p.spirit.kind);
  }
  assert.ok(kinds.length<=2);
  assert.equal(new Set(kinds).size,kinds.length);
  assert.ok(kinds.every(k=>['luck','jinx','keeper'].includes(k)));
}

// Advance through the other seats using real turn transitions.
function sameSeatAgain(g) {
  const original=g.turn;
  assert.equal(g.phase,'end');
  for(let n=0;n<4;n++){
    assert.ok(g.next());
    assert.equal(g.phase,'roll');
    g.walkers.clear();
    g.pickup=null;
    if(n<3)skipShop(g);
  }
  assert.equal(g.turn,original);
}

test('board indexing, bilingual labels, jail and distinct owner tags',()=>{
  assert.equal(N,40);
  for(const k of Object.keys(types))bilingual(types[k].name);
  assert.equal(new Set(board.map(t=>t.x+','+t.y)).size,40);
  assert.equal(tiles('plot').length,34);
  const [chance,fate]={paris:[2,22],egypt:[7,25],japan:[13,34]}[chapter];
  assert.deepEqual(tiles('chance').map(t=>t.i),[chance]);
  assert.deepEqual(tiles('fate').map(t=>t.i),[fate]);
  for(const i of [5,15,25,35])assert.equal(board[i].kind,i===fate?'fate':'plot');
  assert.deepEqual(geometry({board}),routes[chapter]);
  assert.equal(districts.length,4);
  for(let d=0;d<4;d++){
    assert.equal(tiles('plot').filter(t=>t.district===d).length,9-[chance,fate].filter(i=>Math.floor(i/10)===d).length);
    bilingual(districts[d]);
  }
  assert.deepEqual([0,10,20,30].map(i=>board[i].kind),['start','shop','jail','shop']);
  assert.equal(board[20].kind,'jail');
  for(const [i,t] of board.entries()){
    assert.equal(t.i,i);
    const next=board[wrap(i+1)], dx=Math.abs(t.x-next.x), dy=Math.abs(t.y-next.y);
    if(chapter==='paris')assert.deepEqual([dx,dy],[1,1]);
    else assert.ok(Math.hypot(dx,dy)>0&&Math.hypot(dx,dy)<3,'invalid street edge '+i);
    bilingual(t.label);
    bilingual(labels[t.kind]);
    assert.ok(districts[t.district]);
    assert.equal(t.price>0,t.kind==='plot');
  }
  assert.equal(ownerTags.length,4);
  ownerTags.forEach(bilingual);
  for(const lang of [0,1])assert.equal(new Set(ownerTags.map(x=>x[lang])).size,4);
});

test('only the Beginner player gets the opening extras and three Spirit Calls',()=>{
  const hard=clean(),easy=clean(36,true);
  for(const p of easy.players){
    const base=hard.players[p.id];
    assert.equal(base.summon,0);
    assert.equal(p.summon,p.id===0?3:0);
    for(const k of Object.keys(prices))assert.equal(p[k],base[k]+Number(!p.id));
    assert.equal(p.cash,base.cash);
  }
  assert.ok(!Object.hasOwn(prices,'summon'));
  assert.ok(!easy.trades('swap',1).includes('summon'));
  assert.equal(easy.canUse('summon'),false);
  easy.walkers.set(plot,'keeper');
  easy.active.jail=1;
  assert.equal(easy.use('summon','keeper'),false);
  easy.active.jail=0;
  easy.easy=false;
  assert.equal(easy.use('summon','keeper'),false);
  easy.easy=true;
  assert.equal(easy.use('summon','missing'),false);
  assert.equal(easy.active.summon,3);
  easy.turn=1;
  easy.active.summon=1;
  assert.equal(easy.canUse('summon'),false);
});

test('calling the Hearthkeeper before landing gives a free level on empty or freshly purchased land',()=>{
  for(const owned of [true,false])for(const build of [true,false]){
    const g=clean(36,true),p=g.active;
    if(owned)g.estate[plot].owner=0;
    const funds=build?types.cafe.cost:0;
    p.cash=(owned?0:board[plot].price)+funds;
    g.walkers.set(plot,'keeper');
    g.blocks.set(plot,0);
    assert.ok(g.use('summon','keeper'));
    assert.equal(g.walkers.size,0);
    assert.equal(g.blocks.has(plot),true);
    assert.equal(p.summon,2);
    assert.equal(g.use('summon','keeper'),false);
    landOn(g,plot);
    if(!owned)assert.ok(g.decide(true));
    checkLot(g.estate[plot],0,1);
    assert.equal(p.cash,funds);
    assert.ok(g.offer.blessed);
    assert.equal(g.offer.price,types.cafe.cost);
    assert.ok(g.decide(build));
    assert.equal(g.phase,'end');
    checkLot(g.estate[plot],0,build?2:1);
    assert.equal(p.cash,0);
    assert.ok(g.next());
    assert.deepEqual(p.spirit,{kind:'keeper',left:2});
  }
});

test('call each rival’s companion without copying, swapping, refreshing or paying a start bonus',()=>{
  for(const seat of [1,2,3])for(const kind of ['keeper','luck','jinx'])for(const left of [1,2,3]){
    const g=clean(36,true),p=g.active,q=g.players[seat];
    p.spirit={kind:kind==='keeper'?'jinx':'keeper',left:2};
    q.spirit={kind,left};
    q.out=true;
    assert.equal(g.use('summon',kind),false);
    q.out=false;
    assert.deepEqual(g.summonTargets(),[{kind,left,owner:seat}]);
    assert.ok(g.use('summon',kind));
    assert.equal(q.spirit,null);
    assert.deepEqual(p.spirit,{kind,left});
    assert.equal(g.logs[0].target,seat);
    assert.equal(p.summon,2);
    assert.equal(p.cash,8000);
    assert.equal(g.canUse('summon'),false);
    checkMap(g);
    g.finish();
    assert.ok(g.next());
    assert.deepEqual(p.spirit,left===1?null:{kind,left:left-1});
  }
});

test('changing difficulty never refills cards and multiple calls cannot overdraw',()=>{
  const g=clean(36,true);
  for(const kind of ['luck','jinx','keeper']){
    g.walkers.set(plot,kind);
    assert.ok(g.use('summon',kind));
    g.easy=false;
    g.easy=true;
  }
  g.walkers.set(plot,'luck');
  assert.equal(g.use('summon','luck'),false);
  assert.equal(g.active.summon,0);
  assert.equal(g.active.spirit.kind,'keeper');
  assert.equal(g.walkers.get(plot),'luck');
});

// Expected paths come from board numbering, independently of the movement code.
test('every origin, direction and dice total follows consecutive spaces for humans and CPUs',()=>{
  for(let origin=0;origin<N;origin++)for(const dir of [1,-1])for(let sum=2;sum<=12;sum++){
    const expected=Array.from({length:sum},(_,k)=>wrap(origin+dir*(k+1)));
    for(const seat of [0,1,2,3]){
      const g=clean();
      g.turn=seat;
      const p=g.active, tickets=p.taxi;
      p.pos=origin;
      p.backwards=dir===-1;
      assert.deepEqual(g.roll(sum),expected);
      assert.equal(p.taxi,tickets-1);
      assert.equal(p.pos,origin);
      assert.ok(g.land());
      assert.equal(p.pos,expected.at(-1));
    }
  }
});

test('a seven from Start always reaches #8, and adverse weather shortens the same path',()=>{
  for(const seat of [0,1,2,3])for(const snow of [0,1]){
    const g=clean();
    g.turn=seat;
    g.snow=snow;
    const last=snow?4:7;
    g.pickup={i:5,kind:'kit'};
    assert.deepEqual(g.roll(7),snow?[1,2,3,4]:[1,2,3,4,5,6,7]);
    assert.ok(g.land());
    assert.equal(g.active.pos,last);
    assert.equal(g.pickup.i,5);
    if(!snow)assert.equal(g.offer.kind,chapter==='egypt'?'card':'buy');
  }
});

test('the middle of each district cannot be skipped to avoid a block, hazard or landmark toll',()=>{
  for(const i of [5,15,25,35])for(const dir of [1,-1]){
    const prepare=()=>{
      const g=clean();
      g.active.pos=wrap(i-dir*3);
      g.active.backwards=dir===-1;
      g.active.shield=0;
      return g;
    };
    const block=prepare();
    block.blocks.set(i,1);
    assert.equal(block.roll(7).at(-1),i);
    assert.ok(block.land());
    assert.equal(block.active.pos,i);
    assert.ok(!block.blocks.has(i));
    if(!board[i].price)continue;
    const hazard=prepare();
    hazard.road.set(i,'redlight');
    hazard.roll(7);
    assert.equal(hazard.roadEvent.i,i);
    assert.ok(hazard.chooseRoad('stop'));
    assert.ok(hazard.land());
    assert.equal(hazard.active.pos,i);
    assert.ok(!hazard.road.has(i));
    const toll=prepare();
    toll.estate[i]={owner:1,level:3,kind:'hotel',landmark:true};
    toll.roll(7);
    assert.ok(toll.land());
    assert.equal(toll.active.totals.fees,toll.rent(i,3));
    assert.equal(toll.players[1].totals.rent,toll.rent(i,3));
    assert.equal(toll.active.pos,wrap(i+dir*4));
    assert.equal(toll.land(),false);
  }
});

test('quoted tolls, passes and rent agree with actual arrival after a change of spirit',()=>{
  for(const kind of ['jinx','luck','keeper'])for(const shield of [0,1,2]){
    const g=clean(),p=g.active;
    const stop=6;
    p.shield=shield;
    g.estate[1]={owner:1,level:3,kind:'hotel',landmark:true};
    g.estate[stop]={owner:2,level:1,kind:'house'};
    g.walkers.set(stop,kind);
    g.roll(stop);
    assert.equal(g.path.at(-1),stop);
    const estimate=g.quoteRoute(g.path);
    assert.equal(p.cash,8000);
    assert.equal(p.shield,shield);
    assert.equal(g.walkers.get(stop),kind);
    assert.ok(g.land());
    assert.equal(p.spirit.kind,kind);
    assert.equal(8000-p.cash,estimate.rent);
    assert.equal(shield-p.shield,estimate.passes);
  }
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

test('buy and upgrade on return; a hotel becomes a free landmark on its next owner visit',()=>{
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
    checkLot(g.estate[plot],p.id,level);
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
      checkLot(g.estate[plot],p.id,3,true);
      assert.equal(g.rent(plot,3),rent);
      assert.equal(g.rent(plot),rent*3);
      assert.equal(p.cash,cash);
      assert.equal(g.decide(true),false);
      sameSeatAgain(g);
      landOn(g,plot);
      assert.equal(g.phase,'end');
      assert.equal(p.cash,cash);
      assert.equal(g.rent(plot),rent*3);
    }
  }
});

test('passing ordinary buildings is free; stopping transfers exactly one rent',()=>{
  for(const [level,kind] of ['land','house','cafe','hotel'].entries()){
    const g=clean();
    const p=g.active, owner=g.players[1], old=owner.cash, cash=p.cash;
    p.shield=0;
    g.estate[plot]={owner:1,kind,level};
    const fee=g.fee(plot);
    assert.equal(fee,g.rent(plot));
    assert.equal(g.fee(plot,true),0);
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

test('landmarks charge once per visit, including blocks, market changes, luck and passes',()=>{
  for(const stop of ['pass','land','block','road'])for(const rate of [1,.5,1.5]){
    for(const [spirit,factor] of [[null,1],[{kind:'luck',left:3},.5],[{kind:'luck',left:2},.25],
      [{kind:'luck',left:1},0],[{kind:'jinx',left:3},1.40]])for(const shield of [0,1]){
      const g=clean(),p=g.active,owner=g.players[1];
      p.cash=30000;
      p.shield=shield;
      p.spirit=spirit;
      const old=p.cash,revenue=owner.cash;
      g.market[board[plot].district]={rate,until:4};
      g.estate[plot]={owner:owner.id,level:3,kind:'hotel',landmark:true};
      const base=Math.round(board[plot].price*types.hotel.rate*rate);
      assert.equal(g.rent(plot,3),base);
      assert.equal(g.rent(plot),base*3);
      assert.equal(g.fee(plot,true),Math.round(base*factor));
      assert.equal(g.fee(plot),Math.round(base*3*factor));
      p.pos=plot-2;
      if(stop==='block')g.blocks.set(plot,2);
      if(stop==='road')g.road.set(plot,'barrier');
      assert.ok(g.roll(stop==='land'?2:4));
      if(stop==='road')assert.ok(g.chooseRoad('stop'));
      assert.ok(g.land());
      assert.equal(p.pos,stop==='pass'?plot+2:plot);
      const paid=shield?0:Math.round(base*(stop==='pass'?1:3)*factor);
      assert.equal(p.cash,old-paid);
      assert.equal(owner.cash,revenue+paid);
      assert.equal(p.totals.fees,paid);
      assert.equal(owner.totals.rent,paid);
      assert.equal(p.shield,factor?0:shield);
      assert.equal(g.land(),false);
    }
  }
});

test('a red-light ticket that bankrupts a player ends movement at the light',()=>{
  for(const easy of [true,false])for(const backwards of [true,false]){
    const g=clean(),p=g.active,i=backwards?39:1;
    g.easy=easy;
    p.backwards=backwards;
    p.cash=100;
    g.road.set(i,'redlight');
    g.pickup={i:backwards?36:4,kind:'envelope'};
    assert.ok(g.roll(4));
    g.rng=()=>.9;
    assert.ok(g.chooseRoad('rush'));
    assert.ok(g.land());
    assert.equal(p.out,true);
    assert.equal(p.pos,i);
    assert.deepEqual(g.path,[i]);
    assert.equal(g.pickup.kind,'envelope');
    assert.equal(g.land(),false);
  }
});

test('the map, route and actual fee agree when Jinx replaces Lady Luck upon arrival',()=>{
  for(const cash of [100,30000]){
    const g=clean(),p=g.active;
    p.cash=cash;
    p.spirit={kind:'luck',left:1};
    g.estate[plot]={owner:1,kind:'hotel',level:3,landmark:true};
    g.walkers.set(plot,'jinx');
    const guest=g.landingGuest(plot);
    assert.equal(guest.spirit.kind,'jinx');
    assert.equal(g.fee(plot,true,p),0);
    const stay=g.fee(plot,false,guest);
    assert.equal(stay,Math.round(g.rent(plot)*1.4));
    assert.deepEqual(g.quoteRoute([plot]),{rent:stay,passes:0});
    assert.equal(p.spirit.kind,'luck');
    assert.equal(g.walkers.get(plot),'jinx');
    landOn(g,plot);
    assert.equal(p.totals.fees,Math.min(cash,stay));
    assert.equal(g.players[1].totals.rent,p.totals.fees);
    assert.equal(p.out,cash<stay);
    if(!p.out)assert.equal(p.spirit.kind,'jinx');
  }
});

test('the bilingual jail forecast reflects Lady Luck protection',()=>{
  const p=clean().active,choice={effect:'jail'};
  assert.match(effectText(choice,0,p),/監獄/);
  assert.match(effectText(choice,1,p),/one turn/);
  p.spirit={kind:'luck',left:2};
  assert.match(effectText(choice,0,p),/免入獄/);
  assert.match(effectText(choice,1,p),/out of jail/);
});

test('CPUs save precision dice when a roadblock forces the stop in either direction',()=>{
  for(const easy of [true,false])for(const backwards of [true,false])for(const seat of [1,2,3]){
    const g=clean();
    g.turn=seat;g.easy=easy;g.rng=()=>.88;
    const p=g.active;
    p.backwards=backwards;
    p.gift=0;
    const goal=backwards?36:4;
    g.estate[goal]={owner:seat,level:3,kind:'hotel'};
    g.blocks.set(backwards?39:1,0);
    assert.equal(g.cpuPrepare(),0);
  }
});

test('a bankrupt traveler stops at the first landmark before later fees, pickups or blocks',()=>{
  const g=clean(), p=g.active;
  for(const i of [3,4])g.estate[i]={owner:i-2,level:3,kind:'hotel',landmark:true};
  g.bless('keeper');
  g.pickup={i:6,kind:'envelope'};
  g.blocks.set(6,3);
  p.pos=1;
  p.cash=17;
  const revenue=g.players[1].cash;
  assert.ok(g.roll(7));
  assert.equal(g.roadEvent,null);
  assert.ok(g.land());
  assert.equal(p.pos,3);
  assert.deepEqual(g.path,[2,3]);
  assert.equal(p.out,true);
  assert.equal(p.spirit,null);
  assert.equal(p.cash,0);
  assert.equal(p.totals.fees,17);
  assert.equal(g.players[1].cash,revenue+17);
  assert.equal(g.players[2].totals.rent,0);
  assert.deepEqual(g.pickup,{i:6,kind:'envelope'});
  assert.equal(g.blocks.get(6),3);
  assert.equal(g.phase,'end');
  assert.ok(g.next());
  assert.equal(g.phase,'over');
});

test('consecutive landmarks settle in travel order with at most one charge per property',()=>{
  for(const shield of [0,1]){
    const g=clean(),p=g.active;
    p.cash=20000;
    p.shield=shield;
    p.pos=1;
    g.estate[3]={owner:1,level:3,kind:'hotel',landmark:true};
    g.estate[4]={owner:2,level:3,kind:'hotel',landmark:true};
    const first=shield?0:g.rent(3,3),second=g.rent(4,3)*3;
    assert.ok(g.roll(3));
    assert.ok(g.land());
    assert.equal(p.cash,20000-first-second);
    assert.equal(g.players[1].totals.rent,first);
    assert.equal(g.players[2].totals.rent,second);
    assert.equal(p.shield,0);
  }
});

test('the owner passes free and a sold landmark leaves no fee or bonus behind',()=>{
  const g=clean(),p=g.active;
  g.estate[plot]={owner:p.id,level:3,kind:'hotel',landmark:true};
  const cash=p.cash;
  assert.equal(g.fee(plot,true),0);
  assert.equal(g.fee(plot),0);
  p.pos=plot-1;
  assert.ok(g.roll(3));
  assert.ok(g.land());
  assert.equal(p.cash,cash);
  assert.ok(g.decide(false));
  sameSeatAgain(g);
  const resale=Math.floor(g.value(plot)/2);
  assert.equal(g.pay(cash+1),null);
  assert.equal(g.phase,'debt');
  checkLot(g.estate[plot],p.id,3,true);
  assert.ok(g.settle(plot,'sell'));
  assert.equal(p.cash,resale-1);
  checkLot(g.estate[plot],-1,0);
  assert.equal(g.fee(plot,true),0);
  assert.equal(g.fee(plot),0);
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
  assert.equal(Object.keys(prices).length,10);
  assert.ok(prices.transfer>0);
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
});

test('shop draws once on arrival: free lucky item, regular discount or Jinx surcharge',()=>{
  for(const [kind,left,chance] of spiritOdds)for(const roll of [chance-.001,chance]){
    const g=clean(),p=g.active;
    p.spirit={kind,left};
    p.pos=shop-2;
    assert.ok(g.roll(2));
    g.rng=()=>roll;
    assert.ok(g.land());
    const free=kind==='luck'&&roll<chance;
    assert.equal(g.offer.kind,'shop');
    assert.equal(Boolean(g.offer.free),free);
    g.rng=()=>assert.fail('a shop offer was rerolled');
    const price=free?0:Math.round(prices.taxi*(kind==='luck' ? .75 : 1.25));
    const old=p.taxi;
    p.cash=price;
    if(free)assert.ok(Object.hasOwn(prices,g.cpuChoice()),'a cashless CPU can still claim a free item');
    assert.equal(g.decide('unknown'),false);
    assert.ok(g.decide('taxi'));
    assert.equal(g.decide('taxi'),false);
    assert.equal(p.taxi,old+1);
    assert.equal(p.cash,0);
    assert.equal(p.out,false);
  }
});

test('swap and steal validate both inventories and reject invalid moves without side effects',()=>{
  for(const key of ['swap','steal']){
    const g=clean(),p=g.active,other=g.players[1];
    assert.ok(g.players.every(q=>q[key]===1));
    g.players[2].out=true;
    const give=key==='swap'?'taxi':null;
    const reject=(id,given,taken)=>{
      const snapshot=JSON.stringify(g.players);
      assert.equal(g.use(key,id,given,taken),false);
      assert.equal(JSON.stringify(g.players),snapshot);
      assert.equal(g.used,false);
    };
    for(const id of [0,2,4,-1,1.5,'1',null])reject(id,give,'gift');
    for(const bad of ['unknown','cash','jail','constructor',null,undefined]){
      reject(1,give,bad);
      if(key==='swap')reject(1,bad,'gift');
    }
    other.shield=0;
    reject(1,give,'shield');
    if(key==='swap'){
      reject(1,'taxi','taxi');
      reject(1,'swap','gift'); // The last copy pays for the action.
      reject(1,'shield','gift');
    }
    p[key]=0;
    reject(1,give,'gift');
  }
});

test('swap trades one item in each direction, steal takes one, including opponent cards',()=>{
  for(const [key,give,take] of [['swap','taxi','gift'],['swap','swap','steal'],
    ['swap','gift','swap'],['steal',null,'taxi'],['steal',null,'swap'],['steal',null,'steal']]){
    const g=clean(),p=g.active,other=g.players[1];
    if(give==='swap')p.swap=2;
    const before=g.players.map(q=>({...q}));
    assert.ok(g.use(key,1,give,take));
    assert.ok(g.used);
    assert.equal(g.use(key,1,give,take),false);
    assert.ok(g.canUse('reverse'));
    for(const k of Object.keys(prices)){
      const delta=Number(k===take)-Number(k===give);
      assert.equal(p[k],before[0][k]+delta-Number(k===key));
      assert.equal(other[k],before[1][k]-delta);
    }
    assert.deepEqual(g.players.map(q=>q.cash),before.map(q=>q.cash));
  }
});

test('spirit item gains and losses use per-turn odds without additional cash changes',()=>{
  const count=p=>Object.keys(prices).reduce((n,k)=>n+p[k],0);
  for(const [kind,left,chance] of spiritOdds)for(const roll of [chance-.001,chance]){
    const g=clean(),p=g.active;
    p.spirit={kind,left};
    const cash=p.cash,old=count(p);
    g.rng=()=>roll;
    g.startTurn();
    const change=kind==='luck'?1:-1;
    assert.equal(count(p),old+(roll<chance?change:0));
    assert.equal(p.cash,cash+(kind==='luck'?220:-110));
  }
  const g=clean();
  for(const k of Object.keys(prices))g.active[k]=0;
  g.bless('jinx');
  g.startTurn();
  assert.equal(count(g.active),0);
  g.active.transfer=1;
  g.active.sweep=1;
  g.startTurn();
  assert.equal(g.active.transfer,1);
  assert.equal(g.active.sweep,1);
});

test('spirit rerolls respect exact odds and choose the better or worse pair, retaining ties',()=>{
  for(const [kind,left,chance] of spiritOdds){
    for(const roll of [chance-.001,chance])for(const direction of [-1,0,1]){
      const g=clean();
      g.active.spirit={kind,left};
      const random=[0,.2,roll,.99,.85]; // 1 + 2 vs 6 + 6
      g.rng=()=>{assert.ok(random.length);return random.shift();};
      g.landingScore=distance=>distance*direction;
      const reroll=roll<chance,swap=reroll&&direction===(kind==='luck'?1:-1);
      assert.equal(g.roll().length,swap?12:3);
      assert.deepEqual(g.dice,swap?[6,6]:[1,2]);
      assert.equal(random.length,reroll?0:2);
    }
    const fixed=clean();
    fixed.active.spirit={kind,left};
    fixed.rng=()=>assert.fail('precision dice should not trigger random rolls');
    assert.equal(fixed.roll(8).length,8);
    assert.equal(fixed.active.taxi,1);
  }
  for(const kind of ['luck','jinx']){
    const g=clean();
    g.bless(kind);
    g.estate[3]={owner:2,level:3,kind:'hotel'};
    g.estate[4].owner=0;
    assert.ok(g.landingScore(4)>g.landingScore(3));
    const pair=kind==='luck'?[0,.2,0,.2,.2]:[.2,.2,0,0,.2];
    g.rng=()=>pair.shift();
    const cash=g.active.cash;
    const fee=g.fee(3);
    assert.equal(g.roll().at(-1),kind==='luck'?4:3);
    assert.ok(g.land());
    assert.equal(g.active.cash,kind==='luck'?cash:cash-fee);
  }
});

test('lucky players evade red-light penalties and fate arrests; Jinx has a 65% arrest risk',()=>{
  for(const [kind,roll,jailed,fine] of [
    ['luck',0,false,0],['luck',.99,false,0],['jinx',.649,true,0],['jinx',.65,false,390]
  ]){
    const g=clean(),p=g.active,old=p.cash;
    g.bless(kind);
    g.road.set(1,'redlight');
    assert.ok(g.roll(2));
    g.rng=()=>roll;
    assert.ok(g.chooseRoad('rush'));
    assert.ok(g.land());
    assert.equal(p.jail,Number(jailed));
    assert.equal(p.pos,jailed?20:2);
    assert.equal(p.cash,old-fine);
  }
  const cards=events.fate.filter(c=>c.choices[0].effect==='jail');
  assert.ok(cards.length>0);
  for(const card of cards){
    const g=clean(),p=g.active,old=p.cash;
    g.bless('luck');
    g.decks.fate.push(card);
    landOn(g,tiles('fate')[0].i);
    assert.ok(g.decide(0));
    assert.equal(g.phase,'end');
    assert.equal(p.jail,0);
    assert.equal(p.pos,tiles('fate')[0].i);
    assert.equal(p.cash,old);
  }
});

test('Jinx fizzles eligible actions below 20% only after validation, preserving the item',()=>{
  const moves=[['barrier',1],['reverse'],['gift'],['swap',1,'gift','taxi'],['steal',1,null,'gift']];
  for(const move of moves)for(const roll of [.199,.2]){
    const g=clean();
    g.bless('jinx');
    g.rng=()=>roll;
    const snapshot=JSON.stringify(g.players);
    assert.equal(g.use('barrier',13),false);
    assert.equal(g.use('swap',1,'swap','gift'),false);
    assert.equal(g.use('steal',0,null,'gift'),false);
    assert.equal(g.used,false);
    assert.ok(g.use(...move));
    assert.ok(g.used);
    assert.ok(g.canUse('sweep'));
    assert.equal(g.logs[0].category==='fizzle',roll<.2);
    if(roll<.2){
      const [zh,en]=g.logs[0].text;
      assert.match(zh,/倒楣鬼.*20%.*沒扣.*下回合/);
      assert.match(en,/Jinx.*20%.*kept.*next turn/);
      assert.equal(JSON.stringify(g.players),snapshot);
      assert.equal(g.blocks.size,0);
      assert.equal(g.backwards,false);
      assert.equal(g.canUse(move[0]),false);
      assert.equal(g.use(...move),false);
      assert.ok(g.use('sweep'));
      assert.equal(g.canUse(move[0]),false,'clearing Jinx does not unlock a failed card early');
      assert.ok(g.canUse('taxi'));
      g.rng=()=>0;
      skipShop(g);
      sameSeatAgain(g);
      assert.ok(g.canUse(move[0]));
    }else assert.notEqual(JSON.stringify(g.players),snapshot);
  }
  const g=clean(),p=g.active;
  g.bless('jinx');
  p.shield=1;
  p.bail=1;
  g.arrest();
  assert.ok(g.release('ticket'));
  assert.equal(p.jail,0);
  assert.equal(p.bail,0);
  const cash=p.cash;
  g.estate[plot]={owner:1,level:3,kind:'hotel'};
  landOn(g,plot);
  assert.equal(p.shield,0);
  assert.equal(p.cash,cash);
});

test('player chains multiple items up to stock and finishes with precision dice, CPUs only use one',()=>{
  for(const seat of [0,1,2,3]){
    const g=clean();
    g.turn=seat;
    const p=g.active;
    p.pos=0;
    assert.ok(g.use('barrier',1));
    assert.ok(g.used);
    for(const key of ['barrier','reverse','taxi'])assert.equal(g.canUse(key),seat===0);
    assert.equal(g.use('barrier',2),seat===0);
    assert.equal(g.use('reverse'),seat===0);
    if(seat===0){
      assert.equal(p.barrier,0);
      assert.equal(g.canUse('barrier'),false);
      assert.equal(g.use('barrier',4),false);
      assert.deepEqual(g.roll(3),[39,38,37]);
      assert.equal(p.taxi,1);
      assert.equal(g.canUse('gift'),false);
      assert.equal(g.use('gift'),false);
      assert.equal(g.roll(3),false);
    }else{
      assert.equal(g.roll(3),false);
      assert.ok(g.roll());
    }
  }
});

test('sweep priorities and reversing across turns',()=>{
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
  assert.ok(g.canUse('reverse'));
  assert.ok(g.canUse('taxi'));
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
  assert.deepEqual(g.roll(),[3,2]);
  const cursed=clean();
  cursed.bless('jinx');
  cursed.blocks.set(2,1);
  assert.ok(cursed.use('sweep'));
  assert.equal(cursed.active.spirit,null);
  assert.ok(cursed.blocks.has(2));
});

test('each seat keeps its own direction until a second Reverse, including wraps and roadblocks',()=>{
  for(let seat=0;seat<4;seat++){
    const g=clean();
    g.turn=seat;
    const p=g.active;
    p.pos=1;
    p.reverse=2;
    assert.ok(g.use('reverse'));
    assert.deepEqual(g.roll(),[0,39]);
    assert.ok(g.land()&&g.decide(false));
    assert.equal(p.totals.lap,0);
    sameSeatAgain(g);
    g.road.clear();
    assert.ok(g.backwards);
    assert.ok(g.players.every(q=>q.backwards===(q===p)));
    assert.equal(g.targets()[0],39);
    assert.ok(g.use('barrier',38));
    assert.deepEqual(g.roll(),[38]);
    assert.ok(g.land()&&g.decide(false));
    sameSeatAgain(g);
    g.road.clear();
    assert.ok(g.use('reverse'));
    assert.equal(p.reverse,0);
    assert.deepEqual(g.roll(),[39,0]);
    assert.ok(g.land());
    assert.equal(p.totals.lap,0); // Reversing twice near Start never visits the halfway point.
    sameSeatAgain(g);
    assert.deepEqual(g.ahead(2),[1,2]);
    assert.equal(g.backwards,false);
  }
});

test('reverse routes stay consistent through precision dice, obstacles and jail',()=>{
  const g=clean(),p=g.active;
  assert.ok(g.use('reverse'));
  assert.deepEqual(g.roll(),[39,38]);
  assert.ok(g.land()&&g.decide(false));
  sameSeatAgain(g);
  g.road.clear();
  assert.deepEqual(g.roll(5),[37,36,35,34,33]);
  assert.ok(g.land()&&g.decide(false));
  sameSeatAgain(g);
  g.road.clear();
  g.blocks.set(34,2);
  g.blocks.set(31,3);
  assert.ok(g.use('sweep'));
  assert.deepEqual([...g.blocks.keys()],[34]);
  assert.deepEqual(g.roll(),[32,31]);
  assert.ok(g.land()&&g.decide(false));
  sameSeatAgain(g);
  g.arrest();
  assert.ok(g.release('wait'));
  sameSeatAgain(g);
  assert.deepEqual(g.ahead(2),[19,18]);
  assert.equal(clean().backwards,false);
});

test('a CPU already moving counterclockwise can turn clockwise to avoid a hotel',()=>{
  const g=clean();
  g.turn=1;
  g.easy=false;
  const p=g.active;
  p.pos=0;
  p.backwards=true;
  p.taxi=p.gift=0;
  g.estate[39]={owner:0,level:3,kind:'hotel'};
  g.cpuPrepare();
  assert.equal(p.backwards,false);
  assert.equal(p.reverse,0);
  assert.deepEqual(g.ahead(2),[1,2]);
});

test('blocks underfoot let all occupants leave and stop only the next arrival',()=>{
  for(const seat of [0,1,2,3])for(const dir of [-1,1])for(const tile of board){
    const g=clean();
    g.turn=seat;
    const p=g.active,here=tile.i;
    for(const q of g.players){q.pos=here;q.backwards=dir<0;}
    assert.ok(g.targets().includes(here));
    assert.ok(g.use('barrier',here));
    assert.equal(g.blocks.get(here),seat);
    assert.equal(p.barrier,1);
    assert.equal(g.targets().includes(here),false);
    assert.equal(g.use('barrier',here),false);
    assert.equal(p.barrier,1);
    assert.equal(p.cash,8000);
    assert.equal(g.phase,'roll');
    assert.deepEqual(g.roll(),[wrap(here+dir),wrap(here+2*dir)]);
    assert.equal(g.blocks.get(here),seat);
    // Everyone sharing the square can leave, even at the four-player start.
    g.finish();
    g.next();
    assert.deepEqual(g.route(2),[wrap(here+dir),wrap(here+2*dir)]);
    g.active.pos=wrap(here-dir);
    assert.deepEqual(g.roll(),[here]);
    assert.ok(g.land());
    assert.equal(g.blocks.has(here),false);
    assert.equal(g.logs.filter(e=>e.category==='blocked').length,1);
    assert.equal(g.route(2).length,2);
  }
});

test('CPUs use a block underfoot on their own property, like the human player',()=>{
  for(const easy of [true,false])for(const seat of [1,2,3]){
    const g=clean(36,easy);
    g.turn=seat;
    const p=g.active;
    p.pos=plot;
    p.taxi=p.gift=0;
    g.rng=()=>.5;
    g.estate[plot].owner=seat;
    assert.equal(g.cpuPrepare(),0);
    assert.equal(g.blocks.get(plot),seat);
    assert.equal(p.barrier,1);
    assert.equal(g.roll().length,8);
    assert.ok(g.blocks.has(plot));
  }
});

test('player blocks stop even the placer, settle the destination once and expire',()=>{
  const g=clean(), p=g.active;
  const inventory=p.barrier;
  for(const i of [13,39,-1,40,2.5])assert.equal(g.use('barrier',i),false);
  g.road.set(1,'barrier');
  assert.equal(g.use('barrier',1),false);
  assert.equal(p.barrier,inventory);
  g.road.clear();
  assert.ok(g.use('barrier',1));
  assert.equal(g.blocks.get(1),0);
  assert.equal(p.barrier,inventory-1);
  assert.equal(g.use('barrier',1),false);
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
    assert.equal(g.canUse('barrier'),false);
    assert.equal(g.use('barrier',20),false);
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

test('no flights in inventory, market, loot, actions or decks',()=>{
  for(const easy of [true,false]){
    const g=clean(36,easy);
    for(const p of g.players)assert.ok(!Object.hasOwn(p,'flight'));
    assert.ok(!Object.hasOwn(prices,'flight'));
    assert.equal(g.canUse('flight'),false);
    assert.equal(g.use('flight',1),false);
    landOn(g,shop);
    assert.equal(g.decide('flight'),false);
  }
  for(const card of [...events.chance,...events.fate]){
    for(const c of card.choices)assert.notEqual(c.effect,'flight');
  }
});

test('each gift outcome gives a pair, including Spirit Calls only for the Beginner player',()=>{
  for(const easy of [true,false])for(const seat of [0,1,2,3]){
    const pool=Object.keys(prices).filter(k=>k!=='gift');
    if(easy&&seat===0)pool.push('summon');
    assert.equal(pool.length,(easy&&seat===0)?10:9);
    const seen=new Set();
    for(let i=0;i<pool.length;i++){
      const g=clean(36,easy);
      g.turn=seat;
      const p=g.active,before={...p};
      g.rng=()=>(i+.5)/pool.length;
      assert.ok(g.use('gift'));
      const reward=pool.find(k=>p[k]===before[k]+2);
      assert.ok(reward);
      seen.add(reward);
      for(const k of ['summon',...Object.keys(prices)])assert.equal(p[k],before[k]+(k===reward?2:k==='gift'?-1:0));
      assert.equal(p.cash,before.cash);
      assert.equal(g.logs[0].category,'gift');
      assert.ok(g.logs[0].text.every(t=>t.includes('× 2')));
    }
    assert.deepEqual(seen,new Set(pool));
  }
});

test('mystery gift supplies two items, shields stay automatic',()=>{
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

test('two randomized opening spirits, one pickup, roadworks and a red light, with two-round rotation',()=>{
  const front=new Set(),back=new Set(),spots=new Set(),gifts=new Set();
  for(let seed=0;seed<64;seed++){
    const g=new Game(seeded(Math.imul(seed,2654435761)));
    checkMap(g);
    assert.deepEqual([...g.road.values()].sort(),['barrier','redlight']);
    const old=new Map(g.road),opening=new Map(g.walkers),gift={...g.pickup};
    const [ahead,behind]=[...opening.keys()].sort((a,b)=>a-b);
    assert.equal(opening.size,2);
    assert.ok(ahead>=3&&ahead<=6&&N-behind>=3&&N-behind<=6);
    assert.ok(['luck','keeper'].includes(opening.get(ahead)));
    assert.ok(g.players.every(p=>!p.spirit));
    front.add(ahead);back.add(behind);
    assert.ok(g.pickup);
    assert.ok(gift.i>=3&&gift.i<=9);
    for(const i of old.keys())assert.ok(i>Math.max(6,gift.i)&&i<N-6);
    for(const kind of ['chance','fate']){
      const tile=tiles(kind)[0];
      for(let i=tile.district*10+1;i<tile.i;i++){
        assert.equal(old.has(i),false,'the opening approach to '+kind+' should be clear');
      }
    }
    spots.add(gift.i);gifts.add(gift.kind);
    // Repeatedly decline a vacant lot on an unobstructed stretch.
    const destination=tiles('plot').find(({i})=>i>1&&!old.has(i)&&!old.has(i-1)&&!opening.has(i)&&gift.i!==i).i;
    for(let turn=0;turn<8;turn++){
      g.active.pos=destination-2;
      assert.deepEqual(g.roll(2),[destination-1,destination]);
      assert.ok(g.land());
      assert.ok(g.decide(false));
      assert.ok(g.next());
      assert.equal(g.round,1+Math.floor((turn+1)/4));
      assert.deepEqual(g.pickup,gift);
      if(turn<7){
        assert.deepEqual(g.road,old);
        assert.deepEqual(g.walkers,opening);
      }
    }
    assert.equal(g.walkers.size,2);
    assert.notDeepEqual(g.walkers,opening);
    assert.deepEqual([...g.road.values()].sort(),['barrier','redlight']);
    assert.notDeepEqual(g.road,old);
    checkMap(g);
  }
  for(const locations of [front,back,spots])assert.ok(locations.size>1);
  assert.deepEqual(gifts,new Set(['envelope','kit']));
});

test('only a direct or roadblock stop claims the pickup, then the next round refills once',()=>{
  for(const seat of [0,1,2,3])for(const kind of ['envelope','kit'])for(const action of ['pass','stop','block']){
    const g=clean();
    g.turn=seat;
    const p=g.active;
    const gift={i:3,kind};
    g.pickup={...gift};
    p.pos=action==='block'?2:0;
    if(action==='block')assert.ok(g.use('barrier',3));
    const stock=()=>Object.keys(prices).reduce((n,k)=>n+p[k],0);
    const cash=p.cash,items=stock();
    assert.ok(g.roll(action==='block'?0:action==='stop'?3:4));
    assert.equal(g.roadEvent,null);
    assert.ok(g.land());
    assert.equal(g.land(),false);
    const claimed=action!=='pass';
    assert.equal(p.pos,claimed?3:4);
    assert.equal(p.cash,cash+360*Number(claimed&&kind==='envelope'));
    assert.equal(stock(),items-Number(action!=='block')+Number(claimed&&kind==='kit'));
    assert.equal(g.offer.kind,'buy');
    assert.ok(g.decide(false));
    for(let i=seat+1;i<=4;i++){
      assert.deepEqual(g.pickup,claimed?null:gift);
      assert.ok(g.next());
      if(i<4){
        assert.equal(g.round,1);
        skipShop(g);
      }
    }
    assert.equal(g.round,2);
    assert.ok(g.pickup);
    if(!claimed)assert.deepEqual(g.pickup,gift);
    checkMap(g);
  }
});

test('CPU targeting and lucky rerolls never inspect a face-down pickup before landing',()=>{
  for(const seat of [1,2,3]){
    const g=clean();
    g.turn=seat;
    g.easy=false;
    g.active.gift=0;
    let revealed=false;
    g.pickup={i:3,get kind(){
      assert.ok(revealed,'pickup contents leaked during a decision');
      return 'envelope';
    }};
    g.landingScore(3);
    g.cpuPrepare();
    const cash=g.active.cash;
    assert.ok(g.roll(3));
    revealed=true;
    assert.ok(g.land());
    assert.equal(g.active.cash,cash+360);
  }
});

test('passing a walker leaves it in place, precision dice and a planted roadblock collect the marked spirit',()=>{
  for(const reverse of [false,true])for(const block of [false,true]){
    const g=new Game(seeded(64));
    const i=[...g.walkers.keys()].find(pos=>reverse?pos>N/2:pos<N/2);
    const kind=g.walkers.get(i);
    if(reverse)assert.ok(g.use('reverse'));
    if(block)assert.ok(g.use('barrier',i));
    assert.equal(g.roll(block?8:reverse?N-i:i).at(-1),i);
    assert.ok(!g.roadEvent);
    assert.ok(g.land());
    assert.deepEqual(g.active.spirit,{kind,left:3});
    assert.equal(g.walkers.has(i),false);
    checkMap(g);
  }
  for(const kind of ['luck','jinx','keeper'])for(const action of ['pass','precision','block']){
    const g=clean();
    g.walkers.set(5,kind);
    if(action==='block'){
      assert.ok(g.use('barrier',5));
      g.round=3;
      g.scatter();
      assert.equal(g.walkers.get(5),kind);
      checkMap(g);
      g.road.clear();
    }
    assert.equal(g.roll(action==='precision'?5:6).at(-1),action==='pass'?6:5);
    assert.ok(g.land());
    if(action==='pass'){
      assert.equal(g.active.spirit,null);
      assert.equal(g.walkers.get(5),kind);
    }else{
      assert.deepEqual(g.active.spirit,{kind,left:3});
      assert.equal(g.walkers.has(5),false);
      assert.equal(g.blocks.has(5),false);
      assert.equal(g.offer.kind,'buy');
    }
  }
});

test('walkers on property grant their benefit before purchase and rent',()=>{
  for(const kind of ['luck','keeper','jinx']){
    const g=clean(),p=g.active;
    g.walkers.set(plot,kind);
    if(kind!=='keeper')g.estate[plot].owner=1;
    const cash=p.cash;
    landOn(g,plot);
    assert.deepEqual(p.spirit,{kind,left:3});
    assert.equal(g.walkers.has(plot),false);
    if(kind==='keeper'){
      assert.equal(g.offer.kind,'buy');
      assert.ok(g.decide(true));
      checkLot(g.estate[plot],p.id,1);
      assert.equal(p.cash,cash-board[plot].price);
      assert.equal(g.offer.kind,'build');
    }else assert.equal(cash-p.cash,Math.round(g.rent(plot)*(kind==='luck'?.5:1.4)));
  }
});

test('events collect matching walkers and cannot exceed the two-spirit cap',()=>{
  const g=clean();
  g.walkers.set(5,'luck');
  g.walkers.set(35,'jinx');
  assert.equal(g.bless('keeper'),false);
  assert.ok(g.bless('luck'));
  assert.equal(g.walkers.has(5),false);
  checkMap(g);
  assert.ok(g.bless('keeper'));
  assert.deepEqual(g.active.spirit,{kind:'keeper',left:3});
  g.turn=1;
  assert.equal(g.bless('keeper'),false);
  assert.equal(g.bless('luck'),false);
  assert.ok(g.bless('jinx'));
  assert.equal(g.walkers.size,0);
  g.scatter();
  checkMap(g);
  assert.equal(g.walkers.size,0);
  g.turn=2;
  for(const kind of ['luck','keeper','jinx'])assert.equal(g.bless(kind),false);
  assert.equal(g.active.spirit,null);
});

test('chance and fate respect rival spirits, visible walkers and the two-spirit cap',()=>{
  for(const deck of ['chance','fate'])for(const card of events[deck]){
    for(const [n,{effect}] of card.choices.entries()){
      if(!['luck','jinx'].includes(effect))continue;
      const g=clean();
      g.players[2].spirit={kind:effect,left:1};
      g.bless('keeper');
      g.decks[deck].push(card);
      landOn(g,tiles(deck)[0].i);
      assert.ok(g.decide(n));
      assert.deepEqual(g.active.spirit,{kind:'keeper',left:3});
      assert.deepEqual(g.players[2].spirit,{kind:effect,left:1});
      assert.equal(g.phase,'end');
      for(const match of [true,false]){
        const h=clean();
        h.walkers.set(5,'keeper');
        h.walkers.set(35,match?effect:effect==='luck'?'jinx':'luck');
        h.decks[deck].push(card);
        landOn(h,tiles(deck)[0].i);
        assert.ok(h.decide(n));
        assert.deepEqual(h.active.spirit,match?{kind:effect,left:3}:null);
        assert.equal(h.walkers.has(35),!match);
        checkMap(h);
      }
    }
  }
});

test('transfer swaps spirits or passes Jinx to an unaccompanied rival without refreshing either timer',()=>{
  const cases=[['luck',1],['luck',2],['luck',3],['keeper',1],['keeper',3],[null,0]];
  for(let seat=0;seat<4;seat++)for(const [kind,left] of cases){
    const g=clean();
    assert.ok(g.players.every(p=>p.transfer===1));
    while(g.turn!==seat){skipShop(g);assert.ok(g.next());}
    const p=g.active,target=g.players[(seat+1)%4];
    const out=g.players.find(q=>q.id!==0&&q!==p&&q!==target);
    assert.equal(g.use('transfer',target.id),false);
    visitWalker(g,'jinx');
    sameSeatAgain(g);
    skipShop(g);
    sameSeatAgain(g);
    out.out=true;
    target.spirit=kind?{kind,left}:null;
    const before=g.players.map(q=>q.cash);
    for(const bad of [p.id,out.id,-1,4,1.5,String(target.id),undefined])assert.equal(g.use('transfer',bad),false);
    assert.equal(p.transfer,1);
    assert.deepEqual(p.spirit,{kind:'jinx',left:2});
    assert.deepEqual(target.spirit,kind?{kind,left}:null);
    assert.ok(g.use('transfer',target.id));
    assert.equal(g.logs[0].category,'transfer');
    assert.equal(g.logs[0].target,target.id);
    bilingual(g.logs[0].text);
    if(kind)for(const lang of [0,1])assert.ok(g.logs[0].text[lang].includes(labels[kind][lang]));
    assert.equal(p.transfer,0);
    assert.deepEqual(p.spirit,kind?{kind,left}:null);
    assert.deepEqual(target.spirit,{kind:'jinx',left:2});
    assert.deepEqual(g.players.map(q=>q.cash),before);
    assert.equal(g.canUse('gift'),seat===0&&p.gift>0);
    if(kind==='keeper'){
      g.estate[plot].owner=p.id;
      landOn(g,plot);
      checkLot(g.estate[plot],p.id,1);
      assert.ok(g.decide(false));
    }else{
      g.estate[plot].owner=target.id;
      const rent=g.rent(plot);
      const due=kind==='luck'?Math.round(rent*[0,0,.25,.5][left]):rent;
      landOn(g,plot);
      assert.equal(before[p.id]-p.cash,due);
    }
    const targetCash=target.cash;
    assert.ok(g.next());
    assert.equal(g.active,target);
    assert.deepEqual(p.spirit,kind&&left>1?{kind,left:left-1}:null);
    assert.equal(target.cash,targetCash-110);
    assert.deepEqual(target.spirit,{kind:'jinx',left:2});
    skipShop(g);
    assert.ok(g.next());
    assert.deepEqual(target.spirit,{kind:'jinx',left:1});
  }
});

test('transfer cards are obtainable from gifts and street kits',()=>{
  for(const source of ['gift','kit']){
    const g=clean(),p=g.active;
    const pool=Object.keys(prices).filter(k=>source==='kit'||k!=='gift');
    g.rng=()=>(pool.indexOf('transfer')+.5)/pool.length;
    if(source==='gift')assert.ok(g.use('gift'));
    else{
      g.pickup={i:3,kind:'kit'};
      assert.ok(g.roll(3));
      assert.ok(g.land());
    }
    assert.equal(p.transfer,source==='gift'?3:2);
  }
});

test('three own turns per spirit, escalating luck, rent transfer, income and shop prices',()=>{
  // These rents exercise rounding both half and quarter amounts to whole euros.
  for(const kind of ['luck','jinx','keeper'])for(const i of [3,6]){
    const g=clean(), p=g.active;
    const owner=g.players[1];
    g.estate[i]={owner:1,level:0,kind:'land'};
    assert.equal(luckLevel(p),0);
    visitWalker(g,kind);
    for(let left=3;left>0;left--){
      const old=p.cash;
      sameSeatAgain(g);
      assert.deepEqual(p.spirit,{kind,left});
      assert.equal(luckLevel(p),kind==='luck'?4-left:0);
      assert.equal(p.cash-old,{luck:220,jinx:-110,keeper:0}[kind]);
      assert.equal(g.shopPrice('taxi'),Math.round(prices.taxi*{luck:.75,jinx:1.25,keeper:1}[kind]));
      const factor={luck:[.5,.25,0][3-left],jinx:1.4,keeper:1}[kind];
      const fee=Math.round(g.rent(i)*factor);
      assert.equal(g.fee(i),fee);
      const cash=p.cash, revenue=owner.cash, fees=p.totals.fees, rent=owner.totals.rent;
      p.shield=fee===0?1:0;
      landOn(g,i);
      assert.equal(g.phase,'end');
      assert.equal(p.shield,fee===0?1:0);
      assert.equal(p.cash,cash-fee);
      assert.equal(owner.cash,revenue+fee);
      assert.equal(p.totals.fees,fees+fee);
      assert.equal(owner.totals.rent,rent+fee);
      checkLot(g.estate[i],1,0);
    }
    const old=p.cash;
    sameSeatAgain(g);
    assert.equal(p.spirit,null);
    assert.equal(p.cash,old);
    assert.equal(luckLevel(p),0);
    assert.equal(g.fee(i),g.rent(i));
    assert.equal(g.shopPrice('taxi'),prices.taxi);
  }
});

test('all seats get one free upgrade per keeper landing, even with zero cash',()=>{
  for(let seat=0;seat<4;seat++){
    const g=clean();
    while(g.turn!==seat){skipShop(g);assert.ok(g.next());}
    const p=g.active, stages=['land','house','cafe','hotel'];
    g.estate[plot].owner=p.id;
    p.cash=0;
    visitWalker(g,'keeper',seat*10+8);
    for(let level=1;level<=3;level++){
      sameSeatAgain(g);
      assert.deepEqual(p.spirit,{kind:'keeper',left:4-level});
      const value=g.value(plot);
      landOn(g,plot);
      if(level<3){
        assert.equal(g.phase,'offer');
        assert.equal(g.offer.kind,'build');
        assert.equal(g.offer.blessed,true);
        assert.equal(g.offer.price,types[stages[level+1]].cost);
        assert.equal(g.decide(true),false,'cashless player cannot buy a second upgrade');
        assert.equal(g.phase,'offer');
        assert.ok(g.decide(false));
      }
      assert.equal(g.phase,'end');
      assert.equal(g.offer,null);
      assert.equal(g.decide(true),false);
      assert.equal(g.land(),false);
      checkLot(g.estate[plot],p.id,level);
      assert.equal(g.value(plot),value+types[stages[level]].cost);
      assert.equal(p.cash,0);
      assert.equal(p.out,false);
      const upgrades=g.logs.filter(e=>e.category==='upgrade');
      assert.equal(upgrades.length,level);
      assert.equal(upgrades[0].id,p.id);
      assert.equal(upgrades[0].delta,0);
      bilingual(upgrades[0].text);
    }
    sameSeatAgain(g);
    assert.equal(p.spirit,null);
    g.estate[6].owner=p.id;
    landOn(g,6);
    assert.equal(g.offer.kind,'build');
    assert.equal(g.decide(true),false);
    assert.ok(g.decide(false));
  }
});

test('keeper allows one optional paid upgrade, with no refund, double charge or extra levels',()=>{
  const stages=['land','house','cafe','hotel'];
  for(const initial of [0,1])for(const accept of [false,true]){
    const g=clean(),p=g.active;
    g.estate[plot]={owner:p.id,level:initial,kind:stages[initial]};
    const price=types[stages[initial+2]].cost;
    p.cash=price;
    visitWalker(g,'keeper',26);
    sameSeatAgain(g);
    landOn(g,plot);
    assert.equal(p.cash,price);
    assert.equal(g.estate[plot].level,initial+1);
    assert.equal(g.phase,'offer');
    assert.equal(g.offer.kind,'build');
    assert.equal(g.offer.blessed,true);
    assert.equal(g.offer.price,price);
    assert.equal(g.land(),false);
    assert.ok(g.decide(accept));
    assert.equal(g.phase,'end');
    assert.equal(g.offer,null);
    assert.equal(g.decide(true),false);
    const level=initial+1+Number(accept);
    checkLot(g.estate[plot],p.id,level);
    assert.equal(p.cash,accept?0:price);
    assert.equal(p.out,false);
    assert.equal(g.logs.filter(e=>e.category==='upgrade').length,1);
  }
});

test('beginner CPUs take 75% of eligible purchases and paid upgrades, without reducing human or hard actions',()=>{
  for(const seat of [0,1,2,3])for(const kind of ['buy','build'])for(const roll of [.2499,.25]){
    const g=clean(36,true);
    g.turn=seat;
    if(kind==='build')g.estate[plot].owner=seat;
    landOn(g,plot);
    assert.equal(g.offer.kind,kind);
    g.rng=()=>seat===0?assert.fail('no hesitation roll for human seat'):roll;
    const accept=seat===0||roll>=.25;
    assert.equal(g.cpuChoice(),accept);
    assert.ok(g.decide(accept));
    assert.equal(g.estate[plot].owner,kind==='build'||accept?seat:-1);
    assert.equal(g.estate[plot].level,Number(kind==='build'&&accept));
  }
  const hard=clean();
  hard.turn=2;
  hard.easy=false;
  landOn(hard,plot);
  hard.rng=()=>assert.fail('hard mode should not roll for hesitation');
  assert.equal(hard.cpuChoice(),true);
});

test('one beginner decision covers all hostile cards, including fallback roadblocks and sweeps',()=>{
  for(const action of ['swap','steal','barrier','transfer'])for(const roll of [.2499,.25]){
    const g=clean(36,true);
    g.turn=1;
    const p=g.active;
    p.taxi=p.gift=0;
    g.estate[plot].owner=1; // Also a fallback roadblock target if a trade is skipped.
    if(action==='swap'||action==='steal')g.round=6;
    if(action==='steal')p.swap=0;
    if(action==='transfer')p.spirit={kind:'jinx',left:2};
    let draws=0;
    g.rng=()=>draws++===0?roll:.99;
    g.cpuPrepare();
    assert.equal(g.logs[0]?.category,roll>=.25?action:undefined);
    assert.equal(draws,1);
  }
});

test('beginner odds cover gifts, precision dice, defensive sweeps and reversing',()=>{
  for(const seat of [1,2,3])for(const action of ['gift','taxi','sweep','reverse'])for(const roll of [.2499,.25]){
    const g=clean(36,true);
    g.turn=seat;
    const p=g.active;
    p.pos=0;
    p.gift=Number(action==='gift');
    p.taxi=Number(action==='taxi');
    if(action==='taxi')g.estate[plot]={owner:seat,level:3,kind:'hotel'};
    else g.estate[plot]={owner:0,level:3,kind:'hotel'};
    if(action==='sweep')g.blocks.set(plot,0);
    let draws=0;
    g.rng=()=>draws++===0?roll:.99;
    const act=roll>=.25;
    const target=g.cpuPrepare();
    assert.equal(target,act&&action==='taxi'?plot:0);
    assert.equal(draws,1+Number(act&&action==='gift'),'only an opened gift needs a second draw');
    if(target)assert.ok(g.roll(target));
    assert.equal(g.logs[0]?.category,act?action:undefined);
    assert.equal(p[action],Number(!act));
  }
});

test('road sweeps use the same 75% odds, and hard mode and human actions skip the extra roll',()=>{
  for(const seat of [0,1,2,3])for(const easy of [true,false])for(const roll of [.2499,.25]){
    const g=clean();
    g.turn=seat;
    g.easy=easy;
    g.active.pos=0;
    g.road.set(1,'barrier');
    assert.deepEqual(g.roll(),[1,2]);
    const limited=easy&&seat!==0;
    let draws=0;
    g.rng=()=>{draws++;return roll;};
    const sweep=!limited||roll>=.25;
    const choice=g.cpuRoad();
    assert.equal(draws,Number(limited));
    assert.equal(choice,sweep?'sweep':'stop');
    assert.ok(g.chooseRoad(choice));
    assert.ok(g.land());
    assert.equal(g.active.pos,sweep?2:1);
    assert.equal(g.active.sweep,Number(!sweep));
    if(!limited){
      const h=clean();
      h.turn=seat;h.easy=easy;
      h.active.pos=0;
      h.active.gift=h.active.taxi=0;
      h.estate[plot].owner=seat;
      h.rng=()=>assert.fail('no extra roll in hard mode or for the human seat');
      h.cpuPrepare();
      assert.equal(h.blocks.get(plot),seat);
    }
  }
});

test('all three cashless opponents target their own lot with precision dice under keeper',()=>{
  for(const seat of [1,2,3]){
    const g=clean();
    while(g.turn!==seat){skipShop(g);assert.ok(g.next());}
    const p=g.active;
    p.cash=0;
    p.gift=0; // No competing pre-roll gift action.
    p.taxi=1;
    g.estate[11]={owner:seat,level:2,kind:'cafe'};
    visitWalker(g,'keeper');
    sameSeatAgain(g);
    g.road.clear();
    g.rng=()=>.25;
    const target=g.cpuPrepare();
    assert.equal(target,6);
    assert.deepEqual(g.roll(target),[6,7,8,9,10,11]);
    assert.ok(g.land());
    assert.equal(p.taxi,0);
    assert.equal(g.phase,'end');
    checkLot(g.estate[11],seat,3);
    assert.equal(p.cash,0);
    assert.equal(p.out,false);
  }
});

test('keeper skips passed lots and full hotels become landmarks',()=>{
  const g=clean(),p=g.active;
  visitWalker(g,'keeper');
  sameSeatAgain(g);
  g.estate[3].owner=p.id;
  g.estate[4]={owner:p.id,level:3,kind:'hotel'};
  landOn(g,4);
  assert.equal(g.phase,'end');
  assert.equal(g.offer,null);
  assert.equal(g.estate[3].level,0);
  checkLot(g.estate[4],p.id,3,true);
  assert.ok(!g.logs.some(e=>e.category==='upgrade'));
});

test('keeper grants a free house on purchase, including stops at a self-placed roadblock',()=>{
  const cost=board[plot].price, extra=types.cafe.cost;
  for(let seat=0;seat<4;seat++)for(const blocked of [false,true])
    for(const action of ['skip','unaffordable','exact','decline','build']){
      const g=clean();
      while(g.turn!==seat){skipShop(g);assert.ok(g.next());}
      const p=g.active;
      visitWalker(g,'keeper');
      sameSeatAgain(g);
      const cash=p.cash=action==='unaffordable'?cost-1:action==='exact'?cost:cost+extra;
      if(blocked){
        g.road.clear();
        p.pos=plot-1;
        assert.ok(g.use('barrier',plot));
        assert.deepEqual(g.roll(),[plot]);
        assert.ok(g.land());
        assert.equal(g.blocks.has(plot),false);
      }else landOn(g,plot);
      assert.equal(g.offer.kind,'buy');
      checkLot(g.estate[plot],-1,0);
      if(action==='skip'||action==='unaffordable'){
        if(action==='unaffordable')assert.equal(g.decide(true),false);
        assert.ok(g.decide(false));
        checkLot(g.estate[plot],-1,0);
        assert.equal(p.cash,cash);
        assert.equal(g.phase,'end');
        assert.ok(!g.logs.some(e=>e.category==='upgrade'));
        continue;
      }
      assert.ok(g.decide(true));
      checkLot(g.estate[plot],p.id,1);
      assert.equal(p.cash,cash-cost);
      assert.equal(g.phase,'offer');
      assert.equal(g.offer.kind,'build');
      assert.equal(g.offer.blessed,true);
      assert.equal(g.offer.price,extra);
      assert.equal(g.next(),false);
      if(action==='exact')assert.equal(g.decide(true),false);
      const build=action==='build';
      assert.ok(g.decide(build));
      assert.equal(g.phase,'end');
      assert.equal(g.decide(true),false);
      checkLot(g.estate[plot],p.id,build?2:1);
      assert.equal(p.cash,cash-cost-(build?extra:0));
      assert.equal(g.logs.filter(e=>e.category==='buy').length,1);
      assert.equal(g.logs.filter(e=>e.category==='upgrade'&&e.delta===0).length,1);
    }
});

test('a new spirit replaces the previous effect and starts a fresh three-turn term',()=>{
  const kinds=['luck','jinx','keeper'];
  for(const previous of kinds)for(const next of kinds){
    if(previous===next)continue;
    const g=clean(),p=g.active;
    visitWalker(g,previous);
    sameSeatAgain(g);
    visitWalker(g,next);
    const cash=p.cash;
    sameSeatAgain(g);
    assert.deepEqual(p.spirit,{kind:next,left:3});
    assert.equal(luckLevel(p),Number(next==='luck'));
    assert.equal(p.cash-cash,{luck:220,jinx:-110,keeper:0}[next]);
    g.estate[plot].owner=p.id;
    landOn(g,plot);
    assert.equal(g.estate[plot].level,Number(next==='keeper'));
    assert.equal(g.phase,'offer');
    assert.equal(g.offer.kind,'build');
    assert.equal(Boolean(g.offer.blessed),next==='keeper');
  }
});

test('a block before an encounter hides it; stopping or arrest preserves a later block',()=>{
  const g=clean();
  g.blocks.set(1,1);
  g.road.set(3,'redlight');
  assert.deepEqual(g.roll(4),[1]);
  assert.equal(g.roadEvent,null);
  assert.ok(g.land());
  assert.equal(g.road.get(3),'redlight');
  assert.equal(g.blocks.size,0);
  for(const action of ['stop','rush','sweep']){
    const h=clean();
    h.road.set(1,action==='sweep'?'barrier':'redlight');
    h.blocks.set(4,1);
    assert.deepEqual(h.roll(6),[1,2,3,4]);
    assert.ok(h.chooseRoad(action));
    assert.ok(h.land());
    assert.equal(h.active.pos,{stop:1,rush:20,sweep:4}[action]);
    assert.equal(h.blocks.has(4),action!=='sweep');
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
    assert.ok(g.decide(false));
  }
});

test('round 35: no forced sale, only selected assets change and one receipt settles the bill',()=>{
  for(const easy of [true,false]){
    const g=clean(36,easy),p=g.active,to=g.players[1];
    g.round=35;
    p.cash=15;p.shield=0;
    for(const i of [17,23,27])g.estate[i]={owner:0,level:1,kind:'house'};
    g.estate[8]={owner:1,level:3,kind:'hotel'};
    const before=JSON.stringify(g.estate);
    landOn(g,8);
    assert.equal(g.phase,'debt');
    assert.equal(g.debt.amount,1800);
    assert.equal(g.roll(),false);
    assert.equal(g.land(),false);
    assert.equal(g.next(),false);
    assert.equal(g.decide(true),false);
    assert.equal(g.use('reverse'),false);
    const quote=(i,kind)=>g.debtOptions().find(o=>o.i===i&&o.kind===kind)?.amount;
    assert.deepEqual([17,23,27].map(i=>quote(i,'sell')),[925,900,800]);
    for(const i of [17,23,27])assert.equal(quote(i,'downgrade'),225);
    for(const [i,kind] of [[8,'sell'],[8,'downgrade'],[9,'sell'],[-1,'sell'],[17,'invalid']]){
      assert.equal(g.settle(i,kind),false);
    }
    assert.equal(JSON.stringify(g.estate),before);
    assert.equal(p.cash,15);
    assert.equal(to.cash,8000);
    assert.ok(g.settle(17,'downgrade'));
    checkLot(g.estate[17],0,0);
    assert.equal(quote(17,'sell'),700);
    assert.equal(g.settle(17,'downgrade'),false);
    assert.ok(g.settle(23,'sell'));
    checkLot(g.estate[23],-1,0);
    checkLot(g.estate[27],0,1);
    assert.equal(g.settle(23,'sell'),false);
    assert.equal(g.phase,'debt');
    assert.equal(p.cash,15+225+900);
    assert.equal(to.cash,8000);
    assert.equal(p.totals.fees,0);
    assert.ok(g.settle(27,'sell'));
    assert.equal(g.phase,'end');
    assert.equal(g.settle(17,'sell'),false);
    checkLot(g.estate[17],0,0);
    checkLot(g.estate[27],-1,0);
    assert.equal(p.cash,140);
    assert.equal(to.cash,9800);
    assert.equal(p.totals.fees,1800);
    assert.equal(to.totals.rent,1800);
    assert.equal(g.logs.filter(e=>e.category==='fee').length,1);
    assert.equal(g.logs.filter(e=>e.category==='rent').length,1);
    const credits=g.logs.filter(e=>e.id===0&&e.delta>0).reverse();
    assert.deepEqual(credits.map(e=>e.delta),[225,900,800]);
    for(const e of credits)bilingual(e.text);
  }
});

test('downgrades remove crowns and resume both toll and landing rent without replay',()=>{
  for(const [toll,stay] of [[3,4],[4,3]]){
    const g=clean(),p=g.active;
    p.backwards=toll>stay;
    p.pos=toll-2*(stay-toll);
    g.estate[toll]={owner:1,level:3,kind:'hotel',landmark:true};
    g.estate[stay]={owner:2,level:1,kind:'house'};
    g.estate[16]={owner:0,level:3,kind:'hotel',landmark:true};
    g.estate[27].owner=0;
    const a=g.fee(toll,true),b=g.fee(stay);
    p.cash=a-300;
    assert.ok(g.roll(3));
    assert.ok(g.land());
    assert.equal(g.phase,'debt');
    assert.equal(g.debt.amount,a);
    assert.equal(p.pos,toll);
    assert.ok(g.settle(16,'downgrade'));
    checkLot(g.estate[16],0,2);
    assert.equal(g.fee(16,true,g.players[1]),0);
    assert.equal(g.phase,'debt');
    assert.equal(g.debt.amount,b);
    assert.equal(p.pos,stay);
    assert.equal(p.cash,250);
    assert.equal(g.players[1].totals.rent,a);
    assert.equal(g.players[2].totals.rent,0);
    assert.ok(g.settle(16,'downgrade'));
    assert.equal(g.phase,'end');
    checkLot(g.estate[16],0,1);
    checkLot(g.estate[27],0,0);
    assert.equal(p.cash,250+375-b);
    assert.equal(p.totals.fees,a+b);
    assert.equal(g.players[2].totals.rent,b);
    assert.deepEqual(g.logs.filter(e=>e.category==='fee').reverse().map(e=>e.transfer.i),[toll,stay]);
  }
});

test('a fine and a toll on the same space resume at the prize and a buildable lot',()=>{
  const g=clean(),p=g.active;
  p.pos=1;p.cash=35;
  g.road.set(3,'redlight');
  g.estate[3]={owner:1,level:3,kind:'hotel',landmark:true};
  g.estate[4]={owner:0,level:1,kind:'house'};
  g.estate[23]={owner:0,level:3,kind:'hotel'};
  g.pickup={i:4,kind:'envelope'};
  assert.ok(g.roll(3));
  g.rng=()=>.9;
  assert.ok(g.chooseRoad('rush'));
  assert.ok(g.land());
  assert.equal(g.debt.amount,260);
  assert.ok(g.settle(4,'downgrade'));
  assert.equal(p.pos,3);
  assert.equal(p.cash,0);
  assert.equal(g.debt.amount,1575);
  assert.ok(g.settle(23,'sell'));
  assert.equal(p.totals.fees,1575);
  assert.equal(p.cash,1825-1575+360);
  assert.equal(g.pickup,null);
  assert.equal(g.offer.kind,'build');
  checkLot(g.estate[4],0,0);
  assert.ok(g.decide(true));
  checkLot(g.estate[4],0,1);
  assert.equal(p.cash,160);
  assert.equal(g.phase,'end');
});

test('red light and fate card can pause the same turn, without double charging or rerolling',()=>{
  const g=clean(),p=g.active,dest=tiles('fate')[0].i;
  const card=events.fate.find(c=>c.choices.some(o=>o.amount===-500));
  const choice=card.choices.findIndex(o=>o.amount===-500);
  g.decks.fate.push(card);
  g.road.set(dest-1,'redlight');
  g.estate[17]={owner:0,level:1,kind:'house'};
  p.pos=dest-2;p.cash=35;
  assert.ok(g.roll(2));
  g.rng=()=>.9;
  assert.ok(g.chooseRoad('rush'));
  g.rng=()=>assert.fail('unexpected reroll during settlement');
  assert.ok(g.land());
  assert.equal(g.phase,'debt');
  assert.equal(g.debt.amount,260);
  assert.ok(g.settle(17,'downgrade'));
  assert.equal(p.cash,0);
  assert.equal(p.out,false);
  assert.equal(p.pos,dest);
  assert.equal(g.phase,'offer');
  assert.equal(g.offer.card,card);
  assert.ok(g.decide(choice));
  assert.equal(g.phase,'debt');
  assert.equal(g.debt.amount,500);
  assert.equal(g.decide(choice),false);
  assert.ok(g.settle(17,'sell'));
  assert.equal(p.cash,200);
  assert.equal(g.phase,'end');
  assert.deepEqual(g.logs.filter(e=>e.delta<0).reverse().map(e=>e.delta),[-260,-500]);
});

test('insolvency after manual sale pays the available amount once and stops on the toll',()=>{
  const g=clean(),p=g.active;
  p.pos=1;p.cash=10;
  g.estate[3]={owner:1,level:3,kind:'hotel',landmark:true};
  g.estate[4]={owner:2,level:3,kind:'hotel',landmark:true};
  g.estate[27].owner=0;
  assert.ok(g.roll(4));
  assert.ok(g.land());
  assert.equal(g.phase,'debt');
  assert.equal(p.out,false);
  assert.ok(g.settle(27,'sell'));
  assert.equal(g.phase,'end');
  assert.equal(p.out,true);
  assert.equal(p.cash,0);
  assert.equal(p.pos,3);
  assert.deepEqual(g.path,[2,3]);
  assert.equal(p.totals.fees,585);
  assert.equal(g.players[1].totals.rent,585);
  assert.equal(g.players[2].totals.rent,0);
  assert.ok(g.next());
  assert.equal(g.phase,'over');
});

test('computer players cover a small shortfall by removing one level and keep their lots',()=>{
  for(const seat of [1,2,3]){
    const g=clean();
    g.turn=seat;
    g.estate[8]={owner:0,level:1,kind:'house'};
    g.estate[16]={owner:seat,level:1,kind:'house'};
    g.estate[27].owner=seat;
    const fee=g.fee(8);
    g.active.cash=fee-1;
    landOn(g,8);
    assert.equal(g.phase,'end');
    checkLot(g.estate[16],seat,0);
    checkLot(g.estate[27],seat,0);
    assert.equal(g.active.cash,224);
    assert.equal(g.players[0].totals.rent,fee);
  }
});

test('half-value sale by choice, exact payment, insolvency and elimination',()=>{
  const g=clean(), p=g.active, to=g.players[1];
  g.estate[plot]={owner:0,level:2,kind:'cafe'};
  const full=p.cash+Math.floor(g.value(plot)/2), old=to.cash;
  assert.equal(g.pay(full,to),null);
  assert.equal(g.phase,'debt');
  assert.equal(g.debt.amount,full);
  assert.ok(g.settle(plot,'sell'));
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

// Give the active seat a fixed pair of legal dice. Keep all four seats in
// rotation, but have the other three skip their shops between these throws.
function travel(g,steps,destination){
  if(g.phase==='end')sameSeatAgain(g);
  g.road.clear();
  const first=Math.min(6,steps-1);
  const dice=[first,steps-first];
  assert.ok(dice.every(n=>n>=1&&n<=6));
  g.rng=()=>dice.length?(dice.shift()-.5)/6:0;
  assert.equal(g.roll().at(-1),destination);
  assert.ok(g.land());
  assert.equal(g.land(),false);
  if(g.phase==='offer'){
    assert.ok(['shop','buy'].includes(g.offer.kind));
    assert.ok(g.decide(false));
  }
  assert.equal(g.active.pos,destination);
}

test('every seat can pass or land on both checkpoints in either direction and earn one bonus per lap',()=>{
  for(const seat of [0,1,2,3])for(const dir of [1,-1])for(const extra of [0,1]){
    const g=clean();
    g.turn=seat;
    const p=g.active;
    assert.ok(g.players.every(q=>q.pos===0&&q.cash===8000&&!q.lapReady&&q.totals.lap===0));
    if(dir<0)assert.ok(g.use('reverse'));
    for(const lap of [1,2]){
      travel(g,lap===1?10:10-extra,wrap(dir*10));
      assert.equal(p.lapReady,false);
      travel(g,10+extra,20+dir*extra);
      assert.equal(p.lapReady,true);
      assert.equal(p.jail,0);
      travel(g,10-extra,wrap(dir*30));
      assert.equal(p.cash,8000+(lap-1)*1800);
      travel(g,10+extra,wrap(dir*extra));
      assert.equal(p.cash,8000+lap*1800);
      assert.equal(p.totals.lap,lap*1800);
      assert.equal(p.lapReady,false);
      assert.equal(g.logs.filter(e=>e.category==='lap'&&e.id===seat).length,lap);
      assert.ok(g.players.every(q=>q===p||q.cash===8000&&!q.lapReady&&q.totals.lap===0));
    }
    sameSeatAgain(g);
    p.reverse=1;
    assert.ok(g.use('reverse'));
    travel(g,4,wrap(dir*(extra-4)));
    assert.equal(p.totals.lap,3600);
  }
});

test('roadblocks before the halfway point or Start cannot count spaces beyond the stop',()=>{
  for(const dir of [1,-1]){
    const g=clean(),p=g.active;
    if(dir<0)assert.ok(g.use('reverse'));
    travel(g,10,wrap(dir*10));
    g.blocks.set(20-dir,1);
    travel(g,12,20-dir);
    assert.equal(p.lapReady,false);
    travel(g,11,wrap(dir*30));
    assert.equal(p.lapReady,true);
    g.blocks.set(wrap(-dir),1);
    travel(g,12,wrap(-dir));
    assert.equal(p.totals.lap,0);
    assert.equal(p.lapReady,true);
    travel(g,2,wrap(dir));
    assert.equal(p.totals.lap,1800);
    assert.equal(p.lapReady,false);
  }
});

test('being sent to jail never substitutes for walking to a checkpoint',()=>{
  const g=clean(),p=g.active;
  g.arrest();
  assert.ok(g.release('wait'));
  assert.equal(p.pos,20);
  assert.equal(p.lapReady,false);
  travel(g,10,30);
  travel(g,10,0);
  assert.equal(p.cash,8000);
  assert.equal(p.totals.lap,0);
});

test('spirit scoring and actual payouts agree on halfway eligibility in both directions',()=>{
  for(const dir of [1,-1])for(const ready of [false,true]){
    const g=clean(),p=g.active;
    if(dir<0)assert.ok(g.use('reverse'));
    p.pos=wrap(-dir*4);
    p.lapReady=ready;
    g.bless('luck');
    assert.equal(g.landingScore(4),ready?1800:0);
    assert.equal(p.lapReady,ready);
    // Three lands on a vacant lot, four lands on Start. Only prefer Start when eligible.
    const dice=[0,.2,0,.2,.2];
    g.rng=()=>dice.shift();
    assert.equal(g.roll().length,ready?4:3);
    assert.ok(g.land());
    assert.equal(p.cash,ready?9800:8000);
    assert.equal(p.totals.lap,ready?1800:0);
  }
});

test('a reverse opening can buy the seventh lot after crossing Start on round six',()=>{
  // Follow the main road, with a seed that avoids the different card spaces
  // in each chapter. All three would be short of cash without the bonus.
  const {seed,positions,prices:costs,cash}={
    paris:{seed:413,positions:[34,25,19,11,6,36,32],prices:[1450,1250,1300,900,1300,1350,1550],cash:2450},
    egypt:{seed:525,positions:[31,27,21,13,9,39,32],prices:[1200,1150,1450,800,1550,800,1550],cash:2850},
    japan:{seed:455,positions:[29,21,15,6,5,38,37],prices:[1050,1450,1500,1300,950,1250,900],cash:2400}
  }[chapter];
  const g=new Game(seeded(seed)),p=g.active;
  assert.ok(g.use('reverse'));
  const lastTurn=6*g.players.length; // Human turn in round seven.
  for(let turn=0;turn<=lastTurn;turn++){
    const player=g.turn===0;
    const target=player?0:g.cpuPrepare();
    if(g.phase==='roll'){
      assert.ok(g.roll(target));
      if(g.roadEvent)assert.ok(g.chooseRoad(player?'stop':g.cpuRoad()));
      assert.ok(g.land());
      if(player){
        const n=g.round-1;
        assert.equal(p.pos,positions[n]);
        assert.equal(g.offer.kind,'buy');
        assert.equal(g.offer.price,costs[n]);
        assert.equal(p.totals.lap,n<5?0:1800);
        if(n===6)assert.equal(p.cash,cash);
      }
      while(g.phase==='offer')assert.ok(g.decide(player?true:g.cpuChoice()));
    }
    if(turn<lastTurn)assert.ok(g.next());
  }
  assert.equal(g.plots(p).length,7);
  assert.ok(cash-1800<costs[6]);
  assert.equal(p.cash,cash-costs[6]);
});

test('road choices, blocked double input, reactive use and red lights',()=>{
  for(const [kind,action,random,delta,destination] of [
    ['redlight','stop',0,100,1], ['redlight','rush',.34,0,20],
    ['redlight','rush',.35,-260,2], ['barrier','stop',0,0,1],
    ['barrier','sweep',0,0,2]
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
    assert.equal(p.barrier,barrier);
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

test('one payment pairs both ledger entries with the correct tile, payer and owner',()=>{
  const g=clean();
  g.turn=2;
  const payer=g.players[2],me=g.players[0],other=g.players[1];
  const toll=24,stay=26;
  Object.assign(g.estate[toll],{owner:0,level:3,landmark:true,kind:'hotel'});
  Object.assign(g.estate[stay],{owner:1,level:2,kind:'cafe'});
  const before=g.players.map(p=>p.cash);
  const a=g.rent(toll,3),b=g.rent(stay);
  g.charge(stay,true);
  assert.equal(g.logs.length,0);
  g.charge(toll,true);
  g.charge(stay);
  assert.equal(me.cash,before[0]+a);
  assert.equal(other.cash,before[1]+b);
  assert.equal(payer.cash,before[2]-a-b);
  const receipts=g.logs.filter(e=>e.category==='rent').reverse();
  assert.equal(receipts.length,2);
  for (const [index,i,owner,amount,kind] of [[0,toll,0,a,'Crown toll'],[1,stay,1,b,'Landing rent']]) {
    const receipt=receipts[index],t=receipt.transfer;
    assert.deepEqual([t.payer,t.owner,t.i,t.amount,t.kind[1]],[2,owner,i,amount,kind]);
    const debit=g.logs.find(e=>e.category==='fee'&&e.transfer===t);
    assert.equal(receipt.delta,amount);
    assert.equal(debit.delta,-amount);
    for(const lang of [0,1])for(const entry of [debit,receipt]){
      const text=entry.text[lang];
      for(const label of ['#'+(i+1),payer.name[lang],g.players[owner].name[lang],t.kind[lang],t.site[lang]])assert.ok(text.includes(label),text);
    }
  }
});

function simulate(seed){
  const g=new Game(seeded(seed));
  const spaces=new Set();
  const spiritsCollected=[0,0,0,0];
  function settleHumanBills(){
    let actions=0;
    while(g.phase==='debt'){
      assert.equal(g.turn,0);
      assert.ok(++actions<=N*4,'stuck raising cash on seed '+seed);
      const options=g.debtOptions();
      assert.ok(options.length>0);
      const {i,kind}=options[(seed+actions)%options.length];
      assert.ok(g.settle(i,kind));
    }
  }
  assert.equal(g.limit,36);
  let turns=0;
  while(g.phase!=='over'){
    assert.ok(++turns<=g.limit*g.players.length,'turn cap exceeded for seed '+seed);
    assert.equal(g.phase,'roll');
    assert.equal(g.active.out,false);
    const gift=g.pickup&&{...g.pickup},round=g.round;
    const target=g.cpuPrepare();
    if(g.phase==='roll'){
      assert.ok(g.roll(target),'roll failed for seed '+seed);
      if(g.roadEvent)assert.ok(g.chooseRoad(g.cpuRoad()));
      const prior=g.active.spirit;
      assert.ok(g.land());
      settleHumanBills();
      if(g.active.spirit&&g.active.spirit!==prior)spiritsCollected[g.turn]++;
      spaces.add(board[g.active.pos].kind);
      let offers=0;
      while(g.phase==='offer'){
        assert.ok(++offers<=2,'too many decisions at one stop on seed '+seed);
        if(offers===2){
          assert.equal(g.offer.kind,'build');
          assert.equal(g.offer.blessed,true);
        }
        const kind=g.offer.kind, choice=g.cpuChoice();
        assert.ok(g.decide(choice),'CPU stuck at '+kind+' seed '+seed);
        settleHumanBills();
      }
    }
    assert.equal(g.phase,'end');
    checkMap(g);
    if(g.pickup)assert.deepEqual(g.pickup,gift);
    const unclaimed=g.pickup&&{...g.pickup};
    assert.ok(g.next());
    if(g.round===round||unclaimed)assert.deepEqual(g.pickup,unclaimed);
    else assert.ok(g.pickup);
    checkMap(g);
    for(const p of g.players){
      for(const key of ['cash','pos','jail',...Object.keys(prices)]){
        assert.ok(Number.isSafeInteger(p[key])&&p[key]>=0,key+' invalid on seed '+seed);
      }
      assert.ok(p.pos<N);
    }
    for(const [i,e] of g.estate.entries()){
      if(e.owner<0)assert.equal(e.level,0);
      else{
        assert.equal(board[i].kind,'plot');
        assert.equal(g.players[e.owner].out,false);
      }
      assert.equal(e.kind,['land','house','cafe','hotel'][e.level]);
      if(e.landmark)assert.equal(e.level,3);
    }
  }
  const rank=g.ranking();
  assert.equal(rank.length,4);
  assert.ok(rank.every(p=>g.worth(p)<=g.worth(rank[0])));
  assert.equal(g.players.reduce((s,p)=>s+p.totals.rent-p.totals.fees,0),0);
  const trades={swap:0,steal:0};
  for(const {category,id,target} of g.logs){
    if(!Object.hasOwn(trades,category))continue;
    assert.ok(g.players[target]&&target!==id,'invalid CPU trade target on seed '+seed);
    trades[category]++;
  }
  return {turns,spaces,spiritsCollected,trades,winner:rank[0].id,early:g.round<g.limit,worth:g.players.map(p=>g.worth(p))};
}

test('seeded full games with CPU control of all seats',()=>{
  assert.deepEqual(simulate(0),simulate(0));
  const runs=500, wins=[0,0,0,0], worth=[0,0,0,0], coverage=new Set();
  const spiritsCollected=[0,0,0,0];
  const trades={swap:0,steal:0};
  let turns=0, early=0;
  for(let seed=0;seed<runs;seed++){
    const g=simulate(seed);
    turns+=g.turns;
    early+=Number(g.early);
    trades.swap+=g.trades.swap;
    trades.steal+=g.trades.steal;
    wins[g.winner]++;
    g.worth.forEach((n,i)=>worth[i]+=n);
    g.spiritsCollected.forEach((n,i)=>spiritsCollected[i]+=n);
    g.spaces.forEach(k=>coverage.add(k));
  }
  assert.deepEqual(coverage,new Set(board.map(t=>t.kind)));
  assert.ok(trades.swap>0&&trades.steal>0,'CPU should exercise both trading actions');
  assert.ok(spiritsCollected.every(n=>n>0),'each seat should encounter a spirit');
  console.log({runs,turns,wins,spiritsCollected,trades,meanWorth:worth.map(n=>Math.round(n/runs)),early,spaceTypes:coverage.size});
});
}
