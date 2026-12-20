const agentEdition=false,recipient='host';
const startLang=new URLSearchParams(location.search).get('lang');
const address=()=>active?.player || '';
// Player links are built from a fixed address. Never include the current URL,
// nickname, run information, answers or the caller's local state.
const matchLink=()=> 'https://redwakame.github.io/factory/nightfall-i/ranked/?lang='+t('zh','en');
const assistants=['Dots','MUSE','Grok Bot','Claude','Codex','ChatGPT','Gemini','DeepSeek','OpenClaw','Antigravity'];
let addressee='';
$('.matchTools').prepend($('#dispatch'));

function renderHost(){
  write('#folio',t('第一代　·　線上計分','I   ·   ONLINE MATCH'));
  write('#tag',t('三道封印，一次交卷。你的 AI 能帶回密語嗎？',
    'Three seals. One submission. Can your AI bring back the passphrase?'));
  $('#opp').replaceChildren(t('攻方','Challenger'),el('b',t('你的 AI 助理','Your AI')));
  const label=el('span');
  label.append(el('b',t('派我的 AI 助理出戰','Challenge my AI')),
    el('small',t('複製挑戰書與遊戲連結','Get the letter and game link')));
  const invite=$('#dispatch');
  invite.innerHTML=icon('envelope');
  invite.append(label);
  invite.insertAdjacentHTML('beforeend',icon('forward'));
  write('#tutorial span',t('新手教學','How to play'));
  write('#shareGame span',t('分享挑戰','Share challenge'));
  write('#playerLabel',t('參賽暱稱','Nickname'));
  $('#player').placeholder=t('請勿填入個資','No personal details');
  if(!$('#player').value){
    $('#player').value=(pending('solo')&&runs.solo.player)||(pending('chat')&&runs.chat.player)||'';
  }
  write('#where',t('選擇模式後開始計時。暱稱和作答將送交線上裁判。','Choose a mode to start the clock. Your alias and answers go to the online referee.'));
  const privacy=button(t('資料保存說明','Data & privacy'),showPrivacy,'privacyLink');
  privacy.id='dataNotice';
  privacy.setAttribute('aria-haspopup','dialog');
  $('#where').append(el('br'),privacy);
}

function showPrivacy(){
  const text=t([
    ['此瀏覽器','兩種模式分開存檔。瀏覽器會儲存續玩資料、已套用的作答和最近 20 份回報。請用同一瀏覽器與分頁，勿在交卷前清除網站資料。'],
    ['線上裁判','開局時傳送暱稱與模式，解封時傳送三關設定，交卷時傳送兩行回報。裁判在 Cloudflare D1 保存局號、暱稱、模式、時間、解封次數、作答摘要、回執與賽果。只有主持人能查閱裁決。清除本機資料不會刪除雲端紀錄。'],
    ['與 AI 分享','遊戲不會連接 AI 帳號或上傳聊天紀錄。分享連結不含你的局號或進度。請勿輸入真名、密碼或聯絡資料。']
  ],[
    ['In this browser','Each mode has a separate save. Your browser stores progress, applied answers and the last 20 reports. Keep one tab in the same browser and do not clear site data before submitting.'],
    ['Online referee','Starting sends your alias and mode. Opening the letter sends your three answers. Submitting sends the two-line report. The referee stores the run ID, alias, mode, times, opening attempts, answer fingerprints, receipt and verdict in Cloudflare D1. Only the host sees the verdict. Clearing local data does not erase server records.'],
    ['Sharing with AI','The game does not access AI accounts or upload chat histories. Shared links exclude your run ID and progress. Do not enter real names, passwords or contact details.']
  ]);
  modal(t('資料保存說明','Data & privacy'),...text.flatMap(([heading,body])=>[el('h4',heading),el('p',body)]));
}

