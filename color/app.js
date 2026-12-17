import { hslToHex, directionHints } from './color-math.js';
import { SIGNS, ROLES } from '../cat/labels.js';
import {
  parseMode, modeTitle, createPK, dayAt, countdownText, newRound, submitMix, bestAttempt,
  verdict, statistics, shareText, MAX_ATTEMPTS
} from './game.js';

const mode = parseMode(location.search);
const daily = mode.kind === 'daily';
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

function read(key) {
  if (memory.has(key)) return memory.get(key);
  if (storage) {
    try { return storage.getItem(key); } catch { useMemory(); }
  }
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

function loadRound(key) {
  const raw = read(key);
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
  } catch { /* 忽略損毀的單日存檔。 */ }
  return newRound();
}

const saved = read('huenote:lang');
let lang = ['zh', 'en'].includes(saved) ? saved : (/^zh/i.test(navigator.language) ? 'zh' : 'en');
let day = dayAt(Date.now(), mode);
let round = loadRound(day.key);
let returning = round.finished;
let friendLink = '';
let timer;
let lastSubmit;
const t = (zh, en) => lang === 'zh' ? zh : en;

function saveRound() {
  write(day.key, JSON.stringify(round));
}

function translate() {
  document.documentElement.lang = t('zh-Hant-TW', 'en');
  document.title = t('拾色帖 Hue Note｜', 'Hue Note | ') + modeTitle(mode, lang);
  copy.forEach(entry => { entry.node.textContent = entry[lang]; });
  languageButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang)));
  $('languages').setAttribute('aria-label', t('語言', 'Language'));
  $('statsBtn').setAttribute('aria-label', $('statsTitle').textContent);
  $('helpBtn').setAttribute('aria-label', $('helpTitle').textContent);
  $('dailyRule').hidden = !daily;
  $('challengeRule').hidden = daily;
  if (!daily) {
    const rule = replayable
      ? t('結算後可以再玩一次。', 'You can play again after finishing.')
      : t('使用同一個挑戰連結，隔天仍是同一色。', 'A friend challenge keeps the same color across days.');
    $('challengeRule').textContent = rule + ' ' + $('practiceNote').textContent;
    if (mode.kind === 'lucky') $('newDayTitle').textContent = t('新的一天，新的一輪！', 'A new day, a fresh round!');
  }
  document.querySelectorAll('.close').forEach(btn => btn.setAttribute('aria-label', t('關閉', 'Close')));
  for (const { buttons, label } of channels) {
    buttons[0].setAttribute('aria-label', t('減少', 'Decrease ') + label.textContent);
    buttons[1].setAttribute('aria-label', t('增加', 'Increase ') + label.textContent);
  }
  $('live').textContent = '';
}

function renderMode(best) {
  const issue = day.trial ? t('試玩', 'Preview') : t('每日挑戰 #', 'Daily #') + day.number;
  $('issue').textContent = daily ? issue : modeTitle(mode, lang);
  const date = daily || mode.kind === 'bonus' ? day.date : mode.date;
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
  const compare = round.finished && mode.kind === 'pk' && mode.score !== null;
  $('comparison').hidden = !compare;
  if (compare) {
    const outcome = best.score === mode.score ? t('平手', 'Tie')
      : best.score > mode.score ? t('你贏了', 'You win') : t('你輸了', 'You lose');
    $('comparison').textContent = outcome + ' · ' + t('你 ', 'You ') + best.score + '% vs ' + t('好友 ', 'Friend ') + mode.score + '%';
  } else {
    $('comparison').textContent = '';
  }
  $('countdown').hidden = $('dailyFooter').hidden = !daily && mode.kind !== 'bonus';
  $('bonus1').hidden = $('bonus2').hidden = !daily;
  $('dailyLink').hidden = $('practiceNote').hidden = daily;
  $('replay').hidden = !replayable || !round.finished;
  renderFriendLink();
}

