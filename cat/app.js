import { makeSounds } from './sounds.js';
import { makeStudio } from './studio.js';
import { SIGNS, ROLES, fortune, shareText } from './fortune.js';

const $ = id => document.getElementById(id);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const translations = [...document.querySelectorAll('[data-en]')].map(node => (
  { node, zh: node.textContent, en: node.dataset.en }
));
const languageButtons = document.querySelectorAll('[data-lang]');
const fallback = new Map();

function read(key) {
  if (fallback.has(key)) return fallback.get(key);
  try { return localStorage.getItem(key); }
  catch { $('storageNotice').hidden = false; }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
    fallback.delete(key);
  } catch {
    fallback.set(key, value);
    $('storageNotice').hidden = false;
  }
}

const offset = 8 * 3600000;
const today = () => new Date(Date.now() + offset).toISOString().slice(0, 10);
let date = today();
const queryLang = new URLSearchParams(location.search).get('lang');
let lang = queryLang === 'en' ? 'en' : queryLang === 'zh-TW' ? 'zh'
  : read('fortunecat:lang') === 'en' ? 'en' : 'zh';
const remembered = read('fortunecat:sign');
let sign = Object.hasOwn(SIGNS, remembered) ? remembered : null;
const t = (zh, en) => lang === 'zh' ? zh : en;
const drawKey = code => 'fortunecat:draw:' + date + ':' + code;

function savedPosition(code) {
  const stored = read(drawKey(code));
  return /^[0-4]$/.test(stored) ? Number(stored) : null;
}

let position = sign ? savedPosition(sign) : null;
let state = position === null ? 'waiting' : 'result';
let animationTimer, midnightTimer;
const studio = makeStudio($, t);
const sounds = makeSounds();
const soundButton = $('sound');
const soundKey = 'fortunecat:sound';
let audible = read(soundKey) !== 'off';
soundButton.hidden = !(window.AudioContext || window.webkitAudioContext);

function updateSoundButton() {
  soundButton.setAttribute('aria-pressed', String(audible));
  soundButton.setAttribute('aria-label', t('遊戲音效', 'Sound effects'));
  soundButton.title = audible ? t('關閉音效', 'Mute sounds') : t('開啟音效', 'Enable sounds');
}
soundButton.addEventListener('click', () => {
  audible = !audible;
  write(soundKey, audible ? 'on' : 'off');
  updateSoundButton();
  if (audible) sounds.select();
  else sounds.stop();
});

// Draw the zodiac as paths so mobile systems never substitute emoji.
const glyphs = {
  aries: 'M16 28C16 17 17 4 24 4c6 0 6 9 2 12M16 28C16 17 15 4 8 4c-6 0-6 9-2 12',
  taurus: 'M4 4c4 0 4 8 12 8s8-8 12-8M24 20a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  gemini: 'M6 4q10 4 20 0M6 28q10-4 20 0M11 6v20M21 6v20',
  cancer: 'M28 9C20 1 5 5 4 13a5 5 0 1 0 3-5M4 23c8 8 23 4 24-4a5 5 0 1 0-3 5',
  leo: 'M12 17a5 5 0 1 1-1-1C4 5 16 1 21 6c7 6-5 14-1 20 2 3 6 2 8-1',
  virgo: 'M3 6c3-3 5-1 5 2v15M8 8c3-6 7-4 7 0v15M15 8c3-6 7-4 7 0v12q0 6 5 8M22 14c7-12 12 7-5 14',
  libra: 'M4 25h24M4 19h8c-9-6-2-14 4-14s13 8 4 14h8',
  scorpio: 'M3 6c2-3 5-1 5 2v14M8 8c3-6 7-4 7 0v14M15 8c3-6 7-4 7 0v13q0 6 7 4m-4-4 4 4-4 4',
  sagittarius: 'M5 27 27 5M15 5h12v12M6 14l12 12',
  capricorn: 'M3 6q4-4 6 1l4 13C14 10 14 4 19 4c6 0-1 19 5 19a5 5 0 1 0-3-9Q18 26 12 28',
  aquarius: 'M3 14l6-6 4 5 6-5 4 5 6-5M3 24l6-6 4 5 6-5 4 5 6-5',
  pisces: 'M7 4q12 12 0 24M25 4q-12 12 0 24M4 16h24'
};

const signButtons = Object.keys(SIGNS).map(code => {
  const button = document.createElement('button');
  button.dataset.sign = code;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 32 32');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', glyphs[code]);
  svg.append(path);
  const label = document.createElement('span');
  button.append(svg, label);
  button.addEventListener('click', () => chooseSign(code));
  $('signs').append(button);
  return { button, code, label };
});