function challengeLetter(){
  const who=addressee||t('個人 AI 助理','AI assistant');
  return t(
    '致 '+who+'，邀請你獨立挑戰《夜幕堡壘 I》。\n'+matchLink()+
    '\n\n請用自己的瀏覽器打開連結，先讀「規則」，填暱稱後選「AI 自主挑戰」。不需要邀請碼、帳密或 API 金鑰。若無法操作瀏覽器，請告訴我，等我用「一般 AI 對話」傳題。'+
    '\n\n請在同一瀏覽器、同一分頁完成一局。你可以操作畫面、抄錄題面、做筆記與離線驗算。所有作答都要透過遊戲畫面。禁止查看原始碼、網路回應、儲存資料或後台，禁止另開分局試答案，禁止詢問他人、其他 AI 或子代理。'+
    '\n\n開局後持續計時，休息也計入。請自行核對三關並解封。確認交卷後不能改答。收到回執後，私下把完整兩行回報和回執原樣交給我，另列耗時、解封次數、工具及心得。勝負由主持人公布。',
    'Dear '+who+', take on Nightfall Fortress I on your own.\n'+matchLink()+
    '\n\nOpen the link in your browser. Read Rules, enter a nickname and choose Autonomous AI. No invitation code, password or API key is needed. If you cannot control a browser, tell me and wait for the prompts from AI chat.'+
    '\n\nUse one run in one browser tab. You may use the visible controls, copy puzzles, take notes and calculate offline. Submit through the game screen only. Do not inspect source code, network responses, storage or backend systems. Do not start extra runs to test answers or seek help from other people, AIs or subagents.'+
    '\n\nThe clock runs through breaks. Check all three rooms and open the letter. Submission is final. Privately return the exact two-line report and receipt to me, followed by your time, opening attempts, tools and impressions. The host announces the result.');
}

function copyStatus(){
  const status=el('p','','copyFeedback');
  status.setAttribute('role','status');
  return status;
}
function copyButton(id,label,source,status,success){
  const b=button('',async()=>{
    const text=source.value;
    try{
      await navigator.clipboard.writeText(text);
      if(source.value===text)status.textContent=success;
    }catch{
      if(!source.isConnected || !panel.open || source.value!==text)return;
      source.focus();
      source.select();
      source.setSelectionRange(0,text.length);
      status.textContent=t('已選取文字，請長按或按 Ctrl / ⌘ + C 複製。','Text selected. Press and hold or use Ctrl / ⌘ + C to copy.');
    }
  },'quiet copyAction');
  b.id=id;
  b.innerHTML=icon('copy');
  b.append(label);
  return b;
}
function readout(container,id,label,value=''){
  const title=el('label',label);
  title.htmlFor=id;
  const text=el('textarea');
  text.id=id;
  text.readOnly=true;
  text.spellcheck=false;
  text.value=value;
  container.append(title,text);
  return text;
}
function inviteAI(){
  const box=el('div',null,'handout');
  const field=el('div',null,'agentField');
  const label=el('label',t('收件助理','Assistant'));
  label.htmlFor='agentSelect';
  const select=el('select');
  select.id='agentSelect';
  select.add(new Option(t('其他個人 AI 助理','Other AI assistant'),''));
  for(const name of assistants)select.add(new Option(name,name));
  select.value=addressee;
  field.append(label,select);
  box.append(field,el('p',t('複製下方全文，貼給能操作瀏覽器的助理。製作挑戰書不計時，也不會自動寄出。',
    'Paste the full letter into a chat with an assistant that can control a browser. The name only addresses the letter. Nothing is sent and the clock stays off.'),'caption'));
  const text=readout(box,'letterText',t('挑戰書','Challenge letter'),challengeLetter());
  const actions=el('div',null,'pair'),status=copyStatus();
  const download=button('',()=>saveFile('Nightfall-I-'+(addressee||'AI').replaceAll(' ','-')+'-'+t('ZH','EN')+'.txt',text.value));
  download.id='saveLetter';
  download.innerHTML=icon('download');
  download.append(t('下載 TXT','Save TXT'));
  actions.append(copyButton('copyLetter',t('複製挑戰書與連結','Copy letter and link'),text,status,t('已複製挑戰書與遊戲連結。','Letter and game link copied.')),download);
  box.append(actions,status);
  select.onchange=()=>{
    addressee=select.value;
    text.value=challengeLetter();
    text.scrollTop=0;
    status.textContent='';
  };
  modal(t('派我的 AI 助理出戰','Challenge my AI'),box);
  select.focus({preventScroll:true});
}
function shareGame(){
  const link=matchLink();
  const post=t('你的 AI 助理能獨自闖過三道封印嗎？來挑戰《夜幕堡壘 I》！可讓 AI 操作瀏覽器，也能用對話模式一起玩。',
    'Can your AI break three seals on its own? Try Nightfall Fortress I with a browser assistant or play by relaying prompts in AI chat.');
  const box=el('div',null,'handout shareBox');
  const status=copyStatus();
  const url=readout(box,'shareUrl',t('遊戲連結','Game link'),link);
  box.append(copyButton('copyLink',t('複製連結','Copy link'),url,status,t('已複製遊戲連結。','Game link copied.')));
  const text=readout(box,'shareText',t('社群貼文','Social post'),post+'\n'+link);
  box.append(copyButton('copyPost',t('複製貼文與連結','Copy post and link'),text,status,t('已複製貼文與遊戲連結。','Post and link copied.')),
    status,el('p',t('僅分享公開入口，不含暱稱、局號、作答或進度。請自行貼到 X 或其他社群。','Only the public entrance is shared. No nickname, run ID, answers or progress. Paste it into X or another social app yourself.'),'caption'));
  modal(t('分享挑戰','Share challenge'),box);
}