function renderFriendLink() {
  $('pkTools').hidden = !friendLink;
  $('createPK').setAttribute('aria-expanded', String(Boolean(friendLink)));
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
  return directionHints(hex, day.target).map((key, i) => phrases[key] || '✓ ' + balanced[i]);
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

function render() {
  const best = bestAttempt(round);
  const done = round.finished;
  renderMode(best);
  $('play').hidden = done;
  $('finish').hidden = !best || done;
  $('result').hidden = !done;
  $('target').style.backgroundColor = day.target;
  $('targetCode').hidden = $('mixCode').hidden = !done;
  $('targetCode').textContent = done ? day.target : '';
  $('mixCode').textContent = done ? best.hex : '';
  $('copyStatus').textContent = '';
  $('shareText').textContent = done ? shareText(round.attempts.map(a => a.score), day.number, lang, mode) : '';
  $('mixLabel').textContent = done ? t('最佳色', 'Best mix') : t('你的調色', 'Your mix');
  $('verdict').textContent = done ? verdict(best.score, lang) : '';
  if (done) {
    $('prompt').textContent = t('最佳吻合度 ', 'Best match ');
    $('accent').textContent = best.score + '%';
    $('mix').style.backgroundColor = best.hex;
    $('progress').textContent = (daily && returning ? t('今天已完成 · ', 'Already played · ') : '') +
      (day.trial ? t('試玩不計分 · ', 'Unscored · ') : '');
  } else {
    const [prompt, accent] = {
      daily: [t('調出今天的', 'Match today’s '), t('顏色', 'color')],
      lucky: [t('調出你的', 'Mix your '), t('幸運色', 'lucky color')],
      bonus: [t('再調一個', 'Match this '), t('顏色', 'color')],
      pk: [t('和好友比', 'Match this '), t('色感', 'color')]
    }[mode.kind];
    $('prompt').textContent = prompt;
    $('accent').textContent = accent;
    $('progress').textContent = best
      ? t('目前最佳 ', 'Best so far ') + best.score + '% · ' +
        t('剩下 ' + (MAX_ATTEMPTS - round.attempts.length) + ' 次機會', (MAX_ATTEMPTS - round.attempts.length) + ' of 5 tries left')
      : t('你有 5 次機會，吻合度達 85% 就算成功。', 'Five tries. Match 85% or more to win.');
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
    const entry = loadRound(key);
    if (entry.finished) scores[key.slice(-10)] = bestAttempt(entry).score;
  }
  const stats = statistics(scores, day.date);
  for (const id of ['played', 'streak', 'longest']) $(id).textContent = stats[id];
  for (const id of ['rate', 'record', 'average']) $(id).textContent = stats[id] + '%';
}

function enterNewDay(now) {
  day = dayAt(now, mode);
  if (mode.kind === 'pk') {
    if ($('statsDialog').open) renderStats();
    return;
  }
  round = loadRound(day.key);
  friendLink = '';
  returning = round.finished;
  lastSubmit = null;
  render();
  $('live').textContent = '';
  if ($('statsDialog').open) $('statsDialog').close();
  if (helpDialog.open) helpDialog.close('rollover');
  if (!$('newDayDialog').open) $('newDayDialog').showModal();
}

// 背景分頁的計時器可能暫停，回到頁面和操作前也要依台北午夜重新計算。
function syncDay() {
  const now = Date.now();
  const changed = now < day.start || now >= day.midnight;
  if (changed) enterNewDay(now);
  if (!$('countdown').hidden) {
    const remaining = countdownText(day.midnight - now);
    if ($('timeLeft').textContent !== remaining) $('timeLeft').textContent = remaining;
  }
  return changed && mode.kind !== 'pk';
}

function refreshClock() {
  clearTimeout(timer);
  syncDay();
  timer = setTimeout(refreshClock, document.hidden || $('countdown').hidden
    ? Math.min(60000, day.midnight - Date.now()) : 1000 - Date.now() % 1000);
}

function changeMix(i, value) {
  if (syncDay() || round.finished) return;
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
  if (syncDay() || round.finished) return;
  if (submit) submitMix(round, day.target);
  else if (round.attempts.length) round.finished = true;
  else return;
  saveRound();
  render();
  if (round.finished) {
    $('live').textContent = [$('headline'), $('subtitle'), $('comparison')]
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
  if (!replayable || !round.finished || syncDay()) return;
  round = newRound();
  friendLink = '';
  returning = false;
  lastSubmit = null;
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
  if (syncDay()) return;
  renderStats();
  $('statsDialog').showModal();
});
$('helpBtn').addEventListener('click', () => {
  if (!syncDay()) helpDialog.showModal();
});
helpDialog.addEventListener('close', () => {
  if (!daily) return;
  // 跨日提示取代了玩法視窗，玩家尚未親自關閉說明。
  if (helpDialog.returnValue === 'rollover') {
    helpDialog.returnValue = '';
    return;
  }
  const settings = loadSettings();
  if (settings.seenHelp !== true) {
    write('huenote:settings', JSON.stringify({ ...settings, seenHelp: true }));
  }
});
$('newDayDialog').addEventListener('close', () => {
  $('headline').scrollIntoView({ block: 'nearest' });
});
document.querySelectorAll('.dismiss').forEach(btn =>
  btn.addEventListener('click', () => btn.closest('dialog').close()));

async function copyText(node, status, success) {
  if (!round.finished || syncDay()) return;
  try {
    await navigator.clipboard.writeText(node.textContent);
    status.textContent = success;
  } catch {
    window.getSelection()?.selectAllChildren(node);
    status.textContent = t('請手動複製選取的文字。', 'Copy the selected text manually.');
  }
}

$('copy').addEventListener('click', () =>
  copyText($('shareText'), $('copyStatus'), t('已複製成績。', 'Result copied.')));
$('createPK').addEventListener('click', () => {
  if (!round.finished || syncDay()) return;
  friendLink = createPK(bestAttempt(round).score);
  renderFriendLink();
  $('pkUrl').focus({ preventScroll: true });
  $('pkTools').scrollIntoView({ block: 'nearest' });
});
$('copyPK').addEventListener('click', () =>
  copyText($('pkUrl'), $('pkStatus'), t('已複製挑戰連結。', 'Link copied.')));

$('shareX').addEventListener('click', () => {
  if (!round.finished || syncDay()) return;
  const url = 'https://x.com/intent/post?text=' + encodeURIComponent($('shareText').textContent);
  window.open(url, '_blank', 'noopener,noreferrer');
});

window.addEventListener('focus', refreshClock);
window.addEventListener('pageshow', refreshClock);
document.addEventListener('visibilitychange', refreshClock);
window.addEventListener('storage', event => {
  if (event.key === day.key && event.newValue) {
    memory.delete(day.key);
    round = loadRound(day.key);
    friendLink = '';
    returning = round.finished;
    render();
    if ($('statsDialog').open) renderStats();
  }
});

translate();
render();
if (daily && loadSettings().seenHelp !== true) helpDialog.showModal();
refreshClock();
