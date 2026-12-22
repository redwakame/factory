// 等級、氣血、靈力與戰後經驗。maxQi 是角色的 MP 上限。
(() => {
  'use strict';
  const limits=Object.freeze({hp:9999,mp:999,level:99});
  // 各列依序是初始、主線結局、滿級時的自然值，不含額外加成。
  const anchors={
    shen:{hp:[122,1920,7000],mp:[32,168,500]},
    zi:  {hp:[93,1490,5350], mp:[48,272,740]},
    su:  {hp:[89,1380,4900], mp:[56,328,840]},
    ye:  {hp:[144,2470,8600],mp:[24,122,390]}
  };
  const positiveInt=value=>Number.isFinite(value)?Math.max(0,Math.floor(value)):0;
  const rank=level=>Math.min(limits.level,positiveInt(level)||1);

  // 用單一二次曲線穿過 1、40、99 級，最後才取整，避免逐級累積誤差。
  function natural([start,story,last],n){
    const mid=40-1, end=limits.level-1;
    const slope=(story-start)/mid;
    const curve=((last-start)/end-slope)/(end-mid);
    return Math.round(start+n*(slope+(n-mid)*curve));
  }
  function stats(id,level,{hp=0,mp=0}={}){
    if(!Object.hasOwn(anchors,id))throw new RangeError('未知角色 '+id);
    const base=anchors[id],n=rank(level)-1;
    return {
      max:Math.min(limits.hp,natural(base.hp,n)+positiveInt(hp)),
      maxQi:Math.min(limits.mp,natural(base.mp,n)+positiveInt(mp))
    };
  }

  function needed(level){
    const n=rank(level)-1;
    return n===limits.level-1?0:100+18*n+2*n*n;
  }
  // 累積門檻只算一次。滿級時不再保留溢出的本級經驗。
  const thresholds=[0,0];
  for(let level=1;level<limits.level;level++){
    thresholds.push(thresholds[level]+needed(level));
  }
  const total=level=>thresholds[rank(level)];
  function progress(totalXP){
    const value=Math.min(positiveInt(totalXP),total(limits.level));
    let level=1;
    while(level<limits.level&&value>=thresholds[level+1])level++;
    return {level,xp:value-thresholds[level],needed:needed(level)};
  }
  // 依每位參戰者分開計算。高於對手每四級，獲得的經驗再減半。
  const scale=(memberLevel,monsterLevel)=>2**(-Math.max(0,rank(memberLevel)-rank(monsterLevel))/4);
  function earned(base,memberLevel,monsterLevel){
    if(!Number.isFinite(base)||base<=0)return 0;
    return Math.max(1,Math.round(base*scale(memberLevel,monsterLevel)));
  }
  // 正篇之外的練功估算。鏡像試煉按對手等級給經驗，最高 94 級。
  function training(level){
    const n=rank(level);
    if(n<40||n===limits.level)return null;
    const foe=Math.min(n,94);
    const base=Math.ceil(needed(foe)/(3+Math.floor((foe-40)/8)));
    const gain=earned(base,n,foe);
    return {foe,base,gain,fights:Math.ceil(needed(n)/gain)};
  }
  window.Growth=Object.freeze({stats,needed,total,progress,earned,scale,limits,training});
})();
