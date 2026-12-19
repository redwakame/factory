import { seededHex, hslToHex, matchPercent } from './color-math.js';
import { SIGNS, ROLES } from '../cat/labels.js';

const DAY = 86400000;
const TAIPEI_OFFSET = 8 * 3600000;
const COOLDOWN = 3 * 60 * 60 * 1000;
export const ROUNDS_KEY = 'huenote:rounds';
export const TIERS = [80, 85, 90, 95, 97];
export const MAX_ATTEMPTS = 5;
export const SUCCESS = 85;
export const AUTO_FINISH = 95;
export const SITE = 'https://redwakame.github.io/factory/color/';

function validDate(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date))
    && new Date(date).toISOString().slice(0, 10) === date;
}

// 只保留通過驗證的欄位。多個 mode 並存時按優先序選出第一個有效挑戰。
export function parseMode(search) {
  const params = new URLSearchParams(search);
  const modes = params.getAll('mode');
  const hex = params.get('hex') || '';
  if (modes.includes('lucky') && /^[0-9A-Fa-f]{6}$/.test(hex)) {
    const sign = params.get('sign');
    const role = params.get('role');
    const d = params.get('d') || '';
    return {
      kind: 'lucky', hex: hex.toUpperCase(),
      sign: Object.hasOwn(SIGNS, sign) ? sign : null,
      role: Object.hasOwn(ROLES, role) ? role : null,
      date: validDate(d) ? d : null
    };
  }
  if (modes.includes('pk')) {
    const raw = params.get('score') || '';
    const score = /^(?:0|[1-9][0-9]?|100)$/.test(raw) ? Number(raw) : null;
    const seed = params.get('seed') || '';
    const tile = params.get('tile') || '';
    // 舊版種子和新色票分開解析，不能把原本的種子當成色票編碼。
    if (/^[A-Za-z0-9_-]{1,16}$/.test(seed)) return { kind: 'pk', seed, score };
    if (/^[A-Za-z0-9_-]{4}$/.test(tile)) return { kind: 'pk', tile, score };
  }
  const n = params.get('n');
  if (modes.includes('bonus') && (n === '1' || n === '2')) return { kind: 'bonus', n };
  return { kind: 'daily' };
}

function challenge(date, mode) {
  if (mode.kind === 'lucky') {
    return { key: 'huenote:lucky:' + date + ':' + mode.hex, target: '#' + mode.hex };
  }
  if (mode.kind === 'pk') {
    if (mode.tile) return { key: 'huenote:pk:tile:' + mode.tile, target: tileTarget(mode.tile) };
    return { key: 'huenote:pk:' + mode.seed, target: seededHex('huenote-pk|' + mode.seed) };
  }
  if (mode.kind === 'bonus') {
    return {
      key: 'huenote:bonus:' + mode.n + ':' + date,
      target: seededHex('huenote-bonus-' + mode.n + '|' + date)
    };
  }
  throw new TypeError('Expected lucky, bonus or pk mode');
}

// 只有加碼與幸運色依台北日期換局。PK 固定使用邀請中的色票或舊種子。
export function dayAt(now, mode) {
  const date = new Date(now + TAIPEI_OFFSET).toISOString().slice(0, 10);
  const start = Date.parse(date) - TAIPEI_OFFSET;
  return { date, start, midnight: start + DAY, ...challenge(date, mode) };
}

// 把實際目標的三個 RGB 位元組轉成四碼 Base64url，避開明文色碼。
// 代號可還原，僅供朋友間遊玩，分數也未經伺服器認證。
function tileCode(target) {
  const rgb = target.slice(1).match(/../g).map(byte => parseInt(byte, 16));
  return btoa(String.fromCharCode(...rgb)).replaceAll('+', '-').replaceAll('/', '_');
}

