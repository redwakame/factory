// 話本只留親歷的對話及當時的選擇，沒有可重新執行的事件或獎勵。
(() => {
  'use strict';
  const titles={
    intro:'桂花酒',inn:'故人一碗麵',zi:'無字水燈',su:'燈油裡的苦味',sign:'尋人紙',boat:'最後一班船',
    girl:'小滿找貓',cat:'糯米聽見了',smith:'十文錢的舊劍',herb:'藥草',ye:'入山口的名冊',
    claw:'三行腳印',wolf:'攔路的狼',scout:'盾背上的官印',fox:'受傷的白狐',flower:'夜光花',
    shrine:'三長兩短',chest:'匣蓋裡的劍痕',cave:'白狼守著誰',king:'河那頭的孩子',back:'回鎮的路'
  };
  function start(s,id){
    const f=s.flags;
    let title=titles[id];
    if(id==='zi'&&s.stage===1&&f.birdHome)title='第三十八隻紙雀';
    if(id==='su'&&s.stage===2&&f.woke)title='認得回家的燈';
    if(id==='inn'&&s.stage===2)title='筷子敲著碗沿';
    if(id==='ye'&&s.stage===4)title=f.wing?'一起走的人':'折翅的銀蝶';
    if(id==='smith'&&s.stage===4&&f.brokenWing&&!f.wing)title='借一點爐火';
    if(id==='girl'&&f.cat)title='送糯米回家';
    return {title: title || Story.names[id] || '青溪舊事',map:s.map,lines:[]};
  }
  function append(episode,node,choice){
    episode.lines.push({who:node.who,text:node.text,face:node.face});
    if(choice)episode.lines.push({who:'decision',text:choice.label});
  }
  function read(s){
    if(!Array.isArray(s.echoes))return [];
    return s.echoes.filter(e=>typeof e?.title==='string'&&Array.isArray(e.lines)&&e.lines.length&&
      e.lines.every(n=>typeof n?.text==='string'&&typeof n.who==='string'));
  }
  function finish(s,episode){
    // 不讓重複購藥、投宿或問路沖掉已經收錄的故事。
    if(!episode.lines.length)return;
    const records=read(s);
    const transcript=JSON.stringify(episode.lines);
    if(records.some(e=>e.title===episode.title&&JSON.stringify(e.lines)===transcript))return;
    const related=records.filter(e=>e.title===episode.title);
    if(related.length>=5)records.splice(records.indexOf(related[related.length-1]),1);
    records.push(episode);
    s.echoes=records;
  }
  window.QingxiEchoes={start,append,finish,read};
})();
