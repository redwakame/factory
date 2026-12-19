import { hslToHex, directionHints } from './color-math.js';
import { SIGNS, ROLES } from '../cat/labels.js';
import {
  parseMode, modeTitle, createPK, dayAt, countdownText, newRound, submitMix, bestAttempt,
  verdict, statistics, shareText, MAX_ATTEMPTS, ROUNDS_KEY, startRounds,
  validRounds, finishRound, advanceRound, TIERS, highestTier
} from './game.js';

const mode = parseMode(location.search);
const daily = mode.kind === 'daily';
const hasOpponent = mode.kind === 'pk' && mode.score !== null;
const replayable = mode.kind === 'lucky' || mode.kind === 'bonus';
document.body.dataset.mode = mode.kind;
const $ = id => document.getElementById(id);
const helpDialog = $('helpDialog');
const channels = [...document.querySelectorAll('.channel')].map(node => ({
  range: node.querySelector('input'),
  buttons: node.querySelectorAll('button'),
  label: node.querySelector('label'),
  output: node.querySelector('output')
}));
const languageButtons = document.querySelectorAll('[data-lang]');
const copy = Array.from(document.querySelectorAll('[data-en]'), node =>
  ({ node, zh: node.textContent, en: node.dataset.en }));
const memory = new Map();
let storage;
try { storage = window.localStorage; } catch { useMemory(); }

function useMemory() {
  $('storageNotice').hidden = false;
}

function read(key, fallback) {
  if (memory.has(key)) return memory.get(key);
  if (storage) {
    try { return storage.getItem(key); } catch { useMemory(); }
  }
  return fallback;
}

function write(key, value) {
  // 額外挑戰可讀既有語言與統計，但只允許寫入本局的專用鍵。
  if (!daily && key !== day.key) return;
  if (storage) {
    try {
      storage.setItem(key, value);
      memory.delete(key);
      return;
    } catch { useMemory(); }
  }
  // 儲存空間用完時，只暫存寫入失敗的項目，舊成績仍能讀取。
  memory.set(key, value);
}

function loadSettings() {
  try {
    const settings = JSON.parse(read('huenote:settings') || '{}');
    if (settings && typeof settings === 'object' && !Array.isArray(settings)) return settings;
  } catch { /* 設定損毀時仍可閱讀玩法。 */ }
  return {};
}

