/* Bind each map to its own deck, labels and prices. Game state never crosses chapters. */
(function (scope, makeRules) {
  const node=typeof module==='object' && module.exports;
  const routes=node?require('./routes.js'):scope.TourRoutes;
  scope.Paris=makeRules('paris', routes.paris, (node?require('./events.js'):scope).ParisEvents);
  scope.Japan=makeRules('japan', routes.japan, (node?require('./japan-events.js'):scope).JapanEvents);
  scope.Egypt=makeRules('egypt', routes.egypt, (node?require('./egypt-events.js'):scope).EgyptEvents);
})(typeof module==='object'&&module.exports ? module.exports : window, function (chapter, points, events) {
  'use strict';

  const [chanceIndex,fateIndex]={paris:[2,22],egypt:[7,25],japan:[13,34]}[chapter];
  const specials={0:'start',10:'shop',20:'jail',30:'shop',[chanceIndex]:'chance',[fateIndex]:'fate'};
  const openingApproach=i=>[chanceIndex,fateIndex].some(stop=>i<stop&&Math.floor(i/10)===Math.floor(stop/10));
  const stations=chapter==='japan'?[5,15,25,35]:[];

  const {districts,landmarks,currency,market,streetNames,buildings}={
    paris:{
      currency:'€',market:['聖誕市集','Holiday market'],
      districts:[['艾菲爾','Eiffel'],['香榭大道','Champs-Élysées'],['蒙馬特','Montmartre'],['瑪黑','Le Marais']],
      landmarks:null,
      streetNames:[
        ['花市','Flowers'],['河岸','Quay'],['劇院','Opera'],['廣場','Plaza'],['公園','Park'],['小巷','Lane'],
        ['書店','Bookshop'],['麵包坊','Bakery'],['畫廊','Gallery']
      ],
      buildings:[['巴黎小屋','Townhouse'],['精品公寓','Apartments'],['大飯店','Grand hotel']]
    },
    egypt:{
      currency:'E£',market:['露天市集','Bazaar'],
      districts:[['開羅','Cairo'],['吉薩','Giza'],['路克索','Luxor'],['亞斯文','Aswan']],
      landmarks:[['開羅塔','Cairo Tower'],['吉薩大金字塔','Great Pyramid of Giza'],['路克索神殿','Luxor Temple'],['亞斯文高壩','Aswan High Dam']],
      streetNames:[
        ['香料街','Spice Lane'],['駱駝驛站','Camel Post'],['陶藝坊','Pottery'],['廣場','Square'],
        ['棕櫚園','Palm Grove'],['織毯街','Weaver Row'],['燈飾街','Lantern Lane'],['茶館','Tea House'],['珠寶坊','Jewellers']
      ],
      buildings:[['泥磚小屋','Mudbrick house'],['庭院別墅','Courtyard villa'],['沙漠飯店','desert hotel']]
    },
    japan:{
      currency:'¥',market:['花見市集','Hanami market'],
      districts:[['京都','Kyoto'],['奈良','Nara'],['大阪','Osaka'],['東京','Tokyo']],
      landmarks:[['金閣寺','Kinkaku-ji'],['東大寺','Tōdai-ji'],['大阪城','Osaka Castle'],['東京鐵塔','Tokyo Tower']],
      streetNames:[
        ['和菓子舖','Sweet Shop'],['燈籠小路','Lantern Lane'],['湯屋','Bathhouse'],['神社參道','Shrine Walk'],
        ['櫻花公園','Sakura Park'],['手染工坊','Dye Studio'],['商店街','Shopping Street'],['蕎麥麵店','Soba Shop'],['竹林小徑','Bamboo Path']
      ],
      buildings:[['町屋','Machiya'],['茶屋','Teahouse'],['溫泉旅館','Onsen inn']]
    }
  }[chapter];
  const names = [['黃金獵犬','Goldie'],['白貓','Mimi'],['小狐狸','Rémy'],['熊貓','Bao']];
  const colors = ['#ba2130','#155bb4','#096745','#702b9b'];
  const ownerTags=[['我','Me'],['貓','Cat'],['狐','Fox'],['熊','Bao']];
  const euro = n => currency + n.toLocaleString('en-US');
  const labels={
    plot:['建地','Lot'], start:['出發廣場','Start'], shop:market,
    chance:['機會','Chance'], fate:['命運','Fate'], jail:['監獄','Jail'], mystery:['驚喜卡','Mystery'],
    luck:['幸運女神','Lady Luck'], jinx:['倒楣鬼','Jinx'], keeper:['土地守護神','Hearthkeeper']
  };
  const board = points.map(({x,y},i) => {
    const district=Math.floor(i/10), slot=i%10;
    const kind=specials[i]||'plot';
    const lot=[1,3,4,6,7,9,2,8,5].indexOf(slot);
    // Exchange the former card spaces for the lots displaced on this map.
    const source=i===2?chanceIndex:i===22?fateIndex:i;
    const price=kind==='plot'?800+50*((source*7+Math.floor(source/10)*5)%16):0;
    const label=[0,1].map(l=>districts[district][l]+(l?' · ':'')+
      (kind==='plot'?streetNames[lot]:labels[kind])[l]);
    return {i,x,y,kind,district,price,label,landmark:price&&landmarks?landmarks[district]:null};
  });
  const halfway=board.length/2;
  const jailIndex=board.findIndex(t=>t.kind==='jail'),lapBonus=1800,bailPrice=450;
  const types={
    land:{name:['空地','Land'],cost:0,rate:.10},
    house:{name:buildings[0],cost:450,rate:.35},
    cafe:{name:buildings[1],cost:750,rate:.75},
    hotel:{name:buildings[2],cost:1100,rate:1.50}
  };
  const levels=Object.keys(types);
  // Luck grows on the next three turns of this player, independent of the other seats.
  const luckLevel=p=>p.spirit?.kind==='luck'?4-p.spirit.left:0;
  const luckDiscount=p=>[0,50,75,100][luckLevel(p)];
  const empty=()=>({owner:-1,level:0,kind:'land'});
  const prices={barrier:280,taxi:420,transfer:390,swap:330,steal:510,sweep:160,bail:250,shield:540,reverse:150,gift:290};
  const gifts=Object.keys(prices).filter(k=>k!=='gift');
  const beginnerGifts=[...gifts,'summon'];
  const effectNames={
    summon:['請神卡','Spirit Call'],
    barrier:['路障','Roadblock'],taxi:['遙控雙骰','Precision dice'],transfer:['指定轉移卡','Pass the Jinx'],sweep:['掃帚','Broom'],
    swap:['交換卡','Item swap'],steal:['搶奪卡','Item snatch'],
    bail:['出獄券','Jail pass'],shield:['免租券','Rent pass'],reverse:['轉向卡','Reverse'],
    gift:['禮物盒','Mystery gift'],luck:labels.luck,jinx:labels.jinx
  };
  const cashText=n=>(n>0?'+':n<0?'−':'')+euro(Math.abs(n));
  function effectText({effect,amount},l,player){
    switch(effect){
      case 'risk':return (l?'50% +':'各半機率 +')+euro(900)+(l?' / 50% −':' 或 −')+euro(300);
      case 'cash':return cashText(amount);
      case 'luck':case 'jinx':return labels[effect][l]+(l?' · 3 turns':'附身 3 回合');
      case 'jail':
        if(player&&luckLevel(player))return l?'Lady Luck keeps you out of jail':'幸運女神保護，免入獄';
        return l?'Go to jail for one turn':'送進監獄一回合';
      case 'boom':return l?'Local rent +50% · 3 rounds':'本區租金 +50% · 3 回合';
      case 'slump':return l?'Local rent −50% · 3 rounds':'本區租金減半 · 3 回合';
      case 'snow':return l?'Half speed for the next four turns':'接下來 4 人次步數減半';
      case 'land':return l?'A vacant lot or '+euro(800)+' if sold out':'獲贈空地，售罄改領 '+euro(800);
      default:return effectNames[effect][l]+' × '+amount;
    }
  }
  const spiritKinds=['luck','jinx','keeper'], spiritLimit=2;
  const wrap=i=>(i+board.length)%board.length;
  const pick=(rng,list)=>list[Math.floor(rng()*list.length)];
  class Game {
    constructor(rng=Math.random,limit=36,easy=true){
      this.rng=rng;this.limit=limit;this.round=1;this.turn=0;this.phase='roll';
      this.easy=easy;
      this.estate=board.map(empty);
      this.players=names.map((name,id)=>({
        name,id,cash:8000,pos:0,taxi:2,sweep:1,bail:0,shield:0,summon:0,
        backwards:false,lapReady:false,reverse:1,barrier:2,gift:1,transfer:1,swap:1,steal:1,jail:0,spirit:null,out:false,
        totals:{rent:0,fees:0,lap:0}
      }));
      // Deal once. Only a Beginner player's mystery gifts can replenish Spirit Calls.
      if(easy){
        for(const item of Object.keys(prices))this.players[0][item]++;
        this.players[0].summon=3;
      }
      this.blocks=new Map();this.walkers=new Map();this.pickup=null;this.scatter();
      this.market=districts.map(()=>null);this.snow=0;
      this.logs=[];this.decks={chance:[],fate:[]};this.offer=null;this.debt=null;
      this.dice=[];this.path=[];this.used=false;this.misfires=new Set();
      this.notice=['輪到你了！','Your turn!'];
    }
    get active(){return this.players[this.turn];}
    get backwards(){return this.active.backwards;}
    free(){return this.phase==='roll'&&!this.active.jail&&!this.active.out;}
    plots(p){return board.filter(t=>this.estate[t.i].owner===p.id);}
    value(i){return board[i].price+levels.slice(1,this.estate[i].level+1).reduce((s,k)=>s+types[k].cost,0);}
    worth(p){return p.cash+this.plots(p).reduce((s,t)=>s+this.value(t.i),0);}
    ranking(){return this.players.slice().sort((a,b)=>Number(a.out)-Number(b.out)||this.worth(b)-this.worth(a)||b.cash-a.cash);}
    log(zh,en,p=this.active,delta=0,category='action',target=null){
      this.notice=[zh,en];
      this.logs.unshift({round:this.round,id:p.id,text:this.notice,delta,category,target});
    }
    // A sale and a series of refunds use the same valuation. No level pays twice.
    debtOptions(){
      if(!this.debt)return [];
      return this.plots(this.active).flatMap(({i})=>{
        const {level}=this.estate[i],options=[];
        if(level)options.push({i,kind:'downgrade',amount:Math.floor(types[levels[level]].cost/2)});
        options.push({i,kind:'sell',amount:Math.floor(this.value(i)/2)});
        return options;
      });
    }
    redeem({i,kind,amount}){
      const e=this.estate[i],[zh,en]=board[i].label;
      this.active.cash+=amount;
      if(kind==='downgrade'){
        e.kind=levels[--e.level];
        delete e.landmark;
        this.log(zh+' 降至'+types[e.kind].name[0]+' +'+euro(amount),
          en+' · Reduced to '+types[e.kind].name[1]+' +'+euro(amount),this.active,amount);
      }else{
        this.estate[i]=empty();
        this.log('出售'+zh+' +'+euro(amount),'Sold '+en+' +'+euro(amount),this.active,amount);
      }
    }
    pay(amount,to=null,reason=[],record=null){
      if(this.debt)return null;
      const p=this.active;
      if(p.cash<amount&&this.plots(p).length){
        this.debt={amount,to,reason,record,phase:this.phase};
        this.phase='debt';
        if(!p.id)return null; // Only the player can authorize a change to their lots.
        // CPU seats raise cash one level at a time, preserving land where possible.
        while(p.cash<amount){
          const options=this.debtOptions();
          if(!options.length)break;
          const upgrades=options.filter(o=>o.kind==='downgrade');
          const pool=upgrades.length?upgrades:options;
          const loss=o=>this.rent(o.i)-(o.kind==='sell'?0:this.rent(o.i,this.estate[o.i].level-1));
          this.redeem(pool.reduce((a,b)=>loss(b)<loss(a)?b:a));
        }
        this.phase=this.debt.phase;
        this.debt=null;
      }
      const paid=Math.min(amount,p.cash);
      p.cash-=paid;
      if(to)to.cash+=paid;
      if(paid<amount)p.out=true;
      if(record)record(paid);
      return paid;
    }
    settle(i,kind){
      const debt=this.debt;
      if(!debt||this.phase!=='debt'||this.turn!==0)return false;
      const option=this.debtOptions().find(o=>o.i===i&&o.kind===kind);
      if(!option)return false;
      this.redeem(option);
      debt.last=this.notice;
      if(this.active.cash<debt.amount&&this.plots(this.active).length)return true;
      this.debt=null;
      this.phase=debt.phase;
      this.pay(debt.amount,debt.to,debt.reason,debt.record);
      if(debt.resume)debt.resume();
      return true;
    }
    reward(zh,en,n,key='event'){
      const p=this.active;
      const record=delta=>this.log(zh+' '+cashText(delta),en+' '+cashText(delta),p,delta,key);
      if(n<0)this.pay(-n,null,[zh,en],paid=>record(-paid));
      else{p.cash+=n;record(n);}
    }
    rent(i,level){
      const district=board[i].district,rate=this.market[district]?.rate||1;
      const e=this.estate[i];
      const base=Math.round(board[i].price*types[levels[level??e.level]].rate*rate);
      return level==null&&e.landmark?base*3:base;
    }
    fee(i,passing=false,guest=this.active){
      const e=this.estate[i];
      if(e.owner<0||e.owner===(guest.id??this.turn)||(passing&&!e.landmark))return 0;
      const rate=guest.spirit?.kind==='jinx'?140:100-luckDiscount(guest);
      return Math.round((passing?this.rent(i,3):this.rent(i))*rate/100);
    }
    charge(i,passing=false){
      const n=this.fee(i,passing),p=this.active,owner=this.players[this.estate[i].owner],t=board[i];
      const zh=passing?'金冠經過費':this.estate[i].landmark?'金冠停留租金':'停留租金';
      const en=passing?'Crown toll':this.estate[i].landmark?'Crown rent':'Landing rent';
      if(luckLevel(p)){
        const saved=euro((passing?this.rent(i,3):this.rent(i))-n);
        this.log('幸運度 '+luckLevel(p)+' · '+zh+'減免 '+luckDiscount(p)+'%，省下 '+saved,
          'Luck '+luckLevel(p)+' · '+luckDiscount(p)+'% off '+en.toLowerCase()+', saved '+saved,p,0,'luck');
      }
      if(!n)return;
      if(p.shield){
        p.shield--;this.log('免租券省下 '+euro(n),'Rent pass saved '+euro(n),p,0,'shield');return;
      }
      const site=this.estate[i].landmark&&t.landmark?t.landmark:t.label;
      const lot='#'+(i+1)+' ';
      const bill=lot+zh+' · '+site[0]+' · ',billEn=lot+en+' · '+site[1]+' · ';
      this.pay(n,owner,[bill+'付給'+owner.name[0],billEn+'Pay '+owner.name[1]],paid=>{
        p.totals.fees+=paid;owner.totals.rent+=paid;
        const transfer={payer:p.id,owner:owner.id,i,kind:[zh,en],site,amount:paid};
        this.log(bill+p.name[0]+'付給'+owner.name[0]+' −'+euro(paid),
          billEn+p.name[1]+' paid '+owner.name[1]+' −'+euro(paid),p,-paid,'fee');
        this.logs[0].transfer=transfer;
        this.log(bill+owner.name[0]+'向'+p.name[0]+'收取 +'+euro(paid),
          billEn+owner.name[1]+' received from '+p.name[1]+' +'+euro(paid),owner,paid,'rent');
        this.logs[0].transfer=transfer;
      });
    }
    canBless(kind){
      if(!spiritKinds.includes(kind)||this.players.some(q=>q!==this.active&&q.spirit?.kind===kind))return false;
      // A card can recruit a spirit already on the street, but never add a third.
      const others=this.players.filter(q=>q!==this.active&&q.spirit).length;
      return others+this.walkers.size<spiritLimit||[...this.walkers.values()].includes(kind);
    }
    bless(kind){
      if(!this.canBless(kind)){
        this.log('神靈已同行或名額已滿，原狀態不變','Spirit already taken or both slots full. No change.');
        return false;
      }
      for(const [i,k] of this.walkers)if(k===kind)this.walkers.delete(i);
      this.active.spirit={kind,left:3};
      this.log(labels[kind][0]+'附身 3 回合',labels[kind][1]+' joins for 3 turns',this.active,0,kind);
      return true;
    }
    placeSpirits(){
      // A roadblock holds its target in place across the two-round rotation.
      const previous=this.walkers;
      const waiting=new Map([...previous].filter(([i])=>this.blocks.has(i)));
      const held=this.players.flatMap(p=>p.spirit?[p.spirit.kind]:[]);
      const available=spiritKinds.filter(k=>!held.includes(k)&&![...waiting.values()].includes(k));
      const free=board.filter(t=>t.kind==='plot'&&t.i!==this.pickup?.i&&!this.blocks.has(t.i)
        &&!this.players.some(q=>!q.out&&q.pos===t.i));
      while(held.length+waiting.size<spiritLimit&&available.length){
        const open=free.filter(t=>!waiting.has(t.i));
        if(!open.length)break;
        const fresh=open.filter(t=>!previous.has(t.i)&&[...waiting.keys()].every(i=>board[i].district!==t.district));
        const first=this.round===1&&waiting.size===0;
        // Both directions start with a reachable spirit. The forward one is friendly.
        const nearStart=this.round===1?open.filter(t=>{
          const steps=first?t.i:board.length-t.i;
          return steps>=3&&steps<=6;
        }):[];
        const tile=pick(this.rng,nearStart.length?nearStart:fresh.length?fresh:open);
        const positive=available.filter(k=>k!=='jinx');
        const kind=pick(this.rng,first&&positive.length?positive:available);
        waiting.set(tile.i,kind);
        available.splice(available.indexOf(kind),1);
      }
      this.walkers=waiting;
    }
    arrest(){
      const p=this.active;
      p.jail=1;p.pos=jailIndex;
      this.log('警車押送至第 '+(jailIndex+1)+' 格監獄','Police escort to jail on space '+(jailIndex+1),p,0,'jail');
    }
    release(how){
      const p=this.active;
      if(this.phase!=='roll'||!p.jail)return false;
      if(how==='wait'){
        this.log('服刑一回合，已出獄','Served one turn. Released.',p,0,'release');this.finish();
      }else if(how==='bail'&&p.cash>=bailPrice)this.reward('繳交保釋金','Posted bail',-bailPrice,'release');
      else if(how==='ticket'&&p.bail>0){
        p.bail--;this.log('使用出獄券','Used a jail pass',p,0,'bail');
      }else return false;
      p.jail=0;return true;
    }
    // A single shared prize survives every rotation until a pawn lands on it.
    placePickup(){
      if(this.pickup)return;
      const open=board.filter(t=>t.kind==='plot'&&!this.road.has(t.i)&&!this.walkers.has(t.i)
        &&!this.blocks.has(t.i)&&!this.players.some(p=>!p.out&&p.pos===t.i));
      const nearby=this.round===1?open.filter(t=>t.i>=3&&t.i<=9):[];
      if(open.length)this.pickup={i:pick(this.rng,nearby.length?nearby:open).i,kind:pick(this.rng,['envelope','kit'])};
    }
    scatter(){
      this.placeSpirits();
      const prior=this.road;
      this.road=new Map();
      this.placePickup();
      // Keep the opening approaches to the card spaces clear.
      const pool=['barrier','redlight'];
      const free=board.filter(t=>t.kind==='plot'&&t.i!==this.pickup?.i&&!this.walkers.has(t.i)
        &&(this.round>1||t.i>9&&t.i<34&&!openingApproach(t.i))
        &&!this.blocks.has(t.i)&&!this.players.some(p=>!p.out&&p.pos===t.i));
      for(const kind of pool){
        const available=free.filter(t=>!this.road.has(t.i));
        if(!available.length)break;
        const fresh=available.filter(t=>!prior?.has(t.i));
        const spread=fresh.filter(t=>[...this.road.keys()].every(i=>board[i].district!==t.district));
        this.road.set(pick(this.rng,spread.length?spread:fresh.length?fresh:available).i,kind);
      }
    }
    receive(item,amount=1){
      const p=this.active;
      p[item]+=amount;
      this.log('獲得'+effectNames[item][0]+' × '+amount,'Received '+effectNames[item][1]+' × '+amount,p,0,'kit');
    }
    ahead(n,dir=this.backwards?-1:1){
      return Array.from({length:n},(_,i)=>wrap(this.active.pos+(i+1)*dir));
    }
    targets(){
      // Co-located pawns can all leave. Only re-entering a tile triggers a block.
      const here=this.active.pos;
      return [here,...this.ahead(12)].filter(i=>!this.blocks.has(i)&&!this.road.has(i)
        &&(i===here||!this.players.some(p=>!p.out&&p.pos===i)));
    }
    obstacles(){
      return this.ahead(12).filter(i=>this.blocks.has(i)||this.road.get(i)==='barrier');
    }
    trades(key,i,give){
      const p=this.active,q=this.players[i];
      if(!Number.isInteger(i)||!q||q===p||q.out||!['swap','steal'].includes(key)||!p[key])return [];
      const items=Object.keys(prices);
      const takes=items.filter(k=>q[k]>0);
      if(key==='steal')return takes;
      const offers=items.filter(k=>p[k]>Number(k==='swap')&&takes.some(t=>t!==k));
      if(give===undefined)return offers;
      return offers.includes(give)?takes.filter(k=>k!==give):[];
    }
    summonTargets(){
      if(!this.easy||this.turn!==0||!this.free()||!this.active.summon)return [];
      const result=[];
      for(const [space,kind] of this.walkers)result.push({kind,space,left:3});
      for(const q of this.players){
        if(q!==this.active&&!q.out&&q.spirit)result.push({...q.spirit,owner:q.id});
      }
      return result;
    }
    canUse(key){
      if(key==='summon')return this.summonTargets().length>0;
      // Only the human can chain items. A misfire saves the card but prevents retry spam.
      return this.free()&&(this.turn===0||!this.used)&&Object.hasOwn(prices,key)
        &&this.active[key]>0&&!this.misfires.has(key);
    }
    misfireChance(key){
      return this.active.spirit?.kind==='jinx'&&['barrier','reverse','gift','swap','steal'].includes(key)?.2:0;
    }
    use(key,i,give,take){
      const p=this.active;
      if(!this.canUse(key))return false;
      if(key==='barrier'&&!this.targets().includes(i))return false;
      if(key==='swap'&&!give)return false;
      if((key==='swap'||key==='steal')&&!this.trades(key,i,give).includes(take))return false;
      const risk=this.misfireChance(key);
      if(risk&&this.rng()<risk){
        this.used=true;this.misfires.add(key);
        this.log('倒楣鬼搗蛋！'+effectNames[key][0]+'觸發 '+risk*100+'% 失敗機率。道具沒扣，下回合可再用。',
          'Jinx foiled your '+effectNames[key][1]+' ('+risk*100+'% chance). You kept the item. Try again next turn.',p,0,'fizzle');
        return true;
      }
      let zh='',en='';
      switch(key){
        case 'summon':{
          const source=this.summonTargets().find(s=>s.kind===i);
          if(!source)return false;
          const {kind,space,owner,left}=source,other=this.players[owner];
          if(other)other.spirit=null;
          else this.walkers.delete(space);
          // As with a transfer, the current turn counts. No extra start-of-turn rewards.
          p.spirit=this.turnSpirit={kind,left};
          const from=other?other.name:['第 '+(space+1)+' 格','space '+(space+1)];
          p.summon--;this.used=true;
          this.log('從'+from[0]+'請來'+labels[kind][0]+'，含本回合共 '+left+' 回合',
            'Called '+labels[kind][1]+' from '+from[1]+' for '+left+(left===1?' turn':' turns')+' including this one',
            p,0,key,owner);
          return true;
        }
        case 'swap':case 'steal':{
          const q=this.players[i];
          if(key==='swap'){
            p[give]--;q[give]++;
            zh=' · 用'+effectNames[give][0]+'換到'+q.name[0]+'的';
            en=' · Traded '+effectNames[give][1]+' for '+q.name[1]+'’s ';
          }else{
            zh=' · 搶到'+q.name[0]+'的';
            en=' · Took '+q.name[1]+'’s ';
          }
          q[take]--;p[take]++;
          zh+=effectNames[take][0];en+=effectNames[take][1];
          break;
        }
        case 'transfer':{
          const target=this.players[i];
          if(p.spirit?.kind!=='jinx'||!Number.isInteger(i)||!target||target===p||target.out)return false;
          [p.spirit,target.spirit]=[target.spirit,p.spirit];
          // The incoming spirit affects this roll. Count this turn, without
          // paying out start-of-turn effects again or shortening the Jinx.
          this.turnSpirit=p.spirit;
          zh=' · '+target.name[0]+'接到倒楣鬼（剩 '+target.spirit.left+' 回合）';
          en=' · '+target.name[1]+' gets Jinx ('+target.spirit.left+' left)';
          if(p.spirit){
            zh+='，'+p.name[0]+'換回'+labels[p.spirit.kind][0]+'（剩 '+p.spirit.left+' 回合）';
            en+=', '+p.name[1]+' gets '+labels[p.spirit.kind][1]+' ('+p.spirit.left+' left)';
          }
          break;
        }
        case 'barrier':
          this.blocks.set(i,p.id);
          zh='設在第 '+(i+1)+' 格';en=' on space '+(i+1);break;
        case 'reverse':
          p.backwards=!p.backwards;
          zh=p.backwards?' · 持續逆時針前進':' · 恢復順時針前進';
          en=p.backwards?' · Now moving counterclockwise':' · Back to clockwise';
          break;
        case 'sweep':{
          if(p.spirit?.kind==='jinx'){p.spirit=null;zh='趕走倒楣鬼';en=' cleared Jinx';}
          else{
            const first=this.obstacles()[0];if(first==null)return false;
            this.blocks.delete(first);this.road.delete(first);
            zh='清除第 '+(first+1)+' 格路障';en=' cleared space '+(first+1);
          }
          break;
        }
        case 'gift':{
          const reward=pick(this.rng,this.easy&&p.id===0?beginnerGifts:gifts);
          this.receive(reward,2);
          zh=' · '+effectNames[reward][0]+' × 2';
          en=' · '+effectNames[reward][1]+' × 2';
          break;
        }
        default:return false;
      }
      this.used=true;p[key]--;
      this.log(effectNames[key][0]+zh,effectNames[key][1]+en,p,0,key,['transfer','swap','steal'].includes(key)?i:null);
      return true;
    }
    spiritChance(){
      const p=this.active;
      return p.spirit?.kind==='jinx'?.35:[0,.25,.35,.45][luckLevel(p)];
    }
    route(sum){
      const path=this.ahead(this.snow?Math.ceil(sum/2):sum);
      const block=path.findIndex(i=>this.blocks.has(i));
      if(block>=0)path.length=block+1;
      return path;
    }
    landingGuest(i,player=this.active){
      const kind=this.walkers.get(i);
      return kind&&this.canBless(kind)?{id:player.id,spirit:{kind,left:3}}:player;
    }
    // Tolls precede arrival. A new spirit affects landing rent only. A
    // zero charge leaves the player's passes untouched, as in charge().
    quoteRoute(path){
      let rent=0,passes=0;
      for(const [step,i] of path.entries()){
        const passing=step<path.length-1;
        const guest=passing?this.active:this.landingGuest(i);
        const cost=this.fee(i,passing,guest);
        if(cost&&passes<this.active.shield)passes++;
        else rent+=cost;
      }
      return {rent,passes};
    }
    landingScore(sum){
      const path=this.route(sum);
      // Estimate only visible benefits. Neither deck nor future random draws are sampled.
      const i=path.at(-1),t=board[i],e=this.estate[i],p=this.active;
      const {rent}=this.quoteRoute(path);
      // A roll can never cover the half-board between the checkpoint and Start.
      const bonus=p.lapReady&&path.includes(0)?lapBonus:0;
      const road=this.road.get(path.find(j=>this.road.has(j)));
      const street=({barrier:-100,redlight:-60})[road]||0;
      const prize=this.pickup?.i===i?320:0;
      let score=({chance:180,fate:0,shop:250})[t.kind]||0;
      if(t.price){
        if(e.owner===p.id)score=e.landmark?120:650;
        else if(e.owner<0)score=p.cash>=t.price?340:0;
      }
      const encounter=({luck:1050,keeper:950,jinx:-1000})[this.walkers.get(i)]||0;
      return score+bonus+street+prize+encounter-rent;
    }
    roll(target=0){
      const p=this.active;
      if(!this.free()||!Number.isInteger(target)||target<0||target===1||target>12||(target&&!this.canUse('taxi')))return false;
      if(target){
        const a=Math.max(1,target-6);this.dice=[a,target-a];p.taxi--;this.used=true;
        this.log('遙控雙骰 · '+target,'Precision dice · '+target,p,0,'taxi');
      }else{
        const pair=()=>Array.from({length:2},()=>1+Math.floor(this.rng()*6));
        this.dice=pair();
        const chance=this.spiritChance();
        if(chance&&this.rng()<chance){
          const alt=pair(),a=this.dice[0]+this.dice[1],b=alt[0]+alt[1],kind=p.spirit.kind;
          if((this.landingScore(b)-this.landingScore(a))*(kind==='luck'?1:-1)>0){
            this.dice=alt;
            this.log(labels[kind][0]+'改變點數 '+a+' → '+b,labels[kind][1]+' changed your roll '+a+' → '+b,p,0,kind);
          }
        }
      }
      this.phase='travel';
      const sum=this.dice[0]+this.dice[1];
      this.path=this.route(sum);
      const i=this.path.find(j=>this.road.has(j));
      this.roadEvent=i==null?null:{i,kind:this.road.get(i),action:null};
      return this.path;
    }
    roadChoices(){
      const r=this.roadEvent;
      if(this.phase!=='travel'||!r||r.action)return [];
      if(r.kind==='redlight')return ['stop','rush'];
      if(r.kind==='barrier')return this.active.sweep?['stop','sweep']:['stop'];
      return [];
    }
    chooseRoad(action){
      if(!this.roadChoices().includes(action))return false;
      this.roadEvent.action=action;
      if(action==='rush')this.roadEvent.caught=!luckLevel(this.active)&&this.rng()<(this.active.spirit?.kind==='jinx'?.65:.35);
      if(action==='stop'||this.roadEvent.caught)this.path.length=this.path.indexOf(this.roadEvent.i)+1;
      return true;
    }
    meet(){
      const {kind,action,i,caught}=this.roadEvent,p=this.active;
      this.road.delete(i);this.roadEvent=null;
      if(action==='sweep'){p.sweep--;this.log('掃除施工路障','Cleared the work zone',p,0,'sweep');}
      else if(kind==='barrier')this.log('施工路障，提早停下','Roadworks! Stopped early',p,0,'blocked');
      else if(kind==='redlight'){
        if(action==='stop')this.reward('停等紅燈，安全獎','Safe stop bonus',100,'redlight');
        else if(luckLevel(p))this.log('女神幫忙！相機沒拍到，免罰也免入獄','Lady Luck! The camera missed you. No fine or jail.',p,0,'luck');
        else if(caught)this.arrest();
        else this.reward('闖紅燈罰單','Red light ticket',p.spirit?.kind==='jinx'?-390:-260,'redlight');
      }
    }
    take(deck){
      const pile=this.decks[deck];
      if(!pile.length){
        pile.push(...events[deck]);
        for(let i=pile.length-1;i>0;i--){
          const j=Math.floor(this.rng()*(i+1));
          [pile[i],pile[j]]=[pile[j],pile[i]];
        }
      }
      return pile.pop();
    }
    drawChoice(n){
      const {card}=this.offer,c=card.choices[n],p=this.active;
      if(!Number.isInteger(n)||!c)return false;
      const [zh,en]=card.title;
      let {amount,effect}=c;
      if(effect==='risk'){amount=this.rng()<.5?900:-300;effect='cash';}
      this.log(zh+' · '+c.label[0],en+' · '+c.label[1],p,0,board[p.pos].kind);
      if(effect==='cash')this.reward(zh,en,amount);
      else if(effect==='luck'||effect==='jinx')this.bless(effect);
      else if(effect==='jail'&&luckLevel(p))this.log('女神替你作證，免入獄！','Lady Luck vouched for you. No jail!',p,0,'luck');
      else if(effect==='jail')this.arrest();
      else if(effect==='land'){
        const vacant=board.filter(t=>t.price&&this.estate[t.i].owner===-1);
        if(!vacant.length)this.reward('替代獎金','Cash alternative',800);
        else{
          const t=pick(this.rng,vacant);this.estate[t.i].owner=p.id;
          this.log('繼承'+t.label[0]+'空地','Inherited '+t.label[1],p,0,'buy');
        }
      }else if(effect==='boom'||effect==='slump'||effect==='snow'){
        if(effect==='snow'){this.snow=4;this.freshSnow=true;}
        else this.market[board[p.pos].district]={rate:effect==='boom'?1.5:.5,until:this.round+3};
        this.log(effectText(c,0),effectText(c,1),p,0,effect);
      }else this.receive(effect,amount);
      return this.finish();
    }
    finish(){
      this.offer=null;
      // A card or a landing can leave one last bill before ending this turn.
      if(this.debt){this.debt.resume=()=>this.finish();return true;}
      this.phase='end';
      if(this.active.out){
        this.active.spirit=null;
        this.log('資產耗盡，破產退場','Bankrupt and out of the game');
      }
      return true;
    }
    ask(kind,price=0,card=null,blessed=false){
      this.offer={kind,i:this.active.pos,price,card,blessed};
      this.phase='offer';
      return true;
    }
    // Buying the lot under the pawn and revisiting it share one upgrade path.
    developLot(){
      const p=this.active,i=p.pos,e=this.estate[i];
      const blessed=p.spirit?.kind==='keeper';
      if(blessed){
        const oldRent=this.rent(i);
        e.kind=levels[++e.level];
        const rentChange=euro(oldRent)+' → '+euro(this.rent(i));
        this.log('土地守護神免費升級為'+types[e.kind].name[0]+' · 租金 '+rentChange,
          'Free upgrade from the Hearthkeeper! '+types[e.kind].name[1]+' · Rent '+rentChange,p,0,'upgrade');
        if(e.level===3)return this.finish();
      }
      return this.ask('build',types[levels[e.level+1]].cost,null,blessed);
    }
    land(){
      if(this.phase!=='travel'||(this.roadEvent&&!this.roadEvent.action))return false;
      // Suspend at each unpaid ticket or toll. Resume at the exact instruction
      // that follows it, even if a second bill falls on the very same space.
      const trip=this.walkPath();
      const advance=()=>{
        const result=trip.next();
        if(result.done)return result.value;
        this.debt.resume=advance;
        return true;
      };
      return advance();
    }
    *walkPath(){
      const p=this.active;
      for(const i of this.path){
        p.pos=i;
        // Only count spaces actually traversed. Jail transfers and
        // bouncing across Start with another Reverse do not earn extra laps.
        if(i===halfway)p.lapReady=true;
        if(i===0&&p.lapReady){
          p.lapReady=false;
          this.reward('繞回起點','Start bonus',lapBonus,'lap');p.totals.lap+=lapBonus;
        }
        if(this.roadEvent?.i===i)this.meet();
        if(this.debt)yield;
        if(p.out||p.jail){
          // Stop at the light even if a fine, rather than an arrest, ended play.
          this.path.length=this.path.indexOf(i)+1;
          return this.finish();
        }
        // Red lights and roadblocks can shorten the route. Only intermediate lots charge tolls.
        const lot=this.estate[i];
        if(i!==this.path.at(-1)&&lot.landmark&&lot.owner!==p.id){
          this.charge(i,true);
          if(this.debt)yield;
          if(p.out){
            this.path.length=this.path.indexOf(i)+1;
            this.roadEvent=null;
            return this.finish();
          }
        }
        if(this.blocks.has(i)){
          const by=this.players[this.blocks.get(i)];this.blocks.delete(i);
          this.log('撞上'+by.name[0]+'的路障，停在第 '+(i+1)+' 格',
            'Stopped by '+by.name[1]+'’s roadblock on space '+(i+1),p,0,'blocked');
        }
      }
      const t=board[p.pos],e=this.estate[p.pos];
      const visitor=this.walkers.get(p.pos);
      if(visitor)this.bless(visitor);
      if(this.pickup?.i===p.pos){
        const {kind}=this.pickup;
        this.pickup=null;
        if(kind==='envelope')this.reward('撿到紅包','Red envelope',360,kind);
        else this.receive(pick(this.rng,Object.keys(prices)));
        this.logs[0].prize=kind;
      }
      switch(t.kind){
        case 'plot':
          if(e.owner<0)return this.ask('buy',t.price);
          if(e.owner!==p.id)this.charge(t.i);
          else if(e.landmark)this.log(t.landmark?'回到自己的'+t.landmark[0]:'回到自己的地標飯店',
            t.landmark?'Back at your own landmark · '+t.landmark[1]:'A night at your own landmark hotel');
          else if(e.level===3){
            e.landmark=true;
            const [zh,en]=t.landmark||['地標飯店',''];
            this.log('免費發展為'+zh+' · 經過 '+euro(this.rent(t.i,3))+'，停留 '+euro(this.rent(t.i)),
              'Free landmark upgrade'+(en?' · '+en:'')+' · Pass '+euro(this.rent(t.i,3))+' · Stay '+euro(this.rent(t.i)),p,0,'landmark');
          }
          else return this.developLot();
          break;
        case 'shop':
          this.ask('shop');
          this.offer.free=!!luckLevel(p)&&this.rng()<this.spiritChance();
          return true;
        case 'chance':case 'fate':return this.ask('card',0,this.take(t.kind));
        case 'jail':this.log('探監日，自由出入','Just visiting. No jail time.');break;
        case 'start':this.log('回到出發廣場','Back at Start');break;
      }
      return this.finish();
    }
    shopPrice(key){
      if(this.offer?.free)return 0;
      const rate={luck:75,jinx:125}[this.active.spirit?.kind]||100;
      return Math.round(prices[key]*rate/100);
    }
    decide(choice){
      if(this.phase!=='offer'||this.offer.i!==this.active.pos)return false;
      const {i,kind,price}=this.offer,p=this.active,t=board[i],e=this.estate[i];
      if(kind==='card')return this.drawChoice(choice);
      if(choice===false){
        if(this.offer.blessed)this.log('保留免費升級，這次不加蓋','Kept the free upgrade and skipped further construction');
        else this.log('略過'+t.label[0],'Passed on '+t.label[1]);
        return this.finish();
      }
      if(kind==='shop'){
        if(!Object.hasOwn(prices,choice)||p.cash<this.shopPrice(choice))return false;
        const cost=this.shopPrice(choice);
        p[choice]++;this.reward((cost?'買下':'免費領取')+effectNames[choice][0],(cost?'Bought ':'Free ')+effectNames[choice][1],-cost,'shop');
      }else{
        if(choice!==true||price>p.cash)return false;
        if(kind==='buy'&&e.owner===-1)e.owner=p.id;
        else if(kind==='build'&&e.owner===p.id&&e.level<3)e.kind=levels[++e.level];
        else return false;
        this.reward(t.label[0]+' · '+types[e.kind].name[0],t.label[1]+' · '+types[e.kind].name[1],-price,kind);
        if(kind==='buy'&&p.spirit?.kind==='keeper')return this.developLot();
      }
      return this.finish();
    }
    startTurn(){
      const p=this.active;
      this.phase='roll';this.used=false;this.misfires.clear();
      this.turnSpirit=p.spirit;this.snowTurn=this.snow>0;
      this.dice=[];this.path=[];
      if(p.spirit){
        if(p.spirit.kind==='luck')this.reward('幸運度 '+luckLevel(p)+' · 過路費減免 '+luckDiscount(p)+'% · 女神送禮',
          'Luck '+luckLevel(p)+' · '+luckDiscount(p)+'% off rent · Lady Luck’s gift',220,'luck');
        else if(p.spirit.kind==='jinx')this.reward('倒楣鬼搗蛋','Jinx strikes',-Math.min(110,p.cash),'jinx');
        const chance=this.spiritChance();
        if(chance&&this.rng()<chance){
          const keys=Object.keys(prices);
          if(luckLevel(p))this.receive(pick(this.rng,keys));
          else{
            const loose=keys.filter(k=>p[k]&&k!=='sweep'&&k!=='transfer');
            if(loose.length){
              const lost=pick(this.rng,loose);
              p[lost]--;
              this.log('倒楣鬼害你掉了'+effectNames[lost][0],'Jinx made you drop '+effectNames[lost][1],p,0,'jinx');
            }
          }
        }
      }
    }
    next(){
      if(this.phase!=='end')return false;
      const p=this.active;
      if(this.snowTurn&&this.snow&&!this.freshSnow)this.snow--;
      this.freshSnow=false;
      if(p.spirit&&p.spirit===this.turnSpirit&&--p.spirit.left===0){
        this.log(labels[p.spirit.kind][0]+'離開了',labels[p.spirit.kind][1]+' has left.');
        p.spirit=null;
      }
      if(this.players[0].out||this.players.filter(q=>!q.out).length===1){
        this.phase='over';return true;
      }
      do{
        this.turn=(this.turn+1)%4;
        if(!this.turn){
          if(this.round===this.limit){this.phase='over';return true;}
          this.round++;
          this.market=this.market.map(m=>m&&m.until>this.round?m:null);
          if(this.round%2===1)this.scatter();
          else this.placePickup();
        }
      }while(this.active.out);
      this.startTurn();return true;
    }
    cpuRoad(){
      const r=this.roadEvent,choices=this.roadChoices();
      if(choices.includes('sweep')&&this.cpuCommits())return 'sweep';
      if(choices.includes('rush')&&this.fee(r.i)>450)return 'rush';
      return choices[0];
    }
    cpuCommits(){
      return this.turn===0||!this.easy||this.rng()>=.25;
    }
    cpuPrepare(){
      const p=this.active;
      if(this.phase!=='roll')return 0;
      if(p.jail){
        this.release(p.bail?'ticket':p.cash>1300?'bail':'wait');
        if(!this.free())return 0;
      }
      // One decision for the whole pre-roll inventory. No fallback rerolls.
      if(!this.cpuCommits())return 0;
      if(p.spirit?.kind==='jinx'&&p.transfer){
        const other=this.ranking().find(q=>q!==p&&!q.out);
        if(other)this.use('transfer',other.id);
      }else if(p.spirit?.kind==='jinx'&&p.sweep)this.use('sweep');
      else if(p.gift)this.use('gift');
      if(this.used)return 0;
      const ahead=this.ahead(this.snow?6:12);
      // Precision dice cannot aim beyond a block or improve a forced stop.
      const block=ahead.findIndex(i=>this.blocks.has(i));
      const scores=ahead.map((i,k)=>{
        if(block>=0&&(k>block||block<(this.snow?1:2)))return 0;
        const e=this.estate[i],t=board[i];
        const visitor=this.walkers.get(i);
        if(visitor==='jinx')return -1;
        if(visitor&&(!p.spirit||p.spirit.kind==='jinx'))return 6;
        if(e.owner===p.id&&e.level===3&&!e.landmark)return 15;
        if(e.owner===p.id&&e.level<3){
          if(p.spirit?.kind==='keeper')return 10+e.level;
          if(p.cash>=types[levels[e.level+1]].cost)return (p.id===3?8:5)+e.level;
        }
        if(this.pickup?.i===i&&e.owner<0)return 4;
        if(e.owner===-1&&t.price&&p.cash>=t.price+600)return p.id===2?4:3;
        return 0;
      });
      const goals=this.snow?scores:scores.map((v,k)=>k?v:0);
      const best=Math.max(...goals);
      if(p.taxi&&best>=(p.id===2?4:5))return (goals.indexOf(best)+1)*(this.snow?2:1);
      if(this.round>=6&&(p.swap||p.steal)){
        const rivals=this.ranking().filter(q=>!q.out&&q!==p);
        const wanted=['taxi','shield','bail','barrier'].find(k=>!p[k]&&rivals.some(q=>q[k]));
        if(wanted){
          const rival=rivals.find(q=>q[wanted]);
          const spare=this.trades('swap',rival.id).find(k=>p[k]>1&&k!==wanted);
          if(spare&&this.use('swap',rival.id,spare,wanted))return 0;
          if(p.steal&&this.use('steal',rival.id,null,wanted))return 0;
        }
      }
      if(p.barrier){
        const targets=this.targets();
        const i=[p.pos,...ahead].find(i=>targets.includes(i)&&this.estate[i].owner===p.id);
        if(i!=null&&this.use('barrier',i))return 0;
      }
      if(p.sweep&&this.obstacles().some(i=>this.fee(i)>=400))this.use('sweep');
      const danger=path=>path.reduce((sum,i)=>sum+this.fee(i),0);
      if(danger(ahead)>danger(this.ahead(ahead.length,p.backwards?1:-1))+800){
        if(p.reverse)this.use('reverse');
      }
      return 0;
    }
    cpuChoice(){
      if(this.phase!=='offer')return false;
      const {kind,price,card}=this.offer,p=this.active;
      if(kind==='card'){
        const utility=c=>({cash:c.amount,risk:p.id===2?500:150,barrier:300,bail:p.bail?80:270,
          taxi:530,shield:p.shield?150:420,luck:720,land:1100,gift:350,boom:200}[c.effect]||100);
        return card.choices.length>1&&utility(card.choices[1])>utility(card.choices[0])?1:0;
      }
      const buffer=[700,1100,400,800][p.id];
      if(kind==='shop'){
        const stock=['taxi','shield','barrier','sweep','gift','steal','swap','transfer'];
        if(this.offer.free)return stock.find(k=>!p[k])||'taxi';
        return stock.find(k=>!p[k]&&this.shopPrice(k)+buffer<=p.cash)||false;
      }
      return p.cash>=price+(kind==='build'?Math.floor(buffer*.6):buffer)&&this.cpuCommits();
    }
  }
  return {chapter,Game,board,stations,landmarks,types,events,labels,districts,names,colors,ownerTags,euro,levels,prices,
    effectNames,effectText,jailIndex,bailPrice,lapBonus,luckLevel,luckDiscount};
});
