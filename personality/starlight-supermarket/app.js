'use strict';

const el = id => document.getElementById(id);
const escapeText = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');
const fresh = () => ({lang:'zh', screen:'welcome', answers:'', bots:[], active:0});
let canSave = true;
function restore() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE));
    if (data && ['zh','en'].includes(data.lang) &&
        typeof data.answers === 'string' && /^[AB]{0,20}$/.test(data.answers) &&
        Array.isArray(data.bots) && data.bots.every(b => complete(b.answers) &&
            typeof b.name === 'string' && b.name.length <= 32) &&
        Number.isInteger(data.active) && data.active >= 0 && data.active < Math.max(1,data.bots.length)) {
      return data;
    }
  } catch { /* Discard only the invalid quiz state. Storage is checked on save. */ }
  return fresh();
}

let state = restore();
const t = (zh,en) => state.lang === 'zh' ? zh : en;
const bot = () => state.bots[state.active];
const title = () => t('星光超市','Starlight Supermarket');
const aiLabel = () => t('🤖 測測我的 AI 助理','🤖 Test my AI assistant');
const compareLabel = () => t('💞 我和 AI 有多像？','💞 How alike are we?');
const art = (id,kind='') => '<img class="art '+kind+'" alt="" width="406" height="406" src="./art/'+numberOf(id)+'.webp">';
const btn = (id,copy,kind='') => '<button type="button" id="'+id+'" class="'+kind+'">'+copy+'</button>';
const divider = '<div class="divider" aria-hidden="true">✦</div>';
const strip = '<div class="awning" aria-hidden="true"></div>';
const head = (text,side='') => '<div class="eyebrow"><span>'+text+'</span><span>'+side+'</span></div>';
const seal = '<span class="seal" aria-hidden="true">✦</span>';

function welcome() {
  const done = complete(state.answers);
  const action = done ? t('查看我的人格結果','See my result') :
    (state.answers ? t('繼續作答','Resume quiz')+' · '+(state.answers.length+1)+'/20' : t('開始我的人格測驗','Start my personality quiz'));
  return '<section class="ticket welcome">'+
    '<div class="illustration">'+art(0)+'</div><div class="paper">'+
    '<div class="label">'+t('STARLIGHT SUPERMARKET','THE PERSONALITY QUIZ')+'</div>'+
    '<h1>'+title()+'</h1>'+
    '<div class="intro">'+t('一台推車，20 個選擇。<br>你會把什麼樣的自己帶回家？','One cart. Twenty choices.<br>Which side of yourself will you take home?')+'</div>'+
    divider+btn('start',action,'primary')+
    '<p class="tease">'+t('完成自己的人格測驗後，還可以追加「🤖 測測我的 AI 助理」和「💞 我和 AI 有多像？」。','After your quiz, you can try “🤖 Test my AI assistant” and “💞 How alike are we?”')+'</p>'+
    '</div></section>';
}

function question() {
  const i=state.answers.length;
  const q=questions[i];
  const [name,ask,a,b]=q[state.lang];
  const progress=i+1;
  const choice=(key,label)=>btn('pick'+key,'<span class="letter">'+key+'</span><span>'+label+'</span>','option');
  return '<section class="ticket question"><div class="illustration">'+art(q.art)+'</div>'+
    '<div class="paper">'+head(name,numberOf(progress)+' / 20')+
    '<progress value="'+progress+'" max="20" aria-label="'+t('進度','Progress')+'"></progress>'+
    '<h1>'+ask+'</h1>'+
    '<div class="choices">'+choice('A',a)+choice('B',b)+'</div>'+
    (i>0?btn('back',t('回上一題','Previous question'),'plain'):'<p class="hint">'+t('選最像平常的你，沒有標準答案。','Pick what feels natural. There’s no right answer.')+'</p>')+
    '</div></section>';
}