function loadChallenge(raw) {
  if (!raw) return newRound();
  try {
    const data = JSON.parse(raw);
    if (Array.isArray(data.mix) && data.mix.length === 3 &&
        data.mix.every((v, i) => Number.isInteger(v) && v >= 0 && v <= (i === 0 ? 359 : 100)) &&
        Array.isArray(data.attempts) && data.attempts.length <= MAX_ATTEMPTS &&
        data.attempts.every(a => /^#[0-9a-f]{6}$/i.test(a.hex) && Number.isInteger(a.score) && a.score >= 0 && a.score <= 100) &&
        typeof data.finished === 'boolean' && (!data.finished || data.attempts.length)) {
      return data;
    }
  } catch { /* 忽略損毀的挑戰存檔。 */ }
  return newRound();
}

let lang = read('huenote:lang') === 'en' ? 'en' : 'zh';
const t = (zh, en) => lang === 'zh' ? zh : en;
let day = daily ? { key: ROUNDS_KEY } : dayAt(Date.now(), mode);
let round;
let snapshot;
let friendLink = '';
let timer;
let lastSubmit;
let selectedTier = null;
const target = () => daily ? round.target : day.target;

function saveRound() {
  snapshot = JSON.stringify(round);
  write(day.key, snapshot);
}

// 主線只在初次遊玩與解鎖新一輪時產生目標色，恢復進度直接使用存檔。
function readRounds(raw) {
  try {
    const data = JSON.parse(raw);
    if (validRounds(data)) return data;
  } catch { /* 無效資料從第一輪開始 */ }
  return null;
}

function restore(raw) {
  snapshot = raw;
  if (daily) {
    round = readRounds(raw);
    if (!round) {
      round = startRounds();
      saveRound();
    }
  } else {
    round = loadChallenge(raw);
  }
}

function resetView() {
  selectedTier = null;
  friendLink = '';
  lastSubmit = null;
  $('jackpot').classList.remove('celebrate');
  $('live').textContent = '';
}

function translate() {
  document.documentElement.lang = t('zh-Hant-TW', 'en');
  const parisLink = document.getElementById('parisLink');
  if (parisLink) parisLink.search = t('', '?lang=en');
  document.title = t('拾色帖 Hue Note｜', 'Hue Note | ') + modeTitle(mode, lang);
  copy.forEach(entry => { entry.node.textContent = entry[lang]; });
  languageButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang)));
  $('languages').setAttribute('aria-label', t('語言', 'Language'));
  $('statsBtn').setAttribute('aria-label', $('statsTitle').textContent);
  $('helpBtn').setAttribute('aria-label', $('helpTitle').textContent);
  $('dailyRule').hidden = !daily;
  $('challengeRule').hidden = daily;
  if (hasOpponent) {
    $('winRule').textContent = t(
      '達到 95% 立即結束，送出 1 次後也能自行結束。雙方各取最高吻合度，高分獲勝，同分平手。',
      'Reach 95% to finish immediately, or finish any time after your first try. The higher best score wins. Equal scores are a tie.'
    );
  }
  if (mode.kind === 'bonus') {
    $('dailyFooter').textContent = t('加碼題每天台北時間 00:00 換色', 'New bonus colors at midnight in Taipei');
  }
  if (!daily) {
    const rule = replayable
      ? t('結算後可以再玩一次。', 'You can play again after finishing.')
      : t('使用同一個挑戰連結，隔天仍是同一色。', 'A friend challenge keeps the same color across days.');
    $('challengeRule').textContent = rule + ' ' + $('practiceNote').textContent;
    $('newChallengeTitle').textContent = t('新的一天，新的一輪！', 'A new day, a fresh challenge!');
  }
  document.querySelectorAll('.close').forEach(btn => btn.setAttribute('aria-label', t('關閉', 'Close')));
  for (const { buttons, label } of channels) {
    buttons[0].setAttribute('aria-label', t('減少', 'Decrease ') + label.textContent);
    buttons[1].setAttribute('aria-label', t('增加', 'Increase ') + label.textContent);
  }
  $('live').textContent = '';
}

function renderMode(best) {
  const n = daily ? round.roundIndex + 1 : null;
  $('issue').textContent = daily ? t('第 ' + n + ' 輪', 'Round ' + n) : modeTitle(mode, lang);
  const date = daily ? null : mode.kind === 'bonus' ? day.date : mode.date;
  $('dateDot').hidden = $('date').hidden = !date;
  if (date) {
    $('date').dateTime = date;
    $('date').textContent = mode.kind === 'lucky' ? date : new Intl.DateTimeFormat(t('zh-TW', 'en-US'), {
      year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC'
    }).format(new Date(date));
  }
  const detail = [SIGNS[mode.sign]?.[lang], ROLES[mode.role]?.[lang]].filter(Boolean);
  $('modeDetail').hidden = !detail.length;
  $('modeDetail').textContent = detail.join(' · ');
  $('comparison').hidden = !hasOpponent;
  if (hasOpponent && !round.finished) {
    $('comparison').textContent = t('好友的最佳吻合度 ', 'Your friend’s best match: ') + mode.score + '%';
  } else if (hasOpponent) {
    const outcome = best.score === mode.score ? t('平手', 'Tie')
      : best.score > mode.score ? t('你贏了', 'You win') : t('你輸了', 'You lose');
    $('comparison').textContent = outcome + ' · ' + t('你 ', 'You ') + best.score + '% vs ' + t('好友 ', 'Friend ') + mode.score + '%';
  } else {
    $('comparison').textContent = '';
  }
  $('countdown').hidden = $('dailyFooter').hidden = !daily && mode.kind !== 'bonus';
  if (daily) $('countdown').hidden = !round.finished;
  $('bonus1').hidden = $('bonus2').hidden = !daily;
  $('dailyLink').hidden = $('practiceNote').hidden = daily;
  $('replay').hidden = !replayable || !round.finished;
  renderFriendLink(best);
}

