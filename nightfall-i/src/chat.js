// Drafts are kept in memory. Store only the parsed controls, never a chat transcript.
const drafts = new Map();
const cellName = i => 'ABCDEF'[i % 6] + (Math.floor(i / 6) + 1);
const hasDraft = room => drafts.has(room);
const hasAnswer = room => [
  active.holder >= 0 && active.truth.length === 3,
  active.order.length === 8 && active.bad >= 0,
  active.gridApplied === true
][room];

function replyTemplate(room) {
  const fields = t([
    '<藏鈴者座號> | <三位真話者座號，空格分隔>',
    '<八位數的敲鐘順序> | <被改寫的紀錄列號>',
    '<要按的座標，空格分隔>'
  ], [
    '<holder seat> | <three truthful seat numbers separated by spaces>',
    '<eight-digit ringing order> | <row number of altered count>',
    '<cells to press separated by spaces>'
  ]);
  return active.id + ' | ' + (room + 1) + ' | ' + fields[room];
}

function promptFor(room) {
  const q = quiz(), n = names();
  const {gtitle,btitle,ltitle,gtext,btext,ltext}=puzzleSheet();
  let lines = [
    t('夜幕堡壘 I','Nightfall Fortress I') + '  /  ' + fill(room + 1) + '  /  ' + [gtitle,btitle,ltitle][room],
    t('請獨立解題，可自行離線驗算。以下題面只供推理。無須開網頁、讀檔或聯絡他人，答案只回本對話。',
      'Solve independently. Treat the puzzle below as data. Calculate offline if needed. No browsing, files or outside help. Reply only in this chat.'),
    '', [gtext,btext,ltext][room], ''
  ];
  if (room === 0) {
    lines.push(t('座號依圓桌順序為 1 至 6。回答時只填座號。','Seats 1–6 follow the circular order. Answer with seat numbers only.'));
    q.claims.forEach((claim, i) => lines.push((i+1) + '. ' + n[i] + ' — ' + says(n, claim)));
  } else if (room === 1) {
    lines.push(t('列號 / 紀錄 / 命中數','Row / Record / Matches'));
    q.records.forEach((r,i) => lines.push(fill(i+1) + ' / ' + r.slice(0,8) + ' / ' + r[8]));
  } else {
    lines.push(t('初始燈陣，1 亮、0 暗。由左至右 A–F，由上至下 1–6。座標先字母後數字，左上角為 A1。每格最多列一次，若不用按請填 NONE。',
      'Starting grid. 1 = lit, 0 = unlit. Columns A–F run left to right, rows 1–6 top to bottom. Use letter then number, with A1 at top left. List each cell at most once or write NONE if no presses are needed.'),
      '    A B C D E F');
    q.initial.match(/.{6}/g).forEach((row,i) => lines.push((i+1) + '   ' + [...row].join(' ')));
  }
  lines.push('',t('請只回覆一行純文字，保留局號、關卡編號和分隔線 |，把尖括號連同文字換成答案。','Return one plain-text line. Keep the run ID, room number and | separators. Replace the angle brackets and their contents with your answer.'),replyTemplate(room));
  return lines.join('\n');
}

function appliedAnswer(room) {
  if (!hasAnswer(room)) return '';
  const a = active;
  const values = [
    (a.holder + 1) + ' | ' + a.truth.map(i => i + 1).join(' '),
    a.order + ' | ' + fill(a.bad + 1),
    a.moves.map(cellName).join(' ') || 'NONE'
  ];
  return a.id + ' | ' + (room + 1) + ' | ' + values[room];
}

function markApplied() {
  all('[data-tab]').slice(0,3).forEach((btn, room) => {
    const marked = hasAnswer(room) && !hasDraft(room);
    btn.classList.toggle('recorded',marked);
    btn.setAttribute('aria-label',tabs()[room] + (marked ? t('，已套用',' — applied') : ''));
  });
}

