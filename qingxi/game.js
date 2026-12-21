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
    shen:'劍客　·　青霄劍　重創單一敵人',
    zi:'符師　·　破甲符　後兩擊必定暴擊',
    su:'醫者　·　回春術　療傷並救起同伴',
    ye:'雙刀　·　護心斬　本回合全隊減傷'
  };
  const pic=(id,face='normal')=>'art/p-'+id+(face==='normal'?'':'-'+face)+'.webp';
  const mini=(id,face)=>'art/c-'+id+'-'+face+'.webp';
  const fresh=()=>({map:'town',stage:0,x:604,y:498,flags:{},party:['shen'],
    bag:{potion:3,herb:0,fish:0,sword:0},bond:{zi:0,su:0,ye:0},coins:30});
  function load(){
    try{
      const v=JSON.parse(localStorage.getItem(key));
      if(!v||!Number.isInteger(v.stage)||v.stage<0||v.stage>9||
        !['town','woods'].includes(v.map)||v.map==='woods'&&v.stage<5||
        !Number.isFinite(v.x)||!Number.isFinite(v.y)||!v.flags||typeof v.flags!=='object')return;
      const group=Object.keys(names).filter((_,i)=>v.stage>=[0,2,3,5][i]);
      if(!Array.isArray(v.party)||v.party.join()!==group.join())return;
      const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<1000;
      if(!valid(v.coins)||!Object.keys(fresh().bag).every(k=>valid(v.bag[k]))||
        !Object.keys(fresh().bond).every(k=>valid(v.bond[k])))return;
      if(v.won && v.won!==({6:'scout',8:'king'})[v.stage])return;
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
    try{localStorage.setItem(key,JSON.stringify(s));}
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
  function modal(title){
    Field.stop();
    $('panelName').textContent=title;
    main.replaceChildren();
    $('veil').hidden=false;
    $('panel').scrollTop=0;
  }
  function close(){ $('veil').hidden=true; }
  function gallery(who='shen',face='shy'){
    modal('人物圖鑑 · 試音');
    const tabs=add('div',main,'','tabs');
    const buttons={};
    const art=add('div',main,'','gallery');
    const portrait=add('img',art),chibi=add('img',art);
    const desc=add('p',main);
    const expressions=add('div',main,'','tabs faces');
    const faceKeys={};
    function render(){
      portrait.src=pic(who,face); chibi.src=mini(who,face);
      portrait.alt=names[who]+'・'+faces[face]; chibi.alt='行走小人・'+faces[face];
      desc.textContent=profile[who];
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
    $('reset').hidden=!s;
    Sound.bg('off');
  }
  function reset(){
    modal('重新踏入江湖');
    add('p',main,'要從長風回鄉那天重新開始嗎？這次試玩的進度會被取代。');
    button(main,'重新開始',()=>{s=null;enter();},'gilt');
    button(main,'保留進度',close);
  }
  function menu(){
    modal('青溪渡 · 浮生若夢');
    button(main,'人物圖鑑與試音',()=>gallery());
    button(main,'回到卷首',()=>{save();title();});
    button(main,'重新開始',reset);
    add('p',main,'點地面行走，拖曳畫面看遠處，點人名交談。左上角金色菱形會帶你前往下一段劇情。');
    add('p',main,'鍵盤可用方向鍵或 WASD 移動，E 找最近的人或物，空白鍵翻頁。每段事件結束時會自動記錄進度。');
  }
  function refresh(){
    Field.show(s,id=>s.stage===9?ending():dialogue(Story.talk(s,id)));
    const q=Story.quest(s);
    $('task').textContent=s.stage===9?'回顧旅程':q.title+' · '+Field.places()[q.id].label;
    $('track').setAttribute('aria-label',q.hint);
    document.querySelector('#place span').textContent=s.map==='town'?'青溪鎮':'霧林';
    $('squad').replaceChildren();
    for(const id of s.party){
      const b=button($('squad'),'',()=>gallery(id,'normal'));
      const img=add('img',b);img.src=pic(id);img.alt=names[id];
    }
    $('guide').hidden=s.stage>0;
  }
  function enter(){
    close();
    $('cover').hidden=true; $('map').hidden=false;
    if(!s)s=fresh();
    Sound.bg(s.map);
    refresh();
    if(s.stage===9)ending();
    else if(s.won)dialogue(Story.afterBattle(s,s.won));
    else if(!s.flags.intro)dialogue(Story.talk(s,'intro'));
  }
  function ending(){
    modal('第一章試玩 · 霧林有狼');
    add('b',main,'三長兩短，意思是「我在這裡」。');
    Story.recap(s).forEach(t=>add('p',main,'✦　'+t));
    button(main,'回到卷首',title,'gilt');
    button(main,'人物圖鑑與試音',()=>gallery('shen','cry'));
    button(main,'重走青溪鎮',reset);
  }
  function dialogue(nodes){
    if(!nodes.length)return;
    Field.stop();
    queue=nodes.slice();
    $('hud').hidden=true; $('spots').hidden=true;
    $('dialogue').hidden=false;
    renderLine();
  }
  function renderLine(){
    current=queue.shift();
    const {who,text,face='normal',voice,choices}=current;
    $('speaker').textContent=names[who]||who;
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
    Field.react(who,face);
  }
  function advance(choice){
    if(!current||current.choices&&!choice)return;
    const node=current;
    current=null;
    Sound.play(choice?'select':'page');
    node.run?.(s);
    if(choice) queue.unshift(...choice.next(s));
    if(node.map){
      s.map=node.map;
      [s.x,s.y]=s.map==='woods'?[344,647]:[866,540];
      Sound.bg(s.map);
    }
    if(queue.length)return renderLine();
    s.flags.intro=true;
    delete s.won;
    $('dialogue').hidden=true; $('spots').hidden=false; $('hud').hidden=false;
    Field.react(null); save();
    refresh();
    if(node.end){Sound.play('level');return ending();}
    if(node.battle){
      Sound.bg('battle');
      Battle.start(s,node.battle,()=>{
        s.won=node.battle;save();
        Sound.bg(s.map);dialogue(Story.afterBattle(s,s.won));
      },()=>{Sound.bg(s.map);refresh();});
    }
  }
  $('dialogue').onclick=()=>advance();
  $('start').onclick=enter;
  $('listen').onclick=()=>gallery();
  $('reset').onclick=reset;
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
  $('inventory').onclick=()=>{
    Sound.play('bag');
    modal('隨身行囊');
    add('b',main,'銅錢　'+s.coins+' 文');
    const items={potion:'金瘡藥 · 戰鬥中療傷',herb:'止血草 · 可為小獸包紮',fish:'魚乾 · 小獸的最愛',sword:'生鏽鐵劍 · 長風攻擊＋6'};
    for(const [id,label] of Object.entries(items)){
      const row=add('div',main,'','row');
      add('span',row,label); add('b',row,'× '+s.bag[id]);
    }
    add('p',main,s.bag.sword?'鐵劍已掛在腰間，劍穗打著娘教過的雙結。':'鎮上的陸鐵匠收了把有來歷的劍。');
  };
  $('journal').onclick=()=>{
    modal('青溪見聞');
    const q=Story.quest(s);
    add('b',main,'◆ '+q.title);add('p',main,q.hint);
    button(main,s.stage===9?'回顧旅程':'動身前往',()=>{close();$('track').click();},'gilt');
    if(s.flags.askedCat&&!s.flags.reward)add('p',main,s.flags.cat?'把糯米抱回去找小滿。':'小滿在找一隻愛吃的白貓。');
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
    const night=$('cover').hidden&&s?.map==='woods';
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
})();
