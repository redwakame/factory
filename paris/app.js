(() => {
  'use strict';
  const {Game,board,euro,colors,types,reserves,labels,prices,effectNames,effectText}=Paris;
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
  function ownerBadge(id){
    return '<span class="owner owner-'+id+'" style="background:'+colors[id]+'">'+Paris.ownerTags[id][lang]+'</span>';
  }
  const menu=[
    ['bag','道具','Items'],['build','建設','Build'],['bank','理財','Funds'],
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
      '</span><span class="homes" title="'+text('房產數','Properties')+'">'+ownerBadge(p.id)+g.plots(p).length+'</span></div><div class="cash">'+
      (p.out?text('破產','Out'):euro(p.cash))+'</div></div>').join(''));
    set('tools',menu.map(([key,zh,en])=>button(key,icon(key)+text(zh,en),!busy)).join(''));
    $('settings').disabled=$('lang').disabled=$('overview').disabled=busy;
    $('roll').disabled=busy||!ready;
    $('roll').classList.toggle('during',busy);
    set('roll',g.phase==='over'?text('看結果','Results'):busy? (g.dice.length?g.dice.map(die).join(''):text('移動中','Moving')) :
      die(5)+text('擲骰子','Roll'));
    const me=g.players[0];
    const gain=g.logs.filter(e=>e.id===0&&e.round===g.round-1&&e.delta>0&&['rent','pass'].includes(e.category)).reduce((s,e)=>s+e.delta,0);
    const status=me.jail?text('坐牢中','In jail'):me.spirit?labels[me.spirit.kind][lang]+' ×'+me.spirit.left:'';
    if(!busy&&me.jail&&g.phase!=='over')set('roll',icon('jail')+text('出獄','Jail'));
    $('ledger').disabled=$('status').disabled=busy;
    set('ledger',icon('coin')+'<span>'+text('帳本','Ledger')+(gain?' +'+euro(gain):'')+'</span>');
    $('ledger').hidden=$('owners').hidden=busy;
    if(busy)map.owners=false;
    $('owners').setAttribute('aria-pressed',String(map.owners));
    set('owners',map.owners?text('回棋盤','Board'):text('地權','Owners'));
    set('status',map.owners?(g.estate.some(e=>e.owner>=0)?
      text('地牌金額是停留租金','Signs show rent'):text('目前全是空地','No owners yet')):status&&!busy&&g.phase!=='over'?status+' · '+text('詳情','Info'):g.notice[lang]);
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
  const roads={
    poop:['便便出沒','Poop ahead'],barrier:['施工路障','Roadblock'],redlight:['前方紅燈','Red light'],
    kit:['隨身工具箱','Free supplies'],star:['幸運星','Lucky star'],envelope:['好運紅包','Red envelope']
  };
  const effects={
    luck:['接下來 3 次輪到你時各得 €220，租金與過路費付一半。','For your next 3 turns, collect €220 per turn and pay half rent and tolls.'],
    jinx:['接下來 3 次輪到你時各扣最多 €110，租金與過路費加 35%。可用掃帚解咒。','Lose up to €110 per turn and pay 35% extra rent and tolls for your next 3 turns. A broom breaks the curse.'],
    jail:['下回合坐牢一次。可用出獄券或付 €450 保釋。','Miss your next turn unless you use a jail pass or pay €450 bail.'],
    poop:['踩到要付 €150 洗鞋，可用掃帚或指定步數券避開。','Pay €150 for shoe cleaning, sweep it up or take a detour.'],
    barrier:['提前停下，或用掃帚、指定步數券繼續。','Stop here, or use a broom or taxi ticket to continue.'],
    redlight:['停等領 €100。闖紅燈有 35% 機率坐牢，否則罰 €260。也可繞道。','Stop for €100. Run it and face a 35% chance of jail, otherwise a €260 fine. You can also detour.'],
    kit:['隨機獲得一件道具。','Pick up a random item.'],
    star:['趕走倒楣鬼。沒有被纏上就得到 €480。','Chase Jinx away, or receive €480 if you’re not cursed.'],
    envelope:['撿到 €360 現金。','Collect €360 in cash.']
  };
  const banner=(kind,heading)=>'<div class="event '+kind+'">'+card(icon(kind),heading)+para(effects[kind][lang])+'</div>';
  const activity=p=>(p.jail?banner('jail',text('監獄','Jail')):'')+(p.spirit?banner(p.spirit.kind,
    labels[p.spirit.kind][lang]+text(' · 剩 '+p.spirit.left+' 回合',' · '+p.spirit.left+' turns left')):'');
  const budget=()=>'<div class="budget"><b>'+text('現金預備金','Cash reserve')+'</b>'+actions(...reserves.map(n=>button('limit-'+n,euro(n),true,n===game.active.reserve)))+
    '<div>'+text('現金 ','Cash ')+euro(game.active.cash)+text(' · 可用 ',' · Spendable ')+euro(game.available())+'</div></div>';
  function rules(){
    return note(text('本局不存檔，重整或關閉頁面會重新開始。','No saves. Reloading or leaving starts a new game.'))+
      card(mascot(0,true),text('你是戴紅帽的黃金獵犬','You’re Goldie in the red beret'))+
      para(text('每人 €8,000，擲兩顆骰子前進。從第 2 回合開始每人領 €320 薪水，步行每滿 72 格得 €1,800。每 2 回合重新分散 6 好、6 壞共 12 個路上事件，每次移動只觸發第一個，停下來再結算地格。',
        'Start with €8,000 and roll two dice. Collect €320 each round from round 2 and €1,800 per 72 steps on foot. Six good and six bad encounters move every two rounds. Only the first on your path triggers, then resolve your final space.'))+
      para(text('紅底金框「我」是你的地。貓、狐、熊分別用藍、綠、紫標示。地牌金額是停留租金。點「地權」可單看地主，玩家頭像旁的數字是地產數。',
        'Your red lots have gold trim. The cat, fox and panda own blue, green and purple lots. Each sign shows rent. Tap Owners to hide the pawns. The number by each portrait counts properties.'))+
      para(text('空地也收租。經過對手咖啡館付過路費，停在店裡只付租金。公寓每回合有收入，飯店租金高。同區每多一處房產，停留租金多 10%。每回合擲骰前可建設一次，停在自己的地上可再蓋一次。',
        'Even bare land earns rent. Pass an opponent’s café to pay a toll, or land on it to pay rent only. Apartments pay every round. Hotels charge premium rent. Rent increases by 10% per extra lot in the district. Build once before rolling and again if you land on your own lot.'))+
      para(text('預備金限制主動消費，不能抵銷帳單。付不出錢時自動從存款、股票、半價賣屋依序支付。你破產或只剩一人就提早結算，否則第 24 回合結束比總資產，同額再比現金。',
        'Reserves limit purchases. Mandatory bills use cash, savings, shares, then property at half value. Play ends after 24 rounds, if you go broke or if only one player remains. Highest net worth wins. Cash breaks ties.'))+
      para(text('拖曳探索，按 ◎ 回到角色。前往設定調整電腦速度。點帳本查閱交易。','Drag to explore, press ◎ to recenter. Settings adjusts CPU speed. Open Ledger to review payments.'))+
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
  function revenue(q){
    return text('停留租金 ','Rent ')+euro(q.rent)+(q.income?text('　每回合 +',' · Each turn +')+euro(q.income):'')+
      (q.pass?text('　路過 +',' · Pass +')+euro(q.pass):'');
  }
  function plans(i,purchase){
    const money=game.available();
    const choices=game.options(i);
    const blocks=choices.map(q=>{
      const name=types[q.kind].name[lang]+(q.level?' Lv.'+q.level:'');
      const art=q.kind==='land'?icon('home'):scenery(q.kind,Math.floor(i/4)%6);
      return button('plan-'+i+'-'+q.kind,art+'<span><b>'+name+' · '+euro(q.price)+'</b><br>'+
        revenue(q)+(q.price>money?'<br><em>'+text('差 ','Short by ')+euro(q.price-money)+'</em>':'')+'</span>',q.price<=money);
    }).join('');
    return (purchase?para(text('價格含地價與建築，可只買空地。','Prices include land. Choose bare land to build later.')):'')+
      '<div class="plans">'+blocks+'</div>'+budget();
  }
  function tileInfo(i){
    inspected=i;
    const t=board[i],e=game.estate[i],owner=game.players[e.owner],mine=e.owner===0;
    const road=game.road.get(i);
    const name=types[e.kind].name[lang];
    let detail='';
    if(road)detail+=banner(road,roads[road][lang]);
    if(t.kind==='plot'){
      if(owner){
        detail+=card(mascot(owner.id,true),ownerBadge(owner.id)+owner.name[lang]+' · '+name+(e.level?' Lv.'+e.level:''))+
          para(text('房產原值 ','Value ')+euro(game.value(i)))+note(revenue(game.current(i)));
        if(!mine&&game.active.spirit&&game.turn===0)detail+=para(text('附身後停留租金 ','Rent with spirit ')+euro(game.fee(i,'rent')));
      }else{
        detail+=card(icon('home'),text('地價 ','Price ')+euro(t.price))+para(revenue(game.current(i)));
      }
      if(mine&&e.level<3&&game.free()){
        if(game.built)detail+=note(text('本回合已建設，下回合可再蓋。','You already built this turn.'));
        else detail+=plans(i,false);
      }
    }else if(effects[t.kind])detail+=banner(t.kind,labels[t.kind][lang]);
    else detail+=para({
      chance:text('抽一張機會卡。','Draw a Chance card.'),
      clinic:text('支付看診費 €220。','Pay €220 for a checkup.'),
      festival:text('收取街頭演出打賞。','Collect busking tips.'),
      fate:text('抽一張命運卡。','Draw a Fate card.'),
      bank:text('獎金 €300 加存款的 5%。','Earn €300 plus 5% of savings.'),
      shop:text('€350 購入指定步數券和免租券各一張。','€350 buys one taxi ticket and one rent pass.'),
      gift:text('隨機拿到指定步數券、免租券或出獄券。','Receive a taxi ticket, rent pass or jail pass.'),
      station:text('可花 €160 直達下一站，跳過 18 格。','Pay €160 to ride 18 spaces to the next station.'),
      exchange:text('獲贈 5 股巴黎指數。','Receive 5 Paris Index shares.'),
      auction:text('隨機一塊地打 65 折出售。','Buy a random lot for 35% off.'),
      start:text('抵達廣場額外領取 €300。','Land here to get €300.')
    }[t.kind]);
    show('#'+(i+1)+' '+t.label[lang],detail+actions(button('map',text('全圖','Map')),button('look-'+i,text('查看位置','Locate'))));
  }
  function ledger(){
    const p=game.players[0],n=p.totals;
    const lines=game.logs.filter(e=>e.id===0);
    return activity(p)+card(icon('coin'),text('總資產 ','Net worth ')+euro(game.worth(p)))+
      note(text('累計薪水 ','Salary ')+euro(n.salary)+text(' · 公寓 ',' · Apartments ')+euro(n.income)+'<br>'+
       text('實收租金 ','Rent collected ')+euro(n.rent)+text(' · 過路費 ',' · Tolls ')+euro(n.pass)+'<br>'+
       text('付給別人的租金與過路費 ','Rent and tolls paid ')+euro(n.fees))+
       (lines.length?recordList(lines):para(text('開局 €8,000，預設保留 €1,000。','Start with €8,000 and a €1,000 reserve.')))+
       actions(button('log',text('全體紀錄','All events')),button('dismiss',text('回棋盤','Back'),true,true));
  }
  function recordList(logs){
    return '<div class="list">'+logs.map(e=>'<div class="row"><div><small>#'+e.round+' · '+
      game.players[e.id].name[lang]+'</small><br><span class="'+(e.delta>0?'plus':e.delta<0?'debit':'')+'">'+
      e.text[lang]+'</span></div></div>').join('')+'</div>';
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
      case 'ledger':return show(text('我的帳本','My ledger'),ledger());
      case 'build':{
        const lots=g.plots(p);
        return show(text('建設與收租','Construction'),
          note(text('可用資金 ','Spendable ')+euro(g.available())+text(' · 每回合公寓收入 ',' · Apartment income ')+euro(g.income(p)))+
          (lots.length?'<div class="list">'+lots.map(t=>{
            const q=g.current(t.i);
            return button('tile-'+t.i,ownerBadge(0)+'<span>'+t.label[lang]+' · '+types[q.kind].name[lang]+
              ' '+(q.level?'Lv.'+q.level:'')+'<br>'+revenue(q)+'</span>');
          }).join('')+'</div>':para(text('尚無房產。停在空地時，可先買地或直接蓋房。','No property yet. Land on a vacant lot to buy it or build right away.')))+
          para(text('路過咖啡館付過路費，停留只付租金。公寓每回合收固定收入。飯店主打高租金。',
            'Cafés earn tolls from passing players. Landing charges rent only. Apartments generate income each turn. Hotels earn premium rent.'))+
          actions(button('bank',text('調整預備金','Reserve')),button('ledger',text('我的帳本','Ledger'))));
      }
      case 'bag':return show(text('道具箱','Inventory'),
        card(icon('coupon'),text('指定步數券 × ','Taxi tickets × ')+p.taxi)+
        para(text('按步數直接出發，也能留著繞過路障、紅燈或便便。','Pick a distance to move now, or save a ticket for a detour.'))+
        actions(...Array.from({length:6},(_,j)=>button('taxi-'+(j+1),(j+1)+text(' 格',''),g.free()&&p.taxi>0)))+
        (p.spirit?.kind==='jinx'?button('clean',text('用掃帚趕走倒楣鬼','Sweep away Jinx'),g.free()&&p.sweep>0,true):'')+
        note(text('可用 ','Available ')+euro(g.available())+(g.shopped?text(' · 本回合已補貨',' · Restocked this turn'):text(' · 擲骰前可買一件',' · Buy one before rolling')))+
        Object.entries(prices).map(([k,cost])=>'<div class="row">'+icon(({taxi:'coupon',shield:'gift',bail:'jail',sweep:'sweep'})[k])+'<div><b>'+effectNames[k][lang]+' × '+p[k]+'</b><br>'+
          ({taxi:text('指定步數或繞道','Move or detour'),shield:text('自動免一次停留租金','Automatically waives one rent payment'),
            bail:text('免去一次坐牢','Get out of jail'),sweep:text('清除路障、便便或倒楣鬼','Clear a barrier, poop or Jinx')})[k]+
          '</div>'+button('shop-'+k,text('買 ','Buy ')+euro(cost),g.free()&&!g.shopped&&g.available()>=cost)+'</div>').join('')+
        button('bank',text('調整預備金','Change reserve')));
      case 'bank':return show(text('理財與預算','Finances'),
        budget()+para(text('預備金只限制主動消費。租金、過路費與突發支出仍會扣款。','Your reserve limits optional spending. Rent, tolls and bills are still due.'))+
        card(icon('bank'),text('存款 ','Savings ')+euro(p.bank))+
        para(text('每回合利息 1%，付帳時可自動提款。','Earn 1% per round. Bills draw on savings automatically.'))+
        actions(button('deposit',text('存 €1,000','Deposit €1,000'),g.free()&&g.available()>=1000),
          button('withdraw',text('領 ','Withdraw ')+euro(Math.min(p.bank,1000)),g.free()&&p.bank>0))+
        actions(button('stocks',icon('stocks')+text('股票','Stocks')),button('ledger',text('帳本','Ledger')))+
        note(text('現金、存款和股票合計低於 €2,500，可在擲骰前打工，取代這次移動。','Below €2,500 in cash, savings and shares combined? Work a shift instead of moving.'))+
        button('work',text('打工 +€850 · 剩 '+p.work+' 次','Work +€850 · '+p.work+' left'),g.free()&&p.work>0&&g.cashValue(p)<2500));
      case 'stocks':return show(text('巴黎指數','Paris Index'),
        card(icon('stocks'),text('每股 ','Share price ')+euro(g.price))+
        para(money+text('　持有 '+p.shares+' 股',' · '+p.shares+' shares'))+
        note(text('每回合重新報價。最近五次價格','Updated each round. Last five prices')+'<br>'+
          g.history.slice(-5).map(euro).join(' → '))+
        actions(button('buy',text('買進 5 股','Buy 5 shares'),g.free()&&g.available()>=g.price*5),
          button('sell',text('賣出 ','Sell ')+Math.min(5,p.shares)+text(' 股',' shares'),g.free()&&p.shares>0))+button('bank',text('回到理財','Finances')));
      case 'book':return show(text('玩法手冊','How to play'),rules());
      case 'log':return show(text('本局紀錄','Turn log'),recordList(g.logs)+actions(
        button('ledger',text('我的帳本','My ledger')),button(ok?'book':'results',ok?text('手冊','Guide'):text('看結果','Results'))));
      case 'map': {
        const owned=g.plots(p);
        const row=t=>{
          const e=g.estate[t.i],owner=g.players[e.owner];
          return button('tile-'+t.i,'<span>'+(t.i+1)+' · '+t.label[lang]+'</span><span>'+
            (owner?ownerBadge(owner.id)+' '+(e.level?'Lv.'+e.level:types.land.name[lang]):(t.price?euro(t.price):''))+'</span>');
        };
        show(text('巴黎全圖 · 72 格','Paris · 72 spaces'),
          '<canvas id="fullMap"></canvas><div class="legend">'+g.players.map(w=>ownerBadge(w.id)+g.plots(w).length).join('')+'</div>'+
          para(text('方塊是地產，圓點是棋子。點地名查看位置與租金。','Squares mark property, dots mark players. Pick a location for rent and details.'))+
          '<div class="list">'+(owned.length?'<b>'+text('我的房產','My properties')+'</b>'+owned.map(row).join(''):'')+
          '<b>'+text('全路線','Entire route')+'</b>'+board.map(row).join('')+'</div>');
        ParisMap.mini($('fullMap'),g,true);
        return;
      }
    }
  }
  let inspected=null;
  let turnMark=0;
  let finishRoad;
  const decision=(id,title,desc)=>button(id,'<span><b>'+title+'</b><br>'+desc+'</span>');
  function roadPrompt(){
    const r=game.roadEvent;
    const descriptions={
      stop:text('停在這一格','Stop here'),
      rush:text('闖紅燈繼續走','Run the light'),
      step:text('踩過去 −€150','Step in it −€150'),
      sweep:text('使用掃帚','Use a broom'),
      detour:text('指定步數券繞道','Detour with ticket')
    };
    const stop=board[r.i];
    show(text('路上插曲','On the road'),banner(r.kind,roads[r.kind][lang])+
      para(text('途中第 '+(stop.i+1)+' 格 · ','On space '+(stop.i+1)+' · ')+stop.label[lang])+
      '<div class="options">'+game.roadChoices().map(k=>button('road-'+k,descriptions[k])).join('')+'</div>',true);
    map.follow(stop);
    return new Promise(resolve=>{finishRoad=resolve;});
  }
  function receipt(){
    const data=game.logs.slice(0,game.logs.length-turnMark).filter(e=>e.id===0);
    return data.length?note(data.map(e=>e.text[lang]).join('<br>')):'';
  }
  function offer(){
    const {kind,price,i,card:event}=game.offer;
    const t=board[i],p=game.active;
    $('flight').hidden=true;
    if(kind==='card'){
      const deck=labels[t.kind][lang];
      show(deck,receipt()+'<div class="event '+t.kind+'">'+card(icon(t.kind),event.title[lang])+para(event.story[lang])+'</div>'+
        '<div class="options">'+event.choices.map((c,n)=>decision('card-'+n,c.label[lang],effectText(c,lang))).join('')+'</div>',true);
    }else if(['buy','sale','build'].includes(kind)){
      const title=kind==='build'?text('建設房產','Develop property'):kind==='sale'?text('特賣會 · 65 折','Flash sale · 35% off'):text('買地與建設','Buy & build');
      show(title,receipt()+card(icon('build'),t.label[lang])+plans(i,kind!=='build')+
        button('pass',text('這次略過','Pass this time')),true);
    }else{
      const train=kind==='train';
      show(train?text('地鐵到站','Métro'):text('道具店','Store'),
        receipt()+card(icon(train?'train':'bag'),t.label[lang])+
        para(train?text('前進 18 格，跳過沿途事件與收費，不計入步行。','Jump 18 spaces, skipping tolls and events. No steps credited.'):
          text('指定步數券和免租券各一張。','One taxi ticket and one rent pass.'))+
        budget()+actions(button('pass',text('略過','Pass')),
          button('accept',(train?text('搭車 ','Ride '):text('買下 ','Buy '))+euro(price),game.available()>=price,true)),true);
    }
  }
  function jail(){
    const p=game.active;
    show(text('監獄門口','Jail gate'),banner('jail',text('這一回合要坐牢','You’re in jail'))+
      para(text('繳錢或用券後，仍能正常擲骰。','Post bail or use a pass to play this turn.'))+
      button('free-ticket',text('使用出獄券','Use a pass'),p.bail>0)+
      button('free-bail',text('繳保釋金 €450','Pay €450 bail'),p.cash>=450)+
      button('free-wait',text('坐牢，跳過這回合','Serve time and skip this turn')));
  }
  const wait=time=>new Promise(resolve=>setTimeout(resolve,time));
  async function travel(cpu,taxi){
    const g=game,p=g.active,from=p.pos;
    g.roll(taxi);
    const scale=cpu?speed:1;
    refresh();
    if(g.roadEvent){
      if(cpu)g.chooseRoad(g.cpuRoad());
      else if(g.roadChoices()[0]==='collect')g.chooseRoad('collect');
      else await roadPrompt();
    }
    const trace=g.path;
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
    if(game.active.jail){jail();return;}
    busy=true;
    turnMark=game.logs.length;
    await travel(false,taxi);
    if(game.phase==='offer'){offer();return;}
    const t=board[game.active.pos];
    const iconKey={luck:'luck',jinx:'jinx',jail:'jail',plot:'home',gift:'gift',exchange:'stocks',bank:'bank'};
    show(text('抵達第 '+(t.i+1)+' 格','Space '+(t.i+1)),card(icon(iconKey[t.kind]||'coin'),t.label[lang])+
      receipt()+(effects[t.kind]?para(effects[t.kind][lang]):'')+button('end',text('結束回合','End turn'),true,true),true);
  }
  async function continueRound(){
    const g=game;
    busy=true;
    const human=g.notice;
    refresh();
    beep(710);
    await wait(reduce.matches?100:520);
    g.next();
    while(g.phase!=='over'&&g.turn!==0){
      const ticket=g.cpuPrepare();
      if(g.phase==='roll'){
        await travel(true,ticket);
        if(g.phase==='offer')g.decide(g.cpuChoice());
      }
      map.follow(board[g.active.pos]);refresh();
      await wait(reduce.matches?100:520/speed);
      g.next();
    }
    busy=false;
    map.follow(board[g.players[0].pos]);
    if(g.phase==='over')g.notice=human;
    else{
      const last=g.logs.filter(e=>e.id===0&&e.round===g.round-1);
      const tolls=last.filter(e=>e.delta>0&&['pass','rent'].includes(e.category)).reduce((n,e)=>n+e.delta,0);
      const amount=euro(Paris.salary+g.income(g.players[0]));
      g.notice=tolls?['收租與過路費 +'+euro(tolls),'Rent & tolls +'+euro(tolls)]:
        ['薪水與公寓 +'+amount,'Pay & housing +'+amount];
    }
    refresh();
    if(g.phase==='over'){beep(910);results();}
    else $('roll').focus({preventScroll:true});
  }
  function start(){
    busy=false;game=new Game();map.game=game;map.zoom=1;map.owners=false;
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
  $('popup').oncancel=e=>{if($('close').hidden)e.preventDefault();};
  $('close').onclick=()=>$('popup').close();
  $('content').onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled||!$('popup').open)return;
    const [act,num,kind]=b.dataset.go.split('-'),i=Number(num);
    const close=()=>$('popup').close();
    function end(){
      if(game.phase!=='end')return;
      close();map.follow(board[game.active.pos]);continueRound();
    }
    if(act==='road'&&finishRoad&&game.chooseRoad(num)){
      const resume=finishRoad;finishRoad=null;close();resume();return;
    }
    if(act==='limit'&&game.setReserve(i)){
      if(game.phase==='offer')offer();
      else if(b.closest('.budget').previousElementSibling?.classList.contains('plans'))tileInfo(inspected);
      else panel('bank');
      return;
    }
    if(act==='plan'){
      if(game.phase==='offer'){
        if(game.decide(kind))end();
      }else if(game.construct(i,kind)){
        close();map.follow(board[i]);refresh();
      }
      return;
    }
    if(act==='card'&&game.decide(i)){
      const t=board[game.active.pos],effect=game.active;
      show(labels[t.kind][lang],receipt()+activity(effect)+button('end',text('結束回合','End turn'),true,true),true);
      return;
    }
    if(act==='accept'||act==='pass'){
      if(game.decide(act==='accept'))end();
      return;
    }
    if(act==='end'){end();return;}
    if(busy)return;
    switch(act){
      case 'dismiss':close();break;
      case 'new':close();start();break;
      case 'work':if(game.work())end();break;
      case 'free':
        if(game.release(num)){
          if(game.phase==='end')end();
          else{close();refresh();}
        }
        break;
      case 'clean':if(game.sweepJinx()){close();refresh();}break;
      case 'shop':if(game.shopItem(num)){refresh();panel('bag');}break;
      case 'taxi':close();play(i);break;
      case 'speed':speed=speed===1?3:1;panel('settings');break;
      case 'sound':toggleSound();panel('settings');break;
      case 'look':close();map.follow(board[i]);break;
      case 'results':results();break;
      case 'deposit':case 'withdraw':case 'buy':case 'sell':
        game.trade(act);refresh();panel(['buy','sell'].includes(act)?'stocks':'bank');break;
      default:panel(act,i);
    }
  };
  $('owners').onclick=()=>{map.owners=!map.owners;refresh();};
  $('ledger').onclick=$('status').onclick=()=>{if(!busy)panel('ledger');};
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
