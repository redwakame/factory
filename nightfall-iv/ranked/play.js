// Original cabinet fittings and journal icons. Scope SVG references to this game.
const symbols = `<svg class="symbols" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <symbol id="iv-book" viewBox="0 0 24 24"><path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14M5 9h4m-4 3h4m6-3h4m-4 3h4"/></symbol>

 <symbol id="iv-key" viewBox="0 0 24 24"><path d="M11 12a5.4 5.4 0 1 0-2-2L2 17v5h4v-3h3v-3h2l2-3"/><circle cx="16.5" cy="6.5" r="1.3"/></symbol>
 <symbol id="iv-mute" viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/></symbol>
 <symbol id="iv-sound" viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/></symbol>
 <symbol id="iv-cross" viewBox="0 0 24 24"><path d="m5 5 14 14M5 19 19 5"/></symbol>

 <defs>
  <linearGradient id="iv-gold" x2=".4" y2="1">
   <stop stop-color="#fff1b6"/><stop offset=".14" stop-color="#d98e39"/><stop offset=".35" stop-color="#66310f"/><stop offset=".5" stop-color="#fabd64"/><stop offset=".73" stop-color="#7d411a"/><stop offset="1" stop-color="#efac54"/>
  </linearGradient>
  <radialGradient id="iv-bronze" cx=".42" cy=".1" r=".8">
   <stop stop-color="#ca8d45"/><stop offset=".35" stop-color="#875124"/><stop offset=".8" stop-color="#49200d"/><stop offset="1" stop-color="#2d160d"/>
  </radialGradient>
 </defs>
 <symbol id="iv-brass" viewBox="0 0 90 66">
  <g stroke="url(#iv-gold)" fill="url(#iv-bronze)">
   <path d="M45 2q4 7 10 4-1 4 6 6 8-4 11 4l11 6-11 5q-2 8-11 4-6 3-6 7H35q0-4-6-7-9 4-11-4L7 22l11-6q3-8 11-4 7-2 6-6 6 3 10-4Z"/>
   <circle cx="24" cy="22" r="2.5"/><circle cx="66" cy="22" r="2.5"/>
   <circle cx="45" cy="22" r="13"/><circle cx="45" cy="22" r="10"/>
   <circle cx="45" cy="40" r="17" stroke="#1c0b05" stroke-width="7" fill="none"/>
   <circle cx="45" cy="39" r="17" stroke-width="5" fill="none"/>
   <path d="M40 20h10l-1 11h-8Z"/><circle cx="45" cy="20" r="6" fill="url(#iv-gold)"/>
  </g>
 </symbol>


</svg>`;

const active = new WeakMap();
const drafts = new Map();
const pad = n => String(n).padStart(2, '0');
const node = (tag, cls = '', text = '') => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
};
const div = cls => node('div', cls);
const p = (text, cls) => node('p', cls, text);
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#iv-' + name);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}
function button(label, action, cls = 'text', symbol) {
  const b = node('button', cls, label);
  b.type = 'button';
  if (symbol) b.prepend(icon(symbol));
  b.onclick = action;
  return b;
}

function audio(toggle, t, announce) {
  let context, interval;
  function tone(hz, at, len, gain) {
    if (context?.state !== 'running') return;
    const o = context.createOscillator(), g = context.createGain();
    o.type = 'sine';
    o.frequency.value = hz;
    o.connect(g);
    g.connect(context.destination);
    g.gain.setValueAtTime(.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + Math.min(.25, len*.15));
    g.gain.exponentialRampToValueAtTime(.0001, at + len);
    o.start(at);
    o.stop(at + len + .1);
  }
  function play() {
    if (document.hidden) return;
    const now = context.currentTime;
    [146.83,220,293.66,349.23,440,392,329.63,220].forEach((hz,i) => {
      tone(hz, now + i*1.8, 4, .019);
      tone(hz*1.5, now + i*1.8 + .1, 4, .006);
    });
  }
  function label(on) {
    toggle.title = on ? t('關閉環境音','Mute ambient sound') : t('開啟環境音','Play ambient sound');
    toggle.setAttribute('aria-label', toggle.title);
    toggle.setAttribute('aria-pressed', String(on));
    toggle.replaceChildren(icon(on ? 'sound' : 'mute'));
  }
  function stop() {
    clearInterval(interval);
    if (context) context.close().catch(() => {});
    context = null;
    label(false);
  }
  label(false);
  toggle.onclick = async () => {
    if (context) return stop();
    try {
      context = new (window.AudioContext || window.webkitAudioContext)();
      await context.resume();
      if (!context) return;
      play();
      interval = setInterval(play, 14400);
      label(true);
    } catch {
      stop();
      announce.textContent = t('目前的瀏覽器無法播放環境音。','This browser cannot play ambient sound.');
    }
  };
  return {
    stop,
    chime() {
      if (context) [293.66,440,587.33].forEach((hz,i) => tone(hz, context.currentTime + .19*i, 1.8, .045));
    }
  };
}

