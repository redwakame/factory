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
  function start(s,kind,onWin,onRetryExit,settle) {
    const ticket = ++serial;
    let root = document.getElementById('battle');
    if (!root) {
      root = document.createElement('div');
      root.id = 'battle';
      document.body.append(root);
    }
    const boss = kind === 'king';

    const d=Rules.duel(s,kind);
    const {enemy,team:heroes}=d;
    const sealCount=boss?3:1;
    const seals=()=>Math.ceil(enemy.hp*sealCount/enemy.max);
    let locked=false, chooser=null;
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
    make('span',title,'name',enemy.name);
    const marksBox = make('span',title,'seals');
    const diamonds = Array.from({length:sealCount},()=>make('i',marksBox,'sigil'));
    const value = make('span',title,'number');
    const poise = bar(banner);
    const warning = make('div',banner,'warning');
    for (const h of [...heroes,enemy]) {
      const fig = h.fig = make('div',scene,'figure');
      fig.dataset.role = h.id;
      const stand = make('div',fig,'stand');
      h.img = picture(stand,'b-'+h.id);
      h.flag = make('span',fig,'flag');
    }
    const event = make('div',scene,'event');
    event.setAttribute('role','status');
    const hud = make('div',root,'hud');
    const group = make('div',hud,'party');
    for (const h of heroes) {
      const tile = h.tile = make('div',group,'tile');
      picture(make('div',tile,'portrait'),'p-'+h.id);
      make('div',tile,'person',h.name);
      h.health = bar(tile);
      h.num = make('div',tile,'health');
      h.gems = make('div',tile,'qi');

      for(let i=0;i<h.maxQi;i++)make('i',h.gems,'gem');
    }
    const panel=make('div',hud,'control');
    const status=make('div',panel,'status');
    const help=make('div',panel,'help');
    const commands=make('div',panel,'commands');
    const labels={},buttons={};
    const names={attack:'攻擊',cast:'技能',guard:'防禦',potion:'道具',wait:'待命'};
    const hints={
      attack:'攻擊恢復 1 靈力',
      guard:'自身減傷七成，靈力回滿',
      wait:'下回合開始時，若未倒地恢復 12 氣血',
      potion:Rules.potion.desc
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
    function paint(){
      const h=heroes[d.current],plan=d.intent();
      phase.textContent='第 '+d.round+' 回合';
      poise.style.width=enemy.hp/enemy.max*100+'%';
      value.textContent='符力 '+enemy.hp;
      marksBox.setAttribute('aria-label','剩餘 '+seals()+' 道符');
      diamonds.forEach((stone,i)=>toggle(stone,'broken',i>=seals()));
      warning.textContent=plan.aoe?(d.ward?'護陣已開 · 全隊減傷一半':'蓄力群攻 · 護心蠱或防禦'):
        '下一擊鎖定 '+(plan.target?.name||'我方')+(d.ward?' · 護陣中':'');
      toggle(warning,'danger',plan.aoe&&!d.ward);
      enemy.flag.textContent=[d.marks?'破甲 × '+d.marks:'',d.venom?'夜蛾 × '+d.venom:''].filter(Boolean).join('　');
      for(const a of heroes){
        a.health.style.width=100*a.hp/a.max+'%';
        a.num.textContent=a.hp+' / '+a.max;
        a.flag.textContent=!a.hp?'倒地':a.guard?'防禦':a.waiting?'待命':d.ward?'護陣':'';
        Array.from(a.gems.children).forEach((gem,i)=>toggle(gem,'full',i<a.qi));
        a.gems.setAttribute('aria-label','靈力 '+a.qi+' / '+a.maxQi);
        for(const node of [a.fig,a.tile]){
          toggle(node,'active',a===h&&a.hp);
          toggle(node,'down',!a.hp);
        }
      }
      status.textContent=h.name+' · '+h.school+'　靈力 '+h.qi+' / '+h.maxQi;
      help.textContent=!h.qi?'攻擊回靈，防禦減傷並回滿靈力':'待命於下回合恢復 12 氣血';
      labels.cast.textContent=h.school;
      buttons.cast.setAttribute('aria-label','技能・'+h.school);
      buttons.cast.title='技能・'+h.school;
      labels.potion.textContent='道具';
      buttons.potion.title='金瘡藥 × '+d.stock;
      for(const cmd of Object.values(buttons))cmd.disabled=locked;
      retreat.disabled=locked;
    }
    function dismiss(){
      chooser?.remove();
      chooser=null;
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
      play(key==='potion'?'bag':'select');
      dismiss();
      hud.inert=true;
      retreat.disabled=true;
      chooser=make('div',root,'veil');
      const box=make('div',chooser,'book');
      box.setAttribute('role','dialog');
      box.setAttribute('aria-modal','true');
      const title=key==='cast'?h.school+'　靈力 '+h.qi:'隨身道具';
      const back=button(box,'secondary',skill?'返回':'取消',()=>{
        if(skill)choose(key);
        else {dismiss();buttons[key].focus({preventScroll:true});}
      });
      make('h2',box,'booktitle',skill?skill.name+' · 選擇對象':h.name+' · '+title);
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
        }
      }else{
        for(const a of key==='cast'?h.skills:[Rules.potion]){
          const pick=button(box,'pick','',()=>{
            if(a.heal)return choose(key,a);
            dismiss();
            act(a.id);
          });
          pick.dataset.skill=a.id;
          pick.disabled=key==='cast'?!d.canUse(a):!d.stock||!heroes.some(x=>d.canHeal(x,a.id));
          make('strong',pick,'skill',a.name);
          make('span',pick,'cost',key==='cast'?a.cost+' 靈力':'尚餘 '+d.stock+' 份');
          make('span',pick,'brief',a.desc);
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
        const prefix=fx==='heal'?'+':fx==='crit'?'暴擊 −':'−';
        flare(target,fx,prefix+change);
        motion(target,fx==='heal'?'mend':'hit',fx==='heal'?560:370);
        if(fx==='crit')play('critical');
        if(fx==='slash')play('flesh');
      }
    }
    async function retaliate(){
      if(d.venom){
        event.textContent='夜蛾蠱 · 蠱毒發作';
        changes(d.poison());
        play('shade');
        paint();
        await wait(580);
        if(!valid())return;
        if(!enemy.hp)return finish('win');
      }
      const plan=d.intent();
      const targets=plan.aoe?heroes.filter(h=>h.hp>0):[plan.target];
      event.textContent=plan.aoe?'月影裂風 · 全體':'疾牙 · '+plan.target.name;
      play(plan.aoe?'wind':'wolf');
      motion(enemy,'strike',610);
      for(const h of targets)ray(enemy,h,290);
      await wait(290);
      if(!valid())return;
      changes(d.counter(plan));
      play(d.ward||targets.every(h=>h.guard)?'guard':'flesh');
      const who=plan.aoe?targets[(d.round/2)%targets.length]:targets[0];
      voice(who,who.hp===0||(!d.ward&&!who.guard&&boss)?'heavy':'hurt');
      paint();
      await wait(620);
      if(!valid())return;
      const rested=d.beginRound();
      if(d.current<0)return finish('loss');
      if(rested.some(r=>r.change)){
        changes(rested);
        event.textContent='待命 · 調養氣血';
        play('heal');
        paint();
        await wait(550);
        if(!valid())return;
      }
      if(d.round%2===0)play('ready');
      next();
    }
    function next(){
      locked=false;
      event.textContent='';
      paint();
    }
    async function act(action,target){
      if(!valid()||locked)return;
      locked=true;
      const h=heroes[d.current],skill=d.skill(action);
      paint();
      const effect=[ 'guard','wait','potion' ].includes(action);
      if(effect){
        if(action==='potion'){
          event.textContent='金瘡藥 · '+target.name;
          play('bag');
        }else{
          event.textContent=h.name+(action==='wait'?' · 待命':' · 防禦回靈');
          play(action==='wait'?'select':'guard');
          flare(h,'block',action==='wait'?'息':'守');
        }
      }else{
        event.textContent=h.name+' · '+(skill?.name||'攻擊');
        play(skill?.cue||h.slash);
        motion(h,'strike',560);
        if(skill?.heal)ray(h,target,270);
        else if(!skill?.group){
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
      const before=seals();
      changes(d.turn(action,target));
      if(seals()<before){
        play('seal');
        event.textContent=enemy.hp?'黑符碎裂 · 還有 '+seals()+' 道':'封印解開了';
      }
      paint();
      await wait(skill?540:420);
      if(!valid())return;
      if(!enemy.hp)return finish('win');
      if(!d.next())return retaliate();
      next();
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
        make('span',line,'bonus','經驗 +'+report.xp);
        const meter=make('div',row,'meter');
        bar(meter).style.width=hero.xp+'%';
        make('span',meter,'progress',hero.xp+' / 100');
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
      const spent=s.bag.potion-d.stock;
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
      make('p',box,'report',win?(boss?'三道黑符盡碎。牠身後的草叢動了動。':'牠抖了抖耳朵，慢慢走近了你。')+(spent?'消耗金瘡藥 '+spent+' 份。':''):'本次用藥將歸還，隨時能再挑戰。');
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
        } else start(s,kind,onWin,onRetryExit,settle);
      });
      if (!win) button(box,'secondary','撤退',exit);
      main.focus({preventScroll:true});
    }
    play(boss?'king':'wolf');
    paint();
  }
  window.Battle = Object.freeze({start});
})();