const cards = Array.from({ length: 5 }, (_, i) => {
  const card = $('cardTemplate').content.firstElementChild.cloneNode(true);
  card.dataset.position = i;
  card.style.setProperty('--index', i - 2);
  card.style.setProperty('--rise', Math.abs(i - 2) ** 2);
  card.addEventListener('click', () => chooseCard(i));
  $('fan').append(card);
  return card;
});

function translate() {
  updateSoundButton();
  document.documentElement.lang = t('zh-Hant-TW', 'en');
  const parisLink = document.getElementById('parisLink');
  if (parisLink) parisLink.search = t('', '?lang=en');
  document.title = t('占卜小貓｜今日運勢與幸運色', 'Fortune Cat | Your daily reading');
  translations.forEach(item => { item.node.textContent = item[lang]; });
  languageButtons.forEach(btn => btn.setAttribute('aria-pressed', String(lang === btn.dataset.lang)));
  document.querySelector('.languages').setAttribute('aria-label', t('語言', 'Language'));
  $('help').setAttribute('aria-label', t('玩法說明', 'How to play'));
  cards.forEach((card, i) => card.setAttribute('aria-label', t('抽第 ' + (i + 1) + ' 張牌', 'Draw card ' + (i + 1))));
}

function renderSigns() {
  for (const { code, button, label } of signButtons) {
    const drawn = savedPosition(code) !== null;
    label.textContent = SIGNS[code][lang];
    button.classList.toggle('previous', code === sign);
    button.classList.toggle('drawn', drawn);
    button.setAttribute('aria-label', label.textContent + (drawn ? t('，查看今日運勢', ', view reading') : ''));
  }
}

function reveal() {
  const { role, color, headline, outlook, text, caution, meaning, note } = fortune(date, sign, position);
  const picked = cards[position];
  picked.querySelector('.emblem').textContent =
    { overall: '✦', love: '♥', work: '✧', wealth: '◆', health: '❧' }[role];
  picked.querySelector('.role').textContent = ROLES[role][lang];
  $('orb').style.fill = color.hex;
  $('headline').textContent = headline[lang];
  $('outlook').textContent = outlook[lang];
  $('message').textContent = text[lang];
  $('noteTitle').textContent = t('小貓給' + SIGNS[sign].zh + '的悄悄話', 'Psst, ' + SIGNS[sign].en + '…');
  $('catNote').textContent = note[lang];
  $('caution').textContent = caution[lang];
  $('meaning').textContent = meaning[lang];
  $('chip').style.backgroundColor = color.hex;
  $('hex').textContent = color.hex;
  $('colorName').textContent = color[lang];
  $('paintHint').textContent = t('幫你沾好' + color.zh + '了，想添一點別的顏色也行。', 'Your brush is dipped in ' + color.en + '. Add a splash of another color if you like.');
  studio.setReading(date, sign, color, lang);
  renderInvite();
  return ROLES[role][lang];
}

let shareMessage;
function renderInvite() {
  const personal = $('inviteDraw').checked;
  const mode = personal ? 'draw' : 'friend';
  shareMessage = shareText(date, sign, position, lang, mode);
  $('destination').textContent = personal
    ? t('分享今日運勢、提醒和幸運色。X 會用精簡版。', 'Share your reading, caution and lucky color. X gets a shorter version.')
    : t('只傳抽牌連結和邀請，不附你的抽牌結果。', 'Invite friends to draw a card without sharing your result.');
  $('shareStatus').textContent = '';
  const payload = encodeURIComponent(shareMessage);
  $('line').href = 'https://line.me/R/share?text=' + payload;
  $('whatsapp').href = 'https://wa.me/?text=' + payload;
  $('post').href = 'https://x.com/intent/post?text=' +
    encodeURIComponent(shareText(date, sign, position, lang, mode, true));
}

function render() {
  document.body.dataset.state = state;
  const waiting = state === 'waiting';
  const shuffling = state === 'shuffling';
  const choosing = state === 'anticipating';
  const result = state === 'result';
  const picked = position !== null;
  $('signs').hidden = !waiting;
  $('table').hidden = waiting || result;
  $('skip').hidden = !shuffling;
  $('change').hidden = !(choosing || result);
  $('result').hidden = !result;
  $('date').dateTime = date;
  $('date').textContent = date.replaceAll('-', '.');
  $('context').textContent = waiting ? t('每個星座每天可抽一次', 'One card per sign each day') : SIGNS[sign][lang];
  if (waiting) renderSigns();
  cards.forEach((card, i) => {
    card.disabled = !choosing;
    card.classList.toggle('picked', i === position);
  });
  if (picked) {
    const role = reveal();
    $('prompt').textContent = result ? role : t('小貓翻牌囉！', 'Here’s your card!');
  } else {
    $('prompt').textContent = waiting ? t('選擇你的星座', 'Choose your sign')
      : shuffling ? t('小貓洗牌中…', 'Shuffling the cards…') : t('憑直覺選一張牌', 'Pick a card');
  }
}

