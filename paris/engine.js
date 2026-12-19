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
    'start','gift','station','chance','shop','bank','fate','clinic','festival',
    'chance','shop','station','auction','fate','exchange','bank','chance','fate',
    'gift','festival','station','shop','clinic','fate','chance','auction','exchange',
    'jail','chance','station','bank','fate','shop','festival','fate','chance'
  ];
  const districts = [
    ['艾菲爾','Eiffel'],['香榭大道','Champs-Élysées'],['蒙馬特','Montmartre'],
    ['瑪黑','Le Marais'],['拉丁區','Latin Quarter'],['聖日耳曼','Saint-Germain']
  ];
  const names = [['黃金獵犬','Goldie'],['白貓','Mimi'],['小狐狸','Rémy'],['熊貓','Bao']];
  const colors = ['#d33736','#196ac8','#228353','#814db0'];
  const euro = n => '€' + n.toLocaleString('en-US');
  const labels = {
    plot:['建地','Property'], start:['出發廣場','Departure'], gift:['禮物','Present'],
    station:['地鐵站','Métro'], chance:['機會','Chance'], shop:['道具店','Store'],
    bank:['銀行','Bank'], fate:['命運','Fate'], clinic:['診所','Clinic'],
    festival:['街頭藝人','Busker'], auction:['特賣會','Flash sale'],
    exchange:['交易所','Exchange'], jail:['警局','Police']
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
  // Three building levels. Same-district holdings boost rent up to 50%.
  const upgradeCost = (i,level) => Math.round(board[i].price * (level===1 ? .6 : .9));
  const value = (i,level) => board[i].price + (level>1 ? upgradeCost(i,1):0) + (level>2 ? upgradeCost(i,2):0);
  const round = amount => Math.round(amount/10)*10;
  const chance = [
    ['咖啡館外拍酬勞','Café photo shoot',550],['塞納河遊船抽獎','River cruise raffle',700],
    ['幫花店送花','Florist delivery',450],['收藏海報升值','Vintage poster sale',900],
    ['在市集擺攤','Flea market stall',500],['藝術節退費','Art fair refund',350]
  ];
  const fate = [
    ['腳踏車爆胎','Flat bicycle tire',-280],['旅館漏水維修','Plumbing repairs',-650],
    ['行李超重','Extra luggage',-400],['賠償打破的古董花瓶','Broken antique vase',-800],
    ['在二手書找到舊鈔','Cash in an old book',300],['錯過末班車，搭計程車','Late-night taxi',-360]
  ];
  class Game {
    constructor(rng=Math.random,limit=24) {
      this.rng=rng;
      this.limit=limit;
      this.round=1;
      this.turn=0;
      this.phase='roll';
      this.estate=board.map(()=>({owner:-1,level:0}));
      this.players=names.map((name,id)=>({
        name,id,cash:8000,bank:0,shares:0,pos:[0,3,68,6][id],distance:0,
        taxi:1,shield:0,out:false
      }));
      this.price=100;
      this.history=[100];
      this.logs=[];
      this.offer=null;
      this.dice=[];
      this.built=false;
      this.notice=['輪到你了！','Your turn!'];
    }
    get active(){return this.players[this.turn];}
    plots(p){return board.filter(t=>this.estate[t.i].owner===p.id);}
    cashValue(p){return p.cash+p.bank+p.shares*this.price;}
    worth(p){return this.cashValue(p)+this.plots(p).reduce((s,t)=>s+value(t.i,this.estate[t.i].level),0);}
    ranking(){
      return this.players.slice().sort((a,b)=>Number(a.out)-Number(b.out)||this.worth(b)-this.worth(a)||b.cash-a.cash);
    }
    rent(i) {
      const e=this.estate[i];
      if(e.owner<0)return 0;
      const neighbors=this.plots(this.players[e.owner]).filter(t=>t.district===board[i].district).length-1;
      return round(board[i].price*[0,.42,.92,1.65][e.level]*(1+.10*neighbors));
    }
    log(zh,en){
      this.notice=[zh,en];
      this.logs.unshift({round:this.round,id:this.turn,text:this.notice});
      if(this.logs.length>150)this.logs.pop();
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
        p.cash+=Math.floor(value(t.i,this.estate[t.i].level)/2);
        this.estate[t.i]={owner:-1,level:0}; sold++;
      }
      if(sold)this.log('資金不足，半價變賣 '+sold+' 處房產','Sold '+sold+' properties at half value');
      const paid=Math.min(amount,p.cash);
      p.cash-=paid;
      if(to)to.cash+=paid;
      if(paid<amount)p.out=true;
      return paid;
    }
    trade(action){
      if(this.phase!=='roll')return false;
      const p=this.active, fee=this.price*5;
      const withdrawal=Math.min(1000,p.bank),shares=Math.min(5,p.shares);
      switch(action){
        case 'deposit': if(p.cash<1000)return false;p.bank+=1000;p.cash-=1000;break;
        case 'withdraw': if(!withdrawal)return false;p.bank-=withdrawal;p.cash+=withdrawal;break;
        case 'buy': if(p.cash<fee)return false;p.cash-=fee;p.shares+=5;break;
        case 'sell': if(!shares)return false;p.cash+=this.price*shares;p.shares-=shares;break;
        default:return false;
      }
      const [zh,en]={deposit:['存入 €1,000','Deposited €1,000'],withdraw:['領出 '+euro(withdrawal),'Withdrew '+euro(withdrawal)],
        buy:['買進 5 股','Bought 5 shares'],sell:['賣出 '+shares+' 股','Sold '+shares+' shares']}[action];
      this.log(zh,en);
      return true;
    }
    canBuild(i) {
      const e=this.estate[i];
      return this.phase==='roll' && !this.built && e && e.owner===this.turn &&
        e.level<3 && this.active.cash>=upgradeCost(i,e.level);
    }
    build(i) {
      if(!this.canBuild(i))return false;
      const e=this.estate[i], t=board[i],cost=upgradeCost(i,e.level);
      this.active.cash-=cost;
      e.level++;
      this.built=true;
      this.log(t.label[0]+' 升至 '+e.level+' 級，−'+euro(cost),t.label[1]+' upgraded to L'+e.level+' · −'+euro(cost));
      return true;
    }
    roll(taxi=0) {
      const p=this.active;
      if(this.phase!=='roll'||!Number.isInteger(taxi)||taxi<0||taxi>6||(taxi&&!p.taxi))return false;
      this.dice=taxi?[taxi]:[1+Math.floor(this.rng()*6),1+Math.floor(this.rng()*6)];
      if(taxi)p.taxi--;
      this.phase='travel';
      this.path=Array.from({length:this.dice.reduce((a,b)=>a+b)},(_,i)=>(p.pos+i+1)%72);
      return this.path;
    }
    land() {
      if(this.phase!=='travel')return false;
      const p=this.active;
      p.pos=this.path.at(-1);
      p.distance+=this.path.length;
      if(p.distance>=72){
        p.distance-=72;p.cash+=1800;
        this.log('環遊一圈，獎金 +€1,800','Lap completed! +€1,800');
      }
      const t=board[p.pos], e=this.estate[p.pos];
      this.phase='end';
      const ask=(kind,price,i=p.pos)=>{
        this.offer={kind,price,i};
        this.phase='offer';
      };
      const reward=(zh,en,n)=>{
        if(n<0)this.pay(-n);else p.cash+=n;
        const amount=' '+(n>0?'+':'−')+euro(Math.abs(n));
        this.log(zh+amount,en+amount);
      };
      const draw=arr=>arr[Math.floor(this.rng()*arr.length)];
      switch(t.kind) {
        case 'plot':
          if(e.owner<0) ask('buy',t.price);
          else if(e.owner===p.id){
            if(e.level<3)ask('build',upgradeCost(t.i,e.level));
            else reward('飯店客滿','Full house',500);
          }else if(p.shield){
            p.shield--;
            this.log('使用免租券，免付 '+euro(this.rent(t.i)),'Rent pass saved '+euro(this.rent(t.i)));
          }else{
            const other=this.players[e.owner],paid=euro(this.pay(this.rent(t.i),other));
            this.log('付給'+other.name[0]+'租金 '+paid,'Paid '+other.name[1]+' '+paid+' in rent');
          }
          break;
        case 'auction':{
          const free=board.filter(tile=>tile.kind==='plot'&&this.estate[tile.i].owner<0);
          if(free.length){const sale=draw(free);ask('sale',round(sale.price*.65),sale.i);}
          else reward('特賣會分紅','Sale proceeds',350);
          break;
        }
        case 'station': ask('train',160,(t.i+18)%72);break;
        case 'shop': ask('shop',350);break;
        case 'chance':reward(...draw(chance));break;
        case 'fate':reward(...draw(fate));break;
        case 'gift':{
          if(this.rng()<.5){p.taxi++;this.log('拿到一張指定步數券！','You got a taxi ticket!');}
          else{p.shield++;this.log('拿到一張免租券！','You got a rent pass!');}
          break;
        }
        case 'exchange':p.shares+=5;this.log('獲贈巴黎指數 5 股','Received 5 Paris Index shares');break;
        case 'clinic':reward('看診費用','Doctor visit',-220);break;
        case 'jail':reward('違規停車罰單','Parking fine',-500);break;
        case 'bank':reward('銀行回饋金','Bank rebate',300+round(p.bank*.05));break;
        case 'festival':reward('街頭演出打賞','Busking tips',draw([250,450,650]));break;
        case 'start':reward('廣場嘉年華','Square festival',300);break;
      }
      if(p.out)this.log('資產耗盡，破產退場','Bankrupt and out of the game');
      return true;
    }
    decide(ok){
      if(this.phase!=='offer')return false;
      const {i,kind,price}=this.offer;
      const p=this.active,t=board[i];
      if(ok&&p.cash<price)return false;
      if(ok){
        p.cash-=price;
        const amount=' −'+euro(price);
        switch(kind){
          case 'buy':case 'sale':
            this.estate[i]={owner:p.id,level:1};
            this.log('買下'+t.label[0]+amount,'Bought '+t.label[1]+amount);break;
          case 'build':
            this.estate[i].level++;
            this.log('升級'+t.label[0]+amount,'Upgraded '+t.label[1]+amount);break;
          case 'shop':
            p.taxi++;p.shield++;
            this.log('購入指定步數券與免租券'+amount,'Bought a taxi ticket and rent pass'+amount);break;
          case 'train':
            // A ride skips road tolls and does not add to the walking bonus.
            p.pos=i;
            this.log('搭地鐵到'+t.label[0]+amount,'Rode to '+t.label[1]+amount);break;
        }
      }else this.log('略過'+t.label[0],'Passed on '+t.label[1]);
      this.offer=null;this.phase='end';
      return true;
    }
    next(){
      if(this.phase!=='end')return false;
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
          for(const p of this.players) p.bank+=Math.floor(p.bank*.01);
        }
      }while(this.active.out);
      this.phase='roll';
      this.built=false;
      return true;
    }
    // Mimi invests, Rémy steers to unclaimed lots, Bao builds aggressively.
    cpuPrepare(){
      if(this.phase!=='roll')return 0;
      const p=this.active;
      if(p.cash<1600){
        while(p.bank>=1000&&p.cash<2000)this.trade('withdraw');
        while(p.shares>=5&&p.cash<2000)this.trade('sell');
      }
      if(p.id===1){
        if(this.price<106&&p.cash>4500)this.trade('buy');
        if(this.price>120&&p.shares)this.trade('sell');
        if(p.cash>6000&&p.bank<2000)this.trade('deposit');
      }
      const lots=this.plots(p).sort((a,b)=>this.rent(b.i)-this.rent(a.i));
      if(p.cash>[3500,4500,2800,2100][p.id]){
        const t=lots.find(t=>this.canBuild(t.i));
        if(t)this.build(t.i);
      }
      if(p.taxi&&p.cash>1800){
        let best=0, score=[1350,1350,1050,1400][p.id];
        for(let n=1;n<=6;n++) {
          const i=(p.pos+n)%72;
          if(this.estate[i].owner<0&&board[i].price>score){
            best=n;score=board[i].price;
          }
        }
        return best;
      }
      return 0;
    }
    cpuChoice(){
      if(this.phase!=='offer')return false;
      const p=this.active,{price,kind,i}=this.offer;
      if(p.cash<price)return false;
      if(kind==='train'){
        const danger=this.players[this.turn].pos;
        const risk=pos=>Array.from({length:11},(_,k)=>(pos+k+2)%72)
          .reduce((s,n)=>s+(this.estate[n].owner===p.id?0:this.rent(n)),0);
        return risk(danger)>risk(i)+1400;
      }
      if(kind==='shop')return p.cash>1100&&p.shield<2;
      return p.cash-price>[650,950,500,350][p.id]||kind==='sale';
    }
  }
  scope.Paris={Game,board,districts,names,colors,euro,labels,upgradeCost,value};
})(typeof module==='object'&&module.exports ? module.exports : window);
