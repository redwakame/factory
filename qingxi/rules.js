// 角色面板與實戰共用資料。戰鬥只更新這一仗的副本，取勝離場時才結算。
(() => {
  'use strict';
  const smallHeal = {
    id:'heal', name:'調息術', cost:1, cue:'heal', heal:24, desc:'替一位清醒的同伴或自己恢復 24 氣血'
  };
  const roster = [
    {
      id:'shen', name:'沈長風', school:'劍術', role:'劍客', max:122, hit:24, slash:'slash1',
      skills:[
        {id:'azure',name:'青霄劍',cost:1,power:48,cue:'jade',desc:'劍氣破空，造成 48 點傷害'},
        {id:'tide',name:'潮生疊浪',cost:2,power:80,cue:'slash3',desc:'聚氣斬出重重劍浪，造成 80 點傷害'}
      ]
    },
    {
      id:'zi', name:'唐紫鈴', school:'奇術', role:'喚靈師', max:93, hit:17, slash:'seal',
      skills:[
        {id:'seal',name:'破甲符',cost:1,power:26,cue:'fire',marks:2,desc:'造成 26 點傷害，後兩擊必定暴擊'},
        {id:'summon',name:'召靈・霜狐',cost:2,power:66,cue:'ice',desc:'召來霜狐撲向敵人，造成 66 點傷害'}
      ]
    },
    {
      id:'su', name:'蘇晚晴', school:'法術', role:'醫仙', max:89, hit:16, slash:'water',
      skills:[
        {id:'dew',name:'凝露訣',cost:1,power:34,cue:'water',desc:'凝水成刃，造成 34 點傷害'},
        {id:'spring',name:'回春術',cost:1,group:38,cue:'heal',desc:'全隊恢復 38 氣血，能救起倒地同伴'}
      ]
    },
    {
      id:'ye', name:'葉紅綾', school:'蠱術', role:'南嶺蠱師', max:111, hit:22, slash:'twins',
      skills:[
        {id:'moth',name:'夜蛾蠱',cost:1,power:22,cue:'shade',venom:2,desc:'造成 22 點傷害，接下來兩次敵方行動前各扣 12 點'},
        {id:'ward',name:'護心蠱',cost:1,power:25,cue:'twins',ward:true,desc:'造成 25 點傷害，本回合全隊減傷一半'}
      ]
    }
  ];
  const single = {id:'potion',name:'金瘡藥',heal:70,desc:'替一人恢復 70 氣血，能救起倒地同伴'};
  const stat = (v,max,min=0)=>Number.isInteger(v)&&v>=min&&v<=max?v:max;
  const items = {
    potion:{name:'金瘡藥',image:'item-potion',info:'戰中恢復 70 氣血'},
    herb:{name:'止血草',image:'prop-herb',info:'可為小獸包紮'},
    fish:{name:'魚乾',image:'item-fish',info:'小獸的最愛'},
    sword:{name:'生鏽鐵劍',image:'item-sword',info:'長風攻擊＋6'},
    fur:{name:'霧絨',image:'item-fur',info:'沾著山霧的柔絨，可作襯裡'},
    token:{name:'白夜信物',image:'item-token',info:'白玉刻成的狼，見證洞前之約'},
    crystal:{name:'月魄晶',image:'item-crystal',info:'封存月光的稀有晶石'}
  };
  const loot={
    scout:{xp:60,rolls:[['potion',2,100],['fur',1,100],['herb',1,35]]},
    king:{xp:90,rolls:[['token',1,100],['crystal',1,25]]}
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
    const team=lineup.map(h=>({
      id:h.id,name:h.name,level:h.level+Math.floor((h.xp+xp)/100),
      xp:(h.xp+xp)%100,leveled:h.xp+xp>=100
    }));
    for(const drop of drops)s.bag[drop.id]=(s.bag[drop.id]||0)+drop.qty;
    s.awards??={};
    return s.awards[kind]={xp,team,drops};
  }
  function heroes(s) {
    return roster.map(h=>{
      const saved=s.vitals?.[h.id];
      const total=Object.entries(loot).reduce((v,[kind,r])=>
        v+(s.awards?.[kind]?.team?.some(a=>a.id===h.id)?r.xp:0),0);
      const level=1+Math.floor(total/100), max=h.max+8*(level-1);
      const bonus=(h.id==='shen'&&s.bag.sword?6:0)+2*(level-1);
      const skills=h.skills.map(a=>bonus&&a.power?{...a,power:a.power+bonus,desc:a.desc.replace(String(a.power),String(a.power+bonus))}:a);
      return {...h,level,xp:total%100,max,hp:stat(saved?.hp,max,1),maxQi:3,qi:stat(saved?.qi,3),hit:h.hit+bonus,skills:[...skills,smallHeal]};
    });
  }
  function rest(s) {
    s.vitals=Object.fromEntries(heroes(s).map(h=>[h.id,{hp:h.max,qi:3}]));
  }
  function duel(s,kind) {
    const boss=kind==='king';
    const enemy={id:boss?'king':'wolf',name:boss?'霧林狼王':'巡林霧狼',max:boss?560:208};
    enemy.hp=enemy.max;
    const team=heroes(s);
    const d={enemy,team,stock:s.bag.potion,current:0,round:1,marks:0,ward:false,venom:0};
    // 回合內維持同一攻擊意圖，玩家能預先防禦或調整策略。
    let lockedTarget;
    d.intent=()=>{
      if(d.round%2===0)return {aoe:true,power:boss?64:30};
      const target=team[((d.round-1)/2)%team.length];
      lockedTarget??=target.hp?target:team.find(h=>h.hp);
      return {target:lockedTarget,power:boss?67:35};
    };
    d.skill=id=>team[d.current].skills.find(a=>a.id===id);
    d.canHeal=(h,id)=>h&&team.includes(h)&&h.hp<h.max&&(h.hp>0||id==='potion');
    d.canUse=a=>a&&team[d.current].qi>=a.cost&&(!a.group||team.some(h=>h.hp<h.max))&&
      (!a.heal||team.some(h=>d.canHeal(h,a.id)));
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
    d.turn=(id,target)=>{
      const h=team[d.current];
      if(!h?.hp||!enemy.hp)return [];
      if(id==='guard'){
        h.guard=true;
        h.qi=h.maxQi;
        return [];
      }
      if(id==='wait'){
        h.waiting=true;
        return [];
      }
      if(id==='potion'){
        if(d.stock<1||!d.canHeal(target,id))return [];
        d.stock--;
        return [mend(target,single.heal)];
      }
      const spell=d.skill(id);
      if(spell){
        if(!d.canUse(spell)||spell.heal&&!d.canHeal(target,id))return [];
        h.qi-=spell.cost;
        if(spell.heal)return [mend(target,spell.heal)];
        if(spell.group)return team.map(a=>mend(a,spell.group));
      }else if(id==='attack'){
        h.qi=Math.min(h.maxQi,h.qi+1);
      }else return [];
      const crit=d.marks>0;
      const damage=Math.round((spell?.power??h.hit)*(crit?1.5:1));
      if(crit)d.marks--;
      if(spell?.marks)d.marks=spell.marks;
      if(spell?.ward)d.ward=true;
      if(spell?.venom)d.venom=spell.venom;
      return [wound(enemy,damage,crit?'crit':'slash')];
    };
    d.next=()=>{
      const index=team.findIndex((a,i)=>i>d.current&&a.hp>0);
      if(index<0)return false;
      d.current=index;
      return true;
    };
    d.poison=()=>{
      if(!d.venom||!enemy.hp)return [];
      d.venom--;
      return [wound(enemy,12,'venom')];
    };
    d.counter=plan=>{
      const targets=plan.aoe?team.filter(h=>h.hp>0):[plan.target];
      return targets.map(h=>wound(h,Math.round(plan.power*(h.guard ? .3 : 1)*(d.ward ? .5 : 1)),h.guard||d.ward?'block':'wound'));
    };
    d.beginRound=()=>{
      const changes=[];
      d.round++;
      lockedTarget=null;
      d.ward=false;
      for(const h of team){
        if(h.waiting&&h.hp)changes.push(mend(h,12));
        h.guard=h.waiting=false;
      }
      d.current=team.findIndex(h=>h.hp>0);
      return changes;
    };
    d.commit=()=>{
      if(enemy.hp)return;
      s.bag.potion=d.stock;
      s.vitals=Object.fromEntries(team.map(h=>[h.id,{hp:Math.max(1,h.hp),qi:h.qi}]));
    };
    return d;
  }
  window.Rules=Object.freeze({heroes,rest,duel,settle,items,potion:single});
})();
