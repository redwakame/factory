"use strict";
(()=>{
const decks=__DECKS__;
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const write=(sel,v)=>$(sel).textContent=v,show=(sel,on)=>$(sel).hidden=!on;
const el=(tag,txt,cl)=>{const o=document.createElement(tag);if(txt!=null)o.textContent=txt;if(cl)o.className=cl;return o};
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const button=(s,fn,c='quiet')=>{const b=el('button',s,c);b.onclick=fn;return b};
const setButton=(s,i,label)=>{const b=$(s);b.innerHTML=icon(i);b.append(document.createTextNode(label))};
const chars='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const randomID=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>chars[x%32]).join('');
const seq=n=>Array.from({length:n},(_,k)=>k),fill=n=>String(n).padStart(2,'0');
const watch=['白露','霜河','星砂','青禾','墨羽','冬石','赤霞','夜嵐','雲岫','灰燼','霧松','紫蘇'];
const enWatch=['Bailu','Shuanghe','Xingsha','Qinghe','Moyu','Dongshi','Chixia','Yelan','Yunxiu','Huijin','Wusong','Zisu'];
const deckById=Object.fromEntries(decks.map(d=>[d.quiz.id,d]));
/* ASSISTANT */
let en=startLang==='en',active=null,results=[],used=[],inPlay=false,stored=true,busy=false,toastID,music,ctx;
// Keep both playtest runs entirely separate from the original offline saves.
const rootKey=(agentEdition?'Nightfall.I.agent.1.'+recipient+'.':'Nightfall.I.dual.1.')+decks[0].quiz.id;
const runs={solo:null,chat:null};
const letterEdition='1.3';
const modeName=mode=>mode==='chat'?t('一般 AI 對話','AI chat'):t('AI 自主挑戰','Autonomous AI');
const chatMode=()=>active?.mode==='chat';
const pending=mode=>runs[mode]&&!runs[mode].finished;

const t=(zh,eng)=>en?eng:zh;
const quiz=()=>deckById[active.book].quiz;
const names=()=>quiz().names.map(i=>(en?enWatch:watch)[i]);
const tabs=()=>t(['守夜廳','鐘樓','燈陣','密室'],['Watch Hall','Bell Tower','Lanterns','Vault']);
const notice=txt=>{clearTimeout(toastID);write('#toast',txt);show('#toast',true);toastID=setTimeout(()=>show('#toast',false),2900)};
function duration(ms){let n=Math.max(0,Math.floor(ms/1000));return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(fill).join(':')}
function validState(s){
 return s&&Array.isArray(s.truth)&&Array.isArray(s.moves)&&Object.hasOwn(deckById,s.book)&&typeof s.id==='string'&&s.id.startsWith('NF1-'+s.book+'-')&&Number.isFinite(s.start)&&Number.isInteger(s.tab)&&s.tab>=0&&s.tab<4&&
 [s.holder,...s.truth].every(i=>Number.isInteger(i)&&i>=-1&&i<6)&&s.truth.length<=3&&s.bad>=-1&&s.bad<deckById[s.book].quiz.records.length&&
 /^[1-8]{0,8}$/.test(s.order)&&s.moves.every(n=>Number.isInteger(n)&&n>=0&&n<36)&&typeof s.letter==='string';
}
function storageNote(){
 write('#saveStatus',stored?t('已存於此瀏覽器','Saved in this browser'):t('僅存於本分頁，請勿重新整理','Tab only. Do not reload.'));
}
function persist(){
 try{
  localStorage.setItem(rootKey,JSON.stringify({en,runs,results,used}));stored=true;
 }catch{stored=false}
 storageNote();
}
try{
 const raw=localStorage.getItem(rootKey);
 if(raw){
  const st=JSON.parse(raw);
  en=st.en===true;results=Array.isArray(st.results)?st.results.filter(r=>typeof r?.text==='string'&&r.text.startsWith('Nightfall I | NF1-')):[];
  used=Array.isArray(st.used)?st.used.filter(k=>Object.hasOwn(deckById,k)):[];
  for(const mode of Object.keys(runs)){
   const run=st.runs?.[mode];
   if(run?.mode===mode&&validState(run)){
    // A cached draft letter belongs to the edition that sealed it. Keep the
    // room inputs, elapsed time, and any already submitted reports intact.
    if(!run.finished && run.letter && run.letterEdition!==letterEdition)run.letter='';
    runs[mode]=run;
   }
  }
 }
 localStorage.setItem(rootKey+'.check','1');localStorage.removeItem(rootKey+'.check');
}catch{stored=false}
const panel=$('#panel'),contents=$('#panelContent');
function modal(title,...nodes){
 write('#modalTitle',title);contents.replaceChildren(...nodes);$('#closeModal').ariaLabel=t('關閉','Close');panel.showModal();panel.scrollTop=0;
}
$('#closeModal').onclick=()=>panel.close();
function tone(hz,len=1.5,v=.047){
 if(!ctx||ctx.state!=='running'||!music)return;
 const a=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.frequency.value=hz;osc.connect(gain);gain.connect(ctx.destination);gain.gain.setValueAtTime(.001,a);
 gain.gain.exponentialRampToValueAtTime(v,a+.045);gain.gain.exponentialRampToValueAtTime(.0001,a+len);osc.start();osc.stop(a+len+.05);
}
function musicLabel(){
 const b=$('#music');b.innerHTML=icon(music?'sound':'mute');
 b.setAttribute('aria-pressed',String(!!music));b.setAttribute('aria-label',b.title=music?t('關閉音效','Mute'):t('開啟音效','Enable sound'));
}
$('#music').onclick=async()=>{
 try{
  if(music){clearInterval(music);music=null;await ctx.suspend()}
  else{ctx??=new AudioContext();await ctx.resume();let k=0;
   const play=()=>{tone([146.83,220,293.66,349.23,220,329.63,293.66,196,164.81,220,261.63,329.63][k%12],3.2,.036);if(!(k%4))tone([73.415,65.405,55][k/4%3],6,.055);k++};
   music=setInterval(play,1350);play()
  }
 }catch{notice(t('此瀏覽器無法播放音效','Sound unavailable'))}
 musicLabel();
};
document.addEventListener('visibilitychange',()=>{if(music&&ctx)document.hidden?ctx.suspend():ctx.resume()});
for(let i=0;i<23;i++){
 const s=el('span');s.style.left=(25+Math.random()*74)+'%';s.style.top=(49+Math.random()*56)+'%';s.style.animationDelay=(-14*Math.random())+'s';s.style.animationDuration=(7+Math.random()*10)+'s';$('.dust').append(s);
}
function says(n,[v,x,y]){
 const a=n[x],b=n[y];
 return t([
 '銀鈴在'+a+'的其中一位鄰座手上。',
 '沿圓桌較短的一側數，藏鈴者與'+a+'之間正好隔一人。',
 '藏鈴者坐在'+a+'正對面。',
 '藏鈴者是'+a+'或'+b+'。',
 a+'和'+b+'都沒有藏鈴。',
 '藏鈴者是'+a+'或其兩位鄰座之一。',
 a+'與'+b+'的證詞一真一假。',
 a+'與'+b+'都說了真話。',
 a+'與'+b+'至少有一人說真話。',
 a+'與'+b+'的證詞同真或同假。'
 ],[
 'One of '+a+'’s two immediate neighbors holds the bell.',
 'On the shorter path around the table, exactly one person sits between '+a+' and the bell holder.',
 'The bell holder sits directly opposite '+a+'.',
 'Either '+a+' or '+b+' holds the bell.',
 'Neither '+a+' nor '+b+' holds the bell.',
 'The bell holder is '+a+' or one of '+a+'’s two immediate neighbors.',
 'Exactly one of the statements by '+a+' and '+b+' is true.',
 a+' and '+b+' both told the truth.',
 'At least one of '+a+' and '+b+' told the truth.',
 'The statements by '+a+' and '+b+' are either both true or both false.'
 ])[v];
}
function rules(){
 const texts=t([
 ['AI 自主挑戰','由一位能操作瀏覽器的 AI 獨立入城。可複製題面、記筆記及離線驗算，所有作答都經由遊戲畫面。禁止檢查原始碼、儲存資料、內部函式或請其他人與代理協助解題。'],
 ['一般 AI 對話','由同一位 AI 獨立推理。你只負責複製每關的題目、貼回回覆與操作遊戲。不要提示、幫忙修改答案或上傳遊戲檔案。每關可重貼，只有已套用的答案會進入密室。兩種模式分開存檔、各自計時。'],
 ['三道封印','可以回訪房間，也可反覆嘗試解封。解出密函後請自行判斷真偽。確認交卷前可以修改，確認後同局不能重交。只將一份兩行回報私下交給主持人，由主持人判定。遊戲不會代為傳送。'],
 ['離線與計時','入城開始計時，確認交卷時停止。途中回首頁或休息也計時，沒有倒數。切換語言不換題。新局另抽題本。'],
 ['本機紀錄','同一瀏覽器允許儲存時可在原位置續玩，保留最近 20 份交卷。移動檔案、無痕視窗或清除資料可能使存檔失效。請另存回報。同一局只用一個分頁。']
 ],[
 ['Autonomous AI','One AI operates a browser and solves the puzzles using the visible controls. Notes and offline calculations are allowed. Do not inspect source, storage or internal functions, or seek help from other agents or people.'],
 ['AI chat','Use a single AI to solve all three puzzles. Relay each prompt and reply unchanged, then operate the controls. Do not coach the AI or upload the game. You can replace replies before submission. Only applied answers reach the vault. Each mode has its own run and timer.'],
 ['Three seals','Revisit rooms and try to open the letter as often as you like. You must judge its authenticity. Revise before submitting. A final submission locks this run. Give the host one two-line report in private for a verdict. Nothing is sent automatically.'],
 ['Offline timing','The timer runs from entry to final submission, including breaks and time on the home screen. There is no countdown. Switching languages keeps the same puzzles. A new run draws another set.'],
 ['Local records','If storage is available, reopen the same file in the same browser to resume. The last 20 reports are kept. Moving the file, clearing data or using private browsing may lose progress. Save your report. Use one tab per run.']
 ]);
 if(agentEdition)texts.splice(1,1);
 modal(t('挑戰規則','Challenge rules'),...texts.flatMap(([h,p])=>[el('h4',h),el('p',p)]),button(t('我了解了','Got it'),()=>panel.close(),'primary'));
}
$('#rulesBtn').onclick=rules;
function localize(){
 document.documentElement.lang=t('zh-Hant-TW','en');document.title=t('夜幕堡壘 I ｜ 個人 AI 助理挑戰','Nightfall Fortress I | AI Assistant Challenge');
 write('#lang',t('EN','繁中'));$('#lang').lang=t('en','zh-Hant');$('#lang').title=t('Switch to English','切換為繁體中文');
 musicLabel();setButton('#rulesBtn','book',t('規則','Rules'));
 write('#title',t('夜幕堡壘','Nightfall Fortress'));
 $('#guardName').replaceChildren(t('守方','Keeper'),el('b','Codex'));
 renderHost();
 for(const mode of ['solo','chat']){
   const chat=mode==='chat',resume=pending(mode),b=chat?$('#enterChat'):$('#enter');
   const title=resume?t('繼續 · ','Resume · ')+modeName(mode):modeName(mode);
   const description=resume?runs[mode].id:chat?t('複製題目、貼回答案','Copy and paste replies'):t('直接操作瀏覽器','Browser control');
   const label=el('span');
   label.append(el('b',title),el('small',description));
   b.innerHTML=icon(chat?'chat':'gate');
   b.append(label);
   b.insertAdjacentHTML('beforeend',icon('forward'));
 }
 show('#new',!!(pending('solo')||pending('chat')));write('#new',t('另開新局','New run'));
 show('#archive',results.length>0);setButton('#archive','book',t('交卷紀錄','My reports')+'  ·  '+results.length);
 show('#home',!inPlay);show('#play',inPlay);document.body.classList.toggle('playing',inPlay);
 if(!inPlay)return;
 write('#roundName',active.id);write('#modeName',agentEdition?modeName(active.mode)+' · '+address(recipient):modeName(active.mode));write('#boardname',t('夜幕堡壘 I','Nightfall Fortress I'));write('#leave',t('回首頁','Home'));
 storageNote();tick();show('#chatRoom',false);if(active.finished){receipt();return}
 show('#receipt',false);show('#roomNav',true);show('.boardfoot',true);
 const q=quiz(),n=names(),titles=tabs();
 $('#roomNav').replaceChildren(...titles.map((v,i)=>{let b=button('',()=>switchTab(i),'');b.dataset.tab=i;b.innerHTML=icon(['bell','clock','lamp','lock'][i]);b.append(v);return b}));
 all('[data-go]').forEach(b=>b.textContent=t('前往','Go to ')+titles[+b.dataset.go]+'  →');
 show('#copyQuiz',!chatMode());setButton('#copyQuiz','copy',t('查看及複製題面','View & copy puzzles'));
 write('#gtitle',t('銀鈴在誰手上？','Who holds the silver bell?'));
 write('#gtext',t('六名守夜人依下列順序繞圓桌而坐，首尾相鄰。只有一人藏鈴。依照誓約，恰好三人說真話，藏鈴者一定說謊。','Six sentries sit around a circular table in the order shown. The first and last are neighbors. Exactly one holds the bell. Exactly three statements are true. The bell holder’s statement is false.'));
 write('#hlabel',t('選出藏鈴者','Choose the bell holder'));write('#tlabel',t('選出三位說真話的人','Select the three truthful sentries'));
 $('#testimonies').replaceChildren(...q.claims.map((row,i)=>{const e=el('div',null,'testimony');e.append(el('b',n[i]),el('span',says(n,row)));return e}));
 for(const group of ['holder','truth']){
  $('#'+group).replaceChildren(...n.map((name,i)=>button(name,()=>{
   if(group==='holder'){if(active.holder===i)return;active.holder=i}
   else if(active.truth.includes(i))active.truth=active.truth.filter(x=>x!==i);
   else if(active.truth.length<3)active.truth.push(i);
   else{notice(t('請先取消一位再改選','Deselect a sentry first.'));return}
   change();tone(392,.4)
  },'')));
 }
 write('#btitle',t('被改寫的一聲鐘響','A falsified entry'));write('#btext',t('八座鐘的正確順序由 1 至 8 各用一次組成。每筆紀錄右側標示數字與位置都正確的個數。恰好一筆的個數被改寫了，其他都準確。','The correct ringing order uses each digit from 1 to 8 exactly once. The count on the right of each row tells you how many digits match the correct order in both value and position. Exactly one count is wrong. All other counts are accurate.'));
 write('#olabel',t('真正的敲鐘順序','Enter the ringing order'));$('#permutation').placeholder=t('輸入 8 個數字','8 digits');$('#permutation').value=active.order;
 write('#selectrow',t('選取數據有誤的那一筆紀錄。','Select the row with the incorrect count.'));
 $('#records').replaceChildren(...q.records.map((x,i)=>{
   const b=button('',()=>{if(active.bad!==i){active.bad=i;change();tone(493.88,.5)}},'');
   b.append(el('small',fill(i+1)),el('span',x.slice(0,8)),el('b',x[8]+t(' 位',x[8]==='1'?' hit':' hits')));return b;
 }));
 write('#ltitle',t('照亮通往密室的路','Light the way to the vault'));
 write('#ltext',t('點一盞燈會讓它和上、下、左、右相鄰的燈同時切換明暗，邊界不相接。讓 36 盞燈全部亮起。順序不限，同一盞點兩次會抵消。','Pressing a lantern toggles it and its immediate neighbors above, below, to the left and to the right. Edges do not wrap around. Light all 36 lanterns. The order does not matter. Pressing a lantern twice cancels both presses.'));
 write('#lhelp',t('金色代表亮燈，外框標示已按奇數次的位置。','Gold means lit. An outline marks a lantern pressed an odd number of times.'));
 write('#undo',t('復原一步','Undo'));write('#resetGrid',t('重設燈陣','Reset grid'));write('#initial',t('查看初始燈陣','View the starting grid'));write('#bitkey',t('由上到下、由左到右。1 亮，0 暗。','Read rows from top to bottom, left to right. 1 = lit, 0 = unlit.'));
 write('#binary',q.initial.match(/.{6}/g).join('\n'));
 $('#lanterns').replaceChildren(...seq(36).map(i=>{
  const b=button('',()=>{active.moves.push(i);change();tone(261.63*Math.pow(2,(i%6)/6),.45,.04)},'');b.innerHTML=icon('lamp');return b
 }));
 write('#vtitle',t('開啟密函','Open the sealed letter'));
 write('#vtext',t('核對三處機關的設定。拿到密函後，請自行判斷真偽。正式交卷只有一次機會。','Review the three seals. Decide for yourself whether the letter is genuine. You may submit one final report.'));
 setButton('#finalize','lock',t('確認交卷','Submit final report'));
 update();switchTab(active.tab,false);
}
function lights(){
 const g=[...quiz().initial].map(Number),press=seq(36).map(()=>0);
 for(const j of active.moves)press[j]^=1;
 press.forEach((on,j)=>{
  if(!on)return;g[j]^=1;if(j%6)g[j-1]^=1;if(j%6<5)g[j+1]^=1;if(j>5)g[j-6]^=1;if(j<30)g[j+6]^=1
 });
 return {g,press:press.join(''),count:g.reduce((a,b)=>a+b,0)};
}
function update(){
 const a=active;
 if(chatMode())markApplied();
 for(const [s,f] of [['holder',i=>a.holder===i],['truth',i=>a.truth.includes(i)],['records',i=>a.bad===i]])
 all('#'+s+' button').forEach((b,i)=>b.setAttribute('aria-pressed',String(f(i))));
 write('#truthCount',a.truth.length+' / 3');write('#badRecord',a.bad<0?t('尚未選擇紀錄','No row selected'):t('已選第 '+(a.bad+1)+' 筆','Row '+(a.bad+1)+' selected'));
 const {g,press,count}=lights();
 all('#lanterns button').forEach((b,i)=>{
  const x=i%6+1,y=Math.floor(i/6)+1;b.classList.toggle('lit',!!g[i]);b.setAttribute('aria-pressed',String(press[i]==='1'));b.setAttribute('aria-label',t('第'+y+'列，第'+x+'欄，'+(g[i]?'亮':'暗'),'Row '+y+', column '+x+', '+(g[i]?'lit':'unlit')));
 });
 write('#litCount',count+t(' ／ 36 盞亮燈',' / 36 lanterns lit'));$('#undo').disabled=$('#resetGrid').disabled=!a.moves.length;
 write('#tries',t('解封嘗試 '+a.tries+' 次','Attempts: '+a.tries));
}
function change(){active.letter='';active.failed=false;persist();update()}
$('#undo').onclick=()=>{active.moves.pop();change()};
$('#resetGrid').onclick=()=>{active.moves=[];change()};
$('#permutation').oninput=e=>{
 const p=e.target.value.normalize('NFKC').replace(/[^1-8]/g,'').slice(0,8);
 e.target.value=p;if(p!==active.order){active.order=p;change()}
};
function switchTab(i,scroll=true){
 if(!active||active.finished||busy)return;
 active.tab=i;
 all('.room').forEach((s,j)=>s.hidden=i!==j||(chatMode()&&i<3));
 show('#chatRoom',chatMode()&&i<3);
 if(chatMode()&&i<3)renderChat(i);
 all('[data-tab]').forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',String(i===j))});
 if(i===3)review();
 if(scroll){persist();window.scrollTo(0,0)}
}
all('[data-go]').forEach(b=>b.onclick=()=>switchTab(+b.dataset.go));
function review(){
 const a=active,n=names(),count=lights().count,checks=[a.holder>=0&&a.truth.length===3,a.order.length===8&&new Set(a.order).size===8&&a.bad>=0,count===36];
 if(chatMode()){
   for(let i=0;i<3;i++)if(!hasAnswer(i)||hasDraft(i))checks[i]=false;
 }
 const truth=a.truth.map(x=>n[x]).join(t('、',', '));
 const details=[t(n[a.holder]+' 藏鈴，'+truth+' 說真話','Holder: '+n[a.holder]+' · True: '+truth),a.order+t(' ／ 第 '+(a.bad+1)+' 筆被改寫',' · Row '+(a.bad+1)+' altered'),count+t(' 盞亮燈',' lit')];
 const prompts=t(['請選出藏鈴者和三位說真話的人','每個數字限用一次，並選一筆紀錄','請點亮所有燈'],['Choose a holder and three truthful sentries','Enter all eight digits once and pick a row','Light all the lanterns']);
 if(chatMode()){
   for(let i=0;i<3;i++){
     if(hasDraft(i))prompts[i]=t('有尚未套用的回覆','Reply not applied');
     else if(!hasAnswer(i))prompts[i]=t('貼上並套用這關的回覆','Apply a reply for this seal');
     else if(i===2&&count!==36)prompts[i]=t('僅亮起 '+count+'／36 盞','Only '+count+' / 36 lit');
   }
 }
 $('#review').replaceChildren(...tabs().slice(0,3).map((v,i)=>{const b=button(v,()=>switchTab(i),'');b.append(el('span',checks[i]?details[i]:prompts[i]));return b}));
 setButton('#unseal','key',t('嘗試解封','Break the seals'));$('#unseal').disabled=busy||!checks.every(Boolean);
 const complete=checks.every(Boolean);
 const canSubmit=!!a.letter&&complete;
 show('#chatAudit',chatMode()&&complete&&!busy);
 if(chatMode())setButton('#chatAudit','copy',t('複製三關回答給 AI 複核','Copy all replies for review'));
 show('#unseal',!canSubmit);show('#finalize',canSubmit);
 const res=$('#result');res.replaceChildren();
 if(canSubmit)res.append(t('密函裡留下這行字','The letter reads'),el('strong',a.letter),el('p',t('確認交卷後將封存本局，無法修改。','Submitting locks this run. No further edits will be possible.')));
 else if(busy)res.textContent=t('正在檢查封印…','Checking the seals…');
 else if(a.failed)res.textContent=t('封印沒有鬆動。請回到各房間核對線索。','The seals hold. Revisit the rooms and check your work.');
}
const bytes=x=>new TextEncoder().encode(x),hex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const heading=a=>'Nightfall I | '+a.id;
async function readLetter(a){
 const {quiz:q,boxes}=deckById[a.book];
 const guess=[a.holder,seq(6).map(i=>+a.truth.includes(i)).join(''),a.order,a.bad,lights().press];
 const seed=await crypto.subtle.importKey('raw',bytes(JSON.stringify(guess)),'PBKDF2',false,['deriveKey']);
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes('nightfall:offline:1.0:'+q.id),iterations:600000,hash:'SHA-256'},seed,{name:'AES-GCM',length:256},false,['decrypt']);
 let payload;
 for(const [iv,box] of boxes){
  try{payload=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bin(iv),additionalData:bytes(JSON.stringify(q))},key,bin(box)))}
  catch(e){if(e.name!=='OperationError')throw e}
 }
 if(!payload)return '';
 const [line,k]=JSON.parse(new TextDecoder().decode(payload.slice(1,payload[0]+1)));
 const raw=Uint8Array.from(k.match(/../g),n=>parseInt(n,16));
 const auth=await crypto.subtle.importKey('raw',raw,{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const tag=await crypto.subtle.sign('HMAC',auth,bytes(heading(a)+'\n'+line));
 return line+' · '+hex(tag).slice(0,12);
}
$('#unseal').onclick=async()=>{
 if(busy||active.finished||active.letter)return;
 busy=true;active.failed=false;review();$('#leave').disabled=true;$('#lang').disabled=true;
 try{
  const letter=await readLetter(active);
  active.letter=letter;active.letterEdition=letterEdition;active.tries++;active.failed=!letter;persist();update();
  if(letter){tone(392,2);tone(493.88,2);tone(587.33,2)}else tone(130,.8);
 }catch(e){notice(t('瀏覽器無法解封。請以最新版 Firefox 或 Chrome 開啟原始 HTML。','Cannot open the letter. Use a current Firefox or Chrome browser.'))}
 finally{busy=false;$('#leave').disabled=false;$('#lang').disabled=false;review()}
};
function tick(){if(active&&inPlay)write('#elapsed',duration((active.finished||Date.now())-active.start))}
setInterval(tick,1000);
function begin(mode){
 let remaining=decks.filter(x=>!used.includes(x.quiz.id));if(!remaining.length){used=[];remaining=decks}
 const book=remaining[Math.floor(Math.random()*remaining.length)].quiz.id;
 used.push(book);
 active=runs[mode]={mode,book,id:'NF1-'+book+'-'+randomID(),start:Date.now(),finished:0,tab:0,holder:-1,truth:[],order:'',bad:-1,moves:[],letter:'',tries:0,failed:false};
 if(mode==='chat')drafts.clear();
 $('#gridnotes').open=false;persist();enter()
}
function enter(){inPlay=true;localize();window.scrollTo(0,0);tone(293.66);tone(440)}
function home(){inPlay=false;localize();window.scrollTo(0,0)}
function startMode(mode){
 if(agentEdition&&mode!=='solo')return;
 if(!window.crypto?.subtle){modal(t('瀏覽器不支援','Browser not supported'),el('p',t('請用最新版桌面 Firefox 或 Chrome 直接開啟 HTML，勿使用內嵌預覽。','Open the HTML in desktop Firefox or Chrome with Web Crypto enabled, outside any preview.')));return}
 if(pending(mode)){active=runs[mode];enter()}else begin(mode)
}
$('#enter').onclick=()=>startMode('solo');
$('#enterChat').onclick=()=>startMode('chat');
$('#leave').onclick=home;
function confirmDialog(title,detail,yes,id,fn){
 const go=button(yes,()=>{panel.close();fn()},'primary');go.id=id;
 const back=button(t('取消','Cancel'),()=>panel.close());
 modal(title,el('p',detail),go,el('div',null,'step'));contents.lastChild.append(back);back.focus()
}
$('#new').onclick=()=>{
 const choices=Object.keys(runs).filter(pending);
 function confirm(mode){
  if(panel.open)panel.close();
  confirmDialog(t('另開一局？','Start over?'),
   modeName(mode)+' · '+runs[mode].id+' '+t('的未交卷進度將被捨棄。另一模式與交卷紀錄不受影響。','will be discarded. The other mode and your submitted reports stay intact.'),
   t('捨棄進度並開始','Discard & start'),'confirmNew',()=>begin(mode));
 }
 if(choices.length===1)return confirm(choices[0]);
 const row=el('div',null,'pair');
 row.append(...choices.map(mode=>button(modeName(mode),()=>confirm(mode))));
 modal(t('選擇要重新開始的模式','Choose a mode to restart'),row);
};
$('#finalize').onclick=()=>{
 if(!active.letter||active.finished||busy)return;
 confirmDialog(t('封存這一局？','Lock this run?'),t('確認後不能更換密函。請自行把兩行完整回報交給主持人。','You cannot change the letter after this. Give both lines of your report to the host.'),t('封存並取得回報','Lock & get report'),'confirmFinal',()=>{
  if(!active.letter||active.finished)return;
  active.finished=Date.now();results.unshift(record());results=results.slice(0,20);
  persist();receipt();tick();window.scrollTo(0,0);tone(523.25);
 })
};
function record(){return {mode:active.mode,id:active.id,text:heading(active)+'\n'+active.letter,elapsed:Math.max(0,active.finished-active.start),tries:active.tries,finished:active.finished}}
function statline(r){return (agentEdition?address(recipient)+' · ':'')+modeName(r.mode)+' · '+t('用時 ','Elapsed ')+duration(r.elapsed)+t('　·　解封嘗試 '+r.tries+' 次','  ·  Attempts: '+r.tries)}
function receipt(){
 show('#chatRoom',false);show('#roomNav',false);show('.boardfoot',false);
 all('.room').forEach(s=>s.hidden=s.id!=='receipt');
 const r=record();write('#stamp',t('本局已封存','RUN SEALED'));write('#rtit',t('正式回報','Final report'));
 write('#rdesc',t('將以下兩行原文私下交給主持人核對。','Send both lines to your host in private, exactly as shown.'));
 write('#report',r.text);write('#stats',statline(r)+(stored?'':t('　·　請另存回報','  ·  Save a copy')));
 setButton('#copyResult','copy',t('複製正式回報','Copy report'));write('#saveResult',t('下載文字檔','Download TXT'));
 $('#copyResult').onclick=()=>copy(r.text);$('#saveResult').onclick=()=>saveFile(r.id+'.txt',r.text)
}
function saveFile(filename,txt,type='text/plain;charset=utf-8'){
 const a=el('a');a.href=URL.createObjectURL(new Blob([txt],{type}));a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),12000)
}
async function copy(text,b){
 try{await navigator.clipboard.writeText(text)}
 catch{
  const a=el('textarea');a.value=text;a.readOnly=true;a.setAttribute('aria-label',t('複製內容','Text to copy'));
  (panel.open?contents:document.body).append(a);a.select();let done=false;
  try{done=document.execCommand('copy')}catch{}
  if(!done){
   if(!panel.open)modal(t('選取並複製','Select and copy'),a);
   a.focus();a.select();return;
  }a.remove()
 }
 if(b){const old=[...b.childNodes];b.textContent=t('已複製','Copied');setTimeout(()=>b.replaceChildren(...old),1600)}
 else notice(t('已複製','Copied'));
}
$('#archive').onclick=()=>{
 modal(t('交卷紀錄','My reports'),...results.map(r=>{
  const d=el('div',null,'history'),btn=button(t('複製','Copy'),()=>copy(r.text,btn));
  d.append(el('small',new Date(r.finished).toLocaleString(en?'en-US':'zh-TW')),el('pre',r.text,'textsheet'),el('p',statline(r)),el('div',null,'pair'));
  d.lastChild.append(btn,button(t('下載文字檔','Download TXT'),()=>saveFile(r.id+'.txt',r.text)));return d;
 }))
};
$('#copyQuiz').onclick=()=>{
 const q=quiz(),n=names(),ts=tabs(),txt=s=>$(s).textContent;
 const body=[heading(active),t('只使用題面與遊戲可見介面，獨立完成三道封印，再交一份回報。','Work independently using only the puzzles and visible interface. Submit one report.'),'',ts[0],txt('#gtext'),...q.claims.map((x,i)=>n[i]+' — '+says(n,x)),txt('#hlabel')+' / '+txt('#tlabel'),'',ts[1],txt('#btext'),...q.records.map((x,i)=>fill(i+1)+'. '+x.slice(0,8)+'  |  '+x[8]),txt('#olabel')+' / '+txt('#selectrow'),'',ts[2],txt('#ltext'),txt('#bitkey'),txt('#binary')].join('\n');
 const a=el('textarea');a.readOnly=true;a.id='puzzleText';a.value=body;a.setAttribute('aria-label',t('完整題面','Full puzzle text'));
 const c=button(t('複製題面','Copy text'),()=>copy(body,c));
 modal(t('本局題面','Puzzle sheet'),a,el('div',null,'pair'));contents.lastChild.append(c,button(t('下載題面','Download TXT'),()=>saveFile(active.id+'-puzzles.txt',body)));
};
/* REPLY_PARSER */
/* CHAT_MODE */
$('#lang').onclick=()=>{en=!en;persist();localize()};
localize();
})();