function renderFriendLink(best) {
  $('pkTools').hidden = !friendLink;
  $('createPK').setAttribute('aria-expanded', String(Boolean(friendLink)));
  $('pkPrompt').textContent = friendLink ? t(
    '我在《拾色帖》調到 ' + best.score + '%！同一張色票，五次機會，換你試試！',
    'I scored ' + best.score + '% in Hue Note! Same color, five tries. Your turn!'
  ) : '';
  $('sharePK').hidden = typeof navigator.share !== 'function';
  $('pkUrl').textContent = friendLink;
  if (friendLink) $('pkUrl').href = friendLink;
  else $('pkUrl').removeAttribute('href');
  $('pkStatus').textContent = '';
}

function renderMix() {
  const [h, s, l] = round.mix;
  $('mix').style.backgroundColor = hslToHex(h, s, l);
  $('channels').style.setProperty('--h', h);
  $('channels').style.setProperty('--s', s + '%');
  $('channels').style.setProperty('--l', l + '%');
  channels.forEach(({ range, output, buttons }, i) => {
    const value = round.mix[i];
    range.value = value;
    output.value = value + (i === 0 ? '°' : '%');
    range.setAttribute('aria-valuetext', output.value);
    if (i !== 0) {
      buttons[0].disabled = value === 0;
      buttons[1].disabled = value === 100;
    }
  });
}

function hintsFor(hex) {
  const phrases = {
    light: t('偏亮 → 調暗', 'Too light → Darken'),
    dark: t('偏暗 → 調亮', 'Too dark → Lighten'),
    red: t('偏紅 → 加綠', 'Too red → Add green'),
    green: t('偏綠 → 加紅', 'Too green → Add red'),
    yellow: t('偏黃 → 加藍', 'Too yellow → Add blue'),
    blue: t('偏藍 → 加黃', 'Too blue → Add yellow')
  };
  const balanced = t(['亮度接近', '紅綠接近', '黃藍接近'], ['Lightness close', 'Red/green close', 'Yellow/blue close']);
  return directionHints(hex, target()).map((key, i) => phrases[key] || '✓ ' + balanced[i]);
}

function renderHistory() {
  const count = round.attempts.length;
  $('counter').textContent = count + ' / ' + MAX_ATTEMPTS;
  $('marks').replaceChildren();
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const dot = document.createElement('i');
    if (i < count) dot.className = 'filled';
    $('marks').append(dot);
  }
  $('empty').hidden = count > 0;
  const history = $('history');
  history.replaceChildren();
  round.attempts.forEach(({ hex, score }, i) => {
    const row = document.createElement('li');
    const index = document.createElement('span');
    index.className = 'index';
    index.textContent = '#' + (i + 1);
    const chip = document.createElement('i');
    chip.className = 'chip';
    chip.style.backgroundColor = hex;
    const match = document.createElement('strong');
    match.textContent = score + '%';
    const tips = document.createElement('div');
    tips.className = 'hints';
    for (const hint of hintsFor(hex)) {
      const span = document.createElement('span');
      span.textContent = hint;
      tips.append(span);
    }
    row.append(index, chip, match, tips);
    history.prepend(row);
  });
}

// 本輪目標只屬於畫面，不列入存檔與計分。
const badges = TIERS.map(tier => {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.tier = tier;
  button.addEventListener('click', () => {
    if (syncGame() || round.finished) return;
    selectedTier = selectedTier === tier ? null : tier;
    renderTiers(bestAttempt(round)?.score ?? 0);
  });
  $('tiers').append(button);
  return button;
});

