'use strict';

const isMart = true;
const key = 'storyQuiz:' + edition;
const $ = id => document.getElementById(id);
const axes = ['EI', 'SN', 'TF', 'JP'];
const pad = n => String(n).padStart(2,'0');
const safe = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const empty = () => ({lang:0, view:'home', human:'', players:[], active:0});
let saved = true;
let state = empty();
function valid(s, n) {
  return typeof s === 'string' && /^[AB]*$/.test(s) && s.length <= n;
}
try {
  const s = JSON.parse(localStorage.getItem(key));
  if (s && [0,1].includes(s.lang) && valid(s.human,36) && Array.isArray(s.players)
      && Number.isInteger(s.active) && s.active >= 0 && s.active < Math.max(1,s.players.length)
      && s.players.every(p => typeof p.name === 'string' && valid(p.answers,36) && p.answers.length===36
        && valid(p.guesses,16) && valid(p.extra,8) && (!p.extra || p.extra.length===8 && p.guesses.length===16))) {
    state = s;
  }
} catch { saved = false; }
function save() {
  try { localStorage.setItem(key,JSON.stringify(state)); } catch { saved = false; }
}
const current = () => state.players[state.active];
const tr = (zh,en) => state.lang ? en : zh;
const title = () => tr('星光便利店','Starlight Mart');
const button = (id, label, style='') => '<button type="button" id="'+id+'" class="'+style+'">'+label+'</button>';
const panel = content => '<div class="panel">'+content+'</div>';
const tag = (left,right='') => '<div class="eyebrow">'+left+'<span>'+right+'</span></div>';
const art = i => {
  const pos = [1.92,50,98.08];
  return '<div aria-hidden="true" class="art" style="background-image:url(./art/'+(1+Math.floor(i/9))+'.webp);background-position:'+pos[i%3]+'% '+pos[Math.floor(i/3)%3]+'%"></div>';
};
const card = (i, text) => '<section class="card">'+art(i)+'<div class="inside">'+text+'<div class="seal" aria-hidden="true">✦</div></div></section>';
const pick = (s,i) => s[i]==='A';
const agree = (a,b) => [...a].filter((v,i)=>b[i]===v).length;
const number = (i, extra) => (extra ? 'X' : '') + pad(i+1);
function evaluate(answers) {
  const chosen = [...answers].map((a,i)=>questions[i][0][a==='A'?0:1]);
  const votes = axes.map(pair=>[...pair].map(letter=>chosen.filter(x=>x===letter).length));
  const type = votes.map(([a,b],i)=>axes[i][a>b?0:1]).join('');
  return {type,votes};
}
function readSheet(input, extra) {
  const [version,...tokens] = input.trim().split(/\s+/);
  const total = extra ? 8 : 36;
  if (version !== edition + (extra ? 'X':'')) throw Error(tr('請確認答卷版本和模式。','Check the edition and mode on your sheet.'));
  for(let i=0;i<total;i++) {
    const id = number(i,extra);
    if (![id+'A',id+'B'].includes(tokens[i])) throw Error(tr('請檢查題號或選項','Check the ID or answer')+' · '+id);
  }
  if(tokens.length !== total) throw Error(tr('多了其他內容，請只貼兩行答卷。','Extra text found. Paste only the answer sheet.'));
  return tokens.map(t=>t.at(-1)).join('');
}

