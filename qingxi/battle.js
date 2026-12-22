// 畫面負責互動及演出，數值變動交給 rules.js。
(() => {
  'use strict';
  const symbols = {
    wait:'<path d="M16 26Q4 23 4 12q9 0 12 11 3-11 12-11 0 11-12 14ZM11 13l5-9 5 9M4 25q5 4 12 1 7 3 12-1"/>',
    attack:'<path d="M9 19L24 4l4-1-1 5-15 14Z" fill="currentColor" fill-opacity=".28"/><path d="m12 19 11-11M6 17l9 9M10 21l-6 6M3 26l3 3M8 23l2 2"/>',
    cast:'<path d="M16 25Q4 17 16 3q12 14 0 22Z" fill="currentColor" fill-opacity=".32"/><path d="M16 25Q3 25 3 13l7 3M16 25q13 0 13-12l-7 3M16 23v-9M4 26q12 5 24 0"/>',
    guard:'<path d="M5 6q5 1 11-3 6 4 11 3-1 17-11 23Q6 23 5 6Z" fill="currentColor" fill-opacity=".22"/><path d="m16 9-4 6 4 7 4-7Z"/>',
    potion:'<path d="m12 4 8 0-1 5q6 5 2 8c12 11-5 12-5 12s-17-1-5-12q-4-3 2-8Z" fill="currentColor" fill-opacity=".27"/><path d="M10 4h12M10 17h13l5 5M23 17l6 1M14 21q-3 2-1 4"/>'
  };
  const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
  let serial = 0;
  function start(s,kind,onWin,onRetryExit,settle,practice=false) {
    const ticket = ++serial;
    let root = document.getElementById('battle');
    if (!root) {
      root = document.createElement('div');
      root.id = 'battle';
      document.body.append(root);
    }
    const boss = kind === 'king';

    const d=Rules.duel(s,kind,practice);
    const {enemy,team:heroes}=d;
    const sealCount=boss?3:1;
    const seals=()=>Math.ceil(enemy.hp*sealCount/enemy.max);
    let locked=true, chooser=null, foeMoving=false;
    const play = id => window.Sound?.play(id);
    const voice = (h,clip) => window.Sound?.voice(h.id,clip);
    const make = (tag,parent,cls,label='') => {
      const node = document.createElement(tag);
      node.className = 'bt-'+cls;
      if (label) node.textContent = label;
      parent.append(node);
      return node;
    };
    function picture(parent,path) {
      const node = make('img',parent,'img');
      node.alt = '';
      node.draggable = false;
      node.src = 'art/'+path+'.webp';
      return node;
    }
    function button(parent,cls,label,fn) {
      const el = make('button',parent,cls,label);
      el.type = 'button';
      el.onclick = fn;
      return el;
    }
    function bar(parent) {
      return make('i',make('div',parent,'track'),'fill');
    }
    function toggle(el,name,active) { el.classList.toggle('bt-'+name,Boolean(active)); }
    root.replaceChildren();
    root.hidden = false;
    root.setAttribute('aria-label','霧林戰鬥');
    const scene = make('div',root,'scene');
    const retreat = button(root,'retreat','撤退',()=>{if (!locked) finish('leave');});
    const banner = make('div',root,'banner');
    const phase = make('b',banner,'phase');
    const title = make('div',banner,'title');
    make('span',title,'name',enemy.name+' · '+enemy.level+'級');
    const marksBox = make('span',title,'seals');
    const diamonds = Array.from({length:sealCount},()=>make('i',marksBox,'sigil'));
    const value = make('span',title,'number');
    const poise = bar(banner);
    const warning = make('div',banner,'warning');
    const {place}=Formation;
    const fields=[false,true].map(hostile=>Array.from({length:9},(_,slot)=>{
      const cell=make('i',scene,'cell');
      cell.setAttribute('aria-hidden','true');
      cell.dataset.side=hostile?'enemy':'party';
      place(cell,slot,hostile);
      return cell;
    }));
    for (const h of [...heroes,enemy]) {
      const fig = h.fig = make('div',scene,'figure');
      fig.dataset.role = h.id;
      const stand = make('div',fig,'stand');
      if(h===enemy)picture(stand,'b-'+h.id);
      else make('span',stand,'poses').setAttribute('aria-hidden','true');
      h.flag = make('span',fig,'flag');
    }
    const hud = make('div',root,'hud');
    const group = make('div',hud,'party');
    for (const h of heroes) {
      const tile = h.tile = make('div',group,'tile');
      picture(make('div',tile,'portrait'),'p-'+h.id);
      make('div',tile,'person',h.name);
      h.health = bar(tile);
      h.num = make('div',tile,'health');
      h.mp=bar(tile);
      h.mp.parentElement.classList.add('bt-mana');
      h.mpNum=make('div',tile,'mp');
    }
    const panel=make('div',hud,'control');
    const event=make('div',panel,'event');
    event.setAttribute('role','status');
    const status=make('div',panel,'status');
    const help=make('div',panel,'help');
    const commands=make('div',panel,'commands');
    const labels={},buttons={};
    const names={attack:'攻擊',cast:'技能',guard:'防禦',potion:'道具',wait:'待命'};
    const hints={
      attack:'攻擊恢復 1 靈力',
      guard:'自身減傷七成，回復 15% MP',
      wait:'下回合開始時，若未倒地恢復 5% 氣血，至少 12 點',
      potion:'查看戰鬥中可用的道具'
    };
    for(const key of Object.keys(names)){
      const cmd=buttons[key]=button(commands,'cmd','',()=>select(key));
      cmd.dataset.cmd=key;
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('aria-hidden','true');
      svg.setAttribute('viewBox','0 0 32 32');
      svg.innerHTML=symbols[key];
      cmd.append(svg);
      labels[key]=make('span',cmd,'label',names[key]);
      cmd.title=hints[key]||'查看招式';
    }
    const valid=()=>ticket===serial&&!root.hidden;
    // 一次只演一名隊員的動作。換回合時由實際狀態接手，不從上一個動畫猜姿勢。
    let performing=null;
    function stance(a){
      if(!a.hp)return 'down';
      if(a===performing)return a.fig.dataset.pose;
      if(!locked&&a===heroes[d.current])return chooser?'aim':'ready';
      if(a.guard||a.cover||a.riposte)return 'guard';
      return a.waiting?'rest':'idle';
    }
    function paint(){
      const h=heroes[d.current],plan=d.intent(true);
      phase.textContent='第 '+d.round+' 回合';
      poise.style.width=enemy.hp/enemy.max*100+'%';
      value.textContent='速'+d.speed(enemy)+' · '+enemy.hp;
      marksBox.setAttribute('aria-label','剩餘 '+seals()+' 道符');
      diamonds.forEach((stone,i)=>toggle(stone,'broken',i>=seals()));
      const cover=!plan.aoe&&heroes.find(a=>a.hp&&a.cover&&a!==plan.target);
      const label=plan.label||(plan.aoe?'蓄力群攻':'突襲');
      warning.textContent=(d.acted(enemy)?'下輪 ':'')+label+' · '+(plan.aoe?(d.ward?'金城陣減傷 '+d.ward+'%':'金城陣或防禦'):
        cover?cover.name+'攔截':plan.target?.name||'我方');
      toggle(warning,'danger',plan.aoe&&!d.ward);
      enemy.fig.dataset.pose=foeMoving?'ready':'idle';
      enemy.flag.textContent=d.marks?'破甲 × '+d.marks:'';
      for(const cells of fields)for(const cell of cells)cell.classList.remove('bt-occupied','bt-threat');
      for(const member of [...heroes,enemy]){
        const hostile=member===enemy;
        place(member.fig,member.slot,hostile);
        const cell=fields[hostile?1:0][member.slot];
        cell.classList.add('bt-occupied');
        toggle(cell,'threat',!hostile&&member.hp&&(plan.aoe||member===(cover||plan.target)));
      }
      for(const a of heroes){
        a.health.style.width=100*a.hp/a.max+'%';
        a.num.textContent=a.hp+' / '+a.max;
        a.fig.dataset.pose=stance(a);
        const condition=a.cover?'攔截':a.riposte?'反擊':a.guard?'防禦':a.waiting?'待命':d.ward?'護陣':'';
        const effects=[condition,a.shield?'盾'+a.shield+'%':'',d.blessed(a)?'媧'+(a.until-d.round+1):''].filter(Boolean);
        const short={'攔截':'截','反擊':'反','防禦':'守','待命':'息','護陣':'陣'};
        a.flag.textContent=!a.hp?'倒地':effects.length<=1?effects.join(''):effects.map(x=>short[x]||x[0]).join('');
        a.tile.title=[a.name,'速度 '+d.speed(a),d.blessed(a)?'攻防各 +10%　速度 +20%':'',...effects,a.riposte?'反擊 '+a.riposte:''].filter(Boolean).join(' · ');
        a.mp.style.width=100*a.qi/a.maxQi+'%';
        a.mpNum.textContent='MP '+a.qi+'/'+a.maxQi;
        a.tile.setAttribute('aria-label',a.tile.title+'，氣血 '+a.num.textContent+'，靈力 '+a.qi+' / '+a.maxQi);
        for(const node of [a.fig,a.tile]){
          toggle(node,'active',a===h&&a.hp&&!foeMoving&&(!locked||a===performing));
          toggle(node,'down',!a.hp);
        }
      }
      status.textContent=h.name+' · 速'+d.speed(h)+' · MP '+h.qi+'/'+h.maxQi;
      help.textContent=d.order().map(a=>a===enemy?'狼':a.name.slice(1)).join(' › ');
      if(d.blessed(h))help.textContent='攻防 +10% · 速度 +20% · 剩 '+(h.until-d.round+1)+' 回合';
      labels.cast.textContent=h.school;
      buttons.cast.setAttribute('aria-label','技能・'+h.school);
      buttons.cast.title='技能・'+h.school;
      for(const cmd of Object.values(buttons))cmd.disabled=locked;
      retreat.disabled=locked;
    }
    function dismiss(){
      chooser?.remove();
      chooser=null;
      const h=heroes[d.current];
      h.fig.dataset.pose=stance(h);
      hud.inert=false;
      retreat.disabled=locked;
    }
    function select(key){
      if(locked||!valid()||chooser)return;
      if(key==='cast'||key==='potion')return choose(key);
      act(key);
    }
    function choose(key,skill){
      const h=heroes[d.current];
      if(key==='cast'&&h.skills.some(a=>a.ultimate))Divine.prepare(h.id);
      play(key==='potion'?'bag':'select');
      dismiss();
      hud.inert=true;
      retreat.disabled=true;
      chooser=make('div',root,'veil');
      h.fig.dataset.pose=stance(h);
      const box=make('div',chooser,'book');
      box.setAttribute('role','dialog');
      box.setAttribute('aria-modal','true');
      const title=key==='cast'?h.school+'　MP '+h.qi:'隨身道具';
      const back=button(box,'secondary',skill?'返回':'取消',()=>{
        if(skill)choose(key);
        else {dismiss();buttons[key].focus({preventScroll:true});}
      });
      const heading=make('h2',box,'booktitle',skill?skill.name+' · 選擇對象':h.name+' · '+title);
      box.setAttribute('aria-label',heading.textContent);
      chooser.onclick=e=>{if(e.target===chooser)back.click();};
      chooser.onkeydown=e=>{if(e.key==='Escape')back.click();};
      if(skill){
        make('p',box,'brief',skill.desc);
        const grid=make('div',box,'targets');
        for(const a of heroes){
          const pick=button(grid,'pick','',()=>{dismiss();act(skill.id,a);});
          pick.dataset.target=a.id;
          pick.disabled=!d.canHeal(a,skill.id);
          picture(pick,'p-'+a.id);
          make('strong',pick,'skill',a.name);
          make('span',pick,'cost',a.hp+' / '+a.max);
          if(skill.item)make('span',pick,'vitals',a.hp?'MP '+a.qi+'/'+a.maxQi+(a.shield?' · 護符 '+a.shield+'%':''):'倒地');
        }
      }else{
        const entries=key==='cast'?[...h.skills].sort((a,b)=>Number(!!b.ultimate)-Number(!!a.ultimate)):d.consumables;
        if(key==='potion'&&!entries.some(a=>d.count(a.id))){
          make('p',box,'brief','行囊裡已沒有可用的戰鬥道具。');
        }
        for(const a of entries){
          const pick=button(box,'pick','',()=>{
            if(a.targeted&&!a.self)return choose(key,a);
            dismiss();
            act(a.id,a.self?h:undefined);
          });
          pick.dataset.skill=a.id;
          pick.disabled=!d.canUse(a);
          if(a.item){
            const icon=make('img',pick,'itemicon');
            icon.src='art/'+a.icon;
            icon.alt='';
          }
          const name=make('strong',pick,'skill',a.name);
          const grade=a.ultimate?(h.ultimateSpent?'已施放':'奧義'):a.item?a.grade:a.rank?['初階','中階','高階','特階'][a.rank-1]:'';
          if(grade)make('span',name,'grade',grade);
          make('span',pick,'cost',a.item?'× '+d.count(a.id):a.cost+' MP');
          const brief=make('span',pick,'brief',a.desc);
          if(a.element&&a.element===enemy.weakness)make('span',brief,'weak','剋制 · 傷害 +25%');
        }
      }
      back.focus({preventScroll:true});
    }
    function flare(h,style,text) {
      const node = make('b',h.fig,'effect',text);
      node.dataset.fx=style;
      setTimeout(()=>node.remove(),940);
    }
    function motion(h,name,duration) {
      toggle(h.fig,name,true);
      setTimeout(()=>toggle(h.fig,name,false),duration);
    }
    // 劍氣、符咒與狼爪都沿施術者到目標的實際位置移動。
    function ray(source,target,ms) {
      if (!scene.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const from=source.fig, to=target.fig;
      const x=from.offsetLeft, y=from.offsetTop-from.offsetHeight*.43;
      const dx=to.offsetLeft-x, dy=to.offsetTop-to.offsetHeight*.42-y;
      const spark=make('i',scene,'ray');
      spark.style.color=getComputedStyle(from).getPropertyValue('--bt-color');
      const angle=Math.atan2(dy,dx);
      const pose=t=>'translate(-100%, -50%) translate('+(x+t*dx)+'px,'+(y+t*dy)+'px) rotate('+angle+'rad)';
      const trail=spark.animate([
        {transform:pose(.1),opacity:0},
        {transform:pose(.36),opacity:1,offset:.35},
        {transform:pose(.95),opacity:1}
      ],{duration:ms,easing:'ease-in'});
      trail.onfinish = ()=>spark.remove();
    }

    function changes(list){
      for(const {target,change,fx} of list){
        if(!change) continue;
        const help=fx==='heal'||fx==='qi'||fx==='shield';
        const label={heal:'+',crit:'暴擊 −',qi:'回靈 +',shield:'護符 '}[fx]||'−';
        flare(target,fx,label+change+(fx==='shield'?'%':''));
        motion(target,help?'mend':'hit',help?560:370);
        if(fx==='crit')play('critical');
        if(fx==='slash')play('flesh');
      }
    }
    async function retaliate(){
      locked=foeMoving=true;
      const plan=d.intent();
      paint();
      event.textContent=d.round===1&&d.advantage(enemy)?'敵軍先攻 · 速度 +10%':'敵軍出手 · 速'+d.speed(enemy);
      await wait(550);
      if(!valid())return;
      const cover=!plan.aoe&&heroes.find(a=>a.hp&&a.cover&&a!==plan.target);
      const targets=plan.aoe?heroes.filter(h=>h.hp>0):[cover||plan.target];
      event.textContent=(plan.label||(plan.aoe?'月影裂風':'疾牙'))+' · '+(plan.aoe?'全體':cover?cover.name+'攔截':plan.target.name);
      play(plan.aoe?'wind':'wolf');
      motion(enemy,'strike',610);
      for(const h of targets)ray(enemy,h,290);
      await wait(290);
      if(!valid())return;
      const defender=targets.find(h=>h.riposte);
      const hits=d.counter(plan);
      changes(hits.filter(hit=>hit.target!==enemy));
      play(hits.some(hit=>hit.fx==='block')?'guard':'flesh');
      const who=targets[0];
      voice(who,who.hp===0||(!d.ward&&!who.guard&&boss)?'heavy':'hurt');
      const counters=hits.filter(hit=>hit.target===enemy);
      if(counters.length){
        await wait(370);
        if(!valid())return;
        const source=defender||who;
        event.textContent=source.name+' · 盾反';
        motion(source,'strike',480);
        play('slash2');
        ray(source,enemy,240);
        await wait(240);
        if(!valid())return;
        changes(counters);
      }
      paint();
      await wait(620);
      if(!valid())return;
      if(!enemy.hp)return finish('win');
      foeMoving=false;
      return proceed(enemy);
    }
    async function proceed(last){
      if(!valid())return;
      if(!heroes.some(a=>a.hp))return finish('loss');
      const unit=d.advance(last);
      if(unit)return unit===enemy?retaliate():next();
      const rested=d.beginRound();
      if(rested.some(r=>r.change)){
        changes(rested);
        event.textContent='待命 · 調養氣血';
        play('heal');
        paint();
        await wait(550);
        if(!valid())return;
      }
      if(d.round%2===0)play('ready');
      return proceed();
    }
    function next(){
      locked=false;
      event.textContent='';
      paint();
    }
    async function act(action,target){
      if(!valid()||locked)return;
      locked=true;
      const h=heroes[d.current],item=d.consumables.find(a=>a.id===action),skill=item||d.skill(action);
      // 多段演出只有一次實際結算。缺圖、略過動畫時同樣執行一次。
      let resolved=false;
      function resolveHit(){
        if(resolved||!valid())return;
        resolved=true;
        const before=seals();
        changes(d.turn(action,target));
        if(seals()<before){
          play('seal');
          event.textContent=enemy.hp?'黑符碎裂 · 還有 '+seals()+' 道':'封印解開了';
        }
        paint();
      }
      performing=h;
      const passive=item||action==='wait'||action==='guard';
      h.fig.dataset.pose=item?'item':action==='wait'?'rest':action==='guard'?'guard':'windup';
      paint();
      if(!passive){
        await wait(145);
        if(!valid())return;
        h.fig.dataset.pose=skill?.ultimate?'invoke':target||skill?.group?'cast':'strike';
      }
      if(item){
        event.textContent=item.name+' · '+target.name;
        play('bag');
      }else if(action==='wait'||action==='guard'){
        event.textContent=h.name+(action==='wait'?' · 待命':' · 防禦回靈');
        play(action==='wait'?'select':'guard');
        flare(h,'block',action==='wait'?'息':'守');
      }else{
        event.textContent=h.name+' · '+(skill?.name||'攻擊');
        if(skill?.ultimate){
          await window.Divine.show(scene,h,heroes,enemy,resolveHit);
          if(!valid())return;
        }else{
          play(skill?.cue||h.slash);
          if(target||skill?.group){
            if(skill?.group){
              for(const ally of heroes)if(ally!==h&&d.canHeal(ally,action))ray(h,ally,270);
            }else if(target!==h)ray(h,target,270);
          }else{
            motion(h,'strike',560);
            voice(h,'attack');
            if(action==='summon'){
              const spirit=make('div',enemy.fig,'summon');
              picture(spirit,'prop-fox');
              setTimeout(()=>spirit.remove(),810);
            }
            ray(h,enemy,skill?310:220);
          }
          await wait(skill?310:220);
          if(!valid())return;
        }
      }
      resolveHit();
      // 收招完成才解除輸入鎖；一般攻擊、治療、反擊均回到原格。
      if(!passive){
        await wait(175);
        if(!valid())return;
        h.fig.dataset.pose='recover';
      }
      await wait((skill?540:420)-(passive?0:175));
      if(!valid())return;
      performing=null;
      h.fig.dataset.pose=stance(h);
      if(!enemy.hp)return finish('win');
      return proceed(h);
    }
    function rewards(box,report){
      toggle(box,'victory',true);
      box.setAttribute('aria-label','戰報');
      const list=make('div',box,'roster');
      for(const hero of report.team){
        const row=make('div',list,'gain');
        row.dataset.hero=hero.id;
        picture(row,'p-'+hero.id);
        const line=make('div',row,'entry');
        make('b',line,'heroname',hero.name);
        make('span',line,'level','等級 '+hero.level);
        if(hero.leveled)make('strong',line,'up','升級');
        make('span',line,'bonus','經驗 +'+hero.gain);
        const meter=make('div',row,'meter');
        bar(meter).style.width=(hero.needed?100*hero.xp/hero.needed:100)+'%';
        make('span',meter,'progress',hero.needed?hero.xp+' / '+hero.needed:'已滿級');
      }
      if(!report.drops.length)return;
      const loot=make('div',box,'loot');
      make('b',loot,'lootlabel','戰利品');
      for(const item of report.drops){
        const drop=make('span',loot,'drop');
        drop.dataset.item=item.id;
        picture(drop,item.image);
        make('span',drop,'item',item.name+' × '+item.qty);
        drop.title=item.chance===100?'必定掉落':'掉落機率 '+item.chance+'%';
      }
    }
    function finish(mode) {
      locked=true;
      event.textContent='';
      hud.inert = true;
      retreat.disabled=true;
      const win=mode==='win', leave=mode==='leave';
      const spent=d.spent();
      let report;
      if (win) {
        d.commit();
        report=settle?.(heroes.filter(h=>h.hp>0).map(h=>h.id));
        play('level');
      }
      if (mode==='loss') play('shade');
      const veil = make('div',root,'veil');
      const box = make('div',veil,'summary');
      box.setAttribute('role','dialog');
      box.setAttribute('aria-modal','true');
      make('small',box,'caption',(win?'戰報　·　':'')+enemy.name+'　·　第 '+d.round+' 回合');
      make('h2',box,'result',win?(boss?'狼王收起了利爪':'霧狼的官符脫落'):leave?'暫退林外？':'一時失利');
      make('p',box,'report',practice?'試陣不會影響故事進度、氣血或行囊。':win?(boss?'三道黑符盡碎。牠身後的草叢動了動。':'牠抖了抖耳朵，慢慢走近了你。')+(spent?'用掉了'+spent+'。':''):'本次使用的道具將歸還，隨時能再挑戰。');
      if(report)rewards(box,report);
      function exit() {
        if (!valid()) return;
        ++serial;
        root.hidden=true;
        root.replaceChildren();
        (win?onWin:onRetryExit)();
      }
      const main=button(box,'primary',win?'繼續前行':leave?'繼續戰鬥':'再戰一次',()=>{
        if (win) exit();
        else if (leave) {
          veil.remove();
          hud.inert=false;
          next();
        } else start(s,kind,onWin,onRetryExit,settle,practice);
      });
      if (!win) button(box,'secondary','撤退',exit);
      main.focus({preventScroll:true});
    }
    play(boss?'king':'wolf');
    proceed();
  }
  window.Battle = Object.freeze({start});
})();
