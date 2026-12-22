// Trial chapter controller. Save only at scene boundaries, including both battle exits.
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const key='qingxi:trial:v1';
  const names={shen:'沈長風',zi:'唐紫鈴',su:'蘇晚晴',ye:'葉紅綾'};
  const portraits={'周掌櫃':'inn','阿禾':'ahe','船夫':'boat','小滿':'girl','阿豆':'boy','陸鐵匠':'smith','小狐狸':'fox','糯米':'cat','白夜':'king'};
  const faces={normal:'平常',shock:'驚嚇',cry:'哭泣',shy:'害羞',laugh:'開懷'};
  const voices={attack:'出招',hurt:'受傷',heavy:'重傷',pant:'喘息',laugh:'輕笑',sob:'啜泣',cry:'大哭'};
  const profile={
    shen:'劍術 · 沈長風　劍氣疊浪，擅長單體重擊',
    zi:'奇術 · 唐紫鈴　破甲布陣，搖鈴召來霜狐',
    su:'法術 · 蘇晚晴　凝水化刃，回春療癒一人',
    ye:'盾武 · 葉紅綾　南嶺盾衛，護陣截擊，借力還招'
  };
  const pic=(id,face='normal')=>'art/p-'+id+(face==='normal'?'':'-'+face)+'.webp';
  const mini=(id,face)=>'art/c-'+id+'-'+face+'.webp?v=river2';
  const fresh=()=>({map:'town',stage:0,x:604,y:498,flags:{},party:['shen'],
    bag:{potion:3,herb:0,fish:0,sword:0,...Rules.supplies},bond:{zi:0,su:0,ye:0},coins:30});
  function load(){
    try{
      return validate(JSON.parse(localStorage.getItem(key)));
    }catch{}
  }
  function validate(v){
    try{
      if(!v||!Number.isInteger(v.stage)||v.stage<0||v.stage>9||
        !['town','woods'].includes(v.map)||v.map==='woods'&&v.stage<5||
        !Number.isFinite(v.x)||!Number.isFinite(v.y)||!v.flags||typeof v.flags!=='object')return;
      const group=Object.keys(names).filter((_,i)=>v.stage>=[0,2,3,5][i]);
      if(!Array.isArray(v.party)||v.party.join()!==group.join())return;
      const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<1000;
      if(!v.bag)return;
      // Import each new supply only when absent. Zero is a spent stack.
      for(const [id,n] of Object.entries(Rules.supplies))v.bag[id]??=n;
      for(const a of Object.values(Rules.items)){
        if(a.item&&a.id in v.bag&&!valid(v.bag[a.id]))return;
      }
      if(!valid(v.coins)||!Object.keys(fresh().bag).every(k=>valid(v.bag[k]))||
        !Object.keys(fresh().bond).every(k=>valid(v.bond[k])))return;
      if(v.won && v.won!==({6:'scout',8:'king'})[v.stage])return;
      if(v.awards && (typeof v.awards!=='object'||Array.isArray(v.awards)||
        Object.values(v.awards).some(a=>!Array.isArray(a?.team)||a.team.some(h=>!names[h?.id]))))return;
      for(const k of ['fur','token','crystal'])if(!valid(v.bag[k]))v.bag[k]=0;
      return v;
    }catch{}
  }
  let s=load(),queue=[],current,noticeTimer,muted=false,temporary=false;
  function notice(text){
    clearTimeout(noticeTimer);
    $('notify').textContent=text;
    $('notify').hidden=false;
    noticeTimer=setTimeout(()=>$('notify').hidden=true,2700);
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify({...s,savedAt:Date.now()}));}
    catch{if(!temporary)notice('無法存檔，這次的進度只保留到關閉頁面。');temporary=true;}
  }
  const add=(tag,parent,label,cls)=>{
    const node=document.createElement(tag);
    if(label)node.textContent=label;
    if(cls)node.className=cls;
    parent.append(node);
    return node;
  };
  function button(parent,text,action,cls){
    const b=add('button',parent,text,cls);
    b.onclick=action;
    return b;
  }
  const main=$('content');
  function modal(title,kind=''){
    Field.stop();
    $('panel').className=kind;
    $('panelName').textContent=title;
    main.replaceChildren();
    $('veil').hidden=false;
    $('panel').scrollTop=0;
  }
  function close(){ $('veil').hidden=true; }
  function previewButton(getId){
    const btn=button(main,'',async()=>{
      btn.disabled=true;
      try{await Divine.preview(getId(),Rules.formation(s||{}));}
      finally{btn.disabled=false;}
    });
    return ()=>{btn.textContent='預覽'+Rules.gods[getId()]+'演出 · 終極奧義';};
  }
  function gallery(who='shen',face='shy'){
    modal('人物圖鑑 · 試音');
    const tabs=add('div',main,'','tabs');
    const buttons={};
    const art=add('div',main,'','gallery');
    const portrait=add('img',art),chibi=add('img',art);
    const desc=add('p',main);
    const updatePreview=previewButton(()=>who);
    if(!$('cover').hidden)button(main,'四神試陣 · 體驗終極奧義',trial);
    const expressions=add('div',main,'','tabs faces');
    const faceKeys={};
    function render(){
      portrait.src=pic(who,face); chibi.src=mini(who,face);
      portrait.alt=names[who]+'・'+faces[face]; chibi.alt='行走小人・'+faces[face];
      desc.textContent=profile[who];updatePreview();
      for(const [k,b] of Object.entries(buttons)) b.setAttribute('aria-pressed',k===who);
      for(const [k,b] of Object.entries(faceKeys)) b.setAttribute('aria-pressed',k===face);
    }
    for(const [id,name] of Object.entries(names))
      buttons[id]=button(tabs,name,()=>{who=id;render();Sound.play('page');});
    for(const [id,name] of Object.entries(faces))
      faceKeys[id]=button(expressions,name,()=>{face=id;render();Sound.play('page');});
    add('b',main,'角色反應聲');
    const cues=add('div',main,'','tabs');
    for(const [id,name] of Object.entries(voices)) button(cues,name,()=>{
      if(muted) toggle();
      face=({laugh:'laugh',sob:'cry',cry:'cry',heavy:'shock',hurt:'shock',pant:'shock'})[id]||'normal';
      render(); Sound.voice(who,id);
    });
    render();
  }
  function title(){
    close(); Field.stop();
    $('map').hidden=true; $('cover').hidden=false;
    $('start').textContent=s?(s.stage===9?'回顧旅程':'再續前緣'):'踏入江湖';

    Sound.bg('off');
  }
  function reset(){
    modal('重新踏入江湖');
    add('p',main,'要從長風回鄉那天重新開始嗎？這次試玩的進度會被取代。');
    button(main,'重新開始',()=>{s=null;enter();},'gilt');
    button(main,'保留進度',close);
  }
  function saves(){
    const atTitle=!$('cover').hidden;
    modal('存檔與讀檔');
    QingxiSaves.open({main,snapshot:()=>s,validate,back:atTitle?close:menu,restart:atTitle&&s?reset:null,
      restore:v=>{s=v;current=null;queue=[];save();enter();}});
  }
  function spar(options,back){
    close();
    const leave=()=>{title();back();};
    const state=fresh();
    state.formation=Rules.formation(s||{});
    Sound.bg('battle');
    Battle.start(state,'king',leave,leave,null,options);
  }
  function growthLink(){
    if(location.protocol!=='file:')add('a',main,'查看 1～99 級成長曲線 →').href='./growth.html';
  }
  function finale(initial=40){
    modal('終戰推演 · 白夜幻象');
    add('p',main,'借白夜的幻象演練終戰。對手固定 50 級，這場不會改動劇情或存檔。');
    const level=add('input',main,'','levelSlider');
    level.type='range';
    level.min=40;
    level.max=99;
    level.value=initial;
    level.setAttribute('aria-label','全隊推演等級');
    const choices=add('div',main,'','tabs');
    const presets=[40,55,70,99].map(n=>button(choices,n+' 級',()=>{
      level.value=n;
      refresh();
    }));
    const title=add('b',main);
    const hint=add('p',main);
    const team=add('div',main,'','trialStats');
    const enter=button(main,'開始推演',()=>spar({level:level.valueAsNumber},()=>finale(level.valueAsNumber)),'gilt');
    function refresh(){
      const n=level.valueAsNumber;
      title.textContent='全隊 '+n+' 級　·　'+(n>50?'我方先攻':n<50?'白夜先攻':'依速度出手');
      hint.textContent=n<48?'未習得四神奧義。用破甲符打開破綻，留些靈力給晚晴救人。':'試陣開放對應等級的招式。劇情中仍須完成各自的傳承。';
      enter.textContent='以 '+n+' 級入陣';
      presets.forEach(b=>b.setAttribute('aria-pressed',parseInt(b.textContent,10)===n));
      team.replaceChildren();
      for(const [id,name] of Object.entries(names)){
        const row=add('div',team);
        const face=add('img',row);
        face.alt='';
        face.src=pic(id);
        const {max,maxQi}=Growth.stats(id,n);
        add('span',row,name);
        add('span',row,max+' HP');
        add('span',row,maxQi+' MP');
      }
    }
    level.oninput=refresh;
    refresh();
    button(main,'回四神試陣',trial);
    growthLink();
  }
  function trial(){
    modal('四神試陣');
    add('p',main,'我方 48 級，白夜幻象 49 級。白夜先攻，速度從 118 升到 129.8。');
    add('p',main,'輪到蘇晚晴時，打開「法術」施展「女媧補天」。下回合沈長風的速度會從 112 升到 134.4，搶在白夜之前出劍。');
    add('p',main,'每人都能用一次終極奧義。試陣不消耗行囊，也不寫入存檔。');
    button(main,'入陣切磋',()=>spar(true,trial),'gilt');
    button(main,'終戰推演 · 自選 40～99 級',()=>finale());
    growthLink();
    button(main,'觀賞四神演出',()=>gallery('shen','normal'));
  }
  function menu(){
    modal('青溪渡 · 浮生若夢');
    button(main,'隊伍狀態與招式',()=>status());
    button(main,'九宮布陣',()=>deploy());
    button(main,'隨身行囊',inventory);
    button(main,'人物圖鑑與試音',()=>gallery());
    button(main,'存檔與讀檔',saves);
    button(main,'回到卷首',()=>{save();title();});
    button(main,'重新開始',reset);
    add('p',main,'點地面行走，拖曳畫面看遠處。點頭像可查看招式，回青溪鎮找周掌櫃可投宿，左上角金色菱形會帶你前往下一段劇情。');
    add('p',main,'鍵盤可用方向鍵或 WASD 移動，E 找最近的人或物，空白鍵翻頁。每段事件結束時會自動記錄進度。');
  }
  const party=()=>Rules.heroes(s).filter(h=>s.party.includes(h.id));
  function refreshParty(){
    $('squad').replaceChildren();
    for(const h of party()){
      const b=button($('squad'),'',()=>status(h.id));
      b.title=h.name+' · '+h.school+'與狀態';
      b.setAttribute('aria-label',b.title);
      const img=add('img',b);img.src=pic(h.id);img.alt=h.name;
      const meter=add('span',b,'','life');
      add('i',meter).style.width=h.hp/h.max*100+'%';
    }
  }
  function deploy(who='shen'){
    modal('九宮布陣','formation');
    Formation.open(s,save,()=>status(who));
  }
  function status(who='shen'){
    modal('同行錄 · 角色狀態','roster');
    const tabs=add('div',main,'','tabs');
    const group=party(), hero=group.find(h=>h.id===who);
    for(const h of group){
      const tab=button(tabs,h.name,()=>{Sound.play('page');status(h.id);});
      tab.setAttribute('aria-pressed',h===hero);
    }
    const sheet=add('div',main,'','dossier');
    const img=add('img',sheet);
    img.src=pic(hero.id,hero.id==='ye'?'cast':'normal');img.alt=hero.name;
    const info=add('div',sheet);
    add('b',info,hero.name+' · '+hero.role);
    add('div',info,'等級 '+hero.level+(hero.needed?'　經驗 '+hero.xp+' / '+hero.needed:'　已滿級'));
    for(const [label,n,max] of [['氣血',hero.hp,hero.max],['靈力 MP',hero.qi,hero.maxQi]]){
      add('div',info,label+'　'+n+' / '+max);
      const bar=add('div',info,'','life');
      add('i',bar).style.width=n/max*100+'%';
    }
    add('div',info,'攻擊 '+hero.hit+'　防禦 '+hero.defense+'%　速度 '+hero.speed);
    add('div',info,'站位　'+Rules.rows[Math.floor(hero.slot/3)].name);
    add('div',info,hero.id==='shen'?(s.bag.sword?'佩劍　生鏽鐵劍':'佩劍　青鋒劍'):'默契　'+s.bond[hero.id]);
    add('b',main,hero.school+' · 招式');
    const list=add('dl',main,'','skills');
    for(const a of hero.skills){
      const name=add('dt',list,a.name);
      add('span',name,'靈力 '+a.cost);
      add('dd',list,a.desc);
    }
    const actions=add('div',main,'','grid');
    button(actions,'行囊 · '+s.coins+' 文',inventory);
    button(actions,'修習一覽',()=>study(hero));
    button(main,'九宮布陣',()=>deploy(hero.id));
    add('p',main,'想歇腳？回青溪鎮，在尋路裡找周掌櫃投宿。');
  }
  const ranks=['初階','中階','高階','特階'];
  function study(hero){
    modal(hero.name+' · 修習一覽');
    button(main,'返回角色狀態',()=>status(hero.id));
    add('p',main,'招式進階會替換舊招。第一章在霧狼一戰後領悟新招，後續章節顯示預定修習條件。');
    previewButton(()=>hero.id)();
    if(hero.id==='su')add('p',main,'回春術練到中階後，可在藥谷義診學群補，單補仍然保留。復活術練到特階後才能學群體復活。');
    for(const line of Rules.paths[hero.id]){
      const known=hero.skills.find(a=>a.id===line[0].id);
      if(line[0].secret&&!known){
        add('p',main,'未悟 · '+line[0].hint,'hiddenArt');
        continue;
      }
      const book=add('details',main,'','lesson');
      const label=add('summary',book,known?.name||line[0].name);
      add('span',label,known?'已習 · '+ranks[known.rank-1]:Rules.requirement(line[0]));
      if(hero.id==='su'&&line[0].id==='spring')book.open=true;
      const list=add('dl',book,'','skills');
      for(const a of line){
        const row=add('dt',list,ranks[a.rank-1]+' · '+a.name);
        add('span',row,a.cost+' 靈力');
        add('dd',list,Rules.requirement(a)+'　'+Rules.describe(a));
      }
    }
  }
  function recipes(){
    modal('藥譜 · 使用與品級');
    button(main,'返回行囊',inventory);
    add('p',main,'戰鬥中用「道具」指定一人。療傷藥救不了倒地者，護符只保護下一次受擊，同類效果只留較強的。');
    const items=Object.values(Rules.items).filter(a=>a.item);
    for(const family of new Set(items.map(a=>a.family))){
      const book=add('details',main,'','lesson');
      const list=items.filter(a=>a.family===family);
      const label=add('summary',book);
      const icon=add('img',label);
      icon.src='art/'+list[0].icon;icon.alt='';
      label.append(family);
      for(const a of list){
        const row=add('div',book,'','recipe');
        add('b',row,a.grade+' · '+a.name);
        add('span',row,'持有 '+(s.bag[a.id]||0));
        add('p',row,a.info);
      }
    }
  }
  function refresh(){
    Field.show(s,id=>s.stage===9?ending():dialogue(Story.talk(s,id),id));
    const q=Story.quest(s);
    $('task').textContent=s.stage===9?'回顧旅程':q.title+' · '+Field.places()[q.id].label;
    $('track').setAttribute('aria-label',q.hint);
    document.querySelector('#place span').textContent=s.map==='town'?'青溪鎮':'霧林';
    refreshParty();
    $('guide').hidden=s.stage>0;
  }
  function enter(){
    close();
    $('cover').hidden=true; $('map').hidden=false;
    if(!s)s=fresh();
    Sound.bg(s.map);
    refresh();
    if(s.stage===9)ending();
    else if(s.won)dialogue(Story.afterBattle(s,s.won),s.won);
    else if(!s.flags.intro)dialogue(Story.talk(s,'intro'),'intro');
  }
  function ending(){
    modal('第一章試玩 · 霧林有狼','recap');
    const slip=add('div',main,'','memory');
    add('b',slip,'三長兩短，意思是「我在這裡」。');
    const list=add('ul',slip);
    Story.recap(s).forEach(t=>add('li',list,t));
    button(main,'回到卷首',title,'gilt');
    button(main,'重溫洞口的選擇',()=>recallCave(true));
    echoEntry(ending);
    button(main,'人物圖鑑與試音',()=>gallery('shen','cry'));
    button(main,'重走青溪鎮',reset);
  }
  // 回看使用另一份場景資料，略過寫檔、獎勵與劇情旗標。保留原本遊玩的 s。
  let recollection=null;
  function recallCave(fromEnding=false){
    const copy=fromEnding?JSON.parse(JSON.stringify(s)):Object.assign(fresh(),{
      map:'woods',x:1293,y:448,party:Object.keys(names),bond:{zi:2,su:2,ye:4},
      flags:{intro:true,fox:true,echo:true,knot:true,crease:true,roster:true,bowl:true}
    });
    copy.stage=8; copy.won='king';
    recollection={state:copy,fromEnding};
    close();
    $('cover').hidden=true; $('map').hidden=false;
    Sound.bg('woods');
    Field.show(copy,()=>{});
    dialogue(Story.afterBattle(copy,'king'),'king');
  }
  function finishRecall(){
    const {fromEnding}=recollection;
    recollection=null;
    $('dialogue').hidden=true; $('hud').hidden=false; $('spots').hidden=false;
    Field.react(null);
    if(fromEnding){refresh();ending();}
    else {
      title();
      modal('河那頭的孩子','recap');
      add('p',main,'這段重溫不會改變你的存檔。');
      button(main,'換個方法找阿豆',()=>recallCave(),'gilt');
      button(main,'回到卷首',title);
    }
  }
  let episode;
  function dialogue(nodes,id){
    if(!nodes.length)return;
    Field.stop();
    episode=recollection?null:QingxiEchoes.start(s,id);
    queue=nodes.slice();
    $('hud').hidden=true; $('spots').hidden=true;
    $('dialogue').hidden=false;
    renderLine();
  }
  function renderLine(){
    current=queue.shift();
    const {who,text,face='normal',voice,choices}=current;
    $('dialogue').classList.toggle('enemy',who==='白夜');
    if(current.sound || who==='糯米')Sound.play(current.sound||'meow');
    const narrative=who==='scene';
    $('dialogue').classList.toggle('narrative',narrative);
    $('speaker').hidden=narrative;
    $('speaker').textContent=narrative?'':names[who]||who;
    $('line').textContent=text;
    const id=names[who]?who:portraits[who];
    $('portrait').hidden=!id;
    if(id){$('portrait').src=pic(id,face);$('portrait').alt=(names[who]||who)+'・'+faces[face];}

    if(voice) Sound.voice(who,voice);
    $('choices').replaceChildren();
    $('next').hidden=!!choices;
    for(const choice of choices||[]) button($('choices'),choice.label,e=>{
      e.stopPropagation(); advance(choice);
    });
    Field.react(who,current.pose||face,current.enterFox);
  }
  function advance(choice){
    if(!current||current.choices&&!choice)return;
    const node=current;
    current=null;
    Sound.play(choice?'select':'page');
    if(recollection){
      if(choice)queue.unshift(...choice.next(recollection.state));
      if(queue.length)return renderLine();
      return finishRecall();
    }
    QingxiEchoes.append(episode,node,choice);
    node.run?.(s);
    if(node.restAtInn&&s.map==='town'&&s.stage>=3){ Rules.rest(s);Sound.play('heal'); }
    if(choice) queue.unshift(...choice.next(s));
    if(node.map){
      s.map=node.map;
      [s.x,s.y]=s.map==='woods'?[344,647]:[866,540];
      Sound.bg(s.map);
    }
    if(queue.length)return renderLine();
    QingxiEchoes.finish(s,episode);
    s.flags.intro=true;
    delete s.won;
    $('dialogue').hidden=true; $('spots').hidden=false; $('hud').hidden=false;
    Field.react(null); save();
    refresh();
    if(node.end){Sound.play('level');return ending();}
    if(node.battle){
      Sound.bg('battle');
      Battle.start(s,node.battle,()=>{
        Sound.bg(s.map);dialogue(Story.afterBattle(s,s.won),s.won);
      },()=>{Sound.bg(s.map);refresh();},standing=>{
        const report=Rules.settle(s,node.battle,standing);
        s.won=node.battle;
        save();
        return report;
      });
    }
  }
  $('dialogue').onclick=()=>advance();
  $('start').onclick=enter;
  $('listen').onclick=()=>gallery();
  $('records').onclick=saves;
  $('close').onclick=close;
  $('menuBtn').onclick=menu;
  $('track').onclick=()=>s.stage===9?ending():Field.go(Story.quest(s).id);
  $('route').onclick=()=>{
    modal('尋路 · '+(s.map==='woods'?'霧林':'青溪鎮'));
    const q=Story.quest(s);
    add('p',main,q.hint);
    const grid=add('div',main,'','grid');
    for(const [id,p] of Object.entries(Field.places())){
      const goal=q.id===id;
      button(grid,(goal?'◆ ':'')+p.label,()=>{close();Field.go(id);},goal?'active':'');
    }
  };
  function inventory(){
    Sound.play('bag');
    modal('隨身行囊');
    add('b',main,'銅錢　'+s.coins+' 文');
    button(main,'藥譜 · 使用與品級',recipes);
    for(const [id,item] of Object.entries(Rules.items)){
      if(!s.bag[id]&&!['potion','herb','fish','sword'].includes(id))continue;
      const row=add('div',main,'','row');
      const icon=add('img',row);
      icon.src='art/'+(item.icon||item.image+'.webp');icon.alt='';icon.width=44;icon.height=44;
      add('span',row,item.name+' · '+item.grade+'　'+item.info); add('b',row,'× '+s.bag[id]);
    }
    add('p',main,s.bag.sword?'鐵劍已掛在腰間，劍穗打著娘教過的雙結。':'鎮上的陸鐵匠收了把有來歷的劍。');
    if(s.flags.cat&&!s.flags.reward)add('p',main,'糯米正在圍巾裡打呼，帶牠回小滿身邊吧。');
    button(main,'查看隊伍與招式',()=>status());
  }
  $('inventory').onclick=inventory;
  function openEchoes(back,filter='all',focus=-1){
    const episodes=QingxiEchoes.read(s);
    const castOf=e=>[...new Set(e.lines.map(n=>n.who).filter(k=>Object.hasOwn(names,k)||Object.hasOwn(portraits,k)))];
    const icon=(root,who,face='normal')=>{
      const hero=Object.hasOwn(names,who);
      if(!hero&&!Object.hasOwn(portraits,who))return;
      const img=add('img',root);
      img.alt=hero?names[who]:who;
      img.src=pic(hero?who:portraits[who],hero&&Object.hasOwn(faces,face)?face:'normal');
    };
    const all=episodes.map((chapter,i)=>({chapter,i,cast:castOf(chapter)}))
      .filter(({cast})=>filter==='all'||cast.includes(filter)).reverse();
    const episode=episodes[focus];
    modal(episode?episode.title:'對話圖譜','echoes');
    if(episode){
      const index=all.findIndex(r=>r.i===focus);
      const toList=()=>{
        openEchoes(back,filter);
        const mark=main.querySelector('[data-episode="'+focus+'"]');
        mark?.focus({preventScroll:true});
        mark?.scrollIntoView({block:'nearest'});
      };
      button(main,'‹ 回對話圖譜',toList,'echo-back');
      const transcript=add('div',main,'','transcript');
      for(const n of episode.lines){
        const mood=n.who==='decision'?'picked':n.who==='scene'?'prose':n.who==='白夜'?'wolf-line':'';
        const row=add('div',transcript,'','verse '+mood);
        if(!mood||mood==='wolf-line')icon(row,n.who,n.face);
        const body=add('div',row);
        if(n.who!=='scene')add('strong',body,n.who==='decision'?'你的選擇':Object.hasOwn(names,n.who)?names[n.who]:n.who);
        add('p',body,n.text);
      }
      const nav=add('div',main,'','grid');
      if(index<all.length-1)button(nav,'‹ 上一段',()=>openEchoes(back,filter,all[index+1].i));
      if(index>0)button(nav,'下一段 ›',()=>openEchoes(back,filter,all[index-1].i));
      if(index===0)button(nav,'回對話圖譜',toList);
      return;
    }
    const controls=add('div',main,'','echo-filters');
    for(const [id,label] of Object.entries({all:'全部',zi:'紫鈴',su:'晚晴',ye:'紅綾'})){
      if(id!=='all'&&!episodes.some(e=>castOf(e).includes(id)))continue;
      const b=button(controls,label,()=>openEchoes(back,id));
      b.setAttribute('aria-pressed',String(id===filter));
    }
    const list=add('div',main,'','echo-path');
    for(const {i,cast,chapter} of all){
      const b=button(list,'',()=>openEchoes(back,filter,i),'thread');
      b.dataset.episode=i;
      const faces=add('span',b,'','participants');
      const featured=cast.filter(id=>id!=='shen');
      if(!featured.length)featured.push('shen');
      if(filter!=='all')featured.sort((a,b)=>Number(b===filter)-Number(a===filter));
      for(const id of featured.slice(0,2))icon(faces,id);
      const detail=add('span',b,'','thread-copy');
      add('small',detail,(chapter.map==='town'?'青溪鎮':'霧林')+'　·　'+String(i+1).padStart(2,'0'));
      add('strong',detail,chapter.title);
      const picks=chapter.lines.filter(n=>n.who==='decision');
      const excerpt=picks.at(-1)?.text||chapter.lines.find(n=>n.who!=='scene')?.text||chapter.lines[0].text;
      add('span',detail,(picks.length?'◆ ':'')+excerpt);
    }
    button(main,'返回'+(s.stage===9?'旅程回顧':'青溪見聞'),back,'gilt');
  }
  function echoEntry(back){
    if(QingxiEchoes.read(s).length)button(main,'對話圖譜',()=>openEchoes(back));
  }
  $('journal').onclick=()=>{
    modal('青溪見聞');
    const q=Story.quest(s);
    add('b',main,'◆ '+q.title);add('p',main,q.hint);
    button(main,s.stage===9?'回顧旅程':'動身前往',()=>{close();$('track').click();},'gilt');
    echoEntry($('journal').onclick);
    if(s.flags.reward)add('p',main,'糯米已回到小滿身邊。去摸摸牠吧。');
    else if(s.flags.cat||s.flags.askedCat||s.flags.sawCat){
      const goCat=s.flags.askedCat&&!s.flags.cat;
      add('p',main,s.flags.cat?'抱著糯米回去找小滿。':goCat?'小滿說，對著鐵舖旁的糯米喊「開飯」就有用。':'糯米不理人，去街尾找小滿問問。');
      if(s.map==='town')button(main,goCat?'去找糯米':'去找小滿',()=>{close();Field.go(goCat?'cat':'girl');});
    }
    if(s.stage>=1)add('p',main,'阿禾教了我一個暗號。敲碗三長兩短，就是「我在這裡」。');
    if(s.stage>=3)add('p',main,s.stage>=4?'燈油裡有眠草，船篷上還有一枚藍手印。':'燈油裡有眠草。');
    if(s.stage>=7)add('p',main,'狼身上的符，竟然蓋著紅綾父親的印。');
    if(s.flags.fox)add('p',main,'白狐睡熟了，尾巴輕輕掃過我的手。');
  };
  function toggle(){
    muted=!muted;
    Sound.mute(muted);
    $('sound').querySelector('use').setAttribute('href',muted?'#muted':'#music');
    $('sound').setAttribute('aria-label',muted?'開啟音效':'關閉音效');
    if(!muted)Sound.play('select');
  }
  $('sound').onclick=toggle;
  document.addEventListener('pointerdown',Sound.unlock,true);
  document.addEventListener('click',Sound.unlock,true);
  window.addEventListener('keydown',e=>{
    Sound.unlock();
    if(e.key==='Escape'&&!$('veil').hidden){close();return;}
    if(!current||e.repeat||e.target===$('sound'))return;
    if(!current.choices&&(e.key==='Enter'||e.key===' ')){
      e.preventDefault();advance();
    } else if(current.choices && ['1','2','3'].includes(e.key)){
      $('choices').children[Number(e.key)-1]?.click();
    }
  });
  // Petals in town, drifting points of light in the forest.
  const canvas=$('dust'),ctx=canvas.getContext('2d');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const seeds=Array.from({length:29},()=>[Math.random(),Math.random(),Math.random()]);
  let last=0;
  function draw(t){
    requestAnimationFrame(draw);
    if(t-last<40)return;
    last=t;
    if(canvas.width!==canvas.clientWidth||canvas.height!==canvas.clientHeight){
      canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight;
    }
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    if(motion.matches||!$('battle').hidden||!$('veil').hidden)return;
    const night=$('cover').hidden&&(recollection||s?.map==='woods');
    for(const [a,b,c] of seeds){
      const x=(w*a+t*.012+c*30*Math.sin(t*.001+b*5))%w;
      const y=(b*h+t*(.019+c*.026))%h;
      ctx.beginPath();
      ctx.fillStyle=night?'rgba(240,245,148,.85)':'rgba(255,206,204,.72)';
      ctx.ellipse(x,y,night?2:3+c*3,1.5+c,t*.001+a*5,0,Math.PI*2);
      ctx.fill();
    }
  }
  requestAnimationFrame(draw);
  title();
  const show=new URLSearchParams(location.search).get('show');
  if(show==='river')recallCave();
  else if(show==='trial')trial();
  else if(show==='finale')finale(Number(new URLSearchParams(location.search).get('level'))||40);
  else if(Object.hasOwn(Rules.gods,show))gallery(show,'normal');
})();