function intro() {
  return tr('午夜，會發光的便利店亮起招牌。你和搭檔第一次一起值班。天亮前，收銀機會印出一張屬於你的星星收據。',
    'At midnight, a little store lights up for your first shift together. By dawn the register will print a receipt written in stars, just for you.');
}
function welcome() {
  const done = state.human.length===36;
  const start = done ? tr('我的角色卡','My result') : state.human ? tr('繼續作答','Resume')+' · '+(state.human.length+1)+'/36' : tr('先測自己','Start my quiz');
  return card(0,tag('STARLIGHT MART','✦ '+edition)+
    '<h1>'+tr('今晚，你和 AI 有多像？','How alike are you and your AI?')+'</h1>'+
    '<p>'+intro()+'</p><p class="fine">'+tr('36 題找出你的角色。獨自玩也有結局，帶上 AI 還能加賽 8 題。','36 choices, a role and a solo ending. Bring an AI for eight extra predictions.')+'</p>'+
    '<div class="actions">'+button('start',start+'　→','primary')+button('assistant',tr('直接測我的 AI','Test my AI first'))+
    (current()?button('partner',tr('查看 AI 答卷','Saved AI results')+' · '+state.players.length):'')+
    (done&&current()?button('compare',tr('我和 AI 有多像？','Compare us')):'')+'</div>');
}
function ask(extra) {
  const history = extra ? current().guesses : state.human;
  const i = extra ? Math.floor(history.length/2) : history.length;
  const index = extra ? i+36 : i;
  const q = questions[index], offset = 3+3*state.lang;
  const predict = extra && history.length%2===1;
  const sub = extra ? (predict ? tr('猜猜它會怎麼選','Predict their pick')+' · '+safe(current().name) : tr('先選你的答案','Make your own pick')) :
    (i%12===0 ? [tr('選你平常比較自然會先做的事。','Choose what comes naturally first.'),tr('第二章 · 夜正深','Chapter 2 · After midnight'),tr('第三章 · 天快亮了','Chapter 3 · Before dawn')][i/12] : '');
  return card(index,tag(q[1+state.lang],(extra?'✦ ':'')+pad(i+1)+' / '+(extra?'08':'36'))+
    '<progress aria-label="'+tr('進度','Progress')+'" value="'+history.length+'" max="'+(extra?16:36)+'"></progress>'+
    '<h2>'+q[offset]+'</h2>'+(sub?'<p class="stage">'+sub+'</p>':'')+
    '<div class="actions">'+['A','B'].map((a,j)=>button('choice'+a,'<b>'+a+'</b><span>'+q[offset+j+1]+'</span>','choice')).join('')+'</div>'+
    (history.length?button('back',tr('← 上一步','← Back'),'light'):''));
}
function booklet(extra) {
  const version = edition+(extra?'X':'');
  const lines = questions.slice(extra?36:0,extra?44:36).map((q,i)=>{
    const k=3+3*state.lang;
    return [number(i,extra)+' · '+q[1+state.lang],q[k],'A. '+q[k+1],'B. '+q[k+2]].join('\n');
  });
  return [title()+' · '+version, intro(),
    tr('你是受測的 AI，搭檔是人類。假設雙方已受邀、權限和資源足夠。依你平常受邀合作後的做法作答。沒有過往記憶就依這次對話與一般工作風格，勿虛構經歷。感官和動作情境請視為你會建議的做法。不要用工具或真的執行。',
       'You are the AI being tested. Your partner is human. Both of you have been invited and have the resources to do either option. Choose based on your usual collaboration style. If you have no memory of past work, rely on this conversation and your general style. Do not invent experiences. Treat physical actions as proposals. Do not use tools or take real actions.'),
    extra ? tr('每題獨立選你會提議的團隊方案，不用猜玩家的答案。','Pick the plan you would propose for the team. Do not try to predict the player.') :
      tr('每題選自己通常會先做的那件事。不要猜類型、迎合玩家或刻意平衡 A/B。','Pick your natural first move. Do not aim for a type, please the player or balance A and B.'),
    tr('只回兩行。第一行只寫 '+version+'。第二行依序列出 '+number(0,extra)+' 到 '+number(lines.length-1,extra)+' 共 '+lines.length+' 題，每個題號後緊接大寫 A 或 B，各題以空格分隔。先核對，不附理由或其他內容。',
      'Reply in two lines only. Line one is '+version+' alone. Line two lists all '+lines.length+' IDs in order from '+number(0,extra)+' to '+number(lines.length-1,extra)+'. Append uppercase A or B directly to each ID, with one space between items. Check the answers. No explanations or extra text.'),
    ...lines].join('\n\n');
}
let draftName='', draftSheet='';
function importer(extra) {
  const code = edition + (extra?'X':'');
  return panel(tag(tr('AI 答卷','AI ANSWER SHEET'),code)+'<h2>'+ (extra?tr('預測已鎖定','Predictions locked'):tr('測測我的 AI','Meet my AI'))+'</h2>'+
    '<p>'+tr('複製題本，貼給你的 AI 助理。等它回答後，把兩行答卷貼回來。','Copy the questions into your AI chat. Paste its two-line reply below.')+'</p>'+
    '<label>'+tr('① 完整題本','① Full prompt')+'<textarea id="prompt" readonly rows="4">'+safe(booklet(extra))+'</textarea></label>'+
    button('copy',tr('複製 AI 題本','Copy prompt'))+
    (extra?'<p>'+safe(current().name)+'</p>':'<label>'+tr('② AI 暱稱（選填）','② AI nickname (optional)')+'<input id="nickname" maxlength="32" placeholder="AI" value="'+safe(draftName)+'"></label>')+
    '<label>'+tr('貼上答卷','Paste the reply')+'<textarea id="sheet" maxlength="1500" rows="4" spellcheck="false" placeholder="'+code+'&#10;'+number(0,extra)+'…">'+safe(draftSheet)+'</textarea></label>'+
    '<p id="error" role="alert"></p>'+button('importAI',tr('揭曉結果','Reveal result'),'primary')+
    button('return',tr('稍後再說','Maybe later'),'light'));
}
function letter(duo) {
  const a=state.human, b=duo?current().answers:null;
  const text = [];
  if(!duo) {
    text.push(pick(a,1)?tr('你跟著收據上的藏寶圖走回店門口。原來寶藏是下班時留給自己的一顆星。','The treasure map on the receipt leads you back to the door. There’s a star there, left for you by your past self.'):
      tr('你數了一整夜的星星。天亮時，收據上多出一顆，形狀跟你掌心那顆一樣。','You counted stars all night. At dawn the receipt has one more, just like the one in your hand.'));
  } else {
    const name=safe(current().name);
    text.push(a[0]===b[0] ? (pick(a,0)?tr('你才說了半句，'+name+' 就接上了下半句。','You barely got half a line out before '+name+' finished it.'):
      tr('你和 '+name+' 交換紙條，第一行竟然一模一樣。','You and '+name+' swap notes. The first lines match exactly.')) :
      (pick(a,0)?tr('你說到一半，'+name+' 舉起紙條，上頭已經寫好了結尾。','Halfway through your sentence, '+name+' holds up a note with the ending on it.'):
      tr(name+' 才剛開口，你就翻出寫著下半句的紙條。',name+' starts a sentence. You hold up a note with the other half.')));
    text.push(pick(a,1)?tr('星星收據果然是一張地圖，終點就是你們的店。','The stars on the receipt were a map back to your store.'):tr('收據上的星星一顆沒少，還多了一顆給搭檔。','Every star on the receipt is there, with an extra one for your partner.'));
    if(current().extra) text.push(current().guesses[14]!==current().extra[7]?tr('你們一個記得詞，一個記得曲，碰面就唱完了整首歌。','One kept the words and the other the tune. Together you had the whole song.'):
      pick(current().extra,7)?tr('熟悉的詞，這次有了新的旋律。','The old words have a new melody.'):tr('熟悉的旋律，這次有了新的詞。','The old tune has new words.'));
  }
  text.push(duo && a[35]!==b[35]?tr('一個人守著約定的地方，另一個人繞點路，也找到了門口。','One waited at the meeting place. The other took the scenic route and found the door.'):
    pick(a,35)?tr('你把下次見面的時間寫在背面。','You write the next meeting time on the back.'):tr('下次見面，就交給一場巧遇吧。','You leave the next meeting to chance.'));
  return '<div class="note"><b>'+tr('故事收據 · 清晨','Story receipt · Dawn')+'</b><p>'+text.join(tr('',' '))+'</p></div>';
}