const topics = [
  ['喜歡做什麼','What you enjoy'],['有什麼特性','Your strengths and quirks'],
  ['這類型的人通常如何','Your everyday patterns'],['情感中','In relationships'],
  ['事業上','At work'],['家庭中','With family'],['朋友中','Among friends']
];
const dimensions = [
  ['互動','Interaction'],['觀察','Perception'],['決策','Decisions'],['步調','Pace']
];
function chart(votes) {
  const rows=votes.map(([a,b],i)=>{
    const x=a*20, y=b*20;
    return '<div class="axis"><p><b>'+axes[i][0]+' '+x+'%</b><span>'+t(...dimensions[i])+'</span><b>'+y+'% '+axes[i][1]+'</b></p>'+
      '<div class="track"><div style="width:'+x+'%"></div></div></div>';
  }).join('');
  return '<section class="block"><h2>'+t('四個面向的傾向','Four preferences')+'</h2>'+rows+
    '<p class="hint">'+t('每個面向各 5 題。60% 與 40% 只差一題，兩種做法可能都很像你。','Five questions per pair. A 60/40 split is just one answer apart. Both approaches may feel familiar.')+'</p></section>';
}
function examples(type) {
  const [name,zh,en,url]=stars[type];
  return '<details class="block"><summary>'+t('誰也曾測出這一型？','Who else has had this result?')+'</summary>'+
    '<a target="_blank" rel="noopener noreferrer" href="'+escapeText(url)+'">'+escapeText(name)+' '+t('（來源）','(source)')+'</a>'+
    '<p>'+t(zh,en)+' '+t('這是曾公開過的測驗結果，可能隨時間改變。','This public result is a snapshot and can change over time.')+'</p></details>';
}

function result(isAI) {
  const {type,votes}=score(isAI?bot().answers:state.answers);
  const [role,opening,...paragraphs]=profiles[type][state.lang];
  const image=type.includes('N') ? (type.includes('F')?21:22) : (type.endsWith('J')?23:24);
  const details=topics.map((topic,i)=>'<section class="story" data-part="'+i+'">'+
    '<h3>'+t(...topic)+'</h3><p>'+paragraphs[i]+'</p></section>').join('');
  const otherBots=state.bots.map((entry,i)=>
    btn('bot-'+i,escapeText(entry.name)+' · '+score(entry.answers).type,'secondary')).join('');
  return '<article class="receipt" id="result">'+strip+
    '<div class="result-heading"><div class="badge-art">'+art(image)+seal+'</div>'+
    '<div>'+head(isAI?escapeText(bot().name)+t(' 的結果',' · AI result'):t('我的人格卡','My personality card'))+
    '<strong class="code">'+type+'</strong><h1>'+role+'</h1><p>'+opening+'</p></div></div>'+
    (isAI?'<p class="aside">'+t('以下借用人物故事描述 AI 這次的選擇。情感、家庭等段落是角色設定，不代表 AI 的真實經歷。','This profile tells a fictional human story based on the AI’s choices. Its relationships and family life are part of the character.')+'</p>':'')+
    '<div class="stories">'+details+'</div>'+chart(votes)+examples(type)+
    '<div class="actions">'+divider+'<h2>'+t('還想繼續嗎？','One more stop?')+'</h2>'+
    (isAI?btn('compare',compareLabel(),'primary')+btn('mine',t('回到我的結果','Back to my result'),'secondary'):
      btn('assistant',aiLabel(),'primary')+(otherBots?'<h3>'+t('已測過的助理','Saved assistants')+'</h3>'+otherBots:''))+
    btn('copySummary',t('複製分享文字','Copy share text'),'plain')+
    (!isAI?btn('reset',t('重新測驗','Start over'),'plain'):'')+'</div></article>';
}

let draft = {name:'', sheet:''};
function importer() {
  return '<section class="receipt">'+strip+
    '<div class="compact-heading">'+art(25)+'<h1>'+aiLabel()+'</h1></div>'+
    '<p>'+t('把完整題本貼到你的 AI 對話，等它選完同樣的 20 題，再把兩行答卷貼回來。','Send this prompt to your assistant. It gets the same 20 questions. Paste its two-line answer sheet below.')+'</p>'+
    '<label for="prompt">'+t('助理題本','Assistant prompt')+'</label>'+
    '<textarea id="prompt" rows="5" readonly spellcheck="false">'+escapeText(makePrompt(state.lang))+'</textarea>'+
    btn('copyPrompt',t('複製完整題本','Copy full prompt'),'secondary')+
    '<label for="nickname">'+t('AI 暱稱（選填）','AI nickname (optional)')+'</label>'+
    '<input id="nickname" maxlength="32" autocomplete="off" value="'+escapeText(draft.name)+'" placeholder="AI '+(state.bots.length+1)+'">'+
    '<label for="sheet">'+t('AI 回傳的兩行答卷','Two-line reply')+'</label>'+
    '<textarea id="sheet" rows="4" spellcheck="false" autocomplete="off" autocapitalize="off" aria-describedby="error" placeholder="'+VERSION+'&#10;01A 02B … 20B">'+escapeText(draft.sheet)+'</textarea>'+
    '<p id="error" role="alert"></p>'+
    btn('reveal',t('揭曉 AI 的人格','Reveal my AI’s result'),'primary')+
    btn('mine',t('回到我的結果','Back to my result'),'plain')+'</section>';
}