function moveTo(next) {
  clearTimeout(animationTimer);
  if (state === 'shuffling' || next === 'waiting') sounds.stop();
  state = next;
  if (next === 'waiting') {
    $('inviteDraw').checked = true;
    studio.reset();
  }
  render();
  if (!$('rules').open) document.querySelector('h1').focus({ preventScroll: true });
  if (next === 'anticipating') $('fan').scrollIntoView({ block: 'nearest' });
  if (next === 'result' || next === 'waiting') window.scrollTo(0, 0);
}

function chooseSign(code) {
  syncDate();
  if (audible) sounds.select();
  sign = code;
  write('fortunecat:sign', code);
  $('dailyNotice').textContent = '';
  position = savedPosition(code);
  if (position !== null) return moveTo('result');
  if (reduceMotion.matches) return moveTo('anticipating');
  if (audible) sounds.shuffle();
  moveTo('shuffling');
  animationTimer = setTimeout(fanOut, 1650);
}

function fanOut() {
  if (syncDate() || state !== 'shuffling') return;
  moveTo('anticipating');
}

function chooseCard(i) {
  if (syncDate() || state !== 'anticipating') return;
  // A second tab may already have drawn for this sign.
  position = savedPosition(sign);
  if (position === null) {
    if (audible) sounds.draw();
    position = i;
    write(drawKey(sign), String(position));
  }
  if (reduceMotion.matches) return moveTo('result');
  moveTo('happy');
  animationTimer = setTimeout(() => {
    if (!syncDate()) moveTo('result');
  }, 1300);
}

function scheduleMidnight() {
  clearTimeout(midnightTimer);
  const midnight = Date.parse(date) + 86400000 - offset;
  midnightTimer = setTimeout(() => {
    if (!syncDate()) scheduleMidnight();
  }, Math.max(1, midnight - Date.now()));
}

function syncDate() {
  const next = today();
  if (next === date) return false;
  sounds.stop();
  date = next;
  position = sign ? savedPosition(sign) : null;
  scheduleMidnight();
  moveTo(position === null ? 'waiting' : 'result');
  $('dailyNotice').textContent = t('新的一天，可以再抽牌囉！', 'A new day, a new card!');
  return true;
}

function resume() {
  if (syncDate()) return;
  if (state === 'waiting') renderSigns();
  else if (position === null) {
    position = savedPosition(sign);
    if (position !== null) moveTo('result');
  }
}

$('skip').addEventListener('click', fanOut);
$('change').addEventListener('click', () => {
  syncDate();
  position = null;
  moveTo('waiting');
});
$('help').addEventListener('click', () => $('rules').showModal());
for (const link of document.querySelectorAll('.share a')) {
  link.addEventListener('click', event => {
    if (syncDate() || state !== 'result') event.preventDefault();
  });
}
$('openStudio').addEventListener('click', () => {
  if (!syncDate() && state === 'result') studio.open();
});
languageButtons.forEach(btn => btn.addEventListener('click', () => {
  lang = btn.dataset.lang;
  write('fortunecat:lang', lang);
  // An invite may set the initial language. Respect a later manual choice on reload.
  if (queryLang) {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    try { history.replaceState(null, '', url); } catch { /* file preview */ }
  }
  if ($('dailyNotice').textContent) $('dailyNotice').textContent = t('新的一天，可以再抽牌囉！', 'A new day, a new card!');
  translate();
  render();
}));

for (const radio of document.querySelectorAll('input[name="invite"]')) {
  radio.addEventListener('change', () => {
    if (!syncDate()) renderInvite();
  });
}

$('nativeShare').hidden = typeof navigator.share !== 'function';
$('nativeShare').addEventListener('click', async () => {
  if (syncDate() || state !== 'result') return;
  const text = shareMessage;
  const current = () => state === 'result' && text === shareMessage;
  $('shareStatus').textContent = '';
  try {
    await navigator.share({ text });
    if (current()) $('shareStatus').textContent = t('已分享', 'Shared.');
  } catch (error) {
    if (error?.name === 'AbortError' || !current()) return;
    $('shareStatus').textContent = t('無法開啟系統分享，請改用 LINE、WhatsApp 或 X。', 'Please try LINE, WhatsApp or X instead.');
  }
});

window.addEventListener('pagehide', sounds.stop);
window.addEventListener('focus', resume);
window.addEventListener('pageshow', resume);
window.addEventListener('storage', event => {
  if (event.key?.startsWith('fortunecat:draw:')) resume();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) sounds.stop(); else resume(); });
translate();
render();
scheduleMidnight();