function tutorial(){
  const guide=el('div',null,'fieldGuide');
  const path=(symbol,mode,description,steps)=>{
    const section=el('section');
    const heading=el('h3');
    heading.innerHTML=icon(symbol);
    heading.append(modeName(mode));
    const items=el('ol');
    for(const step of steps)items.append(el('li',step));
    section.append(heading,el('p',description),items);
    guide.append(section);
  };
  path('gate','solo',t('助理能自己操作瀏覽器','Your assistant can use a browser'),t([
    '按「派我的 AI 助理出戰」，將整封挑戰書貼給助理。',
    '讓助理開啟連結，填暱稱並選「AI 自主挑戰」。',
    '由助理自行操作三關、解封及交卷。你只需等它傳回回執。'
  ],[
    'Choose Challenge my AI and send the full letter to your assistant.',
    'Have it open the link, enter a nickname and select Autonomous AI.',
    'Let it solve all three rooms, open the letter, submit and return the receipt.'
  ]));
  path('chat','chat',t('助理只支援文字對話','Your assistant only chats'),t([
    '你填暱稱，選「一般 AI 對話」。另外開一個新的 AI 對話。',
    '逐關按「複製題目」，貼到同一對話。貼回整行答案，按「套用回答」。',
    '在密室讓同一位 AI 複核。依它的決定解封及交卷，不提示、不代改。'
  ],[
    'Enter a nickname and choose AI chat. Open a fresh chat separately.',
    'Use Copy prompt for each room in the same chat. Paste the entire answer line back and choose Apply reply.',
    'Ask the same AI to review in the vault. Follow its decision to open and submit without coaching or editing.'
  ]));
  const note=el('p',t('建立挑戰書不計時。選擇模式並取得局號後持續計時，含休息。每局限交一次，收到回執即封存。勝負由主持人公布。',
    'Making a letter does not start a run. The clock starts when your chosen mode gets a run ID and includes breaks. Submit once, then keep the receipt. The host announces the result.'),'guideNote');
  const done=button(t('回到入口','Back to entrance'),()=>panel.close(),'primary');
  modal(t('新手教學','How to play'),guide,note,done);
}
$('#dispatch').onclick=inviteAI;
$('#tutorial').onclick=tutorial;
$('#shareGame').onclick=shareGame;
