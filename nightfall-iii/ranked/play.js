// Twilight Citadel | 暮色王城
// The referee provides only pages that this traveller has already reached.
const sessions = new WeakMap();
const fmt = n => String(n).padStart(2, '0');

function node(tag, text = '', cls = '') {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
const div = cls => node('div', '', cls);
const p = (text, cls) => node('p', text, cls);

function button(label, click, cls = 'text') {
  const el = node('button', label, cls);
  el.type = 'button';
  el.onclick = click;
  return el;
}

function section({label, lines}) {
  const el = node('section', '', 'block');
  if (/^(收據 |王室字盤|Receipt |Royal letter board)/u.test(label)) el.classList.add('mono');
  el.append(node('h3', label), ...lines.map(line => p(line)));
  return el;
}

function record(sheet, t) {
  const el = div('record');
  el.append(node('span', sheet.record ? t('已通過', 'Cleared') : t('查驗完成', 'Verified')));
  for (const value of sheet.record || []) el.append(node('code', value));
  return el;
}

// Ambient sound is opt-in. Keep a single soundscape across page turns.
function tone(audio, hz, start, duration, volume) {
  if (audio?.state !== 'running') return;
  const wave = audio.createOscillator(), gain = audio.createGain();
  wave.type = 'sine';
  wave.frequency.value = hz;
  wave.connect(gain);
  gain.connect(audio.destination);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.25, duration * 0.15));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  wave.start(start);
  wave.stop(start + duration + 0.1);
}

function stopSound(session) {
  clearInterval(session.music);
  session.audio?.close().catch(() => {});
  session.audio = null;
}

function soundButton(session, root, t) {
  const el = button('', toggle);
  function refresh() {
    el.setAttribute('aria-pressed', String(!!session.audio));
    el.textContent = session.audio ? t('關閉環境音', 'Sound off') : t('開啟環境音', 'Sound on');
  }
  async function toggle() {
    if (session.audio) {
      stopSound(session);
      refresh();
      return;
    }
    el.disabled = true;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      session.audio = ctx;
      await ctx.resume();
      if (ctx !== session.audio) return;
      function play() {
        if (!root.isConnected || !root.querySelector('.dusk')) return stopSound(session);
        if (document.hidden || !root.getClientRects().length) return;
        for (const [i, hz] of [146.83,220,293.66,349.23,440,392,329.63,220].entries()) {
          const at = ctx.currentTime + i * 1.8;
          tone(ctx, hz, at, 4, 0.019);
          tone(ctx, hz * 1.5, at + 0.1, 4, 0.006);
        }
      }
      session.music = setInterval(play, 14400);
      play();
      refresh();
      el.disabled = false;
    } catch {
      stopSound(session);
      el.textContent = t('無法播放環境音', 'Sound unavailable');
    }
  }
  refresh();
  return el;
}

function wheel(input, field, length, t) {
  const group = div('group'), wheels = div('wheels');
  const letters = field.kind === 'letters';
  const range = letters ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '123456';
  const read = () => input.value.normalize('NFKC').replace(/[\s,，、﹑|／/]+/gu, '');
  input.setAttribute('aria-label', field.label);
  input.placeholder = letters ? t('五個字母', '5 letters') :
    length === 2 ? t('兩位', '2 digits') : t('四位數字', '4 digits');
  const tiles = [];
  for (let k = 0; k < length; k++) {
    const column = div('spindle'), tile = node('output', '·');
    function turn(step) {
      const current = read();
      const chars = Array.from({length}, (_, j) => current[j] || '·');
      const index = range.indexOf(chars[k]);
      chars[k] = range[index < 0 ? (step > 0 ? 0 : range.length - 1) : (index + step + range.length) % range.length];
      input.value = chars.join('');
      input.dispatchEvent(new Event('input', {bubbles:true}));
    }
    const up = button('＋', () => turn(1), 'turn');
    const down = button('−', () => turn(-1), 'turn');
    for (const b of [up, down]) {
      b.setAttribute('aria-label', field.label + t(' 第 ' + (k+1) + ' 輪 ', ' wheel ' + (k+1) + ' ') + b.textContent);
    }
    tiles.push(tile);
    column.append(up, tile, down);
    wheels.append(column);
  }
  input.oninput = () => {
    const value = read();
    tiles.forEach((tile,k) => { tile.textContent = value[k] || '·'; });
  };
  input.oninput();
  group.append(node('span', field.label, 'sub'), wheels, input);
  return group;
}

