/* 《謎匣》關卡進度、冷卻、統計與分享 */
(function () {
  'use strict';

  const PUZZLES = Array.isArray(window.MIZIA_PUZZLES) ? window.MIZIA_PUZZLES : [];
  const english = new Map((window.MIZIA_PUZZLES_EN || []).map(p => [p.bankId, p]));
  const MAX_GUESSES = 3;
  const FIRST_TIMED_LEVEL = 10; // 關號從 1 起算，答對第 10 關才開始等待。
  const LEVELS_PER_UNLOCK = 5;
  const RETRY_MS = 3 * 60 * 1000;
  const NEXT_MS = 60 * 60 * 1000;
  const LEGACY_RETRY_MS = 15 * 60 * 1000;
  const PROGRESS = 'mizia:progress';
  const LANG = 'mizia:lang';
  const SITE_URL = 'https://redwakame.github.io/factory';
  const embedded = window.self !== window.top;
  const STARS = { 1: '★★★', 2: '★★☆', 3: '★☆☆' };
  const el = Object.fromEntries(Array.from(document.querySelectorAll('[id]'), node => [node.id, node]));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 寫入失敗後以分頁內的最新值為準，避免下一次讀取又套用過期的存檔。
  const memory = new Map();
  function read(key, fallback = null) {
    if (memory.has(key)) return memory.get(key);
    try { return localStorage.getItem(key); } catch { return fallback; }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, value);
      memory.delete(key);
    } catch {
      memory.set(key, value);
    }
  }
  function parse(raw) {
    try { return JSON.parse(raw); } catch { return null; }
  }

  function preferredLanguage() {
    const savedLang = read(LANG);
    if (savedLang === 'en' || savedLang === 'zh') return savedLang;
    return /^zh/i.test(navigator.language || 'zh') ? 'zh' : 'en';
  }
  // 活動直達連結僅覆蓋這次開啟的語言，手動切換才儲存偏好。
  const queryLang = new URLSearchParams(location.search).get('lang');
  let lang = queryLang === 'en' || queryLang === 'zh' ? queryLang : preferredLanguage();
  const t = (zh, en) => lang === 'en' ? en : zh;
  const labels = Array.from(document.querySelectorAll('[data-en], [data-label]'), node => ({
    node, zh: node.dataset.en ? node.textContent : node.getAttribute('aria-label')
  }));
  function translate() {
    document.documentElement.lang = t('zh-Hant-TW', 'en');
    const parisLink = document.getElementById('parisLink');
    if (parisLink) parisLink.search = t('', '?lang=en');
    el.helpLanguage.lang = t('en', 'zh-Hant-TW');
    el.helpLanguage.textContent = t('English', '繁體中文');
    const entry = './?lang=' + lang;
    el.embedBar.querySelector('a').href = entry;
    el.embedBar.querySelector('code').textContent = SITE_URL + '/?lang=' + lang;
    for (const node of [el.puzzleView, el.puzzleTitle, el.scene, el.question, el.clues,
      el.options, el.bonusList, el.explanationText]) {
      node.lang = document.documentElement.lang;
    }
    for (const {node, zh} of labels) {
      if (node.dataset.en) node.textContent = t(zh, node.dataset.en);
      else {
        const title = t(zh, node.dataset.label);
        node.setAttribute('aria-label', title);
        if (node.tagName === 'BUTTON') node.title = title;
      }
    }
    document.querySelectorAll('[data-lang]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
    });
    el.shareImage.alt = t('燈籠成績圖片，可長按儲存', 'Lantern results. Press and hold to save.');
  }
  translate();
  // 更新途中若兩份題庫版本不同，先保留存檔，避免用較短的舊題庫讀取新進度。
  if (!PUZZLES.length || english.size !== PUZZLES.length ||
      PUZZLES.some(p => english.get(p.bankId)?.answerId !== p.answerId)) {
    return;
  }

  // 每日版只讀取是否看過說明。關卡與統計一起儲存，舊的日期、設定與統計鍵原封保留。
  function emptyLevel(failures = 0) {
    return { guesses: [], notes: [], solved: false, finished: false, failures };
  }
  function startRound() {
    return {
      version: 1, level: 0, levels: PUZZLES.map(() => emptyLevel()),
      retryUnlockAt: null, nextUnlockAt: null,
      seenHelp: parse(read('mizia:settings'))?.seenHelp === true,
      stats: { played: 0, wins: 0, currentStreak: 0, maxStreak: 0, dist: { 1: 0, 2: 0, 3: 0, fail: 0 } }
    };
  }

  const count = n => Number.isSafeInteger(n) && n >= 0;
  // 以畫面上的關號計算分組，重試、重整和離線時間都不會改變組別。
  function groupEnd(number) {
    const groups = Math.ceil(Math.max(0, number - FIRST_TIMED_LEVEL) / LEVELS_PER_UNLOCK);
    return Math.min(FIRST_TIMED_LEVEL + groups * LEVELS_PER_UNLOCK, PUZZLES.length);
  }
  const instantNext = level => level + 1 < groupEnd(level + 1);
  function groupName(first) {
    const last = groupEnd(first);
    return first === last ? t('第 ' + first + ' 關', 'Level ' + first)
      : t('第 ' + first + '～' + last + ' 關', 'Levels ' + first + '–' + last);
  }
  function validStats(s) {
    return s && s.dist && [s.played, s.wins, s.currentStreak, s.maxStreak,
      s.dist[1], s.dist[2], s.dist[3], s.dist.fail].every(count) &&
      s.currentStreak <= s.maxStreak && s.maxStreak <= s.wins &&
      s.wins === s.dist[1] + s.dist[2] + s.dist[3] && s.played === s.wins + s.dist.fail;
  }
  function validLevel(entry, index, current) {
    if (!entry || !count(entry.failures)) return false;
    const {guesses, notes} = entry;
    const {options, answerId} = PUZZLES[index];
    const validIds = list => Array.isArray(list) && list.length <= options.length &&
      list.length === new Set(list).size && list.every(id => options.some(opt => opt.id === id));
    if (!validIds(guesses) || !validIds(notes) || guesses.length > MAX_GUESSES) return false;
    const solved = guesses[guesses.length - 1] === answerId;
    if (guesses.includes(answerId) !== solved || entry.solved !== solved ||
        entry.finished !== (solved || guesses.length === MAX_GUESSES)) return false;
    if (index < current) return solved;
    if (index > current) return !guesses.length && !notes.length && !entry.failures;
    return !entry.finished || solved || entry.failures > 0;
  }
  function validProgress(p) {
    if (p?.version !== 1 || !count(p.level) || p.level >= PUZZLES.length ||
        !Array.isArray(p.levels) || p.levels.length > PUZZLES.length || p.level >= p.levels.length ||
        !p.levels.every((entry, i) => validLevel(entry, i, p.level)) ||
        !validStats(p.stats) || typeof p.seenHelp !== 'boolean') return false;
    const current = p.levels[p.level];
    const validTime = (time, required) => required ? count(time) && time > 0 && time <= 8640000000000000 : time === null;
    return validTime(p.retryUnlockAt, current.finished && !current.solved) &&
      validTime(p.nextUnlockAt, current.solved && p.level < p.levels.length - 1);
  }

  let progress, puzzle, state, saved;
  let selected = null;
  let suppressClick = false;
  let tick;
  function save() {
    // 舊分頁會把「已解完但沒有倒數」視為壞檔。存檔指向已解鎖的下一關，
    // 新版另記正在看的成績，保留詳解及分享功能。
    const level = progress.level;
    const reviewing = instantNext(level) && progress.levels[level].solved && level + 1 < PUZZLES.length;
    saved = JSON.stringify(reviewing ? { ...progress, level: level + 1, reviewLevel: level } : progress);
    write(PROGRESS, saved);
  }
  function load(raw) {
    const parsed = parse(raw);
    if (validProgress(parsed)) {
      progress = parsed;
      saved = raw;
      // 若舊分頁已開始下一關，就保留較新的作答，不退回前一關。
      const current = progress.levels[progress.level];
      if (progress.level > 0 && progress.reviewLevel === progress.level - 1 &&
          instantNext(progress.reviewLevel) && !current.guesses.length && !current.notes.length && !current.failures) {
        progress.level = progress.reviewLevel;
      }
      delete progress.reviewLevel;
      // 解除舊版組內等待，組尾保留原解鎖時間。
      let migrated = false;
      if (instantNext(progress.level) && progress.nextUnlockAt !== null) {
        progress.level++;
        progress.nextUnlockAt = null;
        delete progress.nextWaitMs;
        migrated = true;
      } else if (progress.retryUnlockAt !== null && progress.retryWaitMs !== RETRY_MS) {
        progress.retryUnlockAt -= LEGACY_RETRY_MS - RETRY_MS;
        progress.retryWaitMs = RETRY_MS;
        migrated = true;
      }
      // 題庫只在尾端加題。原本通關的玩家直接接新關。
      const oldCount = progress.levels.length;
      if (oldCount < PUZZLES.length) {
        if (progress.levels[oldCount - 1].solved) progress.level = oldCount;
        while (progress.levels.length < PUZZLES.length) progress.levels.push(emptyLevel());
      }
      if (migrated || oldCount < PUZZLES.length) save();
    } else {
      progress = startRound();
      save();
    }
  }
  function recordResult() {
    const stats = progress.stats;
    stats.played++;
    stats.dist[ratingKey()]++;
    if (state.solved) {
      stats.wins++;
      stats.currentStreak++;
      stats.maxStreak = Math.max(stats.maxStreak, stats.currentStreak);
      if (!instantNext(progress.level) && !allClear()) {
        progress.nextWaitMs = NEXT_MS;
        progress.nextUnlockAt = Date.now() + NEXT_MS;
      }
    } else {
      stats.currentStreak = 0;
      state.failures++;
      progress.retryWaitMs = RETRY_MS;
      progress.retryUnlockAt = Date.now() + RETRY_MS;
    }
  }

  function allClear() { return state.solved && progress.level === PUZZLES.length - 1; }
  function canContinue() { return instantNext(progress.level) && state.solved && !allClear(); }
  function levelName() { return t('第 ' + (progress.level + 1) + ' 關', 'Level ' + (progress.level + 1)); }
  function ratingText() {
    const ratings = {
      1: t('一眼看穿', 'Sharp eye'), 2: t('推理高手', 'Great deduction'),
      3: t('驚險破案', 'Just in time'), fail: t('這次差一點', 'Out of guesses')
    };
    return ratings[ratingKey()];
  }

  // 倒數只讀絕對時間。每次喚醒都先核對最新存檔，避免另一分頁已結算或解鎖卻重複計分。
  function sync() {
    const raw = read(PROGRESS, saved);
    const changed = raw !== saved;
    if (changed) load(raw);
    if (advance()) return true;
    if (changed) showLevel();
    return changed;
  }

  function advance() {
    clearTimeout(tick);
    const until = progress.retryUnlockAt ?? progress.nextUnlockAt;
    if (until === null) return false;
    const retry = progress.retryUnlockAt !== null;
    const remaining = until - Date.now();
    if (remaining > 0) {
      const seconds = Math.ceil(remaining / 1000);
      const pad = n => String(n).padStart(2, '0');
      el.countdown.textContent = (retry ? '' : pad(Math.floor(seconds / 3600)) + ':') +
        pad(Math.floor(seconds / 60) % 60) + ':' + pad(seconds % 60);
      tick = setTimeout(sync, remaining % 1000 || 1000);
      return false;
    }
    if (retry) {
      progress.levels[progress.level] = emptyLevel(progress.levels[progress.level].failures);
      progress.retryUnlockAt = null;
      delete progress.retryWaitMs;
    } else {
      progress.level++;
      progress.nextUnlockAt = null;
      delete progress.nextWaitMs;
    }
    save();
    showLevel();
    toast(retry ? t('00:00 · 可以重試本關了', '00:00 · Try this level again')
      : groupName(progress.level + 1) + t('已解鎖！', ' unlocked!'));
    return true;
  }

  function showLevel() {
    selected = null;
    state = progress.levels[progress.level];
    el.explanationBox.open = false;
    if (el.shareSheet.open) closeDialog(el.shareSheet);
    if (el.restartModal.open) closeDialog(el.restartModal);
    renderAll();
    window.scrollTo(0, 0);
  }

  function announce(msg) {
    el.liveRegion.textContent = '';
    setTimeout(function () { el.liveRegion.textContent = msg; }, 30);
  }
  let toastTimer = null;
  function toast(msg) {
    // 原生 dialog 在最上層，複製或儲存回饋也要顯示在對話框內。
    const parent = el.shareSheet.open ? el.shareSheet : document.body;
    if (el.toast.parentNode !== parent) parent.appendChild(el.toast);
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
    if (embedded) d.querySelector('.lobby-strip')?.focus({ preventScroll: true });
  }
  function closeDialog(d) {
    try { if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); } catch (e) { d.removeAttribute('open'); }
  }

  // ===== 畫面繪製 =====
  function wrongCount() {
    return state.guesses.filter(function (g) { return g !== puzzle.answerId; }).length;
  }

  function renderChances() {
    const left = MAX_GUESSES - wrongCount();
    el.chances.innerHTML = '';
    for (let i = 0; i < MAX_GUESSES; i++) {
      const s = document.createElement('span');
      s.className = 'chance' + (i < left ? '' : ' out');
      s.textContent = i < left ? '🏮' : '⚪';
      s.setAttribute('aria-hidden', 'true');
      el.chances.appendChild(s);
    }
    el.chances.setAttribute('aria-label', t('剩餘 ' + left + ' 次機會', 'Guesses remaining: ' + left));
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
    if (!animate || reducedMotion) card.style.animation = 'none';
    const tag = document.createElement('span');
    tag.className = 'bonus-tag';
    tag.textContent = t('加碼提示 ', 'Extra hint ') + (idx + 1);
    const p = document.createElement('p');
    p.lang = el.puzzleView.lang;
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
    const previous = el.options.contains(document.activeElement) ? document.activeElement : null;
    el.options.innerHTML = '';
    el.options.classList.toggle('kittens', puzzle.bankId === 1 || puzzle.bankId === 2);
    el.options.classList.toggle('two-col', puzzle.options.length === 4);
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
      label.lang = el.puzzleView.lang;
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
        st.textContent = t('✗ 排除', '✗ Out');
        st.setAttribute('aria-hidden', 'true');
        if (anim.shake !== opt.id || reducedMotion) st.style.animation = 'none';
        wrap.appendChild(st);
      }
      if (isCorrectPick) {
        const cm = document.createElement('span');
        cm.className = 'correct-mark';
        cm.textContent = t('✓ 答對', '✓ Yes');
        cm.setAttribute('aria-hidden', 'true');
        wrap.appendChild(cm);
      }

      const note = document.createElement('button');
      note.type = 'button';
      note.className = 'option-note';
      note.dataset.note = opt.id;
      note.textContent = '✎';
      note.setAttribute('aria-label', t('替「' + opt.label + '」' + (noted ? '取消' : '加上') + '刪除線',
        (noted ? 'Remove strikethrough from ' : 'Cross out ') + opt.label));
      note.setAttribute('aria-pressed', noted ? 'true' : 'false');
      note.disabled = locked;

      wrap.appendChild(main); wrap.appendChild(note);
      el.options.appendChild(wrap);
      if (!locked) {
        attachLongPress(main, opt.id);
        if (previous?.dataset.id === opt.id) main.focus({ preventScroll: true });
        if (previous?.dataset.note === opt.id) note.focus({ preventScroll: true });
      }
    });
    el.btnSubmit.disabled = finished || !selected;
    el.submitBar.hidden = el.noteTip.hidden = el.chances.hidden = finished;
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

  function roundSummary() {
    const levels = progress.levels;
    const misses = levels.reduce((total, item) => total + item.failures, 0);
    const guesses = levels.reduce((total, item) => total + item.guesses.length, misses * MAX_GUESSES);
    const first = levels.filter(item => !item.failures && item.guesses.length === 1).length;
    return t('本輪總成績 · ' + levels.length + ' 關全過\n共指認 ' + guesses + ' 次，' + first + ' 關一次答對',
      'Round complete · ' + levels.length + ' levels cleared\nTotal guesses: ' + guesses + ' · First tries: ' + first);
  }
  function renderResult() {
    el.resultPanel.hidden = !state.finished;
    const immediate = canContinue();
    el.btnContinue.hidden = !immediate;
    el.paceNote.hidden = !immediate;
    if (immediate) {
      const next = progress.level + 2;
      el.continueText.textContent = t('繼續挑戰第 ' + next + ' 關', 'Play Level ' + next + ' now');
      const end = groupEnd(next);
      el.paceNote.textContent = end === PUZZLES.length
        ? t('可連玩到最後一關（第 ' + end + ' 關）！', 'Play straight through to Level ' + end + '!')
        : t('可連玩到第 ' + end + ' 關，過關後等 1 小時。', 'Play through Level ' + end + ', then wait 1 hour.');
    }
    if (!state.finished) {
      el.countdown.textContent = '';
      return;
    }
    const win = state.solved;
    const complete = allClear();
    const n = state.guesses.length;
    el.resultPanel.classList.toggle('win', win);
    el.resultPanel.classList.toggle('lose', !win);
    el.resultPanel.classList.toggle('complete', complete);
    el.resultStatus.textContent = win
      ? t('第 ' + n + ' 次指認答對', 'Solved on guess ' + n)
      : t('本關挑戰失敗，三次機會已用完', 'All three guesses used');
    el.resultTitle.textContent = complete ? t('全部破關', 'All levels cleared!')
      : ratingText() + (win ? ' ' + STARS[n] : '');
    el.cooldown.hidden = complete || immediate;
    if (el.cooldown.hidden) el.countdown.textContent = '';
    if (!el.cooldown.hidden) {
      el.clockLabel.textContent = win
        ? groupName(progress.level + 2) + t('解鎖倒數', ' unlock in')
        : t('距離重試本關', 'Retry this level in');
    }
    el.roundSummary.hidden = el.btnRestart.hidden = !complete;
    el.roundSummary.textContent = complete ? roundSummary() : '';
    el.lanternGrid.textContent = resultRows().map(rowEmoji).join(' ');
    el.lanternGrid.setAttribute('aria-label', el.resultStatus.textContent);
    el.resultAnswer.hidden = el.explanationBox.hidden = !win;
    el.resultAnswer.textContent = '';
    el.explanationText.textContent = win ? puzzle.explanation : '';
    if (win) {
      const answer = document.createElement('strong');
      answer.lang = el.puzzleView.lang;
      answer.textContent = puzzle.options.find(opt => opt.id === puzzle.answerId).label;
      el.resultAnswer.append(t('答案：', 'Answer: '), answer);
    }
  }

  function renderAll() {
    const base = PUZZLES[progress.level];
    puzzle = lang === 'en' ? english.get(base.bankId) : base;
    el.puzzleView.hidden = false;
    const k = progress.level + 1;
    el.topN.textContent = t('第 ' + k + '／' + PUZZLES.length + ' 關', 'Level ' + k + ' / ' + PUZZLES.length);
    document.title = t('謎匣｜', 'Mystery Box | ') + levelName();
    el.puzzleTitle.textContent = puzzle.title;
    el.difficulty.textContent = '★'.repeat(puzzle.difficulty) + '☆'.repeat(5 - puzzle.difficulty);
    el.difficulty.setAttribute('aria-label', t('難度 ', 'Difficulty ') + puzzle.difficulty + ' / 5');
    el.scene.textContent = puzzle.scene;
    el.question.textContent = puzzle.question;
    renderClues();
    renderBonus(false);
    renderChances();
    renderOptions();
    renderResult();
    if (el.statsModal.open) renderStats();
  }

  function isLocked(id) {
    return sync() || state.finished || state.guesses.includes(id);
  }
  function selectOption(id) {
    if (isLocked(id)) return;
    selected = (selected === id) ? null : id;
    renderOptions();
  }
  function toggleNote(id) {
    if (isLocked(id)) return;
    const i = state.notes.indexOf(id);
    if (i === -1) state.notes.push(id); else state.notes.splice(i, 1);
    save();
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
        if (!btn.isConnected) return;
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
    if (!selected || isLocked(selected)) return;
    el.toast.hidden = true;
    const pick = selected;
    selected = null;
    state.guesses.push(pick);
    state.solved = pick === puzzle.answerId;
    state.finished = state.solved || state.guesses.length === MAX_GUESSES;
    if (state.finished) recordResult();
    save();

    renderOptions(state.solved ? {} : { shake: pick });
    renderChances();
    renderBonus(!state.finished);
    vibrate(state.solved ? [20, 40, 20] : 30);
    if (state.finished) {
      renderResult();
      advance();
      el.resultTitle.focus({ preventScroll: true });
      if (embedded && window.innerHeight < 520) {
        el.resultTitle.scrollIntoView({ block: 'start' });
      } else {
        window.scrollTo(0, 0);
      }
    } else {
      const left = MAX_GUESSES - state.guesses.length;
      announce(t('猜錯了，剩下 ' + left + ' 次機會。', 'Guesses remaining: ' + left + '. ') +
        puzzle.bonusHints[state.guesses.length - 1]);
      el.bonusList.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }
  el.btnSubmit.addEventListener('click', submit);
  el.btnContinue.addEventListener('click', () => {
    if (sync() || !canContinue()) return;
    progress.level++;
    save();
    showLevel();
    el.puzzleTitle.focus({ preventScroll: true });
    announce(levelName() + ' · ' + puzzle.title);
  });

  // ===== 關卡統計 =====
  function renderStats() {
    const s = progress.stats;
    el.statsEmpty.hidden = s.played > 0;
    el.statPlayed.textContent = s.played;
    el.statWinRate.textContent = (s.played ? Math.round(s.wins / s.played * 100) : 0) + '%';
    el.statStreak.textContent = s.currentStreak;
    el.statMaxStreak.textContent = s.maxStreak;
    const rows = [['1', t('1 次', '1 try')], ['2', t('2 次', '2 tries')], ['3', t('3 次', '3 tries')], ['fail', t('失敗', 'Failed')]];
    const max = Math.max(1, s.dist[1], s.dist[2], s.dist[3], s.dist.fail);
    const key = state.finished ? String(ratingKey()) : null;
    el.distChart.replaceChildren();
    for (const [id, label] of rows) {
      const value = s.dist[id];
      const row = document.createElement('div');
      row.className = 'dist-row' + (id === key ? ' current' : '');
      const description = document.createElement('span');
      description.className = 'dist-label';
      description.textContent = label;
      const bar = document.createElement('div');
      bar.className = 'dist-bar';
      const fill = document.createElement('div');
      fill.className = 'dist-fill';
      fill.style.width = (value / max * 100) + '%';
      bar.appendChild(fill);
      const total = document.createElement('span');
      total.className = 'dist-count';
      total.textContent = value;
      row.append(description, bar, total);
      el.distChart.appendChild(row);
    }
    el.statsResult.hidden = !state.finished;
    el.statsResult.textContent = levelName() + ' · ' + ratingText();
  }
  function openStats() { renderStats(); openDialog(el.statsModal); }

  // ===== 分享 =====
  function shareTitle() {
    return t('🏮 謎匣 ', '🏮 Mystery Box ') + levelName();
  }
  function shareClosing() {
    return t(
      '感謝試玩！更多遊戲：https://play.muse-ai.cv/ ｜意見交流歡迎在 X 標記 @adarobot666',
      'Thanks for playing! More games: https://play.muse-ai.cv/ · Feedback & chat on X: @adarobot666'
    );
  }
  function currentShareText() {
    return [shareTitle() + t('　', '  ') + ratingText(), ...resultRows().map(rowEmoji), SITE_URL + '/', shareClosing()].join('\n');
  }
  function intentUrl(text) { return 'https://x.com/intent/post?text=' + encodeURIComponent(text); }
  function shareToX(text) {
    window.open(intentUrl(text), '_blank', 'noopener,noreferrer');
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; ta.style.top = '0';
      (el.shareSheet.open ? el.shareSheet : document.body).appendChild(ta);
      ta.select(); ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }
  function copyText(text) {
    const done = function (ok) { toast(ok ? t('已複製，去分享吧！', 'Results copied!') : t('請長按分享文字手動複製', 'Press and hold to copy the share text.')); };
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
      ctx.fillText(shareTitle(), 540, 190, 970);
      ctx.strokeStyle = 'rgba(233, 180, 76, .6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(340, 270); ctx.lineTo(740, 270); ctx.stroke();
      const rows = resultRows();
      const gap = rows.length === 1 ? 0 : Math.min(230, 560 / (rows.length - 1));
      const startY = 640 - gap * (rows.length - 1) / 2;
      rows.forEach(function (r, i) { drawLantern(ctx, 540, startY + gap * i, 1.25, r); });
      ctx.fillStyle = '#E9B44C';
      ctx.font = '700 76px ' + getComputedStyle(document.body).getPropertyValue('--serif');
      const k = ratingKey();
      ctx.fillText(ratingText() + (k !== 'fail' ? ' ' + STARS[k] : ''), 540, 1040, 970);
      ctx.fillStyle = '#F3ECDD';
      ctx.font = '40px ' + getComputedStyle(document.body).fontFamily;
      ctx.fillText(t('三次機會，你能解開謎匣嗎？', 'Can you solve it in three guesses?'), 540, 1148, 970);
      ctx.fillStyle = '#CFC6B4';
      ctx.font = '36px ' + getComputedStyle(document.body).fontFamily;
      ctx.fillText((SITE_URL + '/').replace('https://', ''), 540, 1210, 970);
      ctx.font = '30px ' + getComputedStyle(document.body).fontFamily;
      ctx.fillText('play.muse-ai.cv · X @adarobot666', 540, 1272, 970);
      return c;
    } catch (e) { return null; }
  }
  function isIOS() {
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function saveImage() {
    if (!state.finished) return;
    const c = makeShareImage();
    if (!c) { toast(t('這個瀏覽器無法產生圖片', 'Image creation is unavailable.')); return; }
    const url = c.toDataURL('image/png');
    if (isIOS()) {
      if (!el.shareSheet.open) openShareSheet();
      el.shareImage.src = url;
      el.shareImageWrap.hidden = false;
      el.shareImageWrap.scrollIntoView({block: 'nearest'});
      return;
    }
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mizia-level-' + (progress.level + 1) + '.png';
    link.click();
    toast(t('圖片已儲存', 'Image saved'));
  }

  function openShareSheet() {
    if (!state.finished) return;
    el.sharePreview.textContent = currentShareText();
    el.shareImageWrap.hidden = true;
    el.btnNativeShare.hidden = !(typeof navigator.share === 'function');
    openDialog(el.shareSheet);
  }

  el.btnShare.addEventListener('click', openShareSheet);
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
  el.btnHelp.addEventListener('click', function () { openDialog(el.helpModal); });
  el.btnStats.addEventListener('click', openStats);
  el.btnStats2.addEventListener('click', openStats);
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { const d = b.closest('dialog'); if (d) closeDialog(d); });
  });
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target === dialog) closeDialog(dialog);
    });
  });
  el.helpModal.addEventListener('close', () => {
    sync();
    if (!progress.seenHelp) {
      progress.seenHelp = true;
      save();
    }
  });
  el.btnRestart.addEventListener('click', () => {
    if (allClear()) openDialog(el.restartModal);
  });
  el.confirmRestart.addEventListener('click', () => {
    if (sync() || !allClear() || !el.restartModal.open) return;
    progress = { ...startRound(), stats: progress.stats, seenHelp: progress.seenHelp };
    save();
    showLevel();
  });

  function setLanguage(next) {
    lang = next;
    el.toast.hidden = true;
    translate();
    renderAll();
    if (el.shareSheet.open) openShareSheet();
  }
  function chooseLanguage(next) {
    write(LANG, next);
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next);
      try { history.replaceState(history.state, '', url); } catch { /* 受限預覽仍可切換 */ }
    }
    setLanguage(next);
  }
  el.helpModal.querySelector('.lobby-strip')?.append(el.helpLanguage);
  el.helpLanguage.addEventListener('click', () => chooseLanguage(t('en', 'zh')));
  document.querySelectorAll('[data-lang]').forEach(button => {
    button.addEventListener('click', () => chooseLanguage(button.dataset.lang));
  });
  window.addEventListener('storage', event => {
    if (event.key === PROGRESS || event.key === null) sync();
    if (event.key === LANG && !new URLSearchParams(location.search).has('lang')) setLanguage(preferredLanguage());
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('focus', sync);
  window.addEventListener('pageshow', sync);

  load(read(PROGRESS));
  if (!advance()) showLevel();
  el.loadError.hidden = true;
  el.embedBar.hidden = !embedded;
  // 小型預覽直接呈現題目，仍可從「？」查看說明。
  if (!embedded && !progress.seenHelp) openDialog(el.helpModal);

  // 受限的 iframe 連讀取 serviceWorker 都可能被瀏覽器拒絕。
  if (!embedded && window.isSecureContext) {
    window.addEventListener('load', async () => {
      try { await navigator.serviceWorker?.register('./sw.js'); } catch { /* 離線快取為選用功能 */ }
    });
  }
})();