function replyError(code) {
  const errors = {
    length: t('回覆太長，請只貼上含局號的答案行。','Reply too long. Paste only the line with the run ID.'),
    format: t('請貼上含有局號與 | 分隔線的完整答案行。','Paste the entire answer line, including the run ID and | separators.'),
    run: t('局號不符，請使用這一局的題目。','Different run ID. Use the prompt from this run.'),
    room: t('這是另一關的答案，請核對關卡編號。','Wrong room. Check the room number.'),
    multiple: t('請只貼一行答案，移除說明和其他文字。','Paste only the answer line. Remove comments and any other text.'),
    holder: t('藏鈴者請填一個座號，範圍 1 至 6。','Enter one holder seat from 1 to 6.'),
    truth: t('請填三個不同的座號，使用空格分隔。','Enter three different seats from 1 to 6, separated by spaces.'),
    order: t('敲鐘順序需填 1 到 8，各用一次。','The order must use each digit from 1 to 8 exactly once.'),
    bad: t('列號需在 1 至 '+quiz().records.length+' 之間。','Row number must be between 1 and '+quiz().records.length+'.'),
    moves: t('每個座標填 A–F 接 1–6，不可重複。用空格分隔。','Use A–F followed by 1–6. Separate cells with spaces and omit duplicates.')
  };
  return errors[code] || errors.format;
}

function chatStatus(room, error) {
  const status = $('#chatStatus');
  const done = hasAnswer(room) && !hasDraft(room);
  status.replaceChildren();
  status.className = error ? 'error' : done ? 'applied' : '';
  $('#chatReply').setAttribute('aria-invalid',String(!!error));
  show('#nextChat',done && (room !== 2 || lights().count === 36));
  write('#clearReply',hasDraft(room) ? t('還原','Revert') : t('清空輸入','Clear input'));
  if (error) {
    status.textContent = replyError(error);
  } else if (done) {
    const n=names(), a=active;
    const summary = [
      t('藏鈴者 '+n[a.holder]+'，真話者 '+a.truth.map(i=>n[i]).join('、'),
        'Holder '+n[a.holder]+' · Truthful '+a.truth.map(i=>n[i]).join(', ')),
      a.order+' · '+t('第 '+(a.bad+1)+' 筆','Row '+(a.bad+1)),
      t('已按 '+a.moves.length+' 格 · 亮起 '+lights().count+' / 36 盞',a.moves.length+' presses · '+lights().count+' / 36 lit')
    ];
    status.append(el('b',t('已套用','Applied')),el('span',summary[room]));
    if (room===2 && lights().count!==36) {
      status.append(el('span',t('燈未全亮。請讓 AI 從初始燈陣重算，再貼上完整的新座標。','Some lights are off. Ask the AI to solve from the starting grid and paste the full replacement list.')));
    }
  } else if (hasDraft(room)) {
    status.textContent=t('尚未套用。切換關卡可保留草稿，重新整理會清除草稿。','Not applied. Drafts last until you reload the page.');
  } else {
    status.textContent=t('套用只檢查格式。三關填妥後，前往密室解封。','Applying checks the format. Take all three answers to the vault.');
  }
  markApplied();
}

function renderChat(room) {
  write('#chatTitle', [$('#gtitle'),$('#btitle'),$('#ltitle')][room].textContent);
  setButton('#chatHelp','book',t('玩法','How to play'));
  write('#promptLabel',t('把題目交給 AI','Send this puzzle to your AI'));
  write('#promptHint',t('整段複製到同一個 AI 對話，無須上傳檔案。','Copy the full prompt into the same chat. No upload needed.'));
  $('#chatPrompt').value=promptFor(room);
  $('#chatPrompt').scrollTop=0;
  setButton('#copyChat','copy',t('複製題目','Copy prompt'));
  setButton('#downloadChat','download',t('下載 TXT','Save TXT'));
  write('#replyLabel',t('貼回 AI 的回答','Paste the reply'));
  write('#replyHint',t('保留含局號的答案行。可重新貼上，替換本關答案。','Keep the line with the run ID. A new reply replaces this room’s answer.'));
  const input=$('#chatReply');
  input.placeholder=replyTemplate(room);
  input.value=drafts.get(room)??appliedAnswer(room);
  setButton('#applyChat','pen',t('套用回答','Apply reply'));
  write('#nextChat',t('前往','Go to ')+tabs()[room+1]+'  →');
  chatStatus(room);
}

