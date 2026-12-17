// 改這個日期只會改變題號與試玩範圍，目標色一律由台北日期決定。
export const LAUNCH_DATE = "2026-12-18";

import { targetHex, seededHex, hslToHex, matchPercent } from './color-math.js';
import { SIGNS, ROLES } from '../cat/labels.js';

const DAY = 86400000;
const TAIPEI_OFFSET = 8 * 3600000;
export const MAX_ATTEMPTS = 5;
export const SUCCESS = 85;
export const AUTO_FINISH = 95;
export const SITE = 'https://redwakame.github.io/factory/color/';

// 只保留通過驗證的欄位。多個 mode 並存時按優先序選出第一個有效挑戰。
export function parseMode(search) {
  const params = new URLSearchParams(search);
  const modes = params.getAll('mode');
  const hex = params.get('hex') || '';
  if (modes.includes('lucky') && /^[0-9A-Fa-f]{6}$/.test(hex)) {
    const sign = params.get('sign');
    const role = params.get('role');
    const d = params.get('d') || '';
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d))
      && new Date(d).toISOString().slice(0, 10) === d;
    return {
      kind: 'lucky', hex: hex.toUpperCase(),
      sign: Object.hasOwn(SIGNS, sign) ? sign : null,
      role: Object.hasOwn(ROLES, role) ? role : null,
      date: validDate ? d : null
    };
  }
  const seed = params.get('seed') || '';
  if (modes.includes('pk') && /^[A-Za-z0-9_-]{1,16}$/.test(seed)) {
    const raw = params.get('score') || '';
    const score = /^(?:0|[1-9][0-9]?|100)$/.test(raw) ? Number(raw) : null;
    return { kind: 'pk', seed, score };
  }
  const n = params.get('n');
  if (modes.includes('bonus') && (n === '1' || n === '2')) return { kind: 'bonus', n };
  return { kind: 'daily' };
}

function challenge(date, mode, trial) {
  if (mode.kind === 'lucky') {
    return { key: 'huenote:lucky:' + date + ':' + mode.hex, target: '#' + mode.hex };
  }
  if (mode.kind === 'pk') {
    return { key: 'huenote:pk:' + mode.seed, target: seededHex('huenote-pk|' + mode.seed) };
  }
  if (mode.kind === 'bonus') {
    return {
      key: 'huenote:bonus:' + mode.n + ':' + date,
      target: seededHex('huenote-bonus-' + mode.n + '|' + date)
    };
  }
  return { key: (trial ? 'huenote:trial:' : 'huenote:day:') + date, target: targetHex(date) };
}

export function dayAt(now = Date.now(), mode = { kind: 'daily' }) {
  const local = new Date(now + TAIPEI_OFFSET);
  const date = local.toISOString().slice(0, 10);
  const number = (Date.parse(date) - Date.parse(LAUNCH_DATE)) / DAY + 1;
  const start = Date.parse(date) - TAIPEI_OFFSET;
  const trial = mode.kind === 'daily' && number < 1;
  return {
    date, number, trial, start,
    ...challenge(date, mode, trial),
    midnight: start + DAY
  };
}

function pkUrl(seed, score) {
  return SITE + '?mode=pk&seed=' + seed + '&score=' + score;
}

export function createPK(score) {
  // 32 個易辨識的字元，每個亂數位元組的低 5 位恰好選出一個字元。
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return pkUrl(Array.from(bytes, byte => alphabet[byte & 31]).join(''), score);
}

export function modeTitle(mode, lang) {
  const zh = lang === 'zh';
  if (mode.kind === 'lucky') return zh ? '幸運色挑戰' : 'Lucky Color Challenge';
  if (mode.kind === 'pk') return zh ? '好友 PK' : 'Friend Challenge';
  if (mode.kind === 'bonus') return (zh ? '加碼 ' : 'Bonus ') + mode.n;
  return zh ? '每日調色挑戰' : 'Daily color match';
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
  return zh ? '明天再挑戰' : 'Try again tomorrow';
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

// 每天只儲存一局。從已結束的日紀錄計算統計，重整、切換語言都不會重複計分。
export function statistics(scoresByDate, today) {
  const dates = Object.keys(scoresByDate).filter(date => date >= LAUNCH_DATE && date <= today).sort();
  let wins = 0, streak = 0, longest = 0, record = 0, total = 0;
  let last = null;
  for (const date of dates) {
    const score = scoresByDate[date];
    const stamp = Date.parse(date);
    if (score >= SUCCESS) {
      wins++;
      streak = stamp - last === DAY ? streak + 1 : 1;
    } else {
      streak = 0;
    }
    longest = Math.max(streak, longest);
    record = Math.max(record, score);
    total += score;
    last = stamp;
  }
  const played = dates.length;
  if (Date.parse(today) - last > DAY) streak = 0;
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

// 分享不帶色碼。好友可用同一個種子接力挑戰，幸運色則連回抽牌入口。
export function shareText(scores, number, lang, mode = { kind: 'daily' }) {
  const zh = lang === 'zh';
  const best = Math.max(...scores);
  const issue = mode.kind !== 'daily' ? modeTitle(mode, lang)
    : number < 1 ? (zh ? '試玩' : 'Preview') : '#' + number;
  const label = zh ? '🎨 拾色帖 ' + issue + '　最佳 ' : '🎨 Hue Note ' + issue + '  Best ';
  let link = SITE;
  if (mode.kind === 'pk') link = pkUrl(mode.seed, best);
  if (mode.kind === 'bonus') link += '?mode=bonus&n=' + mode.n;
  if (mode.kind === 'lucky') link = new URL('../cat/', SITE).href;
  return [label + best + '%', ...scores.map(moon), link].join('\n');
}
