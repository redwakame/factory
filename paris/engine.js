/* Paris rules. No DOM, network or persistent state. Pass an RNG to replay tests. */
(function (scope) {
  'use strict';
  const corners=[[0,0],[0,-10],[10,-10],[10,0],[0,0]];
  const points = [];
  for (let i = 1; i < corners.length; i++) {
    let [u,v] = corners[i-1];
    const [a,b] = corners[i];
    while (u !== a || v !== b) {
      points.push({x:u-v, y:u+v});
      u += Math.sign(a-u);
      v += Math.sign(b-v);
    }
  }

  const districts=[['艾菲爾','Eiffel'],['香榭大道','Champs-Élysées'],['蒙馬特','Montmartre'],['瑪黑','Le Marais']];
  const names = [['黃金獵犬','Goldie'],['白貓','Mimi'],['小狐狸','Rémy'],['熊貓','Bao']];
  const colors = ['#ba2130','#155bb4','#096745','#702b9b'];
  const ownerTags=[['我','Me'],['貓','Cat'],['狐','Fox'],['熊','Bao']];
  const euro = n => '€' + n.toLocaleString('en-US');
  const labels={
    plot:['建地','Lot'], start:['出發廣場','Start'], shop:['聖誕市集','Holiday market'],
    chance:['機會','Chance'], fate:['命運','Fate'], jail:['監獄','Jail'],
    luck:['幸運女神','Lady Luck'], jinx:['倒楣鬼','Jinx']
  };
  const streetNames = [
    ['花市','Flowers'],['河岸','Quay'],['劇院','Opera'],['廣場','Plaza'],['公園','Park'],['小巷','Lane']
  ];
  const board = points.map(({x,y},i) => {
    const district=Math.floor(i/10), slot=i%10;
    const kind=({0:['start','shop','jail','shop'][district],2:district%2?'fate':'chance',
      5:district%2?'jinx':'luck',8:district%2?'chance':'fate'})[slot]||'plot';
    const lot=[1,3,4,6,7,9].indexOf(slot);
    const price=kind==='plot'?800+50*((i*7+district*5)%16):0;
    const label=[0,1].map(l=>districts[district][l]+(l?' · ':'')+
      (kind==='plot'?streetNames[lot]:labels[kind])[l]);
    return {i,x,y,kind,district,price,label};
  });
  const events=typeof module==='object' && module.exports
    ? require('./events.js').ParisEvents : scope.ParisEvents;
  const jailIndex=board.findIndex(t=>t.kind==='jail'),lapBonus=1800,bailPrice=450;
  const types={
    land:{name:['空地','Land'],cost:0,rate:.10},
    house:{name:['巴黎小屋','Townhouse'],cost:450,rate:.35},
    cafe:{name:['精品公寓','Apartments'],cost:750,rate:.75},
    hotel:{name:['大飯店','Grand hotel'],cost:1100,rate:1.50}
  };
  const levels=Object.keys(types);
  const empty=()=>({owner:-1,level:0,kind:'land'});
  const prices={barrier:280,taxi:420,sweep:160,bail:250,shield:540,reverse:150,flight:320,gift:290};
  const effectNames={
    barrier:['路障','Roadblock'],taxi:['遙控雙骰','Precision dice'],sweep:['掃帚','Broom'],
    bail:['出獄券','Jail pass'],shield:['免租券','Rent pass'],reverse:['轉向卡','Reverse'],
    flight:['飛行券','Flight'],gift:['禮物盒','Mystery gift'],luck:labels.luck,jinx:labels.jinx
  };
  const cashText=n=>(n>0?'+':n<0?'−':'')+euro(Math.abs(n));
  function effectText({effect,amount},l){
    switch(effect){
      case 'risk':return l?'50% +€900 / 50% −€300':'各半機率 +€900 或 −€300';
      case 'cash':return cashText(amount);
      case 'luck':case 'jinx':return labels[effect][l]+(l?' · 3 turns':'附身 3 回合');
      case 'jail':return l?'Go to jail for one turn':'送進監獄一回合';
      case 'boom':return l?'Local rent +50% · 3 rounds':'本區租金 +50% · 3 回合';
      case 'slump':return l?'Local rent −50% · 3 rounds':'本區租金減半 · 3 回合';
      case 'snow':return l?'Half speed for the next four turns':'接下來 4 人次步數減半';
      case 'land':return l?'A vacant lot or €800 if sold out':'獲贈空地，售罄改領 €800';
      default:return effectNames[effect][l]+' × '+amount;
    }
  }
  const wrap=i=>(i+board.length)%board.length;
  const pick=(rng,list)=>list[Math.floor(rng()*list.length)];
  class Game {
    constructor(rng=Math.random,limit=36){
      this.rng=rng;this.limit=limit;this.round=1;this.turn=0;this.phase='roll';
      this.estate=board.map(empty);
      this.players=names.map((name,id)=>({
        name,id,cash:8000,pos:[0,3,37,6][id],taxi:2,sweep:1,bail:0,shield:0,
        reverse:1,barrier:2,flight:1,gift:1,jail:0,spirit:null,out:false,
        totals:{rent:0,fees:0,lap:0}
      }));
      this.blocks=new Map();this.scatter();
      this.market=districts.map(()=>null);this.snow=0;
      this.logs=[];this.decks={chance:[],fate:[]};this.offer=null;
      this.dice=[];this.path=[];this.used=false;this.backwards=false;
      this.notice=['輪到你了！','Your turn!'];
    }
    get active(){return this.players[this.turn];}
    free(){return this.phase==='roll'&&!this.active.jail&&!this.active.out;}
    plots(p){return board.filter(t=>this.estate[t.i].owner===p.id);}
    value(i){return board[i].price+levels.slice(1,this.estate[i].level+1).reduce((s,k)=>s+types[k].cost,0);}
    worth(p){return p.cash+this.plots(p).reduce((s,t)=>s+this.value(t.i),0);}
    ranking(){return this.players.slice().sort((a,b)=>Number(a.out)-Number(b.out)||this.worth(b)-this.worth(a)||b.cash-a.cash);}
    log(zh,en,p=this.active,delta=0,category='action'){
      this.notice=[zh,en];
      this.logs.unshift({round:this.round,id:p.id,text:this.notice,delta,category});
    }
    pay(amount,to=null){
      const p=this.active;
      for(const t of this.plots(p).sort((a,b)=>this.rent(a.i)-this.rent(b.i))){
        if(p.cash>=amount)break;
        const proceeds=Math.floor(this.value(t.i)/2);
        p.cash+=proceeds;this.estate[t.i]=empty();
        this.log('半價變賣'+t.label[0]+' +'+euro(proceeds),'Sold '+t.label[1]+' at half value +'+euro(proceeds),p,proceeds);
      }
      const paid=Math.min(amount,p.cash);
      p.cash-=paid;
      if(to)to.cash+=paid;
      if(paid<amount)p.out=true;
      return paid;
    }
    reward(zh,en,n,key='event'){
      if(n<0)n=-this.pay(-n);else this.active.cash+=n;
      this.log(zh+' '+cashText(n),en+' '+cashText(n),this.active,n,key);
    }
    rent(i,level=this.estate[i].level){
      const district=board[i].district,rate=this.market[district]?.rate||1;
      return Math.round(board[i].price*types[levels[level]].rate*rate);
    }
    fee(i){
      if(this.estate[i].owner<0||this.estate[i].owner===this.turn)return 0;
      return Math.round(this.rent(i)*({luck:.5,jinx:1.35}[this.active.spirit?.kind]||1));
    }
    charge(i){
      const n=this.fee(i),p=this.active,owner=this.players[this.estate[i].owner],t=board[i];
      if(!n)return;
      if(p.shield){
        p.shield--;this.log('免租券省下 '+euro(n),'Rent pass saved '+euro(n),p,0,'shield');return;
      }
      const paid=this.pay(n,owner);
      p.totals.fees+=paid;owner.totals.rent+=paid;
      this.log(t.label[0]+' · 付給'+owner.name[0]+' −'+euro(paid),t.label[1]+' · Paid '+owner.name[1]+' −'+euro(paid),p,-paid,'fee');
      this.log(t.label[0]+' · 收到'+p.name[0]+' +'+euro(paid),t.label[1]+' · Rent from '+p.name[1]+' +'+euro(paid),owner,paid,'rent');
    }
    bless(kind){
      this.active.spirit={kind,left:3};
      this.log(labels[kind][0]+'附身 3 回合',labels[kind][1]+' joins for 3 turns',this.active,0,kind);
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
    // Spread good and bad street encounters across the four districts.
    scatter(){
      const prior=this.road;
      this.road=new Map();
      const good=['star','kit','envelope'];
      good.splice(Math.floor(this.rng()*3),1);
      const pool=['barrier','redlight',...good];
      for(let d=0;d<4;d++){
        const free=board.filter(t=>t.district===d&&t.i%10!==0&&!this.blocks.has(t.i)&&!this.players.some(p=>p.pos===t.i));
        const fresh=free.filter(t=>!prior?.has(t.i));
        if(free.length)this.road.set(pick(this.rng,fresh.length?fresh:free).i,pool.splice(Math.floor(this.rng()*pool.length),1)[0]);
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
      return this.ahead(12).filter(i=>!this.blocks.has(i)&&!this.road.has(i)&&!this.players.some(p=>!p.out&&p.pos===i));
    }
    obstacles(){
      return this.ahead(12).filter(i=>this.blocks.has(i)||this.road.get(i)==='barrier');
    }
    use(key,i){
      const p=this.active;
      if(!this.free()||this.used||!Object.hasOwn(prices,key)||!p[key])return false;
      let zh='',en='';
      switch(key){
        case 'barrier':
          if(!this.targets().includes(i))return false;
          this.blocks.set(i,p.id);
          zh='設在第 '+(i+1)+' 格';en=' on space '+(i+1);break;
        case 'reverse':this.backwards=true;break;
        case 'sweep':{
          if(p.spirit?.kind==='jinx'){p.spirit=null;zh='趕走倒楣鬼';en=' cleared Jinx';}
          else{
            const first=this.obstacles()[0];if(first==null)return false;
            this.blocks.delete(first);this.road.delete(first);
            zh='清除第 '+(first+1)+' 格路障';en=' cleared space '+(first+1);
          }
          break;
        }
        case 'flight':
          if(!Number.isInteger(i)||!districts[i]||board[p.pos].district===i)return false;
          p.pos=i*10;zh='前往'+districts[i][0];en=' to '+districts[i][1];break;
        case 'gift':this.receive(pick(this.rng,Object.keys(prices).filter(k=>k!=='gift')),2);break;
        default:return false;
      }
      this.used=true;p[key]--;
      this.log(effectNames[key][0]+zh,effectNames[key][1]+en,p,0,key);
      return true;
    }
    roll(target=0){
      const p=this.active;
      if(!this.free()||!Number.isInteger(target)||target<0||target===1||target>12||(target&&(!p.taxi||this.used)))return false;
      if(target){
        const a=Math.max(1,target-6);this.dice=[a,target-a];p.taxi--;this.used=true;
        this.log('遙控雙骰 · '+target,'Precision dice · '+target,p,0,'taxi');
      }else this.dice=Array.from({length:2},()=>1+Math.floor(this.rng()*6));
      this.phase='travel';
      const sum=this.dice[0]+this.dice[1];
      this.path=this.ahead(this.snow?Math.ceil(sum/2):sum);
      const block=this.path.findIndex(i=>this.blocks.has(i));
      if(block>=0)this.path.length=block+1;
      const i=this.path.find(j=>this.road.has(j));
      this.roadEvent=i==null?null:{i,kind:this.road.get(i),action:null};
      return this.path;
    }
    roadChoices(){
      const r=this.roadEvent;
      if(this.phase!=='travel'||!r||r.action)return [];
      if(r.kind==='redlight')return ['stop','rush'];
      if(r.kind==='barrier')return this.active.sweep?['stop','sweep']:['stop'];
      return ['collect'];
    }
    chooseRoad(action){
      if(!this.roadChoices().includes(action))return false;
      this.roadEvent.action=action;
      if(action==='rush')this.roadEvent.caught=this.rng()<.35;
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
        else if(caught)this.arrest();
        else this.reward('闖紅燈罰單','Red light ticket',-260,'redlight');
      }else if(kind==='envelope')this.reward('聖誕紅包','Holiday envelope',360,kind);
      else if(kind==='kit')this.receive(pick(this.rng,Object.keys(prices)));
      else if(p.spirit?.kind==='jinx'){
        p.spirit=null;this.log('幸運星趕走倒楣鬼','Lucky star banished Jinx',p,0,'star');
      }else this.reward('街角幸運星','Lucky star',480,'star');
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
      this.offer=null;this.phase='end';
      if(this.active.out)this.log('資產耗盡，破產退場','Bankrupt and out of the game');
      return true;
    }
    land(){
      if(this.phase!=='travel'||(this.roadEvent&&!this.roadEvent.action))return false;
      const p=this.active;
      for(const i of this.path){
        p.pos=i;
        if(i===0&&!this.backwards){
          this.reward('經過起點','Passed Start',lapBonus,'lap');p.totals.lap+=lapBonus;
        }
        if(this.roadEvent?.i===i)this.meet();
        if(p.out||p.jail)return this.finish();
        if(this.blocks.has(i)){
          const by=this.players[this.blocks.get(i)];this.blocks.delete(i);
          this.log('撞上'+by.name[0]+'的路障，停在第 '+(i+1)+' 格',
            'Stopped by '+by.name[1]+'’s roadblock on space '+(i+1),p,0,'blocked');
        }
      }
      const t=board[p.pos],e=this.estate[p.pos];
      const ask=(kind,price=0,card=null)=>{
        this.offer={kind,i:p.pos,price,card};this.phase='offer';return true;
      };
      switch(t.kind){
        case 'plot':
          if(e.owner<0)return ask('buy',t.price);
          if(e.owner!==p.id)this.charge(t.i);
          else if(e.level<3)return ask('build',types[levels[e.level+1]].cost);
          else this.log('回到自己的大飯店','A night in your own hotel');
          break;
        case 'shop':return ask('shop');
        case 'chance':case 'fate':return ask('card',0,this.take(t.kind));
        case 'luck':case 'jinx':this.bless(t.kind);break;
        case 'jail':this.log('探監日，自由出入','Just visiting. No jail time.');break;
        case 'start':this.log('回到出發廣場','Back at Start');break;
      }
      return this.finish();
    }
    shopPrice(key){return Math.round(prices[key]*(this.active.spirit?.kind==='luck'?.75:1));}
    decide(choice){
      if(this.phase!=='offer'||this.offer.i!==this.active.pos)return false;
      const {i,kind,price}=this.offer,p=this.active,t=board[i],e=this.estate[i];
      if(kind==='card')return this.drawChoice(choice);
      if(choice===false){this.log('略過'+t.label[0],'Passed on '+t.label[1]);return this.finish();}
      if(kind==='shop'){
        if(!Object.hasOwn(prices,choice)||p.cash<this.shopPrice(choice))return false;
        const cost=this.shopPrice(choice);
        p[choice]++;this.reward('買下'+effectNames[choice][0],'Bought '+effectNames[choice][1],-cost,'shop');
      }else{
        if(choice!==true||price>p.cash)return false;
        if(kind==='buy'&&e.owner===-1)e.owner=p.id;
        else if(kind==='build'&&e.owner===p.id&&e.level<3)e.kind=levels[++e.level];
        else return false;
        this.reward(t.label[0]+' · '+types[e.kind].name[0],t.label[1]+' · '+types[e.kind].name[1],-price,kind);
      }
      return this.finish();
    }
    startTurn(){
      const p=this.active;
      this.phase='roll';this.used=false;this.backwards=false;
      this.turnSpirit=p.spirit;this.snowTurn=this.snow>0;
      this.dice=[];this.path=[];
      if(p.spirit){
        if(p.spirit.kind==='luck')this.reward('幸運女神送禮','Lady Luck’s gift',220,'luck');
        else this.reward('倒楣鬼搗蛋','Jinx strikes',-Math.min(110,p.cash),'jinx');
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
        }
      }while(this.active.out);
      this.startTurn();return true;
    }
    cpuRoad(){
      const r=this.roadEvent,choices=this.roadChoices();
      if(choices.includes('sweep'))return 'sweep';
      if(choices.includes('rush')&&this.fee(r.i)>450)return 'rush';
      return choices[0];
    }
    cpuPrepare(){
      const p=this.active;
      if(this.phase!=='roll')return 0;
      if(p.jail){
        this.release(p.bail?'ticket':p.cash>1300?'bail':'wait');
        if(!this.free())return 0;
      }
      if(p.spirit?.kind==='jinx'&&p.sweep)this.use('sweep');
      else if(p.gift)this.use('gift');
      if(this.used)return 0;
      const ahead=this.ahead(this.snow?6:12);
      const scores=ahead.map((i,k)=>{
        const e=this.estate[i],t=board[i];
        if(e.owner===p.id&&e.level<3&&p.cash>=types[levels[e.level+1]].cost)return (p.id===3?8:5)+e.level;
        if(t.kind==='luck'&&!p.spirit)return 4;
        if(e.owner===-1&&t.price&&p.cash>=t.price+600)return p.id===2?4:3;
        return 0;
      });
      const goals=this.snow?scores:scores.map((v,k)=>k?v:0);
      const best=Math.max(...goals);
      if(p.taxi&&best>=(p.id===2?4:5))return (goals.indexOf(best)+1)*(this.snow?2:1);
      if(p.barrier){
        const targets=this.targets();
        const i=ahead.find(i=>targets.includes(i)&&this.estate[i].owner===p.id);
        if(i!=null&&this.use('barrier',i))return 0;
      }
      if(p.sweep&&this.obstacles().some(i=>this.fee(i)>=400))this.use('sweep');
      const danger=path=>path.reduce((sum,i)=>sum+this.fee(i),0);
      if(danger(ahead)>danger(this.ahead(ahead.length,-1))+800){
        if(p.reverse)this.use('reverse');
        else if(p.flight)this.use('flight',(board[p.pos].district+1)%4);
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
        return ['taxi','shield','barrier','sweep','gift'].find(k=>!p[k]&&this.shopPrice(k)+buffer<=p.cash)||false;
      }
      return p.cash>=price+(kind==='build'?Math.floor(buffer*.6):buffer);
    }
  }
  scope.Paris={Game,board,types,events,labels,districts,names,colors,ownerTags,euro,levels,prices,
    effectNames,effectText,jailIndex,bailPrice,lapBonus};
})(typeof module==='object'&&module.exports ? module.exports : window);