function comparison() {
  const {left,right,mask,sameLetters,sameAnswers,personality,sync} = compareSheets(state.answers,bot().answers);
  const [zhTitle,story,enTitle,text]=pairings[mask];
  const metric=(name,value,count,label)=>'<div><h3>'+name+'</h3><strong>'+value+'%</strong><span>'+count+' '+label+'</span></div>';
  const lines=axes.map((_,i)=>{
    const key=mask[i]==='1'?left[i]:'mix';
    return '<section class="story"><h3>'+left[i]+' × '+right[i]+' · '+
      t(...dimensions[i])+'</h3><p>'+t(...axisLines[i][key])+'</p></section>';
  }).join('');
  const list=questions.map((q,i)=>{
    const [title,ask,a,b]=q[state.lang];
    const equal=state.answers[i]===bot().answers[i];
    return '<li><b>'+numberOf(i+1)+' · '+title+'</b><p>'+ask+'</p><p>'+
      (equal?t('一起選','Both'):t('我','Me'))+' · '+(state.answers[i]==='A'?a:b)+'</p>'+
      (equal?'':'<p>AI · '+(bot().answers[i]==='A'?a:b)+'</p>')+'</li>';
  }).join('');
  return '<article class="receipt" id="match">'+strip+
    '<div class="compact-heading">'+art(26)+'<div>'+head(t('我','Me')+' × '+escapeText(bot().name))+
    '<h1>'+left+' × '+right+'</h1></div></div>'+
    '<div class="metrics">'+metric(t('人格相似度','Personality similarity'),personality,sameLetters+' / 4',t('個字母相同','letters match'))+
    metric(t('選擇同步率','Choice sync'),sync,sameAnswers+' / 20',t('題同選','picks match'))+'</div>'+
    '<div class="pair"><h2>'+t(zhTitle,enTitle)+'</h2><p>'+t(story,text)+'</p></div>'+
    '<div class="stories">'+lines+'</div><details class="block"><summary>'+t('逐題看我們的選擇','Compare all 20 picks')+'</summary><ol>'+list+'</ol></details>'+
    '<div class="actions">'+btn('copySummary',t('複製配對分享文字','Copy match summary'),'primary')+
    btn('their',t('看 AI 的結果','View AI result'),'secondary')+btn('mine',t('回到我的結果','Back to my result'),'plain')+'</div></article>';
}

const GAME_URL = 'https://redwakame.github.io/factory/personality/starlight-supermarket/';
function shareClosing() {
  return t(
    '感謝試玩！更多遊戲：https://play.muse-ai.cv/ ｜意見交流歡迎在 X 標記 @adarobot666',
    'Thanks for playing! More games: https://play.muse-ai.cv/ · Feedback & chat on X: @adarobot666'
  );
}
function summaryText() {
  if(state.screen==='comparison') {
    const report=compareSheets(state.answers,bot().answers);
    return [title()+' · '+report.left+' × '+report.right,
      pairings[report.mask][t(0,2)],
      t('人格相似度','Personality similarity')+' '+report.personality+'%',
      t('選擇同步率','Choice sync')+' '+report.sync+'%',
      GAME_URL,
      shareClosing()].join('\n');
  }
  const ai=state.screen==='assistantResult';
  const type=score(ai?bot().answers:state.answers).type;
  return [title()+' ✦ '+(ai?'AI · ':'')+type+' · '+profiles[type][state.lang][0], GAME_URL, shareClosing()].join('\n');
}

function permitted(view) {
  if(view==='welcome') return view;
  if(!complete(state.answers)) return 'question';
  if(view==='import') return view;
  if(bot() && ['assistantResult','comparison'].includes(view)) return view;
  return 'myResult';
}

