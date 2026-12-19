// The download is made from the build-time player. Never serialize the live DOM,
// pasted replies, saved runs or reports into a file intended for another player.
const challengeLetters = __CHALLENGE_LETTERS__;
const filename = () => 'Nightfall-I-'+selectedAgent+'.html';
function challengeText(){
  const salutation=t('致 '+address(selectedAgent)+'：','Dear '+address(selectedAgent)+',');
  return salutation+'\n\n'+t(challengeLetters.zh,challengeLetters.en).replace('Nightfall-I.html',filename());
}
function exportAgent(){
  if(!Object.hasOwn(roster,selectedAgent))return;
  const seed=new TextDecoder().decode(bin($('#playerTemplate').textContent.trim()));
  const edition=seed.replace('data-recipient="generic" data-start-lang="zh"',
    'data-recipient="'+selectedAgent+'" data-start-lang="'+t('zh','en')+'"');
  saveFile(filename(),edition,'text/html;charset=utf-8');
}
function dispatch(){
  const box=el('div',null,'dispatchBody');
  const label=el('label',t('挑戰者','Assistant'));
  label.htmlFor='assistantChoice';
  const select=el('select');
  select.id='assistantChoice';
  for(const id of Object.keys(roster)){
    const option=el('option',id==='generic'?t('其他個人 AI 助理（通用）','Other personal AI assistant'):roster[id]);
    option.value=id;
    select.append(option);
  }
  select.value=selectedAgent;
  const field=el('div',null,'agentField');
  field.append(label,select);
  const instructions=el('p',t(
    '下載遊戲檔，連同挑戰書交給同一位助理。它必須能開啟本機 HTML 並操作瀏覽器。名稱僅供署名，不會連線或代寄。',
    'Give the file and letter to an assistant that can open local HTML and control a browser. The name is a label only. Nothing is sent automatically.'));
  const get=button('',exportAgent,'primary');
  get.id='downloadAgent';
  const note=el('p',null,'deliveryNote');
  const title=el('label',t('挑戰書','Challenge letter'));
  title.htmlFor='invitation';
  const area=el('textarea');
  area.id='invitation';area.readOnly=true;area.spellcheck=false;
  const copyBtn=button('',()=>copy(area.value,copyBtn));
  copyBtn.id='copyInvite';
  const save=button('',()=>saveFile(filename().replace('.html','.txt'),area.value));
  save.id='saveInvite';
  const actions=el('div',null,'pair');
  actions.append(copyBtn,save);
  const foot=el('p',t(
    '建立檔案不計時。助理按下「AI 自主挑戰」才開始。若助理只能聊天，請回首頁選「一般 AI 對話」。',
    'Timing starts at Autonomous AI. For text-only assistants, use AI chat on the home screen.'),'deliveryNote');
  box.append(field,instructions,get,note,title,area,actions,foot);
  modal(t('給 AI 助理的挑戰書','Invite your AI'),box);
  setButton('#copyInvite','copy',t('複製挑戰書','Copy letter'));
  setButton('#saveInvite','download',t('下載 TXT','Save TXT'));
  setButton('#downloadAgent','download',t('下載專屬遊戲檔','Download game'));
  function refresh(){
    selectedAgent=select.value;
    area.value=challengeText();area.scrollTop=0;
    note.textContent=filename();
  }
  select.onchange=refresh;
  refresh();
  select.focus({preventScroll:true});
}
$('#dispatch').onclick=dispatch;