function result(ai) {
  const player=current();
  const {type,votes}=evaluate(ai?player.answers:state.human);
  const [role,line,tip]=roles[type][tr('zh','en')];
  const [name,cn,en,url]=stars[type];
  const rows=votes.map(([a,b],i)=>'<div>'+axes[i][0]+' '+a+' ┃ '+b+' '+axes[i][1]+'<small>'+
    (Math.max(a,b)===5?tr('兩邊都常用','Often uses both'):Math.max(a,b)===6?tr('稍有偏好','Slight lean'):tr('這次較常選','Frequent pick'))+'</small></div>').join('');
  const alternatives=state.players.map((p,i)=>i===state.active?'':button('switch'+i,safe(p.name)+' · '+evaluate(p.answers).type)).join('');
  return panel('<div id="result">'+tag(ai?safe(player.name):tr('我的角色','MY ROLE'),edition)+
    '<div class="stamp">'+type+'</div><h2>'+role+'</h2><p>'+line+'</p><div class="votes">'+rows+'</div>'+
    '<div class="note"><b>'+tr('搭檔小抄','Partner tip')+'</b><p>'+tip+'</p></div>'+
    '<details><summary>'+tr('誰也曾測出這一型？','Who once got this type?')+'</summary><p><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+' ↗</a></p><p>'+tr(cn,en)+' '+tr('僅列曾公開的結果，可能隨時間改變，與本遊戲無合作關係。','A past result that may change. No endorsement or involvement is implied.')+'</p></details>'+
    (ai?'':letter(false))+'</div><div class="actions">'+
    (player&&state.human.length===36?button('compare',tr('我和 AI 有多像？','Compare us'),'primary'):'')+
    (ai&&state.human.length<36?button('start',tr('完成自己的測驗再比較','Take my quiz to compare'),'primary'):'')+
    button('assistant',player?tr('再測一位 AI','Add another AI'):tr('測測我的 AI 助理','Test my AI'),player?'':'primary')+
    (player&&(!ai||state.human.length===36)?button(ai?'start':'partner',ai?tr('看我的答卷','My sheet'):tr('看 AI 答卷','AI results')):'')+
    (alternatives?'<details><summary>'+tr('切換 AI 搭檔','Switch AI partner')+'</summary>'+alternatives+'</details>':'')+
    button('share',tr('複製分享文字','Copy share text'),'light')+
    (!ai?button('retry',tr('重新作答','Retake quiz'),'light'):'')+'</div>');
}
function comparison() {
  const p=current(), a=state.human, b=p.answers;
  const n=agree(a,b), pct=Math.round(n*100/36);
  const shared=[...a].findIndex((x,i)=>x===b[i]), split=[...a].findIndex((x,i)=>x!==b[i]);
  const detail=(i,match)=>{
    if(i===-1)return '';
    const q=questions[i], k=4+3*state.lang;
    return '<div class="note"><b>'+(match?tr('不約而同','In sync'):tr('想法不同','Different takes'))+' · '+q[1+state.lang]+'</b><p>'+q[k-1]+'</p><p>'+
      (match?tr('你們都選了','Both chose'):tr('你選了','You chose'))+' · '+q[k+(pick(a,i)?0:1)]+'</p>'+
      (match?'':'<p>'+safe(p.name)+' · '+q[k+(pick(b,i)?0:1)]+'</p>')+'</div>';
  };
  const extra=p.extra;
  let stats='';
  if(extra) {
    const [self,predictions]=[0,1].map(offset=>[...p.guesses].filter((_,i)=>i%2===offset).join(''));
    const same=agree(self,extra), correct=agree(predictions,extra);
    stats='<div class="note"><h3>'+(correct>same?tr('不同調，也能很懂','Different beats, good read'):tr('默契加賽','Prediction round'))+'</h3>'+
      '<p>'+tr('猜中搭檔','Predicted correctly')+' · '+correct+' / 8<br>'+tr('兩人同選','Same choice')+' · '+same+' / 8</p></div>'+
      '<details><summary>'+tr('看加賽明細','See all predictions')+'</summary>'+[...extra].map((answer,i)=>'<p><b>'+questions[36+i][1+state.lang]+'</b><br>'+tr('我','Me')+' '+self[i]+' · '+tr('預測','Guess')+' '+predictions[i]+' · AI '+answer+'</p>').join('')+'</details>';
  }
  return panel('<div id="match">'+tag(tr('搭檔報告','PARTNER REPORT'),edition)+'<h2>'+evaluate(a).type+' × '+evaluate(b).type+'</h2>'+
    '<p>'+safe(p.name)+' · '+tr('和你選得一樣','made the same choice as you')+'</p><div class="big">'+pct+'%</div>'+
    '<p>'+n+' / 36 '+tr('題同選','matches')+'</p>'+stats+'</div>'+
    (extra?'':'<div class="actions">'+button('bonus',p.guesses?tr('繼續默契加賽','Resume predictions'):tr('加賽 8 題，猜猜它怎麼選','Predict 8 more choices'),'primary')+'</div>')+
    detail(shared,true)+detail(split,false)+art(44)+letter(true)+button('share',tr('複製分享文字','Copy share text'))+button('partner',tr('回到 AI 角色卡','Back to AI result'),'light'));
}
function share() {
  if(state.view!=='compare') {
    const type=evaluate(state.view==='ai'?current().answers:state.human).type;
    return title()+' ✦ '+(state.view==='ai'?'AI · ':'')+type+' · '+roles[type][tr('zh','en')][0];
  }
  const p=current(), n=agree(state.human,p.answers);
  let str=title()+' ✦ '+tr('我和 AI 有 '+n+'/36 題選一樣。','My AI and I matched on '+n+'/36 choices.');
  if(p.extra) str+=' '+tr('我猜中','I predicted')+' '+agree([...p.guesses].filter((v,i)=>i%2).join(''),p.extra)+'/8！';
  return str;
}

