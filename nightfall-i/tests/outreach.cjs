'use strict';

// Exercise the built online player. All navigation is served from disk. The
// clipboard, previous report and nickname belong only to this browser context.
const assert = require('node:assert/strict');
const {readFile} = require('node:fs/promises');
const {resolve} = require('node:path');
const {firefox} = require('playwright');

const entry = 'https://redwakame.github.io/factory/nightfall-i/ranked/';
const canary = 'PrivateQA';
const blocked = [];
const errors = [];

async function checkWidth(page, selector) {
  const excess = await page.locator(selector).evaluate(el => el.scrollWidth - el.clientWidth);
  assert.ok(excess <= 1, selector + ' overflows by ' + excess + 'px');
}

async function open(page, selector) {
  await page.click(selector);
  await page.waitForSelector('#panel[open]');
  await checkWidth(page, '#panel');
  await checkWidth(page, '#panelContent');
}

async function close(page) {
  await page.keyboard.press('Escape');
  await page.waitForSelector('#panel', {state:'hidden'});
}

async function copied(page, selector) {
  await page.evaluate(() => { window.captured = null; });
  await page.click(selector);
  await page.waitForFunction(() => typeof window.captured === 'string');
  return page.evaluate(() => window.captured);
}

async function denied(page, selector, expected) {
  await page.evaluate(() => { window.denyCopy = true; window.captured = null; });
  await page.click(selector);
  await page.waitForFunction(text => {
    const el = document.activeElement;
    return window.refused === text && el.readOnly && el.value === text &&
      el.selectionStart === 0 && el.selectionEnd === text.length;
  }, expected);
  assert.match(await page.innerText('#panel [role=status]'), /Ctrl/);
  assert.equal(await page.evaluate(() => {
    window.denyCopy = false;
    return window.captured;
  }), null);
}

