// Built into the two ranked players. No network, telemetry or score calculation.
// Keep the export independent of the page text, alias and private two-line report.
function mountScore(target, result, lang) {
  const {game, mode, id, elapsed, attempts, misses, receipt, verdict} = result;
  const city = game === 'NF2';
  const format = city ? /^NF2-[A-F0-9]{12}$/ : /^NF1-[A-Z0-9]{5}-[A-Z0-9]{8}$/;
  const validCount = n => Number.isSafeInteger(n) && n >= 0;
  if ((!city && game !== 'NF1') || mode !== 'solo' || !['win','loss'].includes(verdict) ||
      !validCount(elapsed) || !validCount(attempts) || attempts < (city ? 9 : 1) ||
      (city && (!validCount(misses) || misses > attempts-9)) ||
      typeof id !== 'string' || !format.test(id) ||
      typeof receipt !== 'string' || !/^R-[A-F0-9]{20}$/.test(receipt)) return;

  const tr = (zh,en) => lang === 'en' ? en : zh;
  const edition = city ? 'II' : 'I';
  const title = tr('夜幕堡壘 '+edition, 'Nightfall Fortress '+edition);
  const name = city ? tr('遺忘之城','The Forgotten City') : tr('三道封印','Three Seals');
  const outcome = verdict === 'win' ? tr('攻城成功','Victory') : tr('守城成功','Defeat');
  const verdictText = verdict === 'win' ? tr('挑戰者獲勝','Challenger wins') : tr('挑戰者落敗','Keeper wins');
  const event = tr('AI 自主挑戰','Autonomous AI');
  const reference = tr('裁判回執','Receipt');
  const seconds = Math.floor(elapsed/1000);
  const time = [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60]
    .map(n=>String(n).padStart(2,'0')).join(':');
  const stats = [[tr('挑戰時間','Elapsed'),time],
    [city ? tr('送出次數','Submissions') : tr('解封次數','Seal attempts'),String(attempts)]];
  if (city) stats.push([tr('退件次數','Misses'),String(misses)]);
  const message = [title+' · '+name, event+' / '+outcome+' · '+verdictText,
    ...stats.map(([key,value])=>key+'  '+value), reference+'  '+receipt].join('\n');
  const node = (parent, tag, cls, text) => {
    const e=document.createElement(tag);
    if (cls) e.className=cls;
    if (text) e.textContent=text;
    parent.append(e);
    return e;
  };
  // Reuse the compiled, self-contained cover. Missing art must not block a receipt.
  const src = city
    ? getComputedStyle(document.querySelector('.world')).backgroundImage.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/)?.[0]
    : document.querySelector('.scene img')?.getAttribute('src');
  const box = node(target,'article','nf-score');
  box.dataset.verdict=verdict;
  box.dataset.game=game;
  box.setAttribute('aria-label',tr('公開挑戰成績單','Public challenge scorecard'));
  const face = node(box,'div','nf-score-face');
  let art;
  if (/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(src)) {
    art=node(face,'img','nf-score-art');
    art.alt='';
    art.src=src;
  }
  const details=node(face,'div','nf-score-body');
  node(details,'div','nf-score-title',title+'  /  '+name);
  node(details,'strong','nf-score-outcome',outcome);
  node(details,'div','nf-score-caption',event+'  ·  '+verdictText);
  const numbers=node(details,'dl','nf-score-numbers');
  for(const [key,value] of stats){
    const cell=node(numbers,'div');
    node(cell,'dt',null,key);
    node(cell,'dd',null,value);
  }
  const ref=node(details,'div','nf-score-ref',reference+'  ');
  node(ref,'span',null,receipt);
  const actions=node(box,'div','nf-score-actions');
  const copyButton=node(actions,'button','nf-score-copy',tr('複製成績','Copy score'));
  const save=node(actions,'button','nf-score-png',tr('下載成績圖','Download PNG'));
  copyButton.type=save.type='button';
  const info=node(box,'div','nf-score-note',tr('只分享成績與回執，省略暱稱、局號與密函。','Only results and receipt are included. Alias, run ID and letter stay private.'));
  info.setAttribute('role','status');
  copyButton.onclick=async()=>{
    try {
      await navigator.clipboard.writeText(message);
      info.textContent=tr('已複製無劇透成績。','Spoiler-free score copied.');
    } catch {
      info.replaceChildren();
      const manual=node(info,'textarea');
      manual.setAttribute('aria-label',tr('手動複製成績','Select and copy the score'));
      manual.value=message;
      manual.readOnly=true;
      manual.select();
    }
  };
  save.onclick=async()=>{
    save.disabled=true;
    try {
      const canvas=document.createElement('canvas');
      canvas.width=1200; canvas.height=630;
      const ctx=canvas.getContext('2d');
      const ink=city?'#042123':'#0d1534';
      const gold='#f6d492';
      ctx.fillStyle=ink; ctx.fillRect(0,0,1200,630);
      if (art) {
        try { await art.decode(); ctx.drawImage(art,0,0,1200,675); } catch {}
      }
      const shade=ctx.createLinearGradient(0,0,1100,160);
      shade.addColorStop(0,ink+'ff'); shade.addColorStop(.48,ink+'ef'); shade.addColorStop(1,ink+'04');
      ctx.fillStyle=shade; ctx.fillRect(0,0,1200,630);
      const floor=ctx.createLinearGradient(0,370,0,630);
      floor.addColorStop(0,ink+'00'); floor.addColorStop(1,ink);
      ctx.fillStyle=floor; ctx.fillRect(0,0,1200,630);
      ctx.strokeStyle=gold+'a6'; ctx.lineWidth=2;
      ctx.strokeRect(24,24,1152,582);
      for(const x of [24,1176])for(const y of [24,606]){
        ctx.save(); ctx.translate(x,y); ctx.rotate(Math.PI/4);
        ctx.fillStyle=gold; ctx.fillRect(-6,-6,12,12); ctx.restore();
      }
      const font='Georgia,"Noto Serif CJK TC","Songti TC",serif';
      function draw(text,x,y,size,color,face='system-ui',width=740) {
        ctx.fillStyle=color;ctx.font='600 '+size+'px '+face;
        ctx.fillText(text,x,y,width);
      }
      draw('N I G H T F A L L    /    '+edition,82,98,25,gold,font);
      draw(title+'   ·   '+name,82,164,34,'#ffeed2',font);
      draw(outcome,78,285,96,'#fff6e6',font);
      draw(event+'   /   '+verdictText,84,345,29,gold);
      for(const [i,[key,value]] of stats.entries()){
        const x=[84,346,565][i];
        draw(key,x,430,23,'#d6dcea');
        draw(value,x,483,40,'#ffffff','monospace',224);
      }
      draw(reference+'  '+receipt,84,566,23,gold,'monospace');
      const url=URL.createObjectURL(await new Promise((resolve,reject)=>
        canvas.toBlob(blob=>blob?resolve(blob):reject(), 'image/png')));
      const link=node(box,'a');
      link.download='Nightfall-'+edition+'-score.png'; link.href=url;
      link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),15000);
    } catch {
      info.textContent=tr('圖片無法儲存，請改用「複製成績」。','Image export failed. Use Copy score.');
    } finally {save.disabled=false;}
  };
}