function tileTarget(tile) {
  const rgb = atob(tile.replaceAll('-', '+').replaceAll('_', '/'));
  return '#' + Array.from(rgb, byte => byte.charCodeAt(0).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function pkUrl(mode, score) {
  const item = mode.tile ? 'tile=' + mode.tile : 'seed=' + mode.seed;
  return SITE + '?mode=pk&' + item + '&score=' + score;
}

export function createPK(score, target, mode) {
  if (mode?.kind === 'pk') return pkUrl(mode, score);
  if (target !== undefined) return pkUrl({ tile: tileCode(target) }, score);
  // 仍支援舊版頁面僅傳入分數的呼叫。
  // 32 個易辨識的字元，每個亂數位元組的低 5 位恰好選出一個字元。
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return pkUrl({ seed: Array.from(bytes, byte => alphabet[byte & 31]).join('') }, score);
}

export function modeTitle(mode, lang) {
  const zh = lang === 'zh';
  if (mode.kind === 'lucky') return zh ? '幸運色挑戰' : 'Lucky Color Challenge';
  if (mode.kind === 'pk') return zh ? '好友 PK' : 'Friend Challenge';
  if (mode.kind === 'bonus') return (zh ? '加碼 ' : 'Bonus ') + mode.n;
  return zh ? '調色挑戰' : 'Color match';
}

export function countdownText(milliseconds) {
  const seconds = Math.ceil(Math.max(0, milliseconds) / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(value => String(value).padStart(2, '0')).join(':');
}

export function verdict(score, lang) {
  const zh = lang === 'zh';
  if (score >= 98) return zh ? '完美拾色' : 'Perfect match';
  if (score >= AUTO_FINISH) return zh ? '幾乎一模一樣' : 'Almost identical';
  if (score >= SUCCESS) return zh ? '很接近' : 'Very close';
  if (score >= 70) return zh ? '有點像' : 'Getting there';
  return zh ? '再接再厲' : 'Keep trying';
}

export function highestTier(best) {
  return TIERS.filter(tier => best >= tier).at(-1) ?? 0;
}

export function newRound() {
  return { mix: [210, 15, 80], attempts: [], finished: false };
}

export function bestAttempt(round) {
  return round.attempts.reduce((best, a) => !best || a.score > best.score ? a : best, null);
}

export function submitMix(round, target) {
  if (round.finished || round.attempts.length >= MAX_ATTEMPTS) return;
  const hex = hslToHex(...round.mix);
  const score = matchPercent(hex, target);
  round.attempts.push({ hex, score });
  round.finished = score >= AUTO_FINISH || round.attempts.length === MAX_ATTEMPTS;
}

// 只在開新輪時計算目標色。讀檔、重繪或跨日都沿用儲存的 target。
function openRound(roundIndex) {
  return {
    ...newRound(), roundIndex, target: seededHex('huenote-round|' + roundIndex),
    nextUnlockAt: null
  };
}

export function startRounds() {
  return { version: 2, ...openRound(0), results: [] };
}

const validScore = n => Number.isInteger(n) && n >= 0 && n <= 100;
const validHex = hex => typeof hex === 'string' && /^#[0-9A-F]{6}$/i.test(hex);

export function validRounds(data) {
  if (data?.version !== 2 || !Number.isSafeInteger(data.roundIndex) || data.roundIndex < 0 ||
      !validHex(data.target) || typeof data.finished !== 'boolean') return false;
  const { mix, attempts, finished, nextUnlockAt, roundIndex, results } = data;
  if (!Array.isArray(mix) || mix.length !== 3 ||
      !mix.every((v, i) => Number.isInteger(v) && v >= 0 && v <= (i === 0 ? 359 : 100))) return false;
  if (!Array.isArray(attempts) || attempts.length > MAX_ATTEMPTS ||
      !attempts.every(a => validHex(a?.hex) && validScore(a.score))) return false;
  if (!Array.isArray(results) || results.length !== roundIndex + Number(finished) ||
      !results.every((r, i) => r?.roundIndex === i && validScore(r.best))) return false;
  if (finished) {
    return Number.isSafeInteger(nextUnlockAt) && nextUnlockAt > 0 &&
      bestAttempt(data)?.score === results[roundIndex].best;
  }
  return nextUnlockAt === null && attempts.length < MAX_ATTEMPTS &&
    attempts.every(a => a.score < AUTO_FINISH);
}

// 結算時將成績與期限寫進同一份存檔。計時器不呼叫結算，避免重設期限或重複計分。
export function finishRound(round, now = Date.now()) {
  if (!round.finished || round.nextUnlockAt !== null || !round.attempts.length) return false;
  round.nextUnlockAt = now + COOLDOWN;
  round.results.push({ roundIndex: round.roundIndex, best: bestAttempt(round).score });
  return true;
}

export function advanceRound(round, now = Date.now()) {
  if (!round.finished || round.nextUnlockAt == null || now < round.nextUnlockAt) return false;
  Object.assign(round, openRound(round.roundIndex + 1));
  return true;
}

// 舊紀錄依日期計算連勝。接續主線後以輪次計算，等待時間不影響連勝。
export function statistics(scoresByDate, results = []) {
  let played = 0, wins = 0, streak = 0, longest = 0, record = 0, total = 0;
  function recordScore(score) {
    played++;
    if (score >= SUCCESS) {
      wins++;
      streak++;
    } else {
      streak = 0;
    }
    longest = Math.max(streak, longest);
    record = Math.max(record, score);
    total += score;
  }
  let last = null;
  for (const date of Object.keys(scoresByDate).sort()) {
    if (!validDate(date) || !validScore(scoresByDate[date])) continue;
    const stamp = Date.parse(date);
    if (last !== null && stamp - last !== DAY) streak = 0;
    recordScore(scoresByDate[date]);
    last = stamp;
  }
  for (const result of results) recordScore(result.best);
  return {
    played, streak, longest, record,
    rate: played ? Math.round(wins * 100 / played) : 0,
    average: played ? Math.round(total * 10 / played) / 10 : 0
  };
}

function moon(score) {
  if (score < 50) return '🌑';
  if (score < 70) return '🌘';
  if (score < SUCCESS) return '🌗';
  if (score < AUTO_FINISH) return '🌖';
  return '🌕';
}

// 分享不帶色碼。好友以同一張色票接力挑戰，幸運色則連回抽牌入口。
export function shareText(scores, number, lang, mode = { kind: 'daily' }) {
  const zh = lang === 'zh';
  const best = Math.max(...scores);
  const issue = mode.kind !== 'daily' ? modeTitle(mode, lang)
    : zh ? '第 ' + number + ' 輪' : 'Round ' + number;
  const title = (zh ? '🎨 拾色帖 ' : '🎨 Hue Note ') + issue;
  const label = best === 100 ? (zh ? '　100% 完美命中！' : '  100% jackpot!')
    : (zh ? '　最佳 ' : '  Best ') + best + '%';
  let link = SITE;
  if (mode.kind === 'pk') link = pkUrl(mode, best);
  if (mode.kind === 'bonus') link += '?mode=bonus&n=' + mode.n;
  if (mode.kind === 'lucky') link = new URL('../cat/', SITE).href;
  const closing = zh
    ? '感謝試玩！更多遊戲：https://play.muse-ai.cv/ ｜意見交流歡迎在 X 標記 @adarobot666'
    : 'Thanks for playing! More games: https://play.muse-ai.cv/ · Feedback & chat on X: @adarobot666';
  return [title + label, ...scores.map(moon), link, closing].join('\n');
}
