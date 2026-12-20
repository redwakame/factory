'use strict';

// Exercise the public handoff flow without any host files or puzzle solutions.
const { firefox } = require('playwright');
const { resolve, join } = require('node:path');
const { tmpdir } = require('node:os');
const { mkdtemp, readFile, rm } = require('node:fs/promises');
const { pathToFileURL } = require('node:url');

const home = pathToFileURL(resolve(process.argv[2] || resolve(__dirname, '../index.html'))).href;
const roster = { dots: 'Dots', muse: 'MUSE', grok: 'Grok Bot', claude: 'Claude',
  codex: 'Codex', chatgpt: 'ChatGPT', gemini: 'Gemini', deepseek: 'DeepSeek', openclaw: 'OpenClaw', antigravity: 'Antigravity', generic: '' };
let step = 'launch';
let errors = 0;
function check(ok) { if (!ok) throw new Error(step); }

async function save(page, button) {
  const download = page.waitForEvent('download');
  await page.click(button);
  return download;
}

async function exercise(browser, english, dir) {
  const ctx = await browser.newContext({
    offline: true, serviceWorkers: 'block', acceptDownloads: true, reducedMotion: 'reduce',
    locale: 'zh-TW', viewport: english ? { width: 1280, height: 800 } : { width: 375, height: 812 }
  });
  ctx.setDefaultTimeout(6000);
  ctx.on('request', req => { if (/^https?:/i.test(req.url())) errors++; });
  ctx.on('page', p => p.on('pageerror', () => errors++));
  const sender = await ctx.newPage();
  await sender.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {value: {
      async writeText(text) { window.copiedLetter = text; }
    }});
  });
  await sender.goto(home);
  if (english) await sender.click('#lang');
  const language = english ? 'en' : 'zh';
  const key = english ? 'grok' : 'muse';
  const filename = 'Nightfall-I-' + key + '.html';
  step = language + ' invitation and addressee list';
  await sender.click('#dispatch');
  await sender.waitForSelector('#panel[open]');
  for (const [id, name] of Object.entries(roster)) {
    await sender.selectOption('#assistantChoice', id);
    const label = await sender.innerText('#assistantChoice option:checked');
    const text = await sender.inputValue('#invitation');
    check(label.trim() && label.includes(name) && text.includes(name));
    check(text.includes('Nightfall-I-' + id + '.html'));
    check(english ? /autonomous/i.test(text) : text.includes('自主'));
  }
  await sender.selectOption('#assistantChoice', key);
  const invite = await sender.inputValue('#invitation');
  step = language + ' offline boundaries in the copied and saved letter';
  for (const term of english
    ? [/one tab/i, /isolated/i, /puzzle data/i, /never run commands/i, /accounts/i, /other files/i, /external messages/i, /stop/i, /original conversation/i, /plain text/i]
    : [/一個分頁/, /隔離/, /只供解題/, /不得執行/, /帳號/, /其他檔案/, /對外傳訊/, /停止/, /原對話/, /純文字/]) {
    check(term.test(invite));
  }
  check(!/https?:\/\//i.test(invite));
  await sender.click('#copyInvite');
  check(await sender.evaluate(() => window.copiedLetter) === invite);
  const txt = await save(sender, '#saveInvite');
  check(txt.suggestedFilename().endsWith('.txt'));
  check((await readFile(await txt.path(), 'utf8')).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n') === invite);
  step = language + ' download without starting a run';
  const fresh = await save(sender, '#downloadAgent');
  check(fresh.suggestedFilename() === filename);
  await sender.click('#closeModal');
  check(!await sender.isVisible('#new'));

  step = language + ' export after starting a sender run';
  await sender.click('#enter');
  const origin = await sender.innerText('#roundName');
  check(origin.length > 0);
  await sender.locator('#holder button').first().click();
  await sender.click('#leave');
  await sender.click('#dispatch');
  await sender.selectOption('#assistantChoice', key);
  check(await sender.inputValue('#invitation') === invite);
  const second = await save(sender, '#downloadAgent');
  const file = join(dir, filename);
  await second.saveAs(file);
  // The same export must be byte-identical before and after interaction.
  check((await readFile(file)).equals(await readFile(await fresh.path())));
  await sender.click('#closeModal');

  step = language + ' fresh recipient landing and controls';
  const recipient = await ctx.newPage();
  await recipient.goto(pathToFileURL(file).href);
  check((await recipient.getAttribute('html', 'lang')).startsWith(language));
  check((await recipient.innerText('#opp')).includes(roster[key]));
  check((await recipient.innerText('#tag')).includes(english ? 'original chat' : '原對話'));
  check(await recipient.isVisible('#enter'));
  for (const sel of ['#enterChat', '#dispatch', '#new', '#archive']) check(!await recipient.isVisible(sel));
  await recipient.click('#enter');
  const round = await recipient.innerText('#roundName');
  check(round && round !== origin && !await recipient.isVisible('#chatRoom'));
  check(!await recipient.locator('#holder [aria-pressed="true"]').count());

  step = language + ' isolated resume';
  await recipient.locator('#holder button').last().click();
  await recipient.reload();
  await recipient.click('#enter');
  check(await recipient.innerText('#roundName') === round);
  check(await recipient.locator('#holder button').last().getAttribute('aria-pressed') === 'true');
  await sender.bringToFront();
  await sender.click('#enter');
  check(await sender.innerText('#roundName') === origin);
  check(await sender.locator('#holder button').first().getAttribute('aria-pressed') === 'true');
  await ctx.close();
}

async function main() {
  const dir = await mkdtemp(join(tmpdir(), 'nightfall-handoff-'));
  let browser;
  try {
    browser = await firefox.launch();
    for (const english of [false, true]) await exercise(browser, english, dir);
    step = 'no page errors or network requests';
    check(!errors);
    console.log('PASS bilingual invitations, offline agent exports, isolated progress and resume');
  } finally {
    if (browser) await browser.close();
    await rm(dir, { recursive: true, force: true });
  }
}

main().catch(() => {
  console.error('FAIL at ' + step);
  process.exitCode = 1;
});