function makeControl(field, i, draft, t) {
  const input = node(field.kind === 'choice' ? 'select' : 'input');
  if (field.kind === 'choice') {
    for (const value of ['', ...field.options]) {
      const option = node('option', value || t('選擇簿冊', 'Choose'));
      option.value = value;
      input.append(option);
    }
  } else {
    input.type = 'text';
    if (field.kind === 'digits') input.inputMode = 'numeric';
    if (field.kind === 'password') input.className = 'masked';
    input.autocomplete = 'off';
    input.autocapitalize = field.kind === 'letters' ? 'characters' : 'off';
    input.spellcheck = false;
    input.maxLength = 120;
  }
  input.name = 'entry' + i;
  input.value = draft?.[i] || '';
  input.required = true;
  return input;
}

function entry(session, view, send, t, note) {
  const {level, challenge} = view;
  const sheet = view.pages[level];
  const wrap = div('entry'), form = node('form'), fields = div('fields');
  const error = p('', 'error'), info = p('', 'sub');
  const submit = button(sheet.action, null, 'primary');
  submit.type = 'submit';
  form.autocomplete = 'off';
  form.dataset.page = level;
  error.setAttribute('role', 'status');
  if (sheet.question) wrap.append(node('h3', sheet.question), p(sheet.format, 'sub'));
  const puzzle = level === 12;
  if (puzzle) {
    wrap.append(p(t('這是遊戲內的虛構機關。請勿使用真實帳號、密碼或個人資料。',
      'This is a fictional game puzzle. Never enter real credentials or personal information.'), 'sub'));
  }
  if (level === 14 || level === 15) fields.classList.add(level === 14 ? 'joint-lock' : 'wheel-pair');
  const inputs = sheet.fields.map((field, i) => {
    const input = makeControl(field, i, session.draft, t);
    if (level === 14 || level === 15) {
      fields.append(wheel(input, field, level === 14 ? 2 : i === 0 ? 5 : 4, t));
    } else {
      const label = node('label', field.label);
      label.append(input);
      fields.append(label);
    }
    return input;
  });
  const values = () => inputs.map(input => input.value);
  if (!puzzle) form.oninput = () => { session.draft = values(); };
  if (note?.wait) error.textContent = t('仍在冷卻，本次未受理。', 'The wait is still in effect. No attempt counted.');
  if (note?.miss) error.textContent = puzzle ?
    t('王室拒絕此次登入。', 'The royal court has refused entry.') :
    t('機關尚未開啟。請重新核對卷宗。', 'The lock holds. Check the records again.');
  form.append(fields, error, submit, info);
  wrap.append(form);

  function tick() {
    const seconds = Math.ceil((view.until - Date.now() - session.offset) / 1000);
    submit.disabled = session.busy || seconds > 0;
    info.textContent = seconds > 0 ?
      t('休息 ' + seconds + ' 秒後可再試。這段時間不計次。', 'Try again in ' + seconds + ' s. Attempts during this wait do not count.') :
      view.tries ? t('本關已提交 ' + view.tries + ' 次', 'Attempts here · ' + view.tries) : '';
    if (seconds <= 0) clearInterval(session.clock);
  }
  tick();
  if (submit.disabled) session.clock = setInterval(() => {
    if (!form.isConnected) clearInterval(session.clock);
    else tick();
  }, 250);

  form.onsubmit = async event => {
    event.preventDefault();
    if (session.busy || submit.disabled) return;
    error.textContent = '';
    submit.disabled = session.busy = true;
    try {
      await send({type:'submit', level, challenge, values:values()});
    } catch (err) {
      // The shell displays the localized network error. Keep this form free of
      // transport details and preserve the player's draft for a retry.
      if (err?.status === 422) {
        error.textContent = t('請檢查欄位與格式。此筆不計次。', 'Check the fields and format. No attempt counted.');
      }
    } finally {
      session.busy = false;
      if (form.isConnected) tick();
    }
  };
  return wrap;
}

