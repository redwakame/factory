(() => {
  'use strict';
  const {colors,levels,prices,luckLevel,luckDiscount}=Paris;
  let {Game,board,euro,types,labels,districts,effectNames,effectText,jailIndex}=Paris;
  const destinations=[
    {
      route:['經典環線','Classic loop'],
      tip:['沿街買地，守住必經之路','Build on the main loop'],
      rules:Paris, city:['巴黎','Paris'], theme:['聖誕篇','Christmas'], name:['巴黎聖誕篇','Christmas in Paris'],
      scenery, badge:'tower', symbol:'tree', weather:['大雪','Snow'],
      guide:['戴紅貝雷帽、圍著紅領巾的黃金獵犬就是你！','You’re Goldie in the red beret and scarf!'],
      music:['巴黎的聖誕夜','Christmas in Paris'],
      musicInfo:['兩首原創配樂輪播，左岸搖擺與星街圓舞曲。','Two original tracks alternate, Left Bank Swing and Starlight Waltz.']
    },
    {
      route:['金字塔環線','Pyramid loop'],
      tip:['沿階梯環繞金字塔','Follow the terraced desert trail'],
      rules:Egypt, city:['埃及','Egypt'], theme:['金字塔篇','Pyramids'], name:['埃及金字塔篇','Pyramids of Egypt'],
      gallery:'Egyptian landmarks', scenery:egyptScenery, badge:'pyramids', symbol:'pyramids', weather:['沙塵暴','Sandstorm'],
      guide:['穿亞麻衫、戴藍金項圈的黃金獵犬就是你！','You’re Goldie in linen with a blue and gold collar!'],
      music:['星空下的市集','Bazaar Under the Stars'],
      musicInfo:['市集裡的手鼓與撥弦聲，接著是沙丘上輕快的六八拍舞曲。','A market tune for plucked strings and hand drums gives way to a lilting desert dance in 6/8.']
    },
    {
      route:['櫻花電車','Sakura line'],
      tip:['沿雙環鐵道走訪四座車站','Visit four stations on the twin loops'],
      rules:Japan, city:['日本','Japan'], theme:['櫻花篇','Sakura'], name:['日本櫻花篇','Cherry Blossoms in Japan'],
      gallery:'Japanese landmarks', scenery:japanScenery, badge:'fuji', symbol:'sakura', weather:['櫻吹雪','Petal flurry'],
      guide:['穿著靛藍櫻花和服的黃金獵犬就是你！','You’re Goldie in the indigo cherry blossom kimono!'],
      music:['花見小路與月下花筏','Hanami Lane & Moonlit Petals'],
      musicInfo:['跟著撥弦與小鼓逛市集，換首曲子，聽竹笛吹過月下的櫻花。','Follow the plucked strings and drum through the market, then listen for a flute under the moonlit blossoms.']
    }
  ];
  let destination=destinations[0],prepareId=0;
  const mascot=(id,portrait,mood,event)=>window.mascot(id,portrait,mood,destination.rules.chapter,event);
  const galleryTitle=()=>text(destination.city[0]+'地標圖鑑',destination.gallery);
  const $=id=>document.getElementById(id);
  const map=new ParisMap.MapView($('board'),i=>{if(canPlay())panel('tile',i);});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let game,lang=new URLSearchParams(location.search).get('lang')==='en'?1:0,speed=1,busy=false,ready=false;
  const text=(zh,en)=>lang?en:zh;
  const chapterTitle=()=>destination.name[lang];
  const gameTitle=()=>text('環遊世界・','World Tour · ')+chapterTitle();
  const difficulty=()=>game.easy?text('新手模式','Beginner'):text('困難模式','Hard');
  const canPlay=()=>ready&&!busy&&game&&game.turn===0&&game.phase==='roll'&&!$('popup').open;
  const set=(id,html)=>{$(id).innerHTML=html;};
  const say=(zh,en)=>{$('status').textContent=text(zh,en);};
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
  const audio=window.ParisAudio;
  let musicLevel=32,fxLevel=60,silenced=false;
  const muted=()=>silenced||(!musicLevel&&!fxLevel);
  const sound=key=>audio.effect(key);
  const volume=()=>audio.settings(silenced?0:musicLevel/100,silenced?0:fxLevel/100);
  document.addEventListener('click',e=>{
    if(e.target.closest('#entryLang,#entrySound,#chapters'))return;
    audio.unlock();
    if(e.target.closest('button')&&!busy)sound('click');
  },true);
  const menu=[['bag','道具','Items'],['home','地產','Lots'],['map','地圖','Map'],
    ['coin','帳本','Ledger'],['book','手冊','Guide']];
  const mood={chance:'laugh',fate:'shock',barrier:'smug',blocked:'shock',taxi:'happy',sweep:'angry',bail:'happy',
    keeper:'happy',upgrade:'laugh',transfer:'smug',receive:'shock',landmark:'happy',summon:'happy',summoned:'shock',
    swap:'happy',swapped:'smug',steal:'laugh',stolen:'angry',fizzle:'cry',
    shield:'smug',reverse:'laugh',gift:'happy',luck:'laugh',jinx:'cry',
    jail:'shock',rent:'smug',fee:'cry',build:'happy',buy:'happy',release:'happy',redlight:'shock'};
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const pause=ms=>wait(reduce.matches?Math.min(ms,160):ms/(game.turn?speed:1));
  const shortStatus=p=>{
    const badge=(kind,n)=>'<span class="badge '+kind+'" aria-label="'+labels[kind][lang]+' '+n+'">'+icon(kind)+n+'</span>';
    return (p.spirit?badge(p.spirit.kind,p.spirit.left):'')+(p.jail?badge('jail',1):'');
  };
  function refresh(){
    const g=game,p=g.players[0];
    document.documentElement.lang=text('zh-Hant','en');
    document.title=gameTitle();
    set('title',text('環遊世界','World Tour'));
    set('city',text(destination.name[0],destination.city[1]));
    set('lang',text('EN','中'));
    set('audio',icon(muted()?'mute':'sound'));
    set('round',text('第 '+g.round+' / '+g.limit+' 回合','Turn '+g.round+' / '+g.limit));
    for(const [id,zh,en] of [
      ['settings','設定','Settings'],['audio','切換靜音','Toggle mute'],['overview','全景地圖','Entire map'],
      ['board',destination.city[0]+'棋盤，點地圖按鈕查看各格',destination.city[1]+' board. Use Map to inspect spaces'],
      ['center','跟隨角色','Follow pawn'],['plus','放大','Zoom in'],['minus','縮小','Zoom out'],
      ['close','關閉','Close'],['lang','Switch to English','切換中文']
    ])$(id).setAttribute('aria-label',text(zh,en));
    set('players',g.players.map(q=>'<button data-id="'+q.id+'" class="player'+(q===g.active?' active':'')+
      (q.out?' out':'')+(q.spirit?' blessed '+q.spirit.kind:'')+'" '+(busy?'disabled':'')+
      ' aria-label="'+q.name[lang]+' '+euro(q.cash)+' '+(q.spirit?labels[q.spirit.kind][lang]+q.spirit.left:'')+(q.jail?labels.jail[lang]:'')+'">'+
      '<span class="portrait">'+mascot(q.id,true)+'</span><span class="who"><small style="background:'+colors[q.id]+'">'+
      (q.id?'CPU '+q.id:'1P')+'</small><span class="nickname">'+q.name[lang]+
      '</span><span class="homes">'+ownerBadge(q.id)+g.plots(q).length+'</span></span><span class="cash">'+
      (q.out?text('破產','Out'):euro(q.cash))+'</span><span class="badges">'+shortStatus(q)+'</span></button>').join(''));
    $('landmarks').hidden=busy||g.phase==='over';
    if(!$('landmarks').hidden)set('landmarks',landmarkButtons());
    $('landmarks').setAttribute('aria-label',text('地圖定位','Locate on map'));
    set('tools',menu.map(([key,zh,en])=>button(key,icon(key)+text(zh,en),!busy)).join(''));
    $('settings').disabled=$('lang').disabled=$('overview').disabled=busy;
    $('roll').disabled=busy||!ready;
    $('roll').classList.toggle('during',busy);
    set('roll',g.phase==='over'?text('看結果','Results'):busy?(g.dice.length?g.dice.map(die).join(''):text('移動中','Moving')):
      p.jail?icon('jail')+text('出獄','Jail'):die(5)+die(3)+text('擲骰','Roll'));
    $('ledger').disabled=$('status').disabled=busy;
    set('ledger',icon('music')+text('音樂','Audio'));
    $('ledger').hidden=$('owners').hidden=busy;
    if(busy)map.owners=false;
    $('owners').setAttribute('aria-pressed',String(map.owners));
    set('owners',map.owners?text('回棋盤','Board'):text('地權','Owners'));
    const status=p.jail?text('坐牢中','In jail'):luckLevel(p)?
      text('幸運度 ','Luck ')+luckLevel(p)+' · '+text('減免 ','−')+luckDiscount(p)+'%':
      p.spirit?labels[p.spirit.kind][lang]+' ×'+p.spirit.left:'';
    const opening=!busy&&g.round===1&&g.phase==='roll'&&!g.logs.length;
    // During playback, showEvents announces transfers once, in travel order.
    const last=g.logs[0];
    const waiting=busy&&(g.phase==='roll'||g.phase==='travel'||last?.id!==g.turn||last?.transfer);
    const message=map.owners?text('地牌金額是停留租金','Signs show rent'):opening?
      difficulty()+text(' · 擲骰出發',' · Roll to start'):status&&!busy&&g.phase!=='over'?status:
      waiting?g.active.name[lang]+text('的回合','’s turn'):g.notice[lang];
    set('status',message);
    $('weather').hidden=!g.snow&&!g.backwards&&!g.market.some(Boolean);
    set('weather',(g.snow?destination.weather[lang]+text(' · 步數減半 ×',' · Half speed ×')+g.snow+' ':'')+
      (g.backwards?text('↶ 逆時針 ','↶ Counterclockwise '):'')+
      g.market.map((m,i)=>m?districts[i][lang]+(m.rate>1?' +50%':' −50%'):'').filter(Boolean).join(' · '));
    map.game=g;map.draw();
    ParisMap.mini($('mini'),g);
  }
  function show(title,body,locked=false){
    $('headline').textContent=title;$('close').hidden=locked;set('content',body);
    if(!$('popup').open)$('popup').showModal();
    $('popup').scrollTop=0;
  }
  const close=()=>$('popup').close();
  const roads={barrier:['施工路障','Roadworks'],redlight:['前方紅燈','Red light']};
  function effectDescriptions(){return {
    luck:['過路費與停留費依序減免 50%、75%、100%。每回合 +'+euro(220)+'，市集打 75 折，免紅燈罰單與入獄。每級有 25%、35%、45% 機會獲得好骰、撿道具或免單。','Tolls and rent drop by 50%, 75%, then 100%. Gain '+euro(220)+' per turn, 25% off at markets and protection from tickets and jail. Luck gives a 25%, 35%, then 45% chance of a better roll, a found item or a free purchase.'],
    keeper:['買下腳下的空地或停回自己的地，都會免費升一級。未達三級，可再自費升一級。','Buy the lot you land on or revisit your own for a free upgrade. Below level 3, you may pay for one more.'],
    jinx:['每回合扣最多 '+euro(110)+'，過路費與停留費加 40%，市集加 25%。有 35% 機會遇到壞骰或掉道具，部分道具有 20% 機率失敗。可用掃帚解咒或指定轉移卡送走。','Lose up to '+euro(110)+' each turn. Rent and tolls rise 40%, market prices 25%. There’s a 35% chance of a worse roll or a lost item. Some items can misfire (20%). Use a broom or pass Jinx to a rival.'],
    jail:['出獄時可選擇停一回合、使用出獄券或付 '+euro(450)+' 保釋。','To leave jail, skip one turn, use a pass or post '+euro(450)+' bail.'],
    barrier:['提前停在這格，或用掃帚清除。','Stop here or use a broom to clear the road.'],
    redlight:['停等領 '+euro(100)+'。闖紅燈有 35% 機率入獄，否則罰 '+euro(260)+'。','Stop for '+euro(100)+'. Run the light and risk jail (35%) or a '+euro(260)+' fine (65%).'],
    mystery:['停在這格才翻牌，獲得 '+euro(360)+' 紅包或一件隨機道具。全場只有一張，沒人領就原地保留。','Land here to reveal '+euro(360)+' or one random item. This is the only card on the street. It stays here until claimed.']
  };}
  const itemHelp={
    summon:['選一位路上或對手身邊的神靈，立即換成你的夥伴。','Call a spirit from the road or a rival to replace your companion.'],
    swap:['挑一件自己的道具，跟對手換另一種。','Trade one of your items for a different item from a rival.'],
    steal:['指定一名對手，搶走一件你選的道具。','Pick a rival and snatch one item of your choice.'],
    transfer:['把倒楣鬼送給對手，換回對方的神靈。雙方保留剩餘回合，換回的神靈本回合就生效。對手沒有神靈時，只送出倒楣鬼。','Give Jinx to a rival and take their spirit, if any. Both keep their remaining turns. Your new spirit is active this turn.'],
    barrier:['放在腳下或前方 1～12 格。原地的人可正常出發，下一個走到這格的人會被攔停。','Place here or 1–12 spaces ahead. Everyone here can leave. The next arrival stops here.'],
    taxi:['指定兩顆骰子的總點數，直接出發。','Choose a total of 2–12 and move immediately.'],
    sweep:['優先趕走倒楣鬼，或掃掉前方 12 格內第一個路障。','Clear Jinx first, otherwise remove the first barrier within 12 spaces.'],
    shield:['自動抵銷一次過路費或停留費。','Automatically covers one toll or rent payment.'],
    bail:['入獄後可選擇用券，當回合照常行動。','Use at the jail gate to keep your turn.'],
    reverse:['改變自己的行進方向，直到再用一張。雙向都能領起點獎金，先擲骰走到或經過第 21 格。','Turn around and keep going that way until you play another card of this kind. Cross or land on #21 by rolling to qualify for the Start bonus in either direction.'],
    gift:['隨機開出兩件相同的道具。','Unwrap two copies of a random item.']
  };
  function banner(kind,heading){
    let desc=effectDescriptions()[kind][lang];
    if(kind==='redlight'){
      if(luckLevel(game.active))desc=text('停等領 '+euro(100)+'。女神護航，繼續走不會收罰單或入獄。','Stop for '+euro(100)+'. Lady Luck lets you continue without a ticket or jail.');
      if(game.active.spirit?.kind==='jinx')desc=text('停等領 '+euro(100)+'。闖紅燈有 65% 機率入獄，否則罰 '+euro(390)+'。','Stop for '+euro(100)+'. Running the light means jail (65%) or a '+euro(390)+' ticket (35%).');
    }
    return '<div class="event '+kind+'">'+card(icon(kind),heading)+para(desc)+'</div>';
  }
  function activity(p){
    let body=p.backwards?note(text('↶ 逆時針前進中，再用一張轉向卡就能轉回順時針。','↶ Moving counterclockwise. Use another Reverse card to go clockwise again.')):'';
    if(p.jail)body+=banner('jail',text('監獄','Jail'));
    if(!p.spirit)return body;
    const {kind,left}=p.spirit;
    const title=labels[kind][lang]+text(' · 剩 '+left+' 回合',left===1?' · 1 turn left':' · '+left+' turns left');
    if(kind!=='luck')return body+banner(kind,title);
    const level=luckLevel(p);
    const meter=[50,75,100].map((percent,i)=>'<span'+(level===i+1?' aria-current="step"':'')+'>'+
      (level===i+1?'✓ ':'')+'−'+percent+'%</span>').join('');
    return body+'<div class="event luck">'+card(icon(kind),title)+
      para(text('幸運度 '+level+'／3 · 過路費減免','Luck '+level+'/3 · Rent discount'))+
      '<div class="luck-meter">'+meter+'</div>'+
      para(text('每回合 +'+euro(220)+'，市集打 75 折，免罰單與入獄。全免時保留免租券。','Gain '+euro(220)+' each turn, 25% off at markets and protection from tickets and jail. Free rent saves your rent pass.'))+
      para(text('好骰、撿道具、市集免單各有 ','Better roll, free item or free shopping. Each has a ')+[25,35,45][level-1]+text('% 機會。','% chance.'))+'</div>';
  }
  function cardMood(event){
    if(event.choices.length>1)return event.choices.some(c=>c.effect==='risk')?'smug':'happy';
    const {effect,amount}=event.choices[0];
    if(effect==='cash')return amount<0?'cry':'laugh';
    if(['jinx','jail','snow','slump'].includes(effect))return 'shock';
    return ['gift','land','luck','boom'].includes(effect)?'laugh':'happy';
  }
  const sticker=(p,k,extra='',event=null)=>'<div class="sticker pose-'+k+'">'+mascot(p.id,false,event?cardMood(event):mood[k]||'happy',k)+
    '<div><b style="color:'+colors[p.id]+'">'+p.name[lang]+'</b> '+extra+
    '<p>'+((p.id===0&&event?.dog?.[lang])||parisQuip(p.id,k,lang,destination.rules.chapter))+'</p></div></div>';
  const art=(level,i)=>level===0?icon('home'):destination.scenery(['','cottage','house','hotel'][level],Math.floor(i/4)%6);
  const landmarkArt=t=>destination.scenery('landmark',t.district);
  const galleryLink=()=>destination.rules.landmarks?button('gallery',icon('landmark')+galleryTitle()):'';
  function gallery(){
    const cards=destination.rules.landmarks.map((name,d)=>{
      const lots=board.filter(t=>t.price&&t.district===d);
      const built=lots.filter(t=>game.estate[t.i].landmark);
      const mine=built.filter(t=>game.estate[t.i].owner===0);
      const focus=mine[0]||built[0]||lots.find(t=>game.estate[t.i].owner===0)||lots[0];
      return button('tile-'+focus.i,landmarkArt(focus)+
        '<span>'+districts[d][lang]+'</span><b>'+name[lang]+'</b>'+
        '<small>'+text('全區 '+built.length+' 座 · 我的 '+mine.length,'Built '+built.length+' · Mine '+mine.length)+'</small>');
    });
    return '<div class="atlas">'+cards.join('')+'</div>'+
      para(text('蓋好'+types.hotel.name[0]+'，再停回自己的地，就能免費蓋成當地的地標。對手經過收一次三級租金，停留收三倍。',
        'Return to your level 3 property to turn it into the local landmark for free. Rivals pay level 3 rent when passing or triple when landing.'))+
      note(text('點一座地標，查看該區的地產與租金。','Tap a landmark to inspect a lot and its rent in that district.'))+
      button('map',text('回到地圖','Back to map'));
  }
  const marker=i=>game.walkers.get(i)||(game.pickup?.i===i?'mystery':null);
  function landmarkButtons(){
    const stops=board.filter(t=>t.kind==='chance'||t.kind==='fate').map(t=>[t.i,t.kind]);
    stops.push(...game.walkers);
    if(game.pickup)stops.push([game.pickup.i,'mystery']);
    return stops.map(([i,k])=>
      '<button class="locate '+k+'" data-go="look-'+i+'" aria-label="'+text('定位第 '+(i+1)+' 格','Find space '+(i+1))+' · '+labels[k][lang]+'">'+
      '<span>'+icon(k)+'#'+(i+1)+'</span>'+labels[k][lang]+'</button>').join('');
  }
  function street(i){
    const t=board[i],k=marker(i);
    return '#'+(i+1)+' '+(k?labels[k][lang]+' · ':'')+t.label[lang];
  }
  const place=i=>{
    const e=game.estate[i];
    const mark=marker(i)||(['chance','fate'].includes(board[i].kind)?board[i].kind:null);
    return (mark?'<span class="route-icon">'+icon(mark)+'</span>':'')+(e.owner>=0?ownerBadge(e.owner)+' ':'')+street(i);
  };
  function bonusStatus(p){
    const amount=euro(destination.rules.lapBonus);
    return p.lapReady?text('已通過第 21 格，走回起點領 '+amount,'Checkpoint reached. Return to Start for '+amount):
      text('先擲骰走到或經過第 21 格，再走回起點領 '+amount+'。順逆向皆可。','Roll to or past #21, then return to Start for '+amount+' in either direction.');
  }
  function routeGuide(){
    const {chapter,stations}=destination.rules;
    if(chapter==='egypt')return text('沿金字塔階梯逐格前進。順走或逆走，都會經過開羅、吉薩、路克索和亞斯文。',
      'Follow the terraced loop one space at a time. Both directions take you through Cairo, Giza, Luxor and Aswan.');
    if(stations.length){
      const list=stations.map(i=>'#'+(i+1)).join(' · ');
      return text('電車站 '+list+'。沿鐵道逐格前進，剛好停在車站時，照常買地、升級或付租。',
        'Stations at '+list+'. Follow the tracks one space at a time. Land on a station to buy, upgrade or pay rent as usual.');
    }
    return text('巴黎只有一條環線。把地標蓋在對手必經的路上，路過也能收費。','Paris has a single loop. Build landmarks where rivals have to pass to collect tolls.');
  }
  function rules(){
    const deckNumber=k=>board.findIndex(t=>t.kind===k)+1;
    return card(mascot(0,true,'happy'),destination.guide[lang])+note(routeGuide())+
      para(text('四人都從出發廣場帶著 '+euro(8000)+' 出發，固定擲雙骰。順逆向都一樣，先擲骰經過或停在第 21 格，再經過或停在起點領 '+euro(destination.rules.lapBonus)+'。每次領完都要再走到第 21 格。36 回合後比現金加地產原值，同額比現金。你破產或只剩一人就提早結算。',
       'All four players begin on Start with '+euro(8000)+' and roll two dice. In either direction, roll to or past #21, then pass or land on Start for '+euro(destination.rules.lapBonus)+'. Visit #21 again to qualify each time. After 36 rounds compare cash plus property value. Cash breaks ties. Your bankruptcy or the last player standing ends play early.'))+
      para(text('先買空地，每次停回來都能升級。'+levels.slice(1).map(k=>types[k].name[0]).join('、')+'，一級一級蓋。土地守護神在身邊時，買地就送'+types.house.name[0]+'。',
        'Buy land, then return to build one level at a time. '+levels.slice(1).map(k=>types[k].name[1]).join(' → ')+'. The Hearthkeeper gives you level 1 when you buy.'))+
      para(text('現金不夠時，自己選一處房產抵帳。降一級可保留土地，退回該級造價的一半，金冠也會消失。整筆出售可拿回地價和現有建築總價的一半。一次確認一筆，夠付就結帳，餘款留給你。現金和地產都用完還付不清才會破產。',
        'Short on cash? Pick a property. Remove one level to keep the lot and get half that level’s cost back. This also removes any crown. Selling returns half the value of the land and remaining buildings. Confirm one action at a time. Once you can pay, you keep the change. You’re out only if you still owe money after selling your last lot.'))+
      para(text('三級建築下次再停回來，就會免費變成金冠地標。對手經過收三級租金，停留只收三級租金的 3 倍。其他地產只收停留租金。',
       'Land on your level 3 property again to make it a crowned landmark for free. Rivals passing it pay the level 3 rent. Landing there costs triple instead. Other lots only charge for landing.'))+
      para(text('機會在第 '+deckNumber('chance')+' 格，命運在第 '+deckNumber('fate')+' 格。點棋盤上的定位鈕就能找到。停在神靈腳下，牠會取代你原本的神靈，跟著你接下來的三回合。路過不觸發。',
       'Find Chance on #'+deckNumber('chance')+' and Fate on #'+deckNumber('fate')+'. Tap a map pin to locate a space. Land on a spirit to take it along for your next three turns, replacing any current companion. Passing by has no effect.'))+
      para(text('每局神靈隨機出現，路上和已附身的合計最多兩位。每兩輪換位，放路障就能留住牠，先停到的人先接走。',
       'Spirits start in random spots. At most two are in play, including companions. Street spirits move every two rounds. A roadblock holds one in place for whoever lands there first.'))+
      para(text('四人走完算一輪。路上只有一張驚喜卡，停在那格才翻牌，紅包 '+euro(360)+' 或隨機道具一件。沒人領就留在原地，有人領走才在下一輪補一張。',
       'One round is a turn for each active player. Land on the mystery card for '+euro(360)+' or a random item. It stays put until claimed. A new card appears next round only if someone took it.'))+
      '<details><summary>'+text('查看三位神靈的效果','Reveal all three spirits')+'</summary>'+
      banner('keeper',labels.keeper[lang])+banner('luck',labels.luck[lang])+banner('jinx',labels.jinx[lang])+'</details>'+
      para(text('選新手開局時，你的每種一般道具多一件，另有 3 張請神卡。路上的神靈跟你 3 回合，從對手請來的保留剩餘回合，都從當回合算起。原本的神靈會離開。切換難度不補發。',
        'Start on Beginner for one extra of each regular item and three Spirit Calls. Call a street spirit for three turns or take a rival’s spirit for its remaining turns, counting this turn. Your old companion leaves. Switching modes won’t deal more items.'))+
      para(text('紅底金框是你的地，藍貓、綠狐、紫熊是對手。按地權看租金，點頭像查狀態，拖曳地圖探索，按 ◎ 回到角色。',
       'Your lots are red with gold trim. Blue, green and purple belong to the cat, fox and panda. Tap Owners for rent, portraits for status. Drag the map and tap ◎ to recenter.'))+
      para(text('擲骰前能連用多件道具，同一種也可以。想蓋房可用遙控雙骰，或在自己土地放路障。路障擋下第一個經過的人。機會二選一，命運直接揭曉。',
       'Before rolling, you can use multiple items, including several of the same kind. Target your lot with precision dice or block it to stop the first visitor. Chance gives you a choice. Fate reveals a surprise.'))+
      para(text('轉向卡只改變自己的方向。本回合起持續逆時針走，再用一張才轉回順時針。起點附近折返不能重複領獎。押送入獄不算經過。',
       'A Reverse card changes your direction alone. You keep moving counterclockwise until you play another one. Turning back near Start doesn’t earn a second bonus. Jail transfers don’t count.'))+
      para(text('紅燈和施工路障每兩輪換位，每次移動只處理第一個。玩家路障另算。被捕才入獄，正常走到監獄是探監。',
       'Traffic lights and roadworks move every two rounds. Only the first on your path triggers. Player blocks still apply. Landing on jail is just a visit.'))+
      note(text('本局不存檔，關閉或重整就會重開。','No saves. Leaving or reloading starts a new game.'))+
      actions(button('log',text('紀錄','Turn log')),button('dismiss',text('回棋盤','Back'),true,true));
  }
  const lobbyURL='https://play.muse-ai.cv/';
  const postURL=body=>'https://x.com/intent/post?text='+encodeURIComponent(body);
  function scorePanel(){
    return '<section class="score-share" aria-label="'+text('分享本局成績','Share your result')+'">'+
      '<div class="score-actions">'+
        button('shareScore',text('分享成績','Share score'),true,true)+
        button('copyScore',text('複製成績','Copy score'))+
        '<a id="postScore" target="_blank" rel="noopener noreferrer">'+text('分享到 X','Post on X')+'</a>'+
      '</div>'+
      '<p id="shareStatus" role="status"></p>'+
      '<details id="scorePreview"><summary>'+text('預覽分享文字','Preview message')+'</summary>'+
        '<textarea id="scoreText" rows="6" readonly aria-label="'+text('本局分享文字','Score message')+'"></textarea>'+
      '</details></section>';
  }
  function creatorPanel(){
    return '<section class="creator">'+
      '<strong>'+text('阿斌的 AI 實驗工廠','A-Bin’s AI Experiment Factory')+'</strong>'+
      para(text('我是阿斌，在 X 分享新遊戲和開發花絮。這局哪裡最好玩？哪裡想改？',
        'I’m A-Bin. I share new games and behind-the-scenes updates on X. What was fun? What would you change?'))+
      '<a id="followAbin" href="https://x.com/adarobot666" target="_blank" rel="noopener noreferrer">'+text('在 X 追蹤 @adarobot666','Follow @adarobot666 on X')+'</a>'+
      '<a id="feedback" target="_blank" rel="noopener noreferrer">'+text('在 X 給阿斌建議','Send feedback on X')+'</a>'+
    '</section>';
  }
  function prepareScore(placement){
    const me=game.players[0],worth=euro(game.worth(me)),count=game.plots(me).length;
    const url=new URL('https://redwakame.github.io/factory/paris/');
    if(destination!==destinations[0])url.searchParams.set('map',destination.rules.chapter);
    if(lang)url.searchParams.set('lang','en');
    const message=[
      '🎲 '+gameTitle(),
      text('第 '+game.round+' 回合','Round '+game.round)+' · '+placement,
      text('總資產 '+worth+' · '+count+' 處房產','Net worth '+worth+' · '+count+(count===1?' lot':' lots')),
      text('換你挑戰'+destination.city[0]+'首富！','Can you take the crown in '+destination.city[1]+'?'),
      url.href,
      text('更多遊戲 ','More games ')+lobbyURL,
      text('追蹤 @adarobot666 看新作','Follow @adarobot666 for new games')
    ].join('\n');
    $('scoreText').value=message;
    $('postScore').href=postURL(message);
    $('feedback').href=postURL(text('@adarobot666 我玩了《'+gameTitle()+'》，我最想改進的是…',
      '@adarobot666 I played '+gameTitle()+'. One thing I’d change is…'));
  }
  async function shareScore(native){
    const field=$('scoreText'),status=$('shareStatus'),preview=$('scorePreview');
    status.textContent='';
    if(native&&navigator.share){
      try{
        await navigator.share({text:field.value});
        status.textContent=text('已分享成績','Score shared');
        return;
      }catch(error){
        if(error.name==='AbortError')return;
      }
    }
    try{
      await navigator.clipboard.writeText(field.value);
      status.textContent=text('已複製成績和遊戲連結','Score and links copied');
    }catch{
      if(!field.isConnected)return;
      preview.open=true;
      status.textContent=text('請長按或選取下方文字，手動複製。','Select the message below and copy it manually.');
      field.focus();field.select();
      field.setSelectionRange(0,field.value.length);
    }
  }
  // The finish photo follows the actual ranking. A tie gets the same place.
  function podium(sorted){
    let rank=1;
    const places=sorted.map((p,i)=>{
      const ahead=sorted[i-1];
      if(i&&(p.out||game.worth(p)!==game.worth(ahead)||p.cash!==ahead.cash))rank=i+1;
      return {p,rank};
    });
    return '<div class="podium" aria-hidden="true">'+[2,0,1,3].map(i=>{
      const {p,rank}=places[i];
      return '<span class="place rank-'+rank+'">'+mascot(p.id,false,p.out?'cry':['laugh','happy','smug','shock'][rank-1])+
        '<b style="background:'+colors[p.id]+'">'+(p.out?'×':rank)+'</b></span>';
    }).join('')+'</div>';
  }
  function results(){
    const g=game,sorted=g.ranking(),me=g.players[0];
    const same=p=>!p.out&&g.worth(p)===g.worth(me)&&p.cash===me.cash;
    const rank=sorted.findIndex(same)+1;
    const tied=sorted.filter(same).length>1;
    const placement=me.out?text('破產退場','Bankrupt'):
      text((tied?'並列':'')+'第 '+rank+' 名',(tied?'Tied for ':'')+'#'+rank);
    const winner=!me.out&&rank===1;
    const headline=winner?(tied?text('並列第一！','Joint winners!'):text(destination.city[0]+'首富！','Champion of '+destination.city[1]+'!')):placement;
    show(text('第 '+g.round+' 回合 · 結算','Round '+g.round+' · Final scores'),
      '<div class="score-heading">'+mascot(me.id,true,winner?'laugh':'cry')+
        '<strong>'+headline+'</strong><span>'+text('總資產','Net worth')+' '+euro(g.worth(me))+'</span></div>'+
      podium(sorted)+scorePanel()+
      '<div class="standings">'+sorted.map(p=>'<div class="row">'+mascot(p.id,true)+'<div>'+p.name[lang]+' · '+(p.out?text('破產','Out'):
        text(g.plots(p).length+' 處房產',g.plots(p).length===1?'1 lot':g.plots(p).length+' lots'))+'</div><strong>'+euro(g.worth(p))+'</strong></div>').join('')+
      para(text('總資產含現金與房產原值。','Net worth includes cash and property value.'))+'</div>'+
      actions(button('log',text('本局紀錄','Turn log')),button('new',text('再玩一局','New game'),true,true))+
      creatorPanel());
    prepareScore(placement);
  }
  function lastRents(){
    return game.logs.filter(e=>e.round===game.round-1&&e.id===0&&e.category==='rent'&&e.delta>0);
  }
  function rentSummary(rents){
    const total=euro(rents.reduce((sum,e)=>sum+e.delta,0));
    const n=rents.length;
    return ['上輪收租合計 · '+n+' 筆 +'+total,'Last round’s rent · '+n+(n===1?' payment':' payments')+' +'+total];
  }
  function recordList(logs){
    return '<div class="list">'+logs.map(e=>'<div class="row"><div><small>#'+e.round+' · '+
      game.players[e.id].name[lang]+'</small><br><span class="'+(e.delta>0?'plus':e.delta<0?'debit':'')+'">'+
      e.text[lang]+'</span></div></div>').join('')+'</div>';
  }
  function tiles(items){
    return '<div class="list">'+items.map(t=>{
      const e=game.estate[t.i];
      return button('tile-'+t.i,'<span>'+place(t.i)+(e.landmark&&t.landmark?'<br>'+t.landmark[lang]:'')+'</span><span>'+(e.owner>=0?(e.landmark?'★':'Lv.'+e.level)+' · '+euro(game.rent(t.i)):t.price?euro(t.price):'')+'</span>');
    }).join('')+'</div>';
  }
  function marketInfo(d){
    const m=game.market[d];
    return m?note(districts[d][lang]+text('租金',' rent ')+(m.rate>1?'+50%':'−50%')+
       text(' · 至第 '+(m.until-1)+' 回合',' · through round '+(m.until-1))):'';
  }
  function jinxWarning(key){
    const chance=game.misfireChance(key)*100;
    if(!chance)return '';
    return '<strong class="debit">'+text(' 倒楣鬼附身，有 '+chance+'% 機率失敗。失敗不扣道具，下回合可再用。',
      ' Jinx gives this a '+chance+'% chance to fail. If it fails, keep the item and try again next turn.')+'</strong>';
  }
  function itemList(store){
    const p=game.players[0];
    const items=Object.keys(prices);
    if(!store&&game.easy)items.unshift('summon');
    return items.map(k=>{
      const cost=store?game.shopPrice(k):0,passive=['shield','bail'].includes(k);
      const valid=game.canUse(k)&&(k!=='sweep'||p.spirit?.kind==='jinx'||game.obstacles().length)
        &&(k!=='transfer'||p.spirit?.kind==='jinx')
        &&(!['swap','steal'].includes(k)||game.players.some(q=>game.trades(k,q.id).length));
      const key=store?'shop-'+k:'use-'+k;
      return '<div class="row">'+icon(k)+'<div><b>'+effectNames[k][lang]+' × '+p[k]+'</b><br>'+
        itemHelp[k][lang]+(k==='gift'&&game.easy?text(' 有 10% 機會開出 2 張請神卡。',' A 10% chance of two Spirit Calls.'):'')+
        (k==='summon'&&p.summon&&!p.jail&&!valid?
          '<strong>'+text(' 目前沒有可請的神靈。',' No spirits available right now.')+'</strong>':'')+
        (!store&&game.misfires.has(k)?
          '<strong class="debit">'+text(' 倒楣鬼剛才攪局，這回合不能再用。道具已保留。',' Jinx blocked this item for the rest of your turn. You kept it.')+'</strong>':
          !store&&p[k]?jinxWarning(k):'')+
        '</div>'+(store?button(key,cost?euro(cost):text('免費','Free'),p.cash>=cost):passive?'':button(key,text('使用','Use'),valid))+'</div>';
    }).join('');
  }
  function panel(type,i){
    const g=game,p=g.players[0];
    switch(type){
      case 'settings':case 'audio':{
        const slider=(name,label,n)=>'<label class="volume"><b>'+label+'</b><output>'+n+'%</output>'+
          '<input type="range" min="0" max="100" name="'+name+'" value="'+n+'"></label>';
        return show(text('音樂與設定','Audio & settings'),
          actions(button('difficulty',difficulty()+(game.easy?text(' · 切換為困難',' · Switch to Hard'):text(' · 切換為新手',' · Switch to Beginner'))))+
          card(icon('music'),destination.music[lang])+
          para(destination.musicInfo[lang])+
          slider('music',text('背景音樂','Music'),musicLevel)+slider('fx',text('事件音效','Effects'),fxLevel)+
          actions(button('sound',muted()?text('取消靜音','Unmute'):text('全部靜音','Mute all')),
            button('speed',text('電腦速度 ','CPU speed ')+speed+'×'))+
          actions(button('restart',text('重選地圖','Change map')),button('dismiss',text('回棋盤','Back'),true,true)));
      }
      case 'restart':return show(text('回到選關畫面？','Back to map selection?'),
        para(text('目前這局將結束，無法復原。','This game will be lost.'))+
        actions(button('dismiss',text('取消','Cancel')),button('new',text('確定重選','Change map'),true,true)));
      case 'bag':return show(text('道具箱','Inventory'),
        note(p.jail?text('先按「出獄」決定如何離開監獄。','Tap Jail first to choose how to leave.'):
          text('擲骰前可以連用多件道具。遙控雙骰會直接出發，留到最後用。','Use multiple items before rolling. Save precision dice for last, as they move you immediately.'))+
        itemList(false)+button('dismiss',text('回棋盤','Back')));
      case 'book':return show(text('玩法手冊','How to play'),rules());
      case 'rents':{
        const rents=lastRents();
        return show(text('上輪收租明細','Last round’s rent'),note(rentSummary(rents)[lang])+
          recordList(rents.reverse())+actions(button('coin',text('我的帳本','My ledger')),button('log',text('全體紀錄','Full log'))));
      }
      case 'coin':{
        const n=p.totals,rents=lastRents();
        return show(text('我的帳本','My ledger'),activity(p)+
          card(icon('coin'),text('總資產 ','Net worth ')+euro(g.worth(p)))+
          note(text('起點獎金 ','Start bonuses ')+euro(n.lap)+'<br>'+bonusStatus(p)+'<br>'+text('收租 ','Rent earned ')+euro(n.rent)+text(' · 付租 ',' · Paid ')+euro(n.fees))+
          (rents.length?button('rents',text('上輪收租明細','Last round’s rent')):'')+
          recordList(g.logs.filter(e=>e.id===0||e.target===0))+button('log',text('全體紀錄','Full log')));
      }
      case 'log':return show(text('本局紀錄','Turn log'),recordList(g.logs)+
        button(g.phase==='over'?'results':'coin',g.phase==='over'?text('看結果','Results'):text('我的帳本','My ledger')));
      case 'home':case 'player':{
        const q=type==='home'?p:g.players[i],owned=g.plots(q);
        return show(q.name[lang]+text('的地產',' · Properties'),
          card(mascot(q.id,true,q.jail?'cry':q.spirit?.kind==='luck'?'happy':''),ownerBadge(q.id)+text('總資產 ','Net worth ')+euro(g.worth(q)))+
          activity(q)+para(text('持有 ','Owned ')+owned.length+text(' 塊 · 收租 ',' lots · Rent ')+euro(q.totals.rent))+
          (owned.length?tiles(owned):note(text('尚未購地。','No properties yet.')))+
          para(levels.map(k=>types[k].name[lang]).join(' → ')+text(' → 免費地標。停回自己的地可升級，帶著守護神買地還送'+types.house.name[0]+'。',' → Free landmark. Return to build. The Hearthkeeper adds a free first level when you buy.'))+
          galleryLink()+button('look-'+q.pos,text('查看角色位置','Find player')));
      }
      case 'gallery':return show(galleryTitle(),gallery());
      case 'map':
        show(destination.city[lang]+text('全圖 · 40 格',' · 40 spaces'),
          '<div class="map-links">'+landmarkButtons()+'</div><canvas id="fullMap"></canvas><div class="legend">'+g.players.map(q=>ownerBadge(q.id)+g.plots(q).length).join('')+'</div>'+
          note(routeGuide())+galleryLink()+districts.map((_,d)=>marketInfo(d)).join('')+
          para(text('方塊是地產，圓點是棋子。點地名查看位置與租金。','Squares mark property, dots mark players. Pick a location to inspect it.'))+
          tiles(board));
        return ParisMap.mini($('fullMap'),g,true);
      case 'tile':{
        const t=board[i],e=g.estate[i],road=g.road.get(i),block=g.blocks.get(i);
        let body=block!=null?card(icon('barrier'),g.players[block].name[lang]+text('設的路障','’s roadblock')):'';
        if(destination.rules.stations.includes(i))body+=note(routeGuide());
        const visitor=g.walkers.get(i);
        if(visitor)body+=banner(visitor,labels[visitor][lang])+note(text('停在這格就附身三回合，路過不觸發。','Land here to gain this spirit for three turns. Passing by has no effect.'));
        if(g.pickup?.i===i)body+=banner('mystery',labels.mystery[lang]);
        if(road)body+=banner(road,roads[road][lang]);
        if(t.price){
          const badge=e.landmark&&t.landmark?landmarkArt(t):art(e.level,i);
          const title=e.landmark?(t.landmark?'★ '+t.landmark[lang]:text('★ 地標飯店','★ Landmark hotel')):types[e.kind].name[lang];
          body+=card(badge,(e.owner<0?text('待售 · ','For sale · '):ownerBadge(e.owner))+title)+
            marketInfo(t.district)+para(text('總價 ','Property value ')+euro(g.value(i))+
            text(' · 租金 ',' · Rent ')+euro(g.rent(i)))+
            levels.map((k,n)=>'<div class="row">'+art(n,i)+'<div>'+types[k].name[lang]+' · '+euro(n?types[k].cost:t.price)+
              '<br>'+text('租金 ','Rent ')+euro(g.rent(i,n))+'</div>'+(e.owner>=0&&n===e.level?'✓':'')+'</div>').join('');
          if(t.landmark&&!e.landmark)body+='<div class="row site">'+landmarkArt(t)+'<div><b>'+t.landmark[lang]+'</b><br>'+
            text('蓋好'+types.hotel.name[0]+'再停回來，免費升級。','Free on your next visit after reaching level 3.')+'</div></div>';
          if(t.landmark)body+=galleryLink();
          if(e.landmark)body+=card(icon('landmark'),text('經過 ','Pass ')+euro(g.rent(i,3))+text(' · 停留 ',' · Stay ')+euro(g.rent(i)));
          else if(e.level===3&&!t.landmark)body+=note(text('地主再次停在這裡就會免費升為地標。','The owner’s next stay turns this into a landmark for free.'));
          const guest=g.landingGuest(i,p);
          if(e.owner<0&&guest.spirit?.kind==='keeper'&&!visitor)body+=banner('keeper',labels.keeper[lang]);
          if(e.owner===0&&e.level<3)body+=guest.spirit?.kind==='keeper'?
            note(text('停留時免費升一級。','Land here for one free upgrade.')):
            note(text('下次停在這格即可升級，最高三級。','Upgrade on your next visit, up to level 3.'));
          if(e.owner>0&&(p.spirit||guest.spirit||p.shield)){
            const stay=g.fee(i,false,guest),pass=g.fee(i,true,p);
            const price=cost=>p.shield&&cost?text('免租券抵用 ','Rent pass covers ')+euro(cost):euro(cost);
            const discount=luckLevel(guest)?text('減免 ','Discount ')+luckDiscount(guest)+'% · ':
              guest.spirit?.kind==='jinx'?text('倒楣鬼加收 40% · ','Jinx +40% · '):'';
            body+=note((e.landmark?text('經過 ','Pass ')+price(pass)+'<br>':'')+
              text('停留 ','Stay ')+discount+price(stay));
          }
        }
        else body+=card(icon(t.kind==='shop'?'bag':t.kind==='start'?destination.symbol:t.kind),{
          shop:text('可買一件道具','Buy one item'),start:bonusStatus(p),
          chance:text('選其中一個機會','Choose one of two offers'),fate:text('直接揭曉命運','Fate decides'),
          jail:text('走到這格只算探監','Landing here is just a visit')
        }[t.kind]);
        const distance=g.ahead(40).indexOf(i)+1;
        return show(street(i),body+para(i===p.pos?text('你在這裡','You are here'):text('前方 '+distance+' 格',distance+' spaces ahead'))+
          actions(button('map',text('全圖','Map')),button('look-'+i,text('查看位置','Locate'))));
      }
    }
  }
  function tradePanel(key,id,give){
    const g=game,swap=key==='swap',title=effectNames[key][lang];
    if(id==null){
      const choices=g.players.filter(q=>q!==g.active&&!q.out).map(q=>
        button('rival-'+key+'-'+q.id,mascot(q.id,true)+q.name[lang],g.trades(key,q.id).length>0));
      return show(title,card(icon(key),text('選擇對手','Choose a rival'))+para(itemHelp[key][lang]+jinxWarning(key))+
        '<div class="options recipients">'+choices.join('')+'</div>'+button('bag',text('返回道具箱','Back to items')));
    }
    const giving=swap&&!give,q=g.players[id],owner=giving?g.active:q;
    const options=g.trades(key,id,give).map(k=>button(giving?'give-'+id+'-'+k:
      'take-'+id+'-'+(give||'none')+'-'+k,icon(k)+effectNames[k][lang]+' × '+owner[k])).join('');
    return show(title,card(mascot(q.id,true),q.name[lang])+
      (give?note(text('你付出 ','Give ')+effectNames[give][lang]):'')+
      para(giving?text('你想拿什麼交換？','What will you give?'):text('點選要拿走的道具，立即使用卡片。','Tap an item to take it and use your card.'))+
      jinxWarning(key)+'<div class="options recipients">'+options+'</div>'+
      button(give?'rival-swap-'+id:'use-'+key,text('上一步','Back')));
  }
  function summonPanel(){
    const current=game.active.spirit;
    const choices=game.summonTargets().map(({kind,space,owner,left})=>{
      const from=owner==null?text('路上第 '+(space+1)+' 格','Space '+(space+1)):
        text(game.players[owner].name[0]+'身邊','With '+game.players[owner].name[1]);
      const duration=text('含本回合共 '+left+' 回合',left===1?'This turn only':left+' turns including this one');
      const effect={
        luck:text('本回合租金減免 ','Rent discount this turn: ')+luckDiscount({spirit:{kind,left}})+'%',
        keeper:text('買地或停回自己的地，免費升一級','One free level when you buy or revisit a lot'),
        jinx:text('租金多付 40%，可搭配指定轉移卡','Pay 40% more rent. You can pass Jinx to a rival.')
      }[kind];
      return button('summon-'+kind,icon(kind)+'<span><b>'+labels[kind][lang]+'</b><br>'+from+' · '+duration+'<br>'+effect+'</span>');
    });
    return show(text('想請哪位神靈？','Who will join you?'),
      note(text('選一位，消耗 1 張請神卡。','Choose one spirit to spend one Spirit Call.')+
        (current?text(' 目前的'+labels[current.kind][0]+'會離開。',' Your current companion, '+labels[current.kind][1]+', will leave.') : ''))+
      '<div class="options recipients summons">'+choices.join('')+'</div>'+
      button('bag',text('返回道具箱','Back to items')));
  }
  function selectItem(key){
    const g=game;
    if(key==='transfer')return show(text('把倒楣鬼送給誰？','Who gets Jinx?'),
      card(icon('transfer'),text('剩 '+g.active.spirit.left+' 回合',g.active.spirit.left+' turns remaining'))+para(itemHelp.transfer[lang])+
      '<div class="options recipients">'+g.players.filter(q=>q!==g.active&&!q.out).map(q=>
        button('apply-transfer-'+q.id,mascot(q.id,true)+q.name[lang]+(q.spirit?text(' · 換回',' · Get ')+labels[q.spirit.kind][lang]+' × '+q.spirit.left:text(' · 無神靈',' · No spirit')))).join('')+'</div>'+
      button('bag',text('返回道具箱','Back to items')));
    const taxi=key==='taxi',targets=g.targets(),ahead=g.ahead(12);
    const options=Array.from({length:taxi?11:13},(_,j)=>{
      const n=taxi?j+2:j;
      const i=n===0?g.active.pos:ahead[n-1];
      const target=taxi?g.route(n).at(-1):i;
      const sign=g.blocks.has(target)?'barrier':g.road.get(target);
      const mark=sign?icon(sign):'';
      return button((taxi?'taxi-':'apply-barrier-')+(taxi?n:i),'<b>'+(n||text('腳下','Here'))+'</b><span>'+place(target)+'</span>'+mark,taxi||targets.includes(i));
    }).join('');
    show(effectNames[key][lang],para(itemHelp[key][lang])+
      (g.backwards?note(text('↶ 依逆時針方向選格','↶ Choose a space counterclockwise')):'')+(taxi&&g.snow?note(destination.weather[lang]+text('中，步數減半後無條件進位。',' · Move half the total, rounded up.')):'')+
      '<div class="list choices">'+options+'</div>'+button('bag',text('返回道具箱','Back to items')));
  }
  function jail(){
    const p=game.active;
    show(text('監獄門口','Jail gate'),sticker(p,'jail')+banner('jail',text('怎麼離開監獄？','How will you get out?'))+
      para(text('繳錢或用券後，這一回合仍能擲骰。','Post bail or use a pass to play this turn.'))+
      button('free-ticket',text('使用出獄券','Use a pass'),p.bail>0)+
      button('free-bail',text('繳保釋金 '+euro(450),'Pay '+euro(450)+' bail'),p.cash>=450)+
      button('free-wait',text('坐牢，跳過這回合','Serve time and skip this turn')));
  }
  // This small rail diagram and the playable board use the same coordinates.
  function routeBadge(){
    const {board:spaces,stations}=destination.rules;
    const point=i=>spaces[i].x+','+spaces[i].y*.63;
    const w=Math.max(...spaces.map(t=>t.x));
    const marks=[0,...stations];
    return '<svg viewBox="-2 -11 '+(w+4)+' 22" aria-hidden="true">'+
      '<polygon points="'+spaces.map(t=>point(t.i)).join(' ')+'" fill="#273458" stroke="#fff5d9" stroke-linejoin="round" stroke-width="1.1"/>'+
      marks.map(i=>'<circle cx="'+spaces[i].x+'" cy="'+(spaces[i].y*.63)+'" r="1.2" fill="'+(i===0?'#52efb8':'#ff7996')+'" stroke="#1c2041" stroke-width=".4"/>').join('')+
      '</svg><span><b>'+destination.route[lang]+'</b> '+destination.tip[lang]+'</span>';
  }
  let finishRoad,turnMark=0;
  function roadPrompt(){
    const r=game.roadEvent;
    const descriptions={stop:text('停在這一格','Stop here'),rush:text('闖紅燈繼續走','Run the light'),sweep:text('使用掃帚','Use a broom')};
    sound(r.kind);map.follow(board[r.i]);
    show(text('路上插曲','On the road'),banner(r.kind,roads[r.kind][lang])+para(place(r.i))+
      '<div class="options">'+game.roadChoices().map(k=>button('road-'+k,descriptions[k])).join('')+'</div>',true);
    return new Promise(resolve=>{finishRoad=resolve;});
  }
  function receipt(){
    const data=game.logs.slice(0,game.logs.length-turnMark).filter(e=>e.id===0).reverse();
    return data.length?note(data.map(e=>(e.prize?labels.mystery[lang]+' · ':'')+e.text[lang]).join('<br>')):'';
  }
  let chooseAsset;
  function debtPanel(selection=null){
    const g=game,p=g.active,{amount,reason,last}=g.debt;
    const gap=amount-p.cash,options=g.debtOptions();
    const balance='<div class="bill"><strong>'+reason[lang]+'</strong>'+
      '<div>'+text('應付','Bill')+'<b>'+euro(amount)+'</b></div>'+
      '<div>'+text('現金','Cash')+'<b>'+euro(p.cash)+'</b></div>'+
      '<div>'+text('還差','Short by')+'<b>'+euro(gap)+'</b></div></div>';
    const lotTitle=i=>{
      const e=g.estate[i],t=board[i];
      const image=e.landmark&&t.landmark?landmarkArt(t):art(e.level,i);
      return '<div class="lot-heading">'+image+'<div><b>#'+(i+1)+' '+t.label[lang]+'</b><br>'+
        (e.landmark?text('金冠地標','Crowned landmark'):types[e.kind].name[lang])+
        ' · '+text('租金 ','Rent ')+euro(g.rent(i))+'</div></div>';
    };
    if(!selection){
      const lots=g.plots(p).map(({i})=>{
        const picks=options.filter(o=>o.i===i).map(o=>{
          const label=o.kind==='sell'?text('出售','Sell lot'):text('降一級','Downgrade');
          return button('pledge-'+i+'-'+o.kind,label+'<b>+'+euro(o.amount)+'</b>');
        });
        return '<div class="asset">'+lotTitle(i)+actions(...picks)+'</div>';
      });
      show(text('現金不足','Short on cash'),balance+
        (last?'<b class="credit">'+last[lang]+'</b>':'')+
        para(text('先試算再決定，降級能保留土地。','Preview your options. Downgrading keeps the lot.'))+
        '<div class="assets">'+lots.join('')+'</div>',true);
    }else{
      const {i,kind,amount:credit}=selection,e=g.estate[i];
      const sell=kind==='sell',left=credit-gap;
      const consequence=sell?
        text('土地和建築一併售出，收回總價的 50%。這塊地會變回無主空地。',
          'Sell the lot and its buildings for 50% of their value. The land becomes unowned.') :
        text('保留土地，退回這一級造價的 50%。','Keep the land and recover 50% of this level’s cost.')+
        (e.landmark?text('金冠會消失，經過不再收費。',' The crown and passing toll will be lost.'):'')+
        '<br><b>'+text('降至','New level · ')+types[levels[e.level-1]].name[lang]+' · '+text('租金 ','Rent ')+euro(g.rent(i,e.level-1))+'</b>';
      const outcome=left>=0?text('付清後剩下 ','After payment ')+euro(left):
        sell&&g.plots(p).length===1?text('最後一塊地售出後仍差 '+euro(-left)+'，將破產退場。','Selling your last lot leaves '+euro(-left)+' unpaid. You’ll be out.'):
        text('還差 '+euro(-left)+'，需要再選一筆。','Still short by '+euro(-left)+'. Choose another property or level next.');
      show(sell?text('出售這塊地？','Sell this lot?'):text('降一級？','Remove one level?'),
        balance+lotTitle(i)+para(consequence)+
        note('<b>'+text('可收回 ','Proceeds ')+euro(credit)+'</b><br>'+outcome)+
        actions(button('revise',text('重新選擇','Go back')),
          button('confirm-'+i+'-'+kind,sell?text('確認出售','Sell lot'):text('確認降級','Downgrade'),false,true)),true);
      // A second tap at the old button's position must not commit a sale.
      const confirm=$('content').querySelector('[data-go^="confirm-"]');
      setTimeout(()=>{confirm.disabled=false;},350);
    }
    // Keep keyboard focus off the irreversible action.
    $('headline').tabIndex=-1;
    $('headline').focus({preventScroll:true});
  }
  function debtPrompt(){
    debtPanel();
    return new Promise(resolve=>{chooseAsset=resolve;});
  }
  let chooseOffer;
  function offer(){
    const g=game,{kind,price,i,card:event}=g.offer,t=board[i],p=g.active;
    if(kind==='card'){
      const deck=labels[t.kind][lang];
      sound(t.kind);
      const story='<section class="event deck '+t.kind+'"><h3>'+icon(t.kind)+event.title[lang]+'</h3>'+
        para(event.story[lang])+sticker(p,t.kind,'',event)+'</section>';
      show(deck,receipt()+story+'<div class="options">'+event.choices.map((c,n)=>button('card-'+n,
        '<span><b>'+c.label[lang]+'</b><br>'+(['luck','jinx'].includes(c.effect)&&!g.canBless(c.effect)?text('目前無法附身，維持現況','Spirit unavailable · no change'):effectText(c,lang,p))+'</span>')).join('')+'</div>',true);
    }else if(kind==='shop'){
      sound('shop');
      show(labels.shop[lang],receipt()+note(text('限購一件 · 現金 ','Buy one · Cash ')+euro(p.cash)+
        (g.offer.free?text(' · 女神請客，任選一件免費！',' · Lady Luck pays for one item!'):
          p.spirit?.kind==='luck'?text(' · 女神 75 折',' · 25% off'):p.spirit?.kind==='jinx'?text(' · 倒楣加價 25%',' · Jinx +25%'):''))+
        button('pass',text('逛逛就好','Just browsing'))+itemList(true),true);
    }else{
      const purchase=kind==='buy',next=purchase?0:g.estate[i].level+1;
      const extra=g.offer.blessed;
      const freeHouse=purchase&&p.spirit?.kind==='keeper';
      const caption=purchase?text('買下空地','Buy land'):extra?text('自費加蓋','Pay to upgrade'):text('升級建築','Upgrade');
      const increase=(purchase?'':euro(g.rent(i))+' → ')+euro(g.rent(i,freeHouse?1:next));
      show(extra?text('要再加蓋一級嗎？','Build one more level?'):caption,
        (extra?'<div class="event keeper">'+card(icon('keeper'),text('免費升級完成','Free upgrade complete'))+receipt()+'</div>':receipt())+
        card(art(next,i),'#'+(i+1)+' '+t.label[lang])+marketInfo(t.district)+
        note(types[levels[next]].name[lang]+' · '+euro(price)+'<br>'+text('停留租金 ','Rent ')+increase)+
        para(text('現金 ','Cash ')+euro(p.cash)+(price>p.cash?text(' · 還差 ',' · Short by ')+euro(price-p.cash):' → '+euro(p.cash-price)))+
        (t.landmark&&next===3?card(landmarkArt(t),text('下次停回來免費升為','Next visit unlocks ')+t.landmark[lang]):'')+
        (freeHouse?card(icon('keeper'),text('土地守護神送你一級'+types.house.name[0]+'，可再自費加蓋。','The Hearthkeeper adds a free '+types.house.name[1].toLowerCase()+'. You can then pay to upgrade.')):
          purchase?para(text('下次停到這裡，才能蓋'+types.house.name[0]+'。','Land here again to build a '+types.house.name[1].toLowerCase()+'.')):'')+
        actions(button('pass',extra?text('保留現況','Keep as is'):text('略過','Pass')),
          button('accept',caption+(extra?' '+euro(price):''),p.cash>=price,true)),true);
    }
    return new Promise(resolve=>{chooseOffer=resolve;});
  }
  const feedback={blocked:'barrier',kit:'gift',lap:'envelope',bail:'release',snow:'star',boom:'luck',slump:'jinx',fizzle:'jinx'};
  function recent(mark){return game.logs.slice(0,game.logs.length-mark).reverse();}
  async function showEvents(mark){
    const events=recent(mark);
    for(const e of events){
      const k=e.category,p=game.players[e.id],payment=e.transfer;
      // Show one side of each payment. Prefer the human’s receipt when collecting.
      if(payment&&e.id!==(payment.owner===0?payment.owner:payment.payer))continue;
      if(['action','chance','fate','jail'].includes(k))continue;
      const sfx=feedback[k]||(k==='event'?e.delta<0?'fee':'star':k);
      sound(sfx);
      const textLine=e.text[lang];
      if(payment){
        const {payer,owner,i,kind,amount}=payment;
        set('status','<span class="payment">'+game.players[payer].name[lang]+' → '+game.players[owner].name[lang]+
          '<br>#'+(i+1)+' '+kind[lang]+' '+euro(amount)+'</span>');
      }else set('status',textLine);
      if(e.prize){
        const f=$('flight');
        f.innerHTML='<span class="flip">'+icon('mystery')+icon(e.prize)+'</span><span>'+textLine+'</span>';
        f.classList.add('reveal');f.hidden=false;
        await wait(reduce.matches?450:game.turn&&speed>1?850:1350);
        f.hidden=true;f.classList.remove('reveal');
        continue;
      }
      if(!mood[k]){await pause(270);continue;}
      const face=$('speech');
      if(e.target!=null){
        const reply={transfer:'receive',swap:'swapped',steal:'stolen',summon:'summoned'}[k];
        const dialogue=sticker(p,k)+sticker(game.players[e.target],reply);
        if(!game.turn){
          show(effectNames[k][lang],'<div class="exchange">'+dialogue+'</div>'+note(textLine)+
            button('dismiss',text('回棋盤','Back to board'),true,true));
        }else{
          face.className='exchange';set('speech',dialogue);face.hidden=false;
          await wait(speed===1?2600:1450);
          face.hidden=true;
        }
        continue;
      }
      set('speech',sticker(p,k,'<small>'+textLine+'</small>'));
      face.className='say-'+k;face.hidden=false;
      if(k==='upgrade'){
        set('flight',art(game.estate[p.pos].level,p.pos)+'<span>'+text('免費升級','Free upgrade')+'</span>');
        $('flight').hidden=false;
      }
      if(k==='landmark'){
        const tile=board[p.pos];
        set('flight',(tile.landmark?landmarkArt(tile):icon('landmark'))+
          '<span>'+(tile.landmark?tile.landmark[lang]:text('地標飯店','Landmark'))+'</span>');
        $('flight').hidden=false;
      }
      await pause(payment?1600:k==='upgrade'?1400:k==='build'?1050:game.turn?820:1100);
      if(k==='upgrade'||k==='landmark')$('flight').hidden=true;
      face.hidden=true;
    }
  }
  async function glide(points,escort=false){
    const g=game;
    map.escorting=escort;
    if(reduce.matches)await wait(100);
    else{
      // Keep motion smooth across the longer edges of each circuit.
      const times=[0];
      const beat=Math.min(1160,180+points.length*84)/(points.length-1);
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i];
        const scale=Math.max(1,Math.hypot(a.x-b.x,(a.y-b.y)/2)/1.65);
        times.push(times.at(-1)+(escort?1050:beat*scale));
      }
      await new Promise(resolve=>{
        let start,last=-1;
        const frame=now=>{
          start??=now;
          const elapsed=Math.min(times.at(-1),(now-start)*(g.turn?speed:1));
          const j=times.findIndex((ms,k)=>k>0&&ms>=elapsed)-1;
          const part=(elapsed-times[j])/(times[j+1]-times[j]);
          if(!escort&&j!==last){sound('step');last=j;}
          const a=points[j],b=points[j+1];
          map.moving=ParisMap.interpolate(a,b,part);
          map.bounce=map.u*(escort?.05:.16)*Math.sin(Math.PI*part);
          map.follow(map.moving);
          if(elapsed<times.at(-1))requestAnimationFrame(frame);else resolve();
        };
        requestAnimationFrame(frame);
      });
    }
    map.moving=null;map.bounce=0;map.escorting=false;
  }
  async function escort(from){
    sound('jail');
    const jail=board[jailIndex];
    set('speech',sticker(game.active,'jail',text('被捕！','Under arrest!')));
    $('speech').className='say-jail';$('speech').hidden=false;
    set('status',text('警車押送中','Police escort'));
    await glide([board[from],jail],true);
    sound('gate');map.follow(jail);refresh();
    await pause(630);$('speech').hidden=true;
  }
  async function travel(target){
    const g=game,p=g.active,from=p.pos,mark=g.logs.length;
    g.roll(target);refresh();
    await showEvents(mark);
    sound('dice');
    const f=$('flight');
    f.innerHTML=mascot(p.id,true)+g.dice.map(die).join('')+'<span>'+g.dice.reduce((a,b)=>a+b)+'</span>';
    f.hidden=false;map.follow(board[from]);await pause(540);f.hidden=true;
    if(g.roadEvent){
      if(g.turn)g.chooseRoad(g.cpuRoad());
      else await roadPrompt();
    }
    // Animate only the part of the route that has been paid for. A ticket and
    // a toll on one space may need two decisions, but only one movement.
    let walked=0;
    do{
      const choice=g.debt?await debtPrompt():null;
      const before=g.logs.length,start=p.pos;
      map.game=Object.assign(Object.create(g),{
        players:g.players.map(q=>({...q})),estate:g.estate.map(e=>({...e})),
        blocks:new Map(g.blocks),road:new Map(g.road),walkers:new Map(g.walkers),pickup:g.pickup
      });
      if(choice)g.settle(choice.i,choice.kind);
      else g.land();
      const end=g.debt?g.path.indexOf(p.pos)+1:g.path.length;
      if(end>walked){
        say(p.name[0]+'移動 '+(end-walked)+' 格',p.name[1]+' moves '+(end-walked));
        await glide([start,...g.path.slice(walked,end)].map(i=>board[i]));
        walked=end;
      }
      map.game=g;
      if(p.jail)await escort(g.path.at(-1));
      map.follow(board[p.pos]);refresh();
      await showEvents(before);
    }while(g.debt);
  }
  async function resolveTurn(target=0){
    const g=game,p=g.active;
    await travel(target);
    while(g.phase==='offer'){
      const {kind,i,card:draw}=g.offer,mark=g.logs.length;
      if(g.turn){
        if(draw){
          sound(board[i].kind);
          const deck=board[i].kind;
          set('status',labels[deck][lang]+' · '+draw.title[lang]);
          $('speech').className='say-'+deck;
          set('speech',sticker(p,deck,'<small>'+draw.title[lang]+'</small>',draw));
          $('speech').hidden=false;
          await pause(1150);
          $('speech').hidden=true;
        }
        g.decide(g.cpuChoice());
      }else await offer();
      // Chance and Fate can incur a bill after the player has chosen a card.
      while(g.debt){
        refresh();
        const {i:lot,kind:action}=await debtPrompt();
        g.settle(lot,action);
      }
      if(p.jail)await escort(i);
      map.follow(board[p.pos]);refresh();
      if(kind==='build'&&g.logs[0].category==='build'){
        set('flight',art(g.estate[i].level,i)+'<span>Lv.'+g.estate[i].level+'</span>');
        $('flight').hidden=false;
      }
      await showEvents(mark);$('flight').hidden=true;
      // A purchase with the Hearthkeeper has a separate, optional paid decision.
      if(g.phase==='offer')continue;
      if(!g.turn&&kind!=='card')return;
    }
    if(!g.turn){
      const t=board[p.pos];
      const last=recent(turnMark).filter(e=>e.id===0&&mood[e.category]&&!['chance','fate'].includes(e.category)).at(-1);
      const react=last?.category==='landmark'&&t.landmark?
        card(landmarkArt(t),'★ '+t.landmark[lang]):last?sticker(p,last.category):'';
      const title=street(t.i);
      show(title,react+receipt()+activity(p)+button('end',text('結束回合','End turn'),true,true),true);
      await new Promise(resolve=>{finishTurn=resolve;});
    }
  }
  let finishTurn;
  async function play(target=0,skip=false){
    if(!skip&&!canPlay())return;
    const g=game;
    if(!skip&&g.active.jail){jail();return;}
    busy=true;turnMark=g.logs.length;
    if(!skip)await resolveTurn(target);
    let turnStart=g.logs.length;
    g.next();
    while(g.phase!=='over'&&g.turn!==0){
      const mark=turnStart;
      const precision=g.cpuPrepare();
      map.follow(board[g.active.pos]);refresh();
      await showEvents(mark);
      if(g.phase==='roll')await resolveTurn(precision);
      await pause(380);turnStart=g.logs.length;g.next();
    }
    map.follow(board[g.players[0].pos]);
    if(g.phase!=='over'&&g.players[0].spirit){refresh();await showEvents(turnStart);}
    busy=false;
    if(g.phase==='over'){
      g.notice=['旅程結束','Trip complete'];refresh();
      sound(g.ranking()[0].id===0?'win':'lose');results();return;
    }
    const rents=lastRents();
    g.notice=rents.length?rentSummary(rents).map(t=>'<span class="rent-summary">'+t+' ›</span>'):['輪到你了！','Your turn!'];
    refresh();$('roll').focus({preventScroll:true});
  }
  function renderEntry(){
    document.documentElement.lang=text('zh-Hant','en');
    document.title=gameTitle();
    set('entryLang',text('EN','中'));
    $('entryLang').setAttribute('aria-label',text('Switch to English','切換中文'));
    set('entrySound',icon(muted()?'mute':'sound'));
    $('entrySound').setAttribute('aria-label',muted()?text('取消靜音','Unmute'):text('靜音','Mute'));
    set('entryTitle',text('環遊世界','World Tour'));
    set('mapPrompt',text('1 · 選擇地圖','1 · Pick a map'));
    $('prevMap').setAttribute('aria-label',text('上一張地圖','Previous map'));
    $('nextMap').setAttribute('aria-label',text('下一張地圖','Next map'));
    for(const d of destinations){
      const el=$(d.rules.chapter);
      el.setAttribute('aria-pressed',String(d===destination));
      el.setAttribute('aria-label',d.name[lang]);
      el.querySelector('b').textContent=d.city[lang];
      el.querySelector('small').textContent=d.theme[lang];
    }
    set('routePreview',routeBadge());
    set('choose',text('2 · 選擇難度','2 · Pick a mode'));
    set('easyLabel',text('新手模式','Beginner'));
    set('hardLabel',text('困難模式','Hard'));
    set('gameFacts',text('1 人對戰 3 位電腦 · 40 格 · 36 回合','1 vs 3 CPUs · 40 spaces · 36 rounds'));
    set('entryError',text('棋盤載入失敗，請重新整理。','Board failed to load. Please refresh.'));
  }
  function returnToEntry(){
    close();
    game=map.game=null;
    $('game').hidden=true;
    $('entry').hidden=false;
    renderEntry();
    $('beginner').focus({preventScroll:true});
  }
  function start(easy){
    if(!ready||game)return;
    game=new Game(Math.random,36,easy);
    $('entry').hidden=true;
    $('game').hidden=false;
    busy=false;map.game=game;map.owners=false;
    // Frame both directions on phones without moving the starting tile.
    map.zoom=Math.min(1,$('board').clientWidth/435);
    map.follow({x:!destination.rules.landmarks&&$('board').clientWidth<590?2.12:1.1,y:1});refresh();
    $('roll').focus({preventScroll:true});
  }
  function toggleSound(){
    if(!musicLevel&&!fxLevel){musicLevel=32;fxLevel=60;silenced=false;}
    else silenced=!silenced;
    volume();audio.unlock();if(game)refresh();else renderEntry();
  }
  async function applyItem(key,i,give,take){
    const mark=game.logs.length;
    if(!game.use(key,i,give,take))return;
    close();busy=true;refresh();
    map.follow(board[key==='barrier'?i:game.active.pos]);
    await showEvents(mark);
    if(game.logs[0].category==='gift')game.notice=game.logs[1].text;
    if(game.logs[0].category==='fizzle')show(text('倒楣鬼攪局！','Jinx strikes!'),
      sticker(game.active,'jinx')+note(game.notice[lang])+button('dismiss',text('回棋盤','Back to board'),true,true));
    busy=false;refresh();
  }
  // Keep pending game decisions intact when the player cancels navigation.
  for(const link of document.querySelectorAll('#game .lobby-link')){
    link.addEventListener('click',event=>{
      if(!game||game.phase==='over'||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      if(!window.confirm(text('回到遊戲大廳？離開後，這局的進度不會保留。',
        'Return to the game lobby? You’ll lose progress in this game.')))event.preventDefault();
    });
  }
  $('popup').oncancel=e=>{if($('close').hidden)e.preventDefault();};
  $('close').onclick=close;
  $('content').oninput=e=>{
    const el=e.target;
    if(el.type!=='range')return;
    if(el.name==='music')musicLevel=+el.value;else fxLevel=+el.value;
    el.previousElementSibling.value=el.value+'%';
    silenced=false;volume();audio.unlock();
    $('content').querySelector('[data-go=sound]').textContent=muted()?text('取消靜音','Unmute'):text('全部靜音','Mute all');
    set('audio',icon(musicLevel||fxLevel?'sound':'mute'));
  };
  $('content').onchange=e=>{if(e.target.name==='fx')sound('buy');};
  $('content').onclick=async e=>{
    const b=e.target.closest('button');if(!b||b.disabled||!$('popup').open)return;
    const [act,num,param,take]=b.dataset.go.split('-'),i=Number(num);
    if(act==='road'&&finishRoad&&game.chooseRoad(num)){
      const resume=finishRoad;finishRoad=null;close();resume();return;
    }
    if(chooseAsset){
      if(act==='revise'){debtPanel();return;}
      const option=game.debtOptions().find(o=>o.i===i&&o.kind===param);
      if(!option)return;
      if(act==='pledge')debtPanel(option);
      if(act==='confirm'){
        const resume=chooseAsset;chooseAsset=null;close();resume(option);
      }
      return;
    }
    if(chooseOffer){
      const choice=act==='card'?i:act==='accept'?true:act==='pass'?false:act==='shop'?num:null;
      if(choice!=null&&game.decide(choice)){
        const resume=chooseOffer;chooseOffer=null;close();resume();
      }
      return;
    }
    if(act==='end'&&finishTurn){
      const resume=finishTurn;finishTurn=null;close();resume();return;
    }
    if(busy)return;
    switch(act){
      case 'dismiss':close();break;
      case 'new':returnToEntry();break;
      case 'free':{
        const mark=game.logs.length;
        if(game.release(num)){
          close();busy=true;refresh();await showEvents(mark);busy=false;
          if(game.phase==='end')play(0,true);else refresh();
        }
        break;
      }
      case 'use':
        if(num==='summon')summonPanel();
        else if(['swap','steal'].includes(num))tradePanel(num);
        else if(['barrier','taxi','transfer'].includes(num))selectItem(num);
        else applyItem(num);
        break;
      case 'summon':applyItem('summon',num);break;
      case 'rival':tradePanel(num,Number(param));break;
      case 'give':tradePanel('swap',i,param);break;
      case 'take':applyItem(param==='none'?'steal':'swap',i,param==='none'?null:param,take);break;
      case 'apply':applyItem(num,Number(param));break;
      case 'taxi':close();play(i);break;
      case 'speed':speed=speed===1?3:1;panel('settings');break;
      case 'difficulty':game.easy=!game.easy;refresh();panel('settings');break;
      case 'sound':toggleSound();panel('settings');break;
      case 'look':close();locate(i);break;
      case 'results':results();break;
      case 'shareScore':case 'copyScore':
        if(game.phase==='over')await shareScore(act==='shareScore');
        break;
      default:panel(act,i);
    }
  };
  function locate(i){
    map.owners=false;map.follow(board[i]);refresh();
    const k=marker(i)||board[i].kind;
    const steps=game.ahead(board.length).indexOf(i)+1;
    $('status').textContent='#'+(i+1)+' '+labels[k][lang]+(game.active.pos===i?
      text(' · 就在這裡',' · Here'):text(' · 前方 '+steps+' 格',' · '+steps+' ahead'));
  }
  $('landmarks').onclick=e=>{
    const b=e.target.closest('button');
    if(b&&canPlay())locate(Number(b.dataset.go.split('-')[1]));
  };
  $('owners').onclick=()=>{map.owners=!map.owners;refresh();};
  $('ledger').onclick=()=>panel('audio');
  $('status').onclick=()=>{if(!busy)panel($('status').querySelector('.rent-summary')?'rents':'coin');};
  $('players').onclick=e=>{
    const b=e.target.closest('button');if(b&&!busy)panel('player',Number(b.dataset.id));
  };
  $('tools').onclick=e=>{
    const b=e.target.closest('button');if(b&&!busy)panel(b.dataset.go);
  };
  $('lang').onclick=()=>{lang=1-lang;refresh();};
  $('audio').onclick=toggleSound;
  $('plus').onclick=()=>map.changeZoom(map.zoom*1.15);
  $('minus').onclick=()=>map.changeZoom(map.zoom/1.15);
  $('center').onclick=()=>{map.follow(board[game.active.pos]);if(!busy)refresh();};
  $('settings').onclick=()=>panel('settings');
  $('overview').onclick=()=>panel('map');
  $('roll').onclick=()=>game.phase==='over'?results():play();
  set('globe',icon('globe'));set('settings',icon('settings'));
  window.addEventListener('resize',()=>{if(game){
    ParisMap.mini($('mini'),game);
    if($('popup').open&&$('fullMap'))ParisMap.mini($('fullMap'),game,true);
  }});
  $('entryLang').onclick=()=>{lang=1-lang;renderEntry();};
  $('entrySound').onclick=toggleSound;
  $('beginner').onclick=()=>start(true);
  $('hard').onclick=()=>start(false);
  // Only allow chapter changes on the start screen. Rapid taps must not let
  // an earlier map finish loading and enable a different chapter's buttons.
  async function selectMap(id){
    const selected=destinations.find(d=>d.rules.chapter===id);
    if(!selected||game||(ready&&selected===destination))return;
    destination=selected;
    const current=++prepareId;
    ready=false;
    $('beginner').disabled=$('hard').disabled=true;
    $('entryError').hidden=true;
    ({Game,board,euro,types,labels,districts,effectNames,effectText,jailIndex}=selected.rules);
    document.documentElement.dataset.map=id;
    // Bring the selected chapter into view when the rail overflows.
    const rail=$('chapters'),card=$(id);
    rail.scrollLeft=card.offsetLeft-(rail.clientWidth-card.offsetWidth)/2;
    $('cover').onload=()=>{
      if(current===prepareId&&!reduce.matches&&$('cover').animate){
        $('cover').animate([{opacity:0.25},{opacity:1}],{duration:280});
      }
    };
    $('cover').src=id+'-cover.webp';
    audio.setChapter(id);
    set('sun',icon(selected.symbol));
    renderEntry();
    try{
      await ParisMap.prepare(id);
      if(current!==prepareId)return;
      ready=true;
      $('beginner').disabled=$('hard').disabled=false;
    }catch(err){
      if(current!==prepareId)return;
      $('entryError').hidden=false;console.error(err);
    }
  }
  // A few lightweight snowflakes, sand glints or petals on the map picker.
  const sky=document.querySelector('.backdrop');
  for(let i=0;i<16;i++){
    const flake=document.createElement('i');
    flake.style.left=(i*37%99)+'%';
    flake.style.animationDelay=-(i*2.37)+'s';
    flake.style.animationDuration=(6+i%5)+'s';
    sky.append(flake);
  }
  for(const d of destinations){
    const el=document.createElement('button');
    el.id=d.rules.chapter;
    el.innerHTML='<span aria-hidden="true">'+d.scenery(d.badge)+'</span><span><b></b><small></small></span><i aria-hidden="true">✓</i>';
    el.onclick=()=>selectMap(el.id);
    $('chapters').append(el);
  }
  if(destinations.length>3){
    for(const [id,step] of [['prevMap',-1],['nextMap',1]]){
      $(id).hidden=false;
      $(id).onclick=()=>selectMap(destinations[(destinations.indexOf(destination)+step+destinations.length)%destinations.length].rules.chapter);
    }
  }
  const wanted=new URLSearchParams(location.search).get('map');
  selectMap((destinations.find(d=>d.rules.chapter===wanted)||destinations[0]).rules.chapter);
})();
