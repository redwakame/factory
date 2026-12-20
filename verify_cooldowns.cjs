'use strict';

// 開發驗證用。需 Playwright 1.45+ 與 Chromium，執行 node verify_cooldowns.cjs。
// 可指定 CHROMIUM_PATH。獨立的瀏覽器只讀取本機遊戲檔案，所有時間均由測試時鐘控制。
const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const minute = 60_000;
const url = 'http://offline.test/factory/';

async function verify(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true,
    locale: 'zh-TW', timezoneId: 'Asia/Taipei', reducedMotion: 'reduce'
  });
  const errors = [];
  ctx.on('weberror', e => errors.push(e.error().message));
  const preview = 'http://preview.test/';
  await ctx.route('**/*', route => {
    const src = route.request().url();
    if (src === preview) {
      return route.fulfill({contentType: 'text/html', body:
        '<iframe width="320" height="360" sandbox="allow-scripts" src="' + url + '?lang=en"></iframe>' +
        '<iframe width="320" height="360" sandbox src="' + url + '"></iframe>'});
    }
    const file = new URL(src).pathname.slice(new URL(url).pathname.length) || 'index.html';
    if (!src.startsWith(url) || !/^[\w.-]+\.(html|css|js|svg|png|webp|webmanifest)$/.test(file)) {
      errors.push('非預期請求 ' + src);
      return route.abort();
    }
    return route.fulfill({ path: path.join(__dirname, file) });
  });
  const start = Date.parse('2026-12-22T15:55:00Z');
  await ctx.clock.install({ time: start - minute });
  await ctx.clock.pauseAt(start);
  ctx.setDefaultTimeout(5000);
  let page = await ctx.newPage();
  await page.goto(url);
  const read = () => page.evaluate(() => JSON.parse(localStorage['mizia:progress']));
  const now = () => page.evaluate(() => Date.now());
  const tick = ms => ctx.clock.fastForward(ms);
  const tap = selector => page.locator(selector).tap();
  const timer = async value => assert.equal(await page.innerText('#countdown'), value);
  const seed = async save => {
    await page.evaluate(p => localStorage.setItem('mizia:progress', JSON.stringify(p)), save);
    await page.reload();
  };
  const pick = async id => {
    await tap('.option-main[data-id="' + id + '"]');
    await tap('#btnSubmit');
  };
  const bank = await page.evaluate(() => MIZIA_PUZZLES.map(q => ({
    right: q.answerId, wrong: q.options.map(o => o.id).filter(id => id !== q.answerId)
  })));

  assert.equal(await page.innerText('#helpLanguage'), 'English');
  await tap('#helpLanguage');
  assert.equal(await page.innerText('#helpTitle'), 'How to play');
  assert.match(await page.innerText('#helpModal'), /Levels 11–15/);
  await tap('#helpLanguage');
  assert.match(await page.innerText('#helpModal'), /第 106～108 關/);
  await tap('#btnHelpClose');
  // dialog 的 close 事件會在點擊後才寫入進度，等存檔完成再留初始快照。
  await page.waitForFunction(() => JSON.parse(localStorage['mizia:progress']).seenHelp, null, { polling: 50 });
  const fresh = await read();
  const wins = [];
  async function verifyImmediate(i, end) {
    await pick(bank[i].right);
    wins[i] = await read();
    assert.equal(wins[i].nextUnlockAt, null);
    assert.equal(wins[i].level, i + 1);
    assert.equal(wins[i].reviewLevel, i);
    assert.equal(wins[i].stats.wins, i + 1);
    assert.ok(await page.isVisible('#btnContinue'));
    assert.ok(!await page.isVisible('#cooldown'));
    assert.ok((await page.innerText('#paceNote')).includes('第 ' + end + ' 關'));
    assert.equal((await page.innerText('#btnContinue')).trim(), '繼續挑戰第 ' + (i + 2) + ' 關');
    await tap('[data-lang=en]');
    if ([0, 8, 10, 13, 15, 106].includes(i)) await page.reload();
    assert.equal(await page.getAttribute('html', 'lang'), 'en');
    assert.equal((await page.innerText('#btnContinue')).trim(), 'Play Level ' + (i + 2) + ' now');
    assert.ok((await page.innerText('#paceNote')).includes('Level ' + end));
    assert.deepEqual(await read(), wins[i]);
    await tap('#btnContinue');
    const next = await read();
    assert.equal(next.level, i + 1);
    assert.equal(next.reviewLevel, undefined);
    assert.deepEqual(next.stats, wins[i].stats);
    await tap('[data-lang=zh]');
  }
  for (let i = 0; i < 9; i++) await verifyImmediate(i, 10);
  console.log('PASS 第 1～9 關立即開放下一關，中英文按鈕關號正確，重整及繼續不重複計分。');

  async function verifyWait(i, end) {
    await pick(bank[i].right);
    wins[i] = await read();
    assert.equal(wins[i].nextUnlockAt, await now() + 60 * minute);
    assert.equal(wins[i].stats.wins, i + 1);
    assert.ok(!await page.isVisible('#btnContinue'));
    assert.equal(await page.innerText('#clockLabel'), '第 ' + (i + 2) + '～' + end + ' 關解鎖倒數');
    await timer('01:00:00');
    await tap('[data-lang=en]');
    assert.equal(await page.innerText('#clockLabel'), 'Levels ' + (i + 2) + '–' + end + ' unlock in');
    assert.deepEqual(await read(), wins[i]);
    await tap('[data-lang=zh]');
    await tick(1000);
    await timer('00:59:59');
    await page.close();
    await tick(6 * minute - 1000);
    page = await ctx.newPage();
    await page.goto(url);
    assert.deepEqual(await read(), wins[i]);
    await timer('00:54:00');
    await tick(54 * minute - 1);
    await timer('00:00:01');
    assert.equal((await read()).level, i);
    await tick(1);
    const next = await read();
    assert.equal(next.level, i + 1);
    assert.equal(next.nextUnlockAt, null);
    assert.deepEqual(next.stats, wins[i].stats);
    assert.equal(await page.innerText('#topN'), '第 ' + (i + 2) + '／' + bank.length + ' 關');
    assert.equal(await page.innerText('#toast'), '第 ' + (i + 2) + '～' + end + ' 關已解鎖！');
  }
  await verifyWait(9, 15);
  await verifyImmediate(10, 15);

  async function verifyRetry(level) {
    for (const [i, id] of bank[level].wrong.entries()) {
      await pick(id);
      if (i < 2) assert.equal((await read()).retryUnlockAt, null);
    }
    const loss = await read();
    assert.equal(loss.retryUnlockAt, await now() + 3 * minute);
    assert.equal(loss.nextUnlockAt, null);
    assert.equal(loss.stats.dist.fail, 1);
    assert.ok(!await page.isVisible('#btnContinue'));
    await timer('03:00');
    await tick(minute);
    await page.reload();
    assert.deepEqual(await read(), loss);
    await timer('02:00');
    await tick(2 * minute);
    const retry = await read();
    assert.equal(retry.level, level);
    assert.equal(retry.retryUnlockAt, null);
    assert.deepEqual(retry.levels[level].guesses, []);
    assert.deepEqual(retry.stats, loss.stats);
    return loss;
  }
  const loss = await verifyRetry(11);
  for (let i = 11; i < 14; i++) await verifyImmediate(i, 15);
  await verifyWait(14, 20);
  // 離線超過一小時也不會跳過未完成的關卡。
  await tick(3 * 60 * minute);
  assert.equal((await read()).level, 15);
  for (let i = 15; i < 19; i++) await verifyImmediate(i, 20);
  await verifyWait(19, 25);
  const afterTwenty = await read();
  console.log('PASS 第 10、15、20 關各等 1 小時，跨午夜或重開不延長，組內重試不改變組尾。');
  await seed(fresh);
  await verifyRetry(0);
  console.log('PASS 第 1、12 關前兩次猜錯不鎖定，第三次猜錯等 3 分鐘，重整不延長，到期在原關重試。');

  // 舊版 60 分鐘過關和 15 分鐘重試均無等待長度欄位，30 分鐘版記錄 nextWaitMs。
  for (const minutes of [60, 30]) {
    for (const i of [0, 8, 9, 10, 13, 14, 15, 19]) {
      const old = structuredClone(wins[i]);
      old.level = i;
      delete old.reviewLevel;
      if (minutes === 60) delete old.nextWaitMs;
      else old.nextWaitMs = minutes * minute;
      old.nextUnlockAt = await now() + (minutes - 10) * minute;
      await seed(old);
      const migrated = await read();
      const wait = [9, 14, 19].includes(i);
      assert.equal(migrated.level, wait ? i : i + 1);
      assert.equal(migrated.nextUnlockAt, wait ? old.nextUnlockAt : null);
      assert.deepEqual(migrated.stats, old.stats);
      assert.deepEqual(migrated.levels, old.levels);
      await page.reload();
      assert.deepEqual(await read(), migrated);
    }
  }
  const oldLoss = structuredClone(loss);
  delete oldLoss.retryWaitMs;
  oldLoss.retryUnlockAt = await now() + 14 * minute;
  await seed(oldLoss);
  const shortened = await read();
  assert.equal(shortened.retryUnlockAt, await now() + 2 * minute);
  assert.deepEqual(shortened.stats, loss.stats);
  await page.reload();
  assert.deepEqual(await read(), shortened);
  console.log('PASS 舊版組內等待立即解除，組尾沿用原解鎖時間，舊重試僅扣減一次。');

  // 從第 21 關接著走完，不用預填全破存檔。中段用網頁按鈕的 click 加速。
  await seed(afterTwenty);
  for (let i = 20; i < 104; i++) {
    const wait = (i + 1) % 5 === 0;
    const immediate = await page.evaluate(id => {
      document.querySelector('.option-main[data-id="' + id + '"]').click();
      document.getElementById('btnSubmit').click();
      const button = document.getElementById('btnContinue');
      const ready = !button.hidden;
      if (ready) button.click();
      return ready;
    }, bank[i].right);
    assert.equal(immediate, !wait, 'Level ' + (i + 1));
    if (wait) {
      await timer('01:00:00');
      await tick(60 * minute);
    }
    const next = await read();
    assert.equal(next.level, i + 1);
    assert.equal(next.nextUnlockAt, null);
    assert.equal(next.stats.wins, i + 1);
  }
  await verifyWait(104, 108);
  for (let i = 105; i < 107; i++) await verifyImmediate(i, 108);
  console.log('PASS 第 21～105 關每 5 關等 1 小時，最後一組第 106～108 關連玩。');
  const last = bank.length - 1;
  await pick(bank[last].right);
  const clear = await read();
  assert.equal(clear.stats.wins, bank.length);
  assert.equal(clear.nextUnlockAt, null);
  assert.ok(!await page.isVisible('#cooldown'));
  assert.ok(!await page.isVisible('#btnContinue'));
  assert.equal(await page.innerText('#resultTitle'), '全部破關');
  await page.reload();
  assert.deepEqual(await read(), clear);
  console.log('PASS 最後一關直接破關，重整保留成績，無網頁執行錯誤及站外請求。');

  await page.goto(url + '?lang=en');
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.equal(await page.evaluate(() => localStorage['mizia:lang']), 'zh');
  await tap('[data-lang=zh]');
  await page.reload();
  assert.equal(await page.getAttribute('html', 'lang'), 'zh-Hant-TW');
  assert.deepEqual(await read(), clear);
  console.log('PASS 英文直達連結不覆寫既有語言，手動切換及重整保留語言與存檔。');

  await tap('#btnRestart');
  await tap('#confirmRestart');
  const restarted = await read();
  assert.equal(restarted.level, 0);
  assert.equal(restarted.nextUnlockAt, null);
  assert.deepEqual(restarted.stats, clear.stats);
  console.log('PASS 再玩一輪回到第 1 關，無冷卻且保留統計。');

  await page.goto(preview);
  const frame = page.frameLocator('iframe').first();
  assert.equal(await frame.locator('#puzzleTitle').innerText(), 'The Missing Key Ring');
  assert.ok(!await frame.locator('#helpModal').isVisible());
  assert.equal(await frame.locator('#embedBar a').getAttribute('href'), './?lang=en');
  await frame.locator('.option-main[data-id="' + bank[0].right + '"]').tap();
  await frame.locator('#btnSubmit').tap();
  assert.equal((await frame.locator('#btnContinue').innerText()).trim(), 'Play Level 2 now');
  await frame.locator('#btnContinue').tap();
  assert.equal(await frame.locator('#puzzleTitle').innerText(), 'Trouble on the Rooftop');
  const fallback = page.frameLocator('iframe').last().locator('#loadError');
  assert.ok(await fallback.isVisible());
  assert.equal(await fallback.locator('a').getAttribute('target'), '_blank');
  assert.ok((await fallback.innerText()).includes('https://redwakame.github.io/factory/'));
  assert.deepEqual(errors, []);
  console.log('PASS 受限嵌入可用英文進第 2 關，禁用腳本時仍保留新分頁與網址。');
}

(async () => {
  const executablePath = process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
  const browser = await chromium.launch({ executablePath });
  try { await verify(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
