(() => {
  'use strict';
  const {Game,board,euro,colors,upgradeCost,value}=Paris;
  const $=id=>document.getElementById(id);
  const map=new ParisMap.MapView($('board'),i=>{if(canPlay())panel('tile',i);});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let game,lang=0,speed=1,sound=false,audio,busy=false,ready=false;
  const text=(zh,en)=>lang?en:zh;
  const canPlay=()=>ready&&!busy&&game.turn===0&&game.phase==='roll'&&!$('popup').open;
  const set=(id,html)=>{$(id).innerHTML=html;};
  const say=(zh,en)=>{$('status').textContent=text(zh,en);};
  function beep(pitch=520){
    if(!sound||!audio)return;
    const osc=audio.createOscillator(),vol=audio.createGain();
    const t=audio.currentTime;
    osc.frequency.value=pitch;
    vol.gain.setValueAtTime(.055,t);
    vol.gain.exponentialRampToValueAtTime(.0001,t+.16);
    osc.connect(vol);vol.connect(audio.destination);osc.start(t);osc.stop(t+.17);
  }
  function die(n){
    const dots=[[0,0],[-1,-1],[1,1],[-1,1],[1,-1],[-1,0],[1,0]];
    const index=[[],[0],[1,2],[1,0,2],[1,2,3,4],[1,2,3,4,0],[1,2,3,4,5,6]];
    return '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="4" width="42" height="42" rx="9" fill="#ccc6ba" stroke="#33334a" stroke-width="2"/><rect x="3" y="2" width="42" height="40" rx="8" fill="#fffef1" stroke="#33334a" stroke-width="2"/>'+
      index[n].map(j=>'<circle cx="'+(24+11*dots[j][0])+'" cy="'+(22+11*dots[j][1])+'" r="3.7" fill="'+(n===1?'#cd3a2c':'#263655')+'"/>').join('')+'</svg>';
  }
  const button=(id,txt,enabled=true,primary=false)=>'<button data-go="'+id+'"'+(primary?' class="primary"':'')+(enabled?'':' disabled')+'>'+txt+'</button>';
  const actions=(...buttons)=>'<div class="actions">'+buttons.join('')+'</div>';
  const note=t=>'<p class="notice">'+t+'</p>';
  const para=t=>'<p>'+t+'</p>';
  const card=(svg,t)=>'<div class="summary">'+svg+t+'</div>';
  const menu=[
    ['bag','道具','Items'],['bank','銀行','Bank'],['stocks','股票','Stocks'],
    ['map','地圖','Map'],['book','手冊','Guide']
  ];
  function refresh(){
    const g=game;
    document.documentElement.lang=text('zh-Hant','en');
    document.title=text('環遊世界・巴黎','World Tour · Paris');
    set('title',text('環遊世界','World Tour'));
    set('city',text('巴黎','Paris'));
    set('lang',text('EN','中'));
    set('audio',icon(sound?'sound':'mute'));
    set('round',text('第 '+g.round+' / '+g.limit+' 回合','Turn '+g.round+' / '+g.limit));
    for(const [id,zh,en] of [
      ['settings','設定','Settings'],['audio','音效','Sound'],['overview','全景地圖','Entire map'],
      ['board','巴黎棋盤，點地圖按鈕查看各格','Paris board. Use Map to inspect spaces'],
      ['center','跟隨角色','Follow pawn'],['plus','放大','Zoom in'],['minus','縮小','Zoom out'],
      ['close','關閉','Close'],['lang','Switch to English','切換中文']
    ])$(id).setAttribute('aria-label',text(zh,en));
    set('players',g.players.map(p=>'<div class="player'+(p===g.active?' active':'')+(p.out?' out':'')+
      '" aria-label="'+p.name[lang]+'"><div class="portrait">'+mascot(p.id,true)+'</div><div class="who"><small style="background:'+
      colors[p.id]+'">'+(p.id?'CPU '+p.id:'1P')+'</small><span class="nickname">'+p.name[lang]+
      '</span><span class="homes">'+icon('home')+g.plots(p).length+'</span></div><div class="cash">'+
      (p.out?text('破產','Out'):euro(p.cash))+'</div></div>').join(''));
    set('tools',menu.map(([key,zh,en])=>button(key,icon(key)+text(zh,en),!busy)).join(''));
    $('settings').disabled=$('lang').disabled=$('overview').disabled=busy;
    $('roll').disabled=busy||!ready;
    $('roll').classList.toggle('during',busy);
    set('roll',g.phase==='over'?text('看結果','Results'):busy? (g.dice.length?g.dice.map(die).join(''):text('移動中','Moving')) :
      die(5)+text('擲骰子','Roll'));
    say(...g.notice);
    map.game=g;map.draw();
    ParisMap.mini($('mini'),g);
  }
  function show(title,body,locked=false){
    $('headline').textContent=title;
    $('close').hidden=locked;
    set('content',body);
    if(!$('popup').open)$('popup').showModal();
    $('popup').scrollTop=0;
  }
  function rules(){
    return note(text('本局不存檔，關閉或重新整理就會重新開始。','This game has no saves. Reloading or leaving starts a new game.'))+
      card(mascot(0,true),text('你是戴紅帽的黃金獵犬','You’re Goldie in the red beret'))+
      para(text('四位玩家各帶 €8,000，從不同街角出發。每回合輪流擲兩顆骰子，步行每滿 72 格得 €1,800。地鐵不計入步數。',
        'All four players start with €8,000 on different corners. Roll two dice per turn. Every 72 steps on foot earns €1,800. Métro rides don’t count.'))+
      para(text('停在空地可買地。停在對手的地產就付租金，同區每多一處加收 10%。輪到你時，可點地圖裡的自有房產升級一次，最高 3 級。落在自家地上另有升級機會。',
        'Buy vacant lots and collect rent. Each extra property in a district boosts rent by 10%. Upgrade once before rolling via Map and again when landing on your own lot, up to level 3.'))+
      para(text('強制付款會依序動用現金、存款、股票，仍不足就半價售屋。最後無力支付則破產。第 24 回合結束比總資產，同額比現金。你破產或只剩一人時提前結算。',
        'Bills use cash, savings, shares, then forced property sales at half value. Unpaid debts bankrupt you. After 24 rounds, highest net worth wins, with cash as the tiebreaker. Play ends early if you go broke or only one player remains.'))+
      para(text('拖曳地圖探索，雙指或滾輪縮放。按 ◎ 回到角色。可在設定切換電腦速度。','Drag to explore, pinch or scroll to zoom. Press ◎ to recenter. Adjust CPU speed in Settings.'))+
      actions(button('log',text('本局紀錄','Turn log')),button('dismiss',text('繼續遊戲','Play'),true,true));
  }
  function results(){
    const g=game,sorted=g.ranking(),me=g.players[0];
    const same=(a,b)=>g.worth(a)===g.worth(b)&&a.cash===b.cash;
    const tied=sorted.filter(p=>!p.out&&same(sorted[0],p));
    const rank=sorted.findIndex(p=>same(p,me))+1;
    const headline=me.out?text('破產退場','Bankrupt'):rank===1?
      (tied.length>1?text('並列第一！','Joint winners!'):text('巴黎首富！','Paris champion!')):
      text('你拿到第 '+rank+' 名','You placed #'+rank);
    show(text('第 '+g.round+' 回合 · 結算','Round '+g.round+' · Final scores'),
      card(mascot(me.id,true),headline)+para(text('總資產含現金、存款、股票市值與房產原值。','Net worth includes cash, savings, shares and property value.'))+
      sorted.map(p=>'<div class="row">'+mascot(p.id,true)+'<div>'+p.name[lang]+' · '+(p.out?text('破產','Out'):
        text(g.plots(p).length+' 處房產',g.plots(p).length+' lots'))+'</div><strong>'+euro(g.worth(p))+'</strong></div>').join('')+
      actions(button('log',text('本局紀錄','Turn log')),button('new',text('再玩一局','New game'),true,true)));
  }
  function tileInfo(i){
    const t=board[i],e=game.estate[i],owner=game.players[e.owner],mine=e.owner===0;
    const who=owner?owner.name[lang]+' · Lv.'+e.level:text('空地','For sale');
    const cost=upgradeCost(i,e.level);
    let detail=t.kind==='plot'?card(icon('home'),who)+para(owner?
      text('房產原值 ','Value ')+euro(value(i,e.level))+text('　租金 ',' · Rent ')+euro(game.rent(i)):
      text('地價 ','Price ')+euro(t.price)+text('　基本租金 ',' · Base rent ')+euro(Math.round(t.price*.042)*10)):
      para({
        chance:text('隨機獲得一筆收入。','Pick up a random cash reward.'),
        clinic:text('支付看診費 €220。','Pay €220 for a checkup.'),
        festival:text('收取街頭演出打賞。','Collect busking tips.'),
        jail:text('違規停車罰款 €500。','Pay a €500 parking fine.'),
        fate:text('遇上突發狀況，可能破財也可能發財。','An unexpected expense or windfall.'),
        bank:text('獎金 €300 加存款的 5%。','Earn €300 plus 5% of savings.'),
        shop:text('€350 購入指定步數券和免租券各一張。','€350 buys one taxi ticket and one rent pass.'),
        gift:text('抽一張指定步數券或免租券。','Get a taxi ticket or a rent pass.'),
        station:text('可花 €160 直達下一站，前進 18 格。','Pay €160 to ride 18 spaces to the next station.'),
        exchange:text('獲贈 5 股巴黎指數。','Receive 5 Paris Index shares.'),
        auction:text('隨機一塊地打 65 折出售。','Buy a random lot for 35% off.'),
        start:text('抵達廣場額外領取 €300。','Land here to get €300.')
      }[t.kind]);
    if(mine&&e.level<3&&game.phase==='roll'){
      detail+=button('build-'+i,text('升級 ','Upgrade ')+euro(cost),game.canBuild(i),true);
      if(!game.canBuild(i))detail+=note(game.built?text('本回合已升級。','Already upgraded this turn.'):text('現金不足。','Not enough cash.'));
    }
    show('#'+(i+1)+' '+t.label[lang],detail+actions(button('map',text('全圖','Map')),button('look-'+i,text('查看位置','Locate'))));
  }
  function panel(type,i){
    const g=game,p=g.players[0],ok=g.phase==='roll';
    const money=text('現金 ','Cash ')+euro(p.cash);
    switch(type){
      case 'tile':return tileInfo(i);
      case 'settings':return show(text('遊戲設定','Settings'),
        note(text('本局沒有存檔。重新整理或關閉頁面會結束本局。','No saves. Refreshing or closing ends this game.'))+
        actions(button('sound',text('音效 ','Sound ')+(sound?text('開','On'):text('關','Off'))),
          button('speed',text('電腦速度 ','CPU speed ')+speed+'×'))+
        actions(button('book',text('遊戲說明','How to play')),button('restart',text('重新開局','Restart')))+
        button('dismiss',text('回到棋盤','Back to board'),true,true));
      case 'restart':return show(text('重新開局？','Restart?'),
        para(text('目前這局將結束，無法復原。','This game will be lost.'))+
        actions(button('dismiss',text('取消','Cancel')),button('new',text('確定重開','Restart'),true,true)));
      case 'bag':return show(text('道具箱','Inventory'),
        card(icon('bag'),text('指定步數券 × ','Taxi tickets × ')+p.taxi)+
        para(text('選 1～6 格代替本次擲骰，立即出發。','Choose 1–6 steps instead of rolling. Move immediately.'))+
        actions(...Array.from({length:6},(_,j)=>button('taxi-'+(j+1),die(j+1)+(j+1),ok&&p.taxi>0)))+
        card(icon('gift'),text('免租券 × ','Rent passes × ')+p.shield)+
        para(text('下次踩到對手的房產時自動使用。','Automatically used next time you owe rent.')));
      case 'bank':return show(text('巴黎銀行','Paris Bank'),
        card(icon('bank'),money)+para(text('存款 ','Savings ')+euro(p.bank)+text('　總資產 ',' · Net worth ')+euro(g.worth(p)))+
        note(text('每回合存款生息 1%。現金不足付租金時自動提款。','Earn 1% per round. Savings automatically cover rent shortfalls.'))+
        actions(button('deposit',text('存 €1,000','Deposit €1,000'),ok&&p.cash>=1000),
          button('withdraw',text('領 ','Withdraw ')+euro(Math.min(p.bank,1000)),ok&&p.bank>0)));
      case 'stocks':return show(text('巴黎指數','Paris Index'),
        card(icon('stocks'),text('每股 ','Share price ')+euro(g.price))+
        para(money+text('　持有 '+p.shares+' 股',' · '+p.shares+' shares'))+
        note(text('每回合重新報價。最近五次價格','Updated each round. Last five prices')+'<br>'+
          g.history.slice(-5).map(euro).join(' → '))+
        actions(button('buy',text('買進 5 股','Buy 5 shares'),ok&&p.cash>=g.price*5),
          button('sell',text('賣出 ','Sell ')+Math.min(5,p.shares)+text(' 股',' shares'),ok&&p.shares>0)));
      case 'book':return show(text('玩法手冊','How to play'),rules());
      case 'log':return show(text('本局紀錄','Turn log'),
        (g.logs.length?'<div class="list">'+g.logs.map(event=>'<div class="row"><div>#'+event.round+' · '+
          g.players[event.id].name[lang]+'<br>'+event.text[lang]+'</div></div>').join('')+'</div>':
          para(text('擲骰後，事件會記在這裡。','Roll to begin your log.')))+
          button(ok?'book':'results',ok?text('手冊','Guide'):text('看結果','Results')));
      case 'map': {
        const owned=g.plots(p);
        const row=t=>{
          const e=g.estate[t.i],owner=g.players[e.owner];
          return button('tile-'+t.i,'<span>'+(t.i+1)+' · '+t.label[lang]+'</span><span>'+
            (owner?(owner===p?text('我的','Mine'):owner.name[lang])+' Lv.'+e.level:(t.price?euro(t.price):''))+'</span>');
        };
        show(text('巴黎全圖 · 72 格','Paris · 72 spaces'),
          '<canvas id="fullMap"></canvas>'+para(text('點下方地名查看位置、價格或升級房產。','Choose a place to locate it, check rent or upgrade.'))+
          '<div class="list">'+(owned.length?'<b>'+text('我的房產','My properties')+'</b>'+owned.map(row).join(''):'')+
          '<b>'+text('全路線','Entire route')+'</b>'+board.map(row).join('')+'</div>');
        ParisMap.mini($('fullMap'),g,true);
        return;
      }
    }
  }
  function offer(){
    const {kind,price,i}=game.offer;
    const t=board[i],p=game.active,level=game.estate[i].level;
    const [title,what,action]={
      shop:[text('道具店','Store'),text('指定步數券和免租券各一張','One taxi ticket and one rent pass'),text('買下','Buy')],
      train:[text('地鐵到站','Métro'),text('直達 '+t.label[0]+'，跨越 18 格，不計入步行。','Skip 18 spaces to '+t.label[1]+'. No steps credited.'),text('搭車','Ride')],
      buy:[text('買下這塊地？','Buy this lot?'),text('每次基本租金 ','Base rent ')+euro(Math.round(t.price*.042)*10),text('買地','Buy')],
      sale:[text('限時特賣','Flash sale'),text('原價 ','List price ')+euro(t.price)+text('，限時 65 折',' · 35% off'),text('買地','Buy')],
      build:[text('升級房產？','Upgrade property?'),text('目前租金 ','Current rent ')+euro(game.rent(i))+' · Lv.'+level+' → Lv.'+(level+1),text('升級','Upgrade')]
    }[kind];
    $('flight').hidden=true;
    show(title,card(icon(({shop:'bag',train:'train'})[kind]||'home'),t.label[lang])+
      para(what)+note(text('可用現金 ','Available cash ')+euro(p.cash)+(p.cash<price?text(' · 現金不足',' · Not enough cash'):' '))+
      actions(button('pass',text('略過','Pass')),button('accept',action+' '+euro(price),p.cash>=price,true)),true);
  }
  const wait=time=>new Promise(resolve=>setTimeout(resolve,time));
  async function travel(cpu,taxi){
    const g=game,p=g.active,from=p.pos,trace=g.roll(taxi);
    const scale=cpu?speed:1;
    refresh();
    say(p.name[0]+'前進 '+trace.length+' 格',p.name[1]+' moves '+trace.length);
    const f=$('flight');
    f.innerHTML=mascot(p.id,true)+g.dice.map(die).join('')+'<span>'+trace.length+text(' 格',' steps')+'</span>';
    f.hidden=false;
    map.follow(board[from]);
    beep(cpu?380:570);
    if(!reduce.matches){
      await wait(230/scale);
      const route=[from,...trace];
      const duration=clamp(95*trace.length,280,930)/scale;
      await new Promise(resolve=>{
        const start=performance.now();
        function step(now){
          const progress=Math.min(1,Math.max(0,(now-start)/duration));
          const j=Math.min(trace.length-1,Math.floor(progress*trace.length)),d=progress*trace.length-j;
          const a=board[route[j]],b=board[route[j+1]];
          map.moving={x:a.x+(b.x-a.x)*d,y:a.y+(b.y-a.y)*d};
          map.bounce=map.u*.16*Math.sin(Math.PI*d);
          map.follow(map.moving);
          if(progress<1)requestAnimationFrame(step);else resolve();
        }
        requestAnimationFrame(step);
      });
    }else await wait(125);
    g.land();
    map.bounce=0;map.moving=null;
    map.follow(board[p.pos]);f.hidden=true;
    refresh();
  }
  function clamp(v,a,b){return Math.min(b,Math.max(a,v));}
  async function play(taxi=0){
    if(!canPlay())return;
    busy=true;
    await travel(false,taxi);
    if(game.phase==='offer'){offer();return;}
    await continueRound();
  }
  async function continueRound(){
    const g=game;
    const human=g.notice;
    refresh();
    beep(710);
    await wait(reduce.matches?150:650);
    g.next();
    while(g.phase!=='over'&&g.turn!==0){
      const ticket=g.cpuPrepare();
      await travel(true,ticket);
      if(g.phase==='offer')g.decide(g.cpuChoice());
      map.follow(board[g.active.pos]);refresh();
      await wait(reduce.matches?100:460/speed);
      g.next();
    }
    busy=false;
    map.follow(board[g.players[0].pos]);
    g.notice=human;
    refresh();
    if(g.phase==='over'){beep(910);results();}
    else $('roll').focus({preventScroll:true});
  }
  function start(){
    busy=false;game=new Game();map.game=game;map.zoom=1;
    map.follow(board[0]);refresh();
  }
  function toggleSound(){
    sound=!sound;
    if(sound){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(Audio){audio??=new Audio();audio.resume().catch(()=>{});beep();}
      else sound=false;
    }
    refresh();
  }
  $('popup').oncancel=e=>{if(game.phase==='offer')e.preventDefault();};
  $('close').onclick=()=>$('popup').close();
  $('content').onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled||!$('popup').open)return;
    const [act,num]=b.dataset.go.split('-'),i=Number(num);
    if(act==='accept'||act==='pass'){
      if(!game.decide(act==='accept'))return;
      $('popup').close();map.follow(board[game.active.pos]);continueRound();return;
    }
    if(busy)return;
    switch(act){
      case 'dismiss': $('popup').close();break;
      case 'new':$('popup').close();start();break;
      case 'taxi':$('popup').close();play(i);break;
      case 'speed':speed=speed===1?3:1;panel('settings');break;
      case 'sound':toggleSound();panel('settings');break;
      case 'build':
        game.build(i);$('popup').close();map.follow(board[i]);refresh();break;
      case 'look':$('popup').close();map.follow(board[i]);break;
      case 'results':results();break;
      case 'deposit':case 'withdraw':case 'buy':case 'sell':
        game.trade(act);refresh();panel(['buy','sell'].includes(act)?'stocks':'bank');break;
      default:panel(act,i);
    }
  };
  $('tools').onclick=e=>{
    const b=e.target.closest('button');if(b&&!busy)panel(b.dataset.go);
  };
  $('lang').onclick=()=>{lang=1-lang;refresh();};
  $('audio').onclick=toggleSound;
  $('plus').onclick=()=>map.changeZoom(map.zoom*1.15);
  $('minus').onclick=()=>map.changeZoom(map.zoom/1.15);
  $('center').onclick=()=>map.follow(board[game.active.pos]);
  $('settings').onclick=()=>panel('settings');
  $('overview').onclick=()=>panel('map');
  $('roll').onclick=()=>game.phase==='over'?results():play();
  set('sun',icon('sun'));set('globe',icon('globe'));set('settings',icon('settings'));
  window.addEventListener('resize',()=>{if(ready)ParisMap.mini($('mini'),game);});
  $('game').inert=true;
  ParisMap.prepare().then(()=>{ready=true;start();$('game').inert=false;}).catch(err=>{
    say('圖示載入失敗，請重開遊戲。','Could not load art. Reopen the game.');console.error(err);
  });
})();
