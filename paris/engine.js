/* Paris rules. No DOM, network or persistent state. Pass an RNG to replay tests. */
(function (scope) {
  'use strict';
  const corners = [[0,0],[0,-6],[5,-6],[5,-10],[10,-10],[10,-3],[12,-3],
    [12,5],[8,5],[8,10],[0,10],[0,6],[-4,6],[-4,0],[0,0]];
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
  const special = [
    'start','luck','station','chance','jinx','bank','fate','clinic','festival',
    'chance','shop','station','auction','fate','exchange','bank','chance','fate',
    'gift','luck','station','shop','jinx','fate','chance','auction','exchange',
    'jail','chance','station','bank','fate','shop','festival','fate','chance'
  ];
  const districts = [
    ['艾菲爾','Eiffel'],['香榭大道','Champs-Élysées'],['蒙馬特','Montmartre'],
    ['瑪黑','Le Marais'],['拉丁區','Latin Quarter'],['聖日耳曼','Saint-Germain']
  ];
  const names = [['黃金獵犬','Goldie'],['白貓','Mimi'],['小狐狸','Rémy'],['熊貓','Bao']];
  const colors = ['#ba2130','#155bb4','#096745','#702b9b'];
  const ownerTags=[['我','Me'],['貓','Cat'],['狐','Fox'],['熊','Bao']];
  const euro = n => '€' + n.toLocaleString('en-US');
  const labels = {
    plot:['建地','Property'], start:['出發廣場','Departure'], gift:['禮物','Present'],
    station:['地鐵站','Métro'], chance:['機會','Chance'], shop:['道具店','Store'],
    bank:['銀行','Bank'], fate:['命運','Fate'], clinic:['診所','Clinic'],
    festival:['街頭藝人','Busker'], auction:['特賣會','Flash sale'],
    exchange:['交易所','Exchange'], jail:['監獄','Jail'],luck:['幸運女神','Lady Luck'],jinx:['倒楣鬼','Jinx']
  };
  const streetNames = [
    ['花市','Flowers'],['河岸','Quay'],['劇院','Opera'],['廣場','Plaza'],['公園','Park'],['小巷','Lane']
  ];
  const board = points.map(({x,y},i) => {
    const district = Math.floor(i/12);
    const kind = i%2 ? 'plot' : special[i/2];
    const price = kind==='plot' ? 800+50*((i*7+district*5)%16) : 0;
    const label = [0,1].map(l=> districts[district][l]+(l?' · ':'')+
      (kind==='plot'?streetNames[Math.floor(i%12/2)]:labels[kind])[l]);
    return {i,x,y,kind,district,price,label};
  });
  const events=typeof module==='object' && module.exports
    ? require('./events.js').ParisEvents : scope.ParisEvents;
  const round=n=>Math.round(n/10)*10;
  const types={
    land:{name:['空地','Land'],cost:[0],rate:[.12]},
    cafe:{name:['咖啡館','Café'],cost:[0,450,550,700],rate:[0,.25,.4,.6],pass:[0,40,70,100]},
    house:{name:['公寓','Apartments'],cost:[0,600,700,850],rate:[0,.22,.34,.46],income:[0,20,35,45]},
    hotel:{name:['飯店','Hotel'],cost:[0,850,950,1100],rate:[0,.68,1.05,1.50]}
  };
  const costs=(kind,level)=>types[kind].cost.slice(0,level+1).reduce((a,b)=>a+b,0);
  const empty=()=>({owner:-1,level:0,kind:'land'});
  const salary=320,bailPrice=450;
  const reserves=[0,1000,2000,3000];
  const prices={sweep:130,taxi:450,shield:650,bail:250};
  const effectNames={sweep:['掃帚','Broom'],
    taxi:['指定步數券','Taxi ticket'],shield:['免租券','Rent pass'],bail:['出獄券','Jail pass'],
    luck:labels.luck,jinx:labels.jinx,jail:labels.jail
  };
  function effectText({effect,amount},l){
    switch(effect){
      case 'risk':return l?'50% +€900 / 50% −€300':'各半機率 +€900 或 −€300';
      case 'cash':return (amount<0?'−':'+')+euro(Math.abs(amount));
      case 'shares':return l?'+'+amount+' shares':'股票 +'+amount+' 股';
      case 'luck':case 'jinx':return labels[effect][l]+(l?' · 3 turns':'附身 3 回合');
      case 'jail':return l?'1 turn in jail':'坐牢 1 回合';
      default:return effectNames[effect][l]+' +'+amount;
    }
  }
  class Game {
    constructor(rng=Math.random,limit=24) {
      this.rng=rng;
      this.limit=limit;
      this.round=1;
      this.turn=0;
      this.phase='roll';
      this.estate=board.map(empty);
      this.players=names.map((name,id)=>({
        name,id,cash:8000,bank:0,shares:0,pos:[0,3,68,6][id],distance:0,
        taxi:2,shield:0,bail:0,sweep:1,jail:0,spirit:null,out:false,
        reserve:[1000,2000,1000,1000][id],work:2,
        totals:{salary:0,income:0,pass:0,rent:0,fees:0}
      }));
      this.price=100;
      this.history=[100];this.scatter();
      this.logs=[];
      this.decks={chance:[],fate:[]};
      this.lastCard={};
      this.offer=null;
      this.dice=[];
      this.built=false;this.shopped=false;
      this.notice=['輪到你了！','Your turn!'];
    }
    get active(){return this.players[this.turn];}
    plots(p){return board.filter(t=>this.estate[t.i].owner===p.id);}
    cashValue(p){return p.cash+p.bank+p.shares*this.price;}
    value(i){const e=this.estate[i];return board[i].price+costs(e.kind,e.level);}
    worth(p){return this.cashValue(p)+this.plots(p).reduce((s,t)=>s+this.value(t.i),0);}
    ranking(){
      return this.players.slice().sort((a,b)=>Number(a.out)-Number(b.out)||this.worth(b)-this.worth(a)||b.cash-a.cash);
    }
    // One quote powers the offer, the map and the actual settlement.
    quote(i,kind,level,owner=this.turn){
      const t=board[i],type=types[kind];
      const neighbors=this.plots(this.players[owner]).filter(b=>b.i!==i&&b.district===t.district).length;
      return {kind,level,price:type.cost[level],income:type.income?.[level]||0,pass:type.pass?.[level]||0,
        rent:round(t.price*type.rate[level]*(1+.10*neighbors))};
    }
    current(i){
      const e=this.estate[i];
      return this.quote(i,e.kind,e.level,e.owner<0?this.turn:e.owner);
    }
    rent(i){return this.estate[i].owner<0?0:this.current(i).rent;}
    income(p){return this.plots(p).reduce((sum,t)=>sum+this.current(t.i).income,0);}
    available(p=this.active){return Math.max(0,p.cash-p.reserve);}
    setReserve(n){
      if((!this.free()&&this.phase!=='offer')||!reserves.includes(n))return false;
      this.active.reserve=n;return true;
    }
    free(){return this.phase==='roll'&&!this.active.jail&&!this.active.out;}
    log(zh,en,p=this.active,delta=0,category='action'){
      this.notice=[zh,en];
      this.logs.unshift({round:this.round,id:p.id,text:this.notice,delta,category});
    }
    credit(p,n,category){
      p.cash+=n;
      if(category)p.totals[category]+=n;
    }
    // Mandatory charges draw from savings, then shares, then properties at half value.
    pay(amount,to=null) {
      const p=this.active;
      const bank=Math.min(p.bank,Math.max(0,amount-p.cash));
      p.bank-=bank; p.cash+=bank;
      const sell=Math.min(p.shares,Math.ceil(Math.max(0,amount-p.cash)/this.price));
      p.shares-=sell; p.cash+=sell*this.price;
      let sold=0;
      const lots=this.plots(p).sort((a,b)=>this.rent(a.i)-this.rent(b.i));
      for(const t of lots){
        if(p.cash>=amount)break;
        p.cash+=Math.floor(this.value(t.i)/2);
        this.estate[t.i]=empty(); sold++;
      }
      if(sold)this.log('資金不足，半價變賣 '+sold+' 處房產','Sold '+sold+' properties at half value');
      const paid=Math.min(amount,p.cash);
      p.cash-=paid;
      if(to)to.cash+=paid;
      if(paid<amount)p.out=true;
      return paid;
    }
    trade(action){
      if(!this.free())return false;
      const p=this.active, fee=this.price*5;
      const withdrawal=Math.min(1000,p.bank),shares=Math.min(5,p.shares);
      switch(action){
        case 'deposit': if(this.available()<1000)return false;p.bank+=1000;p.cash-=1000;break;
        case 'withdraw': if(!withdrawal)return false;p.bank-=withdrawal;p.cash+=withdrawal;break;
        case 'buy': if(this.available()<fee)return false;p.cash-=fee;p.shares+=5;break;
        case 'sell': if(!shares)return false;p.cash+=this.price*shares;p.shares-=shares;break;
        default:return false;
      }
      const [zh,en]={deposit:['存入 €1,000','Deposited €1,000'],withdraw:['領出 '+euro(withdrawal),'Withdrew '+euro(withdrawal)],
        buy:['買進 5 股','Bought 5 shares'],sell:['賣出 '+shares+' 股','Sold '+shares+' shares']}[action];
      this.log(zh,en);
      return true;
    }
    options(i){
      const e=this.estate[i],p=this.active;
      if(!e||board[i].kind!=='plot'||(e.owner!==-1&&e.owner!==p.id)||e.level>=3)return [];
      const purchase=e.owner===-1;
      const choices=purchase?Object.keys(types):e.level?[e.kind]:['cafe','house','hotel'];
      const base=purchase?(this.offer?.kind==='sale'&&this.offer.i===i?this.offer.price:board[i].price):0;
      return choices.map(k=>{
        const q=this.quote(i,k,k==='land'?0:e.level+1);
        q.price+=base;
        return q;
      });
    }
    construct(i,kind,offer=false){
      const p=this.active;
      if(offer){
        if(this.phase!=='offer'||this.offer.i!==i||!['sale','build','buy'].includes(this.offer.kind))return false;
      }else if(!this.free()||this.built||this.estate[i]?.owner!==p.id)return false;
      const q=this.options(i).find(x=>x.kind===kind);
      if(!q||q.price>this.available())return false;
      const t=board[i],{name}=types[kind];
      p.cash-=q.price;
      this.estate[i]={owner:p.id,kind,level:q.level};
      this.log(t.label[0]+' · '+name[0]+' −'+euro(q.price),t.label[1]+' · '+name[1]+' −'+euro(q.price),p,-q.price,'build');
      if(offer)this.finish();
      else this.built=true;
      return true;
    }
    work(){
      if(!this.free()||!this.active.work||this.cashValue(this.active)>=2500)return false;
      this.active.work--;
      this.credit(this.active,850);
      this.log('到花市打工 +€850','Flower market shift +€850',this.active,850,'work');
      this.phase='end';return true;
    }
    // Confinement affects the NEXT turn, never a second action on this turn.
    release(how){
      const p=this.active;
      if(this.phase!=='roll'||!p.jail)return false;
      if(how==='wait'){
        this.phase='end';this.log('服刑一回合，已出獄','Served one turn in jail. Released.');
      }else if(how==='bail'&&p.cash>=bailPrice){
        p.cash-=bailPrice;
        this.log('繳交保釋金 −€450','Posted bail −€450',p,-bailPrice,'jail');
      }else if(how==='ticket'&&p.bail){
        p.bail--;this.log('使用出獄券','Used a jail pass');
      }else return false;
      p.jail=0;return true;
    }
    roll(taxi=0){
      const p=this.active;
      if(!this.free()||!Number.isInteger(taxi)||taxi<0||taxi>6||(taxi&&!p.taxi))return false;
      this.dice=taxi?[taxi]:[1+Math.floor(this.rng()*6),1+Math.floor(this.rng()*6)];
      if(taxi)p.taxi--;
      this.phase='travel';
      this.path=Array.from({length:this.dice.reduce((a,b)=>a+b)},(_,i)=>(p.pos+i+1)%72);
      const i=this.path.find(n=>this.road.has(n));
      this.roadEvent=i==null?null:{i,kind:this.road.get(i),action:null};
      return this.path;
    }
    fee(i,mode){
      const p=this.active;
      if(this.estate[i].owner<0||this.estate[i].owner===p.id)return 0;
      const mult={luck:.5,jinx:1.35}[p.spirit?.kind]||1;
      return Math.round(this.current(i)[mode]*mult);
    }
    charge(i,mode){
      const n=this.fee(i,mode),p=this.active;
      if(!n)return;
      const t=board[i],owner=this.players[this.estate[i].owner];
      if(mode==='rent'&&p.shield){
        p.shield--;
        this.log('使用免租券，省下 '+euro(n),'Rent pass saved '+euro(n));
        return;
      }
      const paid=this.pay(n,owner),s=euro(paid),kind=mode==='pass'?['過路費','road toll']:['租金','rent'];
      p.totals.fees+=paid;owner.totals[mode]+=paid;
      this.log(t.label[0]+' · 付給'+owner.name[0]+kind[0]+' −'+s,
        t.label[1]+' · '+kind[1]+' to '+owner.name[1]+' −'+s,p,-paid,mode);
      this.log(t.label[0]+' · 收到'+p.name[0]+kind[0]+' +'+s,
        t.label[1]+' · '+kind[1]+' from '+p.name[1]+' +'+s,owner,paid,mode);
    }
    move(){
      const p=this.active;
      for(const i of this.path){
        p.pos=i;
        if(++p.distance===72){
          p.distance=0;p.cash+=1800;
          this.log('環遊一圈，獎金 +€1,800','Lap completed! +€1,800',p,1800,'lap');
        }
        if(this.roadEvent?.i===i)this.meet();
        if(p.out)break;
        if(i!==this.path.at(-1))this.charge(i,'pass');
        if(p.out)break;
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
        if(pile.at(-1)===this.lastCard[deck])pile.unshift(pile.pop());
      }
      this.lastCard[deck]=pile.pop();
      return this.lastCard[deck];
    }
    bless(kind){
      this.active.spirit={kind,left:3};
      this.log(labels[kind][0]+'附身，從下回合起持續 3 回合',labels[kind][1]+' joins for the next 3 turns');
    }
    drawChoice(n){
      if(this.phase!=='offer'||this.offer.kind!=='card'||!Number.isInteger(n))return false;
      const {card}=this.offer,c=card.choices[n],p=this.active;
      if(!c)return false;
      const [zh,en]=card.title;
      let {amount,effect}=c;
      if(effect==='risk'){amount=this.rng()<.5?900:-300;effect='cash';}
      this.log(zh+' · '+c.label[0],en+' · '+c.label[1]);
      if(effect==='cash')this.reward(zh,en,amount);
      else if(effect==='luck'||effect==='jinx')this.bless(effect);
      else if(effect==='jail'){
        p.jail=1;
        this.log('入獄，下回合可選擇保釋','Jailed. Bail available next turn.');
      }else{
        p[effect]+=amount;
        this.log(zh+' · '+effectText(c,0),en+' · '+effectText(c,1));
      }
      this.finish();
      return true;
    }
    reward(zh,en,n){
      const p=this.active;
      if(n<0)n=-this.pay(-n);else p.cash+=n;
      const amount=' '+(n>0?'+':'−')+euro(Math.abs(n));
      this.log(zh+amount,en+amount,p,n,'event');
    }
    finish(){
      this.offer=null;this.phase='end';
      if(this.active.out)this.log('資產耗盡，破產退場','Bankrupt and out of the game');
    }
    land(){
      if(this.phase!=='travel')return false;
      if(this.roadEvent&&!this.roadEvent.action)return false;
      this.move();this.roadEvent=null;
      const p=this.active,t=board[p.pos], e=this.estate[p.pos];
      if(p.out){this.finish();return true;}
      const ask=(kind,price=0,i=p.pos)=>{
        this.offer={kind,price,i};
        this.phase='offer';
      };
      const draw=arr=>arr[Math.floor(this.rng()*arr.length)];
      switch(t.kind) {
        case 'plot':
          if(e.owner<0)ask('buy',t.price);
          else if(e.owner!==p.id)this.charge(t.i,'rent');
          else if(e.level<3)ask('build');
          else this.reward('金牌商家獎','Local business award',420);
          break;
        case 'auction':{
          const free=board.filter(tile=>tile.kind==='plot'&&this.estate[tile.i].owner<0);
          if(free.length){const sale=draw(free);ask('sale',round(sale.price*.65),sale.i);}
          else this.reward('特賣會分紅','Sale proceeds',350);
          break;
        }
        case 'station': ask('train',160,(t.i+18)%72);break;
        case 'shop': ask('shop',350);break;
        case 'chance':case 'fate':
          ask('card');this.offer.card=this.take(t.kind);break;
        case 'luck':case 'jinx':this.bless(t.kind);break;
        case 'gift':{
          const item=draw(['taxi','shield','bail']);p[item]++;
          this.log('拿到一張'+effectNames[item][0]+'！','Received a '+effectNames[item][1].toLowerCase()+'!');break;
        }
        case 'exchange':p.shares+=5;this.log('獲贈巴黎指數 5 股','Received 5 Paris Index shares');break;
        case 'clinic':this.reward('看診費用','Doctor visit',-220);break;
        case 'jail':p.jail=1;this.log('入獄，下回合可選擇保釋','Jailed. Bail available next turn.');break;
        case 'bank':this.reward('銀行回饋金','Bank rebate',300+round(p.bank*.05));break;
        case 'festival':this.reward('街頭演出打賞','Busking tips',draw([250,450,650]));break;
        case 'start':this.reward('廣場嘉年華','Square festival',300);break;
      }
      if(this.phase!=='offer')this.finish();
      return true;
    }
    decide(choice){
      if(this.phase!=='offer')return false;
      const {i,kind,price}=this.offer;
      const p=this.active,t=board[i];
      if(kind==='card')return this.drawChoice(choice);
      if(choice===false){
        this.log('略過'+t.label[0],'Passed on '+t.label[1]);
      }else if(['buy','build','sale'].includes(kind)){
        return this.construct(i,choice,true);
      }else if(choice===true&&this.available()>=price){
        p.cash-=price;
        const amount=' −'+euro(price);
        if(kind==='shop'){
          p.taxi++;p.shield++;
          this.log('購入指定步數券與免租券'+amount,'Bought a taxi ticket and rent pass'+amount,p,-price);
        }else{
          p.pos=i;
          this.log('搭地鐵到'+t.label[0]+amount,'Rode to '+t.label[1]+amount,p,-price);
        }
      }else return false;
      this.finish();
      return true;
    }
    startTurn(){
      const p=this.active;
      this.phase='roll';this.built=false;this.shopped=false;
      this.turnSpirit=p.spirit;
      if(this.round>1){
        const inc=this.income(p);
        this.credit(p,salary,'salary');
        this.credit(p,inc,'income');
        this.log('薪水 +€320'+(inc?' · 公寓 +'+euro(inc):''),
          'Pay +€320'+(inc?' · Apartments +'+euro(inc):''),p,salary+inc,'salary');
      }
      if(p.spirit){
        if(p.spirit.kind==='luck')this.reward('幸運女神送禮','Lady Luck’s gift',220);
        else this.reward('倒楣鬼搗蛋','Jinx strikes',-Math.min(110,p.cash));
      }
    }
    next(){
      if(this.phase!=='end')return false;
      const p=this.active;
      if(p.spirit&&p.spirit===this.turnSpirit&&--p.spirit.left===0){
        this.log(labels[p.spirit.kind][0]+'離開了',labels[p.spirit.kind][1]+' has left.');
        p.spirit=null;
      }
      if(this.players[0].out||this.players.filter(p=>!p.out).length===1){
        this.phase='over';return true;
      }
      do{
        this.turn=(this.turn+1)%4;
        if(!this.turn){
          if(this.round===this.limit){this.phase='over';return true;}
          this.round++;
          this.price=Math.max(40,Math.min(220,this.price+Math.floor(this.rng()*39)-18));
          this.history.push(this.price);
          for(const q of this.players)q.bank+=Math.floor(q.bank*.01);
          if(this.round%2===1)this.scatter();
        }
      }while(this.active.out);
      this.startTurn();return true;
    }
    scatter(){
      const previous=this.road;
      this.road=new Map();
      const pool=['poop','barrier','redlight','envelope','kit','star'];
      const occupied=new Set(this.players.filter(p=>!p.out).map(p=>p.pos));
      // One encounter in each six-space sector. Leave a gap between sectors.
      for(let block=0;block<2;block++){
        const bag=pool.slice();
        for(let j=0;j<6;j++){
          const type=bag.splice(Math.floor(this.rng()*bag.length),1)[0];
          const base=block*36+j*6;
          const free=[1,2,3,4,5].map(n=>base+n).filter(i=>!occupied.has(i));
          const fresh=free.filter(i=>!previous?.has(i));
          const choices=fresh.length?fresh:free;
          this.road.set(choices[Math.floor(this.rng()*choices.length)],type);
        }
      }
    }
    roadChoices(){
      const r=this.roadEvent,p=this.active;
      if(this.phase!=='travel'||!r||r.action)return [];
      if(!['poop','barrier','redlight'].includes(r.kind))return ['collect'];
      const actions=r.kind==='redlight'?['stop','rush']:r.kind==='barrier'?['stop']:['step'];
      if(r.kind!=='redlight'&&p.sweep)actions.push('sweep');
      if(p.taxi)actions.push('detour');
      return actions;
    }
    chooseRoad(action){
      if(!this.roadChoices().includes(action))return false;
      this.roadEvent.action=action;
      if(action==='stop')this.path=this.path.slice(0,this.path.indexOf(this.roadEvent.i)+1);
      return true;
    }
    meet(){
      const {kind,i,action}=this.roadEvent,p=this.active;
      this.road.delete(i);
      if(action==='sweep'||action==='detour'){
        const sweep=action==='sweep';p[sweep?'sweep':'taxi']--;
        this.log(sweep?'掃帚清出一條路！':'消耗指定步數券繞道',sweep?'Swept the road clear!':'Taxi ticket used for a detour');
      }else if(action==='stop'){
        if(kind==='redlight')this.reward('停等紅燈，獲交通安全獎', 'Safe stop at the red light',100);
        else this.log('路障擋路，提早停下','Stopped early at a barrier');
      }else if(action==='rush'){
        if(this.rng()<.35){
          p.jail=1;this.log('闖紅燈被逮，下回合坐牢','Caught running a red light. Jail next turn.');
        }else this.reward('闖紅燈吃罰單','Red light ticket',-260);
      }else if(action==='step'){
        this.reward('踩到便便，付洗鞋費','Stepped in poop! Shoe cleaning',-150);
      }else if(kind==='envelope'){
        this.reward('路上撿到好運紅包','Lucky red envelope',360);
      }else if(kind==='kit'){
        const item=['sweep','shield','taxi','bail'][Math.floor(this.rng()*4)];
        p[item]++;this.log('撿到'+effectNames[item][0]+'！','Found a '+effectNames[item][1].toLowerCase()+'!');
      }else if(kind==='star'){
        if(p.spirit?.kind==='jinx'){
          p.spirit=null;this.log('幸運星趕走倒楣鬼！','A lucky star chased Jinx away!');
        }else this.reward('街角幸運星','Lucky star',480);
      }
      this.roadEvent=null;
    }
    shopItem(item){
      if(!this.free()||this.shopped||!Object.hasOwn(prices,item)||this.available()<prices[item])return false;
      const p=this.active,cost=prices[item],name=effectNames[item];
      p[item]++;p.cash-=cost;this.shopped=true;
      this.log('購買'+name[0]+' −'+euro(cost),'Bought '+name[1]+' −'+euro(cost),p,-cost);
      return true;
    }
    sweepJinx(){
      const p=this.active;
      if(!this.free()||!p.sweep||p.spirit?.kind!=='jinx')return false;
      p.sweep--;p.spirit=null;
      this.log('用掃帚送走倒楣鬼！','Swept Jinx away!');return true;
    }
    cpuRoad(){
      const choices=this.roadChoices(),r=this.roadEvent;
      if(choices.includes('collect'))return 'collect';
      if(choices.includes('sweep'))return 'sweep';
      const dangerous=this.fee(r.i,'rent')>300;
      if(choices.includes('detour')&&(dangerous||r.kind==='barrier'))return 'detour';
      return dangerous&&choices.includes('rush')?'rush':choices[0];
    }
    cpuPrepare(){
      const p=this.active;
      if(this.phase!=='roll')return 0;
      if(p.jail){
        this.release(p.bail?'ticket':p.cash>p.reserve+700?'bail':'wait');
        if(!this.free())return 0;
      }
      while(p.bank&&p.cash<p.reserve+1400)this.trade('withdraw');
      while(p.shares&&p.cash<p.reserve+1400)this.trade('sell');
      if(p.spirit?.kind==='jinx'){
        if(!p.sweep)this.shopItem('sweep');
        this.sweepJinx();
      }
      if(this.cashValue(p)<1100&&p.work&&this.round<this.limit){this.work();return 0;}
      if(p.id===1){
        if(this.price<106&&this.available()>3400)this.trade('buy');
        if(this.price>120&&p.shares)this.trade('sell');
        if(this.available()>3900&&p.bank<2000)this.trade('deposit');
      }
      const lots=this.plots(p);
      const best=lots.map(t=>({i:t.i,pick:this.prefer(t.i)}))
        .filter(t=>t.pick).sort((a,b)=>this.rent(b.i)-this.rent(a.i))[0];
      if(best&&this.available()>[2350,2600,2000,1450][p.id])this.construct(best.i,best.pick);
      const ahead=Array.from({length:12},(_,k)=>(p.pos+k+1)%72);
      if(!p.shield&&this.available()>900&&ahead.some(i=>this.fee(i,'rent')>=1100))this.shopItem('shield');
      if(!p.taxi&&this.available()>5000&&p.id===2)this.shopItem('taxi');
      if(p.taxi){
        const target=ahead.slice(0,6).findIndex(i=>board[i].kind==='luck'&&!p.spirit||
          (this.estate[i].owner===-1&&board[i].price>=1350&&this.available()>1800));
        if(target>=0)return target+1;
      }
      return 0;
    }
    prefer(i){
      const p=this.active,options=this.options(i);
      const plan=[['cafe','house','hotel'],['house','cafe','hotel'],['hotel','house','cafe'],['cafe','hotel','house']][p.id];
      const order=this.round>16?['hotel','cafe','house']:
        p.id===2&&this.round<=12?['house','cafe','hotel']:plan;
      return [...order,'land'].find(k=>options.some(o=>o.kind===k&&o.price<=this.available()))||false;
    }
    cpuChoice(){
      if(this.phase!=='offer')return false;
      const {kind,price,i,card}=this.offer,p=this.active;
      if(kind==='card'){
        const utility=c=>({cash:c.amount,risk:p.id===2?500:150,shares:c.amount*this.price,
          bail:p.bail?80:270,taxi:220,shield:p.shield?150:420,luck:720}[c.effect]||0);
        return card.choices.length>1&&utility(card.choices[1])>utility(card.choices[0])?1:0;
      }
      if(['buy','sale','build'].includes(kind))return this.prefer(i);
      if(price>this.available())return false;
      if(kind==='shop')return p.shield<2;
      const risk=pos=>Array.from({length:11},(_,k)=>(pos+k+2)%72)
        .reduce((s,n)=>s+this.fee(n,'rent'),0);
      return risk(p.pos)>risk(i)+1400;
    }
  }
  scope.Paris={Game,board,types,events,labels,districts,names,colors,ownerTags,euro,salary,bailPrice,reserves,prices,effectNames,effectText};
})(typeof module==='object'&&module.exports ? module.exports : window);