function renderTiers(score) {
  const highest = highestTier(score);
  const message = [];
  if (selectedTier) message.push(t('目標 ', 'Goal ') + selectedTier + '%');
  if (highest) message.push(t('最高達成 ', 'Highest ') + highest + '%');
  if (!message.length) message.push(round.finished ? t('尚未達成', 'None reached') : t('點選下方百分比', 'Choose a goal'));
  $('tierStatus').textContent = message.join(' · ');
  badges.forEach((button, i) => {
    const tier = TIERS[i];
    const reached = score >= tier;
    button.classList.toggle('reached', reached);
    button.classList.toggle('highest', highest === tier);
    button.setAttribute('aria-pressed', String(selectedTier === tier));
    button.disabled = round.finished;
    const state = reached ? t('已達成', 'Reached') : t('未達成', 'Not reached');
    button.setAttribute('aria-label', tier + '% · ' + state +
      (highest === tier ? t('，最高達成階', ', highest reached') : ''));
    button.textContent = tier + '%';
  });
}

for (let i = 0; i < 24; i++) {
  const piece = document.createElement('i');
  piece.style.left = (i * 4 + 2) + '%';
  piece.style.setProperty('--delay', (i * 97 % 480) + 'ms');
  piece.style.setProperty('--drift', (i * 37 % 71 - 35) + 'px');
  $('confetti').append(piece);
}

function render() {
  const best = bestAttempt(round);
  const done = round.finished;
  renderMode(best);
  renderTiers(best?.score ?? 0);
  $('jackpot').hidden = !done || best.score !== 100;
  $('play').hidden = done;
  $('finish').hidden = !best || done;
  $('result').hidden = !done;
  $('target').style.backgroundColor = target();
  $('targetCode').hidden = $('mixCode').hidden = !done;
  $('targetCode').textContent = done ? target() : '';
  $('mixCode').textContent = done ? best.hex : '';
  $('copyStatus').textContent = '';
  $('shareText').textContent = done ? shareText(round.attempts.map(a => a.score), daily ? round.roundIndex + 1 : null, lang, mode) : '';
  $('mixLabel').textContent = done ? t('你的顏色', 'Your color') : t('你的調色', 'Your mix');
  $('verdict').textContent = done ? verdict(best.score, lang) : '';
  if (done) {
    $('prompt').textContent = t('最佳吻合度 ', 'Best match ');
    $('accent').textContent = best.score + '%';
    $('mix').style.backgroundColor = best.hex;
    $('progress').textContent = '';
  } else {
    const [prompt, accent] = {
      daily: [t('調出這一輪的', 'Match this '), t('顏色', 'color')],
      lucky: [t('調出你的', 'Mix your '), t('幸運色', 'lucky color')],
      bonus: [t('再調一個', 'Match this '), t('顏色', 'color')],
      pk: [t('和好友比', 'Match this '), t('色感', 'color')]
    }[mode.kind];
    $('prompt').textContent = prompt;
    $('accent').textContent = accent;
    $('progress').textContent = best
      ? t('目前最佳 ', 'Best so far ') + best.score + '% · ' +
        t('剩下 ' + (MAX_ATTEMPTS - round.attempts.length) + ' 次機會', (MAX_ATTEMPTS - round.attempts.length) + ' of 5 tries left')
      : hasOpponent ? t('各有 5 次機會，比誰調得更像！', 'Five tries each. Who can get closer?')
        : t('共 5 次機會，達 85% 就算成功。', 'Five tries. Match 85% or more to win.');
    renderMix();
  }
  renderHistory();
}