function render(screen, keepPosition=false) {
  const anchors = keepPosition ? [...document.querySelectorAll('.story,.actions,.block,label')] : [];
  const index = anchors.findIndex(node => node.getBoundingClientRect().bottom > 72);
  const oldTop = index >= 0 ? anchors[index].getBoundingClientRect().top : 0;
  const opened=keepPosition && document.querySelector('details[open]');
  state.screen=permitted(screen);
  try { localStorage.setItem(STORAGE,JSON.stringify(state)); }
  catch { canSave=false; }
  document.documentElement.lang=t('zh-Hant-TW','en');
  document.title=title()+t(' · 人格測驗',' · Personality quiz');
  el('brand').textContent=title();
  el('home').setAttribute('aria-label',t('回到星光超市起點','Starlight Supermarket start screen'));
  for(const lang of ['zh','en']) el(lang).setAttribute('aria-pressed',String(state.lang===lang));
  el('footer').innerHTML='<p>'+t('這是人格趣味測驗，不是心理診斷，也不是官方 MBTI 認證。','This quiz is for fun. It provides neither a psychological diagnosis nor official MBTI certification.')+
    '</p><nav class="game-links" aria-label="'+t('更多遊戲','More games')+'">'+
    '<a href="../../">'+t('謎匣','Mystery Box')+'</a>'+
    '<a href="../../color/">'+t('拾色帖','Hue Note')+'</a>'+
    '<a href="../../cat/">'+t('占卜小貓','Fortune Cat')+'</a>'+
    '<a href="../../paris/'+t('','?lang=en')+'">'+t('環遊世界・巴黎聖誕篇','World Tour · Christmas in Paris')+'</a>'+
    '</nav><p>'+t('阿斌的 AI 實驗工廠','Abin’s AI Workshop')+' · '+
    (canSave?t('進度只存於此瀏覽器','Saved in this browser only'):t('暫時無法儲存，請勿重整','Storage unavailable. Keep this tab open.'))+'</p>'+
    '<p><a href="https://x.com/adarobot666" target="_blank" rel="noopener noreferrer">'+
    t('在 X 追蹤 @adarobot666','Follow @adarobot666 on X')+'</a></p>';
  const pages={welcome,question,myResult:()=>result(false),import:importer,assistantResult:()=>result(true),comparison};
  el('page').innerHTML=pages[state.screen]();
  if (opened) document.querySelector('details').open=true;
  if(!keepPosition) {
    el('page').focus({preventScroll:true});
    window.scrollTo(0,0);
  } else if (index >= 0) {
    const translated=document.querySelectorAll('.story,.actions,.block,label')[index];
    if(translated) window.scrollBy(0,translated.getBoundingClientRect().top-oldTop);
  }
}

function importSheet() {
  const answer=parseSheet(el('sheet').value);
  if (answer.error) {
    const errors={
      version:t('版本不符。第一行必須是 ','Wrong edition. The first line must be ')+VERSION,
      lines:t('請只貼上兩行答卷，不含其他說明。','Paste exactly two lines without any extra text.'),
      count:t('第二行需要 20 個答案，答案間只留一個半形空格。','Line two must contain 20 answers separated by single spaces.'),
      item:t('請檢查題號順序或選項，應為 ','Check the order and the answer. Expected ')+answer.id+'A '+t('或','or')+' '+answer.id+'B'
    };
    el('error').textContent=errors[answer.error];
    el('sheet').setAttribute('aria-invalid','true');
    return;
  }
  state.bots.push({name:el('nickname').value.trim() || 'AI '+(state.bots.length+1), answers:answer.answers});
  state.active=state.bots.length-1;
  draft={name:'',sheet:''};
  render('assistantResult');
}

let notice;
async function copy(text, prompt=false) {
  try {
    await navigator.clipboard.writeText(text);
    el('status').textContent=t('已複製','Copied');
    clearTimeout(notice);
    notice=setTimeout(()=>el('status').textContent='',2000);
  } catch {
    if(prompt && el('prompt')) {
      el('prompt').focus();
      el('prompt').select();
      el('status').textContent=t('已選取題本，請手動複製','Prompt selected. Copy it manually.');
      notice=setTimeout(()=>el('status').textContent='',3000);
    } else window.prompt(t('請複製文字','Copy this text'),text);
  }
}
document.addEventListener('click',e=>{
  const id=e.target.closest('button')?.id;
  if(!id) return;
  if(id.startsWith('bot-')){
    state.active=Number(id.slice(4));
    return render('assistantResult');
  }
  switch(id) {
    case 'zh':
    case 'en':
      if(id===state.lang) return;
      if(el('sheet')) draft={name:el('nickname').value,sheet:el('sheet').value};
      state.lang=id;
      return render(state.screen,true);
    case 'home': return render('welcome');
    case 'start': return render('question');
    case 'back': state.answers=state.answers.slice(0,-1);return render('question');
    case 'pickA':
    case 'pickB':
      state.answers+=id.at(-1);
      return render('question');
    case 'assistant': draft={name:'',sheet:''};return render('import');
    case 'mine': return render('myResult');
    case 'their': return render('assistantResult');
    case 'copyPrompt': return copy(el('prompt').value,true);
    case 'reveal': return importSheet();
    case 'compare': return render('comparison');
    case 'copySummary': return copy(summaryText());
    case 'reset':
      if(confirm(t('重新作答會取代你的人格結果，已存的 AI 答卷會保留。確定嗎？','Replace your own result? Saved AI sheets will be kept.'))) {
        state.answers='';
        render('question');
      }
  }
});
render(state.screen);