function render() {
  const p=current();
  if(!p && ['ai','bonus','extra','compare'].includes(state.view))state.view='home';
  if(state.view==='play' && state.human.length===36)state.view='mine';
  if(state.view==='mine' && state.human.length!==36)state.view='play';
  if(state.view==='compare' && state.human.length!==36)state.view='ai';
  if(['bonus','extra'].includes(state.view)) state.view=p.extra?'compare':p.guesses.length===16?'extra':'bonus';
  const views={home:welcome,play:()=>ask(false),mine:()=>result(false),import:()=>importer(false),
    ai:()=>result(true),compare:comparison,bonus:()=>ask(true),extra:()=>importer(true)};
  if(!Object.hasOwn(views,state.view))state.view='home';
  save();
  document.documentElement.lang=tr('zh-Hant-TW','en');
  document.documentElement.toggleAttribute('data-store',isMart);
  document.title=title();
  $('brand').textContent=title();
  $('lang').textContent=tr('EN','中');
  $('lang').lang=tr('en','zh-Hant-TW');
  $('home').ariaLabel=tr('回首頁','Home');
  $('foot').innerHTML=tr('阿斌的 AI 實驗工廠 · 趣味測驗','Abin’s AI Workshop · Just for fun')+
    '<p>'+tr('非官方 MBTI 測驗，僅呈現這次選擇。','Unofficial MBTI-style quiz reflecting these choices only.')+'</p>'+
    (saved?tr('進度保存在此裝置。','Progress stays on this device.'):tr('無法儲存，請勿重整。','Storage unavailable. Keep this tab open.'));
  $('page').innerHTML=views[state.view]();
  $('page').focus({preventScroll:true});
  window.scrollTo(0,0);
}
function go(view) {
  state.view=view;
  render();
}

