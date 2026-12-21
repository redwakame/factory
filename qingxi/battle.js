// 單機戰鬥。氣血、靈力與藥品用量都只存在本場，取勝離場時才結算金瘡藥。
(() => {
  'use strict';
  const party = [
    { id:'shen', name:'沈長風', max:122, hit:24, slash:'slash1', spell:'青霄劍', cue:'jade', power:48, desc:'凝氣出劍，重創敵人' },
    { id:'zi', name:'唐紫鈴', max:93, hit:17, slash:'seal', spell:'破甲符', cue:'fire', power:26, desc:'火符破甲，後兩擊必定暴擊' },
    { id:'su', name:'蘇晚晴', max:89, hit:16, slash:'water', spell:'回春術', cue:'heal', power:0, desc:'全隊恢復 38 氣血，可救起同伴' },
    { id:'ye', name:'葉紅綾', max:111, hit:22, slash:'twins', spell:'護心斬', cue:'twins', power:25, desc:'出刀護陣，本回合全隊減傷一半' }
  ];
  const symbols = {
    attack:'<path d="M9 19L24 4l4-1-1 5-15 14Z" fill="currentColor" fill-opacity=".28"/><path d="m12 19 11-11M6 17l9 9M10 21l-6 6M3 26l3 3M8 23l2 2"/>',
    cast:'<path d="M16 25Q4 17 16 3q12 14 0 22Z" fill="currentColor" fill-opacity=".32"/><path d="M16 25Q3 25 3 13l7 3M16 25q13 0 13-12l-7 3M16 23v-9M4 26q12 5 24 0"/>',
    guard:'<path d="M5 6q5 1 11-3 6 4 11 3-1 17-11 23Q6 23 5 6Z" fill="currentColor" fill-opacity=".22"/><path d="m16 9-4 6 4 7 4-7Z"/>',
    potion:'<path d="m12 4 8 0-1 5q6 5 2 8c12 11-5 12-5 12s-17-1-5-12q-4-3 2-8Z" fill="currentColor" fill-opacity=".27"/><path d="M10 4h12M10 17h13l5 5M23 17l6 1M14 21q-3 2-1 4"/>'
  };
  const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
  let serial = 0;
  function start(s,kind,onWin,onRetryExit) {
    const ticket = ++serial;
    let root = document.getElementById('battle');
    if (!root) {
      root = document.createElement('div');
      root.id = 'battle';
      document.body.append(root);
    }
    const boss = kind === 'king';
    const enemy = { id:boss ? 'king':'wolf', name:boss ? '霧林狼王':'巡林霧狼', max:boss ? 500:182 };
    enemy.hp = enemy.max;
    // 玩家破除的是勒住霧狼的官符，並非殺死牠。
    const sealCount = boss ? 3 : 1;
    const seals = () => Math.ceil(enemy.hp*sealCount/enemy.max);
    const heroes = party.map(h => ({...h, hp:h.max, qi:2, guard:false}));
    let current = 0, round = 1, locked = false, marks = 0, ward = false;
    let stock = s.bag.potion;
    const sword = s.bag.sword ? 6 : 0;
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
      make('i',h.gems,'gem');
      make('i',h.gems,'gem');
    }
    const panel = make('div',hud,'control');
    const status = make('div',panel,'status');
    const help = make('div',panel,'help');
    const commands = make('div',panel,'commands');
    const labels = {}, buttons = {};
    for (const key of ['attack','cast','guard','potion']) {
      const cmd = buttons[key] = button(commands,'cmd','',()=>void act(key));
      cmd.dataset.cmd = key;
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('aria-hidden','true');
      svg.setAttribute('viewBox','0 0 32 32');
      // Fixed local icon paths only.
      svg.innerHTML = symbols[key];
      cmd.append(svg);
      labels[key] = make('span',cmd,'label');
    }
    const lowest = () => heroes.reduce((a,b)=>a.hp/a.max <= b.hp/b.max ? a:b);
    function intent() {
      if (round%2===0) return {aoe:true, power:boss?64:30};
      const pick = ((round-1)/2) % heroes.length;
      return {target: heroes[pick].hp ? heroes[pick] : heroes.find(h=>h.hp>0), power:boss?67:35};
    }
    const valid = () => ticket === serial && !root.hidden;
    function paint() {
      const h = heroes[current], plan = intent();
      phase.textContent = '第 '+round+' 回合';
      poise.style.width = enemy.hp/enemy.max*100+'%';
      value.textContent = '符力 '+enemy.hp;
      marksBox.setAttribute('aria-label','剩餘 '+seals()+' 道符');
      diamonds.forEach((stone,i)=>toggle(stone,'broken',i>=seals()));
      warning.textContent = plan.aoe ? (ward?'護陣已開 · 全隊減傷一半':'蓄力群攻 · 用護心斬或防禦') :
        '下一擊鎖定 '+(plan.target?.name || '我方')+(ward?' · 護陣中':'');
      toggle(warning,'danger',plan.aoe&&!ward);
      enemy.flag.textContent = marks ? '破甲 × '+marks : '';
      for (const a of heroes) {
        a.health.style.width = 100*a.hp/a.max+'%';
        a.num.textContent = a.hp+' / '+a.max;
        const flag = a.hp===0?'倒地':a.guard?'防禦':ward?'護陣':'';
        a.flag.textContent = flag;
        for (const [i,gem] of Array.from(a.gems.children).entries()) toggle(gem,'full',i<a.qi);
        a.gems.setAttribute('aria-label','靈力 '+a.qi+' / 2');
        for (const node of [a.fig,a.tile]) {
          toggle(node,'active',a===h&&a.hp);
          toggle(node,'down',!a.hp);
        }
      }
      status.textContent = h.name+' · '+(h.qi ? h.spell+' 消耗 1 靈力' : '靈力用盡');
      help.textContent = h.qi ? h.desc : '攻擊回 1 靈力，防禦回滿並減傷七成';
      if (boss && round===1 && current===0) {
        help.textContent = '擊破三道黑符。留意狼王的下一擊！';
      } else if (!boss && round===1 && current===0) {
        help.textContent = '四人依序出招。攻擊回靈，青霄劍重創敵人。';
      } else if (h.id==='su' && lowest().hp===lowest().max) {
        help.textContent = '全員氣血已滿，先攻擊吧。';
      }
      const hurt = lowest();
      labels.attack.textContent='攻擊';
      labels.cast.textContent=h.spell;
      labels.guard.textContent='防禦';
      labels.potion.textContent='藥 ×'+stock;
      buttons.cast.title=h.desc;
      buttons.guard.title='本回合自身減傷七成並回滿靈力';
      buttons.attack.title='攻擊並回復 1 靈力'+(current===0&&sword?'，鐵劍傷害 +6':'');
      buttons.potion.title='金瘡藥 · 為'+hurt.name+'回復 70 氣血';
      buttons.cast.disabled=locked||!h.qi||(h.id==='su'&&hurt.hp===hurt.max);
      buttons.potion.disabled=locked||!stock||hurt.hp===hurt.max;
      buttons.guard.disabled=buttons.attack.disabled=retreat.disabled=locked;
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
    function heal(h,v) {
      const amount = Math.min(v,h.max-h.hp);
      if (!amount) return;
      h.hp+=amount;
      flare(h,'heal','+'+amount);
      motion(h,'mend',560);
    }
    function attack(h,casting) {
      const critical = marks>0;
      const power = (casting ? h.power:h.hit)+(current===0 ? sword : 0);
      const amount = Math.min(enemy.hp,Math.round(power*(critical ? 1.5:1)));
      const before=seals();
      enemy.hp=Math.max(0,enemy.hp-amount);
      flare(enemy,critical?'crit':'slash',(critical?'暴擊 ':'')+'−'+amount);
      motion(enemy,'hit',370);
      if (before>seals()) {
        play('seal');
        event.textContent=enemy.hp?'黑符碎裂 · 還有 '+seals()+' 道':'封印解開了';
      }
      if (critical) {
        marks--;
        play('critical');
      } else play('flesh');
      if (casting && h.id==='zi') marks=2;
      if (casting && h.id==='ye') ward=true;
    }
    async function retaliate() {
      const plan = intent();
      const targets = plan.aoe ? heroes.filter(h=>h.hp>0) : [plan.target];
      event.textContent = plan.aoe ? '月影裂風 · 全體' : '疾牙 · '+plan.target.name;
      play(plan.aoe?'wind':'wolf');
      motion(enemy,'strike',610);
      for (const h of targets) ray(enemy,h,290);
      await wait(290);
      if (!valid()) return;
      for (const h of targets) {
        const loss = Math.round(plan.power*(h.guard ? .3 : 1)*(ward ? .5 : 1));
        h.hp = Math.max(0,h.hp-loss);
        flare(h,h.guard||ward?'block':'wound','−'+loss);
        motion(h,'hit',370);
      }
      play(ward || targets.every(h=>h.guard) ? 'guard' : 'flesh');
      const who = plan.aoe ? targets[(round/2)%targets.length] : targets[0];
      voice(who,who.hp===0||(!ward&&!who.guard&&boss) ? 'heavy':'hurt');
      paint();
      await wait(680);
      if (!valid()) return;
      for (const h of heroes) h.guard=false;
      ward=false;
      round++;
      current=heroes.findIndex(h=>h.hp>0);
      if (current<0) return finish('loss');
      if (round%2===0) play('ready');
      next();
    }
    function next() {
      locked=false;
      event.textContent='';
      paint();
    }
    async function act(action) {
      if (!valid()||locked||buttons[action].disabled) return;
      locked=true;
      const h = heroes[current];
      const casting=action==='cast';
      if (action==='potion') {
        const injured=lowest();
        event.textContent='金瘡藥 · '+injured.name;
        play('bag');
        stock--;
        heal(injured,70);
      } else if (action==='guard') {
        h.guard = true;
        h.qi=2;
        event.textContent=h.name+' · 防禦回靈';
        play('guard');
        flare(h,'block','守');
      } else {
        h.qi=casting?h.qi-1:Math.min(2,h.qi+1);
        event.textContent=h.name+' · '+(casting?h.spell:'攻擊');
        play(casting?h.cue:h.slash);
        if (!casting || h.id!=='su') voice(h,'attack');
        motion(h,'strike',550);
        if (!casting || h.id!=='su') ray(h,enemy,casting?310:220);
        paint();
        await wait(casting?310:220);
        if (!valid()) return;
        if (casting&&h.id==='su') {
          for (const a of heroes) heal(a,38);
        } else attack(h,casting);
      }
      paint();
      await wait(casting?570:470);
      if (!valid()) return;
      if (enemy.hp<=0) return finish('win');
      const index = heroes.findIndex((a,i)=>i>current&&a.hp>0);
      if (index<0) return retaliate();
      current=index;
      next();
    }
    function finish(mode) {
      locked=true;
      event.textContent='';
      hud.inert = true;
      retreat.disabled=true;
      const win=mode==='win', leave=mode==='leave';
      if (win) play('level');
      if (mode==='loss') play('shade');
      const veil = make('div',root,'veil');
      const box = make('div',veil,'summary');
      box.setAttribute('role','dialog');
      box.setAttribute('aria-modal','true');
      const spent=s.bag.potion-stock;
      make('small',box,'caption',enemy.name+'　·　第 '+round+' 回合');
      make('h2',box,'result',win?(boss?'狼王收起了利爪':'霧狼的官符脫落'):leave?'暫退林外？':'一時失利');
      make('p',box,'report',win?(boss?'三道黑符盡碎。牠身後的草叢動了動。':'牠抖了抖耳朵，慢慢走近了你。')+(spent?'消耗金瘡藥 '+spent+' 份。':''):'本次用藥將歸還，隨時能再挑戰。');
      function exit() {
        if (!valid()) return;
        ++serial;
        root.hidden=true;
        root.replaceChildren();
        if (win) s.bag.potion=stock;
        (win?onWin:onRetryExit)();
      }
      const main=button(box,'primary',win?'繼續前行':leave?'繼續戰鬥':'再戰一次',()=>{
        if (win) exit();
        else if (leave) {
          veil.remove();
          hud.inert=false;
          next();
        } else start(s,kind,onWin,onRetryExit);
      });
      button(box,'secondary',win?'再切磋一次':'撤退',win?()=>start(s,kind,onWin,onRetryExit):exit);
      main.focus({preventScroll:true});
    }
    play(boss?'king':'wolf');
    paint();
  }
  window.Battle = Object.freeze({start});
})();