function renderStats() {
  const keys = new Set(memory.keys());
  if (storage) {
    try {
      for (let i = 0; i < storage.length; i++) keys.add(storage.key(i));
    } catch { useMemory(); }
  }
  const scores = {};
  for (const key of keys) {
    if (!/^huenote:day:\d{4}-\d{2}-\d{2}$/.test(key)) continue;
    const entry = loadChallenge(read(key));
    if (entry.finished) scores[key.slice(-10)] = bestAttempt(entry).score;
  }
  const results = daily ? round.results : readRounds(read(ROUNDS_KEY))?.results || [];
  const stats = statistics(scores, results);
  for (const id of ['played', 'streak', 'longest']) $(id).textContent = stats[id];
  for (const id of ['rate', 'record', 'average']) $(id).textContent = stats[id] + '%';
}

// 主線只看 nextUnlockAt。加碼與幸運色沿用台北日期，PK 則不隨時間變動。
function syncGame() {
  const now = Date.now();
  const rollover = replayable && (now < day.start || now >= day.midnight);
  if (rollover) day = dayAt(now, mode);
  const raw = read(day.key, rollover ? null : snapshot);
  const changed = rollover || raw !== snapshot;
  const previousIndex = round.roundIndex;
  if (changed) restore(raw);

  const unlocked = daily && advanceRound(round, now);
  if (unlocked) saveRound();
  if (changed || unlocked) {
    if (rollover || previousIndex !== round.roundIndex) resetView();
    else friendLink = '';
    render();
    if ($('statsDialog').open) renderStats();
    if (rollover) {
      if ($('statsDialog').open) $('statsDialog').close();
      if (helpDialog.open) helpDialog.close();
      if (!$('challengeDialog').open) $('challengeDialog').showModal();
    }
    if (unlocked) {
      $('live').textContent = t('新一輪開始！', 'Your next round is ready!');
      window.scrollTo(0, 0);
    }
  }
  return changed || unlocked;
}

function refreshClock() {
  clearTimeout(timer);
  syncGame();
  const deadline = daily ? round.nextUnlockAt : replayable ? day.midnight : null;
  if (deadline === null) return;
  const remaining = Math.max(0, deadline - Date.now());
  if (!$('countdown').hidden) $('timeLeft').textContent = countdownText(remaining);
  const delay = $('countdown').hidden ? Math.min(60000, remaining) : remaining % 1000 || 1000;
  timer = setTimeout(refreshClock, delay);
}

function changeMix(i, value) {
  if (syncGame() || round.finished) return;
  lastSubmit = null;
  round.mix[i] = i === 0 ? (value + 360) % 360 : Math.max(0, Math.min(100, value));
  renderMix();
  saveRound();
}

channels.forEach(({ range, buttons }, i) => {
  range.addEventListener('input', () => changeMix(i, range.valueAsNumber));
  buttons.forEach(btn => btn.addEventListener('click', () => changeMix(i, round.mix[i] + Number(btn.dataset.step))));
});

function completeAction(submit) {
  if (syncGame() || round.finished) return;
  if (submit) submitMix(round, target());
  else if (round.attempts.length) round.finished = true;
  else return;
  if (daily && round.finished) finishRound(round, Date.now());
  saveRound();
  render();
  if (round.finished) {
    refreshClock();
    if (!$('jackpot').hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('jackpot').classList.add('celebrate');
    }
    $('live').textContent = [$('headline'), $('subtitle'), $('comparison'), $('jackpot')]
      .filter(node => !node.hidden)
      .map(node => node.textContent).filter(Boolean).join(' · ');
    $('headline').scrollIntoView({ block: 'nearest' });
  } else {
    const latest = round.attempts.at(-1);
    $('live').textContent = [latest.score + '%', ...hintsFor(latest.hex), $('subtitle').textContent].join(' · ');
    $('history').firstElementChild.scrollIntoView({ block: 'nearest' });
  }
}

// 首次送出後按鈕會重新排列，避免同一位置的連點誤按「結束」或多送一次。
$('play').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!event.detail || !button || !['submit', 'finish'].includes(button.id)) return;
  const { timeStamp, clientX, clientY } = event;
  if (lastSubmit && timeStamp - lastSubmit.timeStamp < 320 &&
      Math.hypot(clientX - lastSubmit.clientX, clientY - lastSubmit.clientY) < 12) {
    event.preventDefault();
    event.stopPropagation();
  } else if (button.id === 'submit') {
    lastSubmit = { timeStamp, clientX, clientY };
  }
}, true);