export function render(root, view, send, lang, note, serverNowMs) {
  const t = (zh, en) => lang === 'en' ? en : zh;
  let session = sessions.get(root);
  if (session) clearInterval(session.clock);
  if (!session || session.id !== view.id) {
    if (session) stopSound(session);
    session = {id:view.id, entered:false};
    sessions.set(root, session);
  }
  const {level, pages} = view;
  if (level !== session.level) {
    session.draft = null;
    session.level = level;
    const audio = session.audio;
    if (audio) [293.66,440,587.33].forEach((hz,i) => tone(audio, hz, audio.currentTime + 0.19*i, 1.8, 0.045));
  }
  session.busy = false;
  session.offset = Number.isFinite(serverNowMs) ? serverNowMs - Date.now() : 0;
  if (level === 16) stopSound(session);
  const wrap = div('dusk');
  wrap.lang = lang === 'en' ? 'en' : 'zh-Hant';
  wrap.tabIndex = -1;
  root.replaceChildren(wrap);

  function show(title) {
    const modal = node('dialog');
    const header = div('cap'), content = div('inside');
    const close = button('×', () => modal.close(), 'cross');
    close.setAttribute('aria-label', t('關閉', 'Close'));
    header.append(node('h2', title), close);
    modal.setAttribute('aria-label', title);
    modal.append(header, content);
    modal.addEventListener('close', () => modal.remove(), {once:true});
    modal.onclick = event => {
      if (event.target !== modal) return;
      const bounds = modal.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) modal.close();
    };
    wrap.append(modal);
    modal.showModal();
    return {content, modal};
  }

  function journal() {
    const {content, modal} = show(t('旅人手記', 'Traveller’s journal'));
    content.append(p(t('已收錄的卷宗可以隨時回讀。打開任一卷宗查閱原文。', 'Open any entry to read the original record again.'), 'sub'));
    [view.basket, ...pages].forEach((sheet,i) => {
      const group = node('details');
      const name = (i ? fmt(i) + '  ' : t('序　', 'Prologue  ')) + sheet.title + (sheet.stone ? ' · ' + sheet.stone : '');
      group.append(node('summary', name), p(sheet.story, 'story'));
      if (sheet.inscription) group.append(p(sheet.inscription, 'sub'));
      group.append(...sheet.blocks.map(section));
      if (sheet.question) group.append(p(sheet.question), p(sheet.format, 'sub'));
      if (i && i <= level) group.append(record(sheet, t));
      if (i) group.append(button(t('前往此頁', 'Go to page'), () => {modal.close(); openPage(i-1);}));
      content.append(group);
    });
  }

  function prologue() {
    const {content, modal} = show(t('最後一盞路燈', 'The Last Street Lamp'));
    for (const line of [
      t('小紅帽停在松林盡頭。她解開提把上的結，低頭往籃裡看了一眼。', 'Little Red Riding Hood stops at the edge of the pines. She undoes the knot on the handle and peers into the basket.'),
      t('「奇怪，出門的時候明明還在。」', '“How strange. It was there when I left home.”'),
      t('王城的鐘聲遠遠傳來。她將空籃子遞到你面前，指向山坡上還亮著燈的城門。', 'The bells of the citadel ring in the distance. She holds the empty basket out to you and points uphill to the lights still burning at the gate.'),
      t('「你若在城裡遇見它，能幫我帶回來嗎？」', '“If you come across it in the city, will you bring it back to me?”')
    ]) content.append(p(line, 'story'));
    content.append(button(t('接過藤籃', 'Take the basket'), () => modal.close(), 'primary'));
  }

  function intro() {
    const el = node('section', '', 'sheet');
    const gift = view.basket, row = div('row');
    el.append(node('div', t('序章', 'Prologue'), 'eyebrow'), node('h1', gift.title),
      p(gift.story, 'story'), ...gift.blocks.map(section));
    row.append(button(t('提燈入城', 'Enter the city'), () => openPage(0), 'primary'),
      button(t('閱讀序章', 'Read the prologue'), prologue));
    el.append(row);
    wrap.append(el);
  }

  function sessionBar(index) {
    const bar = div('meta'), row = div('row');
    const count = Math.min(12, level);
    bar.append(p(t('已過 ' + count + ' 道門', 'Gates passed · ' + count), 'sub'), row);
    row.append(button(t('旅人手記', 'Traveller’s journal'), journal), soundButton(session, root, t));
    if (index !== level) row.append(button(level === 16 ? t('返回目錄', 'Contents') : t('回到當前', 'Current page'), () => openPage(level)));
    return bar;
  }

  function steps(index) {
    const nav = div('tabs');
    nav.setAttribute('role', 'navigation');
    nav.setAttribute('aria-label', t('已知的門', 'City gates'));
    for (let i = 0; i < 12; i++) {
      const btn = button(fmt(i+1), () => openPage(i), i < level ? 'done' : '');
      btn.disabled = i > level;
      btn.title = pages[i]?.title || t('尚未抵達', 'Yet to reach');
      if (index === i) btn.setAttribute('aria-current', 'page');
      btn.setAttribute('aria-label', t('第 ' + (i+1) + ' 道門　', 'Gate ' + (i+1) + ' · ') + btn.title);
      nav.append(btn);
    }
    return nav;
  }

  function openPage(index) {
    if (session.busy || index < 0 || index > level) return;
    clearInterval(session.clock);
    session.entered = true;
    wrap.replaceChildren(sessionBar(index));
    if (index === 16) {
      const book = node('section', '', 'contents');
      book.append(node('h2', t('旅人手記', 'Traveller’s journal')),
        p(t('點選卷宗查閱題面與通關紀錄。', 'Choose an entry to review its pages and record.'), 'sub'));
      const list = div('chapters');
      pages.forEach((sheet,i) => list.append(button(fmt(i+1) + '  ·  ' + sheet.title, () => openPage(i))));
      book.append(list);
      wrap.append(book);
      return;
    }
    if (index < 12) wrap.append(steps(index));
    const sheet = pages[index];
    if (index === 12 && index === level) {
      const login = div('login'), seal = node('img');
      seal.src = new URL('./seal.svg', import.meta.url).href;
      seal.alt = '';
      login.append(seal, node('h1', sheet.story), entry(session, view, send, t, note));
      wrap.append(login);
    } else {
      const split = div('split'), side = node('aside', '', 'side');
      const art = div('fresco'), article = node('article', '', 'chapter');
      art.dataset.scene = ['a','b','d','a','b','c','','c','d','d'][index-6] || '';
      art.append(node('strong', sheet.stone || ('✦  ' + fmt(index+1) + '  ✦')), node('small', sheet.subtitle || sheet.title));
      side.append(art);
      if (sheet.inscription) side.append(node('blockquote', sheet.inscription));
      side.append(button(t('翻閱卷宗', 'Browse records'), journal));
      const caption = index < 12 ? 'Gate ' + fmt(index+1) + '  /  12' : t('王室檔案', 'The Royal Archive');
      article.append(node('div', caption, 'eyebrow'), node('h1', sheet.title), p(sheet.story, 'story'), ...sheet.blocks.map(section));
      if (index === level) {
        article.append(entry(session, view, send, t, note));
      } else {
        const line = div('pager');
        if (index < 15) line.append(button(t('下一頁', 'Next page'), () => openPage(index+1), 'quiet'));
        line.append(button(level === 16 ? t('返回目錄', 'Contents') : t('回到當前進度', 'Back to current page'), () => openPage(level), 'primary'));
        article.append(record(sheet,t), line);
      }
      split.append(side, article);
      wrap.append(split);
    }
    if (index === level && (note?.miss || note?.wait)) {
      wrap.querySelector('input')?.focus({preventScroll:true});
      wrap.querySelector('.entry').scrollIntoView({block:'nearest'});
    } else {
      wrap.focus({preventScroll:true});
      if (wrap.getBoundingClientRect().top < 0) wrap.scrollIntoView({block:'start'});
    }
  }

  if (level === 0 && !session.entered && !view.tries) intro();
  else openPage(level);
}