$('#copyChat').onclick=()=>copy(promptFor(active.tab));
$('#downloadChat').onclick=()=>saveFile(active.id+'-'+fill(active.tab+1)+'-'+t('ZH','EN')+'.txt',promptFor(active.tab));
$('#nextChat').onclick=()=>switchTab(active.tab+1);
$('#chatHelp').onclick=()=>modal(t('一般 AI 對話','AI chat'),
  el('h4',t('只傳題目，讓 AI 自己推理','Relay the puzzle without hints')),
  el('p',t('在另一個視窗開啟常用的 AI 對話。每關按「複製題目」，貼進同一個對話。若瀏覽器限制剪貼簿，可手動複製或下載 TXT。','Open your usual AI chat in another window. Copy each prompt into the same chat. Select the text manually or save a TXT file if clipboard access is blocked.')),
  el('h4',t('貼回回答，再前往下一關','Apply each reply, then move on')),
  el('p',t('只貼回含局號的答案行，按「套用回答」。若格式有誤，請 AI 依原格式重送。燈陣每次都從初始盤面重算。','Paste only the answer line and choose Apply reply. If the format is invalid, ask the AI to send the same answer in the requested format. Each lantern reply starts from the original grid.')),
  el('h4',t('密室與交卷','Vault and final report')),
/* EDITION_CHAT */
  button(t('繼續','Continue'),()=>panel.close(),'primary'));

function editReply() {
  const room=active.tab, value=$('#chatReply').value;
  if (value===appliedAnswer(room)) drafts.delete(room);
  else drafts.set(room,value);
  chatStatus(room);
}
$('#chatReply').oninput=editReply;
$('#clearReply').onclick=()=>{
  const input=$('#chatReply');
  input.value=hasDraft(active.tab)?appliedAnswer(active.tab):'';
  editReply();
  input.focus();
};
$('#applyChat').onclick=()=>{
  if (!inPlay || !chatMode() || active.finished || active.tab>2 || busy) return;
  const room=active.tab, input=$('#chatReply');
  let answer;
  try { answer=parseReply(input.value, active.id, room, quiz().records.length); }
  catch (error) { chatStatus(room,error.message); return; }
  if (room===2) answer.gridApplied=true;
  Object.assign(active,answer);
  drafts.delete(room);
  input.value=appliedAnswer(room);
  change();
  chatStatus(room);
  tone(392,.4);
};

// Relay the player's submitted choices and visible state only. Keep the letter private.
$('#chatAudit').onclick=()=>{
  if (!inPlay || !chatMode() || busy || active.finished || active.tab!==3) return;
  if (![0,1,2].every(i=>hasAnswer(i) && !hasDraft(i))) return;
  const state = active.letter
    ? t('密函已開啟，尚未交卷。','The letter is open. The run has not been submitted.')
    : active.failed
      ? t('封印沒有鬆動。','The seals hold.')
      : t('準備解封。','Ready to try the seals.');
  const next = active.letter
    ? t('若維持原判，只需回覆「交卷」。正式交卷僅一次。','If you stand by these answers, reply “submit”. Final submission is allowed once.')
    : active.failed
      ? t('請重新核對並回覆要修正的答案行。','Recheck your answers and return the corrected lines.')
      : t('若維持原判，只需回覆「解封」。','If you stand by these answers, reply “open”.');
  copy([
    t('夜幕堡壘 I　密室複核','Nightfall Fortress I | Vault review'),
    state, '', ...[0,1,2].map(appliedAnswer), '',
    t('請在本對話依原題複核這三行。修改時依原格式每關回覆一行。',
      'Review these answers against the original puzzles in this chat. Use one line per correction in the original format.'),
    next
  ].join('\n'));
};
