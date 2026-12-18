'use strict';

const VERSION = 'STARLIGHT-SUPERMARKET';
const STORAGE = 'storyQuiz:starlight-supermarket';
const axes = ['EI', 'SN', 'TF', 'JP'];
const numberOf = n => String(n).padStart(2, '0');
const complete = s => typeof s === 'string' && /^[AB]{20}$/.test(s);

// Only the canonical two-line sheet is accepted. Allow clipboard line endings.
function parseSheet(raw) {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n');
  if (lines[0] !== VERSION) return {error: 'version'};
  if (lines.length !== 2) return {error: 'lines'};
  const tokens = lines[1].split(' ');
  if (tokens.length !== questions.length) return {error: 'count'};
  let answers = '';
  for (let i = 0; i < tokens.length; i++) {
    const id = numberOf(i+1);
    if (tokens[i] !== id+'A' && tokens[i] !== id+'B') return {error:'item', id};
    answers += tokens[i][2];
  }
  return {answers};
}

function score(answers) {
  if (!complete(answers)) throw new Error('Incomplete sheet');
  const letters = questions.map((q,i) => q.key[answers[i] === 'A' ? 0 : 1]);
  const votes = axes.map(axis => [...axis].map(l => letters.filter(v => v === l).length));
  const type = votes.map(([a,b],i) => axes[i][a>b ? 0 : 1]).join('');
  return {votes, type};
}

function compareSheets(self, assistant) {
  const left = score(self).type;
  const right = score(assistant).type;
  const mask = [...left].map((l,i) => l === right[i] ? '1' : '0').join('');
  const sameLetters = [...mask].filter(v => v === '1').length;
  const sameAnswers = [...self].filter((v,i) => v === assistant[i]).length;
  return {left, right, mask, sameLetters, sameAnswers,
    personality: 100 * sameLetters / axes.length,
    sync: 100 * sameAnswers / questions.length};
}

function makePrompt(lang) {
  const ids = questions.map((q,i) => {
    const [title,question,a,b] = q[lang];
    return [numberOf(i+1)+' · '+title,question,'A. '+a,'B. '+b].join('\n');
  });
  const rules = lang === 'zh' ? [
    '《星光超市》助理版。這次受測的是你。請依你平常與人合作時的方式作答，沒有互動記憶就依目前對話和一般工作習慣，不虛構過往經歷。',
    '這是想像情境，請把旅行、家人、情緒等人類經驗轉換成你會採取或建議的做法。假設你已受邀合作，兩種選擇都有足夠資源與權限。不要真的執行任務、搜尋或呼叫工具。',
    '每題獨立選 A 或 B。兩個選項都會做時，選比較自然的第一步。不要迎合使用者、推測計分或刻意平衡選項。',
    '只回傳兩行。第一行原樣寫 STARLIGHT-SUPERMARKET。第二行按照 01 到 20 的順序，每個兩位數題號緊接一個大寫 A 或 B，項目間只用一個半形空格。核對共 20 項，不加標點、理由、程式碼框或其他內容。'
  ] : [
    'Starlight Supermarket, assistant edition. Answer for yourself, based on how you usually collaborate. If you have no interaction history, use this conversation and your general working style. Do not invent past experiences.',
    'Treat human experiences like travel, family life and emotions as imaginary situations. Pick the approach you would take or suggest. You have already been invited to help and both options are equally feasible and authorized. Do not take actions, search or use tools.',
    'Choose A or B independently for each question. If you would do both, pick your natural first step. Do not aim for a type, try to please the user or balance the letters.',
    'Return exactly two lines. Write STARLIGHT-SUPERMARKET alone on line one. On line two list IDs 01 through 20 in order, each followed immediately by uppercase A or B. Separate items with one ordinary space. Check there are 20 items. No punctuation, explanations, code fences or extra text.'
  ];
  return VERSION+'\n'+rules.join('\n')+'\n\n'+ids.join('\n\n');
}
