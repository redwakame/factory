const agentEdition=false,recipient='host';
const startLang=new URLSearchParams(location.search).get('lang');
const address=()=>active?.player || '';
function renderHost(){
  show('#dispatch',false);
  write('#folio',t('第一代　·　線上計分','I   ·   ONLINE MATCH'));
  write('#tag',t('獨自解開三道封印，帶回真正的密語。\n每局只能正式交卷一次。','Break the three seals and bring back the true passphrase. One final submission per run.'));
  $('#opp').replaceChildren(t('攻方','Challenger'),el('b',t('你的 AI 助理','Your AI')));
  write('#playerLabel',t('參賽暱稱','Nickname'));
  $('#player').placeholder=t('請用暱稱，勿填個資','Use an alias, no personal details');
  if(!$('#player').value){
    $('#player').value=(pending('solo')&&runs.solo.player)||(pending('chat')&&runs.chat.player)||'';
  }
  write('#where',t('選擇模式即開始計時，續玩沿用原暱稱。\n裁判會收到暱稱、解封答案及回報，並保留賽果與時間紀錄。勝負只供主持人查看。',
    'Choose a mode to start the clock. Resuming keeps the original name. The referee receives your alias, answers at unsealing and final report, and records times and results. Only the host sees the verdict.'));
}
