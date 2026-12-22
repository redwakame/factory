// 角色面板與實戰共用資料。戰鬥只更新這一仗的副本，取勝離場時才結算。
(() => {
  'use strict';
  const {stats,progress,total,earned,limits}=window.Growth;
  const roster = [
    {id:'shen',name:'沈長風',school:'劍術',role:'劍客',speed:112,defense:12,hit:24,slash:'slash1'},
    {id:'zi',name:'唐紫鈴',school:'奇術',role:'喚靈師',speed:106,defense:7,hit:17,slash:'seal'},
    {id:'su',name:'蘇晚晴',school:'法術',role:'醫仙',speed:98,defense:4,hit:14,slash:'water'},
    {id:'ye',name:'葉紅綾',school:'盾武',role:'南嶺盾衛',speed:90,defense:28,hit:19,slash:'twins'}
  ];
  // One line per technique. Each new rank replaces the previous rank.
  function line(id,levels,names,costs,cue,values) {
    const titles=names.split(' ');
    return levels.map((level,i)=>({
      id,level,name:titles[i],rank:i+1,cost:costs[i],cue,...values(i)
    }));
  }
  const strike=(id,levels,names,costs,cue,powers,element,extra=()=>({}))=>
    line(id,levels,names,costs,cue,i=>({power:powers[i],element,...extra(i)}));
  const recover=(id,levels,names,costs,field,percent,group=false)=>
    line(id,levels,names,costs,'heal',i=>({targeted:!group,group,[field]:percent[i]}));
  const minor={id:'heal',level:1,name:'調息術',cost:4,rank:1,cue:'heal',self:true,healPct:15};
  const swordPower=490;
  const stonePower=bonus=>Math.round((swordPower+bonus)*5*9/100);
  const paths={
    shen:[
      strike('azure',[1,7,19,33],'青霄劍 流雲一線 斷岳劍 一劍開天',[6,10,16,23],'jade',[48,68,104,154],'金'),
      strike('tide',[1,11,23,38],'潮生疊浪 飛瀑回瀾 九曲潮音 滄海歸墟',[10,16,26,36],'slash3',[80,128,192,314],'水'),
      strike('riposte',[2,13,25,41],'橫舟式 攬月式 松風守渡 劍鎮長江',[7,12,18,26],'slash2',[28,57,108,158],'木',
        i=>({barrier:[20,30,45,60][i]})),
      strike('solitary',[40],'獨孤神劍',[42],'slash3',[360],'金',()=>({marks:2})),
      strike('deity',[48],'劍神',[56],'thunder',[swordPower],'金',()=>({barrier:65}))
    ],
    zi:[
      strike('seal',[1,9,20,34],'破甲符 透骨符 裂岩符 破軍天印',[6,12,20,29],'fire',[26,51,91,145],'火',
        i=>({marks:[2,2,3,4][i]})),
      strike('summon',[1,10,24,39],'召靈・霜狐 召靈・靈狐 召靈・月狐 召靈・九尾',[12,21,34,48],'ice',[66,119,185,294],'水'),
      strike('bell',[2,12,26,40],'引靈鈴 和鳴鈴 雙星照夜 萬籟歸心',[7,13,23,32],'seal',[18,38,69,112],'金',
        i=>({grant:[8,15,26,38][i]}))
    ],
    su:[
      strike('dew',[1,9,21,36],'凝露訣 寒泉刺 霜華刃 玄冰落星',[6,11,18,28],'water',[34,64,96,184],'水'),
      recover('spring',[1,8,18,32],'回春術 青囊引 玉露回元 百脈歸春',[6,14,25,38],'healPct',[25,45,70,100]),
      strike('stone',[2,12,24,38],'碎岩訣 石筍陣 地脈震 千峰墜',[7,12,20,30],'earth',[38,65,139,199],'土'),
      strike('flame',[4,15,27,40],'燈火訣 紅蓮火 赤霞焚雲 朱雀燎原',[9,16,30,46],'fire',[44,80,167,315],'火'),
      recover('revive',[6,16,28,42],'引魂燈 續命蓮 返魂引 九轉還陽',[18,32,48,64],'revivePct',[35,65,80,100]),
      strike('vine',[7,17,29,41],'青藤訣 飛葉刃 翠竹破陣 萬木驚春',[10,16,24,32],'leaves',[49,84,153,215],'木'),
      strike('needle',[10,20,30,44],'銀針訣 金芒穿穴 流星引 霄漢千鋒',[12,18,25,34],'thunder',[60,93,156,224],'金'),
      recover('rain',[14,25,37,45],'杏花雨 甘霖落 碧海生煙 春滿人間',[24,35,52,68],'healPct',[15,25,40,55],true),
      recover('rebirth',[46,50],'長明歸渡 眾燈同明',[79,108],'revivePct',[35,65],true)
    ],
    ye:[
      strike('bash',[1,8,19,35],'破陣盾 震山盾 裂城勢 千軍辟易',[5,8,14,19],'stone',[40,67,131,192],'金',
        i=>({barrier:[15,20,25,35][i]})),
      strike('ward',[1,12,23,39],'金城陣 雁門關 鐵壁長城 山河不動',[6,10,16,22],'guard',[25,47,86,129],'土',
        i=>({ward:[50,55,60,70][i]})),
      strike('cover',[2,14,26,41],'回身援護 攬月回鋒 橫盾拒馬 萬夫莫開',[7,12,19,26],'twins',[23,46,88,150],'火',
        i=>({riposte:[28,48,82,137][i],barrier:[25,30,40,50][i]}))
    ]
  };
  // Each ultimate has its own story gate. Previews never call duel.turn().
  for(const [id,move] of [
    ['zi',strike('thunderGod',[48],'召雷神',[74],'thunder',[390],'金',()=>({marks:3}))],
    ['su',strike('nuwa',[48],'女媧補天',[96],'jade',[stonePower(0)],'五彩',()=>({blessing:3,healPct:50}))],
    ['ye',strike('warGod',[48],'武神鎮岳',[48],'golem',[325],'土',()=>({ward:80}))]
  ])paths[id].push(move);
  const gods={shen:'劍神',zi:'雷神',su:'女媧',ye:'武神'};
  for(const [id,lines] of Object.entries(paths)){
    const move=lines.flat().find(a=>a.level===48);
    move.ultimate=id;

  }
  function describe(a){
    const suffix=a.ultimate?'。每場限一次':'';

    if(a.power){
      let s=a.element+'屬性，造成 '+a.power+' 點傷害';
      if(a.blessing)s='五色石合擊 '+a.power+' 點（同級劍神的 45%），全體存活隊員回復 50% 最大氣血。攻擊、防禦各 +10%，速度 +20%，持續 3 回合';
      if(a.barrier)s+='，自己下次受擊減傷 '+a.barrier+'%';
      if(a.marks)s+='，後 '+a.marks+' 擊必定暴擊';
      if(a.grant)s+='，靈力缺口最大的另一位隊友回 '+a.grant+' 靈力';
      if(a.ward)s+='，敵人下次出手時全隊減傷 '+a.ward+'%';
      if(a.riposte)s+='，攔截敵人下一次單體攻擊，受擊後若仍站立則反擊 '+a.riposte+' 點';
      return s+suffix;
    }
    if(a.revivePct)return '救起'+(a.group?'所有':'一名')+'倒地隊員，恢復 '+a.revivePct+'% 氣血';
    const effects=[];
    if(a.healPct)effects.push('恢復 '+a.healPct+'% 氣血');
    if(a.restoreQi)effects.push('回復 '+a.restoreQi+' 靈力');
    if(a.shield)effects.push('下次受擊減傷 '+a.shield+'%');
    return (a.self?'僅自己':a.group?'全體清醒隊員':'一名清醒隊員')+effects.join('，')+suffix;
  }
  // Optional discoveries are keyed by saved story facts, never by XP.
  const discoveries=[
    ['zi','fox','留心林中受傷的小獸。',strike('foxLight',[1],'狐火引',[5],'ice',[24],'水',()=>({grant:6}))],
    ['shen','chest','山神祠的暗號似乎還有用處。',strike('ring',[1],'叩泉式',[9],'slash2',[54],'金',()=>({marks:1}))]
  ];
  for(const [id,flag,hint,line] of discoveries){
    Object.assign(line[0],{secret:flag,hint});
    paths[id].push(line);
  }
  // Chapters after the demo are a roadmap. Event flags are never awarded by
  // browsing the book. The names here also document where each scroll belongs.
  const lessons={
    azure:['','紅燭祠試劍','雁門破樁','燈市擂台'],
    tide:['','鏡月湖觀潮','青丘逆流渡','護送證人過河'],
    riposte:['','藥谷護送藥車','山莊守劍試煉','守渡口第一陣'],
    seal:['','湖城拓印','雁門解軍符','燈會揭偽契'],
    summon:['','解救湖畔白狐','青丘認親','皇城解狐印'],
    bell:['','湖底尋回銅舌','聆聽劍鳴','殿前還鈴'],
    dew:['','鏡湖採露','青丘霜夜','收集燈上寒霜'],
    stone:['','破湖底石門','狐山解石陣','皇城地道尋碑'],
    flame:['借灶火煉藥','藥谷看守丹爐','山莊淬火','熄滅皇城丹火'],
    vine:['救治採藥人','雁門育藥苗','舊橋接藤','三陣護根'],
    needle:['取回銀針','雁門拔箭','雨中縫傷','命祭封脈'],
    spring:['','紅燭村出診','雁門救治傷兵','舊橋分藥'],
    revive:['守夜續燈','藥谷喚醒病人','劍塚引魂','命祭接續心脈'],
    rain:['義診分藥','山莊施藥','救助城外災民','忘川同渡'],
    rebirth:['渡口守燈','燭龍試煉'],
    bash:['','破開轎門','守雁門','燈市護送百姓'],
    ward:['','湖城護船','青丘守宴','皇城護證'],
    cover:['','藥谷護擔架','山莊鍛盾','三陣斷後'],
    warGod:['守完三陣再斷後護渡'],thunderGod:['合奏父母留下的雷鼓譜'],nuwa:['用眾人的記憶補好渡口裂隙'],
    solitary:['完成問心試劍與皇城護證'],deity:['習得獨孤神劍後守住忘川渡口']
  };
  function requirement(a){
    if(a.secret)return a.secret==='fox'?'助白狐脫困':'解開山神祠木匣';
    if(a.level===1)return '初始招式';
    if(a.level===2)return '解開霧狼的官符';
    const chapter=a.level>48?'通關後':'第'+Math.max(2,Math.ceil(a.level/4))+'章';
    return '等級 '+a.level+' · '+chapter+' · '+lessons[a.id][a.rank-1];
  }
  function learned(a,level,progress){
    if(a.secret)return Boolean(progress?.flags?.[a.secret]);
    if(!progress)return a.level<=level;
    if(a.level===1)return true;
    if(a.level===2)return progress.stage>=7;
    if(level<a.level||progress.stage<7||!progress.flags)return false;
    return progress.flags['lesson_'+a.id+'_'+a.rank]===true;
  }
  function skillsFor(id,level,bonus=0,progress){
    const known=[];
    for(const ranks of paths[id]){
      // Group spells branch from their single-target counterparts.
      if(ranks[0].id==='deity'&&!known.some(a=>a.id==='solitary'))continue;
      if(ranks[0].id==='rain'&&!known.some(a=>a.id==='spring'&&a.rank>=2))continue;
      if(ranks[0].id==='rebirth'&&!known.some(a=>a.id==='revive'&&a.rank===4))continue;
      let best;
      for(const step of ranks){
        if(!learned(step,level,progress))break;
        best=step;
      }
      if(best)known.push(best);
    }
    return [...known,minor].map(a=>{
      const skill={...a};
      if(a.blessing)skill.power=stonePower(bonus);
      else if(a.power)skill.power+=bonus;
      return {...skill,desc:describe(skill)};
    });
  }
  const grades=['初品','良品','上品','極品'];
  const items={};
  function remedies(base,family,names,effects){
    names.split(' ').forEach((name,i)=>{
      const id=i?base+(i+1):base;
      const image='item-'+(base==='talisman'?'ward':base), icon=image+(base==='potion'?'.webp':'.svg');
      const item={id,name,family,grade:grades[i],image,icon,item:true,targeted:true,...effects(i)};
      item.info=item.desc=describe(item);
      items[id]=item;
    });
  }
  remedies('potion','療傷','金瘡藥 玉肌散 化瘀膏 天香續命膏',i=>({healPct:[35,55,80,100][i]}));
  remedies('qi','回靈','回靈露 清心露 碧泉露 天心玉露',i=>({restoreQi:[24,60,130,260][i],shield:i===3?25:0}));
  remedies('soul','復活','還魂散 續魂丹 引魂香 九轉回生丹',i=>({revivePct:[35,65,80,100][i]}));
  remedies('mix','氣血與靈力','雙回丹 和氣丹 陰陽玉丸 乾坤雙生丹',i=>({healPct:[20,35,55,80][i],restoreQi:[12,30,70,150][i]}));
  remedies('talisman','護身','護身符 銅牆符 玄甲符 不動明王符',i=>({shield:[25,40,60,80][i]}));
  Object.assign(items,{
    herb:{name:'止血草',image:'prop-herb',grade:'初品藥材',info:'可為小獸包紮'},
    fish:{name:'魚乾',image:'item-fish',grade:'初品食材',info:'小獸的最愛'},
    sword:{name:'生鏽鐵劍',image:'item-sword',grade:'初品裝備',info:'長風攻擊＋6'},
    fur:{name:'霧絨',image:'item-fur',grade:'良品材料',info:'沾著山霧的柔絨，可作襯裡'},
    token:{name:'白夜信物',image:'item-token',grade:'唯一信物',info:'白玉刻成的狼，見證洞前之約'},
    crystal:{name:'月魄晶',image:'item-crystal',grade:'上品材料',info:'封存月光的稀有晶石'}
  });
  const supplies={soul:1,qi:1,mix:1,talisman:1};
  const stat = (v,max,min=0)=>Number.isInteger(v)&&v>=min&&v<=max?v:max;
  const loot={
    scout:{level:1,xp:60,rolls:[['potion',2,100],['fur',1,100],['herb',1,35]]},
    king:{level:2,xp:90,rolls:[['token',1,100],['crystal',1,25]]}
  };
  // A named fight is unique in this chapter. Record its survivors and rolls once.
  function settle(s,kind,standing,rand=Math.random){
    const rule=loot[kind];
    if(!rule || s.awards?.[kind])return;
    const lineup=heroes(s).filter(h=>s.party.includes(h.id)&&standing.includes(h.id));
    if(!lineup.length)return;
    const drops=rule.rolls.filter(([, ,p])=>p===100||rand()*100<p)
      .map(([id,qty,chance])=>({id,qty,chance,...items[id]}));
    const xp=rule.xp;
    const team=lineup.map(h=>{
      const before=total(h.level)+h.xp;
      const gain=Math.min(earned(xp,h.level,rule.level),total(limits.level)-before);
      const next=progress(before+gain);
      return {id:h.id,name:h.name,...next,gain,leveled:next.level>h.level};
    });
    for(const drop of drops)s.bag[drop.id]=(s.bag[drop.id]||0)+drop.qty;
    s.awards??={};
    return s.awards[kind]={xp,team,drops};
  }
  // Slots are relative to each side: column 0 is nearest the opponent.
  const rows=[{name:'前排',out:120,in:120},{name:'中排',out:100,in:100},{name:'後排',out:80,in:80}];
  const rankAt=unit=>rows[Math.floor(unit.slot/3)];
  function formation(s){
    const defaults={shen:2,zi:6,su:8,ye:1},assigned={},taken=new Set();
    const order=Object.keys(defaults);
    for(const id of order){
      const n=s.formation?.[id];
      if(Number.isInteger(n)&&n>=0&&n<9&&!taken.has(n)){
        assigned[id]=n;taken.add(n);
      }
    }
    for(const id of order)if(assigned[id]===undefined){
      const preferred=defaults[id];
      const col=preferred-preferred%3;
      const n=[preferred,col,col+1,col+2,4,3,5,1,0,2,7,6,8].find(i=>!taken.has(i));
      assigned[id]=n;taken.add(n);
    }
    return assigned;
  }
  // 舊戰報每人拿固定經驗。新版依各自等差結算，重讀時不可用現在等級重新折算。
  function experience(s,id){
    const extra=s.experience?.[id];
    let sum=Number.isSafeInteger(extra)&&extra>0?Math.min(extra,total(limits.level)):0;
    for(const [kind,rule] of Object.entries(loot)){
      const member=s.awards?.[kind]?.team?.find(a=>a.id===id);
      if(member)sum+=stat(member.gain,rule.xp);
    }
    return sum;
  }
  function capacity(s,id){
    const sum=key=>[s.relics?.[id],s.equipment?.[id]].reduce((n,part)=>{
      const value=part?.[key];
      return Number.isSafeInteger(value)&&value>0?n+Math.min(value,limits[key]):n;
    },0);
    return {hp:sum('hp'),mp:sum('mp')};
  }
  function heroes(s) {
    const slots=formation(s);
    return roster.map(h=>{
      const saved=s.vitals?.[h.id];
      const growth=progress(experience(s,h.id));
      const {level}=growth;
      const {max,maxQi}=stats(h.id,level,capacity(s,h.id));
      const bonus=(h.id==='shen'&&s.bag.sword?6:0)+2*(level-1);
      const skills=skillsFor(h.id,level,bonus,s.stage===undefined?undefined:s);
      // 舊三格存檔只在讀取角色時換算。戰後或投宿才寫入新制，不改舊存檔槽。
      const qi=saved?.mpVersion===2?stat(saved.qi,maxQi):Math.round(stat(saved?.qi,3)*maxQi/3);
      return {...h,slot:slots[h.id],...growth,max,hp:stat(saved?.hp,max,1),maxQi,qi,hit:h.hit+bonus,skills};
    });
  }
  function rest(s) {
    s.vitals=Object.fromEntries(heroes(s).map(h=>[h.id,{hp:h.max,qi:h.maxQi,mpVersion:2}]));
  }
  function duel(s,kind,practice=false) {
    const boss=kind==='king';
    const finale=practice && Number.isInteger(practice.level);
    const trialLevel=finale?Math.max(40,Math.min(limits.level,practice.level)):48;
    const enemy={slot:4,id:boss?'king':'wolf',name:boss?'霧林狼王':'巡林霧狼',max:boss?560:208,weakness:boss?'土':'金'};
    Object.assign(enemy,{level:practice?49:boss?2:1,speed:boss?118:84});
    if(practice){enemy.max=3100;enemy.name='白夜幻象';}
    if(finale)Object.assign(enemy,{level:50,max:13800,name:'白夜・終戰'});
    enemy.hp=enemy.max;
    const team=heroes(s);
    if(practice)for(const h of team){
      const bonus=2*(trialLevel-1);
      const base=roster.find(member=>member.id===h.id);
      const {max,maxQi}=stats(h.id,trialLevel);
      Object.assign(h,{...progress(total(trialLevel)),max,hp:max,maxQi,qi:maxQi,skills:skillsFor(h.id,trialLevel,bonus),hit:base.hit+bonus});
    }
    const d={enemy,team,current:0,round:1,marks:0,ward:false};
    // Lock level advantage at entry. Never promote a side because a slower ally fell.
    const meanLevel=team.reduce((sum,h)=>sum+h.level,0)/team.length;
    const lead=Math.sign(meanLevel-enemy.level);
    const acted=new Set();
    d.advantage=u=>u===enemy?lead<0:lead>0;
    d.blessed=u=>u.hp>0 && u.until>=d.round;
    d.speed=u=>Math.round(u.speed*(d.advantage(u)?1.1:1)*(d.blessed(u)?1.2:1)*10)/10;
    d.order=()=>{
      const pending=[...team,enemy].filter(u=>u.hp>0&&!acted.has(u));
      pending.sort((a,b)=>d.speed(b)-d.speed(a)||Number(d.advantage(b))-Number(d.advantage(a)));
      // The higher side opens. An actual haste effect may beat even that opener.
      if(!acted.size && lead){
        const first=pending.find(d.advantage);
        if(first && !pending.some(u=>!d.advantage(u)&&d.blessed(u)&&d.speed(u)>d.speed(first))){
          pending.splice(pending.indexOf(first),1);
          pending.unshift(first);
        }
      }
      return pending;
    };
    d.acted=u=>acted.has(u);
    d.advance=unit=>{
      if(unit)acted.add(unit);
      const next=d.order()[0];
      if(next&&next!==enemy)d.current=team.indexOf(next);
      return next;
    };
    // Enemy and ally grids use the same slot order. Lock a telegraphed
    // target until the round ends, even if a fallen fighter is revived.
    let lockedTarget;
    d.intent=(forecast=false)=>{
      const round=d.round+Number(forecast&&acted.has(enemy));
      const factor=rankAt(enemy).out/100;
      if(round%2===0)return {aoe:true,label:'月影裂風',power:finale?335:boss?52:30};
      const back=round%4===3;
      const slots=back?[7,6,8,4,3,5,1,0,2]:[1,0,2,4,3,5,7,6,8];
      if(!lockedTarget?.hp||forecast&&acted.has(enemy))lockedTarget=slots.map(n=>team.find(h=>h.slot===n&&h.hp>0)).find(Boolean);
      const breach=finale&&!back;
      return {target:lockedTarget,breach,power:Math.round((finale?580:boss?67:35)*factor),label:breach?'破甲突襲':back?'後排奇襲':'前排突襲'};
    };
    const current=()=>team[d.current];
    d.skill=id=>current()?.skills.find(a=>a.id===id);
    const stock=new Map();
    d.consumables=Object.values(items).filter(a=>a.item&&s.bag[a.id]>0);
    for(const a of d.consumables)stock.set(a.id,s.bag[a.id]);
    d.count=id=>stock.get(id)||0;
    Object.defineProperty(d,'stock',{get:()=>d.count('potion')});
    d.spent=()=>d.consumables.filter(a=>d.count(a.id)<s.bag[a.id])
      .map(a=>a.name+' × '+(s.bag[a.id]-d.count(a.id))).join('、');
    const action=id=>d.skill(id)||d.consumables.find(a=>a.id===id);
    function eligible(h,a){
      if(!a||!team.includes(h)||a.self&&h!==current())return false;
      if(a.revivePct)return h.hp===0;
      return h.hp>0&&Boolean((a.healPct&&h.hp<h.max)||(a.restoreQi&&h.qi<h.maxQi)||
        (a.shield&&a.shield>(h.shield||0)));
    }
    d.canHeal=(h,id)=>eligible(h,action(id));
    d.canUse=a=>Boolean(a&&current()?.hp&&enemy.hp&&a===action(a.id)&&!(a.ultimate&&current().ultimateSpent)&&
      (a.item?d.count(a.id)>0:current().qi>=a.cost)&&
      (a.power||team.some(h=>eligible(h,a))));
    const mend=(target,hp)=>{
      const change=Math.min(hp,target.max-target.hp);
      target.hp+=change;
      return {target,change,fx:'heal'};
    };
    const wound=(target,hp,fx)=>{
      const change=Math.min(hp,target.hp);
      target.hp-=change;
      return {target,change,fx};
    };
    function restore(target,a){
      const list=[];
      const pct=a.revivePct||a.healPct;
      if(pct&&target.hp<target.max)list.push(mend(target,Math.ceil(target.max*pct/100)));
      if(a.restoreQi&&target.qi<target.maxQi){
        const change=Math.min(target.maxQi-target.qi,a.restoreQi);
        target.qi+=change;
        list.push({target,change,fx:'qi'});
      }
      if(a.shield>(target.shield||0)){
        target.shield=a.shield;
        list.push({target,change:a.shield,fx:'shield'});
      }
      return list;
    }
    d.turn=(id,target)=>{
      const h=current();
      if(!h?.hp||!enemy.hp)return [];
      if(id==='guard'){
        h.guard=true;
        h.qi=Math.min(h.maxQi,h.qi+Math.ceil(h.maxQi*.15));
        return [];
      }
      if(id==='wait'){
        h.waiting=true;
        return [];
      }
      const spell=action(id);
      if(spell){
        if(!d.canUse(spell))return [];
        if(!spell.power){
          if(spell.self && target===undefined)target=h;
          const targets=(spell.group?team:[target]).filter(t=>eligible(t,spell));
          if(!targets.length)return [];
          if(spell.ultimate)h.ultimateSpent=true;
          if(spell.item)stock.set(id,d.count(id)-1);
          else h.qi-=spell.cost;
          return targets.flatMap(t=>restore(t,spell));
        }
        if(spell.ultimate)h.ultimateSpent=true;
        h.qi-=spell.cost;
      }else if(id==='attack'){
        h.qi=Math.min(h.maxQi,h.qi+1);
      }else return [];
      const crit=d.marks>0;
      const normal=h.hit*rankAt(h).out/100*rankAt(enemy).in/100;
      const weak=spell?.element===enemy.weakness;
      const mastery=1+Math.max(0,h.level-40)*.026;
      const damage=Math.round((spell?.power??normal)*(finale?mastery:1)*(crit?1.5:1)*(weak?1.25:1)*(d.blessed(h)?1.1:1));
      if(crit)d.marks--;
      if(spell?.marks)d.marks=spell.marks;
      if(spell?.ward)d.ward=spell.ward;
      if(spell?.riposte){h.cover=true;h.riposte=spell.riposte;}
      const result=[wound(enemy,damage,crit?'crit':'slash')];
      if(spell?.blessing){
        for(const ally of team.filter(t=>t.hp>0)){
          result.push(...restore(ally,spell));
          ally.until=d.round+spell.blessing-1;
        }
      }
      if(spell?.barrier)result.push(...restore(h,{shield:spell.barrier}));
      if(spell?.grant){
        const ally=team.filter(t=>t!==h&&t.hp>0&&t.qi<t.maxQi)
          .sort((a,b)=>(b.maxQi-b.qi)-(a.maxQi-a.qi))[0];
        if(ally)result.push(...restore(ally,{restoreQi:spell.grant}));
      }
      return result;
    };
    d.counter=plan=>{
      const cover=team.find(h=>h.hp>0&&h.cover);
      const targets=plan.aoe?team.filter(h=>h.hp>0):[cover||plan.target];
      const result=[];
      for(const h of targets){
        if(!h?.hp)continue;
        const reduction=(h.guard ? .3 : 1)*(100-d.ward)/100*(100-(h.shield||0))/100;
        // 破甲只折半該擊的防禦，不抹掉高等角色的等級優勢。
        const gap=Math.max(h.level-enemy.level,0);
        const resistance=1+gap*.045+gap*gap*.004;
        const defense=h.defense*(d.blessed(h)?1.1:1)*(plan.breach ? .5 : 1);
        const power=plan.power*rankAt(h).in/100*(100-defense)/100;
        h.shield=0;
        result.push(wound(h,Math.max(1,Math.round(power*reduction/resistance)),reduction<1?'block':'wound'));
      }
      if(cover?.hp&&cover.riposte&&targets.includes(cover)){
        result.push(wound(enemy,Math.round(cover.riposte*(d.blessed(cover)?1.1:1)),'slash'));
        cover.riposte=0;
      }
      // Ward and guard cast after the enemy moved must survive the round boundary.
      d.ward=false;
      for(const h of team){h.cover=false;h.riposte=0;}
      for(const h of targets)if(h)h.guard=false;
      return result;
    };
    d.beginRound=()=>{
      const changes=[];
      d.round++;
      enemy.slot=[4,1,7,2,0,5,8,3,6][(d.round-1)%9];
      lockedTarget=null;
      acted.clear();
      for(const h of team){
        if(h.waiting&&h.hp)changes.push(mend(h,Math.max(12,Math.ceil(h.max*.05))));
        h.waiting=false;
      }
      d.current=team.findIndex(h=>h.hp>0);
      return changes;
    };
    d.commit=()=>{
      if(practice||enemy.hp)return;
      for(const [id,n] of stock)s.bag[id]=n;
      s.vitals=Object.fromEntries(team.map(h=>[h.id,{hp:Math.max(1,h.hp),qi:h.qi,mpVersion:2}]));
    };
    return d;
  }
  window.Rules=Object.freeze({heroes,rest,duel,settle,items,potion:items.potion,supplies,skillsFor,paths,describe,requirement,rows,formation,gods});
})();
