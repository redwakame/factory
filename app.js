/* 《謎匣》遊戲流程、題號計算、儲存、分享 */
(function () {
  'use strict';

  // ===== 設定 =====
  // 上線日（第 1 題）：要改上線日期，只改這一行。
  const LAUNCH_DATE = '2026-12-18';
  const SITE_URL = 'https://redwakame.github.io/factory';
  const MAX_GUESSES = 3;
  const KEEP_DAYS = 30;
  const PUZZLES = Array.isArray(window.MIZIA_PUZZLES) ? window.MIZIA_PUZZLES : [];

  const RATINGS = {
    zh: { 1: '一眼看穿', 2: '推理高手', 3: '驚險破案', fail: '明天再挑戰' },
    en: { 1: 'First try!', 2: 'Great deduction', 3: 'Just in time', fail: 'Try again tomorrow' }
  };
  const STARS = { 1: '★★★', 2: '★★☆', 3: '★☆☆' };

  // ===== 日期與題號（一律以台北時間 UTC+8 計算）=====
  function taipeiDateStr(now) {
    if (now === undefined) now = Date.now();
    const t = new Date(now + 8 * 60 * 60 * 1000); // 轉成 UTC+8
    const y = t.getUTCFullYear();
    const m = String(t.getUTCMonth() + 1).padStart(2, '0');
    const d = String(t.getUTCDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }
  function dayNumber(todayStr) {
    const a = Date.parse(LAUNCH_DATE + 'T12:00:00Z');
    const b = Date.parse(todayStr + 'T12:00:00Z');
    return Math.round((b - a) / 86400000) + 1; // 題號 n
  }
  function bankIndex(n, total) {
    return ((n - 1) % total + total) % total; // 0 起算
  }
  function msUntilTaipeiMidnight(now) {
    const shifted = now + 8 * 60 * 60 * 1000;
    const dayMs = 86400000;
    return dayMs - (((shifted % dayMs) + dayMs) % dayMs);
  }
  function getToday() {
    const date = taipeiDateStr();
    const raw = dayNumber(date);
    const trial = raw < 1;
    const n = trial ? 1 : raw;
    return { date: date, raw: raw, n: n, trial: trial, key: trial ? 'trial' : String(n) };
  }

  // ===== localStorage（全部包 try/catch；不可用時改用記憶體）=====
  const mem = {};
  function lsGet(key) {
    try {
      const v = window.localStorage.getItem(key);
      if (v !== null) return v;
    } catch (e) { /* 忽略 */ }
    return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null;
  }
  function lsSet(key, value) {
    mem[key] = value;
    try { window.localStorage.setItem(key, value); } catch (e) { /* 忽略 */ }
  }
  function lsRemove(key) {
    delete mem[key];
    try { window.localStorage.removeItem(key); } catch (e) { /* 忽略 */ }
  }
  function lsKeys() {
    const keys = Object.keys(mem);
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && keys.indexOf(k) === -1) keys.push(k);
      }
    } catch (e) { /* 忽略 */ }
    return keys;
  }
  function readJSON(key, fallback) {
    try {
      const raw = lsGet(key);
      if (!raw) return fallback;
      const v = JSON.parse(raw);
      return v && typeof v === 'object' ? v : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { lsSet(key, JSON.stringify(value)); } catch (e) { /* 忽略 */ }
  }

  function loadDay(today) {
    const d = readJSON('mizia:day:' + today.key, null);
    const state = { n: today.n, date: today.date, guesses: [], solved: false, finished: false, notes: [] };
    if (d) {
      if (Array.isArray(d.guesses)) state.guesses = d.guesses.filter(function (g) { return typeof g === 'string'; });
      state.solved = !!d.solved;
      state.finished = !!d.finished;
      if (Array.isArray(d.notes)) state.notes = d.notes.filter(function (g) { return typeof g === 'string'; });
    }
    return state;
  }
  function saveDay(today, state) {
    writeJSON('mizia:day:' + today.key, {
      n: today.n, date: today.date, guesses: state.guesses,
      solved: state.solved, finished: state.finished, notes: state.notes
    });
  }
  function pruneDays(today) {
    if (today.trial) return;
    lsKeys().forEach(function (k) {
      const m = /^mizia:day:(\d+)$/.exec(k);
      if (m && today.n - parseInt(m[1], 10) >= KEEP_DAYS) lsRemove(k);
    });
  }
  function loadStats() {
    const s = readJSON('mizia:stats', {});
    const dist = s.dist && typeof s.dist === 'object' ? s.dist : {};
    return {
      played: Number(s.played) || 0,
      wins: Number(s.wins) || 0,
      currentStreak: Number(s.currentStreak) || 0,
      maxStreak: Number(s.maxStreak) || 0,
      lastWinN: Number(s.lastWinN) || 0,
      dist: { '1': Number(dist['1']) || 0, '2': Number(dist['2']) || 0, '3': Number(dist['3']) || 0, 'fail': Number(dist.fail) || 0 },
      recorded: Array.isArray(s.recorded) ? s.recorded : []
    };
  }
  function recordStats(today, state) {
    if (today.trial) return; // 試玩不計入統計
    const s = loadStats();
    if (s.recorded.indexOf(today.n) !== -1) return; // 同一題號只記錄一次
    s.played += 1;
    if (state.solved) {
      const k = state.guesses.length;
      s.wins += 1;
      s.dist[String(k)] = (s.dist[String(k)] || 0) + 1;
      // 連勝：連續「日期相鄰」且都勝利才累加
      s.currentStreak = (s.lastWinN === today.n - 1) ? s.currentStreak + 1 : 1;
      s.lastWinN = today.n;
      if (s.currentStreak > s.maxStreak) s.maxStreak = s.currentStreak;
    } else {
      s.dist.fail += 1;
      s.currentStreak = 0;
    }
    s.recorded.push(today.n);
    if (s.recorded.length > 400) s.recorded = s.recorded.slice(-400);
    writeJSON('mizia:stats', s);
  }
  // 顯示用的目前連勝：若最後一次勝利不是今天或昨天，代表中間有一天沒玩，連勝為 0
  function displayStreak(s, today) {
    if (!s.lastWinN) return 0;
    const ref = today.trial ? 0 : today.n;
    if (s.lastWinN === ref || s.lastWinN === ref - 1) return s.currentStreak;
    return 0;
  }

  // ===== DOM =====
  const $ = function (id) { return document.getElementById(id); };
  const el = {
    loadError: $('loadError'), puzzleView: $('puzzleView'),
    puzzleNo: $('puzzleNo'), trialBadge: $('trialBadge'), trialNote: $('trialNote'),
    title: $('puzzleTitle'), difficulty: $('difficulty'), scene: $('scene'), question: $('question'),
    clues: $('clues'), bonusList: $('bonusList'), chances: $('chances'), options: $('options'),
    submitBar: $('submitBar'), btnSubmit: $('btnSubmit'),
    result: $('resultPanel'), resultStatus: $('resultStatus'), resultTitle: $('resultTitle'),
    lanternGrid: $('lanternGrid'), resultAnswer: $('resultAnswer'), explanationBox: $('explanationBox'), explanationText: $('explanationText'),
    btnShare: $('btnShare'), btnCopy: $('btnCopy'), btnSaveImg: $('btnSaveImg'), btnStats2: $('btnStats2'), btnNewDay: $('btnNewDay'),
    countdown: $('countdown'), live: $('liveRegion'), toast: $('toast'),
    btnHelp: $('btnHelp'), btnStats: $('btnStats'), btnShareTop: $('btnShareTop'),
    helpModal: $('helpModal'), statsModal: $('statsModal'), shareSheet: $('shareSheet'), newDayModal: $('newDayModal'),
    statsEmpty: $('statsEmpty'), statsGrid: $('statsGrid'), statPlayed: $('statPlayed'), statWinRate: $('statWinRate'),
    statStreak: $('statStreak'), statMaxStreak: $('statMaxStreak'), distChart: $('distChart'), statsToday: $('statsToday'),
    sharePreview: $('sharePreview'), btnShareX: $('btnShareX'), btnSheetCopy: $('btnSheetCopy'), btnNativeShare: $('btnNativeShare'),
    btnSheetSaveImg: $('btnSheetSaveImg'), shareImageWrap: $('shareImageWrap'), shareImage: $('shareImage'),
    btnNewDayOk: $('btnNewDayOk')
  };

  let today = null;
  let puzzle = null;
  let state = null;
  let selected = null;
  let pendingDay = null;
  let suppressClick = false;
  let busy = false;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 語言只影響顯示。答案、猜測和筆記一律使用原題庫的選項 ID。
  const savedLang = lsGet('mizia:lang');
  let lang = ['zh', 'en'].includes(savedLang) ? savedLang : (/^zh/i.test(navigator.language) ? 'zh' : 'en');
  const copy = Array.from(document.querySelectorAll('[data-en]'), node => ({
    node, zh: node.textContent, en: node.dataset.en
  }));
  const languageButtons = document.querySelectorAll('[data-lang]');

  function t(zh, en) { return lang === 'zh' ? zh : en; }

  function localizedPuzzle(n) {
    const base = PUZZLES[bankIndex(n, PUZZLES.length)];
    if (lang === 'zh') return base;
    const en = window.MIZIA_PUZZLES_EN.find(item => item.bankId === base.bankId);
    return {
      ...base, ...en,
      options: base.options.map((opt, i) => ({ ...opt, label: en.labels[i] }))
    };
  }

  function translateInterface() {
    document.documentElement.lang = t('zh-Hant-TW', 'en');
    languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
    document.querySelector('.lang').setAttribute('aria-label', t('語言', 'Language'));
    copy.forEach(entry => { entry.node.textContent = entry[lang]; });
    $('brand').textContent = t('謎匣', 'Mystery Box');
    $('example').textContent = buildShareText(3, ['wrong', 'correct'], RATINGS[lang][2]);
    el.shareImage.alt = t('燈籠成績圖片，可長按儲存', 'Score card. Touch and hold to save.');
    for (const [button, label] of [
      [el.btnHelp, t('玩法說明', 'How to play')],
      [$('closeHelp'), t('關閉', 'Close')],
      [el.btnStats, t('統計', 'Statistics')],
      [el.btnShareTop, t('分享成績', 'Share results')]
    ]) {
      button.title = label;
      button.setAttribute('aria-label', label);
    }
  }

  languageButtons.forEach(button => button.addEventListener('click', () => {
    lang = button.dataset.lang;
    lsSet('mizia:lang', lang);
    translateInterface();
    if (!puzzle) return;
    const wasOpen = el.explanationBox.open;
    puzzle = localizedPuzzle(today.n);
    renderAll();
    el.explanationBox.open = wasOpen;
    el.toast.hidden = true;
    el.live.textContent = '';
  }));

  function announce(msg) {
    el.live.textContent = '';
    setTimeout(function () { el.live.textContent = msg; }, 30);
  }
  let toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.hidden = true; }, 2200);
  }
  function vibrate(pattern) {
    try { if (typeof navigator.vibrate === 'function') navigator.vibrate(pattern); } catch (e) { /* 不支援時忽略 */ }
  }

  function openDialog(d) {
    if (d.open) return;
    try {
      if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    } catch (e) { d.setAttribute('open', ''); }
  }
  function closeDialog(d) {
    try { if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); } catch (e) { d.removeAttribute('open'); }
  }

  // ===== 畫面繪製 =====
  function wrongCount() {
    return state.guesses.filter(function (g) { return g !== puzzle.answerId; }).length;
  }

  function renderHeader() {
    el.puzzleNo.textContent = t('謎匣 #', 'Puzzle #') + today.n;
    el.trialBadge.hidden = !today.trial;
    el.trialNote.hidden = !today.trial;
    document.title = t('謎匣 #' + today.n + '｜每日一題推理小遊戲',
      'Mystery Box #' + today.n + ' | Daily logic puzzle');
  }

  function renderChances() {
    const left = MAX_GUESSES - wrongCount();
    el.chances.innerHTML = '';
    for (let i = 0; i < MAX_GUESSES; i++) {
      const s = document.createElement('span');
      s.className = 'chance' + (i < left ? '' : ' out');
      s.innerHTML = '<svg viewBox="0 0 120 190"><use href="#lantern"/></svg>';
      s.setAttribute('aria-hidden', 'true');
      el.chances.appendChild(s);
    }
    el.chances.setAttribute('aria-label', t('剩餘機會 ' + left + ' 次，共 ' + MAX_GUESSES + ' 次', left + ' of ' + MAX_GUESSES + ' tries left'));
  }

  function renderClues() {
    el.clues.innerHTML = '';
    puzzle.clues.forEach(function (c, i) {
      const li = document.createElement('li');
      const num = document.createElement('span');
      num.className = 'clue-num';
      num.textContent = String(i + 1);
      num.setAttribute('aria-hidden', 'true');
      const txt = document.createElement('span');
      txt.textContent = c;
      li.appendChild(num); li.appendChild(txt);
      el.clues.appendChild(li);
    });
  }

  function addBonus(idx, animate) {
    const card = document.createElement('div');
    card.className = 'bonus';
    if (!animate || motion.matches) card.style.animation = 'none';
    const tag = document.createElement('span');
    tag.className = 'bonus-tag';
    tag.textContent = t('加碼提示 ', 'Hint ') + (idx + 1);
    const p = document.createElement('p');
    p.textContent = puzzle.bonusHints[idx];
    card.appendChild(tag); card.appendChild(p);
    el.bonusList.appendChild(card);
  }
  function renderBonus(animateLast) {
    el.bonusList.innerHTML = '';
    const count = Math.min(wrongCount(), puzzle.bonusHints.length);
    for (let i = 0; i < count; i++) addBonus(i, animateLast && i === count - 1);
  }

  function renderOptions(anim) {
    anim = anim || {};
    const focus = el.options.contains(document.activeElement) ? document.activeElement.dataset : null;
    el.options.innerHTML = '';
    const finished = state.finished;
    puzzle.options.forEach(function (opt) {
      const excluded = state.guesses.indexOf(opt.id) !== -1 && opt.id !== puzzle.answerId;
      const isCorrectPick = finished && state.solved && state.guesses[state.guesses.length - 1] === opt.id;
      const noted = state.notes.indexOf(opt.id) !== -1;
      const wrap = document.createElement('div');
      wrap.className = 'option' + (excluded ? ' excluded' : '') + (noted && !excluded ? ' noted' : '') +
        (selected === opt.id && !finished ? ' selected' : '') + (isCorrectPick ? ' correct-pick' : '') +
        (finished ? ' locked' : '') + (anim.shake === opt.id ? ' shake' : '');
      wrap.dataset.id = opt.id;

      const main = document.createElement('button');
      main.type = 'button';
      main.className = 'option-main';
      main.dataset.id = opt.id;
      const icon = document.createElement('span');
      icon.className = 'option-icon';
      icon.textContent = opt.icon || '🏮';
      icon.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.className = 'option-label';
      label.textContent = opt.label;
      main.appendChild(icon); main.appendChild(label);
      const locked = finished || excluded;
      main.setAttribute('aria-pressed', selected === opt.id && !finished ? 'true' : 'false');
      main.disabled = locked;
      let desc = opt.label;
      if (excluded) desc += t('，已排除', ', ruled out');
      if (isCorrectPick) desc += t('，答對', ', correct');
      if (noted && !excluded) desc += t('，已做筆記刪除線', ', crossed out');
      main.setAttribute('aria-label', desc);
      if (excluded) {
        const st = document.createElement('span');
        st.className = 'stamp';
        st.textContent = '✗';
        st.setAttribute('aria-hidden', 'true');
        wrap.appendChild(st);
      }
      if (isCorrectPick) {
        const cm = document.createElement('span');
        cm.className = 'correct-mark';
        cm.textContent = '✓';
        cm.setAttribute('aria-hidden', 'true');
        wrap.appendChild(cm);
      }

      const note = document.createElement('button');
      note.type = 'button';
      note.className = 'option-note';
      note.dataset.note = opt.id;
      note.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4"/></svg>';
      note.setAttribute('aria-label', t('筆記：替「' + opt.label + '」' + (noted ? '取消' : '加上') + '刪除線',
        (noted ? 'Restore ' : 'Cross out ') + opt.label));
      note.setAttribute('aria-pressed', noted ? 'true' : 'false');
      note.disabled = locked;
      note.hidden = locked;

      wrap.appendChild(main); wrap.appendChild(note);
      el.options.appendChild(wrap);
      attachLongPress(main, opt.id);
      if (focus && focus.id === opt.id) main.focus({ preventScroll: true });
      if (focus && focus.note === opt.id) note.focus({ preventScroll: true });
    });
    el.btnSubmit.disabled = finished || !selected || busy;
    el.submitBar.hidden = finished;
    $('howTip').hidden = settings.seenHelp || state.guesses.length > 0;
  }

  function resultRows() {
    const rows = [];
    state.guesses.forEach(function (g, i) {
      if (g === puzzle.answerId) rows.push('correct');
      else if (!state.solved && i === state.guesses.length - 1 && state.guesses.length >= MAX_GUESSES) rows.push('fail');
      else rows.push('wrong');
    });
    return rows;
  }
  function rowEmoji(r) { return r === 'correct' ? '🏮' : r === 'wrong' ? '🌑' : '🕯️'; }
  function ratingKey() { return state.solved ? state.guesses.length : 'fail'; }
  function ratingText() { return RATINGS[lang][ratingKey()]; }

  function renderResult(animate) {
    const win = state.solved;
    el.result.hidden = false;
    el.puzzleView.classList.toggle('won', win);
    el.result.classList.toggle('win', win);
    el.result.classList.toggle('lose', !win);
    el.result.classList.toggle('animate', !!animate && !motion.matches);
    const answerLabel = (puzzle.options.filter(function (o) { return o.id === puzzle.answerId; })[0] || {}).label || '';
    if (win) {
      const k = state.guesses.length;
      el.resultStatus.textContent = t('謎匣打開了！第 ' + k + ' 次指認答對', 'Box unlocked on try ' + k + '!');
      el.resultTitle.textContent = ratingText() + t('！', ' ') + STARS[k];
    } else {
      el.resultStatus.textContent = t('3 次機會都用完了', 'All three lanterns are out');
      el.resultTitle.textContent = t('今天差一點點', 'So close!');
    }
    el.lanternGrid.innerHTML = '';
    resultRows().forEach(function (r, i) {
      const s = document.createElement('span');
      s.textContent = rowEmoji(r);
      s.style.animationDelay = (animate && !motion.matches ? 300 + i * 150 : 0) + 'ms';
      if (!animate || motion.matches) s.style.animation = 'none';
      el.lanternGrid.appendChild(s);
    });
    el.lanternGrid.setAttribute('aria-label', t('燈籠成績格：', 'Results: ') + resultRows().map(function (r) {
      return r === 'correct' ? t('答對', 'correct') : r === 'wrong' ? t('猜錯', 'miss') : t('三次都沒猜中', 'out of tries');
    }).join(t('、', ', ')));
    el.resultAnswer.innerHTML = '';
    el.resultAnswer.appendChild(document.createTextNode(t(win ? '答案：' : '正確答案：', 'Answer: ')));
    const strong = document.createElement('strong');
    strong.textContent = answerLabel;
    el.resultAnswer.appendChild(strong);
    el.explanationText.textContent = puzzle.explanation;
    el.explanationBox.open = !win; // 失敗時直接展開詳解
    el.btnShareTop.hidden = false;
    el.btnNewDay.hidden = !pendingDay;
  }

  function renderAll() {
    renderHeader();
    el.title.textContent = puzzle.title;
    el.difficulty.innerHTML = '';
    for (let i = 1; i <= 5; i++) {
      const s = document.createElement('span');
      if (i > puzzle.difficulty) s.className = 'off';
      s.textContent = i <= puzzle.difficulty ? '★' : '☆';
      el.difficulty.appendChild(s);
    }
    el.difficulty.setAttribute('aria-label', t('難度 ' + puzzle.difficulty + ' 顆星，共 5 顆星', 'Difficulty: ' + puzzle.difficulty + ' of 5'));
    el.scene.textContent = puzzle.scene;
    el.question.textContent = puzzle.question;
    renderClues();
    renderBonus(false);
    renderChances();
    renderOptions();
    if (state.finished) renderResult(false);
    else { el.result.hidden = true; el.btnShareTop.hidden = true; el.puzzleView.classList.remove('won'); }
    updateCountdown();
  }

  // ===== 載入今日題目 =====
  function loadToday(keepPending) {
    today = getToday();
    if (!PUZZLES.length) {
      el.loadError.hidden = false;
      el.puzzleView.hidden = true;
      return;
    }
    puzzle = localizedPuzzle(today.n);
    state = loadDay(today);
    // 防呆：若儲存內容不一致，重新校正完成狀態
    if (state.guesses.indexOf(puzzle.answerId) !== -1) { state.solved = true; state.finished = true; }
    if (wrongCount() >= MAX_GUESSES) state.finished = true;
    selected = null;
    busy = false;
    if (!keepPending) pendingDay = null;
    pruneDays(today);
    el.loadError.hidden = true;
    el.puzzleView.hidden = false;
    renderAll();
  }

  // ===== 互動 =====
  function isLocked(id) {
    if (state.finished) return true;
    return state.guesses.indexOf(id) !== -1;
  }
  function selectOption(id) {
    if (isLocked(id) || busy) return;
    selected = (selected === id) ? null : id;
    renderOptions();
  }
  function toggleNote(id) {
    if (isLocked(id)) return;
    const i = state.notes.indexOf(id);
    if (i === -1) state.notes.push(id); else state.notes.splice(i, 1);
    saveDay(today, state);
    renderOptions();
  }

  function attachLongPress(btn, id) {
    let timer = null, sx = 0, sy = 0;
    btn.addEventListener('pointerdown', function () { suppressClick = false; });
    const cancel = function () { if (timer) { clearTimeout(timer); timer = null; } };
    btn.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      sx = e.clientX; sy = e.clientY;
      cancel();
      timer = setTimeout(function () {
        timer = null;
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 700);
        toggleNote(id);
        vibrate(15);
      }, 500);
    });
    btn.addEventListener('pointermove', function (e) {
      if (timer && (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10)) cancel();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { btn.addEventListener(t, cancel); });
    btn.addEventListener('contextmenu', function (e) { if (suppressClick || timer) e.preventDefault(); });
  }

  el.options.addEventListener('pointerdown', function () { suppressClick = false; }, true);
  el.options.addEventListener('click', function (e) {
    if (suppressClick) { suppressClick = false; e.preventDefault(); return; }
    const noteBtn = e.target.closest('.option-note');
    if (noteBtn) { toggleNote(noteBtn.dataset.note); return; }
    const main = e.target.closest('.option-main');
    if (!main) return;
    selectOption(main.dataset.id);
  });

  function submit() {
    if (!selected || state.finished || busy) return;
    checkDayChange();
    if (pendingDay && el.newDayModal.open) return;
    markHelpSeen();
    const pick = selected;
    selected = null;
    state.guesses.push(pick);
    const correct = pick === puzzle.answerId;
    if (correct) {
      state.solved = true; state.finished = true;
    } else if (wrongCount() >= MAX_GUESSES) {
      state.finished = true;
    }
    saveDay(today, state);
    if (state.finished) recordStats(today, state);

    if (correct) {
      busy = true;
      renderOptions();
      renderChances();
      vibrate([20, 40, 20]);
      announce(t('答對了！', 'Correct! ') + ratingText());
      setTimeout(function () {
        busy = false;
        renderOptions();
        renderResult(true);
        el.result.scrollIntoView({ behavior: motion.matches ? 'auto' : 'smooth', block: 'start' });
      }, motion.matches ? 0 : 600);
    } else {
      const left = MAX_GUESSES - wrongCount();
      renderOptions({ shake: pick });
      renderChances();
      vibrate(30);
      if (state.finished) {
        announce(t('猜錯了，3 次機會用完，今天差一點點', 'Incorrect. You’re out of tries.'));
        setTimeout(function () {
          renderOptions();
          renderResult(true);
          el.result.scrollIntoView({ behavior: motion.matches ? 'auto' : 'smooth', block: 'start' });
        }, motion.matches ? 0 : 450);
      } else {
        renderBonus(true);
        announce(t('猜錯了，剩下 ' + left + ' 次機會，打開加碼提示 ' + wrongCount(),
          'Incorrect. ' + left + (left === 1 ? ' try left. ' : ' tries left. ') + 'Hint ' + wrongCount() + ' revealed.'));
      }
    }
    checkDayChange();
  }
  el.btnSubmit.addEventListener('click', submit);

  // ===== 倒數 =====
  function pad(n) { return String(n).padStart(2, '0'); }
  function updateCountdown() {
    const seconds = Math.ceil(msUntilTaipeiMidnight(Date.now()) / 1000);
    const hh = Math.floor(seconds / 3600), mm = Math.floor((seconds % 3600) / 60), ss = seconds % 60;
    const time = [hh, mm, ss].map(pad).join(':');
    el.countdown.textContent = t('下一只謎匣：' + time + ' 後', 'Next box in ' + time);
  }

  // ===== 跨日處理 =====
  function sameDay(a, b) { return a && b && a.key === b.key && a.n === b.n; }
  let rolloverTries = 0;
  function anyOtherDialogOpen() {
    return el.helpModal.open || el.statsModal.open || el.shareSheet.open;
  }
  function checkDayChange() {
    if (!today) return;
    const now = getToday();
    if (sameDay(now, today)) {
      if (pendingDay) { pendingDay = null; el.btnNewDay.hidden = true; }
      return;
    }
    if (pendingDay && sameDay(now, pendingDay) && (el.newDayModal.open || !el.btnNewDay.hidden || anyOtherDialogOpen())) return;
    pendingDay = now;
    if (state && state.finished) {
      el.btnNewDay.hidden = false;
    } else if (anyOtherDialogOpen() && rolloverTries < 10) {
      // 玩家正在看玩法、統計或分享時先不打斷，稍後再提示
      rolloverTries++;
      setTimeout(checkDayChange, 3000);
    } else {
      rolloverTries = 0;
      openDialog(el.newDayModal);
    }
  }
  function goToNewDay() {
    closeDialog(el.newDayModal);
    closeDialog(el.shareSheet);
    pendingDay = null;
    loadToday();
    window.scrollTo({ top: 0, behavior: 'auto' });
    announce(t('已載入新的謎匣，謎匣 #', 'New puzzle loaded. Mystery Box #') + today.n);
  }
  el.btnNewDayOk.addEventListener('click', goToNewDay);
  el.btnNewDay.addEventListener('click', goToNewDay);
  el.newDayModal.addEventListener('cancel', function (e) { e.preventDefault(); goToNewDay(); });

  document.addEventListener('visibilitychange', function () { if (!document.hidden) { checkDayChange(); updateCountdown(); } });
  window.addEventListener('focus', function () { checkDayChange(); updateCountdown(); });
  window.addEventListener('pageshow', function () { checkDayChange(); });
  setInterval(function () { updateCountdown(); checkDayChange(); }, 1000);

  // ===== 統計 =====
  function renderStats() {
    const s = loadStats();
    const empty = s.played === 0;
    el.statsEmpty.hidden = !empty;
    el.statPlayed.textContent = String(s.played);
    el.statWinRate.textContent = (s.played ? Math.round(s.wins / s.played * 100) : 0) + '%';
    el.statStreak.textContent = String(displayStreak(s, today));
    el.statMaxStreak.textContent = String(s.maxStreak);
    const rows = [['1', t('1 次', '1 try')], ['2', t('2 次', '2 tries')], ['3', t('3 次', '3 tries')], ['fail', t('失敗', 'Miss')]];
    const max = Math.max(1, s.dist['1'], s.dist['2'], s.dist['3'], s.dist.fail);
    const todayKey = (!today.trial && state.finished) ? String(ratingKey()) : null;
    el.distChart.innerHTML = '';
    rows.forEach(function (r) {
      const v = s.dist[r[0]] || 0;
      const row = document.createElement('div');
      row.className = 'dist-row' + (todayKey === r[0] ? ' today' : '');
      const lab = document.createElement('span'); lab.className = 'dist-label'; lab.textContent = r[1];
      const bar = document.createElement('div'); bar.className = 'dist-bar';
      const fill = document.createElement('div'); fill.className = 'dist-fill';
      fill.style.width = (v ? Math.max(8, v / max * 100) : 0) + '%';
      bar.appendChild(fill);
      const cnt = document.createElement('span'); cnt.className = 'dist-count'; cnt.textContent = String(v);
      row.appendChild(lab); row.appendChild(bar); row.appendChild(cnt);
      row.setAttribute('aria-label', r[1] + t('：' + v + ' 次', ': ' + v) + (todayKey === r[0] ? t('（今天的結果）', ' (today)') : ''));
      el.distChart.appendChild(row);
    });
    if (todayKey) {
      el.statsToday.hidden = false;
      el.statsToday.textContent = t(
        '今天（謎匣 #' + today.n + '）：' + (state.solved ? '成功・' : '') + ratingText() + (state.solved ? '（第 ' + state.guesses.length + ' 次指認答對）' : ''),
        'Today’s box #' + today.n + ' · ' + ratingText() + (state.solved ? ' (try ' + state.guesses.length + ')' : ''));
    } else {
      el.statsToday.hidden = true;
    }
  }
  function openStats() { renderStats(); openDialog(el.statsModal); }

  // ===== 分享 =====
  function buildShareText(n, results, rating) {
    const heading = t('🏮 謎匣 #' + n + '　', '🏮 Mystery Box #' + n + '  ');
    return [heading + rating, ...results.map(rowEmoji), SITE_URL].join('\n');
  }
  function currentShareText() {
    return buildShareText(today.n, resultRows(), ratingText());
  }
  function intentUrl(text) { return 'https://x.com/intent/post?text=' + encodeURIComponent(text); }
  function shareToX(text) {
    window.open(intentUrl(text), '_blank', 'noopener');
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; ta.style.top = '0';
      document.body.appendChild(ta);
      ta.select(); ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }
  function copyText(text) {
    const done = function (ok) { toast(ok ? t('已複製，去分享吧！', 'Copied!') :
      t('複製失敗，請長按上方文字手動複製', 'Touch and hold the text to copy it.')); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else {
      done(fallbackCopy(text));
    }
  }

  // 圖片版分享卡（canvas，1080×1350）
  function drawLantern(ctx, cx, cy, s, kind) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    if (kind === 'correct') {
      ctx.fillStyle = '#5A3A12'; ctx.fillRect(-8, -78, 16, 8);
      ctx.strokeStyle = '#E9B44C'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(0, -60); ctx.stroke();
      const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 80);
      g.addColorStop(0, 'rgba(255, 214, 120, .55)'); g.addColorStop(1, 'rgba(255, 214, 120, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 80, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5A3A12'; ctx.fillRect(-40, -62, 80, 10);
      const body = ctx.createLinearGradient(-50, 0, 50, 0);
      body.addColorStop(0, '#C8453A'); body.addColorStop(.5, '#F08A4B'); body.addColorStop(1, '#C8453A');
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(0, 0, 54, 58, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(90, 30, 20, .55)'; ctx.lineWidth = 2;
      [-27, 0, 27].forEach(function (x) { ctx.beginPath(); ctx.moveTo(x, -54 + Math.abs(x) * .3); ctx.lineTo(x, 54 - Math.abs(x) * .3); ctx.stroke(); });
      ctx.fillStyle = '#5A3A12'; ctx.fillRect(-40, 52, 80, 10);
      ctx.fillStyle = '#E9B44C'; ctx.fillRect(-3, 62, 6, 22);
    } else if (kind === 'wrong') {
      ctx.fillStyle = '#1A1F38';
      ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2C3458';
      ctx.beginPath(); ctx.arc(16, -12, 44, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(30, -20, 42, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(233, 180, 76, .45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = '#F3ECDD';
      ctx.beginPath(); ctx.moveTo(-16, 60); ctx.lineTo(16, 60); ctx.lineTo(14, -10); ctx.lineTo(-14, -10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#CFC6B4'; ctx.fillRect(-26, 58, 52, 8);
      const f = ctx.createRadialGradient(0, -30, 2, 0, -30, 34);
      f.addColorStop(0, 'rgba(255, 230, 150, .9)'); f.addColorStop(1, 'rgba(255, 200, 80, 0)');
      ctx.fillStyle = f; ctx.beginPath(); ctx.arc(0, -30, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFD978';
      ctx.beginPath(); ctx.moveTo(0, -58); ctx.quadraticCurveTo(14, -34, 0, -14); ctx.quadraticCurveTo(-14, -34, 0, -58); ctx.fill();
    }
    ctx.restore();
  }
  function makeShareImage() {
    try {
      const c = document.createElement('canvas');
      c.width = 1080; c.height = 1350;
      const ctx = c.getContext('2d');
      if (!ctx) return null;
      const g = ctx.createLinearGradient(0, 0, 0, 1350);
      g.addColorStop(0, '#1B2340'); g.addColorStop(1, '#11162B');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1350);
      // 紙紋／星點
      ctx.fillStyle = 'rgba(243, 236, 221, .06)';
      for (let y = 20; y < 1350; y += 28) for (let x = (y / 28) % 2 ? 14 : 0; x < 1080; x += 28) { ctx.beginPath(); ctx.arc(x, y, 1.3, 0, Math.PI * 2); ctx.fill(); }
      const glow = ctx.createRadialGradient(540, 620, 50, 540, 620, 520);
      glow.addColorStop(0, 'rgba(233, 180, 76, .16)'); glow.addColorStop(1, 'rgba(233, 180, 76, 0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, 1080, 1350);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#F3ECDD';
      ctx.font = '700 84px ' + getComputedStyle(document.body).getPropertyValue('--serif');
      ctx.fillText(t('🏮 謎匣 #', '🏮 Mystery Box #') + today.n + (today.trial ? t(' 試玩', ' Preview') : ''), 540, 190, 980);
      ctx.strokeStyle = 'rgba(233, 180, 76, .6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(340, 270); ctx.lineTo(740, 270); ctx.stroke();
      const rows = resultRows();
      const gap = rows.length === 1 ? 0 : Math.min(230, 560 / (rows.length - 1));
      const startY = 640 - gap * (rows.length - 1) / 2;
      rows.forEach(function (r, i) { drawLantern(ctx, 540, startY + gap * i, 1.25, r); });
      ctx.fillStyle = '#E9B44C';
      ctx.font = '700 76px ' + getComputedStyle(document.body).getPropertyValue('--serif');
      const k = ratingKey();
      ctx.fillText(ratingText() + (k !== 'fail' ? ' ' + STARS[k] : ''), 540, 1040, 980);
      ctx.fillStyle = '#F3ECDD';
      ctx.font = '40px ' + getComputedStyle(document.body).fontFamily;
      ctx.fillText(t('每天一只謎匣，你推理得出來嗎？', 'One mystery a day. Can you crack it?'), 540, 1170, 980);
      ctx.fillStyle = '#CFC6B4';
      ctx.font = '36px ' + getComputedStyle(document.body).fontFamily;
      ctx.fillText(SITE_URL.replace('https://', ''), 540, 1240);
      return c;
    } catch (e) { return null; }
  }
  function isIOS() {
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function saveImage() {
    const c = makeShareImage();
    if (!c) { toast(t('這個瀏覽器無法產生圖片', 'This browser can’t create an image.')); return; }
    const name = 'mizia-#' + today.n + '.png';
    const showInline = function (url) {
      el.shareImage.src = url;
      el.shareImageWrap.hidden = false;
      if (!el.shareSheet.open) openShareSheet();
    };
    if (c.toBlob) {
      c.toBlob(function (blob) {
        if (!blob) { showInline(c.toDataURL('image/png')); return; }
        const url = URL.createObjectURL(blob);
        if (isIOS()) { showInline(url); return; }
        const a = document.createElement('a');
        a.href = url; a.download = name;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
        toast(t('圖片已儲存', 'Image saved.'));
      }, 'image/png');
    } else {
      showInline(c.toDataURL('image/png'));
    }
  }

  function openShareSheet() {
    if (!state.finished) return;
    el.sharePreview.textContent = currentShareText();
    el.shareImageWrap.hidden = true;
    el.btnNativeShare.hidden = !(typeof navigator.share === 'function');
    openDialog(el.shareSheet);
  }

  el.btnShare.addEventListener('click', openShareSheet);
  el.btnShareTop.addEventListener('click', openShareSheet);
  el.btnCopy.addEventListener('click', function () { if (state.finished) copyText(currentShareText()); });
  el.btnSheetCopy.addEventListener('click', function () { copyText(currentShareText()); });
  el.btnShareX.addEventListener('click', function () { shareToX(currentShareText()); });
  el.btnNativeShare.addEventListener('click', function () {
    if (typeof navigator.share !== 'function') return;
    navigator.share({ text: currentShareText() }).catch(function () { /* 使用者取消時忽略 */ });
  });
  el.btnSaveImg.addEventListener('click', saveImage);
  el.btnSheetSaveImg.addEventListener('click', saveImage);

  // ===== 玩法、統計彈窗 =====
  // 第一次開啟時以行內提示介紹玩法，讓玩家可立即選擇語言。
  const settings = readJSON('mizia:settings', {});
  function markHelpSeen() {
    if (!settings.seenHelp) {
      settings.seenHelp = true;
      writeJSON('mizia:settings', settings);
      $('howTip').hidden = true;
    }
  }
  el.btnHelp.addEventListener('click', function () {
    markHelpSeen();
    openDialog(el.helpModal);
  });
  el.btnStats.addEventListener('click', openStats);
  el.btnStats2.addEventListener('click', openStats);
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { const d = b.closest('dialog'); if (d) closeDialog(d); });
  });
  [el.helpModal, el.statsModal, el.shareSheet].forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) closeDialog(d); });
    d.addEventListener('close', function () { checkDayChange(); });
  });

  // ===== 啟動 =====
  translateInterface();
  loadToday();

  // 離線快取（可選）：只快取本站檔案
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* 失敗不影響遊玩 */ });
    });
  }
})();