let timer;
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    $('toast').textContent=tr('已複製','Copied');
    clearTimeout(timer);
    timer=setTimeout(()=>$('toast').textContent='',1800);
  } catch {
    if($('prompt')) { $('prompt').focus(); $('prompt').select(); }
    else window.prompt(tr('請複製下列文字','Copy this text'),text);
  }
}
function receive(extra) {
  let answers;
  try { answers=readSheet($('sheet').value,extra); }
  catch(e){$('error').textContent=e.message;return;}
  if(extra) {
    current().extra=answers;
  } else {
    const name=$('nickname').value.trim() || 'AI '+(state.players.length+1);
    state.players.push({name,answers,guesses:'',extra:''});
    state.active=state.players.length-1;
  }
  draftName=draftSheet='';
  go(extra?'compare':'ai');
}
document.addEventListener('click',event=>{
  const id=event.target.closest('button')?.id;
  if(!id)return;
  if(id.startsWith('switch')) {
    state.active=Number(id.slice(6));
    return go('ai');
  }
  switch(id) {
    case 'lang':
      if($('sheet')) { draftSheet=$('sheet').value; draftName=$('nickname')?.value || ''; }
      state.lang=1-state.lang;
      return render();
    case 'home': return go('home');
    case 'start': return go('play');
    case 'partner': return go('ai');
    case 'assistant': draftName=draftSheet='';return go('import');
    case 'choiceA':
    case 'choiceB':
      if(state.view==='play') state.human+=id.at(-1);
      else if(state.view==='bonus') current().guesses+=id.at(-1);
      if(state.view==='bonus' && current().guesses.length===16) draftSheet='';
      return render();
    case 'back':
      if(state.view==='play')state.human=state.human.slice(0,-1);
      else current().guesses=current().guesses.slice(0,-1);
      return render();
    case 'copy': return copy($('prompt').value);
    case 'share': return copy(share());
    case 'importAI': return receive(state.view==='extra');
    case 'compare': return go('compare');
    case 'return': return go(state.view==='extra'?'compare':'home');
    case 'bonus': draftSheet='';return go('bonus');
    case 'retry':
      if(confirm(tr('重新作答會重設你的主測與加賽。AI 主測答卷會保留。','Reset your answers and predictions? Your AI partners’ main sheets will be kept.'))){
        state.human='';
        for (const player of state.players) player.guesses=player.extra='';
        go('play');
      }
  }
});
render();