$('play').addEventListener('submit', event => { event.preventDefault(); completeAction(true); });
$('finish').addEventListener('click', () => completeAction(false));
$('replay').addEventListener('click', () => {
  if (!replayable || !round.finished || syncGame()) return;
  round = newRound();
  resetView();
  saveRound();
  render();
  $('live').textContent = $('headline').textContent;
  $('headline').scrollIntoView({ block: 'nearest' });
});

languageButtons.forEach(btn => btn.addEventListener('click', () => {
  lang = btn.dataset.lang;
  if (daily) write('huenote:lang', lang);
  translate();
  render();
}));

$('statsBtn').addEventListener('click', () => {
  if (syncGame()) return;
  renderStats();
  $('statsDialog').showModal();
});
$('helpBtn').addEventListener('click', () => {
  if (!syncGame()) helpDialog.showModal();
});
helpDialog.addEventListener('close', () => {
  if (!daily) return;
  const settings = loadSettings();
  if (settings.seenHelp !== true) {
    write('huenote:settings', JSON.stringify({ ...settings, seenHelp: true }));
  }
});
$('challengeDialog').addEventListener('close', () => {
  $('headline').scrollIntoView({ block: 'nearest' });
});
document.querySelectorAll('.dismiss').forEach(btn =>
  btn.addEventListener('click', () => btn.closest('dialog').close()));

async function copyText(node, status, success) {
  if (!round.finished || syncGame()) return;
  try {
    await navigator.clipboard.writeText(node.innerText);
    status.textContent = success;
  } catch {
    window.getSelection()?.selectAllChildren(node);
    status.textContent = t('請手動複製選取的文字。', 'Copy the selected text manually.');
  }
  status.scrollIntoView({ block: 'nearest' });
}

$('copy').addEventListener('click', () =>
  copyText($('shareText'), $('copyStatus'), t('已複製成績。', 'Result copied.')));
$('createPK').addEventListener('click', () => {
  if (!round.finished || syncGame()) return;
  const best = bestAttempt(round);
  friendLink = friendLink ? '' : createPK(best.score, target(), mode);
  renderFriendLink(best);
  if (!friendLink) return;
  $('pkUrl').focus({ preventScroll: true });
  $('pkTools').scrollIntoView({ block: 'nearest' });
});
$('copyPK').addEventListener('click', () =>
  copyText($('pkInvite'), $('pkStatus'), t('已複製邀請和連結。', 'Invite and link copied.')));
$('sharePK').addEventListener('click', async () => {
  if (!friendLink || syncGame()) return;
  const status = $('pkStatus');
  status.textContent = '';
  try {
    await navigator.share({ text: $('pkPrompt').textContent, url: friendLink });
    status.textContent = t('已分享邀請。', 'Invite shared.');
  } catch (error) {
    if (error?.name === 'AbortError') return;
    status.textContent = t('無法分享，請改按「複製邀請」。', 'Couldn’t share. Use “Copy invite” instead.');
  }
  status.scrollIntoView({ block: 'nearest' });
});

$('shareX').addEventListener('click', () => {
  if (!round.finished || syncGame()) return;
  const url = 'https://x.com/intent/post?text=' + encodeURIComponent($('shareText').textContent);
  window.open(url, '_blank', 'noopener,noreferrer');
});

window.addEventListener('focus', refreshClock);
window.addEventListener('pageshow', refreshClock);
document.addEventListener('visibilitychange', refreshClock);
window.addEventListener('storage', event => {
  if (event.key === day.key || event.key === null) refreshClock();
  if (event.key === ROUNDS_KEY && $('statsDialog').open) renderStats();
});

restore(read(day.key));
translate();
render();
if (daily && loadSettings().seenHelp !== true) helpDialog.showModal();
refreshClock();
