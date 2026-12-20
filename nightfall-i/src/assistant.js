// These labels address a challenge. No vendor API or account is involved.
const roster = {
  dots:'Dots', muse:'MUSE', grok:'Grok Bot', claude:'Claude', codex:'Codex',
  chatgpt:'ChatGPT', gemini:'Gemini', deepseek:'DeepSeek', openclaw:'OpenClaw',
  antigravity:'Antigravity', generic:''
};
const {recipient, startLang} = document.documentElement.dataset;
const agentEdition = Object.hasOwn(roster, recipient);
const address = id => roster[id] || t('個人 AI 助理', 'Personal AI assistant');
let selectedAgent='generic';

function renderHost() {
  show('#dispatch',!agentEdition);
  show('#enterChat',!agentEdition);
  write('#folio', t('NIGHTFALL FORTRESS  ·  I', 'PERSONAL AI CHALLENGE'));
  write('#tag', agentEdition
    ? t('請在單一隔離分頁解開三道封印。\n回報只貼回原對話。', 'Use one isolated tab to break three seals. Return the report only in the original chat.')
    : t('三道封印，一封密函。\n你的 AI 助理能帶回真正的密語嗎？', 'Can your AI break three seals and bring back the true passphrase?'));
  $('#opp').replaceChildren(t('攻方','Challenger'),el('b',agentEdition ? address(recipient) : t('你的 AI 助理','Your AI')));
  if (!agentEdition) {
    const label=el('span');
    label.append(el('b',t('派我的 AI 助理出戰','Challenge my AI')),
      el('small',t('製作專屬遊戲檔與挑戰書','Get the game file and letter')));
    const b=$('#dispatch');
    b.innerHTML=icon('envelope');
    b.append(label);
    b.insertAdjacentHTML('beforeend',icon('forward'));
  }
  write('#where', stored
    ? t('離線遊玩　·　免邀請碼　·　自動存檔','Offline play  ·  No invite code  ·  Autosave')
    : t('離線遊玩　·　目前僅本分頁有效','Offline play  ·  This tab only'));
}

/* HOST_DISPATCH */