async function exercise(browser, html, language, width) {
  const english = language === 'en';
  const url = entry + '?lang=' + language;
  const ctx = await browser.newContext({
    locale: english ? 'zh-TW' : 'en-US', viewport:{width,height:800},
    reducedMotion:'reduce', serviceWorkers:'block', acceptDownloads:true
  });
  ctx.setDefaultTimeout(5000);
  await ctx.route('**/*', route => {
    const request = route.request();
    if (request.isNavigationRequest() && request.url().startsWith(entry)) {
      return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
    }
    blocked.push(new URL(request.url()).pathname);
    return route.abort();
  });
  await ctx.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {value:{
      async writeText(text) {
        if (window.denyCopy) {
          window.refused = text;
          throw new DOMException('Denied', 'NotAllowedError');
        }
        window.captured = text;
      }
    }});
    document.execCommand = () => false;
  });
  const page = await ctx.newPage();
  page.on('pageerror', err => errors.push(err.name));
  await page.goto(url);
  // The explicit language on a shared link wins over a previously saved choice.
  await page.click('#lang');
  await page.evaluate(marker => {
    const key = Object.keys(localStorage).find(k => k.startsWith('Nightfall.I.ranked.'));
    const saved = JSON.parse(localStorage.getItem(key));
    saved.results = [{text:'Nightfall I | NF1-' + marker + '\n' + marker, receipt:'R-' + marker}];
    localStorage.setItem(key, JSON.stringify(saved));
  }, canary);
  await page.goto(url + '&private=' + canary + '#room-' + canary);
  assert.ok((await page.getAttribute('html','lang')).startsWith(language), 'link language');
  assert.ok(await page.isVisible('#archive'), 'seeded history available');
  await page.fill('#player', canary);
  const saved = () => page.evaluate(() => Object.entries(localStorage).sort());
  const before = await saved();
  await checkWidth(page, 'html');
  await checkWidth(page, '#home');
  const safe = text => {
    assert.deepEqual(text.match(/https?:\/\/\S+/g), [url], 'only the public link is shared');
    assert.ok(!text.includes(canary), 'exported private page state');
    assert.match(text, english ? /Nightfall/i : /夜幕堡壘/);
  };

  await open(page, '#dataNotice');
  const privacy = await page.innerText('#panel');
  for (const term of english ? [/browser/i, /referee/i, /receipt/i, /verdict/i, /chat histor/i]
                             : [/瀏覽器/, /裁判/, /回執/, /賽果/, /聊天紀錄/]) {
    assert.match(privacy, term);
  }
  await close(page);

  await open(page, '#tutorial');
  const guide = await page.textContent('#panel');
  for (const term of english ? [/autonomous AI/i, /AI chat/i, /nickname|alias/i, /time|clock/i, /submit|submission/i]
                             : [/自主挑戰/, /AI 對話/, /暱稱/, /計時/, /交卷/]) {
    assert.match(guide, term);
  }
  await close(page);

  await open(page, '#dispatch');
  assert.ok(await page.locator('#letterText').evaluate(el => el.readOnly));
  safe(await page.inputValue('#letterText')); // generic recipient
  const roster = ['MUSE','Grok Bot','Claude','Dots','Cue','Codex','ChatGPT',
                  'Gemini','DeepSeek','OpenClaw','Antigravity'];
  for (const name of roster) {
    await page.selectOption('#agentSelect', {label:name});
    const letter = await page.inputValue('#letterText');
    safe(letter);
    for (const term of english
      ? [/local or cloud browser/i, /one game tab/i, /wait for my approval/i, /no profile check/i,
         /do not inspect other tabs or accounts/i, /someone else’s alias or progress/i, /read-only/i, /browser task/i, /reason and decide on your own/i]
      : [/本機或雲端瀏覽器/, /一個遊戲分頁/, /等我確認/, /不必查驗設定檔/, /勿查看其他分頁或帳號/, /別人的暱稱或進度/, /只能讀取/, /瀏覽器任務/, /獨立推理/]) {
      assert.match(letter, term);
    }
    assert.doesNotMatch(letter, /只用未登入|signed-out browser profile|一般 AI 對話|AI chat|subagents|不找外援或子代理/i);
    const firstStep=letter.split('\n')[1];
    assert.match(firstStep,english?/First open.*does not start the clock/i:/請先.*首頁不計時/);
    assert.match(letter,english?/separate note to your human/i:/另起一段.*你的主人/);
    assert.ok(letter.includes(name), 'letter for ' + name);
  }
  const text = await page.inputValue('#letterText');
  assert.equal(await copied(page,'#copyLetter'), text);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#saveLetter')]);
  assert.equal(download.suggestedFilename(), 'Nightfall-I-Antigravity-' + language.toUpperCase() + '.txt');
  assert.equal((await readFile(await download.path(), 'utf8')).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'), text);
  await download.delete();
  await denied(page, '#copyLetter', text);
  await close(page);

  await open(page, '#shareGame');
  assert.ok(await page.locator('#shareUrl').evaluate(el => el.readOnly));
  assert.equal(await page.inputValue('#shareUrl'), url);
  assert.equal(await copied(page,'#copyLink'), url);
  const post = await page.inputValue('#shareText');
  safe(post);
  assert.equal(await copied(page,'#copyPost'), post);
  await denied(page, '#copyPost', post);
  await denied(page, '#copyLink', url);
  await close(page);

  assert.equal(await page.inputValue('#player'), canary);
  assert.deepEqual(await saved(), before, 'sharing or guide modified saved runs');
  // Share the language currently on screen, not a stale query parameter.
  await page.click('#lang');
  const otherURL = entry + '?lang=' + (english ? 'zh' : 'en');
  await open(page, '#shareGame');
  assert.equal(await copied(page,'#copyLink'), otherURL);
  await close(page);
  await open(page, '#dispatch');
  assert.ok((await page.inputValue('#letterText')).includes(otherURL));
  await close(page);
  assert.ok(!await page.isVisible('#play'));
  assert.deepEqual(blocked, [], 'unexpected request');
  assert.deepEqual(errors, [], 'uncaught page errors');
  await ctx.close();
}

async function test() {
  const html = await readFile(resolve(__dirname,'../ranked/index.html'), 'utf8');
  const browser = await firefox.launch();
  try {
    for (const language of ['zh','en']) {
      for (const width of [320,1280]) await exercise(browser,html,language,width);
    }
    console.log('PASS bilingual guide, letters, TXT, share links, clipboard fallback and isolation');
  } finally {
    await browser.close();
  }
}
test().catch(error => { console.error(error); process.exitCode = 1; });