const isSlip = block => /^(憑證|金邊憑證|Slip |Gilt slip )/.test(block.label);
function section(block) {
  const el = node('section', 'block');
  if (isSlip(block)) el.classList.add('mono');
  if (/^(金邊|Gilt )/.test(block.label)) el.classList.add('gilt');
  el.append(node('h3', '', block.label));
  for (const line of block.lines) el.append(p(line));
  return el;
}
function cabinet(t) {
  const box = div('cabinet');
  box.setAttribute('role', 'img');
  box.setAttribute('aria-label', t('一座老木櫃，六只抽屜各有一枚銅把手。',
    'An old wooden cabinet with six drawers, each with a brass handle.'));
  for (let i = 0; i < 6; i++) {
    const front = div('front');
    front.append(icon('brass'));
    box.append(front);
  }
  return box;
}
function savedValues(key) {
  if (drafts.has(key)) return drafts.get(key);
  try {
    const data = JSON.parse(sessionStorage.getItem(key));
    if (Array.isArray(data) && data.every(x => typeof x === 'string')) return data;
  } catch {}
  return [];
}
function clearDraft(key) {
  drafts.delete(key);
  try { sessionStorage.removeItem(key); } catch {}
}

function mount(root, id, lang) {
  const en = lang === 'en';
  const t = (zh, english) => en ? english : zh;
  const story = [
    t('暮鐘剛響，掌庫官把一串沉甸甸的銅鑰匙交到你手中。', 'As the evening bell sounds, the keeper presses a heavy ring of brass keys into your hand.'),
    t('「旅人，昨日有六筆交易還沒入帳。請你走一趟王庫，查清來龍去脈，把它們一一歸還。」', '“Traveller, six transactions from yesterday have yet to reach the ledger. Walk the treasury, learn what happened and return each item in turn.”'),
    t('他掩上門。燭光照亮一座老木櫃和櫃旁的石碑。', 'He pulls the door shut. Candlelight falls on an old wooden cabinet and a stone tablet beside it.')
  ];
  const prologue = t('六只抽屜', 'Six Drawers');
  const journalTitle = t('旅人手記', 'Traveller’s journal');
  const ledgerTitle = t('歸還', 'Returns');
  const returnToCurrent = t('回到當前進度', 'Back to the current page');
  const draftKey = n => 'nightfall.iv.draft.' + id + '.' + n;
  const introKey = 'nightfall.iv.entered.' + id;
  const frame = div('iv');
  frame.lang = en ? 'en' : 'zh-Hant';
  frame.insertAdjacentHTML('afterbegin', symbols);
  const pane = div('workspace');
  const head = div('meta');
  const status = p('', 'sub');
  const badge = node('img');
  badge.alt = '';
  badge.src = new URL('./seal.svg', import.meta.url).href;
  const brand = div('brand');
  brand.append(badge, status);
  const controls = div('row');
  const soundToggle = button('', null, 'icon');
  const message = p('', 'error');
  message.setAttribute('role', 'status');
  const sound = audio(soundToggle, t, message);
  const journalLink = () => button(journalTitle, journal, 'text', 'book');
  head.append(brand, controls);
  const content = div('content');
  content.tabIndex = -1;
  pane.append(head, message, content);
  const modal = node('dialog');
  const title = node('h2', '', journalTitle);
  title.id = 'iv-journal-title';
  modal.setAttribute('aria-labelledby', title.id);
  const cap = div('cap');
  const close = () => modal.close();
  const closeLink = button('', close, 'icon', 'cross');
  closeLink.setAttribute('aria-label', t('關閉', 'Close'));
  cap.append(title, closeLink);
  const inside = div('inside');
  modal.append(cap, inside);
  modal.onclick = event => {
    if (event.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close();
  };
  frame.append(pane, modal);
  root.replaceChildren(frame);
  let run, send, note, offset = 0, timer, busy = false, entered = false;
  try { entered = sessionStorage.getItem(introKey) === '1'; } catch {}
  function dispose() {
    observer.disconnect();
    clearInterval(timer);
    sound.stop();
    if (modal.open) close();
    active.delete(root);
  }
  const observer = new MutationObserver(() => {
    if (!root.isConnected || !root.contains(frame) || root.hidden) dispose();
  });
  if (root.parentNode) observer.observe(root.parentNode, {childList: true});
  observer.observe(root, {childList: true, attributes: true, attributeFilter: ['hidden']});

  function record(sheet) {
    const box = div('record');
    box.append(node('span', '', t('已通過', 'Cleared')));
    for (const value of sheet.record) box.append(node('code', '', value));
    return box;
  }

  function journal() {
    inside.replaceChildren(p(t('已收錄的卷宗可以隨時回讀。打開任一卷宗查閱原文。',
      'Open any entry to read the original record.'), 'sub'));
    const intro = node('details');
    intro.append(node('summary', '', t('序　', 'Prologue · ') + prologue));
    for (const line of story) intro.append(p(line, 'story'));
    intro.append(node('blockquote', '', run.pages[0].inscription));
    inside.append(intro);
    run.pages.forEach((sheet, n) => {
      const group = node('details');
      group.append(node('summary', '', (n === 12 ? ledgerTitle : pad(n+1)) + '　' + sheet.title +
        (sheet.stone ? '　' + sheet.stone : '')));
      if (sheet.subtitle) group.append(p(sheet.subtitle, 'sub'));
      group.append(p(sheet.story, 'story'), p(sheet.inscription, 'sub'));
      for (const b of sheet.blocks) group.append(section(b));
      group.append(p(sheet.question), p(sheet.format, 'sub'));
      if (sheet.record) group.append(record(sheet));
      group.append(button(t('前往此頁','Go to this page'), () => { close(); openPage(n); }));
      inside.append(group);
    });
    modal.showModal();
    modal.scrollTop = 0;
  }

  function scene() {
    const view = node('section', 'sheet'), side = node('aside', 'side'), letter = div('letter');
    letter.append(node('div', 'eyebrow', t('序章', 'Prologue')), node('h1', '', prologue));
    for (const line of story) letter.append(p(line, 'story'));
    side.append(cabinet(t), node('blockquote', '', run.pages[0].inscription));
    const line = div('row');
    line.append(button(t('推開庫門','Open the treasury'), () => {
      sound.chime();
      openPage(0);
    }, 'primary', 'key'));
    view.append(letter, side, line);
    return view;
  }

  function tabs(index) {
    const nav = node('nav', 'tabs');
    nav.setAttribute('aria-label', t('已知的門','Gates'));
    for (let n = 0; n < (run.level === 12 ? 13 : 12); n++) {
      const b = button(n === 12 ? ledgerTitle : pad(n+1), () => openPage(n), n < run.level ? 'done' : '');
      b.disabled = n > run.level;
      b.title = run.pages[n]?.title || t('尚未抵達', 'Unreached');
      b.setAttribute('aria-label', n === 12 ? ledgerTitle : t('第 ' + (n+1) + ' 道門', 'Gate ' + (n+1)) + '　' + b.title);
      if (n === index) b.setAttribute('aria-current', 'page');
      nav.append(b);
    }
    return nav;
  }

  function entry(sheet) {
    const n = run.level, final = n === 12, key = draftKey(n);
    const wrap = div(final ? 'entry settle' : 'entry');
    const form = node('form'), fields = div('fields'), error = p('', 'error'), info = p('', 'sub');
    form.autocomplete = 'off';
    form.noValidate = true;
    error.setAttribute('role', 'status');
    if (note?.wait) error.textContent = t('仍在冷卻，本次未受理。','Still resting. This submission did not count.');
    if (note?.miss) error.textContent = t('王庫的帳目仍未結清。','The treasury’s books still do not balance.');
    const submit = button(sheet.action, null, 'primary');
    submit.type = 'submit';
    wrap.append(node('h3', '', sheet.question), p(sheet.format, 'sub'));
    let group = fields;
    const saved = savedValues(key);
    const inputs = sheet.fields.map((f, i) => {
      const ordinal = Math.floor(i / 6) + 1;
      const rowLabel = t('第 ' + ordinal + ' 筆', 'Entry ' + ordinal);
      if (final && i % 6 === 0) {
        group = node('fieldset');
        group.append(node('legend', '', rowLabel));
        fields.append(group);
      }
      const label = node('label', '', f.label), x = node('input');
      x.type = 'text';
      x.autocomplete = 'off';
      x.autocapitalize = 'off';
      x.spellcheck = false;
      if (f.kind === 'digits') x.inputMode = 'numeric';
      x.maxLength = 120;
      x.name = 'entry' + i;
      x.required = true;
      if (final) x.setAttribute('aria-label', rowLabel + ' ' + f.label);
      x.enterKeyHint = i + 1 < sheet.fields.length ? 'next' : 'done';
      x.value = saved[i] || '';
      label.append(x);
      group.append(label);
      return x;
    });
    const save = () => {
      const values = inputs.map(x => x.value);
      drafts.set(key, values);
      try { sessionStorage.setItem(key, JSON.stringify(values)); } catch {}
    };
    form.oninput = save;
    form.onkeydown = e => {
      if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
      const index = inputs.indexOf(e.target);
      if (index < 0) return;
      const next = inputs[index + (e.shiftKey ? -1 : 1)];
      if (next) { e.preventDefault(); next.focus(); next.select(); }
      else if (e.shiftKey) e.preventDefault();
    };
    if (final) {
      form.onpaste = e => {
        const start = inputs.indexOf(e.target);
        if (start < 0 || start % 6 !== 0) return;
        const line = e.clipboardData?.getData('text').normalize('NFKC').toUpperCase().replace(/[\s,、|/·]+/g,'');
        if (!(en ? /^[A-G][1-6]{5}$/ : /^[甲乙丙丁戊己庚][1-6]{5}$/).test(line)) return;
        e.preventDefault();
        Array.from(line).forEach((c,j) => inputs[start+j].value = c);
        save();
        (inputs[start+6] || submit).focus();
      };
      for (const x of inputs) x.onchange = () => {
        x.value = x.value.normalize('NFKC').trim().toUpperCase();
        save();
      };
      const tools = div('lookup');
      tools.append(p(t('可在憑證欄貼上整筆六碼，按 Tab 換欄。','Paste a whole row in the slip field. Tab moves between fields.'), 'sub'), journalLink());
      form.append(tools);
    }
    form.append(fields, error, submit, info);
    wrap.append(form);
    function tick() {
      const seconds = Math.ceil((run.until - Date.now() - offset) / 1000);
      submit.disabled = busy || seconds > 0;
      info.textContent = seconds > 0 ? t(`休息 ${seconds} 秒後可再試。這段時間不計次。`,
        `Try again in ${seconds}s. Submissions during this rest do not count.`)
          : run.tries ? t(`本關已提交 ${run.tries} 次`, `Submissions on this page · ${run.tries}`) : '';
      if (seconds <= 0) clearInterval(timer);
    }
    timer = setInterval(tick, 300);
    tick();
    form.onsubmit = async e => {
      e.preventDefault();
      if (busy || submit.disabled || n !== run.level) return;
      // Check only the public input grammar. The server repeats validation
      // independently and grades the full submission as one unit.
      for (const [i, x] of inputs.entries()) {
        const {label, pattern, distinct} = sheet.fields[i];
        let value = x.value.normalize('NFKC').replace(/[\s,，、﹑|／/·]+/gu, '');
        if (en && final && i % 6 === 0) value = value.toUpperCase();
        if (!new RegExp('^(?:' + pattern + ')$', 'u').test(value) ||
            (distinct && new Set(value).size !== value.length)) {
          error.textContent = final
            ? t('欄位不完整或格式錯誤。此筆不計次。','A field is missing or incorrectly formatted. This submission does not count.')
            : t(`請檢查「${label}」的格式。此筆不計次。`,`Check the format of “${label}”. This submission does not count.`);
          x.focus();
          return;
        }
      }
      save();
      busy = true;
      submit.disabled = true;
      error.textContent = '';
      try {
        const result = await send({cmd: 'submit', level: n, challenge: run.challenge, values: inputs.map(x => x.value)});
        if (result?.level > n || !root.contains(frame)) clearDraft(key);
      } catch {
        error.textContent = t('本次送出未能確認，請查看局冊。','Could not confirm this submission. Check Records.');
      } finally {
        busy = false;
        if (root.contains(form)) tick();
      }
    };
    return wrap;
  }

  function openPage(index, focus = true) {
    if (busy || index > run.level) return;
    clearInterval(timer);
    if (modal.open) close();
    status.textContent = run.player + '　·　' + t(`已過 ${run.level} 道門`, `Gates cleared　${run.level} / 12`);
    controls.replaceChildren(soundToggle);
    content.replaceChildren();
    frame.classList.toggle('intro', index < 0);
    if (index < 0) {
      content.append(scene());
    } else {
      entered = true;
      try { sessionStorage.setItem(introKey, '1'); } catch {}
      controls.append(journalLink());
      if (index < run.level) controls.append(button(returnToCurrent, () => openPage(run.level)));
      const sheet = run.pages[index];
      const split = div('split'), side = node('aside', 'side'), article = node('article', 'chapter');
      side.append(cabinet(t));
      if (sheet.stone) side.append(node('strong', '', sheet.stone));
      if (sheet.subtitle) side.append(p(sheet.subtitle, 'sub'));
      side.append(node('blockquote', '', sheet.inscription));
      side.append(button(t('翻閱卷宗', 'Browse records'), journal, 'text', 'book'));
      article.append(node('div', 'eyebrow', index === 12 ? ledgerTitle : 'GATE  ' + pad(index+1) + '    /    12'),
        node('h1', '', sheet.title), p(sheet.story, 'story'));
      const slips = div('slips');
      for (const b of sheet.blocks) {
        if (isSlip(b)) {
          if (!slips.parentNode) article.append(slips);
          slips.append(section(b));
        } else article.append(section(b));
      }
      if (index === run.level) article.append(entry(sheet));
      else {
        const pager = div('pager');
        pager.append(button(t('下一頁', 'Next page'), () => openPage(index+1), 'quiet'),
          button(returnToCurrent, () => openPage(run.level), 'primary'));
        article.append(p(sheet.question), p(sheet.format, 'sub'), record(sheet), pager);
      }
      split.append(side, article);
      content.append(tabs(index), split);
    }
    if (focus) {
      content.focus({preventScroll: true});
      frame.scrollIntoView({block: 'start'});
    }
  }

  return {
    id, lang, frame, dispose,
    update(view, submit, feedback, now) {
      const previous = run;
      if (previous && view.level > previous.level) {
        clearDraft(draftKey(previous.level));
        sound.chime();
      }
      run = view;
      send = submit;
      note = feedback;
      offset = Number.isFinite(now) ? now - Date.now() : 0;
      busy = false;
      const intro = !entered && !run.level && !run.tries && !note;
      openPage(intro ? -1 : run.level, previous && previous.level !== run.level);
    }
  };
}

export function render(root, view, send, lang, note, serverNowMs) {
  let game = active.get(root);
  if (game && (game.id !== view.id || game.lang !== lang || !root.contains(game.frame))) {
    game.dispose();
    game = null;
  }
  if (!view.pages?.length || view.level > 12) {
    game?.dispose();
    root.replaceChildren();
    return;
  }
  if (!game) {
    game = mount(root, view.id, lang);
    active.set(root, game);
  }
  game.update(view, send, note, serverNowMs);
}
